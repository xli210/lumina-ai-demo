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
    HS_WATERMARK_MODE="credits", SF_LAB_KEY="labkey", SF_LAB_CHECK="0", SF_LAB_MAX_SESSIONS="2",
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

# ---- lab GPU first, RunPod as the fallback (both faked with httpx.MockTransport) ----
import httpx  # noqa: E402
se = se2
LOG = []          # (who, method, path, worker pin)
LABMODE = {"m": "ok"}      # ok | refuse | tunnel (530) | slow (read timeout) | empty (200, no body) | running (jobs never finish)
JOBN = {"n": 0}


def lab_handler(req):
    if req.headers.get("x-lab-key") != "labkey":
        return httpx.Response(403, text="forbidden")
    LOG.append(("lab", req.method, req.url.path, None))
    m = LABMODE["m"]
    if m == "refuse":
        raise httpx.ConnectError("refused", request=req)
    if m == "tunnel":
        return httpx.Response(530, text="error code: 1033")
    if m == "slow":
        raise httpx.ReadTimeout("slow", request=req)
    if m == "empty":
        return httpx.Response(200, content=b"")
    return fake_worker(req, "lab")


def rp_handler(req):
    LOG.append(("runpod", req.method, req.url.path, req.headers.get("x-runpod-worker-id")))
    r = fake_worker(req, "rpw1")
    r.headers["X-Runpod-Worker-Id"] = "rpw1"
    return r


def fake_worker(req, who):
    p = req.url.path
    if p == "/ping":
        return httpx.Response(200, json={"status": "healthy"})
    if p == "/api/photo":
        JOBN["n"] += 1
        return httpx.Response(200, json={"id": f"ph-{who}-{JOBN['n']}", "w": 1000, "h": 1000})
    if p == "/api/face/live":
        if who != "lab" and "ph-lab" in req.content.decode(errors="ignore"):
            return httpx.Response(410, json={"detail": "This photo has expired on the server. Open it again."})
        return httpx.Response(200, content=b"jpg", headers={"content-type": "image/jpeg", "x-render-ms": "30"})
    if p == "/api/edit":
        JOBN["n"] += 1
        return httpx.Response(200, json={"job": f"job-{who}-{JOBN['n']}"})
    if p.startswith("/api/job/"):
        if LABMODE["m"] == "running":
            return httpx.Response(200, json={"id": p[9:], "status": "running"})
        return httpx.Response(200, json={"id": p[9:], "status": "done", "url": f"/api/file/{p[9:]}.jpg"})
    if p.startswith("/api/file/"):
        return httpx.Response(200, content=b"png", headers={"content-type": "image/png"})
    return httpx.Response(404, json={"detail": "no such"})


se.LC = httpx.Client(transport=httpx.MockTransport(lab_handler), headers={"X-Lab-Key": "labkey"})
se.RP = httpx.Client(transport=httpx.MockTransport(rp_handler))
se.LAB_STATE.update(url="https://lab-one.trycloudflare.com", url_t=time.time())


def tc():
    """a client with no cookies (the page and this service are different sites: the browser sends none)"""
    return TestClient(gw.app)


def acct(u):
    return {"X-HS-Entitlement": sign("v1", {"uid": u, "paid": False, "exp": int(time.time()) + 600})}


def ticket(u, hold, credits=25):
    return {**acct(u), "X-SE-Ticket": sign("e2", {"uid": u, "hold": hold, "credits": credits, "paid": True, "exp": int(time.time()) + 600})}


def upload(u):
    return tc().post("/se2/api/photo", files={"file": ("a.jpg", b"x", "image/jpeg")}, headers=acct(u))


se.lab_check()
check("health check: lab up", se.lab_ok() is True and tc().get("/se2/api/health").json()["lab"]["ok"] is True)
LOG.clear()
check("/api/gpu: ready from the lab, RunPod not woken", tc().get("/se2/api/gpu", headers=acct("la")).json() == {"gpu": "ready"} and not LOG)
r = upload("la"); pa = r.json()["id"]
check("a new account's upload goes to the lab", pa.startswith("ph-lab") and se.PHOTOS[pa]["worker"] == "lab" and se.LAST_WORKER["la"] == "lab")
LOG.clear(); r = tc().post("/se2/api/face/live", data={"photo_id": pa}, headers=acct("la"))
check("slider step on the lab", r.status_code == 200 and r.content == b"jpg" and LOG[-1][0] == "lab" and r.headers.get("x-render-ms") == "30")
r = tc().post("/se2/api/edit", data={**form, "photo_id": pa}, headers=ticket("la", "h-la"))
ja = r.json()["job"]
check("paid edit runs on the lab", r.status_code == 200 and se.JOBS[ja]["worker"] == "lab")
LOG.clear(); st = tc().get("/se2/api/job/" + ja, headers=acct("la")).json()
check("job polled on the lab, its file recorded there", st["status"] == "done" and LOG[-1][0] == "lab" and se.FILES[ja + ".jpg"]["worker"] == "lab")
LOG.clear(); f = tc().get(f"/se2/api/file/{ja}.jpg")
check("its result comes from the lab", f.status_code == 200 and LOG[-1][0] == "lab")
LOG.clear(); r = tc().post("/se2/api/photo/from-result", data={"file": ja + ".jpg"}, headers=acct("la"))
check("a result made a new photo on the lab", r.status_code == 200 and [x[0] for x in LOG] == ["lab", "lab"] and se.PHOTOS[r.json()["id"]]["worker"] == "lab")
check("billing for a lab job", tc().get("/se2/api/billing/" + ja).json()["status"] == "done")

# an account working on a RunPod worker stays there while the lab is up
se.LAST_WORKER["rb"], se.LAST_T["rb"] = "rpw1", time.time()
LOG.clear(); upload("rb")
check("an account on a RunPod worker stays on it", LOG == [("runpod", "POST", "/api/photo", "rpw1")])
se.LAST_T["rb"] -= 4000; LOG.clear(); upload("rb")
check("... until it has been away SF_LAST_IDLE: then the lab", LOG and LOG[-1][0] == "lab")

# the lab holds at most SF_LAB_MAX_SESSIONS (2 here) accounts; the next new one goes to RunPod
se.LAB_USERS.clear()
upload("c1"); upload("c2"); LOG.clear(); r3 = upload("c3")
check("2 accounts on the lab, the 3rd to RunPod", r3.json()["id"].startswith("ph-rpw1") and se.LAST_WORKER["c3"] == "rpw1")
LOG.clear(); upload("c1")
check("... an account already there stays on the lab", LOG and LOG[-1][0] == "lab")
se.LAB_USERS["c1"] -= 1000; se.LAB_USERS["c2"] -= 1000
check("... a quiet account frees its place", upload("c4").json()["id"].startswith("ph-lab"))
se.LAB_USERS.clear(); se.LAB_MAX = 0          # no limit for the checks below

# the lab stops: the request that finds out goes to RunPod in the same call
LABMODE["m"] = "refuse"; LOG.clear()
r = upload("d1")
check("lab refused -> same request answered by RunPod", r.json()["id"].startswith("ph-rpw1") and [x[0] for x in LOG] == ["lab", "runpod"] and se.lab_ok() is False)
LOG.clear(); r = tc().post("/se2/api/face/live", data={"photo_id": pa}, headers=acct("la"))
check("a slider on a lab photo while the lab is down -> RunPod's 410 (the page uploads it again)", r.status_code == 410 and [x[0] for x in LOG] == ["runpod"])
LOG.clear(); check("/api/gpu while the lab is down asks RunPod", tc().get("/se2/api/gpu", headers=acct("la")).json() == {"gpu": "ready"} and LOG[-1][0] == "runpod")

# Cloudflare's own error page (tunnel up, nothing behind it), or an empty 200 from a proxy: not the worker
LABMODE["m"] = "ok"; se.lab_check(); LABMODE["m"] = "tunnel"
check("530 from the tunnel -> RunPod", upload("e1").json()["id"].startswith("ph-rpw1") and se.lab_ok() is False)
LABMODE["m"] = "empty"; se.lab_check()
check("an empty 200 on /ping -> lab not ok", se.lab_ok() is False and "not the worker" in se.LAB_STATE["why"])

# a lab request that may have reached the worker is not sent again (a paid edit could run twice)
LABMODE["m"] = "ok"; se.lab_check(); pl = upload("f1").json()["id"]; LABMODE["m"] = "slow"; LOG.clear()
r = tc().post("/se2/api/edit", data={**form, "photo_id": pl}, headers=ticket("f1", "h-slow"))
check("lab read timeout on an edit -> 503, RunPod not asked, ticket free again", r.status_code == 503 and not any(x[0] == "runpod" for x in LOG) and "h-slow" not in se.HOLDS)

# a lab edit whose lab is gone: given up at once, credits back, never charged later
LABMODE["m"] = "ok"; se.lab_check()
pg = upload("g1").json()["id"]
jg = tc().post("/se2/api/edit", data={**form, "photo_id": pg}, headers=ticket("g1", "h-lost")).json()["job"]
LABMODE["m"] = "refuse"; LOG.clear()
s1 = tc().get("/se2/api/job/" + jg, headers=acct("g1")).json()
check("lab gone while the page polls its edit -> status error, RunPod not asked", s1.get("status") == "error" and not any(x[0] == "runpod" for x in LOG))
check("... billing says error (credits back)", tc().get("/se2/api/billing/" + jg).json()["status"] == "error")
LABMODE["m"] = "ok"; se.lab_check()
check("... and stays error when the lab comes back with it done", tc().get("/se2/api/job/" + jg, headers=acct("g1")).json().get("status") == "done"
      and tc().get("/se2/api/billing/" + jg).json()["status"] == "error")
LABMODE["m"] = "running"
jh = tc().post("/se2/api/edit", data={**form, "photo_id": pg}, headers=ticket("g1", "h-closed")).json()["job"]
LABMODE["m"] = "tunnel"
check("billing can't reach the lab (page closed) -> error (credits back)", tc().get("/se2/api/billing/" + jh).json()["status"] == "error")

# the lab tells its URL (quick tunnel: a new one on every restart)
LABMODE["m"] = "ok"
L = {"X-Lab-Key": "labkey"}
check("lab URL: wrong key -> 403", tc().post("/se2/api/lab/url", json={"url": "https://a.trycloudflare.com"}, headers={"X-Lab-Key": "no"}).status_code == 403)
check("lab URL: only trycloudflare.com -> 422 otherwise", tc().post("/se2/api/lab/url", json={"url": "https://evil.example.com"}, headers=L).status_code == 422
      and tc().post("/se2/api/lab/url", json={"url": "https://x.trycloudflare.com@evil.com"}, headers=L).status_code == 422)
r = tc().post("/se2/api/lab/url", json={"url": "https://abc-def.trycloudflare.com/"}, headers=L)
check("lab URL taken and checked at once", r.status_code == 200 and r.json()["lab_ok"] is True and se.LAB_STATE["url"] == "https://abc-def.trycloudflare.com")
r = tc().post("/se2/api/lab/url", json={"url": ""}, headers=L)
check("empty URL (lab stopped) -> RunPod at once", r.json()["lab_ok"] is False and tc().get("/se2/api/health").json()["lab"]["why"] == "no lab URL")
tc().post("/se2/api/lab/url", json={"url": "https://abc-def.trycloudflare.com"}, headers=L)
se.LAB_STATE["url_t"] -= 400; se.lab_check()
check("URL not told again for 5 min -> dropped, RunPod", se.LAB_STATE["url"] == "" and se.lab_ok() is False)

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
