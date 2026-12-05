"""Checks for "paid accounts first": python test_priority.py  (needs fastapi, httpx, boto3, requests, python-multipart)

No network: the lab queue is a fake whose card is free or busy as the test says, RunPod is the fake's other branch.
"""
import os

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid",
    R2_ACCESS_KEY_ID="k", R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_LAB_MODELS="v1,v2", HS_FREE_WAIT_S="45",
)
import app as gw  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

CLOCK = [1000.0]
gw.time.time = lambda: CLOCK[0]        # the line's clock (app.py uses time.time())


class FakeHybrid:
    """One card: submit puts a job on it when it is free (then it is busy), else at RunPod."""
    back, jobs = {}, {}

    def __init__(self):
        self.card_free, self.sent = True, []

    def local_ok(self, payload):
        return self.card_free

    def submit(self, payload):
        if self.card_free:
            self.card_free = False
            jid = "q-%d" % len(self.sent)
        else:
            jid = "rp-%d" % len(self.sent)
        self.sent.append((jid, payload.get("request_id"), payload.get("action")))
        return jid

    def status(self, jid):
        return {"status": "IN_PROGRESS", "where": jid}

    def vendor_of(self, jid):
        return ("own" if jid.startswith("q-") else "cloud"), None


H = gw.HYBRID = FakeHybrid()
gw._rp_submit = lambda inp: "direct-rp"            # RunPod without the lab queue (outside HS_LAB_SHARE, or a model the card lacks)
gw.LAB_SHARE = 1.0
fails = []


def check(name, cond):
    print(("ok   " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)


def run(paid, rid, action="swap", model="v2"):
    gw._ctx.paid, gw._ctx.rid = paid, rid
    try:
        return gw.rp_run({"action": action, "model": model})
    finally:
        gw._ctx.paid = None


def reset(card_free=True):
    H.card_free, H.sent = card_free, []
    gw.WAITING.clear()


# --- paid
reset(True)
check("paid, card free -> the card", run(True, "p1").startswith("q-"))
reset(False)
check("paid, card busy -> RunPod at once (never waits)", run(True, "p2").startswith("rp-"))

# --- free, card free, nobody in line
reset(True)
check("free, card free, nobody waiting -> the card at once", run(False, "f1").startswith("q-"))

# --- free, card busy: waits, then the card takes it when free
reset(False)
w = run(False, "f2")
check("free, card busy -> waits in the line (w- id)", w.startswith(gw.WAIT_MARK) and not H.sent)
check("a waiting job reads as IN_QUEUE", gw.rp_status(w)["status"] == "IN_QUEUE")
check("vendor of a waiting job is 'line'", gw.vendor(w) == "line")
check("health counts it", TestClient(gw.app).get("/api/health").json()["free_line"]["waiting"] == 1)
CLOCK[0] += 10
H.card_free = True
s = gw.rp_status(w)
check("card free -> the waiting job goes to the card", gw.WAITING[w]["job"].startswith("q-") and gw.WAITING[w]["why"] == "card_free")
check("its status is now the card's", s.get("where") == gw.WAITING[w]["job"])
check("vendor follows the job", gw.vendor(w) == "lab")

# --- first come first served in the line
reset(False)
a, b = run(False, "fa"), run(False, "fb")
H.card_free = True
gw.dispatch_waiting()
check("FIFO: the first in line gets the card", gw.WAITING[a]["job"] and gw.WAITING[a]["job"].startswith("q-"))
check("FIFO: the second keeps waiting (card busy again)", gw.WAITING[b]["job"] is None)

# --- a free swap never jumps the line even when the card is free
reset(False)
a = run(False, "fa")
H.card_free = True                      # freed, but the line has not been served yet
c = run(False, "fc")
check("a new free swap goes behind the one already waiting", c.startswith(gw.WAIT_MARK))

# --- paid goes ahead of the line
reset(False)
a = run(False, "fa")
H.card_free = True                      # the card frees; a paid swap arrives before the line is served
p = run(True, "pp")
check("paid swap takes the free card ahead of a waiting free swap", p.startswith("q-"))
gw.dispatch_waiting()
check("the free swap is still waiting (card busy with the paid one)", gw.WAITING[a]["job"] is None)

# --- too long a wait -> RunPod
reset(False)
a = run(False, "fa")
CLOCK[0] += 44
gw.dispatch_waiting()
check("44 s: still waiting", gw.WAITING[a]["job"] is None)
CLOCK[0] += 2
gw.dispatch_waiting()
check("46 s (> HS_FREE_WAIT_S): sent to RunPod", (gw.WAITING[a]["job"] or "").startswith("rp-") and gw.WAITING[a]["why"] == "waited_too_long")

# --- not held
reset(False)
check("detection of a free account is never held", run(False, "fd", action="detect").startswith("rp-"))
check("a job of unknown account (no ticket info) is not held", run(None, "fu").startswith("rp-"))
gw.LAB_SHARE = 0.0
check("a free swap outside HS_LAB_SHARE goes to RunPod directly, not into the line",
      not run(False, "fs").startswith(gw.WAIT_MARK))
gw.LAB_SHARE = 1.0
gw.FREE_WAIT_S = 0
check("HS_FREE_WAIT_S=0: no line (as before)", run(False, "f0").startswith("rp-"))
gw.FREE_WAIT_S = 45

# --- a model the card does not have never waits for it
gw.LAB_MODELS = {"v1"}
reset(False)
check("v2 when the card runs v1 only -> RunPod, never the line", not run(False, "fm", model="v2").startswith(gw.WAIT_MARK))
gw.LAB_MODELS = {"v1", "v2"}

# --- the paid flag
check("is_paid: ticket paid", gw.is_paid({"paid": True}, "never_purchased") is True)
check("is_paid: ticket not paid", gw.is_paid({"paid": False}, "purchased") is False)
check("is_paid: no ticket, purchased token", gw.is_paid(None, "purchased") is True)
check("is_paid: no ticket, no token", gw.is_paid(None, "no_token") is False)

# --- a waiting job forgotten by a restart
check("unknown waiting id -> LOST", gw.rp_status(gw.WAIT_MARK + "nope")["status"] == "LOST")

print("\nall passed" if not fails else "\nFAILED: %s" % fails)
raise SystemExit(1 if fails else 0)
