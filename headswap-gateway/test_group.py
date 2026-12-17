"""Checks for group swaps (several people, one new head each): python test_group.py
(needs fastapi, httpx, boto3, requests, python-multipart)
No network: RunPod and R2 are replaced by a fake worker that answers at once (or when told to).
"""
import base64
import hashlib
import hmac
import json
import os
import threading
import time

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid",
    R2_ACCESS_KEY_ID="k", R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="1",
    HS_WATERMARK_MODE="credits", HS_SWAPS_PER_HOUR="1000", HS_UPLOADS_PER_HOUR="1000", HS_PHOTOS_PER_HOUR="1000",
)
import app as gw  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

gw.link = lambda key, *a, **k: "https://example.invalid/b/" + key
gw.uploaded_key = lambda key, kind, uid: key
client = TestClient(gw.app)
fails = []

# ---- the fake worker
SENT = []                 # (job id, input) in the order they were sent
DONE = {}                 # job id -> /status answer
HOLD = threading.Event()  # cleared: swaps wait (to look at a group while it runs)
HOLD.set()
FAULT = {}                # what the worker gets wrong: {"fail_take_step": (seed, step) | "mismatch" | "no_mark" | "lose"}
BOXES = [[0, 0, 10, 10], [40, 0, 50, 10], [20, 0, 30, 10]]   # face 0 left, face 2 middle, face 1 right
LOCK = threading.Lock()


def fake_submit(inp):
    with LOCK:
        jid = "rp-%d" % len(SENT)
        SENT.append((jid, inp))
    return jid


def fake_status(jid):
    inp = dict(SENT)[jid]
    if inp["action"] == "detect":
        faces = [{"box": b} for b in reversed(BOXES)]          # a new order on every look: the face must be found by its box
        if FAULT.get("lose"):
            faces = [{"box": [100, 100, 110, 110]}]
        return {"status": "COMPLETED", "output": {"ok": True, "faces": faces, "width": 60, "height": 20}}
    HOLD.wait(10)
    f = FAULT.get("fail")
    if f and f(inp):
        return {"status": "FAILED", "error": json.dumps({"error_code": "boom", "error_message": "boom"})}
    out = {"ok": True, "model": inp.get("model"), "watermarked": bool(inp.get("watermark")),
           "before_url": f"https://example.invalid/b/headswap/output/{jid}/before.png",
           "results": [{"url": f"https://example.invalid/b/headswap/output/{jid}/v1.png", "size": [60, 20], "seconds": 5}]}
    if FAULT.get("mismatch"):
        out["model"] = "v1"
    if FAULT.get("no_mark"):
        out["watermarked"] = False
    return {"status": "COMPLETED", "output": out}


gw._rp_submit = fake_submit
COPIES = []


RECORDS = []


class FakeS3:
    def copy_object(self, Bucket, Key, CopySource):
        COPIES.append((CopySource["Key"], Key))

    def put_object(self, Bucket, Key, **kw):          # the error records the gateway keeps
        RECORDS.append(Key)

    def get_object(self, Bucket, Key):
        if not Key.startswith("headswap/output/rp-"):
            raise RuntimeError("NoSuchKey")
        return {"ContentLength": 7, "ContentType": "image/png", "Body": __import__("io").BytesIO(("png:" + Key).encode())}


gw.s3 = FakeS3()
gw.session.get = lambda *a, **k: (_ for _ in ()).throw(RuntimeError("no network in tests"))
gw._rp_status = fake_status            # RunPod itself; rp_status (and the scheduler in front of it) stays real


def check(name, cond):
    print(("ok   " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)


def b64(d):
    return base64.urlsafe_b64encode(json.dumps(d, separators=(",", ":")).encode()).decode().rstrip("=")


_holds = [0]


def ticket(n, paid=False, hold=None):
    _holds[0] += 1
    p = b64({"uid": "u1", "hold": hold or "h%d" % _holds[0], "n": n, "paid": paid, "exp": int(time.time()) + 600})
    return "t1.%s.%s" % (p, hmac.new(b"secret", f"t1.{p}".encode(), hashlib.sha256).hexdigest())


def new_photo():
    pid = "p%d" % len(gw.PHOTOS)
    gw.PHOTOS[pid] = {"key": "in/photo", "t": time.time(), "faces": [{"box": b} for b in BOXES], "width": 60, "height": 20,
                      "default_face": 0, "status": "done", "uid": "u1"}
    return pid


def group(faces=(0, 1, 2), n=1, tk=None, model="v2", casts=None, pid=None):
    data = {"photo_id": pid or new_photo(), "variations": n, "model": model,
            "casts": casts if casts is not None else json.dumps([{"face": f, "head_key": "head%d" % f} for f in faces])}
    return client.post("/api/group-swap", data=data, headers={"X-HS-Ticket": tk or ticket(len(faces) * n)})


def wait(jid, s=10):
    t = time.time()
    while time.time() - t < s:
        j = client.get(f"/api/job/{jid}").json()
        if j["status"] in ("done", "error"):
            return j
        time.sleep(0.05)
    return j


def sent_for(jid_from, jid_to=None):
    return [inp for _, inp in SENT[jid_from:jid_to]]


# ---- a free account: 3 people x 2 takes
start = len(SENT)
r = group((1, 0, 2), n=2)
j0 = r.json()
check("3 people x 2 takes -> 200, 6 images", r.status_code == 200 and j0["images"] == 6 and j0["job"].startswith("g-") and j0["watermark"] is True)
j = wait(j0["job"])
check("finished: done, 2 results, billable 6, watermarked", j["status"] == "done" and len(j["results"]) == 2 and j["billable_images"] == 6
      and j["watermarked"] is True)
swaps = [i for i in sent_for(start) if i["action"] == "swap"]
dets = [i for i in sent_for(start) if i["action"] == "detect"]
check("each take: 3 swaps, 2 detections in between", len(swaps) == 6 and len(dets) == 4)
check("one image per swap, the model asked for", all(i["variations"] == 1 and i["model"] == "v2" for i in swaps))
seeds0 = sorted({i["seed"] for i in swaps})
check("the takes have different seeds", len(seeds0) == 6)
marks = [i["watermark"] for i in swaps]
check("only the last step of each take is marked", marks.count(True) == 2 and
      all(i["watermark"] == (i["photo"] != "https://example.invalid/b/in/photo" and i["head"].endswith("head1")) for i in swaps))
firsts = [i for i in swaps if i["photo"].endswith("in/photo")]
check("step 1 of each take works on the uploaded photo, left person first", len(firsts) == 2 and all(i["face"] == 0 for i in firsts))
later = [i for i in swaps if not i["photo"].endswith("in/photo")]
check("later steps work on the result before (a fresh link to it)", all("/b/headswap/output/rp-" in i["photo"] for i in later))
# detect lists faces in reverse order: the middle person (orig 2) is index 0, the right one (orig 1) index 1
mid = [i for i in later if i["head"].endswith("head2")]
right = [i for i in later if i["head"].endswith("head1")]
check("people found again by their box, not by their number", all(i["face"] == 0 for i in mid) and all(i["face"] == 1 for i in right))
check("left to right: left, middle, right", [i["head"][-5:] for i in swaps if i["seed"] in (min(seeds0), min(seeds0) + 1, min(seeds0) + 2)]
      == ["head0", "head2", "head1"])
check("before is the uploaded photo", j["before"].endswith("in/photo") and j["model_version"] == "v2" and j["model"] == gw.MODEL_ID)
gid = j0["job"]
mine = sorted(dst for _, dst in COPIES if f"/{gid}/" in dst)
last_steps = {i["seed"]: i for i in swaps}
check("each take filed for My images: v1.png, v2.png and one before.png", mine == [f"headswap/output/{gid}/before.png",
      f"headswap/output/{gid}/v1.png", f"headswap/output/{gid}/v2.png"])
src_before = [src for src, dst in COPIES if dst.endswith(f"{gid}/before.png")][0]
first_jobs = [jid for jid, inp in SENT if inp.get("action") == "swap" and inp["photo"].endswith("in/photo") and inp["seed"] in seeds0]
check("before.png is the first step's before, v<k>.png the last step's result",
      any(src_before == f"headswap/output/{x}/before.png" for x in first_jobs)
      and all(src.startswith("headswap/output/rp-") and src.endswith("/v1.png") for src, dst in COPIES if f"/{gid}/v" in dst))
r = client.get(f"/api/result/{gid}/1")
check("a finished take can be read back from the gateway (CORS), the last step's picture", r.status_code == 200
      and r.content.decode().startswith("png:headswap/output/rp-") and r.headers["content-type"] == "image/png")
check("result index past the end -> 404", client.get(f"/api/result/{gid}/2").status_code == 404)
check("unknown job -> 404", client.get("/api/result/g-" + "1" * 24 + "/0").status_code == 404
      and client.get("/api/result/nojob/0").status_code == 404)
check("progress as a one-person job: steps = people, finished = last step", j["steps"] == 3 and j["variation"] == 2 and j["step"] == 0)

# ---- a paid account: no mark anywhere
start = len(SENT)
j = wait(group((0, 2), n=1, tk=ticket(2, paid=True)).json()["job"])
check("paid: no step marked, delivered, billable 2", j["status"] == "done" and j["billable_images"] == 2 and j["watermarked"] is False
      and not any(i["watermark"] for i in sent_for(start) if i["action"] == "swap"))

# ---- while it runs
HOLD.clear()
jid = group((0, 1), n=2).json()["job"]
time.sleep(0.3)
j = client.get(f"/api/job/{jid}").json()
check("running: not final, no billable_images yet", j["status"] in ("running", "queued") and "billable_images" not in j and j["results"] == [])
HOLD.set()
check("then done", wait(jid)["status"] == "done")

# ---- the ticket
r = group((0, 1, 2), n=2, tk=ticket(4))
check("3 x 2 on a ticket for 4 -> 402", r.status_code == 402)
r = client.post("/api/group-swap", data={"photo_id": new_photo(), "variations": 1, "casts": json.dumps([{"face": 0, "head_key": "h"}])})
check("no ticket -> 402", r.status_code == 402)
tk = ticket(2, hold="same")
pid = new_photo()
r1 = group((0, 1), tk=tk, pid=pid)
r2 = group((0, 1), tk=tk, pid=pid)
check("the same request twice -> the same job", r1.status_code == 200 and r2.json()["job"] == r1.json()["job"])
check("the ticket on another photo -> 409", group((0, 1), tk=tk).status_code == 409)

# ---- what is refused
check("no people -> 400", group(casts="[]", tk=ticket(1)).status_code == 400)
check("the same person twice -> 400", group(casts=json.dumps([{"face": 0, "head_key": "a"}, {"face": 0, "head_key": "b"}]), tk=ticket(2)).status_code == 400)
check("a person not in the photo -> 400", group(casts=json.dumps([{"face": 7, "head_key": "a"}]), tk=ticket(1)).status_code == 400)
check("not JSON -> 400", group(casts="nope", tk=ticket(1)).status_code == 400)
check("unknown model -> 400", group((0,), model="v3", tk=ticket(1)).status_code == 400)
many = json.dumps([{"face": i, "head_key": "h"} for i in range(gw.GROUP_MAX_PEOPLE + 1)])
gw.PHOTOS["big"] = {**gw.PHOTOS[new_photo()], "faces": [{"box": [i * 10, 0, i * 10 + 5, 5]} for i in range(gw.GROUP_MAX_PEOPLE + 1)]}
check(f"more than {gw.GROUP_MAX_PEOPLE} people -> 400", group(casts=many, pid="big", tk=ticket(gw.GROUP_MAX_PEOPLE + 1)).status_code == 400)
check("unknown group -> 404", client.get("/api/job/g-" + "0" * 24).status_code == 404)

# ---- what goes wrong on the GPU
FAULT["fail"] = lambda inp: inp["head"].endswith("head2") and inp["seed"] % 2 == 0     # the middle person fails in some takes
jid = group((0, 1, 2), n=4).json()["job"]
j = wait(jid)
FAULT.clear()
ok_takes = sum(1 for p in j["progress"] if p["status"] == "done")
check("a take that fails at any step delivers nothing; the others do", j["status"] == "done" and 0 < ok_takes < 4 and len(j["results"]) == ok_takes
      and j["billable_images"] == 3 * ok_takes)
FAULT["fail"] = lambda inp: True
j = wait(group((0, 1), n=2).json()["job"])
FAULT.clear()
check("every take fails -> error, billable 0", j["status"] == "error" and j["billable_images"] == 0 and j["results"] == [] and j["error"])
FAULT["mismatch"] = True
j = wait(group((0, 1), n=1).json()["job"])
FAULT.clear()
check("the worker ran another model -> not delivered", j["status"] == "error" and j["billable_images"] == 0)
FAULT["no_mark"] = True
j = wait(group((0, 1), n=1).json()["job"])
check("free account, no mark on the last step -> not delivered", j["status"] == "error" and j["billable_images"] == 0)
j = wait(group((0, 1), n=1, tk=ticket(2, paid=True)).json()["job"])
FAULT.clear()
check("paid account, no mark -> delivered", j["status"] == "done")
FAULT["lose"] = True
j = wait(group((0, 1), n=1).json()["job"])
FAULT.clear()
check("a person not found again -> not delivered", j["status"] == "error" and "found" in j["progress"][0]["error"])
time.sleep(0.3)
check("failed takes leave an error record", any("/errors/" in k for k in RECORDS))
j = wait(group((2,), n=1).json()["job"])
check("one person -> one swap, no detection", j["status"] == "done" and j["billable_images"] == 1)

# ---- one-person swaps keep their rules
gw.UPLOADS["hk"] = {"uid": "u1", "kind": "head", "t": time.time(), "size": 3}
r = client.post("/api/swap", data={"photo_id": new_photo(), "face": 0, "variations": 2, "head_key": "hk"}, headers={"X-HS-Ticket": ticket(2)})
check("one-person swap still works", r.status_code == 200 and not r.json()["job"].startswith("g-"))
one = r.json()["job"]
check("a one-person result cannot be read back before the job is read as done", client.get(f"/api/result/{one}/0").status_code == 404)
jd = client.get(f"/api/job/{one}").json()
r = client.get(f"/api/result/{one}/0")
worker_id = gw.SCHED.real(one) if gw.SCHED is not None and one.startswith(gw.scheduler.MARK) else one
check("then it can, with CORS for the site", jd["status"] == "done" and r.status_code == 200 and r.content.decode() == f"png:headswap/output/{worker_id}/v1.png"
      and client.get(f"/api/result/{one}/0", headers={"Origin": "https://nanopocket.ai"}).headers.get("access-control-allow-origin") in ("*", "https://nanopocket.ai"))
time.sleep(0.3)
mine = sorted(dst for _, dst in COPIES if f"/{one}/" in dst)
check("a scheduled swap is filed for My images under the page's job id (each result, and before)",   # (the fake worker makes one result)
      worker_id == one or mine == [f"headswap/output/{one}/before.png", f"headswap/output/{one}/v1.png"])
r = client.post("/api/swap", data={"photo_id": new_photo(), "face": 0, "variations": 1, "head_key": "hk"},
                headers={"X-HS-Ticket": ticket(gw.MAX_TICKET_IMAGES + 1)})
check("a ticket for more than people x takes allows -> 402", r.status_code == 402)

# ---- the switch
gw.GROUP_ENABLED = False
check("HS_GROUP_ENABLED=0 -> 503", group((0,), tk=ticket(1)).status_code == 503)
gw.GROUP_ENABLED = True
h = client.get("/api/health").json()["group"]
check("health reports the group settings", h["enabled"] is True and h["max_people"] == gw.GROUP_MAX_PEOPLE and h["running"] == 0)

print("\n%d failed" % len(fails) if fails else "\nall passed")
raise SystemExit(1 if fails else 0)
