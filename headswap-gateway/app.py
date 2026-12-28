"""HeadSwap Pro (model id "headswap-pro") gateway: the web page's API, served on top of the RunPod serverless endpoint.

Billing hint: /api/swap and a finished /api/job carry "model" and "billable_images" (= the number of variations
delivered). Credits for a swap = credits per image x billable_images.

The page (web/index.html) talks to this server only; the RunPod key and the R2 keys stay here.

    POST /api/warm                  start a GPU while the user picks photos (at most once a minute)
    GET  /api/entitlement           {"watermark": bool, "reason"} for the caller's entitlement token
    POST /api/photo   file          upload the photo -> {"id", "status": "detecting"}; detection runs on the GPU
    GET  /api/photo/<id>            {"status": "queued|running|done|error", "phase", "width", "height", "faces", "default_face"}
    POST /api/swap    photo_id, face, variations, seed, head (file), model ("v1"|"v2")  -> {"job", "watermark", "model_version"}
    GET  /api/job/<id>              {"status": "queued|running|done|error", "phase", "step", "steps", "variation", "n",
                                     "pipeline", "before", "watermarked", "results": [{"url", "download_url", "seconds", "size"}]}
    POST /api/group-swap  photo_id, casts (JSON [{"face", "head_key"}]), variations, seed, model  -> {"job", "people", "images"}
                                    several people in one photo, each with their own new head (see "Group swaps" below);
                                    its job is read with GET /api/job/<id> like any other
    GET  /api/result/<id>/<i>       the i-th finished picture of a job (0 = first in "results"), served from here so the page can
                                    load it back as a new photo ("Use as new photo"; the bucket's links carry no CORS headers)
    POST /api/client-log            the page reports its own errors here (JSON)
    GET  /api/admin/logs            recent log records (header X-HS-Admin-Key: HS_ADMIN_KEY)
    GET  /api/health

Watermark (same rule as Face Studio): users who have never bought credits get a "NanoPocket.ai" watermark, users who
have bought credits at least once never do. Only the site's backend knows that, so it signs it: the page sends the
header X-HS-Entitlement with a token made by the site's backend with HS_ENTITLEMENT_SECRET (see make_token.py):
    v1.<base64url(JSON {"uid": "...", "paid": true|false, "exp": <unix time>})>.<hex HMAC-SHA256 of "v1.<payload>">
No token, a bad signature, an expired token or "paid": false -> watermark. The page never decides it. The worker
watermarks before it uploads, and a job that was asked for a watermark but comes back without "watermarked": true is
reported as an error, never delivered. HS_WATERMARK_MODE: "credits" (default, the rule above), "always", "never".

Swap tickets (added by NanoPocket): the page cannot talk to this gateway for free. With HS_TICKET_REQUIRED=1 every POST /api/swap
must carry the header X-HS-Ticket, made by the site's backend only AFTER it has reserved the credits for the swap:
    t1.<base64url(JSON {"uid", "hold", "n", "paid", "exp"})>.<hex HMAC-SHA256 of "t1.<payload>", same HS_ENTITLEMENT_SECRET>
  hold  the credit reservation this swap is paid from; a ticket works for ONE swap (a second use is refused)
  n     how many images were paid for; the swap may ask for fewer, never more
  paid  whether the user has ever bought credits: it replaces the X-HS-Entitlement header for the watermark decision
No ticket, a bad signature, an expired ticket or a used one -> HTTP 402 and nothing reaches the GPU.

Logs: one JSON line per event on stdout (Render's log view): every request (id, path, status, time, client, user),
every RunPod call that fails, every job's submission and outcome with its timings. Every response carries
X-Request-ID; error bodies carry "request_id", which the page shows, so a user's report leads to the exact lines.
The same id travels to the worker (input.request_id) and into its logs and R2 records. Errors (gateway faults, failed
or refused jobs, page errors) are also kept as JSON records in R2 under HS_LOG_PREFIX (default headswap/logs/gateway)
and in memory for /api/admin/logs.

Direct uploads (added by NanoPocket): the browser sends the photo and the new head straight to R2, not through this server, so
Render never carries (or holds in memory) the image bytes. POST /api/upload-url {"kind": "photo"|"head", "content_type", "size"}
returns {"key", "url"}: a presigned PUT for one object, valid HS_UPLOAD_TTL seconds and for exactly the declared size. The page
PUTs the file to it, then sends the key to /api/photo (form field "key") or /api/swap (form field "head_key"). Only keys this
server issued are accepted (it keeps a register), so a client cannot point it at other objects in the bucket. The bucket needs a
CORS rule that allows PUT from the site (the same one Face Studio uses). With HS_TICKET_REQUIRED=1 file uploads through this
server are refused unless HS_ALLOW_FILE_UPLOADS=1.

Photos and heads go to R2 (HS_INPUT_PREFIX) and reach the worker as short-lived presigned links, so request bodies to
RunPod stay tiny whatever the photo size. Detection and swaps are RunPod async jobs polled by the page through this
server, so no request here waits through a GPU cold start (proxies such as Cloudflare cut requests at ~100 s).
State is in memory: run one instance (photos are kept HS_PHOTO_TTL seconds; the page re-uploads after that).

Lab card (trial, HS_LAB_WORKER=1): a job may run on a lab GPU that is lent to us while its owner does not use it (lab_worker/). It goes there only when that
worker's heartbeat in R2 (HS_LAB_PREFIX, default headswap/labq) is fresh and says it is free; otherwise, and whenever the worker does not take it within HS_LAB_CLAIM_S,
goes quiet, fails or gives the card back, the same input goes to RunPod (remote_queue.Hybrid, the video studio's hybrid queue). Job ids at the lab start with "q-".
Off without a deploy: put the object <HS_LAB_PREFIX>/disabled in the bucket (delete it to turn the lab back on). Unset HS_LAB_WORKER: RunPod only, as before.

Paid accounts first (HS_FREE_WAIT_S, default 45): a swap of an account that has bought credits (the ticket's "paid") never waits: the lab
card when it is free, RunPod at once when it is not; HS_LAB_SHARE does not apply to it. A free account's swap that finds the card busy
waits in this server's line (job id "w-..." for its whole life; vendor "line" until it is sent), behind every paid swap, first come first
served: the card takes the first one in line when it is free; one that has waited HS_FREE_WAIT_S goes to RunPod. Detection is never held.
HS_FREE_WAIT_S=0: no line. A restart forgets the line (its jobs read as LOST, like any job of an earlier instance).
Scheduler (scheduler.py, 2026-12-17; HS_SCHEDULER=0 turns it off): every swap with a ticket (and every swap step of a group) is taken,
never refused, and waits here for a free GPU (the lab card, or one of HS_SCHED_RUNPOD_SLOTS at RunPod) instead of in RunPod's own line.
Who goes next is weighted fair per account (the ticket's "tier": pro 4, paid 3, free 1; batch items after single swaps), one account runs
at most HS_SCHED_PER_USER at once while others wait, and a swap that has waited HS_SCHED_AGING_S goes before fresher ones. Job ids start
with "s-"; /api/job answers a waiting one with its position, ahead, wait_s and tier. The free line above is not used for these swaps.
Two models: "v1" (Nano HeadSwap Pro 1.0, unchanged) and "v2" (Nano HeadSwap Pro 2.0). A worker that supports both takes the choice as
input.model. POST /api/swap takes the form field "model"; without it HS_DEFAULT_MODEL applies ("v1"
until the new page is live, so the old page and Batch behave exactly as before). A job only goes to the lab card when its model is in
HS_LAB_MODELS (default "v1": the lab runs an older image without v2). A finished job whose worker does not confirm the model asked for
(an old worker ignores input.model) is never delivered: v2 asked, anything else back -> error. "model" in the answers stays MODEL_ID
(billing); the model version is "model_version".

Group swaps (HS_GROUP_ENABLED=1, the default): POST /api/group-swap gives several people in one photo a new head each. Every take
(variation, its own seed) swaps them one after another, left to right: step i swaps person i into the result of step i-1, as a
one-image swap job. Before every step after the first the current picture is detected again and the person is found by the box
they had in the original (best overlap), so a changed head can never shift the numbering. Only the last step of a take is
watermarked (for a free account), so a mark is never swapped over. A take that fails at any step delivers nothing.
The ticket pays for people x takes images ("n"); billable_images of a finished group = people x takes delivered.
Up to HS_GROUP_MAX_PEOPLE people (default 6); at most HS_GROUP_PARALLEL takes (all groups together) run at once, the others
wait their turn. The steps run in this server's threads: a restart ends the groups that were running, their job id is then
unknown (404) and the site gives the credits back. Group job ids start with "g-".
"""
import base64
import calendar
import contextvars
import hashlib
import hmac
import json
import os
import random
import re
import sys
import threading
import time
import traceback
import uuid
from collections import defaultdict, deque
from urllib.parse import parse_qs, unquote, urlsplit

import boto3
import requests
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

import remote_queue
import scheduler

RUNPOD_KEY = os.environ["RUNPOD_API_KEY"]
ENDPOINT = os.environ["RUNPOD_ENDPOINT_ID"]
RP = f"https://api.runpod.ai/v2/{ENDPOINT}"
BUCKET = os.environ["R2_BUCKET"]
INPUT_PREFIX = os.environ.get("HS_INPUT_PREFIX", "headswap/input").strip("/")
LOG_PREFIX = os.environ.get("HS_LOG_PREFIX", "headswap/logs/gateway").strip("/")
MAX_UPLOAD = int(os.environ.get("HS_MAX_UPLOAD_BYTES", 25 << 20))
PHOTO_TTL = int(os.environ.get("HS_PHOTO_TTL", 3 * 3600))
SWAPS_PER_HOUR = int(os.environ.get("HS_SWAPS_PER_HOUR", 30))
# 0 puts swaps with a ticket under SWAPS_PER_HOUR again (the switch back, without a code change).
TICKETED_SWAPS_UNLIMITED = os.environ.get("HS_TICKETED_SWAPS_UNLIMITED", "1").strip() != "0"
PHOTOS_PER_HOUR = int(os.environ.get("HS_PHOTOS_PER_HOUR", 60))
CLIENT_LOGS_PER_HOUR = int(os.environ.get("HS_CLIENT_LOGS_PER_HOUR", 60))
ENTITLEMENT_SECRET = os.environ.get("HS_ENTITLEMENT_SECRET", "")
WATERMARK_MODE = os.environ.get("HS_WATERMARK_MODE", "credits").strip().lower()
ADMIN_KEY = os.environ.get("HS_ADMIN_KEY", "")
TICKET_REQUIRED = os.environ.get("HS_TICKET_REQUIRED", "0").strip() == "1"
ALLOW_FILE_UPLOADS = (not TICKET_REQUIRED) or os.environ.get("HS_ALLOW_FILE_UPLOADS", "0").strip() == "1"
UPLOADS_PER_HOUR = int(os.environ.get("HS_UPLOADS_PER_HOUR", 120))
UPLOAD_TTL = int(os.environ.get("HS_UPLOAD_TTL", 600))     # how long a presigned upload link works
UPLOAD_TYPES = ("image/jpeg", "image/png", "image/webp")
MODEL_ID = os.environ.get("HS_MODEL_ID", "headswap-pro")
MODEL_VERSIONS = ("v1", "v2")
DEFAULT_MODEL = os.environ.get("HS_DEFAULT_MODEL", "v1").strip().lower()
if DEFAULT_MODEL not in MODEL_VERSIONS:
    DEFAULT_MODEL = "v1"
LAB_MODELS = {m.strip().lower() for m in os.environ.get("HS_LAB_MODELS", "v1").split(",") if m.strip()}
GROUP_ENABLED = os.environ.get("HS_GROUP_ENABLED", "1").strip() == "1"
GROUP_MAX_PEOPLE = max(1, int(os.environ.get("HS_GROUP_MAX_PEOPLE", 6)))
GROUP_PARALLEL = max(1, int(os.environ.get("HS_GROUP_PARALLEL", 3)))
GROUP_STEP_TIMEOUT = int(os.environ.get("HS_GROUP_STEP_TIMEOUT", 900))      # seconds one step (detect or swap) may take, queue included
GROUP_MARK = "g-"
MAX_VARIATIONS = 4
MAX_TICKET_IMAGES = MAX_VARIATIONS * GROUP_MAX_PEOPLE                       # a group ticket pays for people x takes
LINK_TTL = 2 * 3600        # how long the worker may take to fetch an input
assert WATERMARK_MODE in ("credits", "always", "never"), f"HS_WATERMARK_MODE must be credits/always/never"
s3 = boto3.client("s3", endpoint_url=os.environ["R2_ENDPOINT"], region_name="auto",
                  aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"], aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"])
session = requests.Session()
session.headers.update({"Authorization": f"Bearer {RUNPOD_KEY}", "Content-Type": "application/json"})
LAB = os.environ.get("HS_LAB_WORKER", "0").strip() == "1"
LAB_PREFIX = os.environ.get("HS_LAB_PREFIX", "headswap/labq").strip("/")
LAB_PIPELINE = "headswap"          # what the lab worker's heartbeat says it can do
LAB_SHARE = max(0.0, min(1.0, float(os.environ.get("HS_LAB_SHARE", "1"))))      # how much of the free accounts' swaps is offered to the lab card
# Paid accounts first (2026-12-05). A swap of an account that has bought credits never waits: the lab card when it is free, RunPod at once
# when it is not (HS_LAB_SHARE does not apply to it). A free account's swap that finds the card busy waits in this server's line, behind
# every paid swap, for up to HS_FREE_WAIT_S seconds, first come first served: the card takes the first one in line when it is free, and
# one that has waited that long goes to RunPod. 0 = no line (free swaps as before). Detection is never held.
FREE_WAIT_S = max(0.0, float(os.environ.get("HS_FREE_WAIT_S", "45")))
WAIT_MARK = "w-"                    # job id of a free swap in the line, kept for its whole life (WAITING maps it to the real job)
# The scheduler (2026-12-17, scheduler.py): every swap with a ticket waits for its turn here and is sent only when a GPU is free,
# weighted fair per account (Pro 4, credits 3, free 1), single swaps before batch items, nobody turned away. It replaces the free
# line above for those swaps. HS_SCHEDULER=0: off (swaps go as before), without a code change.
SCHED_ON = os.environ.get("HS_SCHEDULER", "1").strip() != "0"
SCHED_RUNPOD_SLOTS = int(os.environ.get("HS_SCHED_RUNPOD_SLOTS", 3))       # RunPod workersMax of the endpoint
SCHED_PER_USER = int(os.environ.get("HS_SCHED_PER_USER", 2))               # one account's swaps running at once while others wait
SCHED_AGING_S = float(os.environ.get("HS_SCHED_AGING_S", 180))             # a swap that waited this long goes before the rest
# the lab card is FaceSwap Pro's too (faceswap1/, in this line as product "fs"): a paid swap that finds it busy waits for
# it, one job at most, up to CARD_PAID_WAIT_S (0: paid swaps never wait, RunPod at once as before)
CARD_PAID_WAIT_S = max(0.0, float(os.environ.get("CARD_PAID_WAIT_S", 30)))

PHOTOS = {}        # photo id -> {"key", "job", "t", "faces", "width", "height", "default_face", "error", "rid", "uid"}
UPLOADS = {}       # object key -> {"uid", "kind", "t", "size"}: what this server has issued an upload link for
UPLOAD_KEY = re.compile(r"^%s/\d{8}/([0-9a-f]{32})_([0-9a-f]{24})_(photo|head)$" % re.escape(INPUT_PREFIX))
USED_TICKETS = {}  # reservation id -> time it was used (a ticket pays for one swap)
JOBS = {}          # RunPod job id -> {"t", "n", "photo", "watermark", "uid", "rid", "done"}
GROUPS = {}        # group job id -> {"t", "photo", "casts", "boxes", "mv", "watermark", "takes": [...], "hold", ...} (see group_swap)
GROUP_SLOTS = threading.Semaphore(GROUP_PARALLEL)
WAITING = {}       # waiting job id (WAIT_MARK) -> {"payload", "t0", "job": its id at the card or RunPod once sent, "why", "sent_t"}; insertion order = the line
_WAIT_LOCK = threading.Lock()
LOCK = threading.Lock()
HITS = defaultdict(deque)
RECENT = deque(maxlen=500)          # recent log records, for /api/admin/logs
_last_warm = [0.0]
class _Ctx:
    """Request id / user of the request being served, for log lines. ContextVars (not threading.local) because
    FastAPI runs sync endpoints in a thread pool; Starlette copies the request's context into that thread."""
    _rid = contextvars.ContextVar("rid", default=None)
    _uid = contextvars.ContextVar("uid", default=None)
    rid = property(lambda self: self._rid.get(), lambda self, v: self._rid.set(v))
    uid = property(lambda self: self._uid.get(), lambda self, v: self._uid.set(v))
    _paid = contextvars.ContextVar("paid", default=None)     # a swap: True / False (from its ticket or token); anything else: None
    paid = property(lambda self: self._paid.get(), lambda self, v: self._paid.set(v))
    _tier = contextvars.ContextVar("tier", default=None)     # a swap with a ticket: "pro" | "paid" | "free" (the scheduler's tier); else None
    tier = property(lambda self: self._tier.get(), lambda self, v: self._tier.set(v))
    _lane = contextvars.ContextVar("lane", default="now")    # "bulk" for a batch item, "now" otherwise
    lane = property(lambda self: self._lane.get(), lambda self, v: self._lane.set(v))


_ctx = _Ctx()
# 64 x 64 grey PNG: a detect on it finds no face in a few ms, but it makes RunPod start a worker
WARM_PNG = ("iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAATUlEQVR42u3PQQ0AAAgEIDX5RTeFDzdoQCepz6aeExAQEBAQEBAQ"
            "EBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQELi3oiwCAJt186UAAAAASUVORK5CYII=")

app = FastAPI(title="HeadSwap Pro gateway", docs_url="/api/docs", redoc_url=None, openapi_url="/api/openapi.json")
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("HS_CORS_ORIGINS", "*").split(","),
                   allow_methods=["GET", "POST"], allow_headers=["*"], expose_headers=["X-Request-ID"])


# ------------------------------------------------------------------ logging
def jlog(event, level="info", **fields):
    """One JSON line per event; also kept in memory for /api/admin/logs."""
    rec = {"ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "level": level, "event": event,
           "request_id": getattr(_ctx, "rid", None), "user": getattr(_ctx, "uid", None)}
    rec.update({k: v for k, v in fields.items() if v is not None})
    rec = {k: v for k, v in rec.items() if v is not None}
    RECENT.append(rec)
    print(json.dumps(rec, default=str, ensure_ascii=False), file=sys.stdout, flush=True)
    return rec


def record(kind, body):
    """Keep an error record in R2 (<HS_LOG_PREFIX>/<kind>/<day>/<time>_<id>.json) in the background."""
    rid = body.get("request_id") or getattr(_ctx, "rid", None) or uuid.uuid4().hex[:12]
    key = f"{LOG_PREFIX}/{kind}/{time.strftime('%Y-%m-%d', time.gmtime())}/{time.strftime('%H%M%S', time.gmtime())}_{rid}.json"
    rec = {"ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "endpoint": ENDPOINT, "request_id": rid,
           "user": getattr(_ctx, "uid", None), **body}

    def put():
        try:
            s3.put_object(Bucket=BUCKET, Key=key, ContentType="application/json",
                          Body=json.dumps(rec, default=str, ensure_ascii=False, indent=1).encode())
        except Exception as e:  # noqa: BLE001
            print(json.dumps({"level": "error", "event": "record_write_failed", "key": key, "error": repr(e)}), flush=True)

    threading.Thread(target=put, daemon=True).start()
    return key


def client_ip(request: Request):
    return (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "?")).split(",")[0].strip()


_RID_OK = re.compile(r"^[A-Za-z0-9._-]{6,64}$")


@app.middleware("http")
async def request_log(request: Request, call_next):
    incoming = request.headers.get("x-request-id", "")
    _ctx.rid = incoming if _RID_OK.match(incoming) else uuid.uuid4().hex[:16]
    _ctx.uid = None
    t = time.time()
    path = request.url.path
    try:
        response = await call_next(request)
    except Exception as e:  # noqa: BLE001  (normally handled by on_error below)
        tb = traceback.format_exc()
        jlog("unhandled_error", level="error", path=path, error=f"{type(e).__name__}: {e}", traceback=tb)
        record("errors", {"kind": "gateway_exception", "path": path, "error": f"{type(e).__name__}: {e}", "traceback": tb})
        response = JSONResponse({"detail": "Something went wrong on our side. Please try again.",
                                 "request_id": _ctx.rid}, status_code=500)
    response.headers["X-Request-ID"] = _ctx.rid
    quiet = request.method == "GET" and response.status_code < 400 and (path.startswith(("/api/job/", "/api/photo/"))
                                                                        or path == "/api/health")
    if not quiet:          # polls are logged only when they change state (see job / photo_status)
        jlog("request", level="warning" if response.status_code >= 400 else "info", method=request.method, path=path,
             status=response.status_code, ms=round(1000 * (time.time() - t)), ip=client_ip(request))
    return response


@app.exception_handler(HTTPException)
async def on_http_error(request: Request, exc: HTTPException):
    return JSONResponse({"detail": exc.detail, "request_id": getattr(_ctx, "rid", None)}, status_code=exc.status_code)


@app.exception_handler(RequestValidationError)
async def on_validation_error(request: Request, exc: RequestValidationError):
    jlog("bad_request", level="warning", path=request.url.path, errors=exc.errors())
    return JSONResponse({"detail": "The request is missing a field or has a wrong value.",
                         "request_id": getattr(_ctx, "rid", None)}, status_code=400)


@app.exception_handler(Exception)
async def on_error(request: Request, exc: Exception):
    tb = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
    jlog("unhandled_error", level="error", path=request.url.path, error=f"{type(exc).__name__}: {exc}", traceback=tb)
    record("errors", {"kind": "gateway_exception", "path": request.url.path, "method": request.method,
                      "error": f"{type(exc).__name__}: {exc}", "traceback": tb})
    return JSONResponse({"detail": "Something went wrong on our side. Please try again.",
                         "request_id": getattr(_ctx, "rid", None)}, status_code=500)


# ------------------------------------------------------------------ watermark entitlement
def _b64d(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def entitlement(request: Request):
    """-> (watermark: bool, reason, uid). Only a valid token signed by the site's backend removes the watermark."""
    if WATERMARK_MODE == "never":
        return False, "mode_never", None
    if WATERMARK_MODE == "always":
        return True, "mode_always", None
    tok = (request.headers.get("x-hs-entitlement") or "").strip()
    if not tok:
        return True, "no_token", None
    if not ENTITLEMENT_SECRET:
        return True, "server_has_no_secret", None
    try:
        ver, payload, sig = tok.split(".")
        if ver != "v1":
            return True, "bad_version", None
        want = hmac.new(ENTITLEMENT_SECRET.encode(), f"{ver}.{payload}".encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(want, sig.lower()):
            return True, "bad_signature", None
        data = json.loads(_b64d(payload))
    except Exception:  # noqa: BLE001
        return True, "malformed_token", None
    uid = str(data.get("uid") or "")[:64] or None
    if not isinstance(data.get("exp"), (int, float)) or data["exp"] < time.time():
        return True, "expired", uid
    if data.get("paid") is True:
        return False, "purchased", uid
    return True, "never_purchased", uid


def swap_ticket(request: Request):
    """-> (ticket dict | None, reason). A ticket is the site's signed word that credits are reserved for this swap."""
    tok = (request.headers.get("x-hs-ticket") or "").strip()
    if not tok:
        return None, "no_ticket"
    if not ENTITLEMENT_SECRET:
        return None, "server_has_no_secret"
    try:
        ver, payload, sig = tok.split(".")
        if ver != "t1":
            return None, "bad_version"
        want = hmac.new(ENTITLEMENT_SECRET.encode(), f"{ver}.{payload}".encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(want, sig.lower()):
            return None, "bad_signature"
        data = json.loads(_b64d(payload))
    except Exception:  # noqa: BLE001
        return None, "malformed_ticket"
    if not isinstance(data, dict) or not isinstance(data.get("exp"), (int, float)) or data["exp"] < time.time():
        return None, "expired"
    if not isinstance(data.get("n"), int) or not 1 <= data["n"] <= MAX_TICKET_IMAGES or not data.get("hold"):
        return None, "malformed_ticket"
    return data, "ok"


# ------------------------------------------------------------------ helpers
def limit(request: Request, kind: str, per_hour: int):
    """Sliding one-hour window per client IP (X-Forwarded-For first: Render and Cloudflare sit in front)."""
    ip = client_ip(request)
    q, now = HITS[(kind, ip)], time.time()
    while q and now - q[0] > 3600:
        q.popleft()
    if len(q) >= per_hour:
        jlog("rate_limited", level="warning", kind=kind, ip=ip, per_hour=per_hour)
        raise HTTPException(429, "Too many requests. Please wait a little and try again.")
    q.append(now)


def gc():
    now = time.time()
    with LOCK:
        for pid in [p for p, v in PHOTOS.items() if now - v["t"] > PHOTO_TTL]:
            PHOTOS.pop(pid, None)
        for jid in [j for j, v in JOBS.items() if now - v["t"] > 24 * 3600]:
            JOBS.pop(jid, None)
        for gid in [g for g, v in GROUPS.items() if now - v["t"] > 24 * 3600 and v["finished"]]:
            GROUPS.pop(gid, None)
        for k in [k for k, v in UPLOADS.items() if now - v["t"] > PHOTO_TTL]:
            UPLOADS.pop(k, None)
        for hid in [h for h, t in USED_TICKETS.items() if now - t > 24 * 3600]:
            USED_TICKETS.pop(hid, None)


def put_input(data: bytes, name: str) -> str:
    key = f"{INPUT_PREFIX}/{time.strftime('%Y%m%d')}/{uuid.uuid4().hex}_{name}"
    s3.put_object(Bucket=BUCKET, Key=key, Body=data, ContentType="application/octet-stream")
    return key


def upload_tag(stem: str, kind: str, uid) -> str:
    """Signs an upload's name for its kind and owner: UPLOADS is lost whenever Render restarts or wakes this service, the key in the page is not."""
    return hmac.new(ENTITLEMENT_SECRET.encode(), f"upload.{stem}.{kind}.{uid or ''}".encode(), hashlib.sha256).hexdigest()[:24]


def recovered_upload(key, kind: str, uid):
    """The record of an upload issued before this server restarted, rebuilt from its signed key and the object in the bucket; None if it is not one."""
    m = UPLOAD_KEY.match(key) if isinstance(key, str) and ENTITLEMENT_SECRET else None
    if not m or m[3] != kind or not hmac.compare_digest(m[2], upload_tag(m[1], kind, uid)):
        return None
    try:
        head = s3.head_object(Bucket=BUCKET, Key=key)
    except Exception:  # noqa: BLE001  (not there: the browser never finished the PUT, or it was cleaned up)
        return None
    modified = head.get("LastModified")
    if modified is not None and time.time() - modified.timestamp() > PHOTO_TTL:
        return None
    rec = {"uid": uid, "kind": kind, "t": time.time(), "size": head["ContentLength"]}
    with LOCK:
        UPLOADS[key] = rec
    return rec


def uploaded_key(key, kind: str, uid):
    """Check that `key` is an upload this server issued a link for (of this kind, for this user) and that it arrived whole."""
    rec = (UPLOADS.get(key) or recovered_upload(key, kind, uid)) if isinstance(key, str) else None
    if rec is None or rec["kind"] != kind:
        raise HTTPException(400, "This upload has expired. Please choose the file again.")
    if rec.get("uid") and uid and rec["uid"] != uid:
        raise HTTPException(403, "That upload belongs to someone else.")
    try:
        size = s3.head_object(Bucket=BUCKET, Key=key)["ContentLength"]
    except Exception:  # noqa: BLE001  (not there: the browser never finished the PUT)
        raise HTTPException(400, "The upload did not finish. Please choose the file again.")
    if size > MAX_UPLOAD or size < 1:
        try:
            s3.delete_object(Bucket=BUCKET, Key=key)
        except Exception:  # noqa: BLE001
            pass
        UPLOADS.pop(key, None)
        raise HTTPException(413, f"The file is over {MAX_UPLOAD >> 20} MB.")
    return key


def link(key: str, ttl=LINK_TTL, download_name=None) -> str:
    params = {"Bucket": BUCKET, "Key": key}
    if download_name:
        params["ResponseContentDisposition"] = f'attachment; filename="{download_name}"'
    return s3.generate_presigned_url("get_object", Params=params, ExpiresIn=ttl)


def key_from_url(url: str):
    """Object key of a presigned R2 URL made by the worker (path-style: /<bucket>/<key>)."""
    path = unquote(urlsplit(url).path).lstrip("/")
    return path[len(BUCKET) + 1:] if path.startswith(BUCKET + "/") else None


def is_paid(ticket, reason) -> bool:
    """Has this account bought credits? The site's signed ticket says so; without tickets, a valid entitlement token ("purchased")."""
    if ticket is not None:
        return ticket.get("paid") is True
    return reason == "purchased"


def ticket_tier(ticket, paid: bool) -> str:
    """The scheduler's tier of a swap: what the site signed ("pro" for NanoPocket Pro), else from "paid"."""
    t = ticket.get("tier") if isinstance(ticket, dict) else None
    return t if t in scheduler.TIERS else ("paid" if paid else "free")


def ticket_lane(ticket) -> str:
    return "bulk" if isinstance(ticket, dict) and ticket.get("kind") == "batch" else "now"


def rp_run(inp: dict, lab_ok: bool = True) -> str:
    inp = {**inp, "request_id": getattr(_ctx, "rid", None)}
    if getattr(_ctx, "uid", None):
        inp["user"] = _ctx.uid
    # the lab card runs an older image: a model it does not have (HS_LAB_MODELS) always goes to RunPod
    lab_ok = lab_ok and str(inp.get("model") or "v1") in LAB_MODELS
    paid = getattr(_ctx, "paid", None)
    tier = getattr(_ctx, "tier", None)
    if SCHED is not None and inp.get("action") == "swap" and tier is not None:
        # a swap with a ticket: its turn comes from the scheduler (detection is never held)
        return SCHED.add({**inp, "_lab_ok": bool(HYBRID is not None and lab_ok)}, user=_ctx.uid or "anon", tier=tier,
                         lane=getattr(_ctx, "lane", "now"), est_s=SCHED.exec_s * max(1, int(inp.get("variations") or 1)))
    if HYBRID is not None and lab_ok and paid is True:
        # a paid swap: the lab card when it is free (ahead of any free swap waiting for it), RunPod at once when it is not
        return HYBRID.submit({**inp, "pipeline": LAB_PIPELINE})
    if HYBRID is not None and lab_ok and random.random() < LAB_SHARE:
        # this share of the jobs asks for the lab card, which takes them when its worker is up and free; RunPod otherwise (a warm-up is for RunPod's workers only)
        payload = {**inp, "pipeline": LAB_PIPELINE}
        if paid is False and inp.get("action") == "swap" and FREE_WAIT_S > 0 and hasattr(HYBRID, "local_ok"):
            with _WAIT_LOCK:
                line = any(w["job"] is None for w in WAITING.values())
                if line or not HYBRID.local_ok(payload):
                    # a free swap and the card is busy (or others are already waiting): into the line, behind the paid ones
                    wid = WAIT_MARK + uuid.uuid4().hex[:24]
                    WAITING[wid] = {"payload": payload, "t0": time.time(), "job": None, "why": None, "sent_t": None}
                    jlog("free_swap_waiting", job=wid, ahead=sum(1 for w in WAITING.values() if w["job"] is None) - 1)
                    return wid
        return HYBRID.submit(payload)
    return _rp_submit(inp)


def dispatch_waiting():
    """Send the free swaps in the line on, first come first served: the first one to the card when it is free; any that has waited
    FREE_WAIT_S to RunPod (the card is still busy). Called by every poll of a waiting job and every second by its own thread."""
    if HYBRID is None:
        return
    with _WAIT_LOCK:
        now = time.time()
        for wid, w in list(WAITING.items()):
            if w["job"] is not None:
                if now - w["t0"] > 6 * 3600:
                    del WAITING[wid]                # long finished: forget it (the page and the settlement are done with it by then)
                continue
            waited = now - w["t0"]
            try:
                if HYBRID.local_ok(w["payload"]):
                    why = "card_free"
                elif waited >= FREE_WAIT_S:
                    why = "waited_too_long"
                else:
                    break                           # the first in line is still waiting: so is everyone behind it
                w["job"] = HYBRID.submit(w["payload"])
            except Exception as e:  # noqa: BLE001  (RunPod refused or could not be reached: try again in a second)
                jlog("free_swap_send_failed", level="warning", job=wid, error=repr(e)[:300])
                break
            w["why"], w["sent_t"] = why, now
            jlog("free_swap_sent", job=wid, to=w["job"], vendor=vendor(w["job"]), why=why, waited_s=round(waited, 1))


def _line_keeper():
    while True:
        time.sleep(1)
        try:
            dispatch_waiting()
        except Exception as e:  # noqa: BLE001
            jlog("free_line_error", level="warning", error=repr(e)[:300])


# A worker that has just started or woken up is now and then refused by the bucket (HTTP 403) when it fetches its first input,
# with a link about a minute old to a file that is there. The
# worker answers image_download_failed. Such a job is sent once more with fresh links, under the id the caller already has.
DOWNLOAD_RETRY = os.environ.get("HS_DOWNLOAD_RETRY", "1").strip() != "0"
RP_KEEP_S = 6 * 3600
RP_SENT = {}                        # RunPod job id -> {"inp", "t", "tried", "again": the second job's id, "told"}
_RP_LOCK = threading.Lock()


def download_failed(s: dict):
    """The worker's sentence when it could not fetch an input, else None. A file that is gone (404) is not worth a second try."""
    out = s.get("output") if isinstance(s.get("output"), dict) else {}
    code, msg = (out.get("error_code"), out.get("error_message")) if s.get("status") == "COMPLETED" else \
        worker_error(s) if s.get("status") == "FAILED" else (None, None)
    return str(msg or code) if code == "image_download_failed" and "HTTP 404" not in str(msg) else None


def refusal_text(out: dict):
    """What the page shows for a job the worker refused; its download errors name our storage and mean nothing to a person."""
    if out.get("error_code") == "image_download_failed":
        return "Your photo could not be loaded this time. Please try again."
    return out.get("error_message")


def look_at_input(jid: str, inp: dict, why: str, worker):
    """Record why an input could not be fetched: is the file there, how old was the link, what does the bucket answer to the same
    link from here (its error code), and to a new one. No file name, link or picture is kept."""
    m = re.search(r"input\.(photo|head)", why)
    field = m[1] if m else "photo"
    url = str(inp.get(field) or "")
    key = key_from_url(url) if url.startswith("http") else None
    rec = {"kind": "input_download_failed", "job": jid, "action": inp.get("action"), "field": field, "worker_said": why.rsplit(": ", 1)[-1][:120],
           "worker": {k: worker.get(k) for k in ("id", "gpu", "job_number", "waited_for_startup_s", "process_age_s")} if isinstance(worker, dict) else None}
    q = parse_qs(urlsplit(url).query)
    try:
        rec["link_age_s"] = round(time.time() - calendar.timegm(time.strptime(q["X-Amz-Date"][0], "%Y%m%dT%H%M%SZ")))
        rec["link_ttl_s"] = int(q["X-Amz-Expires"][0])
    except (KeyError, ValueError):
        pass

    def ask(u):
        try:            # not `session`: that one carries the RunPod key
            with requests.get(u, headers={"Range": "bytes=0-0", "User-Agent": "headswap-worker"}, timeout=10, stream=True) as r:
                code = re.search(rb"<Code>([A-Za-z]{1,60})</Code>", r.raw.read(2000, decode_content=True)) if r.status_code >= 400 else None
                return {"http": r.status_code, "code": code[1].decode() if code else None}
        except Exception as e:  # noqa: BLE001
            return {"error": type(e).__name__}
    if key:
        try:
            h = s3.head_object(Bucket=BUCKET, Key=key)
            rec["file"] = {"there": True, "bytes": h.get("ContentLength"), "age_s": round(time.time() - h["LastModified"].timestamp())}
        except Exception as e:  # noqa: BLE001
            rec["file"] = {"there": False, "error": type(e).__name__}
        rec["same_link_here"], rec["new_link_here"] = ask(url), ask(link(key))
    jlog("input_download_failed", level="warning", **{k: v for k, v in rec.items() if k != "kind"})
    record("errors", rec)


def _rp_submit(inp: dict) -> str:
    t = time.time()
    try:
        r = session.post(f"{RP}/run", json={"input": inp}, timeout=30)
    except requests.RequestException as e:
        jlog("runpod_error", level="error", call="run", action=inp.get("action"), error=repr(e))
        record("errors", {"kind": "runpod_unreachable", "call": "run", "action": inp.get("action"), "error": repr(e)})
        raise HTTPException(503, "The GPU service could not be reached. Please try again.")
    if r.status_code != 200:
        jlog("runpod_error", level="error", call="run", action=inp.get("action"), http=r.status_code,
             body=r.text[:300], ms=round(1000 * (time.time() - t)))
        record("errors", {"kind": "runpod_rejected", "call": "run", "action": inp.get("action"), "http": r.status_code,
                          "body": r.text[:2000]})
        raise HTTPException(503, f"The GPU service did not accept the request (HTTP {r.status_code}).")
    jid = r.json()["id"]
    with _RP_LOCK:
        for k in [k for k, v in RP_SENT.items() if t - v["t"] > RP_KEEP_S]:
            del RP_SENT[k]
        RP_SENT[jid] = {"inp": inp, "t": t, "tried": not DOWNLOAD_RETRY, "again": None}
    return jid


def rp_status(jid: str) -> dict:
    if jid.startswith(scheduler.MARK):
        v = SCHED.view(jid) if SCHED is not None else None
        if v is None:
            return {"status": "LOST"}           # made before this gateway restarted
        if v["state"] == "waiting":
            SCHED.pump()
            v = SCHED.view(jid)
        if v["state"] == "waiting":
            return {"status": "IN_QUEUE", "sched": v}
        s = rp_status(v["job"])
        if s.get("status") in ENDED:
            SCHED.ended(jid)
        return s
    if jid.startswith(WAIT_MARK):
        w = WAITING.get(jid)
        if w is None:
            return {"status": "LOST"}           # made before this gateway restarted
        if w["job"] is None:
            dispatch_waiting()
        if w["job"] is None:
            return {"status": "IN_QUEUE"}
        return rp_status(w["job"])
    if HYBRID is None:
        return _rp_status(jid)
    try:
        if jid.startswith(remote_queue.ID_MARK) or jid in HYBRID.back:
            with _HYBRID_LOCK:          # two polls of one job at once must not send it to RunPod twice
                s = dict(HYBRID.status(jid))
        else:
            s = dict(HYBRID.status(jid))
    except Exception as e:  # noqa: BLE001  (the bucket or RunPod hiccuped while moving a job: ask again on the next poll)
        jlog("lab_status_error", level="warning", job=jid, error=repr(e))
        return {"status": "UNREACHABLE"}
    if jid.startswith(remote_queue.ID_MARK) and isinstance(s.get("output"), dict) and s.get("status") in ("COMPLETED", "FAILED"):
        lab = s["output"].get("lab") or {}            # RunPod's timing fields, for the logs
        info = HYBRID.jobs.get(jid) or {}
        if lab.get("exec_s") is not None:
            s["executionTime"] = int(1000 * lab["exec_s"])
            if info.get("t0"):
                s["delayTime"] = max(0, int(1000 * (time.time() - info["t0"] - lab["exec_s"])))
    if jid.startswith(remote_queue.ID_MARK) and s.get("status") == "CANCELLED" and jid not in HYBRID.jobs:
        s["status"] = "LOST"            # made before this gateway restarted and gone from the bucket
    return s


def _rp_status(jid: str) -> dict:
    """The job as RunPod tells it; once its inputs could not be fetched, the second try's (see DOWNLOAD_RETRY)."""
    sent = RP_SENT.get(jid)
    if sent and sent["again"]:
        s = _rp_ask(sent["again"])
        if s.get("status") in ENDED and not sent.get("told"):
            sent["told"] = True
            jlog("download_retry_end", job=jid, second=sent["again"], status=s["status"], helped=download_failed(s) is None)
        return s
    s = _rp_ask(jid)
    why = download_failed(s) if sent else None
    if not why:
        return s
    with _RP_LOCK:                      # several callers poll one job: only one of them sends it again
        mine = not sent["tried"]
        sent["tried"] = True
    if not mine:
        # another caller is sending it right now; or RunPod did not take the second one ("over"), or this is switched off
        return s if sent.get("over") or not DOWNLOAD_RETRY else {"status": "IN_QUEUE"}
    inp = sent["inp"]
    try:
        threading.Thread(target=look_at_input, args=(jid, inp, why, s["output"].get("worker") if isinstance(s.get("output"), dict) else None), daemon=True).start()
        fresh = {k: link(key_from_url(inp[k])) for k in ("photo", "head") if str(inp.get(k) or "").startswith("http") and key_from_url(inp[k])}
        again = _rp_submit({**inp, **fresh})
        sent["again"] = again
        jlog("download_retry", level="warning", job=jid, second=again, action=inp.get("action"))
    except Exception as e:  # noqa: BLE001  (RunPod did not take it: the first answer stands)
        sent["over"] = True
        jlog("download_retry_failed", level="warning", job=jid, error=repr(e)[:200])
        return s
    return {"status": "IN_QUEUE"}


def _rp_ask(jid: str) -> dict:
    try:
        r = session.get(f"{RP}/status/{jid}", timeout=30)
    except requests.RequestException as e:
        jlog("runpod_error", level="warning", call="status", job=jid, error=repr(e))
        return {"status": "UNREACHABLE"}
    if r.status_code == 404:
        return {"status": "LOST"}
    if r.status_code != 200:
        jlog("runpod_error", level="warning", call="status", job=jid, http=r.status_code, body=r.text[:300])
        return {"status": "UNREACHABLE"}
    return r.json()


class _RunPod:
    """The four calls remote_queue.Hybrid makes of the cloud side."""

    def submit(self, payload: dict) -> str:
        return _rp_submit({k: v for k, v in payload.items() if k not in ("pipeline", "warmup")})

    def status(self, jid: str) -> dict:
        return _rp_status(jid)

    def cancel(self, jid: str) -> None:
        jid = (RP_SENT.get(jid) or {}).get("again") or jid
        try:
            session.post(f"{RP}/cancel/{jid}", timeout=15)
        except requests.RequestException:
            pass

    def health(self) -> dict:
        return session.get(f"{RP}/health", timeout=10).json()


HYBRID = None
_HYBRID_LOCK = threading.Lock()
if LAB:
    HYBRID = remote_queue.Hybrid(
        _RunPod(), remote_queue.Queue(s3, BUCKET, LAB_PREFIX), pipelines=(LAB_PIPELINE,),
        alive_s=float(os.environ.get("HS_LAB_ALIVE_S", 30)), claim_s=float(os.environ.get("HS_LAB_CLAIM_S", 15)),
        max_depth=1, back_s=float(os.environ.get("HS_LAB_BACK_S", 120)), stall_s=float(os.environ.get("HS_LAB_STALL_S", 600)))

ENDED = ("COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT", "LOST")


def _sched_submit(payload: dict) -> str:
    """Send a swap the scheduler picked: to the lab card (the hybrid queue, which falls back to RunPod) or to RunPod."""
    to = payload.get("_sched_to")
    inp = {k: v for k, v in payload.items() if not k.startswith("_")}
    if to == "lab" and HYBRID is not None:
        return HYBRID.submit({**inp, "pipeline": LAB_PIPELINE})
    return _rp_submit(inp)


def _sched_lab_free(payload: dict) -> bool:
    return bool(payload.get("_lab_ok")) and HYBRID is not None and hasattr(HYBRID, "local_ok") \
        and HYBRID.local_ok({**{k: v for k, v in payload.items() if not k.startswith("_")}, "pipeline": LAB_PIPELINE})


_CARD_HB = {"t": 0.0, "busy": False}


def _card_busy() -> bool:
    """The lab card is up and only busy with a job, ours or FaceSwap Pro's (our worker's heartbeat says either): it frees
    within one job. Not when it is down, starting, or paused for memory or a video job. Read at most once a second."""
    now = time.time()
    if now - _CARD_HB["t"] > 1.0:
        try:
            hb = {} if HYBRID.queue.disabled() else HYBRID.queue.heartbeat()
            busy = hb.get("alive_s") is not None and hb["alive_s"] <= HYBRID.alive_s \
                and (bool(hb.get("busy")) or "running a job on the card" in str(hb.get("why") or ""))
        except Exception:  # noqa: BLE001  (the bucket cannot be read: RunPod, as before)
            busy = False
        _CARD_HB.update(t=now, busy=busy)
    return _CARD_HB["busy"]


def _sched_finished(real: str) -> bool:
    return rp_status(real).get("status") in ENDED


SCHED = None
if SCHED_ON:
    SCHED = scheduler.Scheduler(
        _sched_submit, _sched_finished, lab_free=(_sched_lab_free if HYBRID is not None else None),
        runpod_slots=SCHED_RUNPOD_SLOTS, per_user=SCHED_PER_USER, aging_s=SCHED_AGING_S, free_runpod_after_s=FREE_WAIT_S,
        log=lambda event, level="info", **f: jlog(event, level=level, **f),
        card_busy=(_card_busy if HYBRID is not None else None), paid_wait_s=CARD_PAID_WAIT_S)
    if HYBRID is not None:              # a job waiting at RunPod comes back to the card only when no swap in line wants it
        HYBRID.may_take = lambda payload: not SCHED.lab_wanted()


def _sched_keeper():
    k = 0
    while True:
        time.sleep(1)
        k += 1
        try:
            SCHED.pump()
            if k % 5 == 0:
                SCHED.check_running()
        except Exception as e:  # noqa: BLE001
            jlog("sched_error", level="warning", error=repr(e)[:300])


if SCHED is not None:
    threading.Thread(target=_sched_keeper, daemon=True).start()


def sweep_lab_jobs():
    """Sending a job the lab did not take to RunPod happens when somebody asks about it; a page that lost its connection stops asking, so this asks too."""
    if HYBRID is None:
        return
    now = HYBRID.now()
    for jid, info in list(HYBRID.jobs.items()):
        if info.get("moved") or info.get("cancelled") or not HYBRID.claim_s < now - info["t0"] < 900:
            continue
        try:
            with _HYBRID_LOCK:
                HYBRID.status(jid)
        except Exception as exc:  # noqa: BLE001
            jlog("lab_sweep_failed", level="warning", job=jid, error=repr(exc)[:200])


def _lab_sweeper():
    while True:
        time.sleep(10)
        sweep_lab_jobs()


if HYBRID is not None:
    threading.Thread(target=_lab_sweeper, daemon=True).start()
    threading.Thread(target=_line_keeper, daemon=True).start()


def vendor(jid: str) -> str:
    """Where a job ran: "lab" | "runpod", with how it moved ("lab>runpod", "runpod>lab"); a free swap still in the line: "line"."""
    if jid.startswith(WAIT_MARK):
        w = WAITING.get(jid)
        return vendor(w["job"]) if w and w["job"] else "line"
    if jid.startswith(scheduler.MARK):
        real = SCHED.real(jid) if SCHED is not None else None
        return vendor(real) if real else "line"
    if HYBRID is None:
        return "runpod"
    v, moved = HYBRID.vendor_of(jid)
    return {"own_to_cloud": "lab>runpod", "cloud_to_own": "runpod>lab"}.get(moved, "lab" if v == "own" else "runpod")


def slim(status: dict) -> dict:
    """A RunPod /status payload without image data, for logs and records."""
    out = status.get("output")
    if isinstance(out, dict):
        out = {k: v for k, v in out.items() if k not in ("before_base64",)}
        out["results"] = [{k: v for k, v in r.items() if k not in ("base64", "url")} for r in out.get("results") or []]
        out.pop("before_url", None)
    return {k: v for k, v in {**status, "output": out}.items() if v is not None}


async def read_upload(f: UploadFile, what: str) -> bytes:
    data = await f.read()
    if not data:
        raise HTTPException(400, f"The {what} file is empty.")
    if len(data) > MAX_UPLOAD:
        raise HTTPException(413, f"The {what} is over {MAX_UPLOAD >> 20} MB.")
    return data


def phase_text(progress) -> str:
    if not isinstance(progress, dict):
        return ""
    p = progress.get("phase", "")
    if p.startswith("starting"):
        return "Starting the GPU (after a quiet period this takes about a minute)"
    return ""


def worker_error(status: dict):
    """(error_code, message) of a FAILED job: the worker puts a JSON object in "error"."""
    err = status.get("error")
    try:
        e = json.loads(err) if isinstance(err, str) else (err or {})
        return e.get("error_code"), e.get("error_message")
    except (ValueError, AttributeError):
        return None, str(err)[:400] if err else None


# ------------------------------------------------------------------ API
@app.get("/api/health")
def health():
    try:
        h = session.get(f"{RP}/health", timeout=10).json()
    except Exception:  # noqa: BLE001
        h = None
    lab = None
    if HYBRID is not None:
        try:
            lab = HYBRID.own_status()
        except Exception:  # noqa: BLE001
            lab = {"error": "the bucket could not be read"}
    return {"status": "ready", "endpoint": ENDPOINT, "runpod": h, "lab": lab, "photos": len(PHOTOS), "jobs": len(JOBS),
            "watermark_mode": WATERMARK_MODE, "entitlement_secret_set": bool(ENTITLEMENT_SECRET), "ticket_required": TICKET_REQUIRED, "file_uploads": ALLOW_FILE_UPLOADS, "model": MODEL_ID,
            "default_model": DEFAULT_MODEL, "lab_models": sorted(LAB_MODELS),
            "free_line": {"wait_s": FREE_WAIT_S, "waiting": sum(1 for w in list(WAITING.values()) if w["job"] is None)},
            "scheduler": (SCHED.stats() if SCHED is not None else None),
            "group": {"enabled": GROUP_ENABLED, "max_people": GROUP_MAX_PEOPLE, "parallel": GROUP_PARALLEL,
                      "running": sum(1 for g in list(GROUPS.values()) if not g["finished"])}}


@app.post("/api/warm")
def warm():
    """Wake a worker when the page opens (WARM_ENABLED=1; off by default: with no GPU to run them the warm-ups queued up, and each one that ran cost GPU time)."""
    if os.environ.get("WARM_ENABLED", "0") != "1":
        return {"ok": True, "skipped": True}
    if time.time() - _last_warm[0] > 60:
        _last_warm[0] = time.time()
        try:
            rp_run({"action": "detect", "photo": WARM_PNG}, lab_ok=False)
        except Exception:  # noqa: BLE001
            pass
    return {"ok": True}


@app.get("/api/entitlement")
def get_entitlement(request: Request):
    wm, reason, uid = entitlement(request)
    _ctx.uid = uid
    return {"watermark": wm, "reason": reason}


@app.post("/api/upload-url")
async def upload_url(request: Request):
    """A presigned PUT for one image, so the browser uploads straight to R2 and this server never touches the bytes."""
    uid = entitlement(request)[2]
    _ctx.uid = uid
    if TICKET_REQUIRED and not uid:
        raise HTTPException(401, "Sign in to NanoPocket.ai to upload a photo.")
    limit(request, "upload", UPLOADS_PER_HOUR)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        raise HTTPException(400, "Expected JSON.")
    body = body if isinstance(body, dict) else {}
    kind, ctype, size = body.get("kind"), body.get("content_type"), body.get("size")
    if kind not in ("photo", "head"):
        raise HTTPException(400, "kind must be photo or head.")
    if ctype not in UPLOAD_TYPES:
        raise HTTPException(400, "Unsupported image type. Use a JPEG, PNG or WebP.")
    if not isinstance(size, int) or isinstance(size, bool) or size < 1:
        raise HTTPException(400, "size must be the file size in bytes.")
    if size > MAX_UPLOAD:
        raise HTTPException(413, f"The {kind} is over {MAX_UPLOAD >> 20} MB.")
    gc()
    stem = uuid.uuid4().hex
    key = f"{INPUT_PREFIX}/{time.strftime('%Y%m%d')}/{stem}_{upload_tag(stem, kind, uid)}_{kind}"
    url = s3.generate_presigned_url("put_object", Params={"Bucket": BUCKET, "Key": key, "ContentType": ctype, "ContentLength": size},
                                    ExpiresIn=UPLOAD_TTL)
    with LOCK:
        UPLOADS[key] = {"uid": uid, "kind": kind, "t": time.time(), "size": size}
    jlog("upload_url_issued", kind=kind, bytes=size)
    return {"key": key, "url": url, "headers": {"Content-Type": ctype}, "expires_in": UPLOAD_TTL}


@app.post("/api/photo")
async def photo(request: Request, file: UploadFile | None = File(None), key: str | None = Form(None)):
    _ctx.uid = entitlement(request)[2]
    if TICKET_REQUIRED and not _ctx.uid:        # detection runs on a GPU: only signed-in accounts (a valid token from the site)
        raise HTTPException(401, "Sign in to NanoPocket.ai to upload a photo.")
    limit(request, "photo", PHOTOS_PER_HOUR)
    gc()
    if key:
        key = uploaded_key(key, "photo", _ctx.uid)
        size, name = UPLOADS[key]["size"], "direct"
    else:
        if file is None:
            raise HTTPException(400, "Send the photo with an upload link (key) or as a file.")
        if not ALLOW_FILE_UPLOADS:
            raise HTTPException(400, "Please reload the page: photos are uploaded directly now.")
        data = await read_upload(file, "photo")
        key = put_input(data, "photo")
        size, name = len(data), (file.filename or "")[:80]
    jid = rp_run({"action": "detect", "photo": link(key)})
    pid = uuid.uuid4().hex
    with LOCK:
        PHOTOS[pid] = {"key": key, "job": jid, "t": time.time(), "faces": None, "rid": _ctx.rid, "uid": _ctx.uid}
    jlog("photo_submitted", photo=pid, job=jid, bytes=size, filename=name)
    return {"id": pid, "status": "detecting"}


@app.get("/api/photo/{pid}")
def photo_status(pid: str):
    st = PHOTOS.get(pid)
    if st is None:
        raise HTTPException(404, "This photo has expired. Please upload it again.")
    _ctx.uid = st.get("uid")
    if st["faces"] is not None or st.get("error"):
        return photo_view(pid, st)
    s = rp_status(st["job"])
    if s["status"] in ("IN_QUEUE", "UNREACHABLE"):
        return {"id": pid, "status": "queued", "phase": "Waiting for a GPU"}
    if s["status"] == "IN_PROGRESS":
        return {"id": pid, "status": "running", "phase": phase_text(s.get("output")) or "Finding people"}
    out = s.get("output") or {}
    elapsed = round(time.time() - st["t"], 1)
    if s["status"] == "COMPLETED" and out.get("ok"):
        # the worker leaves out null fields: default_face is missing when no face was found
        st.update(faces=out.get("faces") or [], width=out["width"], height=out["height"],
                  default_face=out.get("default_face"))
        jlog("photo_detected", request_id=st.get("rid"), photo=pid, job=st["job"], vendor=vendor(st["job"]), faces=len(st["faces"]),
             elapsed_s=elapsed,
             queue_s=round((s.get("delayTime") or 0) / 1000, 1), exec_s=round((s.get("executionTime") or 0) / 1000, 1))
    elif s["status"] == "COMPLETED":
        st["error"] = refusal_text(out) or "The photo could not be read."
        jlog("photo_refused", level="warning", request_id=st.get("rid"), photo=pid, job=st["job"], error_code=out.get("error_code"),
             error=out.get("error_message"))
        record("jobs", {"kind": "detect_refused", "photo": pid, "job": st["job"], "photo_request_id": st.get("rid"),
                        "runpod": slim(s)})
    else:
        code, msg = worker_error(s)
        st["error"] = "Finding people failed. Please try again."
        jlog("photo_failed", level="error", request_id=st.get("rid"), photo=pid, job=st["job"], status=s["status"], error_code=code, error=msg)
        record("jobs", {"kind": "detect_failed", "photo": pid, "job": st["job"], "photo_request_id": st.get("rid"),
                        "runpod": slim(s)})
    return photo_view(pid, st)


def photo_view(pid, st):
    if st.get("error"):
        return {"id": pid, "status": "error", "error": st["error"], "request_id": st.get("rid")}
    return {"id": pid, "status": "done", "width": st["width"], "height": st["height"], "faces": st["faces"],
            "default_face": st["default_face"]}


@app.post("/api/swap")
async def swap(request: Request, photo_id: str = Form(...), face: int = Form(0), variations: int = Form(1),
               seed: int = Form(-1), head: UploadFile | None = File(None), head_key: str | None = Form(None),
               model: str | None = Form(None)):
    mv = (model or DEFAULT_MODEL).strip().lower()
    if mv not in MODEL_VERSIONS:
        raise HTTPException(400, "Unknown model. Choose Nano HeadSwap Pro 2.0 or 1.0.")
    wm, reason, uid = entitlement(request)
    ticket = None
    if TICKET_REQUIRED:
        ticket, why = swap_ticket(request)
        if ticket is None:
            jlog("swap_refused_no_ticket", level="warning", reason=why, ip=client_ip(request))
            raise HTTPException(402, "Credits need to be reserved before a swap. Please reload the page and try again.")
        uid = str(ticket.get("uid") or "")[:64] or uid
        # the ticket is signed by the site, so its "paid" decides the watermark the same way the entitlement token does
        if WATERMARK_MODE == "credits":
            wm, reason = (ticket.get("paid") is not True), ("purchased" if ticket.get("paid") is True else "never_purchased")
    _ctx.uid = uid
    _ctx.paid = is_paid(ticket, reason)
    if ticket is not None:
        _ctx.tier, _ctx.lane = ticket_tier(ticket, _ctx.paid), ticket_lane(ticket)
    st = PHOTOS.get(photo_id)
    if st is None:
        raise HTTPException(404, "This photo has expired. Please upload it again.")
    if not st.get("faces"):
        raise HTTPException(400, "No face was found in the photo." if st.get("faces") == [] else
                            "The photo is still being checked. Please wait a moment.")
    if not 0 <= face < len(st["faces"]):
        raise HTTPException(400, "Choose a person in the photo.")
    # A swap with a ticket is already paid for: the site reserved its credits before signing it, and the site caps how many
    # of one account's swaps are open at once. Holding it to an hourly count per IP only stopped paying users mid-way through
    # their work (12/17: one did, at 01:00 PT). The hourly count stays for swaps without a ticket (HS_TICKET_REQUIRED unset).
    if ticket is None or not TICKETED_SWAPS_UNLIMITED:
        limit(request, "swap", SWAPS_PER_HOUR)
    n = max(1, min(4, int(variations)))
    if ticket is not None:
        if n > ticket["n"]:
            raise HTTPException(402, "That is more images than were reserved. Please reload the page and try again.")
        with LOCK:
            if str(ticket["hold"]) in USED_TICKETS:
                # the same request sent again (a phone's connection dropped before the answer came back): the page gets the job it already started
                same = next((j for j, v in JOBS.items() if v.get("hold") == str(ticket["hold"]) and v.get("photo") == photo_id), None)
                if same is None:
                    raise HTTPException(409, "This swap was already started.")
                jlog("swap_repeated", job=same, hold=str(ticket["hold"]))
                return {"job": same, "watermark": JOBS[same]["watermark"], "model": MODEL_ID, "variations": JOBS[same]["n"],
                        "model_version": JOBS[same].get("mv", "v1")}
            USED_TICKETS[str(ticket["hold"])] = time.time()
    if head_key:
        head_key = uploaded_key(head_key, "head", uid)
        head_bytes = UPLOADS[head_key]["size"]
    else:
        if head is None:
            raise HTTPException(400, "Send the new head with an upload link (head_key) or as a file.")
        if not ALLOW_FILE_UPLOADS:
            raise HTTPException(400, "Please reload the page: photos are uploaded directly now.")
        data = await read_upload(head, "head photo")
        head_key = put_input(data, "head")
        head_bytes = len(data)
    jid = rp_run({"action": "swap", "photo": link(st["key"]), "head": link(head_key), "face": face,
                  "variations": n, "seed": seed, "watermark": wm, "model": mv})
    with LOCK:
        JOBS[jid] = {"t": time.time(), "n": n, "photo": photo_id, "watermark": wm, "uid": uid, "rid": _ctx.rid,
                     "done": False, "last": None, "hold": (str(ticket["hold"]) if ticket else None), "mv": mv}
    jlog("swap_submitted", job=jid, vendor=vendor(jid), photo=photo_id, face=face, faces=len(st["faces"]), variations=n, seed=seed,
         watermark=wm, watermark_reason=reason, head_bytes=head_bytes, model=MODEL_ID, model_version=mv, hold=(str(ticket["hold"]) if ticket else None),
         paid=_ctx.paid)
    return {"job": jid, "watermark": wm, "model": MODEL_ID, "variations": n, "model_version": mv}


@app.get("/api/job/{jid}")
def job(jid: str):
    if jid.startswith(GROUP_MARK):
        return group_job(jid)
    j = JOBS.get(jid)
    if j is None:                      # only jobs started through this gateway can be read
        raise HTTPException(404, "Unknown job.")
    _ctx.uid = j.get("uid")
    _ctx.rid = j["rid"]                # log the job's lines under the id of the request that started it
    s = rp_status(jid)
    mv = j.get("mv", "v1")
    base = {"id": jid, "n": j["n"], "elapsed": round(time.time() - j["t"], 1), "results": [], "error": None,
            "step": 0, "steps": 8, "variation": 0, "watermark": j["watermark"], "model_version": mv}
    status = s["status"]
    if status != j.get("last") and status in ("IN_QUEUE", "IN_PROGRESS"):
        j["last"] = status
        jlog("swap_progress", job=jid, status=status, elapsed_s=base["elapsed"])
    if status in ("IN_QUEUE", "UNREACHABLE"):
        q = s.get("sched") or {}
        # in the scheduler's line: its place, a time estimate and its tier, for the page
        return {**base, "status": "queued", "phase": "Waiting for a GPU", "ahead": q.get("ahead", 0),
                **({"wait_s": q["wait_s"], "tier": q["tier"], "position": q["position"]} if q else {})}
    if status == "IN_PROGRESS":
        p = s.get("output") if isinstance(s.get("output"), dict) else {}
        if p.get("phase") == "swapping":
            return {**base, "status": "running", "phase": "", "step": p.get("step", 0), "steps": p.get("steps", 8),
                    "variation": p.get("variation", 1)}
        return {**base, "status": "running", "phase": phase_text(p) or "Preparing"}
    out = s.get("output") or {}
    timing = {"elapsed_s": base["elapsed"], "queue_s": round((s.get("delayTime") or 0) / 1000, 1),
              "exec_s": round((s.get("executionTime") or 0) / 1000, 1)}
    first = not j["done"]
    j["done"] = True
    if status == "COMPLETED" and out.get("ok"):
        if j["watermark"] and out.get("watermarked") is not True:
            # asked for a watermark, got none (old worker or a fault): never hand a clean image to a free user
            if first:
                jlog("watermark_missing", level="critical", job=jid, **timing, worker=out.get("worker"))
                record("errors", {"kind": "watermark_missing", "job": jid, "swap_request_id": j["rid"],
                                  "runpod": slim(s)})
            return {**base, "status": "error", "request_id": j["rid"],
                    "error": "The swap could not be finished. Please try again."}
        if (out.get("model") or "v1") != mv:
            # the worker did not run the model that was asked for (an older image ignores input.model): never deliver it
            if first:
                jlog("model_mismatch", level="critical", job=jid, vendor=vendor(jid), asked=mv, got=out.get("model"), **timing,
                     worker=out.get("worker"))
                record("errors", {"kind": "model_mismatch", "job": jid, "asked": mv, "got": out.get("model"),
                                  "swap_request_id": j["rid"], "runpod": slim(s)})
            return {**base, "status": "error", "request_id": j["rid"],
                    "error": "The swap could not be finished. Please try again."}
        results = []
        j["keys"] = [key_from_url(r.get("url", "")) for r in out.get("results", [])]
        for i, r in enumerate(out.get("results", [])):
            k = key_from_url(r.get("url", ""))
            results.append({"url": r["url"], "seconds": r.get("seconds"), "size": r.get("size"),
                            "download_url": link(k, 86400, f"headswap-pro-{i + 1}.png") if k else r["url"]})
        if first:
            if jid.startswith((scheduler.MARK, WAIT_MARK)) or (RP_SENT.get(jid) or {}).get("again"):
                # the worker filed it under its own job id; "My images" looks under the id the page was given
                threading.Thread(target=keep_swap, args=(jid, out), daemon=True).start()
            w = out.get("worker") or {}
            jlog("swap_done", job=jid, vendor=vendor(jid), **timing, model=MODEL_ID, model_version=mv, billable_images=len(results), results=len(results),
                 pipeline=out.get("pipeline"),
                 watermarked=bool(out.get("watermarked")), model_total_s=out.get("total_s"), gpu=w.get("gpu"),
                 worker_job_number=w.get("job_number"), waited_for_startup_s=w.get("waited_for_startup_s"))
        return {**base, "status": "done", "pipeline": out.get("pipeline"), "seed": out.get("seed"), "results": results,
                "before": out.get("before_url"), "total_s": out.get("total_s"), "variation": len(results),
                "step": 8, "watermarked": bool(out.get("watermarked")), "model": MODEL_ID,
                "billable_images": len(results)}
    if status == "COMPLETED":
        if first:
            jlog("swap_refused", level="warning", job=jid, **timing, error_code=out.get("error_code"),
                 error=out.get("error_message"), field=out.get("field"))
            record("jobs", {"kind": "swap_refused", "job": jid, "swap_request_id": j["rid"], "runpod": slim(s)})
        return {**base, "status": "error", "request_id": j["rid"],
                "error": refusal_text(out) or "The swap could not be done."}
    code, msg = worker_error(s)
    if first:
        jlog("swap_failed", level="error", job=jid, status=status, **timing, error_code=code, error=msg)
        record("errors", {"kind": "swap_failed", "job": jid, "status": status, "swap_request_id": j["rid"],
                          "error_code": code, "error_message": msg, "runpod": slim(s)})
    text = {"TIMED_OUT": "The swap took too long and was stopped.", "CANCELLED": "The swap was cancelled.",
            "LOST": "This job is no longer available.",
            }.get(status, "The GPU ran out of memory. Please try a smaller photo." if code == "gpu_out_of_memory"
                  else "Something went wrong on the GPU. Please try again.")
    return {**base, "status": "error", "request_id": j["rid"], "error": text}


# ------------------------------------------------------------------ group swaps: several people, one new head each
def iou(a, b) -> float:
    x0, y0, x1, y1 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, x1 - x0) * max(0, y1 - y0)
    area = lambda r: max(0, r[2] - r[0]) * max(0, r[3] - r[1])  # noqa: E731
    return inter / max(1e-6, area(a) + area(b) - inter)


class StepFailed(Exception):
    """One step of a take did not work: `public` is what the page shows, the rest goes to the logs."""

    def __init__(self, public: str, kind: str, **detail):
        super().__init__(public)
        self.public, self.kind, self.detail = public, kind, detail


def wait_step(jid: str, what: str) -> dict:
    """Follow one job of a take until it ends; -> its output (COMPLETED and ok), else StepFailed."""
    t0 = time.time()
    while True:
        s = rp_status(jid)
        st = s.get("status")
        if st in ("COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT", "LOST"):
            break
        if time.time() - t0 > GROUP_STEP_TIMEOUT:
            raise StepFailed("A step took too long and was stopped.", what + "_timeout", job=jid, status=st)
        time.sleep(1.5)
    out = s.get("output") if isinstance(s.get("output"), dict) else {}
    if st == "COMPLETED" and out.get("ok"):
        return out
    if st == "COMPLETED":
        raise StepFailed(refusal_text(out) or f"The {what} could not be done.", what + "_refused", job=jid,
                         error_code=out.get("error_code"), runpod=slim(s))
    code, msg = worker_error(s)
    raise StepFailed("The GPU ran out of memory. Please try a smaller photo." if code == "gpu_out_of_memory"
                     else "Something went wrong on the GPU. Please try again.", what + "_failed", job=jid, status=st,
                     error_code=code, error=msg, runpod=slim(s))


def output_link(url: str) -> str:
    """A fresh link to a worker's result (its own link may be short-lived), or the result's link as it came."""
    k = key_from_url(url or "")
    return link(k) if k else url


def keep_take(gid: str, k: int, before_url, result_url):
    """File a finished take where the site's "My images" looks for a swap's pictures: <output prefix>/<group id>/v<take>.png and
    before.png, copies (inside the bucket) of the last step's result and of the first step's "before". A failed copy only costs
    the entry in "My images"; the take is delivered all the same."""
    src, before = key_from_url(result_url or ""), key_from_url(before_url or "")
    if not src or src.count("/") < 2:
        return
    prefix = src.rsplit("/", 2)[0]
    try:
        s3.copy_object(Bucket=BUCKET, Key=f"{prefix}/{gid}/v{k + 1}.png", CopySource={"Bucket": BUCKET, "Key": src})
        g = GROUPS[gid]
        with LOCK:
            first = before and not g.get("before_kept")
            g["before_kept"] = g.get("before_kept") or bool(first)
        if first:
            s3.copy_object(Bucket=BUCKET, Key=f"{prefix}/{gid}/before.png", CopySource={"Bucket": BUCKET, "Key": before})
    except Exception as e:  # noqa: BLE001
        jlog("group_keep_failed", level="warning", job=gid, take=k + 1, error=repr(e)[:300])


def keep_swap(jid: str, out: dict):
    """A swap whose page id is not the worker's (the scheduler's s-..., the free line's w-...): copy its pictures inside the bucket
    to <output prefix>/<page id>/v<i>.png and before.png, where the site's "My images" looks. A failed copy only costs that entry."""
    try:
        for i, r in enumerate(out.get("results") or []):
            src = key_from_url(r.get("url", ""))
            if src and src.count("/") >= 2:
                s3.copy_object(Bucket=BUCKET, Key=f"{src.rsplit('/', 2)[0]}/{jid}/v{i + 1}.png", CopySource={"Bucket": BUCKET, "Key": src})
        before = key_from_url(out.get("before_url") or "")
        if before and before.count("/") >= 2:
            s3.copy_object(Bucket=BUCKET, Key=f"{before.rsplit('/', 2)[0]}/{jid}/before.png", CopySource={"Bucket": BUCKET, "Key": before})
    except Exception as e:  # noqa: BLE001
        jlog("swap_keep_failed", level="warning", job=jid, error=repr(e)[:300])


def run_take(gid: str, k: int):
    """One take of a group: every cast person, one after another, each into the result of the one before."""
    g = GROUPS[gid]
    t = g["takes"][k]
    _ctx.rid, _ctx.uid, _ctx.paid, _ctx.tier = g["rid"], g["uid"], g.get("paid"), g.get("tier")
    with GROUP_SLOTS:
        t.update(status="running", t0=time.time())
        last = len(g["casts"]) - 1
        try:
            photo = link(g["key"])
            W, H = g["size"]
            for i, c in enumerate(g["casts"]):
                t.update(step=i, phase="finding")
                face = c["face"]
                if i:
                    # find the same person in the picture as it is now (a new head may change the detector's order)
                    d = wait_step(rp_run({"action": "detect", "photo": photo}), "detect")
                    faces = d.get("faces") or []
                    sx, sy = (d.get("width") or W) / W, (d.get("height") or H) / H
                    x0, y0, x1, y1 = g["boxes"][c["face"]]
                    want = [x0 * sx, y0 * sy, x1 * sx, y1 * sy]
                    best = max(range(len(faces)), key=lambda j: iou(want, faces[j]["box"]), default=None)
                    if best is None or iou(want, faces[best]["box"]) < 0.3:
                        raise StepFailed("A person could not be found again after the swap before.", "person_lost", step=i,
                                         face=c["face"], faces=len(faces))
                    face = best
                t.update(phase="swapping")
                wm = g["watermark"] and i == last              # only the finished picture carries the mark
                jid = rp_run({"action": "swap", "photo": photo, "head": link(c["head_key"]), "face": face, "variations": 1,
                              "seed": t["seed"] + i, "watermark": wm, "model": g["mv"]})
                t["jobs"].append(jid)
                out = wait_step(jid, "swap")
                if (out.get("model") or "v1") != g["mv"]:
                    raise StepFailed("The swap could not be finished. Please try again.", "model_mismatch", job=jid, vendor=vendor(jid),
                                     asked=g["mv"], got=out.get("model"))
                if wm and out.get("watermarked") is not True:
                    raise StepFailed("The swap could not be finished. Please try again.", "watermark_missing", job=jid, vendor=vendor(jid))
                res = (out.get("results") or [None])[0]
                if not res or not res.get("url"):
                    raise StepFailed("The swap could not be done.", "swap_empty", job=jid)
                t["gpu_s"] += res.get("seconds") or 0
                if i == 0:
                    t["before_url"] = out.get("before_url")
                photo = output_link(res["url"])
                t.update(step=i + 1, url=res["url"], size=res.get("size"), watermarked=bool(out.get("watermarked")))
            k_out = key_from_url(t["url"])
            t["download_url"] = link(k_out, 86400, f"headswap-pro-group-{k + 1}.png") if k_out else t["url"]
            keep_take(gid, k, t.get("before_url"), t["url"])
            t.update(status="done", phase="done")
            jlog("group_take_done", job=gid, take=k + 1, people=len(g["casts"]), seconds=round(time.time() - t["t0"], 1),
                 gpu_s=round(t["gpu_s"], 1), model_version=g["mv"], jobs=t["jobs"])
        except StepFailed as e:
            t.update(status="error", error=e.public)
            jlog("group_take_failed", level="error" if e.kind in ("model_mismatch", "watermark_missing") else "warning",
                 job=gid, take=k + 1, step=t["step"], kind=e.kind, detail={a: b for a, b in e.detail.items() if a != "runpod"})
            record("errors", {"kind": "group_" + e.kind, "job": gid, "take": k + 1, "step": t["step"], "swap_request_id": g["rid"],
                              "detail": e.detail})
        except HTTPException as e:              # RunPod could not be reached or refused the job (rp_run)
            t.update(status="error", error=str(e.detail))
            jlog("group_take_failed", level="error", job=gid, take=k + 1, step=t["step"], kind="submit", error=str(e.detail))
        except Exception as e:  # noqa: BLE001  (a fault here must end the take, never leave it running)
            t.update(status="error", error="Something went wrong on our side. Please try again.")
            tb = traceback.format_exc()
            jlog("group_take_error", level="error", job=gid, take=k + 1, step=t["step"], error=f"{type(e).__name__}: {e}", traceback=tb)
            record("errors", {"kind": "group_exception", "job": gid, "take": k + 1, "error": f"{type(e).__name__}: {e}", "traceback": tb})
        finally:
            if t["status"] not in ("done", "error"):        # whatever happened above, a take never stays "running"
                t.update(status="error", error="Something went wrong on our side. Please try again.")
            group_finish(gid)


def group_finish(gid: str):
    """Mark the group finished once every take has ended (its billable images are final from then on)."""
    g = GROUPS[gid]
    with LOCK:
        if g["finished"] or not all(x["status"] in ("done", "error") for x in g["takes"]):
            return
        g["finished"] = time.time()
    done = sum(1 for x in g["takes"] if x["status"] == "done")
    jlog("group_done", job=gid, people=len(g["casts"]), takes=len(g["takes"]), delivered=done, model=MODEL_ID,
         model_version=g["mv"], billable_images=done * len(g["casts"]), elapsed_s=round(g["finished"] - g["t"], 1))


@app.post("/api/group-swap")
async def group_swap(request: Request, photo_id: str = Form(...), casts: str = Form(...), variations: int = Form(1),
                     seed: int = Form(-1), model: str | None = Form(None)):
    if not GROUP_ENABLED:
        raise HTTPException(503, "Group swaps are not available right now.")
    mv = (model or DEFAULT_MODEL).strip().lower()
    if mv not in MODEL_VERSIONS:
        raise HTTPException(400, "Unknown model. Choose Nano HeadSwap Pro 2.0 or 1.0.")
    wm, reason, uid = entitlement(request)
    ticket = None
    if TICKET_REQUIRED:
        ticket, why = swap_ticket(request)
        if ticket is None:
            jlog("swap_refused_no_ticket", level="warning", reason=why, ip=client_ip(request), group=True)
            raise HTTPException(402, "Credits need to be reserved before a swap. Please reload the page and try again.")
        uid = str(ticket.get("uid") or "")[:64] or uid
        if WATERMARK_MODE == "credits":
            wm, reason = (ticket.get("paid") is not True), ("purchased" if ticket.get("paid") is True else "never_purchased")
    _ctx.uid = uid
    st = PHOTOS.get(photo_id)
    if st is None:
        raise HTTPException(404, "This photo has expired. Please upload it again.")
    if not st.get("faces"):
        raise HTTPException(400, "No face was found in the photo." if st.get("faces") == [] else
                            "The photo is still being checked. Please wait a moment.")
    try:
        cast = json.loads(casts)
        cast = [{"face": c["face"], "head_key": c["head_key"]} for c in cast]
    except Exception:  # noqa: BLE001
        raise HTTPException(400, "The list of people is not readable. Please reload the page and try again.")
    if not cast:
        raise HTTPException(400, "Choose at least one person and give them a new head.")
    if len(cast) > GROUP_MAX_PEOPLE:
        raise HTTPException(400, f"Up to {GROUP_MAX_PEOPLE} people can get a new head in one go.")
    if any(not isinstance(c["face"], int) or isinstance(c["face"], bool) or not 0 <= c["face"] < len(st["faces"]) for c in cast) \
            or len({c["face"] for c in cast}) != len(cast):
        raise HTTPException(400, "Give each chosen person exactly one new head.")
    if ticket is None or not TICKETED_SWAPS_UNLIMITED:      # as /api/swap: a ticket means it is paid for
        limit(request, "swap", SWAPS_PER_HOUR)
    n = max(1, min(MAX_VARIATIONS, int(variations)))
    images = n * len(cast)
    if ticket is not None:
        if images > ticket["n"]:
            raise HTTPException(402, "That is more images than were reserved. Please reload the page and try again.")
        with LOCK:
            if str(ticket["hold"]) in USED_TICKETS:
                same = next((g for g, v in GROUPS.items() if v.get("hold") == str(ticket["hold"]) and v.get("photo") == photo_id), None)
                if same is None:
                    raise HTTPException(409, "This swap was already started.")
                jlog("swap_repeated", job=same, hold=str(ticket["hold"]), group=True)
                v = GROUPS[same]
                return {"job": same, "watermark": v["watermark"], "model": MODEL_ID, "model_version": v["mv"], "variations": len(v["takes"]),
                        "people": len(v["casts"]), "images": len(v["takes"]) * len(v["casts"])}
            USED_TICKETS[str(ticket["hold"])] = time.time()
    for c in cast:
        if not isinstance(c["head_key"], str):
            raise HTTPException(400, "This upload has expired. Please choose the file again.")
        c["head_key"] = uploaded_key(c["head_key"], "head", uid)
    # left to right, the order the page numbers people in
    cast.sort(key=lambda c: st["faces"][c["face"]]["box"][0])
    base = seed if seed >= 0 else random.randrange(1, 2_000_000_000)
    gid = GROUP_MARK + uuid.uuid4().hex[:24]
    g = {"t": time.time(), "photo": photo_id, "key": st["key"], "size": (st["width"], st["height"]), "casts": cast,
         "boxes": [f["box"] for f in st["faces"]], "mv": mv, "watermark": wm, "uid": uid, "rid": _ctx.rid, "finished": None,
         "paid": is_paid(ticket, reason),
         "tier": (ticket_tier(ticket, is_paid(ticket, reason)) if ticket is not None else None),
         "hold": (str(ticket["hold"]) if ticket else None),
         "takes": [{"seed": (base + 7919 * k) % 2_147_483_647, "status": "queued", "step": 0, "phase": "waiting", "jobs": [], "gpu_s": 0.0,
                    "url": None, "size": None, "error": None} for k in range(n)]}
    with LOCK:
        GROUPS[gid] = g
    for k in range(n):
        threading.Thread(target=run_take, args=(gid, k), daemon=True).start()
    jlog("group_submitted", job=gid, photo=photo_id, people=len(cast), faces=len(st["faces"]), variations=n, images=images, seed=base,
         watermark=wm, watermark_reason=reason, model=MODEL_ID, model_version=mv, hold=g["hold"])
    return {"job": gid, "watermark": wm, "model": MODEL_ID, "model_version": mv, "variations": n, "people": len(cast), "images": images}


def group_job(gid: str):
    g = GROUPS.get(gid)
    if g is None:
        raise HTTPException(404, "Unknown job.")
    takes, people = g["takes"], len(g["casts"])
    done = [t for t in takes if t["status"] == "done"]
    status = ("running" if any(t["status"] == "running" for t in takes) else "queued") if not g["finished"] \
        else ("done" if done else "error")
    steps_done = sum(people if t["status"] == "done" else t["step"] for t in takes)
    out = {"id": gid, "group": True, "status": status, "n": len(takes), "people": people, "model": MODEL_ID, "model_version": g["mv"],
           # the same progress as a one-person job: steps per take, the take running and its step
           "steps": people, "variation": min(len(takes), steps_done // people + 1), "step": steps_done % people, "phase": "",
           "watermark": g["watermark"], "elapsed": round((g["finished"] or time.time()) - g["t"], 1), "before": link(g["key"]),
           "progress": [{"variation": k + 1, "status": t["status"], "step": t["step"], "steps": people, "phase": t["phase"],
                         "error": t["error"]} for k, t in enumerate(takes)],
           # what is finished so far; credits are settled from billable_images once the whole group has ended
           "results": [{"url": t["url"], "download_url": t.get("download_url") or t["url"], "seed": t["seed"], "size": t["size"],
                        "take": k + 1} for k, t in enumerate(takes) if t["status"] == "done"],
           "error": None}
    if g["finished"]:
        out["billable_images"] = len(done) * people
        out["watermarked"] = bool(done) and all(t.get("watermarked") for t in done)
        if not done:
            out["error"] = takes[0]["error"] or "The swap could not be done."
            out["request_id"] = g["rid"]
    return out


MAX_RESULT_BYTES = 60 << 20


@app.get("/api/result/{jid}/{i}")
def result_file(jid: str, i: int):
    """A finished picture, by its job and its place in "results". The job id is the key, as for /api/job (which hands out links
    to the same pictures); only pictures this server delivered can be read."""
    if jid.startswith(GROUP_MARK):
        g = GROUPS.get(jid)
        keys = [key_from_url(t["url"] or "") for t in g["takes"] if t["status"] == "done"] if g else []
    else:
        keys = (JOBS.get(jid) or {}).get("keys") or []
    if not 0 <= i < len(keys) or not keys[i]:
        raise HTTPException(404, "This picture is no longer available.")
    try:
        obj = s3.get_object(Bucket=BUCKET, Key=keys[i])
        if obj.get("ContentLength", 0) > MAX_RESULT_BYTES:
            raise HTTPException(413, "This picture is too large to load again.")
        body = obj["Body"].read()
    except HTTPException:
        raise
    except Exception as e:  # noqa: BLE001
        jlog("result_read_failed", level="warning", job=jid, index=i, error=repr(e)[:300])
        raise HTTPException(404, "This picture is no longer available.")
    return Response(body, media_type=obj.get("ContentType") or "image/png", headers={"Cache-Control": "private, max-age=3600"})


@app.post("/api/client-log")
async def client_log(request: Request):
    """Errors the page runs into (failed requests, script errors), so they show up next to the server's."""
    limit(request, "client_log", CLIENT_LOGS_PER_HOUR)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001
        raise HTTPException(400, "Expected JSON.")
    if not isinstance(body, dict):
        raise HTTPException(400, "Expected a JSON object.")
    clip = {k: (str(v)[:2000] if not isinstance(v, (int, float, bool)) else v) for k, v in list(body.items())[:20]}
    _ctx.uid = entitlement(request)[2]
    jlog("client_error", level="warning", ip=client_ip(request), ua=request.headers.get("user-agent", "")[:200], **clip)
    record("client", {"kind": "client_error", "ip": client_ip(request),
                      "ua": request.headers.get("user-agent", "")[:300], **clip})
    return {"ok": True, "request_id": _ctx.rid}


@app.get("/api/admin/logs")
def admin_logs(request: Request, n: int = 100, level: str = "", event: str = "", request_id: str = ""):
    if not ADMIN_KEY or not hmac.compare_digest(request.headers.get("x-hs-admin-key", ""), ADMIN_KEY):
        raise HTTPException(403, "Forbidden.")
    order = {"debug": 0, "info": 1, "warning": 2, "error": 3, "critical": 4}
    out = [r for r in RECENT if (not level or order.get(r.get("level"), 1) >= order.get(level, 0))
           and (not event or r.get("event") == event)
           and (not request_id or request_id in (r.get("request_id"), r.get("swap_request_id")))]
    return {"count": len(out[-n:]), "records": out[-max(1, min(n, 500)):]}


# ------------------------------------------------------------------ SpotEdit 2.0 shares this service
# Its gateway (spotedit2/app.py) is a separate app: every request under /se2/ goes to it with /se2 taken off, so
# nanopocket.ai/image-edit talks to <this service>/se2/api/... with this service's RunPod key and entitlement secret.
# Everything else, HeadSwap Pro's own routes and middleware included, is unchanged. If SpotEdit 2.0 cannot be loaded,
# HeadSwap Pro keeps running and /se2/ answers 404.
_headswap_app = app
try:
    from spotedit2.app import app as _spotedit2_app
except Exception as _e:  # noqa: BLE001
    _spotedit2_app = None
    print(json.dumps({"event": "spotedit2_not_loaded", "error": f"{type(_e).__name__}: {_e}"[:300]}), flush=True)
# FaceSwap Pro 1.0 (faceswap1/app.py) the same way, under /fs1/.
try:
    from faceswap1 import app as _faceswap1
    _faceswap1_app = _faceswap1.app
    if SCHED is not None:               # its swaps wait in our line: one line for the shared lab card
        _faceswap1.attach(SCHED)
except Exception as _e:  # noqa: BLE001
    _faceswap1_app = None
    print(json.dumps({"event": "faceswap1_not_loaded", "error": f"{type(_e).__name__}: {_e}"[:300]}), flush=True)


async def app(scope, receive, send):  # noqa: F811  (uvicorn app:app serves this)
    if _spotedit2_app is not None and scope["type"] == "http":
        path = scope.get("path", "")
        if path.startswith("/se2/"):
            raw = scope.get("raw_path") or path.encode()
            scope = dict(scope, path=path[4:], raw_path=raw[4:] if raw.startswith(b"/se2/") else path[4:].encode())
            return await _spotedit2_app(scope, receive, send)
    if _faceswap1_app is not None and scope["type"] == "http":
        path = scope.get("path", "")
        if path.startswith("/fs1/"):
            raw = scope.get("raw_path") or path.encode()
            scope = dict(scope, path=path[4:], raw_path=raw[4:] if raw.startswith(b"/fs1/") else path[4:].encode())
            return await _faceswap1_app(scope, receive, send)
    return await _headswap_app(scope, receive, send)
