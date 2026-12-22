import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { proBonusPercent, proHeadSwapNote, proVideoNote } from "@/lib/pro-member";
import { proStatusOf } from "@/lib/pro-member-server";
import { hasEverPurchased } from "@/lib/credits-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/pro  ->  { active, bonus_percent, paid, note }
 *
 * note: the NanoPocket Pro sentence for the video pages (public/pro-join.js, app/components/pro-note.tsx), also for
 * someone signed out. headswap_note: the same for the HeadSwap Pro pages (app/headswap-pro/launch-page.tsx,
 * public/headswap-pro/pro-notice.js).
 *
 * Whether the signed-in account is a NanoPocket Pro member (lib/pro-member.ts), for the tool pages' notice. Display
 * only: checkout and the low-balance message decide from the account's own records, never from this.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json(
      { active: false, signed_in: false, note: proVideoNote(null), headswap_note: proHeadSwapNote(null) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  const [status, paid] = await Promise.all([proStatusOf(user.id), hasEverPurchased(user.id).catch(() => false)]);
  return NextResponse.json(
    // paid: the account has bought credits, for the HeadSwap Pro "no hourly limit" notice (pro-notice.js)
    {
      active: status.active,
      signed_in: true,
      bonus_percent: status.active ? proBonusPercent() : 0,
      paid: paid || status.active,
      note: proVideoNote(status),
      headswap_note: proHeadSwapNote(status),
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
