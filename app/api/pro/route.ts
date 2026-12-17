import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PRO_BONUS_PERCENT } from "@/lib/pro-member";
import { proStatusOf } from "@/lib/pro-member-server";
import { hasEverPurchased } from "@/lib/credits-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/pro  ->  { active, bonus_percent, paid }
 *
 * Whether the signed-in account is a NanoPocket Pro member (lib/pro-member.ts), for the tool pages' notice. Display
 * only: checkout and the low-balance message decide from the account's own records, never from this.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ active: false }, { headers: { "Cache-Control": "private, no-store" } });
  const [status, paid] = await Promise.all([proStatusOf(user.id), hasEverPurchased(user.id).catch(() => false)]);
  return NextResponse.json(
    // paid: the account has bought credits, for the HeadSwap Pro "no hourly limit" notice (pro-notice.js)
    { active: status.active, bonus_percent: status.active ? PRO_BONUS_PERCENT : 0, paid: paid || status.active },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
