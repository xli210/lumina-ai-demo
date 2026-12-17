"""The scheduler through the gateway's API: python test_sched_api.py  (needs fastapi, httpx, boto3, requests, python-multipart)

No network: RunPod is a fake with one worker slot; jobs end when the test says so.
"""
import base64
import hashlib
import hmac
import json
import os
import time

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid",
    R2_ACCESS_KEY_ID="k", R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="1",
    HS_WATERMARK_MODE="credits", HS_SCHED_RUNPOD_SLOTS="1", HS_SWAPS_PER_HOUR="1",
)
import app as gw  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

gw.link = lambda key, *a, **k: "https://example.invalid/b/" + key
gw.uploaded_key = lambda key, kind, uid: key
client = TestClient(gw.app)
fails = []
SENT, DONE = [], set()


def fake_submit(inp):
    jid = "rp-%d" % len(SENT)
    SENT.append((jid, inp))
    return jid


def fake_status(jid):
    if jid not in DONE:
        return {"status": "IN_PROGRESS", "output": {}}
    return {"status": "COMPLETED", "output": {"ok": True, "model": "v2", "watermarked": True,
                                              "results": [{"url": f"https://example.invalid/b/headswap/output/{jid}/v1.png"}]}}


class FakeS3:
    def copy_object(self, **kw):
        pass

    def put_object(self, **kw):
        pass


gw._rp_submit, gw._rp_status, gw.s3 = fake_submit, fake_status, FakeS3()
gw.UPLOADS["hk"] = {"uid": "x", "kind": "head", "t": time.time(), "size": 3}


def check(name, cond, info=None):
    print(("ok   " if cond else "FAIL ") + name + ("" if cond or info is None else "  %r" % (info,)))
    if not cond:
        fails.append(name)


def ticket(uid, hold, paid, tier=None, kind=None):
    d = {"uid": uid, "hold": hold, "n": 1, "paid": paid, "exp": int(time.time()) + 600}
    if tier:
        d["tier"] = tier
    if kind:
        d["kind"] = kind
    p = base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip("=")
    return "t1.%s.%s" % (p, hmac.new(b"secret", f"t1.{p}".encode(), hashlib.sha256).hexdigest())


def swap(uid, hold, paid, tier=None, kind=None):
    pid = "p%d" % len(gw.PHOTOS)
    gw.PHOTOS[pid] = {"key": "in/photo", "t": time.time(), "faces": [{"box": [0, 0, 1, 1]}], "status": "done", "uid": uid}
    r = client.post("/api/swap", data={"photo_id": pid, "face": 0, "head_key": "hk", "model": "v2"},
                    headers={"X-HS-Ticket": ticket(uid, hold, paid, tier, kind)})
    return r


check("scheduler is on by default", gw.SCHED is not None and gw.SCHED.runpod_slots == 1)
r1 = swap("batchuser", "h1", True, "paid", "batch")
r2 = swap("batchuser", "h2", True, "paid", "batch")
r3 = swap("freeuser", "h3", False)
r4 = swap("prouser", "h4", True, "pro")
check("every swap is taken: 4 x 200, though HS_SWAPS_PER_HOUR=1", [r.status_code for r in (r1, r2, r3, r4)] == [200] * 4)
j1, j2, j3, j4 = (r.json()["job"] for r in (r1, r2, r3, r4))
check("ids are the scheduler's", all(j.startswith("s-") for j in (j1, j2, j3, j4)))
check("one slot: only the first went to RunPod", len(SENT) == 1)
q = {j: client.get(f"/api/job/{j}").json() for j in (j2, j3, j4)}
check("waiting ones read 'queued' with place, wait and tier",
      all(v["status"] == "queued" and "position" in v and "wait_s" in v for v in q.values()))
check("Pro is first in line, then the free user, then the batch user's 2nd item",
      (q[j4]["position"], q[j3]["position"], q[j2]["position"]) == (1, 2, 3) and q[j4]["tier"] == "pro", {k[-4:]: (v.get("position"), v.get("tier")) for k, v in q.items()})
DONE.add(SENT[0][0])
check("the first ends -> done", client.get(f"/api/job/{j1}").json()["status"] == "done")
check("... and the Pro swap was sent next", len(SENT) == 2 and SENT[1][1]["user"] == "prouser")
check("the sent payload carries nothing of the scheduler's", not any(k.startswith("_") for k in SENT[1][1]))
DONE.add(SENT[1][0])
client.get(f"/api/job/{j4}")
check("then the free user (before the batch user's 2nd item)", len(SENT) == 3 and SENT[2][1]["user"] == "freeuser")
h = client.get("/api/health").json()["scheduler"]
check("health shows the line", h["waiting"] == 1 and h["running"] == 1 and h["waiting_by_tier"]["paid"] == 1, h)
gw.SCHED.items.clear()
check("a scheduler id this gateway forgot (a restart) -> error LOST", client.get(f"/api/job/{j2}").json()["status"] == "error")
print("all passed" if not fails else f"{len(fails)} FAILED")
