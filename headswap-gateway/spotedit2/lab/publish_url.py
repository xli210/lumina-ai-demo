"""Tells the gateway the lab tunnel's current URL (quick tunnel: a new trycloudflare.com URL whenever cloudflared restarts).
cloudflared reports it on its metrics port (/quicktunnel). POSTed to <GATEWAY>/api/lab/url with X-Lab-Key every minute and
as soon as it changes; with the worker not answering, an empty URL, so the gateway sends everyone to RunPod at once.
Env: GATEWAY (e.g. https://headswap-gateway.onrender.com/se2), SF_LAB_KEY, METRICS (default 127.0.0.1:20241),
WORKER (default 127.0.0.1:8000). Standard library only."""
import json
import os
import time
import urllib.request

GATEWAY = os.environ["GATEWAY"].rstrip("/")
KEY = os.environ["SF_LAB_KEY"]
METRICS = os.environ.get("METRICS", "127.0.0.1:20241")
WORKER = os.environ.get("WORKER", "127.0.0.1:8000")


def get(url):
    with urllib.request.urlopen(url, timeout=5) as r:
        return r.status, r.read()


def current():
    try:
        if get(f"http://{WORKER}/ping")[0] != 200:      # 204 while loading
            return ""
        h = json.loads(get(f"http://{METRICS}/quicktunnel")[1]).get("hostname") or ""
        return f"https://{h}" if h else ""
    except Exception:  # noqa: BLE001  (worker or cloudflared not up)
        return ""


last, sent = None, 0.0
while True:
    u = current()
    if u != last or time.time() - sent > 60:
        try:
            req = urllib.request.Request(GATEWAY + "/api/lab/url", data=json.dumps({"url": u}).encode(), method="POST",
                                         headers={"Content-Type": "application/json", "X-Lab-Key": KEY, "User-Agent": "se2-lab"})
            with urllib.request.urlopen(req, timeout=20) as r:
                ans = json.loads(r.read())
            if u != last:
                print(json.dumps({"t": time.strftime("%H:%M:%S"), "event": "told", "url": u, "gateway": ans}), flush=True)
            last, sent = u, time.time()
        except Exception as e:  # noqa: BLE001  (gateway restarting: again in 10 s)
            print(json.dumps({"t": time.strftime("%H:%M:%S"), "event": "tell_failed", "why": f"{type(e).__name__}: {e}"[:200]}), flush=True)
    time.sleep(10)
