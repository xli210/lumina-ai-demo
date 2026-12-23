"""FaceSwap Pro 1.0 gateway: the API that nanopocket.ai/faceswap-pro talks to, in front of its RunPod endpoint.

It runs inside the HeadSwap Pro gateway's service (../app.py sends every request under /fs1/ here, with /fs1 taken off) and
uses that service's RUNPOD_API_KEY, R2 keys and HS_ENTITLEMENT_SECRET. With FS_ENDPOINT_ID set to nothing it is off: every call
answers 503 "not_configured" and the page says so.

    GET  /api/health                 {"ok", "configured"}
    POST /api/upload-url  {kind: photo|face, content_type, size} -> {key, url}: a link for one PUT straight to R2
    POST /api/photo       {key} -> {id}: finds the faces (on the GPU, so read /api/photo/<id> until it is done)
    GET  /api/photo/<id>  {status: running|done|error, waking, src, w, h, faces: [[cx, cy, w, h] in %]}
    POST /api/swap        {photo, people: [{face, refs: [key, 1-4]}], n: 1-4, kind} with X-FS-Ticket -> {job}
    GET  /api/job/<id>    {status: queued|running|done|error, billable_images, watermarked, results, swapped, misses, ...}
    POST /api/reuse       {job, take, mask?} -> {id}: a result as the next photo, always from the clean picture
    GET  /api/recent      this account's finished swaps of the last 24 hours
    GET  /api/file/<sig>/<exp>/<key>   one picture with CORS headers, for the edge brush (R2's own links carry none)

Who is asking: X-HS-Entitlement, signed by the site ("v1", see ../app.py). Every call but health, a job's status and a signed
file needs it: photos, jobs and results belong to the account that made them.

Paying: POST /api/swap needs a ticket that the site signs after it has reserved the credits:
    f1.<base64url(JSON {"uid", "hold", "n", "paid", "kind", "exp"})>.<hex HMAC-SHA256 of "f1.<payload>">
n = faces x results paid for; one ticket, one swap (sent again, it answers with the same job). The site then reads billable_images of the finished job: a face that did
not come through is not counted. Batch (kind "batch") only with paid: true.

A swap: every result swaps its people one after another, each on the picture the last one left (the worker's PNG, so nothing
is lost). Numbers can change places after a swap, positions do not: the next person is found again by the place their face had
in the original. A person whose face did not change is left out and the others go on.

Watermark: an account that has never bought credits gets the marked picture only. The steps run on clean pictures (a mark must
not be swapped over, and "Swap another person" starts from the clean one); the finished one is marked here. The clean file's
name is never told, and if the marking fails there is no result and no charge.

Lab card first: our own GPU runs the same worker and fetches its jobs from a queue in the bucket (../remote_queue.py, folder
FS_LAB_PREFIX, the same protocol as HeadSwap Pro's). A call goes there only when that worker's heartbeat is fresh, says it can do
"faceswap" and is not busy or paused, one at a time; otherwise it goes to RunPod at once, so nobody waits behind the card. Not
taken within FS_LAB_CLAIM_S, gone quiet or failed there: the same call goes to RunPod. A call that waits at RunPod for a machine
to start comes back when the card is free. Off without a deploy: put the object <FS_LAB_PREFIX>/disabled in the bucket.

Jobs run in this server's threads. A finished one is written to R2 (FS_PREFIX/jobs/), so a restart loses only the swaps that
were running: their id is then unknown (404) and the site gives the credits back. Files are deleted after FS_KEEP_H hours.
"""
import base64
import hashlib
import hmac
import io
import json
import os
import random
import re
import sys
import tempfile
import threading
import time
import traceback
import uuid
from collections import OrderedDict, defaultdict, deque
from urllib.parse import unquote, urlsplit

import boto3
import requests
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

import remote_queue

ENDPOINT = os.environ.get("FS_ENDPOINT_ID", "b8tltgo41iopc4").strip()
RP = f"https://api.runpod.ai/v2/{ENDPOINT}"
SECRET = os.environ.get("HS_ENTITLEMENT_SECRET", "")
BUCKET = os.environ.get("R2_BUCKET", "")
PREFIX = os.environ.get("FS_PREFIX", "faceswap/site").strip("/")
OUTPUT = os.environ.get("FS_OUTPUT_PREFIX", "faceswap/output").strip("/")      # where the worker puts its results
KEEP_H = float(os.environ.get("FS_KEEP_H", 24))
MAX_UPLOAD = int(os.environ.get("FS_MAX_UPLOAD_BYTES", 25 << 20))
HEAVY_PX = 17e6                   # see too_heavy
MAX_FACES = 20                    # people in one photo who can be given a new face
PARALLEL = int(os.environ.get("FS_PARALLEL", 4))        # swaps running at once, all accounts together
PER_USER = int(os.environ.get("FS_PER_USER", 2))        # of one account, while others wait
STEP_S = int(os.environ.get("FS_STEP_TIMEOUT", 600))    # one call of the model, the wait for a machine included
WAKE_S = 4                        # still in RunPod's line after this long: a machine is starting
LINK_S = 6 * 3600
TYPES = {"image/jpeg", "image/png", "image/webp"}
MODEL = "faceswap-v1"
LAB_PREFIX = os.environ.get("FS_LAB_PREFIX", "faceswap/labq").strip("/")       # empty: RunPod only
LAB_JOB = "faceswap"              # what the lab worker's heartbeat lists under "pipelines"
OOPS = "Something went wrong on our side. Please try again."

s3 = boto3.client("s3", endpoint_url=os.environ.get("R2_ENDPOINT"), region_name="auto",
                  aws_access_key_id=os.environ.get("R2_ACCESS_KEY_ID"), aws_secret_access_key=os.environ.get("R2_SECRET_ACCESS_KEY"))
session = requests.Session()
session.headers.update({"Authorization": f"Bearer {os.environ.get('RUNPOD_API_KEY', '')}"})
session.mount("https://", requests.adapters.HTTPAdapter(pool_maxsize=16))

PHOTOS = OrderedDict()            # photo id -> {uid, key, status, w, h, faces, clean, ...}
JOBS = {}                         # job id -> the job as /api/job answers it, plus uid and t
USED = {}                         # reservation id -> (when its ticket was used, the job it started)
HITS = defaultdict(deque)
LOCK = threading.RLock()
TURN = threading.Condition()
LINE, RUNNING = [], []            # swaps waiting for their turn / running: {id, uid, paid, bulk, t}

app = FastAPI(title="FaceSwap Pro gateway", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("HS_CORS_ORIGINS", "*").split(","), allow_methods=["GET", "POST"],
                   allow_headers=["*"], max_age=86400)


class Refused(Exception):
    """ends a swap with a sentence for the person; ref=True: one of the new-face photos is the reason"""
    def __init__(self, text, ref=False):
        super().__init__(text)
        self.ref = ref


def log(event, level="info", **f):
    print(json.dumps({"ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "level": level, "event": "fs_" + event,
                      **{k: v for k, v in f.items() if v is not None}}, default=str, ensure_ascii=False), file=sys.stdout, flush=True)


@app.exception_handler(HTTPException)
async def _http_error(request: Request, e: HTTPException):
    d = e.detail if isinstance(e.detail, dict) else {"detail": e.detail}
    return JSONResponse(d, status_code=e.status_code, headers={"cache-control": "no-store"})


@app.middleware("http")
async def _requests(request: Request, call_next):
    t = time.time()
    try:
        r = await call_next(request)
    except Exception as e:  # noqa: BLE001
        log("unhandled_error", "error", path=request.url.path, error=repr(e)[:300], traceback=traceback.format_exc()[-2000:])
        r = JSONResponse({"detail": OOPS}, status_code=500)
    if request.method == "POST" or r.status_code >= 400:
        log("request", "warning" if r.status_code >= 400 else "info", method=request.method, path=request.url.path.split("/api/file/")[0],
            status=r.status_code, ms=round(1000 * (time.time() - t)))
    return r


# ------------------------------------------------------------------ who is asking, and what is paid for
def _verify(prefix, tok):
    if not tok or not SECRET:
        return None
    try:
        ver, payload, sig = tok.strip().split(".")
        want = hmac.new(SECRET.encode(), f"{ver}.{payload}".encode(), hashlib.sha256).hexdigest()
        if ver != prefix or not hmac.compare_digest(want, sig.lower()):
            return None
        d = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    except Exception:  # noqa: BLE001
        return None
    return d if isinstance(d, dict) and isinstance(d.get("exp"), (int, float)) and d["exp"] > time.time() else None


def account(request: Request):
    if not ENDPOINT:
        raise HTTPException(503, {"detail": "FaceSwap Pro is not open yet.", "reason": "not_configured"})
    d = _verify("v1", request.headers.get("x-hs-entitlement"))
    uid = str((d or {}).get("uid") or "")[:64]
    if not uid:
        raise HTTPException(401, {"detail": "Sign in to use FaceSwap Pro.", "reason": "sign_in"})
    return uid


def limit(uid, kind, per_hour):
    q, now = HITS[(kind, uid)], time.time()
    with LOCK:
        while q and now - q[0] > 3600:
            q.popleft()
        if len(q) >= per_hour:
            raise HTTPException(429, "Too many requests. Please wait a little and try again.")
        q.append(now)


def tag(*parts):
    return hmac.new(SECRET.encode(), ".".join(["fs", *map(str, parts)]).encode(), hashlib.sha256).hexdigest()[:24]


async def body_of(request: Request, most=64 << 10):
    raw = await request.body()
    if len(raw) > most:
        raise HTTPException(413, "This request is too large.")
    try:
        b = json.loads(raw)
    except ValueError:
        b = None
    if not isinstance(b, dict):
        raise HTTPException(400, "Expected a JSON object.")
    return b


# ------------------------------------------------------------------ storage
def link(key, ttl=LINK_S, name=None):
    p = {"Bucket": BUCKET, "Key": key}
    if name:
        p["ResponseContentDisposition"] = f'attachment; filename="{name}"'
    return s3.generate_presigned_url("get_object", Params=p, ExpiresIn=ttl)


def file_path(key, now=None):
    """the same picture through this server, with CORS headers: the edge brush has to read its pixels"""
    exp = int((now or time.time()) + LINK_S)
    return f"/api/file/{tag('file', key, exp)}/{exp}/{key}"


def key_of(url):
    path = unquote(urlsplit(url).path).lstrip("/")
    if not path.startswith(f"{BUCKET}/{OUTPUT}/"):
        raise RuntimeError("the worker's result is not where it should be")
    return path[len(BUCKET) + 1:]


def upload_key(key, kind, uid):
    """an upload this server gave this account a link for; the name itself is signed, so a restart forgets nothing"""
    m = re.fullmatch(re.escape(PREFIX) + r"/in/([0-9a-f]{32})_([0-9a-f]{24})_(photo|face)", key) if isinstance(key, str) else None
    if not m or m[3] != kind or not hmac.compare_digest(m[2], tag("up", m[1], kind, uid)):
        raise HTTPException(400, "This upload has expired. Please choose the photo again.")
    return key


def arrived(key):
    try:
        n = s3.head_object(Bucket=BUCKET, Key=key)["ContentLength"]
    except Exception:  # noqa: BLE001
        raise HTTPException(400, "The upload did not finish. Please choose the photo again.")
    if not 0 < n <= MAX_UPLOAD:
        raise HTTPException(413, f"The photo is over {MAX_UPLOAD >> 20} MB.")


def put_json(key, v):
    s3.put_object(Bucket=BUCKET, Key=key, Body=json.dumps(v).encode(), ContentType="application/json")


def get_json(key):
    try:
        return json.loads(s3.get_object(Bucket=BUCKET, Key=key)["Body"].read())
    except s3.exceptions.NoSuchKey:
        return None


# ------------------------------------------------------------------ the model
FLAKY = re.compile(r"name resolution|timed out|timeout|temporar|connection (reset|refused|aborted)|HTTP 5\d\d", re.I)


def model(inp, uid, note=lambda waiting: None, paid=None):
    """one call of the model, waited for; a fault of the machine is tried once more. -> the worker's answer
    paid (True/False) for the swap steps: they wait for their turn in the gateway's one line (attach)"""
    err = None
    for go in range(2):
        try:
            r = _model(inp, uid, note, lab=go == 0, paid=paid)      # the second try always runs at RunPod
            if go == 0 and r.get("error_code") == "image_download_failed" and FLAKY.search(str(r.get("error_message") or r.get("error") or "")):
                # the machine could not reach the bucket for a moment (2026-12-22: "Temporary failure in name resolution" on the lab
                # box, and the person was told the photo could not be read): once more, and that try runs at RunPod
                log("download_retry", "warning", action=inp["action"], user=uid, error=str(r.get("error_message") or r.get("error"))[:200])
                time.sleep(1.5)
                continue
            return r
        except (requests.RequestException, RuntimeError, ValueError) as e:
            err = e
            log("model_fault", "warning", action=inp["action"], user=uid, attempt=go + 1, error=repr(e)[:300])
            time.sleep(1.5)
    raise Refused(OOPS) from err


class _RunPod:
    """RunPod as remote_queue.Hybrid wants it"""
    def submit(self, payload):
        r = session.post(f"{RP}/run", json={"input": {k: v for k, v in payload.items() if k != "pipeline"}}, timeout=30)
        if r.status_code != 200:
            raise RuntimeError(f"run: HTTP {r.status_code}")
        return r.json()["id"]

    def status(self, jid):
        r = session.get(f"{RP}/status/{jid}", timeout=20)
        r.raise_for_status()
        return r.json()

    def cancel(self, jid):
        try:
            session.post(f"{RP}/cancel/{jid}", timeout=15)
        except requests.RequestException:
            pass


CLOUD = _RunPod()
LAB = remote_queue.Hybrid(CLOUD, remote_queue.Queue(s3, BUCKET, LAB_PREFIX), pipelines=(LAB_JOB,), alive_s=float(os.environ.get("FS_LAB_ALIVE_S", 30)),
                          claim_s=float(os.environ.get("FS_LAB_CLAIM_S", 12)), back_s=float(os.environ.get("FS_LAB_BACK_S", 20)),
                          stall_s=1e9) if LAB_PREFIX and BUCKET else None
LAB_TURN = threading.Lock()       # one call at a time asks for the card


def _send(payload, lab):
    """-> (who follows this call, its id). The card is asked by one call at a time: two at once would both see it free."""
    if lab and LAB and LAB_TURN.acquire(timeout=3):
        try:
            return LAB, LAB.submit({**payload, "pipeline": LAB_JOB})
        finally:
            LAB_TURN.release()
    return CLOUD, CLOUD.submit(payload)


# ------------------------------------------------------------------ one line with HeadSwap Pro
# The lab card is HeadSwap Pro's too (one GPU; the two workers take turns on the box). Inside its gateway (app.py calls
# attach), every swap step waits in HeadSwap Pro's scheduler (../scheduler.py, product "fs"): the line, fair share per
# account, paid before free, the card's turns and the RunPod slots are managed in one place for both products. Detection
# is never held (as there). Run on its own (no attach): the card when it is free, RunPod otherwise, as before.
SCHED = None
PRODUCT = "fs"
RUNPOD_SLOTS = int(os.environ.get("FS_SCHED_RUNPOD_SLOTS", 2))      # workersMax of FaceSwap Pro's RunPod endpoint (b8tltgo41iopc4: 2 on 2026-12-22)
STEP_EST_S = float(os.environ.get("FS_STEP_EST_S", 15))           # one swap step on a GPU, for the line's estimates


def _plain(payload):
    return {k: v for k, v in payload.items() if not k.startswith("_")}


def _sched_submit(payload):
    """send a step the line picked: to the card (the hybrid queue, which falls back to RunPod) or to RunPod"""
    inp = _plain(payload)
    if payload.get("_sched_to") == "lab" and LAB:
        return LAB.submit({**inp, "pipeline": LAB_JOB})
    jid = CLOUD.submit(inp)
    if LAB:                             # it comes back to the card if that frees while RunPod starts a machine
        LAB.back[jid] = {"payload": {**inp, "pipeline": LAB_JOB}, "t0": LAB.now(), "local": None}
    return jid


def _sched_finished(real):
    try:
        return (LAB or CLOUD).status(real).get("status") in ("COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT")
    except Exception:  # noqa: BLE001
        return False


def attach(sched):
    """join the gateway's scheduler (app.py does this when it serves us under /fs1)"""
    global SCHED
    sched.add_product(PRODUCT, _sched_submit, _sched_finished, runpod_slots=RUNPOD_SLOTS,
                      lab_free=(lambda p: LAB.local_ok({**_plain(p), "pipeline": LAB_JOB})) if LAB else None)
    if LAB:                             # a step waiting at RunPod comes back to the card only when no swap in line wants it
        LAB.may_take = lambda payload: not sched.lab_wanted()
    SCHED = sched


def _turn(sid, t, note):
    """wait for the line to send this step -> (who follows it, its id)"""
    waited = False
    try:
        while True:
            real = SCHED.real(sid)
            if real is not None:
                return (LAB or CLOUD), real
            if time.time() - t > STEP_S:
                SCHED.drop(sid)
                raise Refused("The service is very busy right now. Please try again in a few minutes.")
            if not waited and time.time() - t > 1:
                waited = True
                note(True)
            SCHED.touch(sid)
            time.sleep(.5)
    finally:
        if waited:
            note(False)


def _model(inp, uid, note, lab=True, paid=None):
    t, waiting, lost, sid = time.time(), False, 0, None
    payload = {**inp, "model": MODEL, "user": uid}
    if lab and SCHED is not None and paid is not None and inp.get("action") == "swap":
        sid = SCHED.add(payload, uid, tier="paid" if paid else "free", est_s=STEP_EST_S, product=PRODUCT)
        at, jid = _turn(sid, t, note)
    else:
        at, jid = _send(payload, lab)
    try:
        while True:
            if sid:
                SCHED.touch(sid)
            if time.time() - t > STEP_S:
                at.cancel(jid)
                raise Refused("The service is very busy right now. Please try again in a few minutes.")
            time.sleep(.5)
            try:
                s, lost = at.status(jid), 0
            except Exception:  # noqa: BLE001  a hiccup of the network, of RunPod or of the bucket
                lost += 1
                if lost > 20:
                    raise
                time.sleep(1.5)
                continue
            st, out = s.get("status"), s.get("output")
            if st == "COMPLETED" and isinstance(out, dict):
                if out.get("error") and "ok" not in out:        # the lab hands a fault of the worker over like this; at RunPod the job is FAILED
                    raise RuntimeError(f"worker: {str(out['error'])[:200]}")
                log("model", action=inp["action"], user=uid, at=_where(jid), seconds=round(time.time() - t, 1))
                return out
            if st in ("COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"):
                raise RuntimeError(f"job {st}: {str(s.get('error'))[:200]}")
            phase = str(out.get("phase") or "") if isinstance(out, dict) else ""
            now = phase.startswith("starting") or (st == "IN_QUEUE" and time.time() - t > WAKE_S)
            if now != waiting:
                waiting = now
                note(waiting)
    finally:
        if waiting:
            note(False)
        if sid:                         # its GPU is free for the next one in line
            SCHED.ended(sid)
        if LAB:                         # the inputs of a finished call are not kept
            back = LAB.back.pop(jid, None)
            for j in (jid, back and back["local"]):
                LAB.jobs.pop(j, None)


def _where(jid):
    """for the logs: lab | runpod | lab>runpod | runpod>lab"""
    if not LAB:
        return "runpod"
    who, moved = LAB.vendor_of(jid)
    return {"own_to_cloud": "lab>runpod", "cloud_to_own": "runpod>lab"}.get(moved, "lab" if who == "own" else "runpod")


def pct(box, w, h):
    x0, y0, x1, y1 = box
    return [round(v, 3) for v in ((x0 + x1) / 2 / w * 100, (y0 + y1) / 2 / h * 100, (x1 - x0) / w * 100, (y1 - y0) / h * 100)]


def same_face(want, faces):
    """number of the face that sits where `want` was, or None"""
    def iou(a, b):
        x = min(a[0] + a[2] / 2, b[0] + b[2] / 2) - max(a[0] - a[2] / 2, b[0] - b[2] / 2)
        y = min(a[1] + a[3] / 2, b[1] + b[3] / 2) - max(a[1] - a[3] / 2, b[1] - b[3] / 2)
        i = max(0, x) * max(0, y)
        return i / (a[2] * a[3] + b[2] * b[3] - i)
    s = [iou(want, f) for f in faces]
    k = s.index(max(s)) if s else -1
    return k if k >= 0 and s[k] >= .3 else None


# ------------------------------------------------------------------ photos
def find_faces(pid):
    p = PHOTOS[pid]
    try:
        if p.get("make"):
            p.pop("make")()
        else:
            too_heavy(p["key"])
        r = model({"action": "detect", "photo": link(p["key"])}, p["uid"], lambda w: p.update(waking=w))
        if not r.get("ok"):
            raise Refused(r.get("error_message") or "This photo could not be read.")
        if not r.get("faces"):
            raise Refused("No face was found in this photo. Use one with a clearly visible face.")
        w, h = r["width"], r["height"]
        p.update(w=w, h=h, faces=[pct(f["box"], w, h) for f in r["faces"][:MAX_FACES]], status="done")
    except Refused as e:
        p.update(status="error", error=str(e))
    except Exception as e:  # noqa: BLE001
        log("photo_failed", "error", user=p["uid"], error=repr(e)[:300], traceback=traceback.format_exc()[-1500:])
        p.update(status="error", error=OOPS)


def too_heavy(key):
    """A progressive JPEG is unpacked whole before it can be read: 108 MP takes about 400 MB, 17 MP about 80, and
    this service shares its 512 MB with HeadSwap and SpotEdit. Any other kind streams. The page sends nothing over 4096 px, so this is only for what comes another way."""
    from PIL import Image
    try:
        im = Image.open(io.BytesIO(s3.get_object(Bucket=BUCKET, Key=key, Range="bytes=0-524287")["Body"].read()))
        heavy = im.width * im.height > HEAVY_PX and bool(im.info.get("progressive") or im.info.get("progression"))
    except Exception:  # noqa: BLE001  not readable from its first part: the model says what is wrong with it
        return
    if heavy:
        raise Refused("This photo is too large. Please save it at 4096 px or less on the longer side and add it again.")


def new_photo(uid, **f):
    pid = "p-" + uuid.uuid4().hex
    with LOCK:
        now = time.time()
        while PHOTOS and now - next(iter(PHOTOS.values()))["t"] > KEEP_H * 3600:
            PHOTOS.popitem(last=False)
        PHOTOS[pid] = {"uid": uid, "t": now, "status": "running", "waking": False, **f}
    threading.Thread(target=find_faces, args=(pid,), daemon=True).start()
    return {"id": pid}


def photo_of(pid, uid):
    p = PHOTOS.get(pid) if isinstance(pid, str) else None
    if not p or p["uid"] != uid:
        raise HTTPException(404, {"detail": "Add the photo again, please.", "reason": "photo_gone"})
    return p


@app.get("/api/health")
def health(lab: int = 0):
    """?lab=1 also says how the lab card is (it asks the bucket, so the page does not)"""
    out = {"ok": True, "configured": bool(ENDPOINT), "running": len(RUNNING), "waiting": len(LINE)}
    if lab and LAB:
        try:
            out["lab"] = LAB.own_status()
        except Exception:  # noqa: BLE001
            out["lab"] = {"error": "the bucket could not be read"}
    return out


@app.post("/api/upload-url")
async def upload_url(request: Request):
    uid, b = account(request), await body_of(request)
    kind, typ, size = b.get("kind"), b.get("content_type"), b.get("size")
    if kind not in ("photo", "face") or typ not in TYPES:
        raise HTTPException(400, "Use JPG, PNG, WebP or HEIC.")
    if not isinstance(size, int) or not 0 < size <= MAX_UPLOAD:
        raise HTTPException(413, f"The photo is over {MAX_UPLOAD >> 20} MB.")
    limit(uid, "upload", 400)
    stem = uuid.uuid4().hex
    key = f"{PREFIX}/in/{stem}_{tag('up', stem, kind, uid)}_{kind}"
    return {"key": key, "url": s3.generate_presigned_url("put_object", Params={"Bucket": BUCKET, "Key": key, "ContentType": typ, "ContentLength": size}, ExpiresIn=900)}


@app.post("/api/photo")
def photo(request: Request, b: dict):
    uid = account(request)
    key = upload_key(b.get("key"), "photo", uid)
    arrived(key)
    limit(uid, "photo", 200)
    return new_photo(uid, key=key, orig=key)


@app.get("/api/photo/{pid}")
def photo_status(pid: str, request: Request):
    p = photo_of(pid, account(request))
    out = {k: p.get(k) for k in ("status", "waking", "w", "h", "faces", "error")}
    if p["status"] == "done":
        out["src"] = link(p.get("show") or p["key"])
    return out


@app.post("/api/reuse")
async def reuse(request: Request):
    uid, b = account(request), await body_of(request, 24 << 20)
    from starlette.concurrency import run_in_threadpool
    j = await run_in_threadpool(job_of, b.get("job"))
    k, m = b.get("take"), b.get("mask")
    if not j or j["uid"] != uid or not isinstance(k, int) or not 0 <= k < len(j["files"]):
        raise HTTPException(404, "This result is no longer here. Please choose a photo again.")
    limit(uid, "photo", 200)
    f = j["files"][k]
    if not m:
        return new_photo(uid, key=f["clean"], orig=f["clean"], show=f["shown"])
    try:
        x, y, png = int(m["x"]), int(m["y"]), base64.b64decode(str(m["png"]).split(",", 1)[-1], validate=True)
    except (KeyError, TypeError, ValueError):
        raise HTTPException(400, "The refined edges could not be read.")
    stem = uuid.uuid4().hex
    p = {"key": f"{PREFIX}/clean/{stem}.png", "show": f"{PREFIX}/clean/{stem}.png"}
    if not j["paid"]:
        p["show"] = f"{PREFIX}/in/{stem}_marked.jpg"

    def make():
        from . import pictures
        with tempfile.TemporaryDirectory() as d:
            fetch(f["clean"], f"{d}/a")
            fetch(j["orig"], f"{d}/o")
            try:
                pictures.blend(f"{d}/a", f"{d}/o", png, x, y, f"{d}/n.png")
            except ValueError:
                raise Refused("The refined edges could not be read. Please try again.")
            store(f"{d}/n.png", p["key"])
            if not j["paid"]:
                pictures.mark(f"{d}/n.png", f"{d}/m.jpg")
                store(f"{d}/m.jpg", p["show"])
    return new_photo(uid, **p, orig=p["key"], make=make)


def fetch(key, path):
    s3.download_file(BUCKET, key, path)


def store(path, key):
    s3.upload_file(path, BUCKET, key, ExtraArgs={"ContentType": {"jpg": "image/jpeg", "png": "image/png"}[key[-3:]]})


# ------------------------------------------------------------------ swaps
@app.post("/api/swap")
def swap(request: Request, b: dict):
    uid = account(request)
    t = _verify("f1", request.headers.get("x-fs-ticket"))
    if not t or t.get("uid") != uid or not t.get("hold") or not isinstance(t.get("n"), int):
        raise HTTPException(402, {"detail": "This swap has no credits reserved for it. Please try again.", "reason": "no_ticket"})
    p, L, n = photo_of(b.get("photo"), uid), b.get("people"), b.get("n")
    kind, paid = "batch" if b.get("kind") == "batch" else "one", t.get("paid") is True
    if kind == "batch" and not (paid and t.get("kind") == "batch"):
        raise HTTPException(403, {"detail": "Batch is for accounts that have bought credits.", "reason": "batch_paid_only"})
    if p["status"] != "done":
        raise HTTPException(400, "The faces in this photo are not found yet.")
    ok = isinstance(L, list) and L and type(n) is int and 1 <= n <= 4 and all(isinstance(x, dict) and type(x.get("face")) is int and 0 <= x["face"] < len(p["faces"])
        and isinstance(x.get("refs"), list) and 1 <= len(x["refs"]) <= 4 for x in L)
    if not ok or len({x["face"] for x in L}) != len(L):
        raise HTTPException(400, "Give at least one person a new face.")
    if len(L) * n > t["n"]:
        raise HTTPException(402, {"detail": "This swap is larger than what was reserved for it.", "reason": "no_ticket"})
    people = [{"face": x["face"], "refs": [upload_key(k, "face", uid) for k in x["refs"]]} for x in L]
    for k in {k for x in people for k in x["refs"]}:
        arrived(k)
    with LOCK:
        now = time.time()
        for h in [h for h, u in USED.items() if now - u[0] > 24 * 3600]:
            del USED[h]
        if t["hold"] in USED:           # sent again after a lost connection: the swap this ticket already started, never a second one
            return {"job": USED[t["hold"]][1]}
        jid = "f-" + uuid.uuid4().hex
        USED[t["hold"]] = (now, jid)
        JOBS[jid] = {"id": jid, "uid": uid, "t": now, "paid": paid, "status": "queued", "n": n, "people": len(L), "done": 0, "take": 1, "face": people[0]["face"],
                     "step_at": 0, "wake": False, "files": [], "swapped": [], "misses": [], "map": [{"face": x["face"], "ref": x["refs"][0]} for x in people],
                     "photo": {k: p.get(k) for k in ("key", "show", "w", "h", "faces")}, "orig": p["orig"], "mark": None, "error": None, "seconds": None}
    threading.Thread(target=run, args=(jid, people, kind == "batch"), daemon=True).start()
    log("swap", job=jid, user=uid, paid=paid, kind=kind, people=len(L), n=n, hold=t["hold"])
    return {"job": jid}


def turn(me):
    """is it this swap's turn? Paid accounts first, single swaps before batch, then first come first served; an account gets
    more than PER_USER only when nobody else is waiting; one that has waited three minutes goes before the rest"""
    if len(RUNNING) >= PARALLEL:
        return False
    now = time.time()
    many = lambda x: sum(r["uid"] == x["uid"] for r in RUNNING) >= PER_USER  # noqa: E731
    return min(LINE, key=lambda x: (many(x), now - x["t"] < 180, not x["paid"], x["bulk"], x["t"])) is me


def run(jid, people, batch):
    J = JOBS[jid]
    me = {"id": jid, "uid": J["uid"], "paid": J["paid"], "bulk": batch, "t": time.time()}
    with TURN:
        LINE.append(me)
        while not turn(me):
            TURN.wait(1)
        LINE.remove(me)
        RUNNING.append(me)
    try:
        J.update(status="running", t0=time.time())
        steps(J, people, batch)
        J["seconds"] = round(time.time() - J["t0"], 1)
        J.update(status="done" if J["files"] else "error", refused=not J["files"])
    except Refused as e:                # what was finished before is delivered and charged
        J.update(status="done" if J["files"] else "error", error=str(e), ref=e.ref)
    except Exception as e:  # noqa: BLE001
        log("swap_failed", "error", job=jid, error=repr(e)[:300], traceback=traceback.format_exc()[-1500:])
        J.update(status="done" if J["files"] else "error", error=OOPS)
    finally:
        with TURN:
            RUNNING.remove(me)
            TURN.notify_all()
    J["ended"] = time.time()
    for go in range(3):                 # so a restart, "Recent" and the site's settlement can still read it
        try:
            put_json(f"{PREFIX}/jobs/{jid}.json", J)
            if J["files"]:
                s3.put_object(Bucket=BUCKET, Key=f"{PREFIX}/users/{tag('user', J['uid'])}/{10 ** 14 - int(J['t'] * 1000):014d}_{jid}", Body=b"")
            break
        except Exception as e:  # noqa: BLE001
            log("job_not_stored", "warning", job=jid, error=repr(e)[:200])
            time.sleep(1)
    log("swap_end", job=jid, user=J["uid"], paid=J["paid"], status=J["status"], results=len(J["files"]), billable=billable(J), missed=len(J["misses"]), seconds=J["seconds"], error=J["error"])


def billable(J):
    return sum(map(len, J["swapped"]))


def check_refs(J, people, note):
    """Before any swap: a new-face photo with no face in it. Only where it saves something: a group photo (the people swapped
    before were thrown away when a later one's photo had no face: 2026-12-22, three tries in a minute) or a person with more
    than one photo (that one is left out and the others are used). One person with one photo: the swap itself says so at once."""
    if len(people) < 2 and all(len(p["refs"]) < 2 for p in people):
        return
    found = {}
    for p in people:
        keep = []
        for i, key in enumerate(p["refs"]):
            if key not in found:
                q = model({"action": "detect", "photo": link(key)}, J["uid"], note)
                found[key] = bool(q.get("faces")) if q.get("ok", True) else None      # None: not read; the swap will say why
            if found[key] is not False:
                keep.append(key)
        dropped = len(p["refs"]) - len(keep)
        if not keep:
            who = f"Person {p['face'] + 1}: " if len(J["photo"]["faces"]) > 1 else ""
            n = len(p["refs"])
            raise Refused(who + ("No face was found in the new-face photo." if n == 1 else f"No face was found in any of the {n} new-face photos.")
                          + " Use a photo with a clearly visible face.", True)
        if dropped:
            log("refs_dropped", "info", job=J["id"], user=J["uid"], face=p["face"], dropped=dropped, kept=len(keep))
            p["refs"] = keep


def steps(J, people, batch):
    P, uid = J["photo"], J["uid"]

    def note(waiting):                  # waiting for a machine is not part of the swap's own time
        if waiting:
            J.update(wake=True, wake_at=time.time())
        elif J.get("wake"):
            J["t0"] += time.time() - J["wake_at"]
            J["wake"] = False
    check_refs(J, people, note)
    for k in range(J["n"]):
        now, ok = None, []
        for p in people:
            J.update(take=k + 1, face=p["face"], step_at=round(time.time() - J["t0"], 1))
            idx = p["face"]
            if now:
                q = model({"action": "detect", "photo": link(now)}, uid, note)
                idx = same_face(P["faces"][p["face"]], [pct(f["box"], q["width"], q["height"]) for f in q.get("faces") or []])
            r = {"error_code": "face_not_swapped"}
            for _ in range((2 if batch else 1) if idx is not None else 0):      # a batch has one result a photo: one more try with another seed, at no cost
                r = model({"action": "swap", "photo": link(now or P["key"]), "refs": [link(x) for x in p["refs"]], "face": idx, "seed": random.randrange(1 << 30),
                           "variations": 1, "watermark": False}, uid, note, paid=J["paid"])
                if r.get("ok") or r.get("error_code") != "face_not_swapped":
                    break
            if r.get("ok"):
                now = key_of(r["results"][0]["url"])
                ok.append(p["face"])
            elif r.get("error_code") == "face_not_swapped":
                J["misses"].append([k + 1, p["face"]])
            else:
                who = f"Person {p['face'] + 1}: " if len(P["faces"]) > 1 else ""
                raise Refused(who + (r.get("error_message") or OOPS), str(r.get("field") or "").startswith("refs"))
            J["done"] += 1
        if ok:
            f = deliver(J, now, k)
            with LOCK:
                J["files"].append(f)
                J["swapped"].append(ok)


def deliver(J, clean, k):
    """the finished picture under the job's own name; a free account's is marked first, and its original with it, so refining
    edges never takes the mark off"""
    d = f"{PREFIX}/out/{J['id']}"
    if J["paid"]:
        key = f"{d}/v{k + 1}.png"
        s3.copy_object(Bucket=BUCKET, Key=key, CopySource={"Bucket": BUCKET, "Key": clean})
        if k == 0:                      # beside the results, so the site's My images can show before and after
            try:
                s3.copy_object(Bucket=BUCKET, Key=f"{d}/original", CopySource={"Bucket": BUCKET, "Key": J["orig"]})
            except Exception as e:  # noqa: BLE001
                log("original_not_kept", "warning", job=J["id"], error=repr(e)[:200])
        return {"clean": key, "shown": key}
    from . import pictures
    try:
        with tempfile.TemporaryDirectory() as t:
            fetch(clean, f"{t}/a")
            pictures.mark(f"{t}/a", f"{t}/m.jpg")
            key = f"{d}/v{k + 1}.jpg"
            store(f"{t}/m.jpg", key)
            if not J["mark"]:
                fetch(J["orig"], f"{t}/o")
                pictures.mark(f"{t}/o", f"{t}/om.jpg", like=(J["photo"]["w"], J["photo"]["h"]))
                store(f"{t}/om.jpg", f"{d}/original.jpg")
                J["mark"] = f"{d}/original.jpg"
    except Exception as e:  # noqa: BLE001
        log("mark_failed", "error", job=J["id"], error=repr(e)[:300], traceback=traceback.format_exc()[-1500:])
        raise Refused("The result could not be finished. Please try again.") from e
    return {"clean": clean, "shown": key}


JOB_ID = re.compile(r"f-[0-9a-f]{32}")


def job_of(jid):
    if not isinstance(jid, str) or not JOB_ID.fullmatch(jid):
        return None
    j = JOBS.get(jid)
    if j is None:                       # finished before this server restarted
        j = get_json(f"{PREFIX}/jobs/{jid}.json")
        if j and time.time() - j["t"] > KEEP_H * 3600:
            j = None
        if j:
            JOBS.setdefault(jid, j)
    return j


def shown(J, base):
    """the job with its pictures, for the account that made it"""
    with LOCK:
        F, swapped = list(J["files"]), list(J["swapped"])
    P = J["photo"]
    src = link(P.get("show") or P["key"])
    ext = lambda f: f["shown"][-3:]  # noqa: E731
    return {"photo": {"src": src, "w": P["w"], "h": P["h"], "faces": P["faces"]}, "n": J["n"], "people": J["people"], "done": J["done"], "take": J["take"], "face": J["face"],
            "step_at": J["step_at"], "wake": J["wake"], "elapsed": round((time.time() if J["status"] == "running" else J.get("ended") or time.time()) - J["t0"], 1) if J.get("t0") else 0,
            "results": [{"src": link(f["shown"]), "px": base + file_path(f["shown"]), "download": link(f["shown"], name=f"faceswap-pro-{i + 1}.{ext(f)}")} for i, f in enumerate(F)],
            "swapped": swapped, "misses": list(J["misses"]), "map": [{"face": m["face"], "ref": link(m["ref"])} for m in J["map"]], "at": J["t"],
            "px": base + file_path(J["mark"] or J["orig"]), "seconds": J["seconds"], "error": J["error"], "ref": J.get("ref"), "refused": J.get("refused")}


def own_base(request: Request):
    host = request.headers.get("x-forwarded-host") or request.headers.get("host") or ""
    scheme = "http" if re.match(r"(localhost|127\.0\.0\.1)(:|$)", host) else "https"
    return f"{scheme}://{host}/fs1"


@app.get("/api/job/{jid}")
def job(jid: str, request: Request):
    """without a token: only how it ended and what to charge, which is what the site's server asks"""
    j = job_of(jid)
    if not j:
        raise HTTPException(404, "This swap is not known here.")
    out = {"id": jid, "status": j["status"], "billable_images": billable(j) if j["status"] == "done" else 0, "watermarked": not j["paid"]}
    d = _verify("v1", request.headers.get("x-hs-entitlement"))
    if d and str(d.get("uid")) == j["uid"]:
        out.update(shown(j, own_base(request)))
        if j["status"] == "queued":
            with TURN:
                out["ahead"] = sum(x["t"] < j["t"] for x in LINE)
    return JSONResponse(out, headers={"cache-control": "no-store"})


@app.get("/api/recent")
def recent(request: Request):
    uid = account(request)
    r = s3.list_objects_v2(Bucket=BUCKET, Prefix=f"{PREFIX}/users/{tag('user', uid)}/", MaxKeys=20)
    out = []
    for o in r.get("Contents") or []:
        j = job_of(o["Key"].rsplit("_", 1)[-1])
        if j and j["uid"] == uid and j["files"]:
            out.append({"id": j["id"], "status": "done", "watermarked": not j["paid"], **shown(j, own_base(request))})
    return JSONResponse(out, headers={"cache-control": "no-store"})


@app.get("/api/file/{sig}/{exp}/{key:path}")
def file(sig: str, exp: int, key: str):
    if exp < time.time() or not hmac.compare_digest(sig, tag("file", key, exp)):
        raise HTTPException(404, "This link has expired. Open the result again.")
    try:
        o = s3.get_object(Bucket=BUCKET, Key=key)
    except s3.exceptions.NoSuchKey:
        raise HTTPException(404, "This picture is no longer here.")
    return StreamingResponse(o["Body"].iter_chunks(256 << 10), media_type=o.get("ContentType") or "application/octet-stream",
                             headers={"content-length": str(o["ContentLength"]), "cache-control": "private, max-age=3600"})


# ------------------------------------------------------------------ files are kept a day
def clean_up(now=None):
    """delete what is older than KEEP_H (plus an hour) in this service's own two folders, and forget its jobs"""
    now, n = now or time.time(), 0
    for prefix in (PREFIX, OUTPUT):
        if prefix.count("/") < 1:       # never a whole top-level folder of the shared bucket
            continue
        for page in s3.get_paginator("list_objects_v2").paginate(Bucket=BUCKET, Prefix=prefix + "/"):
            old = [{"Key": o["Key"]} for o in page.get("Contents") or [] if now - o["LastModified"].timestamp() > (KEEP_H + 1) * 3600]
            if old:
                s3.delete_objects(Bucket=BUCKET, Delete={"Objects": old, "Quiet": True})
                n += len(old)
    with LOCK:
        for j in [j for j, v in JOBS.items() if now - v["t"] > KEEP_H * 3600]:
            del JOBS[j]
    return n


def _keeper():
    time.sleep(120)
    while True:
        try:
            n = clean_up()
            if n:
                log("cleaned", files=n)
        except Exception as e:  # noqa: BLE001
            log("clean_up_failed", "warning", error=repr(e)[:200])
        time.sleep(3600)


if ENDPOINT and SECRET and BUCKET and os.environ.get("FS_CLEAN_UP", "1").strip() != "0":
    threading.Thread(target=_keeper, daemon=True).start()
