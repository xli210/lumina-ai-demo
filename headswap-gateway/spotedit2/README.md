# SpotEdit 2.0 gateway (inside the HeadSwap Pro gateway)

The API behind https://nanopocket.ai/image-edit (SpotEdit 2.0). It passes the page's `/api/*` calls to the RunPod
load-balancer endpoint `gmo6pksd9uho7f`, prices each edit by the photo's size and adds the NanoPocket.ai watermark for
accounts that have never bought credits. How it works is at the top of `app.py`.

It is served by the HeadSwap Pro gateway's Render service: `../app.py` sends every request under `/se2/` here, with
`/se2` taken off. So it deploys with that service (Render, root `headswap-gateway/`, branch `release`) and uses its
`RUNPOD_API_KEY` and `HS_ENTITLEMENT_SECRET`; nothing else needs setting. Optional: `RUNPOD_FAST_ENDPOINT` (default
`gmo6pksd9uho7f`), `SF_CREDIT_TIERS`, `SF_WATERMARK_MODE`, `SF_START_WAIT`, `SF_CORS_ORIGINS`.

The site finds it at `HEADSWAP_GATEWAY_URL` + `/se2` unless `SPOTEDIT2_GATEWAY_URL` says otherwise on Vercel;
`SPOTEDIT2_GATEWAY_URL=off` takes the editor offline (the page then shows its samples only).

Check: `<HEADSWAP_GATEWAY_URL>/se2/api/health` answers `{"ok": true, "secret": true, ...}`.

## Memory

The service has 512 MB and HeadSwap Pro runs there too. Watermarks are drawn through libvips a strip at a time
(`watermark.py`, `pyvips` + `pyvips-binary`), one picture at a time, and the cache of marked pictures is capped at 48 MB.
Uploads (up to 40 MB) pass through in memory.

## Credits

As HeadSwap Pro: the page reserves the edit's price at `/api/spotedit/hold` and gets a signed ticket (`e2.…`); this
gateway refuses `/api/edit` and `/api/refine` without a valid ticket for the signed-in account worth at least the
photo's price, and one ticket makes one job. The site settles by asking `GET /api/billing/<job>`: done = charged,
error or unknown = given back. Slider previews (`/api/face/live`) are free.

## Run locally

From `headswap-gateway/`, with the HeadSwap Pro gateway's environment (RunPod key, R2, `HS_ENTITLEMENT_SECRET`) and
`SF_CORS_ORIGINS=http://localhost:3000`: `uvicorn app:app --port 8790`, then run the site with
`SPOTEDIT2_GATEWAY_URL=http://localhost:8790/se2`.

## Lab GPU first, RunPod as the fallback

With `SF_LAB_KEY` set on the Render service, our own GPU (the lab 5090's GPU 0) counts as one more worker, named `lab`,
and gets every account that has nothing on a worker yet while its `/ping` answers (checked every 10 s); RunPod is not
asked then, so no RunPod worker wakes up. At most `SF_LAB_MAX_SESSIONS` (4) accounts at once; the next goes to RunPod.
When the lab stops answering, everything goes to RunPod: a photo that was there gets a 410 and the page uploads it again;
an edit running there is given up (credits back, never charged later). How it works is at the top of `app.py`;
`/se2/api/health` shows `"lab": {"on", "ok", "why", "since", "sessions"}`. Without `SF_LAB_KEY`: RunPod only, as before.

The lab runs `lab/run.sh` (`patch` once per image, then `start` / `stop` / `status`): the worker image on GPU 0 only,
memory capped, with `klein-memory.patch`; a Caddy front on 127.0.0.1 that refuses requests without `X-Lab-Key`;
`cloudflared` (connects out, no open port); and `se2-urlpub`, which tells the gateway the quick tunnel's current URL
(`POST /se2/api/lab/url`, every minute and when it changes). With a named tunnel instead, put `TUNNEL_TOKEN` in
`lab.env` and `SF_LAB_URL` on Render. `lab/watchdog.sh` stops it all (and the gateway moves to RunPod) when the box's
free RAM falls under 8 GB or someone else starts using GPU 0. Secrets in `lab/lab.env` on the box, never in git.

`klein-memory.patch`: the image keeps FLUX.2-klein (15.8 GB) in pinned RAM so it fits 24 GB cards, 31 GB nothing else
can use. The patch keeps the weights as the mapped files (page cache the kernel can take back) and on the GPU between
edits, dropped before each TrueEdit step. Measured on the 5090 (2026-12-16): own memory 31 -> ~4 GB, results
byte-identical, Klein step 2.1 s, no growth of RAM or VRAM over 20 cycles of photo + face edits + sliders, still working
with the container squeezed to 8 GB. Sliders through the gateway: ~160 ms a step on the lab, ~750 ms on RunPod.
