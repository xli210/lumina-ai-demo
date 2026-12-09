#!/usr/bin/env python3
"""Face Studio gateway: the GPU and storage layer behind /api/facestudio/*.

Derived from facestudio_handoff/backend/server.py, with the changes needed to
sit behind nanopocket.ai's Next.js app on Vercel:

  * Every route requires `Authorization: Bearer $FACESTUDIO_GATEWAY_TOKEN`.
    This service holds the RunPod key and the R2 credentials, so it must only
    ever be reachable by our own backend, never by a browser.

  * Photos are no longer posted here. A Vercel function body caps out at
    4.5 MB and photos run to 40 MB, so the browser uploads straight to R2
    using a presigned PUT minted by POST /v5/api/uploads, and detect/generate
    take storage keys instead of files. That also means this service never
    touches image bytes on the way in, so it needs no request-size headroom.
    (Pillow reads the size in a photo's header, for Image Edit, and finishes a
    free render: see `finish_free_png`.)

  * The detect wait is bounded well below the caller's function timeout, so a
    stuck GPU produces a readable error instead of a platform 504 with no body.

  * Auth and credits are NOT here. They are enforced in the Next.js routes,
    which reserve credits before calling generate and settle them from status.
    This service is deliberately unaware of users.

    pip install -r requirements.txt
    cp .env.example .env    # fill in the keys
    python server.py        # http://127.0.0.1:8090

State: none. The detection_id is the storage key of the uploaded photo, the
job_id is RunPod's, and the worker writes each result to storage under a key
derived from the job_id. Any number of instances can run behind a load
balancer.
"""

from __future__ import annotations

import argparse
import base64
import http.client
import io
import json
import os
import re
import secrets
import socket
import threading
import time
import urllib.error
import urllib.request
import uuid

import boto3
from botocore.exceptions import ClientError
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query
from fastapi.responses import JSONResponse, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from PIL import Image, ImageDraw, ImageFont
from PIL.PngImagePlugin import PngInfo
from pydantic import BaseModel, Field, StrictBool


def _load_dotenv(path: str) -> None:
    if not os.path.isfile(path):
        return
    for line in open(path):
        line = line.strip()
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip("\"'"))


HERE = os.path.dirname(os.path.abspath(__file__))
_load_dotenv(os.path.join(HERE, ".env"))

RUNPOD_API_KEY = os.environ["RUNPOD_API_KEY"]
RUNPOD_ENDPOINT_ID = os.environ["RUNPOD_ENDPOINT_ID"]
GATEWAY_TOKEN = os.environ["FACESTUDIO_GATEWAY_TOKEN"]
S3_BUCKET = os.environ["S3_BUCKET"]
# Must match the endpoint's OUTPUT_S3_PREFIX: the worker writes <prefix>/<job_id>.png.
S3_OUTPUT_PREFIX = os.environ.get("S3_OUTPUT_PREFIX", "facestudio/output")
S3_INPUT_PREFIX = os.environ.get("S3_INPUT_PREFIX", "facestudio/input")

# The worker refuses inputs over 40 MB; presigned PUTs are capped to match.
MAX_UPLOAD_BYTES = 40 * 1024 * 1024
UPLOAD_URL_TTL = 900
INPUT_URL_TTL = 3600
MODES = ("face_swap", "head_swap")
# Typical warm times, for the progress bar only.
EXPECTED_S = {"face_swap": 20.0, "head_swap": 35.0}
# Bounded so the caller's 60 s function timeout is never the thing that fires.
# Only the old synchronous /detect route uses it.
DETECT_TIMEOUT_S = 45.0
# How long a job may sit IN_QUEUE (no GPU yet) before it is cancelled. The slowest
# start measured on 2026-10-07 was 405 s, for a fresh host pulling the image.
STARTING_UP_LIMIT_S = 900
# Every job input carries this, so the worker answers with stable error codes
# (see docs/face-studio-worker-contract.md).
API_VERSION = 2

S3 = boto3.client(
    "s3", endpoint_url=os.environ.get("S3_ENDPOINT") or None,
    region_name=os.environ.get("S3_REGION", "auto"),
    aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
)

_STORAGE_KEY = re.compile(r"^[0-9a-f]{32}\.(jpg|png)$")
_JOB_ID = re.compile(r"^[A-Za-z0-9-]{8,80}$")
_CONTENT_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "jpg"}


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
_bearer = HTTPBearer(auto_error=False)


def require_token(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> None:
    """Only our own backend may call this service.

    compare_digest rather than == so a wrong token cannot be recovered one
    byte at a time from response timings.
    """
    if creds is None or not secrets.compare_digest(
        creds.credentials, GATEWAY_TOKEN
    ):
        raise HTTPException(401, "Invalid gateway token")


# ---------------------------------------------------------------------------
# Errors
#
# One shape for every failure the browser can see, whether it came from the
# worker, from RunPod, or from this service. `error_code` is stable and is what
# the page switches on; `error_message` is English and safe to show. Codes the
# worker sends are listed in docs/face-studio-worker-contract.md. The ones this
# service adds: gpu_unavailable, worker_crashed, job_timed_out, job_cancelled,
# gpu_service_unreachable, gpu_service_error, bad_worker_response, job_not_found,
# missing_field, invalid_mode.
# ---------------------------------------------------------------------------
def _error(code, message, kind="server", retryable=False, field=None, details=None):
    return {"ok": False, "error_code": code, "error_message": message,
            "error_kind": kind, "retryable": retryable,
            "field": field, "details": details or {}}


class GatewayError(Exception):
    """A failure with a ready-made error body and HTTP status."""

    def __init__(self, error: dict, status: int):
        super().__init__(error["error_message"])
        self.error = error
        self.status = status


class UpstreamError(GatewayError):
    """RunPod could not be reached, or answered with an error status."""

    def __init__(self, code, message, retryable=True, http_status=None):
        super().__init__(_error(code, message, retryable=retryable,
                                details={"http_status": http_status}), 502)


# The worker adds these for diagnostics. They are logged, never sent on.
_PRIVATE_KEYS = ("worker", "diag", "timing", "timing_cpu", "timing_majflt")


def _public(result: dict) -> dict:
    """What the browser may see of a worker output or error object."""
    out = {k: v for k, v in result.items() if k not in _PRIVATE_KEYS}
    if out.get("ok") is False and out.get("error_kind") == "server":
        # details.reason holds the worker's exception text.
        out["details"] = {}
    return out


def read_job(st: dict) -> dict:
    """Turn a finished RunPod job into the worker output (ok: True) or an
    error object (ok: False), in one fixed shape."""
    status = st.get("status")
    out = st.get("output") if isinstance(st.get("output"), dict) else {}
    if status == "COMPLETED":
        if out.get("ok") is True:
            return out
        if out.get("ok") is False and out.get("error_code"):
            return out
        if "ok" not in out and not out.get("error"):
            # A job submitted before api_version 2 was sent, finishing during
            # a deploy: the old output has no `ok`. Treat it as the success it is.
            return {**out, "ok": True}
        return _error("bad_worker_response", "The GPU worker returned an unexpected response.")
    if status == "FAILED":
        try:
            info = json.loads(st.get("error") or "")
            if isinstance(info, dict) and info.get("error_code"):
                return info
        except (TypeError, ValueError):
            pass
        # Plain text or nothing: the worker process died mid-job.
        return _error("worker_crashed", "The GPU worker stopped unexpectedly. Please try again.",
                      retryable=True, details={"raw": str(st.get("error") or "")[:300]})
    if status == "TIMED_OUT":
        return _error("job_timed_out", "This took too long and was stopped. Please try again.",
                      retryable=True)
    if status == "CANCELLED":
        return _error("job_cancelled", "The job was cancelled.", retryable=True)
    return _error("bad_worker_response", f"Unexpected job status {status!r}.")


def _log_failure(job_id: str, result: dict) -> None:
    """One log line per failed job, with the worker's own details (never sent on)."""
    print(json.dumps({"job_failed": job_id, "error_code": result.get("error_code"),
                      "kind": result.get("error_kind"), "field": result.get("field"),
                      "details": result.get("details")}, default=str)[:900], flush=True)


# ---------------------------------------------------------------------------
# RunPod
# ---------------------------------------------------------------------------
def runpod(method: str, path: str, body: dict | None = None, timeout: int = 60,
           endpoint: str | None = None) -> dict:
    req = urllib.request.Request(
        f"https://api.runpod.ai/v2/{endpoint or RUNPOD_ENDPOINT_ID}{path}", method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": "Bearer " + RUNPOD_API_KEY,
                 "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:  # RunPod answered with an error status
        busy = e.code in (429, 500, 502, 503, 504)
        raise UpstreamError("gpu_service_error",
                            "The GPU service is having trouble. Please try again.",
                            retryable=busy, http_status=e.code) from e
    # HTTPError is a URLError, so it has to be caught first. A read that times out
    # raises socket.timeout / TimeoutError, which is neither, and used to escape as
    # an HTTP 500.
    except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError,
            http.client.HTTPException, ValueError) as e:
        raise UpstreamError("gpu_service_unreachable",
                            "Could not reach the GPU service. Please try again.") from e


def input_url(name: str) -> str:
    """A presigned GET the worker uses to fetch an input. RunPod caps a job
    request at 10 MB, so images are passed by URL rather than inline."""
    return S3.generate_presigned_url(
        "get_object",
        Params={"Bucket": S3_BUCKET, "Key": f"{S3_INPUT_PREFIX}/{name}"},
        ExpiresIn=INPUT_URL_TTL,
    )


def check_storage_key(name: str, label: str) -> str:
    """Reject anything that is not a key this service minted.

    The keys are interpolated into storage paths, so a value like
    `../../secrets` must never get through.
    """
    if not _STORAGE_KEY.match(name or ""):
        raise HTTPException(400, f"{label} is malformed; upload the photo again.")
    return name


def check_job_id(job_id: str) -> str:
    if not _JOB_ID.match(job_id or ""):
        raise HTTPException(404, "unknown job")
    return job_id


# ---------------------------------------------------------------------------
app = FastAPI()


@app.exception_handler(GatewayError)
async def _gateway_error(_request, exc: GatewayError):
    """Every failure this service produces, in the standard body. `detail` is
    kept so callers written before the error codes existed still show a message."""
    print(json.dumps({"gateway_error": exc.error["error_code"], "status": exc.status,
                      "details": exc.error.get("details")}, default=str)[:600], flush=True)
    return JSONResponse({"state": "error", **_public(exc.error), "detail": exc.error["error_message"]},
                        status_code=exc.status)

# Everything under /v5/api requires the token. /healthz is mounted on the app
# itself, because Render's health check cannot present one.
api = APIRouter(prefix="/v5/api", dependencies=[Depends(require_token)])

# job_id -> mode, for the progress estimate only; unknown ids fall back to 30 s.
_modes: dict[str, str] = {}
_running_since: dict[str, float] = {}
_last_warm = 0.0
_warm_lock = threading.Lock()
# Waking a GPU bills it for its start and its idle timeout, so the same limits as Image Edit's warm-up:
# once a minute overall, six an hour for one person.
_WARM_EVERY_S = 60
_WARMS_PER_USER_HOUR = 6
_warms: dict[str, list[float]] = {}


class UploadRequest(BaseModel):
    filename: str = Field(min_length=1, max_length=200)
    content_type: str = "image/jpeg"


class DetectRequest(BaseModel):
    input_key: str


class GenerateRequest(BaseModel):
    detection_id: str
    mode: str = "face_swap"
    # face index (as a string) -> storage key of that face's reference photo
    refs: dict[str, str] = Field(default_factory=dict)
    preserve_classes_map: dict[str, list[int]] = Field(default_factory=dict)
    # Whether the render must carry the NanoPocket.ai watermark. The Vercel app
    # decides it from its own records (has this account ever bought credits?)
    # and always sends a real true/false; the browser never reaches this field.
    # None means the caller did not say, and nothing is forwarded (the worker
    # then renders exactly as it did before the option existed).
    watermark: StrictBool | None = None


class VisitRequest(BaseModel):
    user: str = Field(default="", max_length=80)


class FeedbackRequest(BaseModel):
    job_id: str
    rating: str = Field(max_length=20)


@api.post("/visit")
def v5_visit(body: VisitRequest | None = None):
    """Console opened, or a photo chosen: start a GPU worker now so its cold start overlaps the user
    choosing a photo. A blank image has no faces, so the job is a sub-second no-op.

    Skipped when a job is already waiting or running on the endpoint: that job is already bringing a
    worker up (an outage with no GPUs once piled 43 warm-ups into the queue). On by default;
    WARM_ENABLED=0 turns it off without a code change. Never an error: it only saves waiting."""
    global _last_warm
    if os.environ.get("WARM_ENABLED", "1") == "0":
        return {"ok": True, "skipped": "disabled"}
    user = (body.user if body else "") or "-"
    now = time.time()
    with _warm_lock:
        recent = [t for t in _warms.get(user, []) if now - t < 3600]
        if now - _last_warm < _WARM_EVERY_S or len(recent) >= _WARMS_PER_USER_HOUR:
            return {"ok": True, "skipped": "rate_limited"}
        _last_warm = now
        _warms[user] = recent + [now]
        for u in [u for u, ts in _warms.items() if now - ts[-1] >= 3600]:
            del _warms[u]
    try:
        jobs = runpod("GET", "/health", timeout=10).get("jobs") or {}
    except UpstreamError:
        return {"ok": True, "skipped": "unreachable"}
    if jobs.get("inQueue") or jobs.get("inProgress"):
        return {"ok": True, "skipped": "busy"}
    # A 64x64 grey JPEG is small enough to inline, so this path needs no
    # storage round trip. (The previous constant was not a decodable image: the
    # worker rejected it every time. It still woke the GPU, but each warm-up
    # counted as a failed job.)
    blank = (
        "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR"
        "0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgV"
        "GC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2"
        "NjY2NjY2NjY2P/wAARCABAAEADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAA"
        "AAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhBy"
        "JxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpT"
        "VFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqr"
        "KztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QA"
        "HwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQ"
        "J3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRom"
        "JygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiI"
        "mKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk"
        "5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwAooooAKKKKACiiigAooooAKKKKAC"
        "iiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9k="
    )
    try:
        job = runpod("POST", "/run", {"input": {
            "api_version": API_VERSION, "action": "detect", "segmentation": False,
            "body_image": blank}}, timeout=20)
    except UpstreamError:
        return {"ok": True, "skipped": "unreachable"}
    print(json.dumps({"warm_started": job.get("id")}), flush=True)
    return {"ok": True, "started": True}


@api.get("/queue")
def v5_queue():
    """RunPod's own count of the line and the workers, for the admin page. Read only: it starts nothing."""
    try:
        return {"ok": True, "runpod": runpod("GET", "/health", timeout=15)}
    except UpstreamError:
        return {"ok": False}


@api.post("/uploads")
def v5_uploads(body: UploadRequest):
    """Mint a presigned PUT so the browser can upload a photo directly.

    The URL is a capability: anyone holding it can write that one object until
    it expires, with no credentials. It is returned to our backend, which
    passes it to the one browser that asked, and it is never logged.
    """
    ext = _CONTENT_TYPES.get(body.content_type)
    if ext is None:
        raise HTTPException(400, "Unsupported image type; send JPEG, PNG or WebP.")

    name = f"{uuid.uuid4().hex}.{ext}"
    url = S3.generate_presigned_url(
        "put_object",
        Params={
            "Bucket": S3_BUCKET,
            "Key": f"{S3_INPUT_PREFIX}/{name}",
            "ContentType": body.content_type,
        },
        ExpiresIn=UPLOAD_URL_TTL,
    )
    return {
        "upload_url": url,
        "input_key": name,
        "content_type": body.content_type,
        "max_bytes": MAX_UPLOAD_BYTES,
        "expires_in": UPLOAD_URL_TTL,
    }


def _detect_input(name: str) -> dict:
    return {"api_version": API_VERSION, "action": "detect", "body_image": input_url(name)}


@api.post("/detect")
def v5_detect(body: DetectRequest):
    """Find faces in an already-uploaded photo, waiting for the answer.

    Kept for pages that have not moved to /detect/start yet. A cold start longer
    than DETECT_TIMEOUT_S fails here; the asynchronous routes below do not.
    """
    name = check_storage_key(body.input_key, "input_key")
    st = runpod("POST", "/run", {"input": _detect_input(name)}, timeout=30)
    t0 = time.time()
    while st.get("status") in ("IN_QUEUE", "IN_PROGRESS"):
        if time.time() - t0 > DETECT_TIMEOUT_S:
            runpod("POST", f"/cancel/{st['id']}")
            raise GatewayError(_error("gpu_unavailable", "The GPU is busy. Please try again.",
                                      retryable=True), 504)
        time.sleep(0.5)
        st = runpod("GET", f"/status/{st['id']}")
    result = read_job(st)
    if not result.get("ok"):
        _log_failure(st.get("id", "?"), result)
        raise GatewayError(_public(result), 400 if result.get("error_kind") == "user" else 502)
    return {"detection_id": name, "count": result.get("count", 0),
            "max_faces": result.get("max_faces", 6), "faces": result.get("faces", [])}


@api.post("/detect/start")
def v5_detect_start(body: DetectRequest):
    """Queue a detect job and return at once; the page polls /detect/status.

    Detect is the first GPU job of every session, so it absorbs the whole cold
    start (0.4 s warm, up to ~400 s on a fresh host). Holding the browser's
    request open through that is what produced "Timed out waiting for a GPU".
    """
    name = check_storage_key(body.input_key, "input_key")
    job = runpod("POST", "/run", {"input": _detect_input(name)}, timeout=20)
    if not job.get("id"):
        raise UpstreamError("gpu_service_error", "The GPU service did not accept the job.")
    # The submit time rides in the id, so this service keeps no state.
    return {"job_id": f"{job['id']}.{int(time.time())}", "state": "starting"}


_DETECT_JOB_ID = re.compile(r"^([A-Za-z0-9-]{8,80})\.(\d{9,11})$")


@api.get("/detect/status/{job_id}")
def v5_detect_status(job_id: str):
    m = _DETECT_JOB_ID.match(job_id or "")
    if not m:
        raise GatewayError(_error("job_not_found", "Unknown job.", kind="user"), 404)
    rp_id, started = m.group(1), int(m.group(2))
    waited = max(0, int(time.time()) - started)
    st = runpod("GET", f"/status/{rp_id}", timeout=20)
    status = st.get("status")
    if status == "IN_QUEUE":
        if waited > STARTING_UP_LIMIT_S:
            runpod("POST", f"/cancel/{rp_id}", timeout=15)
            return {"state": "error", **_error(
                "gpu_unavailable", "No GPU became available. Please try again in a minute.",
                retryable=True, details={"waited_s": waited})}
        return {"state": "starting", "waited_s": waited}
    if status == "IN_PROGRESS":
        return {"state": "processing", "waited_s": waited}
    result = read_job(st)
    if not result.get("ok"):
        _log_failure(rp_id, result)
    return {"state": "done" if result.get("ok") else "error", **_public(result)}


@api.post("/generate")
def v5_generate(body: GenerateRequest):
    """Start a render. Returns immediately with RunPod's job id.

    Credits were already reserved by the caller, so this route only has to
    validate and dispatch. It must stay fast: the caller is holding a
    reservation open while it waits.
    """
    det = check_storage_key(body.detection_id, "detection_id")
    if body.mode not in MODES:
        raise GatewayError(_error("invalid_mode", "That swap mode is not available.",
                                  kind="user", field="mode"), 400)
    if not body.refs:
        raise GatewayError(_error("missing_field", "Upload a reference for at least one face.",
                                  kind="user", field="refs"), 400)
    if body.mode == "head_swap" and len(body.refs) != 1:
        raise GatewayError(_error("head_swap_needs_one_face", "Head swap works on exactly one face.",
                                  kind="user", field="body_image"), 400)

    refs = {
        index: input_url(check_storage_key(key, f"refs[{index}]"))
        for index, key in body.refs.items()
    }

    options: dict = (
        {"preserve_classes_map": body.preserve_classes_map}
        if body.mode == "face_swap" else {}
    )
    if body.watermark is not None:
        # Both modes. The worker burns the mark in before it encodes the PNG and
        # reports `watermarked: true`; a worker that does not know the option
        # ignores it, which is how the caller notices (see v5_status).
        options["watermark"] = body.watermark

    job = runpod("POST", "/run", {"input": {
        "api_version": API_VERSION, "action": "generate", "mode": body.mode,
        "body_image": input_url(det), "refs": refs,
        "options": options,
    }})
    _modes[job["id"]] = body.mode
    return {"job_id": job["id"]}


# ---------------------------------------------------------------------------
# Free renders (accounts that never bought credits), since 2026-11-26
# ---------------------------------------------------------------------------
# Instead of the worker's tiled watermark, a free render is finished here once
# the worker has written it: scaled so its longer side is at most
# FREE_MAX_SIDE, a small "nanopocket.ai" mark in the bottom-right corner, and
# metadata saying it is AI-generated (PNG text chunks plus XMP with the IPTC
# digital source type "trainedAlgorithmicMedia"). The finished PNG replaces
# the worker's under the same key, so no full-size copy of a free render stays
# in storage. The Vercel app asks for it with `?finish=free`, settles the
# render only once a status says `free_finished: true`, and serves the image
# only after that.
FREE_MAX_SIDE = int(os.environ.get("FREE_MAX_SIDE", "1536"))
FREE_MARK_TEXT = "nanopocket.ai"
# Written into every finished free PNG; its presence is how a second request
# (another instance, or one after a restart) knows not to finish it twice.
FREE_MARKER_KEY = "nanopocket:free"
FREE_FINISH_ATTEMPTS = 3
FREE_DESCRIPTION = "AI-generated image: face swap made with Nano FaceStudio Online (nanopocket.ai)."
FREE_XMP = (
    '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>'
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" '
    'xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:xmp="http://ns.adobe.com/xap/1.0/">'
    '<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia'
    '</Iptc4xmpExt:DigitalSourceType>'
    '<xmp:CreatorTool>Nano FaceStudio Online (nanopocket.ai)</xmp:CreatorTool>'
    f'<dc:description><rdf:Alt><rdf:li xml:lang="x-default">{FREE_DESCRIPTION}</rdf:li></rdf:Alt></dc:description>'
    '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="r"?>'
)

_free_lock = threading.Lock()
_free_done: set[str] = set()
_free_running: set[str] = set()
_free_failures: dict[str, int] = {}


def _mark_font(size: int):
    try:
        # Pillow 10.1+ ships a scalable default font (needs FreeType, which the wheels include).
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def finish_free_png(data: bytes) -> bytes | None:
    """The finished free version of a worker PNG, or None if it is finished already."""
    img = Image.open(io.BytesIO(data))
    if getattr(img, "text", {}).get(FREE_MARKER_KEY) == "1":
        return None
    img.load()
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
    w, h = img.size
    if max(w, h) > FREE_MAX_SIDE:
        scale = FREE_MAX_SIDE / max(w, h)
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
        w, h = img.size

    # The mark: about 2.2% of the shorter side tall, never under 13 px.
    size = max(13, round(min(w, h) * 0.022))
    font = _mark_font(size)
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    left, top, right, bottom = draw.textbbox((0, 0), FREE_MARK_TEXT, font=font)
    margin = max(8, round(size * 0.8))
    x = w - margin - (right - left) - left
    y = h - margin - (bottom - top) - top
    shadow = max(1, round(size / 14))
    draw.text((x + shadow, y + shadow), FREE_MARK_TEXT, font=font, fill=(0, 0, 0, 110))
    draw.text((x, y), FREE_MARK_TEXT, font=font, fill=(255, 255, 255, 190))
    base = img.convert("RGBA")
    base.alpha_composite(overlay)
    out_img = base if img.mode == "RGBA" else base.convert("RGB")

    info = PngInfo()
    info.add_text(FREE_MARKER_KEY, "1")
    info.add_text("Software", "Nano FaceStudio Online (nanopocket.ai)")
    info.add_text("Description", FREE_DESCRIPTION)
    info.add_itxt("XML:com.adobe.xmp", FREE_XMP)
    buf = io.BytesIO()
    out_img.save(buf, format="PNG", pnginfo=info, compress_level=6)
    return buf.getvalue()


def _free_finish_job(job_id: str) -> None:
    key = f"{S3_OUTPUT_PREFIX}/{job_id}.png"
    try:
        data = S3.get_object(Bucket=S3_BUCKET, Key=key)["Body"].read()
        finished = finish_free_png(data)
        if finished is not None:
            S3.put_object(Bucket=S3_BUCKET, Key=key, Body=finished, ContentType="image/png")
        with _free_lock:
            _free_done.add(job_id)
    except Exception as exc:  # noqa: BLE001 - any failure is retried, then reported
        print(json.dumps({"event": "free_finish_failed", "job_id": job_id,
                          "error": f"{type(exc).__name__}: {exc}"[:300]}), flush=True)
        with _free_lock:
            _free_failures[job_id] = _free_failures.get(job_id, 0) + 1
    finally:
        with _free_lock:
            _free_running.discard(job_id)


def free_finish_state(job_id: str) -> str:
    """'done', 'running' (started or still going) or 'failed', starting the work if needed.

    Runs in a thread so a status poll never waits on it: the free instance this
    service runs on has a fraction of a CPU, and a 16-megapixel PNG takes
    seconds to decode there.
    """
    with _free_lock:
        if job_id in _free_done:
            return "done"
        if job_id in _free_running:
            return "running"
        if _free_failures.get(job_id, 0) >= FREE_FINISH_ATTEMPTS:
            return "failed"
        _free_running.add(job_id)
    threading.Thread(target=_free_finish_job, args=(job_id,), daemon=True).start()
    return "running"


@api.get("/status/{job_id}")
def v5_status(job_id: str, finish: str | None = Query(default=None, max_length=10)):
    """State of a render.

    `status` (queued | running | done | error) is what the Vercel route settles
    credits on, and is unchanged. `state` and the error fields are the same
    information in the shared shape the page reads.
    """
    st = runpod("GET", f"/status/{check_job_id(job_id)}", timeout=20)
    status = st.get("status")
    elapsed = (st.get("delayTime", 0) + st.get("executionTime", 0)) / 1000
    if status in ("COMPLETED", "FAILED", "TIMED_OUT", "CANCELLED"):
        result = read_job(st)
        if result.get("ok"):
            if finish == "free":
                state = free_finish_state(job_id)
                if state == "running":
                    return {"status": "running", "state": "processing", "progress_pct": 0.97,
                            "elapsed_seconds": round(elapsed, 1), "finishing": True}
                if state == "failed":
                    message = "The render could not be finished. You have not been charged."
                    public = _public(_error("finish_failed", message, retryable=True))
                    return {"status": "error", "state": "error", **public,
                            "error": public["error_message"], "elapsed_seconds": round(elapsed, 1)}
            done = {"status": "done", "state": "done", "ok": True, "progress_pct": 1.0,
                    "elapsed_seconds": round(elapsed, 1)}
            if finish == "free":
                # Only ever present once the free version has replaced the worker's PNG.
                done["free_finished"] = True
            if result.get("watermarked") is True:
                # Only ever present when a mark was applied. The Vercel app
                # refuses a render it asked to have marked that lacks this.
                done["watermarked"] = True
            return done
        _log_failure(job_id, result)
        public = _public(result)
        return {"status": "error", "state": "error", **public,
                "error": public["error_message"], "elapsed_seconds": round(elapsed, 1)}
    if status == "IN_QUEUE":
        return {"status": "queued", "state": "starting", "progress_pct": 0.0, "elapsed_seconds": 0}
    # RunPod reports no timings until the job ends, so a running job's elapsed
    # time is counted from when this instance first saw it running.
    started = _running_since.setdefault(job_id, time.time())
    run_s = time.time() - started
    return {"status": "running", "state": "processing",
            "progress_pct": min(0.95, run_s / EXPECTED_S.get(_modes.get(job_id), 30.0)),
            "elapsed_seconds": round(run_s, 1)}


@api.get("/result/{job_id}")
def v5_result(job_id: str):
    """The finished PNG, read from storage rather than from RunPod.

    RunPod forgets a job after about 30 minutes, but the worker also writes
    every result to the bucket, so this stays available indefinitely.
    """
    key = f"{S3_OUTPUT_PREFIX}/{check_job_id(job_id)}.png"
    try:
        obj = S3.get_object(Bucket=S3_BUCKET, Key=key)
    except ClientError:
        raise HTTPException(404, "result not ready")
    return Response(obj["Body"].read(), media_type="image/png",
                    headers={"Cache-Control": "private, max-age=86400"})


@api.post("/feedback")
def v5_feedback(body: FeedbackRequest):
    print(json.dumps({"feedback": check_job_id(body.job_id),
                      "rating": body.rating}), flush=True)
    return {"ok": True}


# ---------------------------------------------------------------------------
# SpotEdit (the SpotEdit model)
#
# Same token and RunPod account as Face Studio, different endpoint. No image
# bytes are posted here: the Vercel app signs R2 URLs itself (lib/r2-sign.ts)
# and the worker reads and writes the bucket directly. The one exception is
# /probe, which reads the start of a photo through its signed URL, because the
# price depends on the photo's real size and the browser cannot be trusted to
# say what that is. See docs/image-edit.md.
# ---------------------------------------------------------------------------
IMAGEEDIT_ENDPOINT_ID = os.environ.get("IMAGEEDIT_ENDPOINT_ID", "8zekyhvth8nfp6")
_IE_MAX_PIXELS = 49_000_000
_IE_MIN_SIDE = 256
_IE_MAX_UPLOAD_BYTES = 120 * 1024 * 1024
# Enough for every header but a TIFF whose directory is at the end of the file.
_IE_PROBE_BYTES = 2 * 1024 * 1024
_IE_FORMATS = {"JPEG", "MPO", "PNG", "TIFF", "WEBP"}
# RunPod rejects a /run body over 10 MB; the brush mask is the only large field.
_IE_MAX_MASK_CHARS = 4_000_000
# Waking a GPU bills it until its idle timeout, so a page that only looks must
# not be able to keep one running.
_IE_WARM_EVERY_S = 60
_IE_WARMS_PER_USER_HOUR = 6
_ie_warm_lock = threading.Lock()
_ie_warm_last = [0.0]
_ie_warms: dict[str, list[float]] = {}

# The gateway only ever reads headers, and limits the size itself.
Image.MAX_IMAGE_PIXELS = None

ie = APIRouter(prefix="/ie/api", dependencies=[Depends(require_token)])


class ImageEditProbeRequest(BaseModel):
    url: str


class ImageEditRunRequest(BaseModel):
    photo_url: str
    prompt: str = Field(min_length=1, max_length=2000)
    seed: int = -1
    watermark: StrictBool
    mask: str | None = Field(default=None, max_length=_IE_MAX_MASK_CHARS)
    request_id: str = Field(max_length=80)
    user: str = Field(max_length=80)


class ImageEditWarmRequest(BaseModel):
    user: str = Field(max_length=80)


def _ie_read(url: str, first_bytes: int | None) -> tuple[bytes, int]:
    """(the bytes read, the size of the whole object)."""
    headers = {"User-Agent": "nanopocket-gateway"}
    if first_bytes:
        headers["Range"] = f"bytes=0-{first_bytes - 1}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as r:
            data = r.read(_IE_MAX_UPLOAD_BYTES + 1)
            content_range = r.headers.get("Content-Range") or ""
            total = int(content_range.rsplit("/", 1)[1]) if "/" in content_range else len(data)
            return data, total
    except urllib.error.HTTPError as e:
        raise HTTPException(404 if e.code in (403, 404, 416) else 502,
                            "That photo is not available any more. Upload it again.")
    except (urllib.error.URLError, OSError, ValueError):
        raise HTTPException(502, "Could not read the photo. Please try again.")


def _ie_header(data: bytes) -> tuple[int, int, str] | None:
    try:
        with Image.open(io.BytesIO(data)) as im:
            return im.size[0], im.size[1], im.format or ""
    except Exception:  # noqa: BLE001 - any file Pillow cannot read is simply not a photo
        return None


@ie.post("/probe")
def ie_probe(body: ImageEditProbeRequest):
    """The photo's real size. The caller prices the edit from it."""
    data, total = _ie_read(body.url, _IE_PROBE_BYTES)
    if total > _IE_MAX_UPLOAD_BYTES:
        raise HTTPException(413, f"This photo is over {_IE_MAX_UPLOAD_BYTES >> 20} MB.")
    header = _ie_header(data)
    if header is None and total > len(data):
        header = _ie_header(_ie_read(body.url, None)[0])
    if header is None or header[2] not in _IE_FORMATS:
        raise HTTPException(400, "This file is not a photo we can read. Use JPEG, PNG, TIFF or WebP.")
    w, h, _fmt = header
    if w * h > _IE_MAX_PIXELS:
        raise HTTPException(413, f"This photo is {w * h / 1e6:.1f} MP ({w} x {h}). "
                                 f"The limit is {_IE_MAX_PIXELS / 1e6:.0f} MP: please choose a smaller size.")
    if min(w, h) < _IE_MIN_SIDE:
        raise HTTPException(400, f"The photo must be at least {_IE_MIN_SIDE} px on each side.")
    return {"width": w, "height": h}


@ie.post("/run")
def ie_run(body: ImageEditRunRequest):
    job_input = {
        "action": "edit", "photo": body.photo_url, "prompt": body.prompt, "seed": body.seed,
        "watermark": body.watermark, "request_id": body.request_id, "user": body.user,
    }
    if body.mask:
        job_input["mask"] = body.mask
    job = runpod("POST", "/run", {"input": job_input}, timeout=30, endpoint=IMAGEEDIT_ENDPOINT_ID)
    if not job.get("id"):
        raise HTTPException(502, "The edit could not be queued.")
    return {"job_id": job["id"]}


@ie.get("/status/{job_id}")
def ie_status(job_id: str):
    st = runpod("GET", f"/status/{check_job_id(job_id)}", timeout=20,
                endpoint=IMAGEEDIT_ENDPOINT_ID)
    # Passed through as-is; the Vercel app maps it to the page's job view
    # and settles the credit hold. delayTime/executionTime are RunPod's queue
    # and billed milliseconds, kept for cost tracking.
    return {k: st.get(k) for k in ("id", "status", "output", "error", "delayTime", "executionTime")}


@ie.post("/warm")
def ie_warm(body: ImageEditWarmRequest):
    """Start a GPU once a person with credits has chosen a photo. Never an error: it only saves waiting."""
    now = time.time()
    with _ie_warm_lock:
        recent = [t for t in _ie_warms.get(body.user, []) if now - t < 3600]
        if now - _ie_warm_last[0] < _IE_WARM_EVERY_S or len(recent) >= _IE_WARMS_PER_USER_HOUR:
            return {"started": False}
        _ie_warm_last[0] = now
        _ie_warms[body.user] = recent + [now]
        for user in [u for u, ts in _ie_warms.items() if now - ts[-1] >= 3600]:
            del _ie_warms[user]
    try:
        runpod("POST", "/run", {"input": {"action": "ping"}}, timeout=15, endpoint=IMAGEEDIT_ENDPOINT_ID)
    except (GatewayError, HTTPException):
        return {"started": False}
    return {"started": True}


@app.get("/healthz")
def healthz():
    """Liveness probe. Render calls this, so it is the one unauthenticated
    route. It reports nothing a caller could not already guess."""
    return {"status": "ok"}


app.include_router(api)
app.include_router(ie)


if __name__ == "__main__":
    import uvicorn
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", 8090)))
    a = ap.parse_args()
    uvicorn.run(app, host=a.host, port=a.port, log_level="info")
