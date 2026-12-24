import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { drawOn, ptDay } from "@/lib/christmas-draw";
import { drawChristmas, getDrawState } from "@/lib/christmas-draw-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * GET  /api/christmas/draw  ->  DrawState (lib/christmas-draw.ts): whether this account can draw today, and its pool.
 * POST /api/christmas/draw  ->  the same after drawing; `today` is the prize, `balance` the new balance.
 * Used by app/components/christmas-draw.tsx.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json(
      { on: drawOn(), signed_in: false, pool: null, available: false, reason: "signed_out", today: null, day: ptDay() },
      { headers: NO_STORE }
    );
  return NextResponse.json(await getDrawState(user.id), { headers: NO_STORE });
}

export async function POST(req: Request) {
  // Same-site only: the draw is a state change made with the session cookie.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host)
    return NextResponse.json({ error: "bad_origin" }, { status: 403, headers: NO_STORE });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "signed_out" }, { status: 401, headers: NO_STORE });
  try {
    return NextResponse.json(await drawChristmas(user.id), { headers: NO_STORE });
  } catch (err: unknown) {
    console.error("[christmas-draw] draw failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "draw_failed" }, { status: 500, headers: NO_STORE });
  }
}
