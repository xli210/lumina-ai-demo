"""Checks for one line for the shared lab card (HeadSwap Pro + FaceSwap Pro in scheduler.py): python test_shared_card.py
(needs what test_faceswap1.py needs). No network: the card, RunPod and the bucket are fakes here.
"""
import os
import threading
import time

os.environ.update(
    RUNPOD_API_KEY="x", RUNPOD_ENDPOINT_ID="e", R2_BUCKET="b", R2_ENDPOINT="https://example.invalid", R2_ACCESS_KEY_ID="k",
    R2_SECRET_ACCESS_KEY="s", HS_ENTITLEMENT_SECRET="secret", HS_TICKET_REQUIRED="1", SF_LAB_CHECK="0", FS_CLEAN_UP="0",
)
import scheduler  # noqa: E402

failed = []


def check(name, ok):
    print(("ok  " if ok else "FAIL"), name)
    if not ok:
        failed.append(name)


class Card:
    """one GPU for two products: free, or busy with a job"""
    def __init__(self):
        self.free, self.busy_with_job, self.sent = True, False, []

    def product(self, name):
        n = [0]

        def submit(p):
            n[0] += 1
            to = p["_sched_to"]
            if to == "lab":
                self.free = False
            self.sent.append((name, p.get("name"), to))
            return f"q-{name}{n[0]}" if to == "lab" else f"rp-{name}{n[0]}"
        return submit, (lambda real: False), (lambda p: self.free)


T = [0.0]


def make(paid_wait_s=30.0, hs_slots=3, fs_slots=3):
    card = Card()
    hs_submit, hs_fin, hs_lab = card.product("hs")
    fs_submit, fs_fin, fs_lab = card.product("fs")
    s = scheduler.Scheduler(hs_submit, hs_fin, lab_free=hs_lab, runpod_slots=hs_slots, now=lambda: T[0],
                            card_busy=lambda: card.busy_with_job, paid_wait_s=paid_wait_s, lab_settle_s=5)
    s.add_product("fs", fs_submit, fs_fin, lab_free=fs_lab, runpod_slots=fs_slots)
    return card, s


# ---------------------------------------------------------------- who gets the card
T[0] = 1000.0
card, s = make()
card.free = False
a = s.add({"name": "hs-free"}, "A", "free")              # waits (nobody paid yet: RunPod has room, so it goes there)
check("one product alone behaves as before: a free swap goes to RunPod when the card is busy and nobody paid waits", card.sent == [("hs", "hs-free", "runpod")])

card, s = make()
card.free, card.busy_with_job = False, True
T[0] += 1
s.add({"name": "fs-paid"}, "B", "paid", product="fs")
check("FaceSwap paid swap, card busy with a job: it waits for the card instead of RunPod", card.sent == [])
T[0] += 1
s.add({"name": "hs-free"}, "C", "free")
check("... and a free HeadSwap swap waits for the card too while a paid one waits (no RunPod spent on it yet)", card.sent == [])
card.free, card.busy_with_job = True, False
s.pump()
check("the card frees: the paid swap gets it, whichever product, though the free one is HeadSwap's own",
      card.sent[0] == ("fs", "fs-paid", "lab"))
check("... then the free one goes as HeadSwap's rule says (RunPod has room and nobody paid waits any more)",
      card.sent[1:] == [("hs", "hs-free", "runpod")])

T[0] = 1500.0
card, s = make()
s.add({"name": "fs-free"}, "P", "free", product="fs", est_s=15)
card.free = True                                             # its worker has not picked the job up yet
T[0] += 1
s.add({"name": "hs-paid"}, "Q", "paid")
check("right after FaceSwap sent a job to the card, HeadSwap does not send one to it (its worker may not show it yet), "
      "and its paid swap waits for the card", card.sent == [("fs", "fs-free", "lab")])
T[0] += 5
s.pump()
check("... a few seconds later it takes the card", card.sent[-1] == ("hs", "hs-paid", "lab"))

T[0] = 2000.0
card, s = make()
card.free, card.busy_with_job = False, True
s.add({"name": "hs-paid-1"}, "D", "paid")
T[0] += 1
s.add({"name": "fs-paid-2"}, "E", "paid", product="fs")
check("two paid swaps, card busy: the first waits for it, the second goes to RunPod at once (it would wait two jobs)",
      card.sent == [("fs", "fs-paid-2", "runpod")])
T[0] += 31
s.pump()
check("a paid swap waits paid_wait_s at most, then RunPod", card.sent[-1] == ("hs", "hs-paid-1", "runpod"))

T[0] = 3000.0
card, s = make()
s.add({"name": "hs-big", "variations": 4}, "F", "paid", est_s=110)
check("a big HeadSwap swap takes the free card", card.sent == [("hs", "hs-big", "lab")])
card.busy_with_job = True
T[0] += 10
s.add({"name": "fs-paid"}, "G", "paid", product="fs")
check("a paid swap behind a job that will not end in time (100 s left) does not wait: RunPod at once", card.sent[-1] == ("fs", "fs-paid", "runpod"))

T[0] = 4000.0
card, s = make()
card.free, card.busy_with_job = False, False                 # down, starting or paused for memory
s.add({"name": "hs-paid"}, "H", "paid")
check("card not up (not just busy): a paid swap goes to RunPod at once, as before", card.sent == [("hs", "hs-paid", "runpod")])

T[0] = 5000.0
card, s = make(paid_wait_s=0)
card.free, card.busy_with_job = False, True
s.add({"name": "hs-paid"}, "I", "paid")
check("CARD_PAID_WAIT_S=0: paid swaps never wait, RunPod at once", card.sent == [("hs", "hs-paid", "runpod")])

T[0] = 6000.0
card, s = make(hs_slots=1, fs_slots=1)
card.free = False
s.add({"name": "hs1"}, "J", "free")
s.add({"name": "hs2"}, "K", "free")
s.add({"name": "fs1"}, "L", "free", product="fs")
check("each product has its own RunPod slots (HeadSwap's being full does not stop FaceSwap's)",
      card.sent == [("hs", "hs1", "runpod"), ("fs", "fs1", "runpod")])
check("the line says how much waits per product", s.stats()["by_product"] == {"main": {"waiting": 1, "running": 1}, "fs": {"waiting": 0, "running": 1}})

T[0] = 7000.0
card, s = make()
card.free = False
a = s.add({"name": "w"}, "M", "free")
check("lab_wanted: nothing in line wants the card", not s.lab_wanted())
card.busy_with_job = True
s.add({"name": "p"}, "N", "paid", product="fs")
check("... a swap waiting for it does (a job at RunPod then stays there)", s.lab_wanted())
sid = s.add({"name": "gone"}, "O", "free", product="fs")
s.drop(sid)
check("drop: a waiting swap its caller gave up on leaves the line", s.real(sid) is None and sid not in s.items)

# ---------------------------------------------------------------- FaceSwap Pro's steps in the gateway's line
from faceswap1 import app as fsa  # noqa: E402


class FakeLab:
    def __init__(self):
        self.free, self.back, self.jobs, self.may_take = True, {}, {}, None

    def local_ok(self, p):
        return self.free

    def submit(self, p):
        self.free = False
        self.jobs["q-1"] = {}
        return "q-1"

    def status(self, jid):
        return {"status": "COMPLETED", "output": {"ok": True, "by": "lab" if jid.startswith("q-") else "runpod"}}

    def cancel(self, jid):
        pass

    def vendor_of(self, jid):
        return ("own" if jid.startswith("q-") else "cloud"), None

    def now(self):
        return time.time()


class FakeCloud:
    def submit(self, p):
        return "rp-1"


busy = [True]
lab = FakeLab()
fsa.LAB, fsa.CLOUD = lab, FakeCloud()
hs_sent = []
S = scheduler.Scheduler(lambda p: (hs_sent.append(p), "rp-hs")[1], lambda r: False, lab_free=lambda p: False, runpod_slots=3,
                        card_busy=lambda: busy[0], paid_wait_s=3, lab_settle_s=0.1)
fsa.attach(S)
stop = []
threading.Thread(target=lambda: [(S.pump(), time.sleep(.1)) for _ in iter(lambda: bool(stop), True)], daemon=True).start()
lab.free = False
threading.Timer(1.5, lambda: setattr(lab, "free", True)).start()
notes = []
t0 = time.time()
out = fsa._model({"action": "swap", "photo": "x"}, "u1", notes.append, paid=True)
check("a paid FaceSwap step in the line waits for the busy card, the page is told it waits, and the card does it",
      out["by"] == "lab" and notes == [True, False] and 1.2 < time.time() - t0 < 3)
check("... and its place in line is freed when it ends", all(i.ended is not None for i in S.items.values()))
lab.free, busy[0] = False, False
out = fsa._model({"action": "swap", "photo": "x"}, "u1", notes.append, paid=False)
check("a free step, card not up: RunPod, and it may come back to the card from there", out["by"] == "runpod")
lab.free = True
out = fsa._model({"action": "detect", "photo": "x"}, "u1", notes.append, paid=None)
check("detection is never held in the line", out["by"] == "lab" and not any(i.payload.get("action") == "detect" for i in S.items.values()))
check("FaceSwap's lab may take a job back from RunPod only when nobody in line wants the card", lab.may_take({}) is True)
stop.append(1)

print("all passed" if not failed else f"{len(failed)} failed")
raise SystemExit(1 if failed else 0)
