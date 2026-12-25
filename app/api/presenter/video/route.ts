import { NextResponse } from "next/server";

import { bearerToken, fetchStudioJob, studioConfig, verifyStudioToken } from "@/lib/facestudio-v-server";
import { downloadUrl } from "@/lib/facestudio-v-download";
import { presenterIsOpen } from "@/lib/presenter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/presenter/video?job=<id>  (Authorization: Bearer <studio token>) -> { play, download } : signed links to a finished video.
 *
 * The same signed links "My videos" uses (lib/facestudio-v-download.ts): the studio answers them with a short link to the bucket,
 * so the video does not pass through this site. `play` is the link without dl=1 (shown in the page's player).
 */
export async function GET(request: Request) {
  const headers = { "cache-control": "private, no-store" };
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  if (!verifyStudioToken(bearerToken(request))) {
    return NextResponse.json({ error: "Your sign-in has expired. Please reload the page." }, { status: 401, headers });
  }
  const job = new URL(request.url).searchParams.get("job") || "";
  const cfg = studioConfig();
  if (!cfg || !/^[0-9a-f]{12}$/.test(job)) return NextResponse.json({ error: "No such video." }, { status: 404, headers });
  const st = await fetchStudioJob(job);
  if ("error" in st) return NextResponse.json({ error: st.error }, { status: 502, headers });
  if (!st.found || st.state !== "done") return NextResponse.json({ error: "This video is not ready." }, { status: 404, headers });
  const download = downloadUrl(cfg.origin, job, st.keptUntil);
  if (!download) return NextResponse.json({ error: "This video is no longer kept." }, { status: 410, headers });
  return NextResponse.json({ play: download.replace(/&dl=1$/, ""), download }, { headers });
}
