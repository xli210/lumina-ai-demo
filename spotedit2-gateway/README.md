# SpotEdit 2.0 gateway

The API behind https://nanopocket.ai/image-edit (SpotEdit 2.0). It holds the RunPod key, passes the page's `/api/*` calls to
the RunPod load-balancer endpoint `gmo6pksd9uho7f`, prices each edit by the photo's size and adds the NanoPocket.ai
watermark for accounts that have never bought credits. How it works is at the top of `app.py`.

## Deploy (Render)

1. New Web Service from this repository, root directory `spotedit2-gateway/` (or use `render.yaml` as a blueprint).
   Plan Starter, 1 instance (state is in memory).
2. Environment: `RUNPOD_API_KEY` and `HS_ENTITLEMENT_SECRET` (the same value as HeadSwap Pro's gateway and the site on
   Vercel) are entered on the dashboard; the rest is in `render.yaml`.
3. Custom domain `spotedit-api.nanopocket.ai` (a CNAME in the nanopocket.ai DNS to the Render address). It must be a
   subdomain of nanopocket.ai: the cookie that keeps a user on one GPU worker is then same-site with the page.
4. Check: `https://spotedit-api.nanopocket.ai/api/health` answers `{"ok": true, "secret": true, ...}`.

The site finds the gateway at `https://spotedit-api.nanopocket.ai` unless `SPOTEDIT2_GATEWAY_URL` says otherwise on
Vercel; `SPOTEDIT2_GATEWAY_URL=off` takes the editor offline (the page then shows its samples only).

## Credits

As HeadSwap Pro: the page reserves the edit's price at `/api/spotedit/hold` and gets a signed ticket (`e2.…`); this
gateway refuses `/api/edit` and `/api/refine` without a valid ticket for the signed-in account worth at least the
photo's price, and one ticket makes one job. The site settles by asking `GET /api/billing/<job>`: done = charged,
error or unknown = given back. Slider previews (`/api/face/live`) are free.

## Run locally

    RUNPOD_API_KEY=... RUNPOD_FAST_ENDPOINT=gmo6pksd9uho7f HS_ENTITLEMENT_SECRET=<a test value> \
    SF_CORS_ORIGINS=http://localhost:3000 uvicorn app:app --port 8790

and run the site with `SPOTEDIT2_GATEWAY_URL=http://localhost:8790`.
