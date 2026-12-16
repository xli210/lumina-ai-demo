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
     origins; default https://nanopocket.ai,https://www.nanopocket.ai).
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
HOLDS = {}                            # reservation id -> job id, or "" while its edit is being started: one ticket, one job
MARKED = OrderedDict()                # result file -> watermarked JPEG bytes (a few, so a page that shows one picture often doesn't redo it)
MARKED_MAX_BYTES = 48 * 1024 * 1024   # the cache of marked pictures, at most
LOCK = threading.Lock()
CORS = {o.strip().rstrip("/") for o in os.environ.get("SF_CORS_ORIGINS", "https://nanopocket.ai,https://www.nanopocket.ai").split(",") if o.strip()}
OPEN_PATHS = ("/api/file/", "/api/billing/")     # <img> loads results without headers; the site's backend asks about jobs
FINAL = ("done", "error", "cancelled")

RP = httpx.Client(headers={"Authorization": f"Bearer {KEY}", "User-Agent": "spotedit2-gateway"},
                  timeout=httpx.Timeout(150, connect=20), limits=httpx.Limits(max_connections=64, max_keepalive_connections=32))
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
    if p.startswith("/api/") and p != "/api/health" and not p.startswith(OPEN_PATHS) and not account(request):
        return cors(request, JSONResponse({"detail": "Sign in to NanoPocket.ai to edit photos.", "reason": "sign_in"}, status_code=401))
    return cors(request, await call_next(request))


@app.get("/api/health")
def health():
    return {"ok": True, "secret": bool(ENTITLEMENT_SECRET), "jobs": len(JOBS)}


@app.get("/api/gpu")
def gpu(request: Request):
    """ready = a worker answers; starting = none yet (this request makes RunPod start one)"""
    with LOCK:
        w = LAST_WORKER.get(account(request)) or request.cookies.get(COOKIE)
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
        h = {"X-Runpod-Worker-Id": meta["worker"]} if meta.get("worker") else {}
        try:
            r = RP.get(f"{BASE}/api/job/{job}", headers=h, timeout=20)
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
        except (httpx.HTTPError, ValueError):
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
    h = {"X-Runpod-Worker-Id": f["worker"]} if f.get("worker") else {}
    try:
        got = await anyio.to_thread.run_sync(lambda: RP.get(f"{BASE}/api/file/{name}", headers=h, timeout=60))
        if got.status_code != 200 or runpod_waiting(got):
            return JSONResponse({"detail": "That result is no longer on the GPU server."}, status_code=410)
        up = await anyio.to_thread.run_sync(lambda: RP.post(f"{BASE}/api/photo", files={"file": (name, got.content, "image/jpeg")}, headers=h))
    except httpx.HTTPError:
        return JSONResponse({"detail": "The GPU server did not answer. Please try again."}, status_code=503)
    if up.status_code != 200:
        return Response(up.content, status_code=up.status_code, headers={k: v for k, v in up.headers.items() if k.lower() in PASS_HEADERS})
    worker = up.headers.get("x-runpod-worker-id") or f.get("worker")
    if worker:
        with LOCK:
            LAST_WORKER[uid] = worker
    content, _, _ = bill("photo", {}, up, uid, None, worker)
    return Response(content, media_type="application/json")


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
    with LOCK:
        last = LAST_WORKER.get(uid)
    w = _pinned(path, form) or last or request.cookies.get(COOKIE)
    if w:
        h["X-Runpod-Worker-Id"] = w
    url = f"{BASE}/api/{path}" + (f"?{request.url.query}" if request.url.query else "")
    t0, tries, job = time.time(), 0, None
    try:
        while True:
            tries += 1
            try:
                r = await anyio.to_thread.run_sync(lambda: RP.request(request.method, url, content=body, headers=h))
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
        wid = r.headers.get("x-runpod-worker-id") or w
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
    rw = r.headers.get("x-runpod-worker-id")
    if rw and uid:
        with LOCK:
            LAST_WORKER[uid] = rw
    if rw and rw != w:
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
            if len(PHOTOS) > 5000:
                for k in list(PHOTOS)[: len(PHOTOS) - 5000]:
                    del PHOTOS[k]
            if len(FILES) > 20000:
                for k in list(FILES)[: len(FILES) - 20000]:
                    del FILES[k]


threading.Thread(target=_forget, daemon=True).start()
