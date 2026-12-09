"""Face Studio's GPU warm-up (/v5/api/visit), with RunPod replaced by a fake.

    python test_warm.py          (needs fastapi, pydantic, boto3, httpx)

What it pins down:
  * a warm-up is one blank detect, and only when nothing is waiting or running on the endpoint;
  * it is limited, overall and per person, like Image Edit's;
  * WARM_ENABLED=0 turns it off, and it never answers with an error.
"""

import os
import sys

for key, value in {
    "RUNPOD_API_KEY": "test", "RUNPOD_ENDPOINT_ID": "ep", "FACESTUDIO_GATEWAY_TOKEN": "tok",
    "S3_BUCKET": "bucket", "S3_ACCESS_KEY_ID": "id", "S3_SECRET_ACCESS_KEY": "secret",
}.items():
    os.environ.setdefault(key, value)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

HEADERS = {"Authorization": "Bearer tok"}
client = TestClient(server.app)
calls: list[tuple] = []
health = {"jobs": {"inQueue": 0, "inProgress": 0}}
down = [False]


def fake_runpod(method, path, body=None, timeout=60, endpoint=None):
    assert endpoint is None, "the face studio endpoint"
    if down[0]:
        raise server.UpstreamError("gpu_service_unreachable", "down")
    calls.append((method, path, body))
    return health if path == "/health" else {"id": "warm-12345678"}


server.runpod = fake_runpod
now = [2_000_000.0]
server.time.time = lambda: now[0]


def visit(user=None):
    kw = {"json": {"user": user}} if user is not None else {}
    r = client.post("/v5/api/visit", headers=HEADERS, **kw)
    assert r.status_code == 200, r.text
    return r.json()


def reset():
    server._last_warm = 0.0
    server._warms.clear()
    calls.clear()
    health["jobs"] = {"inQueue": 0, "inProgress": 0}
    down[0] = False
    os.environ.pop("WARM_ENABLED", None)
    now[0] += 10_000


def runs():
    return [c for c in calls if c[1] == "/run"]


def test_a_warm_up_is_one_blank_detect():
    reset()
    assert visit("a") == {"ok": True, "started": True}
    (method, path, body), = runs()
    assert (method, body["input"]["action"], body["input"]["segmentation"]) == ("POST", "detect", False)
    assert body["input"]["body_image"].startswith("/9j/"), "an inline JPEG"


def test_no_body_still_works():
    reset()
    assert visit()["started"] is True, "a caller that predates the user field"


def test_skipped_while_a_job_is_waiting_or_running():
    for jobs in ({"inQueue": 1, "inProgress": 0}, {"inQueue": 0, "inProgress": 2}):
        reset()
        health["jobs"] = jobs
        assert visit("a") == {"ok": True, "skipped": "busy"}
        assert runs() == [], "that job is already bringing a worker up"


def test_limited_overall_and_per_person():
    reset()
    assert visit("a")["started"] is True
    assert visit("b")["skipped"] == "rate_limited", "once a minute overall"
    for _ in range(5):
        now[0] += 61
        assert visit("a")["started"] is True
    now[0] += 61
    assert visit("a")["skipped"] == "rate_limited", "six an hour for one person"
    assert visit("b")["started"] is True, "someone else still can"
    now[0] += 3700
    assert visit("a")["started"] is True, "the hour has passed"
    assert "b" not in server._warms, "people who have left are forgotten"
    assert len(runs()) == 8


def test_switch_off():
    reset()
    os.environ["WARM_ENABLED"] = "0"
    assert visit("a") == {"ok": True, "skipped": "disabled"}
    assert calls == []


def test_runpod_down_is_not_an_error():
    reset()
    down[0] = True
    assert visit("a") == {"ok": True, "skipped": "unreachable"}


def test_needs_the_token():
    assert client.post("/v5/api/visit").status_code == 401


if __name__ == "__main__":
    tests = [(n, f) for n, f in sorted(globals().items()) if n.startswith("test_")]
    for name, fn in tests:
        fn()
        print("ok", name)
    print(len(tests), "passed")
