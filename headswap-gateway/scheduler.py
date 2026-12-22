"""HeadSwap Pro's scheduler: one place that decides which swap goes to a GPU next.

Before it (to 12/17): a paid swap went straight to RunPod, whose own line is first come first served, so one account
sending a batch of 20 put everyone else behind all 20; the site stopped an account at 3 swaps open and the gateway at 30
swaps an hour per address. With it, every swap is taken and given a place; nobody is turned away and nobody can block
the line:

  * who goes next is weighted fair: the account that used the least GPU lately (estimated seconds, halving every
    `half_life_s`, divided by its tier's weight: Pro 4, credits 3, free 1) goes first, then single swaps before batch
    items ("now" before "bulk" lane), then the higher tier, then the earliest. One account's batch is taken one item
    at a time between the others' swaps, because every item it starts adds to its use
  * a swap that has waited `aging_s` goes before every swap that has waited less (and those, among themselves, by fair
    share again), so a free swap always gets its turn
  * no more is sent than there are GPUs for: the lab card when it is free, plus `runpod_slots` at RunPod (its
    workersMax). The rest wait here, in order, instead of in RunPod's line where order cannot change
  * one account runs at most `per_user` of its swaps at once while anybody else is waiting (all free GPUs go to it
    when nobody is)
  * a free account's swap may take the lab card at once but goes to RunPod only after `free_runpod_after_s` (the old
    "paid first" line: the card costs nothing, RunPod does), unless RunPod has room and nobody with credits waits
  * every waiting swap knows its place and a time estimate (view), for the page

It knows nothing about HeadSwap: app.py gives it `submit` (sends a payload, returns the GPU-side job id), `lab_free`
(may the card take this payload now) and `finished` (has that job ended).

More than one product (add_product): the lab card is one GPU shared by HeadSwap Pro and FaceSwap Pro (their workers
take turns through a lock on the box), so both products' swaps wait in this one line. Each product brings its own
submit / finished / lab_free and its own RunPod endpoint with its own slots; the line, the fair share (one account's
use counts across products), the tiers and the aging are common. On top of the above, for the shared card:

  * when the card is free it goes to a paid swap before a free one (each in fair order), whichever product
  * a paid swap that finds the card up and only busy with a job (`card_busy`) waits for it instead of going to RunPod,
    for `paid_wait_s` at most, and only when it is the first paid swap waiting for the card and the job on the card
    is expected to end in time (so it waits for one job at most, never behind a 4-variation swap)
  * a free swap also waits for the card (up to free_runpod_after_s) while a paid one of either product waits
  * after a swap was sent to the card, no other product's swap is sent to it for `lab_settle_s`: its worker shows the
    card as taken only once it picked the job up State is in memory, like the rest of the
gateway: a restart forgets the line, and those swaps read as LOST (the site gives their credits back).
"""
import threading
import time
import uuid
from typing import Callable, Dict, List, Optional

MARK = "s-"                                    # id of a swap in the scheduler, for its whole life
TIERS = ("pro", "paid", "free")
TIER_RANK = {"pro": 0, "paid": 1, "free": 2}
DEFAULT_WEIGHTS = {"pro": 4.0, "paid": 3.0, "free": 1.0}


class Item:
    __slots__ = ("id", "user", "tier", "lane", "est_s", "payload", "t0", "seq", "real", "sent_t", "where", "why",
                 "ended", "seen", "sending", "product")

    def __init__(self, sid, user, tier, lane, est_s, payload, t0, seq, product="main"):
        self.id, self.user, self.tier, self.lane, self.est_s, self.payload = sid, user, tier, lane, est_s, payload
        self.product = product
        self.t0, self.seq = t0, seq
        self.real: Optional[str] = None            # its id at the card or RunPod once sent
        self.sent_t: Optional[float] = None
        self.where: Optional[str] = None           # "lab" | "runpod"
        self.why: Optional[str] = None
        self.ended: Optional[float] = None         # when its GPU job was seen to end (its slot is free again)
        self.seen = t0                             # last time anybody asked about it
        self.sending = False                       # picked, being sent (it holds its GPU from now on)


class Scheduler:
    def __init__(self, submit: Callable[[dict], str], finished: Callable[[str], bool],
                 lab_free: Optional[Callable[[dict], bool]] = None, runpod_slots: int = 3, per_user: int = 2,
                 weights: Optional[Dict[str, float]] = None, half_life_s: float = 1800.0, aging_s: float = 180.0,
                 free_runpod_after_s: float = 45.0, run_limit_s: float = 1200.0, now: Callable[[], float] = time.time,
                 log: Optional[Callable[..., None]] = None, card_busy: Optional[Callable[[], bool]] = None,
                 paid_wait_s: float = 0.0, lab_settle_s: float = 5.0):
        self.submit_fn, self.finished_fn, self.lab_free_fn = submit, finished, lab_free
        self.runpod_slots, self.per_user = max(1, int(runpod_slots)), max(1, int(per_user))
        # product -> its calls and RunPod slots; "main" is the one given here (read from the attributes above, each time)
        self.products: Dict[str, Optional[dict]] = {"main": None}
        self.card_busy_fn, self.paid_wait_s, self.lab_settle_s = card_busy, max(0.0, float(paid_wait_s)), lab_settle_s
        self.lab_sent = (0.0, None)                # (when, product) of the last swap sent to the card
        self.weights = dict(DEFAULT_WEIGHTS, **(weights or {}))
        self.half_life_s, self.aging_s, self.free_runpod_after_s = half_life_s, aging_s, free_runpod_after_s
        self.run_limit_s = run_limit_s             # a sent swap nobody saw end in this long no longer holds a slot
        self.now, self.log = now, log or (lambda *a, **k: None)
        self.lock = threading.RLock()
        self.items: Dict[str, Item] = {}           # waiting, running and (for a while) ended swaps
        self._seq = 0
        self._use: Dict[str, tuple] = {}           # account -> (estimated GPU seconds, when): halves every half_life_s
        self.exec_s = 40.0                         # running mean of how long a swap holds a GPU, for the estimates
        self.waits: List[float] = []               # seconds the last swaps waited before they were sent (for /api/health)

    def add_product(self, name: str, submit: Callable[[dict], str], finished: Callable[[str], bool],
                    lab_free: Optional[Callable[[dict], bool]] = None, runpod_slots: int = 3) -> None:
        """Another product whose swaps wait in this line (its own RunPod endpoint, the same lab card)."""
        with self.lock:
            self.products[name] = {"submit": submit, "finished": finished, "lab_free": lab_free, "runpod_slots": max(1, int(runpod_slots))}

    def _product(self, name: str) -> dict:
        p = self.products.get(name)
        if p is None:
            return {"submit": self.submit_fn, "finished": self.finished_fn, "lab_free": self.lab_free_fn, "runpod_slots": self.runpod_slots}
        return p

    def _prod(self, it: "Item") -> dict:
        return self._product(it.product)

    # ---------------------------------------------------------------- the account's share
    def _used(self, user: str) -> float:
        u = self._use.get(user)
        return u[0] * 0.5 ** (max(0.0, self.now() - u[1]) / self.half_life_s) if u else 0.0

    def _charge(self, it: Item) -> None:
        now = self.now()
        self._use[it.user] = (self._used(it.user) + it.est_s, now)
        for k in [k for k in self._use if k != it.user and self._used(k) < 1.0]:
            del self._use[k]

    def _order(self, it: Item):
        """Smallest goes first."""
        aged = self.aging_s > 0 and self.now() - it.t0 >= self.aging_s
        # a swap that waited aging_s goes before every one that has not; among themselves, both kinds go by fair share
        return (0 if aged else 1, self._used(it.user) / max(1e-6, self.weights.get(it.tier, 1.0)), it.lane != "now",
                TIER_RANK.get(it.tier, 2), it.seq)

    # ---------------------------------------------------------------- looking
    def _waiting(self) -> List[Item]:
        return [i for i in self.items.values() if i.real is None and not i.sending]

    def _running(self) -> List[Item]:
        return [i for i in self.items.values() if (i.real is not None or i.sending) and i.ended is None]

    def _runpod_free(self, product: str = "main") -> int:
        slots = self._product(product)["runpod_slots"]
        return slots - sum(1 for i in self._running() if i.where == "runpod" and i.product == product)

    def _capacity(self) -> int:
        ps = [self._product(n) for n in self.products]
        return sum(p["runpod_slots"] for p in ps) + (1 if any(p["lab_free"] for p in ps) else 0)

    def view(self, sid: str) -> Optional[dict]:
        """Where a swap stands: {"state": "waiting", "position", "ahead", "wait_s", "tier"} | {"state": "sent", "job"} | None."""
        with self.lock:
            it = self.items.get(sid)
            if it is None:
                return None
            it.seen = self.now()
            if it.real is not None:
                return {"state": "sent", "job": it.real, "tier": it.tier}
            if it.sending:
                return {"state": "waiting", "position": 1, "ahead": 0, "wait_s": 0, "tier": it.tier,
                        "waited_s": round(self.now() - it.t0, 1)}
            mine = self._order(it)
            ahead = sum(1 for w in self._waiting() if w is not it and self._order(w) < mine)
            running = self._running()
            # the first GPU to free up, then the swaps before it, shared over every GPU
            first = min((max(5.0, self.exec_s - (self.now() - (r.sent_t or self.now()))) for r in running), default=0.0) \
                if len(running) >= self._capacity() else 0.0
            wait = first + ahead * self.exec_s / self._capacity()
            return {"state": "waiting", "position": ahead + 1, "ahead": ahead, "wait_s": int(round(wait)), "tier": it.tier,
                    "waited_s": round(self.now() - it.t0, 1)}

    def stats(self) -> dict:
        with self.lock:
            w, r = self._waiting(), self._running()
            ws = sorted(self.waits[-200:])
            pct = (lambda p: round(ws[min(len(ws) - 1, int(p * len(ws)))], 1)) if ws else (lambda p: None)
            return {"waiting": len(w), "running": len(r), "runpod_slots": self.runpod_slots, "per_user": self.per_user,
                    "waiting_by_tier": {t: sum(1 for i in w if i.tier == t) for t in TIERS},
                    "running_at": {"lab": sum(1 for i in r if i.where == "lab"), "runpod": sum(1 for i in r if i.where == "runpod")},
                    "by_product": {p: {"waiting": sum(1 for i in w if i.product == p), "running": sum(1 for i in r if i.product == p)}
                                   for p in self.products},
                    "accounts_waiting": len({i.user for i in w}), "exec_s": round(self.exec_s, 1),
                    "wait_s_p50": pct(0.5), "wait_s_p90": pct(0.9), "wait_s_max": (ws[-1] if ws else None), "last_waits": len(ws)}

    # ---------------------------------------------------------------- joining
    def add(self, payload: dict, user: str, tier: str = "free", lane: str = "now", est_s: Optional[float] = None,
            product: str = "main") -> str:
        """Take a swap. Never refuses: the swap waits for its turn. -> its scheduler id (MARK...)."""
        tier = tier if tier in TIERS else "free"
        lane = "bulk" if lane == "bulk" else "now"
        product = product if product in self.products else "main"
        with self.lock:
            self._seq += 1
            sid = MARK + uuid.uuid4().hex[:24]
            it = Item(sid, str(user or "anon"), tier, lane, float(est_s or self.exec_s), payload, self.now(), self._seq, product)
            self.items[sid] = it
            self.log("sched_added", job=sid, product=product, tier=tier, lane=lane, user=it.user[:8],
                     ahead=sum(1 for w in self._waiting() if w is not it and self._order(w) < self._order(it)))
        self.pump()
        return sid

    def real(self, sid: str) -> Optional[str]:
        it = self.items.get(sid)
        return it.real if it else None

    def ended(self, sid: str) -> None:
        """Its GPU job is over (done, failed or lost): its slot is free."""
        with self.lock:
            it = self.items.get(sid)
            if it is None or it.ended is not None or it.real is None:
                return
            it.ended = self.now()
            run = it.ended - (it.sent_t or it.ended)
            if 5 < run < self.run_limit_s and it.product == "main":     # the other products say their own estimates
                self.exec_s = 0.85 * self.exec_s + 0.15 * run
        self.pump()

    def touch(self, sid: str) -> None:
        """Its caller is following it (so check_running leaves its status to the caller)."""
        it = self.items.get(sid)
        if it is not None:
            it.seen = self.now()

    def drop(self, sid: str) -> None:
        """A swap that is still waiting is not wanted any more (its caller gave up)."""
        with self.lock:
            it = self.items.get(sid)
            if it is not None and it.real is None and not it.sending:
                del self.items[sid]

    def lab_wanted(self) -> bool:
        """Some swap waits for a GPU and could use the card (a job waiting at RunPod should not come back to it then)."""
        with self.lock:
            return any(self._prod(i)["lab_free"] is not None and i.payload.get("_lab_ok", True) for i in self._waiting())

    # ---------------------------------------------------------------- sending
    def _pick(self) -> Optional[tuple]:
        """The next swap to send and where: (item, "lab" | "runpod"), or None while nothing can go."""
        waiting = sorted(self._waiting(), key=self._order)
        if not waiting:
            return None
        running = self._running()
        per = {}
        for r in running:
            per[r.user] = per.get(r.user, 0) + 1
        others_wait = lambda it: any(w.user != it.user for w in waiting)  # noqa: E731
        paid_waiting = any(w.tier != "free" for w in waiting)
        # this account has its share running and somebody else is waiting: not now
        ok = [it for it in waiting if not (per.get(it.user, 0) >= self.per_user and others_wait(it))]
        # the card first: a paid swap before a free one (each in fair order), whichever product
        asked = {}
        for it in sorted(ok, key=lambda i: i.tier == "free"):
            if self._prod(it)["lab_free"] is None or self._lab_settling(it) or asked.get(it.product) is False:
                continue
            free = self._lab_free(it)
            if free:
                return it, "lab"
            if it.payload.get("_lab_ok", True):
                asked[it.product] = False      # the card said no to this product: no need to ask it again in this round
        for it in ok:
            if it.tier != "free" and self._paid_waits(it, waiting):
                continue                       # a paid swap waits for the card, which frees within one job
            if self._runpod_free(it.product) <= 0:
                continue                       # another product's RunPod may still have room
            if it.tier == "free" and self._prod(it)["lab_free"] is not None and paid_waiting \
                    and self.now() - it.t0 < self.free_runpod_after_s:
                continue                       # a free swap waits a little for the card while people with credits wait
            return it, "runpod"
        return None

    def _lab_settling(self, it: Item) -> bool:
        t, prod = self.lab_sent
        return prod is not None and prod != it.product and self.now() - t < self.lab_settle_s

    def _paid_waits(self, it: Item, waiting: List[Item]) -> bool:
        """A paid swap found the card busy: wait for it (one job at most) rather than go to RunPod?"""
        if self.card_busy_fn is None or self._prod(it)["lab_free"] is None or not it.payload.get("_lab_ok", True):
            return False
        now = self.now()
        left = self.paid_wait_s - (now - it.t0)
        if left <= 0:
            return False
        if any(w is not it and w.tier != "free" and self._prod(w)["lab_free"] is not None and w.payload.get("_lab_ok", True)
               and (w.t0, w.seq) < (it.t0, it.seq) for w in waiting):
            return False                       # another paid swap is first for the card: this one would wait two jobs
        eta = max([0.0] + [r.est_s - (now - (r.sent_t or now)) for r in self._running() if r.where == "lab"])
        if eta > left:
            return False                       # the job on the card (a big one) will not end in time
        try:
            return bool(self.card_busy_fn()) or now - self.lab_sent[0] < self.lab_settle_s
        except Exception:  # noqa: BLE001
            return False

    def _lab_free(self, it: Item) -> bool:
        try:
            return bool(self._prod(it)["lab_free"](it.payload))
        except Exception:  # noqa: BLE001  (the bucket hiccuped: not now)
            return False

    def pump(self) -> int:
        """Send every swap that can go now. -> how many were sent. The send itself (a network call) is made without the lock."""
        sent = 0
        while True:
            with self.lock:
                self._sweep()
                pick = self._pick()
                if pick is None:
                    return sent
                it, where = pick
                it.sending, it.where, it.sent_t = True, where, self.now()        # holds its GPU while it is being sent
            try:
                real = self._prod(it)["submit"](dict(it.payload, _sched_to=where))
            except Exception as e:  # noqa: BLE001  (RunPod refused or could not be reached: try again on the next pump)
                with self.lock:
                    it.sending, it.where, it.sent_t = False, None, None
                self.log("sched_send_failed", level="warning", job=it.id, to=where, error=repr(e)[:300])
                return sent
            with self.lock:
                it.sending = False
                it.real, it.sent_t, it.why = real, self.now(), where
                it.where = "lab" if str(real).startswith("q-") else "runpod"
                if it.where == "lab":
                    self.lab_sent = (it.sent_t, it.product)
                waited = it.sent_t - it.t0
                self.waits.append(waited)
                del self.waits[:-500]
                self._charge(it)
                sent += 1
                self.log("sched_sent", job=it.id, product=it.product, to=real, where=it.where, tier=it.tier, lane=it.lane, user=it.user[:8],
                         waited_s=round(waited, 1), still_waiting=len(self._waiting()))

    def _sweep(self) -> None:
        """Free the slots of swaps that ended without anybody asking (a closed page), and forget old ones."""
        now = self.now()
        for it in list(self.items.values()):
            if it.ended is not None:
                if now - it.ended > 6 * 3600:
                    del self.items[it.id]
                continue
            if it.real is not None and not it.sending and now - (it.sent_t or now) > self.run_limit_s:
                it.ended = now
                self.log("sched_slot_timeout", level="warning", job=it.id, to=it.real)

    def check_running(self) -> None:
        """Ask the GPU side about the running swaps nobody polled lately (called by app.py's keeper thread)."""
        with self.lock:
            quiet = [i for i in self._running() if i.real is not None and self.now() - i.seen > 8]
        for it in quiet:
            try:
                if self._prod(it)["finished"](it.real):
                    self.ended(it.id)
            except Exception:  # noqa: BLE001
                pass
