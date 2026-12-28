"""A worker that could not fetch its input: one more try with fresh links.  python test_download_retry.py

No network: RunPod and the bucket are fakes.
"""
import datetime
import json
import os
import sys
import threading
import time

os.environ.update(
    RUNPOD_API_KEY="runpod-key", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://bucket.invalid", R2_ACCESS_KEY_ID="k",
    R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_WATERMARK_MODE="credits", HS_LAB_WORKER="0", HS_SCHED="1",
)
import app as gw  # noqa: E402

fails, SENT, ANSWER, RECORDS, LOGS, ASKED, CANCELLED = [], [], {}, [], [], [], []
HTTP = {"run": 200}


def check(name, cond, info=None):
    print(("ok   " if cond else "FAIL ") + name + ("" if cond or info is None else "  %r" % (info,)))
    if not cond:
        fails.append(name)


class R:
    def __init__(self, code, body=None, raw=b""):
        self.status_code, self._b, self.text = code, body, json.dumps(body)
        self.raw = type("Raw", (), {"read": lambda self_, n, decode_content=None: raw[:n]})()

    def json(self):
        return self._b

    def __enter__(self):
        return self

    def __exit__(self, *a):
        pass


class Session:
    def post(self, url, json=None, timeout=None):
        if "/cancel/" in url:
            CANCELLED.append(url.rsplit("/", 1)[1])
            return R(200, {})
        time.sleep(HTTP.get("slow", 0))
        if HTTP["run"] != 200:
            return R(HTTP["run"], {})
        SENT.append(json["input"])
        return R(200, {"id": f"rp-{len(SENT)}"})

    def get(self, url, timeout=None):
        return R(200, ANSWER.get(url.rsplit("/", 1)[1], {"status": "IN_PROGRESS"}))


class S3:
    def head_object(self, Bucket, Key):
        if "gone" in Key:
            raise KeyError("404")
        return {"ContentLength": 1234, "LastModified": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=90)}


n_link = [0]


def link(key, *a, **k):
    n_link[0] += 1
    return f"https://bucket.invalid/b/{key}?X-Amz-Date={time.strftime('%Y%m%dT%H%M%SZ', time.gmtime(time.time() - 80))}&X-Amz-Expires=7200&X-Amz-Signature=SIGN{n_link[0]}"


def outside(url, headers=None, timeout=None, stream=None):
    ASKED.append((url, dict(headers)))
    return R(403, None, b"<?xml version='1.0'?><Error><Code>SignatureDoesNotMatch</Code><Message>secret detail</Message></Error>")


gw.session, gw.s3, gw.link = Session(), S3(), link
gw.requests.get = outside
gw.record = lambda kind, body: RECORDS.append((kind, body))
gw.jlog = lambda event, level="info", **f: LOGS.append((event, f))
WHY = "could not download input.photo from acc.r2.cloudflarestorage.com: HTTP 403"
refused = lambda msg=WHY, code="image_download_failed": {"status": "COMPLETED", "output": {"ok": False, "error_code": code, "error_message": msg, "worker": {"gpu": "A40", "job_number": 1}}}  # noqa: E731
good = {"status": "COMPLETED", "output": {"ok": True, "model": "v2", "watermarked": False, "results": [{"url": "https://bucket.invalid/b/out/rp/v1.png"}]}}


def send(**k):
    return gw._rp_submit({"action": "swap", "photo": link("in/p"), "head": link("in/h"), "face": 1, "seed": 7, "watermark": True, **k})


def settle():
    for t in threading.enumerate():
        if t is not threading.current_thread() and "look_at_input" in str(t):
            t.join(5)


a = send()
ANSWER[a] = refused()
first = SENT[-1]
s = gw._rp_status(a)
settle()
check("refused: the caller sees it waiting again, not an error", s == {"status": "IN_QUEUE"}, s)
check("sent once more", len(SENT) == 2)
second = SENT[-1]
check("with new links to the same files", second["photo"] != first["photo"] and second["head"] != first["head"] and gw.key_from_url(second["photo"]) == "in/p" and gw.key_from_url(second["head"]) == "in/h")
check("and everything else as it was", {k: v for k, v in second.items() if k not in ("photo", "head")} == {k: v for k, v in first.items() if k not in ("photo", "head")})
check("while it runs, its own state is told", gw._rp_status(a)["status"] == "IN_PROGRESS")
ANSWER["rp-2"] = good
check("then its result, under the first id", gw._rp_status(a) == good and gw._rp_status(a) == good and len(SENT) == 2)
check("the end is logged once, as helped", [f["helped"] for e, f in LOGS if e == "download_retry_end"] == [True])

kind, rec = RECORDS[0]
check("the cause is recorded once", len(RECORDS) == 1 and kind == "errors" and rec["kind"] == "input_download_failed", RECORDS)
check("file there, link age and life, the bucket's own code", rec["file"]["there"] and 85 <= rec["file"]["age_s"] <= 95 and 78 <= rec["link_age_s"] <= 90 and rec["link_ttl_s"] == 7200
      and rec["same_link_here"] == {"http": 403, "code": "SignatureDoesNotMatch"} and rec["new_link_here"]["http"] == 403 and rec["worker_said"] == "HTTP 403", rec)
text = json.dumps(rec) + json.dumps(LOGS, default=str)
check("no link, file name or detail in the record or the logs", not any(x in text for x in ("SIGN", "in/p", "bucket.invalid", "secret detail", "cloudflarestorage")), text)
check("the bucket never gets the RunPod key", all("Authorization" not in h for _, h in ASKED) and len(ASKED) == 2)

b = send()
ANSWER[b] = refused()
gw._rp_status(b)
ANSWER["rp-4"] = refused()
s = gw._rp_status(b)
check("refused twice: told as it is, never a third try", s["output"]["error_code"] == "image_download_failed" and gw._rp_status(b) == s and len(SENT) == 4)
check("and logged as not helped", [f["helped"] for e, f in LOGS if e == "download_retry_end"][-1] is False)

for name, ans in (("another refusal", refused("The head photo has no face.", "no_face")), ("a file that is gone", refused(WHY.replace("403", "404"))), ("a crash", {"status": "FAILED", "error": json.dumps({"error_code": "gpu_out_of_memory", "error_message": "x"})}), ("a result", good)):
    c = send()
    ANSWER[c], n = ans, len(SENT)
    check(f"{name}: nothing is sent again", gw._rp_status(c) == ans and len(SENT) == n)
c = send()
ANSWER[c], n = {"status": "FAILED", "error": json.dumps({"error_code": "image_download_failed", "error_message": WHY})}, len(SENT)
check("the same error as a failed job is tried again", gw._rp_status(c)["status"] == "IN_QUEUE" and len(SENT) == n + 1)

d = send()
ANSWER[d], HTTP["run"] = refused(), 500
check("RunPod does not take the second: the first answer stands", gw._rp_status(d) == ANSWER[d] and gw._rp_status(d) == ANSWER[d])
HTTP["run"] = 200

e = send()
ANSWER[e], n, HTTP["slow"], got = refused(), len(SENT), 0.2, []
T = [threading.Thread(target=lambda: got.append(gw._rp_status(e)["status"])) for _ in range(8)]
[t.start() for t in T]
[t.join() for t in T]
HTTP["slow"] = 0
check("eight polls at once: one second job, everyone sees it waiting", len(SENT) == n + 1 and got == ["IN_QUEUE"] * 8, (len(SENT) - n, got))
gw._RunPod().cancel(e)
check("cancel reaches the job that runs", CANCELLED == [f"rp-{len(SENT)}"], CANCELLED)

f = gw._rp_submit({"action": "detect", "photo": "data:image/png;base64,AAAA"})
ANSWER[f] = refused()
gw._rp_status(f)
check("a photo sent as data goes again unchanged", SENT[-1]["photo"] == "data:image/png;base64,AAAA")
check("a job from before a restart is only read", gw._rp_status("old") == {"status": "IN_PROGRESS"})
gw.RP_SENT[a]["t"] -= 7 * 3600
send()
check("old entries are forgotten", a not in gw.RP_SENT and e in gw.RP_SENT)

g = send(model="v2")
ANSWER[g] = refused()
gw.JOBS[g] = {"t": time.time(), "n": 1, "photo": "p", "watermark": False, "uid": "u", "rid": "r", "done": False, "last": None, "hold": None, "mv": "v2"}
j = gw.job(g)
check("the page: queued during the second try", j["status"] == "queued" and not j["error"], j)
ANSWER[f"rp-{len(SENT)}"] = refused()
j = gw.job(g)
check("the page: a clear sentence without our storage's address", j["status"] == "error" and j["error"] == "Your photo could not be loaded this time. Please try again.", j)
check("and nothing to charge", not j.get("billable_images"))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.stdout.flush()
os._exit(bool(fails))          # the gateway's own threads never end
