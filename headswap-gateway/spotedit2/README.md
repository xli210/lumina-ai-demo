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
