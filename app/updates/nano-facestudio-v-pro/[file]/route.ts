import { NextResponse } from "next/server";
import { presignR2Get, r2DownloadsConfig, r2DownloadsPrefix } from "@/lib/r2-sign";
import { VPRO_INSTALLER_FILE, VPRO_LATEST_YML } from "@/lib/vpro-update-feed";

// Nano FaceStudio V Pro's update feed (lib/vpro-update-feed.ts). Public on purpose:
// the installed app checks without signing in, and the installer is no use without
// an activated licence. Three kinds of name only; anything else is a 404.
//   latest.yml           -> the feed text, never cached (it is the release switch)
//   <installer>.exe      -> 302 to a short-lived R2 link (Range passes straight to R2,
//   <installer>.blockmap    which the updater's differential download needs)

export const dynamic = "force-dynamic";

const NO_STORE = "no-store, max-age=0";
// Long enough for a slow connection to start the 198 MB download; each new
// request (the updater retries, or asks for more ranges) gets a fresh link.
const SIGNED_URL_TTL_SECONDS = 3600;

function notFound() {
  return new NextResponse("Not found", {
    status: 404,
    headers: { "Cache-Control": NO_STORE, "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function handle(file: string, method: "GET" | "HEAD") {
  if (file === "latest.yml") {
    return new NextResponse(method === "HEAD" ? null : VPRO_LATEST_YML, {
      status: 200,
      headers: {
        "Content-Type": "text/yaml; charset=utf-8",
        "Cache-Control": NO_STORE,
        "CDN-Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  }
  if (!VPRO_INSTALLER_FILE.test(file)) return notFound();

  const r2 = r2DownloadsConfig();
  if (!r2) {
    console.error("[updates] R2_DOWNLOADS_* is not set; the V Pro update feed cannot hand out installers");
    return new NextResponse("Update download temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": NO_STORE, "Retry-After": "600" },
    });
  }
  const url = presignR2Get(r2, `${r2DownloadsPrefix()}/${file}`, { expiresIn: SIGNED_URL_TTL_SECONDS });
  const res = NextResponse.redirect(url, { status: 302 });
  res.headers.set("Cache-Control", NO_STORE);
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  return handle((await params).file, "GET");
}

export async function HEAD(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  return handle((await params).file, "HEAD");
}
