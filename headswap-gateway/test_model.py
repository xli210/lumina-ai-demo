"""Checks for the model choice (HeadSwap Pro "v1" / HeadSwap Pro 2 "v2"): python test_model.py
(needs fastapi, httpx, boto3, requests, python-multipart)
No network: RunPod, R2 and the lab queue are replaced; tickets are off (test_ticket.py covers them).
"""
import os

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid",
    R2_ACCESS_KEY_ID="k", R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="0",
    HS_WATERMARK_MODE="never", HS_ALLOW_FILE_UPLOADS="1", HS_SWAPS_PER_HOUR="1000", HS_PHOTOS_PER_HOUR="1000",
)
import app as gw  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

gw.link = lambda *a, **k: "https://example.invalid/x"
gw.put_input = lambda data, kind: f"in/{kind}"
TO_RUNPOD, TO_LAB, STATUS = [], [], {}
gw._rp_submit = lambda inp: (TO_RUNPOD.append(inp), "rp-%d" % len(TO_RUNPOD))[1]


class FakeHybrid:                   # the lab queue: takes whatever it is offered
    back, jobs = {}, {}

    def submit(self, payload):
        TO_LAB.append(payload)
        return "q-%d" % len(TO_LAB)

    def status(self, jid):
        return STATUS[jid]

    def vendor_of(self, jid):
        return ("own" if jid.startswith("q-") else "cloud"), None


gw.HYBRID = FakeHybrid()
gw.LAB_SHARE = 1.0                  # every job that may go to the lab is offered to it
gw.rp_status = lambda jid: STATUS[jid]
client = TestClient(gw.app)
fails = []


def check(name, cond):
    print(("ok   " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)


def new_photo():
    pid = "p%d" % len(gw.PHOTOS)
    gw.PHOTOS[pid] = {"key": "in/photo", "t": __import__("time").time(), "faces": [{"box": [0, 0, 1, 1]}], "width": 10, "height": 10,
                      "default_face": 0, "status": "done", "uid": None}
    return pid


def swap(model=None):
    data = {"photo_id": new_photo(), "face": 0, "variations": 1}
    if model is not None:
        data["model"] = model
    return client.post("/api/swap", data=data, files={"head": ("h.png", b"png", "image/png")})


def finish(jid, model_back):
    out = {"ok": True, "results": [{"url": "https://example.invalid/b/out.png", "seconds": 9, "size": [10, 10]}], "before_url": "u"}
    if model_back is not None:
        out["model"] = model_back
    STATUS[jid] = {"status": "COMPLETED", "output": out}
    return client.get(f"/api/job/{jid}").json()


# ---- what reaches the worker, and where
r = swap()
j = r.json()
check("no model -> the default (v1), sent to the worker", r.status_code == 200 and j["model_version"] == "v1" and (TO_LAB + TO_RUNPOD)[-1]["model"] == "v1")
check("billing field unchanged", j["model"] == gw.MODEL_ID)
check("v1 may go to the lab card", j["job"].startswith("q-"))
n_lab = len(TO_LAB)
r = swap("v2")
check("v2 -> sent as v2", r.status_code == 200 and r.json()["model_version"] == "v2" and TO_RUNPOD[-1]["model"] == "v2")
check("v2 never goes to the lab card (it runs an older image)", len(TO_LAB) == n_lab and r.json()["job"].startswith("rp-"))
r = swap("V2 ")
check("model is case- and space-insensitive", r.status_code == 200 and r.json()["model_version"] == "v2")
r = swap("v3")
check("unknown model -> 400, nothing sent", r.status_code == 400 and len(TO_RUNPOD) == 2)

# ---- what comes back
jid = swap("v2").json()["job"]
d = finish(jid, "v2")
check("v2 asked, v2 back -> delivered", d["status"] == "done" and d["model_version"] == "v2" and d["billable_images"] == 1)
jid = swap("v2").json()["job"]
d = finish(jid, None)
check("v2 asked, an old worker (no model in the answer) -> not delivered", d["status"] == "error" and not d["results"])
jid = swap("v2").json()["job"]
d = finish(jid, "v1")
check("v2 asked, v1 back -> not delivered", d["status"] == "error")
jid = swap("v1").json()["job"]
d = finish(jid, None)
check("v1 asked, an old worker (no model in the answer) -> delivered as before", d["status"] == "done")
jid = swap("v1").json()["job"]
d = finish(jid, "v2")
check("v1 asked, v2 back -> not delivered", d["status"] == "error")

# ---- the default switch
gw.DEFAULT_MODEL = "v2"
r = swap()
check("HS_DEFAULT_MODEL=v2 -> no model means v2, on RunPod", r.json()["model_version"] == "v2" and TO_RUNPOD[-1]["model"] == "v2")
gw.LAB_MODELS = {"v1", "v2"}
r = swap("v2")
check("HS_LAB_MODELS=v1,v2 (lab upgraded) -> v2 may go to the lab", r.json()["job"].startswith("q-"))

print("all passed" if not fails else f"{len(fails)} FAILED: {fails}")
raise SystemExit(1 if fails else 0)
