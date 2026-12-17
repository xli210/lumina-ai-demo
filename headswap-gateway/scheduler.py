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
(may the card take this payload now) and `finished` (has that job ended). State is in memory, like the rest of the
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
                 "ended", "seen", "sending")

    def __init__(self, sid, user, tier, lane, est_s, payload, t0, seq):
        self.id, self.user, self.tier, self.lane, self.est_s, self.payload = sid, user, tier, lane, est_s, payload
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
                 log: Optional[Callable[..., None]] = None):
        self.submit_fn, self.finished_fn, self.lab_free_fn = submit, finished, lab_free
        self.runpod_slots, self.per_user = max(1, int(runpod_slots)), max(1, int(per_user))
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

    def _runpod_free(self) -> int:
        return self.runpod_slots - sum(1 for i in self._running() if i.where == "runpod")

    def _capacity(self) -> int:
        return self.runpod_slots + (1 if self.lab_free_fn is not None else 0)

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
                    "accounts_waiting": len({i.user for i in w}), "exec_s": round(self.exec_s, 1),
                    "wait_s_p50": pct(0.5), "wait_s_p90": pct(0.9), "wait_s_max": (ws[-1] if ws else None), "last_waits": len(ws)}

    # ---------------------------------------------------------------- joining
    def add(self, payload: dict, user: str, tier: str = "free", lane: str = "now", est_s: Optional[float] = None) -> str:
        """Take a swap. Never refuses: the swap waits for its turn. -> its scheduler id (MARK...)."""
        tier = tier if tier in TIERS else "free"
        lane = "bulk" if lane == "bulk" else "now"
        with self.lock:
            self._seq += 1
            sid = MARK + uuid.uuid4().hex[:24]
            it = Item(sid, str(user or "anon"), tier, lane, float(est_s or self.exec_s), payload, self.now(), self._seq)
            self.items[sid] = it
            self.log("sched_added", job=sid, tier=tier, lane=lane, user=it.user[:8],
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
            if 5 < run < self.run_limit_s:
                self.exec_s = 0.85 * self.exec_s + 0.15 * run
        self.pump()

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
        rp_free = self._runpod_free()
        paid_waiting = any(w.tier != "free" for w in waiting)
        for it in waiting:
            if per.get(it.user, 0) >= self.per_user and others_wait(it):
                continue                       # this account has its share running and somebody else is waiting
            lab = self.lab_free_fn is not None and self._lab_free(it)
            if lab:
                return it, "lab"
            if rp_free <= 0:
                continue                       # the card may still take one behind it (another model, say)
            if it.tier == "free" and self.lab_free_fn is not None and paid_waiting \
                    and self.now() - it.t0 < self.free_runpod_after_s:
                continue                       # a free swap waits a little for the card while people with credits wait
            return it, "runpod"
        return None

    def _lab_free(self, it: Item) -> bool:
        try:
            return bool(self.lab_free_fn(it.payload))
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
                real = self.submit_fn(dict(it.payload, _sched_to=where))
            except Exception as e:  # noqa: BLE001  (RunPod refused or could not be reached: try again on the next pump)
                with self.lock:
                    it.sending, it.where, it.sent_t = False, None, None
                self.log("sched_send_failed", level="warning", job=it.id, to=where, error=repr(e)[:300])
                return sent
            with self.lock:
                it.sending = False
                it.real, it.sent_t, it.why = real, self.now(), where
                it.where = "lab" if str(real).startswith("q-") else "runpod"
                waited = it.sent_t - it.t0
                self.waits.append(waited)
                del self.waits[:-500]
                self._charge(it)
                sent += 1
                self.log("sched_sent", job=it.id, to=real, where=it.where, tier=it.tier, lane=it.lane, user=it.user[:8],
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
                if self.finished_fn(it.real):
                    self.ended(it.id)
            except Exception:  # noqa: BLE001
                pass
