import { NextResponse } from "next/server";

import { currentUserId } from "@/lib/headswap-pro-server";
import { ensureSignupGrant } from "@/lib/credits-server";
import { signStudioToken } from "@/lib/facestudio-v-token";
import { presenterIsOpen } from "@/lib/presenter";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/presenter/token -> { signed_in, token? }
 *
 * The AI Presenter page is on this site, so it can read the sign-in cookie; it still bills through the studio routes
 * (/api/facestudio-v/*), which take a studio token, so it gets one here, the same token /facestudio-v/launch puts in the
 * studio's URL. A visitor who is not signed in gets { signed_in: false } and the page shows a sign-in button.
 */
export async function GET() {
  const headers = { "cache-control": "private, no-store" };
  if (!presenterIsOpen()) return NextResponse.json({ error: "AI Presenter is not open yet." }, { status: 404, headers });
  try {
    const userId = await currentUserId();
    if (!userId) return NextResponse.json({ signed_in: false }, { headers });
    try {
      await ensureSignupGrant(userId); // (as the studio launch does: the welcome credits are decided where the device cookie is readable)
    } catch (err: unknown) {
      console.error("[presenter] welcome credits failed:", err instanceof Error ? err.message : err);
    }
    return NextResponse.json({ signed_in: true, token: signStudioToken(userId) }, { headers });
  } catch (err: unknown) {
    console.error("[presenter] token failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Could not check your sign-in. Please reload the page." }, { status: 500, headers });
  }
}
