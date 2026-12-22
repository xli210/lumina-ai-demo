import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  PRO_MIN_CREDITS_USED,
  PRO_WINDOW_DAYS,
  isProUseCase,
  proReasons,
  type ProActivity,
  type ProReason,
  type ProUseCase,
} from "@/lib/pro-member";


export interface ProStatus {
  active: boolean;
  reasons: ProReason[];
  activity: ProActivity;
}

const PAGE = 1000;

/**
 * Credits charged for finished jobs on every tool, photo and video, since `since` (owner, 12/22). Read a page at a time
 * (the API returns at most 1,000 rows). With `stopAt`, it stops as soon as the sum reaches it: enough to decide Pro.
 */
async function creditsUsedSince(userId: string, since: string, stopAt?: number): Promise<number> {
  const admin = createAdminClient();
  let sum = 0;
  for (let from = 0; from < 50 * PAGE; from += PAGE) {
    const { data, error } = await admin
      .from("credit_holds")
      .select("amount")
      .eq("user_id", userId)
      .eq("status", "captured")
      .gt("created_at", since)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Pro: jobs unreadable: ${error.message}`);
    const rows = (data ?? []) as { amount: number }[];
    sum += rows.reduce((s, r) => s + Math.max(0, Number(r.amount) || 0), 0);
    if (rows.length < PAGE || (stopAt !== undefined && sum >= stopAt)) break;
  }
  return sum;
}

/**
 * The last PRO_WINDOW_DAYS days of one account, read from the ledger and the job reservations. Without `full`, the
 * credits used are only read when the money rules do not already make the account Pro, and only as far as the threshold:
 * HeadSwap Pro asks on every job.
 */
export async function proActivityOf(userId: string, now: number = Date.now(), full = false): Promise<ProActivity> {
  const since = new Date(now - PRO_WINDOW_DAYS * 24 * 3600 * 1000).toISOString();
  const admin = createAdminClient();
  const purchases = await admin
    .from("credit_ledger")
    .select("amount")
    .eq("user_id", userId)
    .eq("kind", "purchase")
    .gt("created_at", since)
    .limit(500);
  if (purchases.error) throw new Error(`Pro: purchases unreadable: ${purchases.error.message}`);
  const rows = (purchases.data ?? []) as { amount: number }[];
  const money = {
    purchases: rows.length,
    // A purchase's credits are one per cent collected (app/api/webhooks/stripe/route.ts), so the sum is the money.
    paidCents: rows.reduce((sum, r) => sum + Math.max(0, Number(r.amount) || 0), 0),
  };
  if (!full && proReasons({ ...money, creditsUsed: 0 }).length > 0) return { ...money, creditsUsed: 0 };
  return { ...money, creditsUsed: await creditsUsedSince(userId, since, full ? undefined : PRO_MIN_CREDITS_USED) };
}

/** Never throws: an unreadable account is simply not Pro this time (no perk is worth failing a checkout or a page). */
export async function proStatusOf(userId: string, opts: { full?: boolean } = {}): Promise<ProStatus> {
  try {
    const activity = await proActivityOf(userId, Date.now(), opts.full === true);
    const reasons = proReasons(activity);
    return { active: reasons.length > 0, reasons, activity };
  } catch (err: unknown) {
    console.error("[pro] status read failed:", err instanceof Error ? err.message : err);
    return { active: false, reasons: [], activity: { purchases: 0, paidCents: 0, creditsUsed: 0 } };
  }
}

/** The answer to "What do you mostly use NanoPocket for?", if one was given. */
export function proUseCaseFrom(metadata: Record<string, unknown> | undefined | null): ProUseCase | null {
  const v = metadata?.pro_use_case;
  return isProUseCase(v) ? v : null;
}
