"""Checks for SpotEdit 2.0 inside this service (/se2/ -> spotedit2/app.py): python test_spotedit2.py
(needs fastapi, httpx, boto3, requests, python-multipart, pillow; pyvips optional)

No network: the environment is filled with dummy values before the app is imported, and no request reaches RunPod
(every request here is refused before it would be passed on).
"""
import base64
import hashlib
import hmac
import io
import json
import os
import time

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid",
    R2_ACCESS_KEY_ID="k", R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="1",
    HS_WATERMARK_MODE="credits",
)
import app as gw  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

client = TestClient(gw.app)
failed = []


def check(name, ok):
    print(("ok  " if ok else "FAIL"), name)
    if not ok:
        failed.append(name)


def sign(prefix, data):
    p = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    return f"{prefix}.{p}.{hmac.new(b'secret', f'{prefix}.{p}'.encode(), hashlib.sha256).hexdigest()}"


tok = sign("v1", {"uid": "u1", "paid": False, "exp": int(time.time()) + 600})
H = {"X-HS-Entitlement": tok}
form = {"engine": "fast", "mode": "photo", "photo_id": "p1", "prompt": "x"}

check("SpotEdit 2.0 loaded", gw._spotedit2_app is not None)
h = client.get("/se2/api/health")
check("/se2/api/health is SpotEdit 2.0's", h.status_code == 200 and h.json().get("secret") is True and "jobs" in h.json())
hs = client.get("/api/health")
check("/api/health is still HeadSwap Pro's", hs.status_code == 200 and "endpoint" in hs.json() and "endpoint" not in h.json())
check("no token -> 401", client.post("/se2/api/edit", data=form).status_code == 401)
check("token, no ticket -> 402", client.post("/se2/api/edit", data=form, headers=H).status_code == 402)
t1 = sign("t1", {"uid": "u1", "hold": "h", "n": 1, "paid": False, "exp": int(time.time()) + 600})
check("a HeadSwap Pro ticket -> 402", client.post("/se2/api/edit", data=form, headers={**H, "X-SE-Ticket": t1}).status_code == 402)
e2 = sign("e2", {"uid": "u2", "hold": "h", "credits": 25, "paid": False, "exp": int(time.time()) + 600})
check("another account's ticket -> 402", client.post("/se2/api/edit", data=form, headers={**H, "X-SE-Ticket": e2}).status_code == 402)
e2low = sign("e2", {"uid": "u1", "hold": "h2", "credits": 10, "paid": False, "exp": int(time.time()) + 600})
r = client.post("/se2/api/edit", data=form, headers={**H, "X-SE-Ticket": e2low})
check("a ticket below the price of an unknown photo (top price) -> 402", r.status_code == 402 and r.json().get("reason") == "price")
check("unknown job -> found false", client.get("/se2/api/billing/nope1234").json() == {"found": False})
pre = client.options("/se2/api/edit", headers={"Origin": "https://nanopocket.ai", "Access-Control-Request-Method": "POST"})
check("CORS preflight from nanopocket.ai", pre.status_code == 204 and pre.headers.get("access-control-allow-origin") == "https://nanopocket.ai")
check("HeadSwap Pro swap still needs its ticket", client.post("/api/swap", data={"photo_id": "x", "face": 0}).status_code in (401, 402, 403, 422))

# every request about a photo, job or result goes to the worker that has it
se2 = __import__("spotedit2.app", fromlist=["app"])
se2.PHOTOS["ph1"] = {"w": 100, "h": 100, "credits": 10, "worker": "wA"}
se2.JOBS["jb1"] = {"credits": 10, "wm": True, "uid": "u1", "hold": "hx", "photo": "ph1", "kind": "edit", "worker": "wB", "t": time.time(), "status": "done"}
se2.FILES["f1.jpg"] = {"wm": True, "uid": "u1", "worker": "wC"}
check("face/live goes to the photo's worker", se2._pinned("face/live", {"photo_id": "ph1"}) == "wA")
check("edit goes to the photo's worker", se2._pinned("edit", {"photo_id": "ph1"}) == "wA")
check("refine goes to the job's worker", se2._pinned("refine", {"job": "jb1"}) == "wB")
check("job polling goes to the job's worker", se2._pinned("job/jb1", {}) == "wB")
check("a result file comes from its worker", se2._pinned("file/f1.jpg", {}) == "wC")
check("an unknown photo is not pinned", se2._pinned("face/open", {"photo_id": "nope"}) is None)
check("another account's result cannot become its photo", client.post("/se2/api/photo/from-result", data={"file": "f1.jpg"},
      headers={"X-HS-Entitlement": sign("v1", {"uid": "u2", "paid": False, "exp": int(time.time()) + 600})}).status_code == 404)
check("an unknown result -> 404", client.post("/se2/api/photo/from-result", data={"file": "nope.jpg"}, headers=H).status_code == 404)
check("another account cannot poll the job", client.get("/se2/api/job/jb1", headers={"X-HS-Entitlement": sign("v1", {"uid": "u2", "paid": False, "exp": int(time.time()) + 600})}).status_code == 403)

# Cancel: a job not yet done is cancelled (never billed, given back); a done one stays done; only its owner may cancel
se2.JOBS["jb2"] = {"credits": 10, "wm": True, "uid": "u1", "hold": "hy", "photo": "ph1", "kind": "edit", "worker": "wB", "t": time.time(), "status": "queued"}
other = {"X-HS-Entitlement": sign("v1", {"uid": "u2", "paid": False, "exp": int(time.time()) + 600})}
check("another account cannot cancel it", client.post("/se2/api/job/jb2/cancel", headers=other).status_code == 404)
r = client.post("/se2/api/job/jb2/cancel", headers=H)
check("cancel a queued edit", r.status_code == 200 and r.json()["status"] == "cancelled")
b2 = client.get("/se2/api/billing/jb2").json()
check("billing says cancelled, nothing billable", b2["status"] == "cancelled" and b2["billable_images"] == 0)
m, first = se2._job_status("jb2", {"status": "done", "url": "/api/file/late.jpg"})
check("a worker finishing it later does not make it billable", m["status"] == "cancelled" and not first)
check("cancel after done keeps it done", client.post("/se2/api/job/jb1/cancel", headers=H).json()["status"] == "done")

# the watermark: drawn the same way as the reference
from PIL import Image  # noqa: E402
from spotedit2 import watermark as wm  # noqa: E402
buf = io.BytesIO()
Image.new("RGB", (900, 600), (90, 120, 150)).save(buf, "JPEG", quality=95)
a = Image.open(io.BytesIO(wm.mark_jpeg(buf.getvalue()))).convert("RGB")
b = Image.open(io.BytesIO(wm._mark_jpeg_pil(buf.getvalue()))).convert("RGB")
diff = max(abs(x - y) for x, y in zip(a.tobytes(), b.tobytes()))
check(f"watermark matches the reference (max difference {diff})", a.size == b.size and diff <= 12)
check("watermark changes the picture", a.tobytes() != Image.open(buf).convert("RGB").tobytes())

print("\nall passed" if not failed else f"\n{len(failed)} failed")
raise SystemExit(1 if failed else 0)
