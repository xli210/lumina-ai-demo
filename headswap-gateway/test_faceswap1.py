"""Checks for FaceSwap Pro inside this service (/fs1/ -> faceswap1/app.py): python test_faceswap1.py
(needs fastapi, httpx, boto3, requests, python-multipart, pillow, pyvips)

No network: dummy settings, the bucket is a dict and the model is a function here.
"""
import base64
import datetime
import hashlib
import hmac
import io
import json
import os
import time

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid", R2_ACCESS_KEY_ID="k",
    R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="1", SF_LAB_CHECK="0", FS_CLEAN_UP="0",
)
import numpy as np  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from PIL import Image  # noqa: E402

import app as gw  # noqa: E402
from faceswap1 import app as fs  # noqa: E402

client, failed = TestClient(gw.app), []


def check(name, ok):
    print(("ok  " if ok else "FAIL"), name)
    if not ok:
        failed.append(name)


# ---- a bucket in memory
class Bucket:
    class exceptions:
        class NoSuchKey(Exception):
            pass

    def __init__(self):
        self.d = {}

    def put_object(self, Bucket, Key, Body, ContentType=None):
        self.d[Key] = (Body, ContentType, time.time())

    def get_object(self, Bucket, Key, Range=None):
        if Key not in self.d:
            raise self.exceptions.NoSuchKey()
        b, t, _ = self.d[Key]

        class R(io.BytesIO):
            def iter_chunks(self, n):
                return iter(lambda: self.read(n), b"")
        return {"Body": R(b), "ContentType": t, "ContentLength": len(b)}

    def head_object(self, Bucket, Key):
        if Key not in self.d:
            raise self.exceptions.NoSuchKey()
        return {"ContentLength": len(self.d[Key][0]), "LastModified": datetime.datetime.fromtimestamp(self.d[Key][2], datetime.timezone.utc)}

    def delete_object(self, Bucket, Key):
        self.d.pop(Key, None)

    def copy_object(self, Bucket, Key, CopySource):
        self.d[Key] = self.d[CopySource["Key"]]

    def download_file(self, b, k, path):
        open(path, "wb").write(self.d[k][0])

    def upload_file(self, path, b, k, ExtraArgs):
        self.d[k] = (open(path, "rb").read(), ExtraArgs["ContentType"], time.time())

    def list_objects_v2(self, Bucket, Prefix, MaxKeys=1000):
        return {"Contents": [{"Key": k, "LastModified": datetime.datetime.fromtimestamp(self.d[k][2], datetime.timezone.utc)} for k in sorted(self.d) if k.startswith(Prefix)][:MaxKeys]}

    def get_paginator(self, _):
        me = self

        class P:
            def paginate(self, Bucket, Prefix):
                yield {"Contents": [{"Key": k, "LastModified": datetime.datetime.fromtimestamp(v[2], datetime.timezone.utc)} for k, v in me.d.items() if k.startswith(Prefix)]}
        return P()

    def delete_objects(self, Bucket, Delete):
        for o in Delete["Objects"]:
            del self.d[o["Key"]]

    def generate_presigned_url(self, op, Params, ExpiresIn):
        return f"https://r2.invalid/{Params['Bucket']}/{Params['Key']}?sig=1"


B = fs.s3 = Bucket()
W, H = 900, 600
BOX = [[100, 150, 220, 310], [380, 160, 500, 320], [660, 150, 780, 310]]
STUBBORN, CALLS, DELAY = set(), [], [0]


def png(a, fmt="PNG", **k):
    b = io.BytesIO()
    Image.fromarray(a).save(b, fmt, **k)
    return b.getvalue()


def fake_model(inp, uid, note=None, stop=None, paid=None):
    """swapping person i adds 20 + 40 i to their face; after a swap the faces are listed the other way round"""
    CALLS.append(inp)
    time.sleep(DELAY[0])
    key = fs.unquote(fs.urlsplit(inp["photo"]).path)[3:]
    a = np.array(Image.open(io.BytesIO(B.d[key][0])).convert("RGB"))
    order = [2, 1, 0] if key.startswith("faceswap/output") else [0, 1, 2]
    if inp["action"] == "detect":
        return {"ok": True, "width": W, "height": H, "faces": [{"box": BOX[i]} for i in order]} if a.max() > 0 else {"ok": True, "width": W, "height": H, "faces": []}
    who = order[inp["face"]]
    if "noface" in inp["refs"][0]:
        return {"ok": False, "error_code": "no_face", "error_message": "No face was found in reference photo 1.", "field": "refs[0]"}
    if who in STUBBORN:
        return {"ok": False, "error_code": "face_not_swapped", "error_message": "same"}
    x0, y0, x1, y1 = BOX[who]
    a[y0:y1, x0:x1] += np.uint8(20 + 40 * who)
    k = f"faceswap/output/rp{len(CALLS)}/v1.png"
    B.d[k] = (png(a), "image/png", time.time())
    return {"ok": True, "results": [{"url": f"https://r2.invalid/b/{k}?sig=2"}]}


real_model, fs.model = fs.model, fake_model
rng = np.random.default_rng(1)
photo = (rng.integers(0, 12, (H, W, 3)) + 90).astype("uint8")


def sign(prefix, data, secret=b"secret"):
    p = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    return f"{prefix}.{p}.{hmac.new(secret, f'{prefix}.{p}'.encode(), hashlib.sha256).hexdigest()}"


def who(uid):
    return {"X-HS-Entitlement": sign("v1", {"uid": uid, "paid": True, "exp": time.time() + 600})}


hold = [0]


def ticket(uid, n, paid, kind="one", **k):
    hold[0] += 1
    return sign("f1", {"uid": uid, "hold": f"h{hold[0]}", "n": n, "paid": paid, "kind": kind, "exp": time.time() + 600, **k})


def up(uid, kind, data, typ="image/jpeg"):
    r = client.post("/fs1/api/upload-url", json={"kind": kind, "content_type": typ, "size": len(data)}, headers=who(uid)).json()
    B.d[r["key"]] = (data, typ, time.time())
    return r["key"]


def wait(url, uid):
    for _ in range(200):
        r = client.get(url, headers=who(uid)).json()
        if r["status"] in ("done", "error"):
            return r
        time.sleep(.05)
    raise SystemExit("timed out: " + url)


def add(uid, data, typ="image/jpeg"):
    pid = client.post("/fs1/api/photo", json={"key": up(uid, "photo", data, typ)}, headers=who(uid)).json()["id"]
    return pid, wait(f"/fs1/api/photo/{pid}", uid)


def go(uid, pid, people, n, paid, kind="one", tick=None):
    r = client.post("/fs1/api/swap", json={"photo": pid, "people": people, "n": n, "kind": kind}, headers={**who(uid), "X-FS-Ticket": tick or ticket(uid, len(people) * n, paid, kind)})
    return r.status_code, r.json()


def pic(url):
    path = url.split("testserver", 1)[1]
    r = client.get(path, headers={"Origin": "https://nanopocket.ai"})
    return np.array(Image.open(io.BytesIO(r.content)).convert("RGB")).astype(int), r


check("FaceSwap Pro loaded", gw._faceswap1_app is not None)
check("/fs1/api/health is its own", client.get("/fs1/api/health").json().get("configured") is True)
check("/api/health is still HeadSwap Pro's", "endpoint" in client.get("/api/health").json())
check("/se2/api/health is still SpotEdit's", "jobs" in client.get("/se2/api/health").json())

# ---- who may do what
P, F = png(photo, "JPEG", quality=95), png(photo[:200, :200], "JPEG")
check("no token -> 401", client.post("/fs1/api/upload-url", json={"kind": "photo", "content_type": "image/jpeg", "size": 9}).status_code == 401)
bad = {"X-HS-Entitlement": sign("v1", {"uid": "a", "exp": time.time() + 600}, b"other")}
check("a token signed by someone else -> 401", client.get("/fs1/api/recent", headers=bad).status_code == 401)
check("a file that is too large -> 413", client.post("/fs1/api/upload-url", json={"kind": "photo", "content_type": "image/jpeg", "size": 26 << 20}, headers=who("a")).status_code == 413)
check("another type of file -> 400", client.post("/fs1/api/upload-url", json={"kind": "photo", "content_type": "image/gif", "size": 9}, headers=who("a")).status_code == 400)
k = up("a", "photo", P)
check("another account's upload -> 400", client.post("/fs1/api/photo", json={"key": k}, headers=who("b")).status_code == 400)
check("any other object of the bucket -> 400", client.post("/fs1/api/photo", json={"key": "headswap/input/x"}, headers=who("a")).status_code == 400)
pa, info = add("a", P)
check("three faces, in % of the photo", info["status"] == "done" and len(info["faces"]) == 3 and info["w"] == W and abs(info["faces"][0][0] - 160 / 9) < .01)
check("another account cannot read the photo", client.get(f"/fs1/api/photo/{pa}", headers=who("b")).status_code == 404)
_, none = add("a", png(np.zeros((H, W, 3), "uint8")))
check("no face -> said so", none["status"] == "error" and "No face" in none["error"])

f1, f2, f3 = (up("a", "face", F) for _ in range(3))
one = [{"face": 0, "refs": [f1]}]
check("no ticket -> 402", client.post("/fs1/api/swap", json={"photo": pa, "people": one, "n": 1}, headers=who("a")).status_code == 402)
check("another account's ticket -> 402", go("a", pa, one, 1, True, tick=ticket("b", 1, True))[0] == 402)
check("a HeadSwap ticket -> 402", go("a", pa, one, 1, True, tick=sign("t1", {"uid": "a", "hold": "z", "n": 4, "paid": True, "exp": time.time() + 9}))[0] == 402)
check("an expired ticket -> 402", go("a", pa, one, 1, True, tick=ticket("a", 1, True, exp=time.time() - 5))[0] == 402)
check("more faces than paid for -> 402", go("a", pa, one, 2, True, tick=ticket("a", 1, True))[0] == 402)
check("the same person twice -> 400", go("a", pa, one * 2, 1, True)[0] == 400)
check("a person who is not there -> 400", go("a", pa, [{"face": 3, "refs": [f1]}], 1, True)[0] == 400)
check("five results -> 400", go("a", pa, one, 5, True)[0] == 400)
check("the photo cannot be used as a new face", go("a", pa, [{"face": 0, "refs": [k]}], 1, True)[0] == 400)
check("batch without a purchase -> 403", go("a", pa, one, 1, False, "batch")[1].get("reason") == "batch_paid_only")
check("batch with a ticket for one photo -> 403", go("a", pa, one, 1, True, "batch", ticket("a", 1, True))[0] == 403)

# ---- a paid account: two people, two results
CALLS.clear()
tk = ticket("a", 4, True)
two = [{"face": 0, "refs": [f1]}, {"face": 2, "refs": [f2, f3]}]
_, r = go("a", pa, two, 2, True, tick=tk)
check("the same ticket again -> the same job, not a second one", go("a", pa, two, 2, True, tick=tk)[1].get("job") == r["job"])
j = wait(f"/fs1/api/job/{r['job']}", "a")
check("two results, both people, 4 to charge", len(j["results"]) == 2 and j["swapped"] == [[0, 2], [0, 2]] and j["billable_images"] == 4 and not j["watermarked"])
a, resp = pic(j["results"][0]["px"])
o, _ = pic(j["px"])
want = np.array(Image.open(io.BytesIO(P)).convert("RGB")).astype(int)
for i, add_ in ((0, 20), (2, 100)):
    x0, y0, x1, y1 = BOX[i]
    want[y0:y1, x0:x1] += add_
check("the right people changed (their numbers had moved), everything else is exact", np.array_equal(a, want))
check("pictures can be read by the page (CORS)", resp.headers.get("access-control-allow-origin") in ("*", "https://nanopocket.ai"))
check("the 2 photos of one person went together", [len(c["refs"]) for c in CALLS if c["action"] == "swap"] == [1, 2, 1, 2])
s = client.get(f"/fs1/api/job/{r['job']}").json()
check("without a token: the numbers only", set(s) == {"id", "status", "billable_images", "watermarked"} and s["billable_images"] == 4)
check("another account: the numbers only", "results" not in client.get(f"/fs1/api/job/{r['job']}", headers=who("b")).json())
check("a changed file link -> 404", client.get(j["px"].split("testserver")[1][:-3] + "xyz").status_code == 404)

# ---- one person does not come through
STUBBORN.add(2)
_, r = go("a", pa, two, 1, True)
j = wait(f"/fs1/api/job/{r['job']}", "a")
check("a face that did not change is left out and not charged", j["status"] == "done" and j["swapped"] == [[0]] and j["misses"] == [[1, 2]] and j["billable_images"] == 1)
_, r = go("a", pa, [{"face": 2, "refs": [f1]}], 2, True)
j = wait(f"/fs1/api/job/{r['job']}", "a")
check("nothing changed -> nothing to charge", j["status"] == "error" and j["refused"] is True and j["billable_images"] == 0 and len(j["misses"]) == 2)
CALLS.clear()
_, r = go("a", pa, [{"face": 2, "refs": [f1]}], 1, True, "batch")
wait(f"/fs1/api/job/{r['job']}", "a")
seeds = [c["seed"] for c in CALLS if c["action"] == "swap"]
check("batch tries once more, with another seed", len(seeds) == 2 and seeds[0] != seeds[1])
STUBBORN.clear()
nf = f"{fs.PREFIX}/in/" + "0" * 32
real, fs.upload_key = fs.upload_key, lambda k, kind, uid: k
B.d["noface"] = (F, "image/jpeg", time.time())
_, r = go("a", pa, [{"face": 1, "refs": ["noface"]}], 1, True)
fs.upload_key = real
j = wait(f"/fs1/api/job/{r['job']}", "a")
check("a new face without a face: says who and why, no charge", j["error"].startswith("Person 2: No face") and j["ref"] is True and j["billable_images"] == 0)

# ---- new-face photos are looked at before any swap (2026-12-22: a group photo, person 2's photo had no face, three tries)
blank = up("a", "face", png(np.zeros((64, 64, 3), "uint8")))
before = len(CALLS)
_, r = go("a", pa, [{"face": 0, "refs": [f1]}, {"face": 1, "refs": [blank]}], 1, True)
j = wait(f"/fs1/api/job/{r['job']}", "a")
swaps = [c for c in CALLS[before:] if c["action"] == "swap"]
check("group photo, one person's photo has no face: refused before any swap, says who", not swaps and j["status"] == "error" and j["error"].startswith("Person 2: No face")
      and j["ref"] is True and j["billable_images"] == 0)
before = len(CALLS)
_, r = go("a", pa, [{"face": 0, "refs": [blank, f1]}], 1, True)
j = wait(f"/fs1/api/job/{r['job']}", "a")
swaps = [c for c in CALLS[before:] if c["action"] == "swap"]
check("a person with two photos, one without a face: that one is left out, the swap is made", j["status"] == "done" and j["billable_images"] == 1
      and [len(c["refs"]) for c in swaps] == [1])
before = len(CALLS)
_, r = go("a", pa, [{"face": 0, "refs": [blank, blank]}], 1, True)
j = wait(f"/fs1/api/job/{r['job']}", "a")
check("none of a person's photos has a face: said so, no swap", not [c for c in CALLS[before:] if c["action"] == "swap"] and "any of the 2" in j["error"])
before = len(CALLS)
_, r = go("a", pa, one, 1, True)
wait(f"/fs1/api/job/{r['job']}", "a")
check("one person, one photo: no extra look", [c["action"] for c in CALLS[before:]] == ["swap"])
flaky = [{"ok": False, "error_code": "image_download_failed", "error_message": "could not download input.photo from x: <urlopen error [Errno -3] Temporary failure in name resolution>"}, {"ok": True, "faces": []}]
seen = []
fs._model, real_m = (lambda inp, uid, note, lab=True, paid=None: (seen.append(lab), flaky[len(seen) - 1])[1]), fs._model
fs.model = real_model
got = fs.model({"action": "detect", "photo": "x"}, "a")
fs.model, fs._model = fake_model, real_m
check("a download that failed on the network is tried once more, at RunPod", got.get("ok") is True and seen == [True, False])

# ---- a free account
pf, _ = add("f", P)
g = up("f", "face", F)
_, r = go("f", pf, [{"face": 1, "refs": [g]}], 1, False)
j = wait(f"/fs1/api/job/{r['job']}", "f")
J = fs.JOBS[r["job"]]
a, _ = pic(j["results"][0]["px"])
o, _ = pic(j["px"])
clean = np.array(Image.open(io.BytesIO(B.d[J["files"][0]["clean"]][0])).convert("RGB")).astype(int)
orig = np.array(Image.open(io.BytesIO(P)).convert("RGB")).astype(int)
check("free: marked, one to charge", j["watermarked"] is True and j["billable_images"] == 1 and (np.abs(a - clean).max(2) > 12).mean() > .01)
m1, m2 = np.abs(a - clean).max(2) > 15, np.abs(o - orig).max(2) > 15
x0, y0, x1, y1 = BOX[1]
m1[y0 - 9:y1 + 9, x0 - 9:x1 + 9] = m2[y0 - 9:y1 + 9, x0 - 9:x1 + 9] = False
check("the original carries the same mark at the same place", (m1 & m2).sum() > .8 * max(m1.sum(), m2.sum()))
text = json.dumps(j)
check("free: the clean file is never told", J["files"][0]["clean"] not in text and "faceswap/output" not in text)
real, fs.store = fs.store, lambda *a: (_ for _ in ()).throw(OSError("disk"))
_, r2 = go("f", pf, [{"face": 1, "refs": [g]}], 1, False)
j2 = wait(f"/fs1/api/job/{r2['job']}", "f")
fs.store = real
check("the marking fails -> no result, no charge", j2["status"] == "error" and not j2["results"] and j2["billable_images"] == 0)

# ---- a result as the next photo, with refined edges
mask = np.zeros((160, 60), "uint8")
mask[:, :30], mask[:, 30:] = 255, 128
md = {"x": BOX[1][0], "y": BOX[1][1], "png": "data:image/png;base64," + base64.b64encode(png(mask)).decode()}
check("another account's result cannot be used", client.post("/fs1/api/reuse", json={"job": r["job"], "take": 0}, headers=who("a")).status_code == 404)
p2 = client.post("/fs1/api/reuse", json={"job": r["job"], "take": 0, "mask": md}, headers=who("f")).json()["id"]
i2 = wait(f"/fs1/api/photo/{p2}", "f")
q = fs.PHOTOS[p2]
c2 = np.array(Image.open(io.BytesIO(B.d[q["key"]][0])).convert("RGB")).astype(int)
want = clean.copy()
want[y0:y1, x0:x0 + 30] = orig[y0:y1, x0:x0 + 30]
want[y0:y1, x0 + 30:x0 + 60] = np.rint((clean[y0:y1, x0 + 30:x0 + 60] * 127 + orig[y0:y1, x0 + 30:x0 + 60] * 128) / 255)
d = np.abs(c2 - want)
check("the original is mixed in where the brush was", d[y0:y1, x0:x0 + 60].max() <= 3)
check("nothing else is touched", np.array_equal(np.delete(d, np.s_[x0:x0 + 60], 1), np.zeros((H, W - 60, 3), int)))
check("the page is shown the marked one, the model gets the clean one", q["show"] != q["key"] and q["key"] not in json.dumps(i2) and CALLS[-1]["photo"].split("?")[0].endswith(q["key"]))
for bad_ in ({**md, "x": W - 10}, {**md, "png": base64.b64encode(b"nonsense").decode()}):
    r3 = client.post("/fs1/api/reuse", json={"job": r["job"], "take": 0, "mask": bad_}, headers=who("f"))
    check("a mask that does not fit is refused", r3.status_code == 400 or wait(f"/fs1/api/photo/{r3.json()['id']}", "f")["status"] == "error")
_, r4 = go("f", p2, [{"face": 0, "refs": [g]}], 1, False)
j4 = wait(f"/fs1/api/job/{r4['job']}", "f")
check("a second round works from there", j4["status"] == "done" and j4["billable_images"] == 1)

# ---- upright photos: the camera's rotation note
ex = Image.Exif()
ex[0x0112] = 6
rot = Image.fromarray(np.rot90(photo, 1).copy())
bio = io.BytesIO()
rot.save(bio, "JPEG", quality=95, exif=ex)
from faceswap1 import pictures  # noqa: E402
open("_t.jpg", "wb").write(bio.getvalue())
sz = pictures.size_of("_t.jpg")
pictures.upright("_t.jpg", "_u.jpg", sz)
u = np.array(Image.open("_u.jpg")).astype(int)
os.remove("_t.jpg"), os.remove("_u.jpg")
check("a turned photo is put upright", sz == (W, H) and np.abs(u - photo).mean() < 3)

# ---- after a restart
fs.JOBS.clear(), fs.PHOTOS.clear()
j = client.get(f"/fs1/api/job/{r['job']}", headers=who("f")).json()
check("a finished swap is still known after a restart", j["status"] == "done" and j["billable_images"] == 1 and len(j["results"]) == 1)
L = client.get("/fs1/api/recent", headers=who("f")).json()
check("recent: this account's finished swaps, newest first", [x["id"] for x in L] == [r4["job"], r["job"]] and all(x["results"] for x in L))
check("an unknown swap -> 404", client.get("/fs1/api/job/f-" + "0" * 32).status_code == 404 and client.get("/fs1/api/job/..%2f..").status_code == 404)

# ---- turns
DELAY[0] = .25
fs.PARALLEL, fs.PER_USER = 2, 1
pids = {u: add(u, P)[0] for u in ("a", "b", "f")}
refs = {u: up(u, "face", F) for u in pids}
order = [("a", True), ("a", True), ("a", True), ("f", False), ("b", True)]
jobs = [(u, go(u, pids[u], [{"face": 0, "refs": [refs[u]]}], 1, p)[1]["job"]) for u, p in order]
[wait(f"/fs1/api/job/{x}", u) for u, x in jobs]
t = [fs.JOBS[x]["t0"] for _, x in jobs]
check("everyone gets a turn; another paid account goes before the third of one, and before a free one", max(t[1], t[2], t[3]) >= t[4] and all(fs.JOBS[x]["status"] == "done" for _, x in jobs))
check("nothing is left in the line", not fs.LINE and not fs.RUNNING)

# ---- a photo this small server could not open
big = io.BytesIO()
Image.new("RGB", (8000, 6000), (90, 90, 90)).save(big, "JPEG", progressive=True)
_, heavy = add("a", big.getvalue())
check("a huge progressive JPEG is refused before any work", heavy["status"] == "error" and "4096" in heavy["error"])

# ---- the lab card first, RunPod otherwise: the real calls, with a queue in the same bucket and a RunPod made of a list
import remote_queue  # noqa: E402
import threading  # noqa: E402


class Cloud:
    """what api.runpod.ai would answer"""
    jobs, queued = [], False

    def post(self, url, json=None, timeout=0):
        self.jobs.append(json["input"] if url.endswith("/run") else "cancelled")
        return self.answer({"id": f"rp-{len(self.jobs)}"})

    def get(self, url, timeout=0):
        return self.answer({"status": "IN_QUEUE"} if self.queued else {"status": "COMPLETED", "output": {"ok": True, "by": "runpod"}})

    class answer:
        status_code = 200

        def __init__(self, d):
            self.json, self.raise_for_status = lambda: d, lambda: None


cloud = fs.session = Cloud()
Q = fs.LAB.queue
Q.s3 = B
fs.LAB.claim_s, fs.LAB.back_s = 1, 1
seen = []


def work(job):
    seen.append(job["input"])
    time.sleep(.3)
    if LAB_DOES[0] == "crash":
        raise RuntimeError("card")
    if LAB_DOES[0] == "fault":
        return {"error": "worker fault"}
    return {"ok": True, "by": "lab"}


LAB_DOES = ["ok"]


def ask():
    cloud.jobs.clear(), seen.clear()
    r = real_model({"action": "detect", "photo": "x"}, "a")
    return r["by"], len(seen), len(cloud.jobs)


check("no lab worker: RunPod at once, sent only what it knows", ask() == ("runpod", 0, 1) and set(cloud.jobs[0]) == {"action", "photo", "model", "user"})
lab = remote_queue.Worker(Q, work, pipelines=["faceswap"], beat_s=.2, poll_s=.05, log=lambda *a: None)
threading.Thread(target=lab.run_forever, daemon=True).start()
time.sleep(.5)
check("the lab is free: the lab does it, RunPod is not asked", ask() == ("lab", 1, 0))
check("the worker is sent the same input as at RunPod", {k: seen[0].get(k) for k in ("action", "photo", "model", "user")} == {"action": "detect", "photo": "x", "model": "faceswap-v1", "user": "a"})
got = []
T = [threading.Thread(target=lambda: got.append(real_model({"action": "detect", "photo": "x"}, "a")["by"])) for _ in range(3)]
[x.start() for x in T], [x.join() for x in T]
check("three at once: one at the lab, nobody waits behind it", sorted(got) == ["lab", "runpod", "runpod"])
LAB_DOES[0] = "crash"
check("it fails at the lab: RunPod does it", ask() == ("runpod", 1, 1))
LAB_DOES[0] = "fault"
check("a fault of the lab's worker: RunPod does it", ask() == ("runpod", 1, 1))
LAB_DOES[0] = "ok"
B.d["faceswap/labq/disabled"] = (b"", None, time.time())
check("switched off with the object 'disabled': RunPod", ask() == ("runpod", 0, 1))
del B.d["faceswap/labq/disabled"]
cloud.queued = True
Q.beat({"busy": True, "pipelines": ["faceswap"]})
real_beat, lab.beat = lab.beat, lambda: Q.beat({"busy": True, "pipelines": ["faceswap"]})
threading.Timer(1.5, lambda: setattr(lab, "beat", real_beat)).start()
check("RunPod is still starting a machine and the lab is free again: the lab does it", ask()[0] == "lab" and cloud.jobs[-1] == "cancelled")
cloud.queued = False
lab.stop()
time.sleep(.3)
Q.beat({"busy": False, "pipelines": ["faceswap"]})
check("not taken at the lab in time: RunPod does it", ask() == ("runpod", 0, 1))
Q.beat({"busy": False, "pipelines": ["headswap"]})
check("a worker that cannot do face swaps is not asked", ask() == ("runpod", 0, 1) and not Q._list("pending"))
check("finished calls are not kept in memory", not fs.LAB.jobs and not fs.LAB.back)
check("health says how the lab is, only when asked", client.get("/fs1/api/health?lab=1").json()["lab"]["up"] is True and "lab" not in client.get("/fs1/api/health").json())

# ---- a day later
[B.d.pop(k) for k in list(B.d) if k.startswith("faceswap/labq/")]
n0 = len(B.d)
B.d["headswap/output/x"] = B.d["faceswap/other"] = (b"1", "x", 0)
gone = fs.clean_up(time.time() + 26 * 3600)
check("files are deleted after a day, other services' never", gone >= n0 - 1 and {"headswap/output/x", "faceswap/other"} <= set(B.d) and not fs.JOBS)

print("\nall ok" if not failed else f"\n{len(failed)} FAILED: {failed}")
raise SystemExit(bool(failed))
