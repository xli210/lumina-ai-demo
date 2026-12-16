"""SpotEdit 2.0 gateway: the API that nanopocket.ai/image-edit talks to, in front of the RunPod load-balancer endpoint that
runs the SpotEdit 2.0 worker (Photo, Clothes and Face editors, expression sliders, jobs).

It runs inside the HeadSwap Pro gateway's service (../app.py sends every request under /se2/ here, with /se2 taken off),
so it uses that service's RUNPOD_API_KEY and HS_ENTITLEMENT_SECRET; the paths below are as this app sees them.

RunPod wants the account key on every request (Authorization: Bearer), so the browser can't call the endpoint itself; this
server adds the key and passes /api/* through:

    /api/*            -> https://<endpoint>.api.runpod.ai/api/*   (same method, body, query; the answer as it comes)
    GET /api/gpu      {"gpu": "ready" | "starting"}: asks the worker's /ping, which also wakes one up
    GET /api/billing/<job>   what the site's backend needs to settle a reservation (see below)
    GET /api/health   {"ok": true}

- One kept-alive connection pool to RunPod: a slider step costs ~150 ms instead of ~800 ms with a new TLS handshake each time.
- Sticky worker: a photo, its open face and its jobs and results live in one worker's memory, and the endpoint can run
  more than one worker. RunPod names the worker in X-Runpod-Worker-Id; this server remembers which worker has each photo,
  job and result file and sends every request about one of them to that worker (a soft pin: if the worker is gone RunPod
  picks another one, which answers 410, and the page uploads the photo again). A cookie is the fallback; it is not sent
  across sites, and the page (nanopocket.ai) and this service (onrender.com) are different sites.
- POST /api/photo/from-result {file}: a result of this account's becomes a new photo on the same worker, from the worker's
  own copy, which is never watermarked. The page uses it to edit a version again: the picture it shows to an account that
  has never bought credits is watermarked, and uploading that would bake the mark into the photo.
- Lab GPU first (SF_LAB_KEY set; optional): our own GPU runs the same worker image behind a Cloudflare Tunnel (it connects
  out, no open port; lab/ has how it runs there). It counts as one more worker, named "lab" in the records above. A health
  check asks its /ping every SF_LAB_CHECK seconds (default 10); only the worker's own {"status": "healthy"} counts. While it
  answers, an account with nothing on a worker yet goes there, and RunPod is not asked at all (no RunPod worker wakes up);
  at most SF_LAB_MAX_SESSIONS accounts (default 4; 0 = no limit) at once, an account counting until it has been quiet
  SF_LAB_IDLE seconds (default 180); the next new one goes to RunPod. While the lab doesn't answer, everything goes to
  RunPod as before: a request about a photo there gets RunPod's 410 and the page uploads the photo again; an edit running
  there is given up at once (status error: the site gives the credits back, and it is never charged later even if the lab
  comes back and finishes it). A request that may have reached the lab (a read timeout) is not repeated on RunPod, so a
  paid edit never runs twice. The tunnel's hostname is public, so every request carries X-Lab-Key (SF_LAB_KEY) and the
  lab's front proxy refuses requests without it. Its URL: SF_LAB_URL when fixed (a named tunnel); otherwise the lab tells
  it (a quick tunnel gets a new URL whenever it restarts): POST /api/lab/url {"url"} with X-Lab-Key, every minute and when
  it changes; only https://*.trycloudflare.com (SF_LAB_URL_HOSTS), dropped when not told again for 5 minutes.
  An account's last worker (LAST_WORKER) counts for SF_LAST_IDLE seconds (default 1800); after that it starts afresh.
- Cold start: while no worker runs, RunPod answers "no workers available" (or holds the request up to 2 min). Requests are
  retried here for up to SF_START_WAIT seconds (default 420), so the page only sees a slow first answer.

Who may use it (the site's backend signs both with HS_ENTITLEMENT_SECRET, the same secret as HeadSwap Pro's gateway):
- X-HS-Entitlement  v1.<b64url {"uid","paid","exp"}>.<hex HMAC>   on every /api/* call except /api/file/*, /api/billing/*
  and /api/health: a signed-in NanoPocket account. Without it: 401 {"reason": "sign_in"}.
- X-SE-Ticket       e2.<b64url {"uid","hold","credits","paid","exp"}>.<hex HMAC>   on /api/edit and /api/refine: the site has
  reserved `credits` for this one edit (hold = the reservation's id). One ticket makes one job. Without a valid ticket for
  this account, or with one worth less than this photo's price: 402. So an edit nobody has paid for never reaches the GPU.
  The "e2" prefix keeps HeadSwap Pro's "t1" swap tickets (same secret) from being accepted here, and the other way round.

Billing (the gateway keeps no balances; the site charges):
- Price per finished edit by the photo's size, SF_CREDIT_TIERS (default "4:10,12:15,24:20,60:25" = up to 4 MP 10 credits,
  up to 12 MP 15, up to 24 MP 20, up to 60 MP 25; MP = width x height / 1e6). /api/photo answers {"credits", "mp"};
  /api/edit and /api/refine answer {"credits"}. Slider previews (/api/face/live) are free.
- The site settles a reservation by asking GET /api/billing/<job>: {"found", "status", "billable_images", "credits",
  "watermarked"}. status "done" = charge (billable_images 1), "error" or "cancelled" = give it back, anything else = not
  final yet. POST /api/job/<job>/cancel (the page's Cancel) marks a job not yet done as cancelled.
  If the page stopped asking about the job (a closed tab), this asks the worker itself. found false (an unknown job, e.g.
  after a restart) = give it back. Each finished job is also logged once as event "billable" (uid, hold, job, credits).
- Watermark: the ticket's "paid" (the account has ever bought credits, as the site's backend saw it when it reserved the
  credits) decides it. Results are marked when this gateway serves /api/file/<name>.jpg (watermark.py, the same mark as
  SpotEdit 1.0), so the GPU server needs no change. SF_WATERMARK_MODE: "credits" (default), "always", "never".

Env: RUNPOD_API_KEY, HS_ENTITLEMENT_SECRET (both the HeadSwap Pro gateway's), and optional RUNPOD_FAST_ENDPOINT
     (default gmo6pksd9uho7f), SF_CREDIT_TIERS, SF_WATERMARK_MODE, SF_START_WAIT, SF_CORS_ORIGINS (comma list of the pages'
     origins; default https://nanopocket.ai,https://www.nanopocket.ai), SF_LAB_KEY, SF_LAB_URL, SF_LAB_URL_HOSTS,
     SF_LAB_CHECK, SF_LAB_MAX_SESSIONS, SF_LAB_IDLE, SF_LAST_IDLE.
Memory: the service has 512 MB. Watermarking streams through libvips (watermark.py), one picture at a time, and the cache of
     marked pictures is capped by size.
"""
import base64
import hashlib
import hmac
import json
import os
import threading
import time
from collections import OrderedDict

import anyio
import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response

KEY = os.environ["RUNPOD_API_KEY"]
ENDPOINT = os.environ.get("RUNPOD_FAST_ENDPOINT", "gmo6pksd9uho7f")
BASE = f"https://{ENDPOINT}.api.runpod.ai"
START_WAIT = float(os.environ.get("SF_START_WAIT", "420"))
PASS_HEADERS = ("content-type", "x-render-ms", "x-lane-ms", "cache-control", "content-disposition")
COOKIE = "sf_worker"
ENTITLEMENT_SECRET = os.environ.get("HS_ENTITLEMENT_SECRET", "")
WATERMARK_MODE = os.environ.get("SF_WATERMARK_MODE", "credits")
TIERS = sorted((float(a), int(b)) for a, b in (x.split(":") for x in os.environ.get("SF_CREDIT_TIERS", "4:10,12:15,24:20,60:25").split(",")))
# photo id -> {w, h, credits, worker}; job id -> {credits, wm, uid, hold, photo, kind, worker, t, status};
# result file -> {wm, uid, worker}
PHOTOS, JOBS, FILES = {}, {}, {}
LAST_WORKER = {}                      # account -> the worker it last used: a new upload (a reference image, say) goes there too
LAST_T = {}                           # account -> when it last used it
LAST_IDLE = float(os.environ.get("SF_LAST_IDLE", "1800"))
HOLDS = {}                            # reservation id -> job id, or "" while its edit is being started: one ticket, one job
MARKED = OrderedDict()                # result file -> watermarked JPEG bytes (a few, so a page that shows one picture often doesn't redo it)
MARKED_MAX_BYTES = 48 * 1024 * 1024   # the cache of marked pictures, at most
LOCK = threading.Lock()
CORS = {o.strip().rstrip("/") for o in os.environ.get("SF_CORS_ORIGINS", "https://nanopocket.ai,https://www.nanopocket.ai").split(",") if o.strip()}
OPEN_PATHS = ("/api/file/", "/api/billing/")     # <img> loads results without headers; the site's backend asks about jobs
FINAL = ("done", "error", "cancelled")

LAB = "lab"                           # the worker name of our own GPU in the records
LAB_KEY = os.environ.get("SF_LAB_KEY", "")
LAB_URL = os.environ.get("SF_LAB_URL", "").strip().rstrip("/") if LAB_KEY else ""
LAB_PUSHED = bool(LAB_KEY) and not LAB_URL     # the lab tells its URL (POST /api/lab/url)
LAB_URL_HOSTS = tuple(h.strip() for h in os.environ.get("SF_LAB_URL_HOSTS", ".trycloudflare.com").split(",") if h.strip())
LAB_CHECK = float(os.environ.get("SF_LAB_CHECK", "10"))
LAB_MAX = int(os.environ.get("SF_LAB_MAX_SESSIONS", "4"))
LAB_IDLE = float(os.environ.get("SF_LAB_IDLE", "180"))
LAB_USERS = {}                        # account on the lab -> when it last asked something
LAB_STATE = {"ok": False, "since": 0.0, "why": "not checked yet" if LAB_KEY else "off", "url": LAB_URL, "url_t": 0.0}
LAB_DOWN = (502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530)   # the tunnel or the lab's proxy: no worker behind it

RP = httpx.Client(headers={"Authorization": f"Bearer {KEY}", "User-Agent": "spotedit2-gateway"},
                  timeout=httpx.Timeout(150, connect=20), limits=httpx.Limits(max_connections=64, max_keepalive_connections=32))
LC = httpx.Client(headers={"X-Lab-Key": LAB_KEY, "User-Agent": "spotedit2-gateway"}, timeout=httpx.Timeout(150, connect=5),
                  limits=httpx.Limits(max_connections=64, max_keepalive_connections=32)) if LAB_KEY else None
app = FastAPI(docs_url=None, redoc_url=None)


def log(event, **f):
    print(json.dumps(dict(t=time.strftime("%H:%M:%S"), event=event, **f)), flush=True)


def credits_for(w, h):
    mp = w * h / 1e6
    return next((c for top, c in TIERS if mp <= top), TIERS[-1][1])


def _b64d(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def verify(prefix, tok):
    """the payload of a token the site's backend signed (prefix.payload.hmac), or None: wrong prefix, bad signature, expired"""
    if not tok or not ENTITLEMENT_SECRET:
        return None
    try:
        ver, payload, sig = tok.strip().split(".")
        if ver != prefix:
            return None
        want = hmac.new(ENTITLEMENT_SECRET.encode(), f"{ver}.{payload}".encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(want, sig.lower()):
            return None
        data = json.loads(_b64d(payload))
    except Exception:  # noqa: BLE001
        return None
    if not isinstance(data, dict) or not isinstance(data.get("exp"), (int, float)) or data["exp"] < time.time():
        return None
    return data


def account(request: Request):
    """the signed-in account's id from X-HS-Entitlement, or None"""
    data = verify("v1", request.headers.get("x-hs-entitlement"))
    uid = str((data or {}).get("uid") or "")[:64]
    return uid or None


def watermark_for(paid: bool) -> bool:
    if WATERMARK_MODE == "never":
        return False
    if WATERMARK_MODE == "always":
        return True
    return not paid


def marked(name, data):
    """the result with the NanoPocket.ai watermark, as 1.0 draws it; high-quality JPEG like the original file"""
    with LOCK:
        if name in MARKED:
            MARKED.move_to_end(name)
            return MARKED[name]
    from .watermark import mark_jpeg
    b = mark_jpeg(data)
    with LOCK:
        MARKED[name] = b
        while MARKED and sum(len(v) for v in MARKED.values()) > MARKED_MAX_BYTES:
            MARKED.popitem(last=False)
    return b


def lab_ok():
    return LAB_STATE["ok"]


def lab_mark(ok, why=""):
    if LAB_STATE["ok"] != ok:
        log("lab_up" if ok else "lab_down", why=why[:200])
        LAB_STATE.update(ok=ok, since=time.time())
    LAB_STATE["why"] = why[:200]


def lab_down_answer(r: httpx.Response) -> bool:
    """an answer from the tunnel or the lab's proxy, not from the worker (the worker's errors are JSON with "detail")"""
    return r.status_code in LAB_DOWN and "detail" not in r.text[:400].lower()


def lab_check():
    if LAB_PUSHED and LAB_STATE["url"] and time.time() - LAB_STATE["url_t"] > 300:
        log("lab_url_stale", url=LAB_STATE["url"])     # the lab stopped telling its URL: it is not there any more
        LAB_STATE["url"] = ""
    if not LAB_STATE["url"]:
        lab_mark(False, "no lab URL")
        return
    try:
        r = LC.get(LAB_STATE["url"] + "/ping", timeout=5)
        try:                              # the worker's own answer, not an empty 200 from something in between
            healthy = r.status_code == 200 and r.json().get("status") == "healthy"
        except ValueError:
            healthy = False
        lab_mark(healthy, f"ping {r.status_code}" + ("" if healthy or r.status_code != 200 else " (not the worker)"))
    except httpx.HTTPError as e:
        lab_mark(False, type(e).__name__)


def _lab_watch():
    while True:
        lab_check()
        time.sleep(LAB_CHECK)


def lab_room(uid):
    """may this account use the lab now? It may if it is there already, or if fewer than LAB_MAX accounts are"""
    now = time.time()
    with LOCK:
        for u in [u for u, t in LAB_USERS.items() if now - t > LAB_IDLE]:
            del LAB_USERS[u]
        if uid in LAB_USERS or LAB_MAX <= 0 or len(LAB_USERS) < LAB_MAX:
            if uid:
                LAB_USERS[uid] = now
            return True
    return False


def route(path, form, uid, cookie):
    """where this request goes: LAB, a RunPod worker id, or "" (any RunPod worker)"""
    w = _pinned(path, form)
    if not w:
        with LOCK:
            w = LAST_WORKER.get(uid) if time.time() - LAST_T.get(uid, 0) < LAST_IDLE else None
        w = w or cookie or None
        if w != LAB and w:
            return w                      # the account works on a RunPod worker: its photos are there
        w = LAB if lab_ok() and lab_room(uid) else ""
    if w == LAB and uid:
        with LOCK:
            LAB_USERS[uid] = time.time()
    return w


def send(where, method, path, **kw):
    """one request to the lab or to RunPod (pinned to a worker when given) -> httpx.Response"""
    if where == LAB:
        if not LAB_STATE["url"]:
            raise httpx.ConnectError("no lab URL")
        return LC.request(method, f"{LAB_STATE['url']}{path}", **kw)
    if where:
        kw["headers"] = {**kw.get("headers", {}), "X-Runpod-Worker-Id": where}
    return RP.request(method, f"{BASE}{path}", **kw)


def lab_job_lost(job):
    """a lab job whose lab can't be reached: given up now, so the site gives its credits back"""
    with LOCK:
        m = JOBS.get(job)
        if m and m.get("status") not in FINAL:
            m["status"] = "error"
            log("lab_job_lost", job=job, uid=m["uid"], hold=m["hold"])


def runpod_waiting(r: httpx.Response) -> bool:
    """RunPod's own "no worker yet" answers (the worker's answers are JSON with "detail", or images)"""
    if r.status_code not in (400, 404, 408, 429, 500, 502, 503, 504):
        return False
    t = r.text[:400].lower()
    return "detail" not in t and ("no worker" in t or "worker" in t or r.status_code in (502, 503, 504))


def cors(request: Request, r: Response):
    if request.url.path.startswith("/api/"):
        r.headers["Vary"] = "Origin"          # always: a picture first shown as a plain <img> must not be reused for the close-up's CORS load
    o = request.headers.get("origin", "").rstrip("/")
    if o and o in CORS:
        r.headers.update({"Access-Control-Allow-Origin": o, "Access-Control-Allow-Credentials": "true", "Vary": "Origin",
                          "Access-Control-Allow-Headers": "content-type, x-hs-entitlement, x-se-ticket", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                          "Access-Control-Expose-Headers": "X-Render-Ms, X-Lane-Ms, X-Watermarked", "Access-Control-Max-Age": "600"})
    return r


@app.middleware("http")
async def guard(request: Request, call_next):
    p = request.url.path
    if request.method == "OPTIONS":
        return cors(request, Response(status_code=204))
    if p.startswith("/api/") and p not in ("/api/health", "/api/lab/url") and not p.startswith(OPEN_PATHS) and not account(request):
        return cors(request, JSONResponse({"detail": "Sign in to NanoPocket.ai to edit photos.", "reason": "sign_in"}, status_code=401))
    return cors(request, await call_next(request))


@app.get("/api/health")
def health():
    return {"ok": True, "secret": bool(ENTITLEMENT_SECRET), "jobs": len(JOBS),
            "lab": {"on": LC is not None, "ok": lab_ok(), "why": LAB_STATE["why"], "since": int(LAB_STATE["since"]), "sessions": len(LAB_USERS)}}


@app.get("/api/gpu")
def gpu(request: Request):
    """ready = a worker answers; starting = none yet (this request makes RunPod start one)"""
    w = route("", {}, account(request), request.cookies.get(COOKIE))
    if w == LAB:
        return {"gpu": "ready"}       # the lab answered its last health check; RunPod is not woken
    h = {"X-Runpod-Worker-Id": w} if w else {}
    try:
        r = RP.get(BASE + "/ping", headers=h, timeout=4)
        return {"gpu": "ready" if r.status_code == 200 else "starting"}
    except httpx.HTTPError:
        return {"gpu": "starting"}


def _job_status(job, j):
    """remember what the worker said about a job of ours -> (its record, True the first time it is done)"""
    with LOCK:
        meta = JOBS.get(job)
        if not meta:
            return None, False
        st = j.get("status")
        first = False
        if meta.get("status") == "cancelled":       # cancelled on the page: never billable, whatever the worker says now
            return dict(meta), False
        if meta.get("status") == "error" and st == "done":
            return dict(meta), False      # given up (its lab was gone): never billable, even if the lab finished it later
        if st == "done":
            for k in ("url", "download_url", "draft_url", "mask_url"):
                if isinstance(j.get(k), str) and j[k].startswith("/api/file/"):
                    FILES[j[k][len("/api/file/"):]] = dict(wm=meta["wm"], uid=meta["uid"], worker=meta.get("worker"))
            first = meta.get("status") != "done"
            meta["status"] = "done"
        elif st == "error" and meta.get("status") != "done":
            meta["status"] = "error"
        return dict(meta), first


def _billable(job, meta):
    log("billable", uid=meta["uid"], hold=meta["hold"], job=job, kind=meta["kind"], credits=meta["credits"], watermarked=meta["wm"])


@app.get("/api/billing/{job}")
def billing(job: str):
    """for the site's backend: may this job's reservation be charged? Asks the worker when the page stopped asking."""
    with LOCK:
        meta = dict(JOBS[job]) if job in JOBS else None
    if not meta:
        return {"found": False}
    if meta.get("status") not in FINAL:
        lab_job = meta.get("worker") == LAB
        try:
            r = send(meta.get("worker") or "", "GET", f"/api/job/{job}", timeout=20)
            if lab_job and lab_down_answer(r):
                raise httpx.ConnectError("lab down")
            if r.status_code == 200:
                m, first = _job_status(job, r.json())
                if first:
                    _billable(job, m)
                meta = m or meta
            elif r.status_code in (404, 410) and not runpod_waiting(r):
                # the worker that had it is gone and the one that answered doesn't know it: it will never finish
                with LOCK:
                    if job in JOBS and JOBS[job].get("status") not in FINAL:
                        JOBS[job]["status"] = "error"
                meta["status"] = "error"
        except httpx.HTTPError:
            if lab_job:                       # the lab that has it is gone: given up, credits back
                lab_job_lost(job)
                meta["status"] = "error"
        except ValueError:
            pass                              # not final: the site asks again later
    st = meta.get("status") or "running"
    return {"found": True, "status": st, "billable_images": 1 if st == "done" else 0, "credits": meta["credits"],
            "watermarked": meta["wm"], "hold": meta["hold"], "model": "spotedit-2"}


def _ticket(request: Request, uid: str):
    t = verify("e2", request.headers.get("x-se-ticket"))
    if not t or str(t.get("uid") or "") != uid or not isinstance(t.get("hold"), str) or not t["hold"]:
        return None
    if not isinstance(t.get("credits"), int) or t["credits"] <= 0:
        return None
    return t


def _pinned(path, form):
    """the worker that has what this request is about (its photo, job or result file), or None"""
    with LOCK:
        if path in ("face/open", "face/live", "edit"):
            rec = PHOTOS.get(form.get("photo_id"))
        elif path == "refine":
            rec = JOBS.get(form.get("job"))
        elif path.startswith("job/"):
            rec = JOBS.get(path[4:])
        elif path.startswith("file/"):
            rec = FILES.get(path[5:])
        else:
            rec = None
        return (rec or {}).get("worker")


def _price(path, form):
    """this edit's price and the photo it is for (a refine is the same edit again inside the user's area: priced as the edit it redoes)"""
    with LOCK:
        if path == "edit":
            photo = form.get("photo_id")
        else:
            photo = (JOBS.get(form.get("job")) or {}).get("photo")
        ph = PHOTOS.get(photo)
    return (ph["credits"] if ph else TIERS[-1][1]), photo     # unknown size (the gateway restarted): the top price, never free


@app.post("/api/job/{job}/cancel")
def cancel_job(job: str, request: Request):
    """the page cancelled this edit: unless it is already done, it is never billed (the site gives the credits back).
    The worker may still finish it; its result is then not used."""
    uid = account(request)
    with LOCK:
        meta = JOBS.get(job)
        if not meta or meta.get("uid") != uid:
            return JSONResponse({"detail": "That edit is not yours or not known here."}, status_code=404)
        if meta.get("status") != "done":
            meta["status"] = "cancelled"
        st = meta["status"]
    log("cancelled", uid=uid, hold=meta["hold"], job=job, status=st)
    return {"status": st}


@app.post("/api/photo/from-result")
async def photo_from_result(request: Request):
    """a result of this account's as a new photo, on the worker that made it, from its clean copy (see the top)"""
    uid = account(request)
    form = await request.form()
    name = str(form.get("file") or "")
    with LOCK:
        f = dict(FILES.get(name) or {})
    if not f or f.get("uid") != uid or not name.endswith(".jpg"):
        return JSONResponse({"detail": "That result is not available here any more."}, status_code=404)
    where = f.get("worker") or ""
    if where == LAB and not lab_ok():
        return JSONResponse({"detail": "That result is no longer on the GPU server."}, status_code=410)
    try:
        got = await anyio.to_thread.run_sync(lambda: send(where, "GET", f"/api/file/{name}", timeout=60))
        if got.status_code != 200 or runpod_waiting(got):
            return JSONResponse({"detail": "That result is no longer on the GPU server."}, status_code=410)
        up = await anyio.to_thread.run_sync(lambda: send(where, "POST", "/api/photo", files={"file": (name, got.content, "image/jpeg")}))
    except httpx.HTTPError:
        return JSONResponse({"detail": "The GPU server did not answer. Please try again."}, status_code=503)
    if up.status_code != 200:
        return Response(up.content, status_code=up.status_code, headers={k: v for k, v in up.headers.items() if k.lower() in PASS_HEADERS})
    worker = LAB if where == LAB else (up.headers.get("x-runpod-worker-id") or f.get("worker"))
    if worker:
        with LOCK:
            LAST_WORKER[uid], LAST_T[uid] = worker, time.time()
    content, _, _ = bill("photo", {}, up, uid, None, worker)
    return Response(content, media_type="application/json")


@app.post("/api/lab/url")
async def lab_url(request: Request):
    """the lab's current tunnel URL, told by the lab itself (X-Lab-Key)"""
    if not LAB_PUSHED or not hmac.compare_digest(request.headers.get("x-lab-key", "").encode(), LAB_KEY.encode()):
        return JSONResponse({"detail": "no"}, status_code=403)
    try:
        u = str((await request.json()).get("url") or "").strip().rstrip("/")
    except Exception:  # noqa: BLE001
        return JSONResponse({"detail": "bad body"}, status_code=422)
    host = u[len("https://"):] if u.startswith("https://") else ""
    if u and (not host or "/" in host or "@" in host or ":" in host or not host.endswith(LAB_URL_HOSTS)):
        return JSONResponse({"detail": "not a lab URL"}, status_code=422)
    changed = u != LAB_STATE["url"]
    LAB_STATE.update(url=u, url_t=time.time())
    if changed:
        log("lab_url", url=u)
        await anyio.to_thread.run_sync(lab_check)        # into use now, not at the next check
    return {"ok": True, "lab_ok": lab_ok()}


@app.api_route("/api/{path:path}", methods=["GET", "POST"])
async def proxy(path: str, request: Request):
    body = await request.body()
    uid = account(request)
    if path.startswith("job/"):
        with LOCK:
            owner = JOBS.get(path[4:], {}).get("uid")
        if owner and owner != uid:
            return JSONResponse({"detail": "That edit belongs to another account."}, status_code=403)
    paid_edit = request.method == "POST" and path in ("edit", "refine")
    # the form fields name the photo or job (small; an upload's file is not read here)
    form = await request.form() if request.method == "POST" and path in ("edit", "refine", "face/open", "face/live") else {}
    ticket = None
    if paid_edit:
        ticket = _ticket(request, uid)
        if not ticket:
            return JSONResponse({"detail": "Your credits for this edit were not reserved. Please try again.", "reason": "ticket"}, status_code=402)
        price, _ = _price(path, form)
        if ticket["credits"] < price:
            return JSONResponse({"detail": f"This edit costs {price} credits. Please try again.", "reason": "price", "credits": price}, status_code=402)
        with LOCK:
            if ticket["hold"] in HOLDS:
                return JSONResponse({"detail": "That reservation was already used. Please try again.", "reason": "ticket_used"}, status_code=402)
            HOLDS[ticket["hold"]] = ""        # taken while this edit starts; given back below if no job comes of it
    h = {k: v for k, v in request.headers.items() if k.lower() == "content-type"}
    cookie = request.cookies.get(COOKIE)
    where = route(path, form, uid, cookie)
    lab_job = path.startswith("job/") and where == LAB
    url = f"/api/{path}" + (f"?{request.url.query}" if request.url.query else "")
    t0, tries, job = time.time(), 0, None
    try:
        if where == LAB:
            if not lab_ok():
                where = ""                    # its lab is down: RunPod (410 for a photo there; the page uploads it again)
            else:
                try:
                    r = await anyio.to_thread.run_sync(lambda: send(LAB, request.method, url, content=body, headers=h))
                    if lab_down_answer(r):
                        lab_mark(False, f"{path}: {r.status_code}")
                        where = ""
                except (httpx.ConnectError, httpx.ConnectTimeout) as e:     # never reached the worker: safe to send to RunPod
                    lab_mark(False, f"{path}: {type(e).__name__}")
                    where = ""
                except httpx.HTTPError as e:      # it may have reached the worker (a paid edit could have started): no second try
                    log("lab_error", path=path, why=type(e).__name__)
                    if not lab_job:
                        return JSONResponse({"detail": "The editor didn't answer. Please try again."}, status_code=503)
                    where = ""
            if where == "":
                if lab_job:                   # RunPod doesn't know a lab job: given up (credits back)
                    lab_job_lost(path[4:])
                    return JSONResponse({"id": path[4:], "status": "error",
                                         "error": "The GPU running this edit stopped. Your credits were not charged. Please try again."})
                log("lab_fallback", path=path)
        while where != LAB:
            tries += 1
            try:
                r = await anyio.to_thread.run_sync(lambda: send(where, request.method, url, content=body, headers=h))
                if not runpod_waiting(r):
                    break
                why = f"{r.status_code} {r.text[:120]}"
            except httpx.HTTPError as e:            # a request held while a worker starts can time out here
                r, why = None, type(e).__name__
            if time.time() - t0 > START_WAIT:
                log("gave_up", path=path, tries=tries, why=why)
                return JSONResponse({"detail": "The GPU is taking too long to start. Please try again in a minute."}, status_code=503)
            await anyio.sleep(3)
        if tries > 1:
            log("waited_for_worker", path=path, seconds=round(time.time() - t0, 1), tries=tries)
        wid = LAB if where == LAB else (r.headers.get("x-runpod-worker-id") or where or None)
        content, extra = r.content, None
        if r.status_code == 200:
            # in a thread: watermarking a big picture takes seconds and must not hold up the service's other requests
            content, extra, job = await anyio.to_thread.run_sync(lambda: bill(path, form, r, uid, ticket, wid))
    finally:
        if ticket and not job:
            with LOCK:
                if HOLDS.get(ticket["hold"]) == "":
                    del HOLDS[ticket["hold"]]
    out = Response(content, status_code=r.status_code, headers={k: v for k, v in r.headers.items() if k.lower() in PASS_HEADERS})
    if extra:
        out.headers["X-Watermarked"] = extra
    rw = LAB if where == LAB else r.headers.get("x-runpod-worker-id")
    if rw and uid:
        with LOCK:
            LAST_WORKER[uid], LAST_T[uid] = rw, time.time()
    if rw and rw != cookie:
        # host-only cookie on the API's host, path / : sent with the page's fetches and <img> loads (same site as nanopocket.ai)
        out.set_cookie(COOKIE, rw, max_age=1800, path="/", httponly=True, samesite="lax",
                       secure=request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https")
    return out


def bill(path, form, r, uid, ticket, worker):
    """prices and watermarks on the worker's answers -> (content, X-Watermarked header or None, job id of a paid edit or None)"""
    if path == "photo":
        j = r.json()
        w, h = int(j.get("w") or 0), int(j.get("h") or 0)
        if j.get("id") and w and h:
            with LOCK:
                PHOTOS[j["id"]] = dict(w=w, h=h, credits=credits_for(w, h), worker=worker)
            j.update(credits=credits_for(w, h), mp=round(w * h / 1e6, 1))
        return json.dumps(j).encode(), None, None
    if path in ("edit", "refine"):
        j = r.json()
        job = j.get("job")
        if not job:
            return r.content, None, None
        price, photo = _price(path, form)
        wm = watermark_for(ticket.get("paid") is True)
        with LOCK:
            JOBS[job] = dict(credits=price, wm=wm, uid=uid, hold=ticket["hold"], photo=photo, kind=path, worker=worker,
                             t=time.time(), status="queued")
            HOLDS[ticket["hold"]] = job
        log("edit", uid=uid, hold=ticket["hold"], job=job, kind=path, credits=price, watermarked=wm)
        j["credits"] = price
        return json.dumps(j).encode(), None, job
    if path.startswith("job/"):
        j = r.json()
        job = path[4:]
        meta, first = _job_status(job, j)
        if meta and j.get("status") == "done":
            j.update(credits=meta["credits"], billable_images=1, model="spotedit-2", watermarked=meta["wm"])
        if first:
            _billable(job, meta)
        return json.dumps(j).encode(), None, None
    if path.startswith("file/"):
        name = path[5:]
        with LOCK:
            wm = (FILES.get(name) or {}).get("wm", True)     # a result this gateway didn't hand out (e.g. after a restart): marked
        if name.endswith(".jpg") and wm:
            return marked(name, r.content), "1", None
        return r.content, None, None
    return r.content, None, None


def _forget():
    """drop what is older than the worker keeps (30 min) plus the site's settle window"""
    while True:
        time.sleep(600)
        cut = time.time() - 3 * 3600
        with LOCK:
            for job in [k for k, v in JOBS.items() if v["t"] < cut]:
                HOLDS.pop(JOBS[job]["hold"], None)
                del JOBS[job]
            if len(LAST_WORKER) > 5000:
                LAST_WORKER.clear()
                LAST_T.clear()
            if len(PHOTOS) > 5000:
                for k in list(PHOTOS)[: len(PHOTOS) - 5000]:
                    del PHOTOS[k]
            if len(FILES) > 20000:
                for k in list(FILES)[: len(FILES) - 20000]:
                    del FILES[k]


threading.Thread(target=_forget, daemon=True).start()
if LC is not None and LAB_CHECK > 0:      # SF_LAB_CHECK=0: no checks of its own (the tests call lab_check)
    threading.Thread(target=_lab_watch, daemon=True).start()
