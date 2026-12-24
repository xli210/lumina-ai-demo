import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { christmasOn } from "@/lib/christmas";
import { claimChristmas, getChristmasState } from "@/lib/christmas-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * GET  /api/christmas  ->  ChristmasState (lib/christmas.ts): whether this account can claim the Christmas credits.
 * POST /api/christmas  ->  the same after claiming; { credits, balance } when the claim was granted.
 * Used by app/components/christmas-claim.tsx and public/christmas-gift.js.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json(
      { on: christmasOn(), signed_in: false, claimed: false, available: false, reason: "signed_out" },
      { headers: NO_STORE }
    );
  return NextResponse.json(await getChristmasState(user.id), { headers: NO_STORE });
}

export async function POST(req: Request) {
  // Same-site only: the claim is a state change made with the session cookie.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host)
    return NextResponse.json({ error: "bad_origin" }, { status: 403, headers: NO_STORE });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "signed_out" }, { status: 401, headers: NO_STORE });
  try {
    return NextResponse.json(await claimChristmas(user.id), { headers: NO_STORE });
  } catch (err: unknown) {
    console.error("[christmas] claim failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "claim_failed" }, { status: 500, headers: NO_STORE });
  }
}
