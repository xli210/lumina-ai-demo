"""Checks for scheduler.py: python test_scheduler.py  (no network, no other packages)."""
import scheduler

CLOCK = [1000.0]


class GPUs:
    """A card (lab) and RunPod: submit gives 'q-n' to the card when it is free, 'rp-n' otherwise."""

    def __init__(self, lab=True):
        self.lab_on, self.card_busy, self.sent, self.done = lab, False, [], set()

    def submit(self, p):
        if p["_sched_to"] == "lab":
            assert not self.card_busy
            self.card_busy = True
            jid = "q-%d" % len(self.sent)
        else:
            jid = "rp-%d" % len(self.sent)
        self.sent.append((jid, p["name"]))
        return jid

    def lab_free(self, p):
        return self.lab_on and not self.card_busy

    def finished(self, jid):
        return jid in self.done

    def end(self, s, sid):
        jid = s.real(sid)
        self.done.add(jid)
        if jid.startswith("q-"):
            self.card_busy = False
        s.ended(sid)


def make(lab=True, **kw):
    g = GPUs(lab)
    s = scheduler.Scheduler(g.submit, g.finished, lab_free=(g.lab_free if lab else None), now=lambda: CLOCK[0], **kw)
    return g, s


def names(g):
    return [n for _, n in g.sent]


def test_batch_does_not_block_others():
    """One Pro account sends 10 batch items; a paid single swap and a free one arrive after: they go before most of the batch."""
    CLOCK[0] = 1000.0
    g, s = make(lab=False, runpod_slots=3, per_user=2)
    batch = [s.add({"name": "b%d" % i}, "A", "pro", "bulk") for i in range(10)]
    assert names(g) == ["b0", "b1", "b2"], names(g)    # nobody else waits: A may use every GPU
    paid = s.add({"name": "p"}, "B", "paid")
    free = s.add({"name": "f"}, "C", "free")
    vp, vf = s.view(paid), s.view(free)
    assert vp["ahead"] == 0 and vf["ahead"] == 1, (vp, vf)     # both ahead of A's 7 waiting batch items
    CLOCK[0] += 30
    g.end(s, batch[0])
    assert names(g)[-1] == "p", names(g)                # the first slot that frees goes to B, not to A's next item
    CLOCK[0] += 10
    g.end(s, batch[1])
    assert names(g)[-1] == "f", names(g)
    return "batch of 10 holds 3 GPUs; B and C get the next two slots (waited %ss / %ss est.)" % (vp["wait_s"], vf["wait_s"])


def test_nobody_turned_away_and_order_is_fair():
    CLOCK[0] = 2000.0
    g, s = make(lab=False, runpod_slots=1, per_user=1)
    a = [s.add({"name": "a%d" % i}, "A", "paid") for i in range(5)]
    b = [s.add({"name": "b%d" % i}, "B", "paid") for i in range(5)]
    order = []
    for _ in range(10):
        sid = next(x for x in a + b if s.real(x) and s.items[x].ended is None)
        order.append(g.sent[-1][1])
        CLOCK[0] += 40
        g.end(s, sid)
    assert len(g.sent) == 10
    # alternates between the two accounts instead of all of A then all of B
    assert names(g)[:4] in (["a0", "b0", "a1", "b1"], ["a0", "b0", "b1", "a1"]), names(g)
    return "10 swaps, 1 slot: " + " ".join(names(g))


def test_weights_pro_before_free():
    CLOCK[0] = 3000.0
    g, s = make(lab=False, runpod_slots=1)
    first = s.add({"name": "x"}, "X", "paid")
    f = s.add({"name": "f"}, "F", "free")
    p = s.add({"name": "p"}, "P", "pro")
    vf, vp = s.view(f), s.view(p)
    assert vp["ahead"] == 0 and vf["ahead"] == 1, (vp, vf)
    CLOCK[0] += 40
    g.end(s, first)
    assert names(g) == ["x", "p"], names(g)
    return "Pro waits %(wait_s)ss, place %(position)s" % vp + "; free place %(position)s" % vf


def test_aging_brings_a_free_swap_forward():
    CLOCK[0] = 4000.0
    g, s = make(lab=False, runpod_slots=1, aging_s=180)
    run = s.add({"name": "r"}, "R", "paid")
    f = s.add({"name": "f"}, "F", "free")
    CLOCK[0] += 200                                     # F has now waited past aging_s
    p = s.add({"name": "p"}, "P", "pro")
    assert s.view(f)["ahead"] == 0 and s.view(p)["ahead"] == 1
    g.end(s, run)
    assert names(g)[-1] == "f"
    return "free swap that waited 200 s goes before a fresh Pro swap"


def test_free_prefers_the_card():
    CLOCK[0] = 5000.0
    g, s = make(lab=True, runpod_slots=2, free_runpod_after_s=45)
    a = s.add({"name": "paid1"}, "A", "paid")           # takes the card
    f = s.add({"name": "free1"}, "F", "free")           # RunPod has room and nobody with credits waits: goes at once
    assert names(g) == ["paid1", "free1"] and g.sent[0][0].startswith("q-"), g.sent
    b = s.add({"name": "paid2"}, "B", "paid")           # last RunPod slot
    f2 = s.add({"name": "free2"}, "G", "free")          # everything busy: waits
    p3 = s.add({"name": "paid3"}, "C", "paid")
    assert s.view(p3)["ahead"] == 0                     # people with credits ahead of the free swap
    g.end(s, f)                                         # a RunPod slot frees up
    assert names(g)[-1] == "paid3", names(g)
    return "card to paid first; free waits for it while paid ones wait"


def test_closed_page_frees_slot():
    CLOCK[0] = 6000.0
    g, s = make(lab=False, runpod_slots=1)
    a = s.add({"name": "a"}, "A", "paid")
    b = s.add({"name": "b"}, "B", "paid")
    g.done.add(s.real(a))                               # finished, but nobody polls it
    CLOCK[0] += 10
    s.check_running()
    assert names(g) == ["a", "b"], names(g)
    return "a finished job nobody polled frees its slot via check_running"


def test_send_failure_retries():
    CLOCK[0] = 7000.0
    g, s = make(lab=False, runpod_slots=1)
    real_submit, calls = g.submit, [0]

    def flaky(p):
        calls[0] += 1
        if calls[0] == 1:
            raise RuntimeError("runpod 503")
        return real_submit(p)
    s.submit_fn = flaky
    a = s.add({"name": "a"}, "A", "paid")
    assert s.real(a) is None and s.view(a)["state"] == "waiting"
    s.pump()
    assert s.real(a) == "rp-0"
    return "a refused send is tried again"


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            print("ok  ", name, "-", fn())
    print("all passed")
