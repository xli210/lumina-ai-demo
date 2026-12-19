import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { grantCredits, startOfTodayPT } from "@/lib/credits-server";
import { getFreeClaimOutcome } from "@/lib/free-claim";
import { FACESTUDIO_V_SERVICE } from "@/lib/facestudio-v";
import { ptDay } from "@/lib/facestudio-daily-free-rules";
import {
  VIDEO_DAILY_FREE_ATTEMPTS,
  VIDEO_DAILY_FREE_MODE,
  VIDEO_DAILY_FREE_SECONDS,
  videoDailyFreeCap,
  videoDailyFreeTestUsers,
  type VideoDailyFreeState,
} from "@/lib/facestudio-v-daily-free-rules";

/**
 * One free Fast video face swap a day (owner, 2026-12-18), the photo daily free swap's pattern
 * (lib/facestudio-daily-free.ts) for Video FaceSwap Online.
 *
 * Who: every account that may have free credits (its free claim was granted or grandfathered),
 * and every account that has bought credits. Refused claims (same device or network, throwaway
 * or +tag address) get none, like the sign-up credits.
 *
 * How it is paid for: a reservation needs credits, so the free video is credits granted
 * (`promo`, one idempotency key per try) and reserved at once, with `daily_free: true` on the
 * hold. The studio's entitlement for that hold says so ("f":1): no watermark, no enhancer,
 * Fast only, up to VIDEO_DAILY_FREE_SECONDS. A video that lands spends them; one that never
 * starts or fails gets them taken back (`returnVideoDailyFree`). At most
 * VIDEO_DAILY_FREE_ATTEMPTS tries a day; site-wide at most videoDailyFreeCap() a day (0 = off).
 */

/**
 * The coming midnight in Los Angeles, from tomorrow noon so a DST change cannot skip or repeat a
 * day. startOfTodayPT uses the offset of the instant it is given, which is an hour off at midnight
 * on the two DST days, so the hour is checked and corrected here.
 */
export function nextResetPT(now = new Date()): Date {
  const c = startOfTodayPT(new Date(startOfTodayPT(now).getTime() + 36 * 3600 * 1000));
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hourCycle: "h23" }).format(c));
  if (hour === 23) return new Date(c.getTime() + 3600 * 1000);
  if (hour === 1) return new Date(c.getTime() - 3600 * 1000);
  return c;
}

function state(available: boolean, reason?: VideoDailyFreeState["reason"]): VideoDailyFreeState {
  return {
    available,
    ...(reason ? { reason } : {}),
    seconds: VIDEO_DAILY_FREE_SECONDS,
    mode: VIDEO_DAILY_FREE_MODE,
    resets_at: nextResetPT().toISOString(),
  };
}

const triesKey = (userId: string, day: string) => `video_daily_free:${userId}:${day}:`;

async function today(userId: string): Promise<{ mine: string[]; attempts: number; siteCount: number }> {
  const supabase = createAdminClient();
  const since = startOfTodayPT().toISOString();
  const site = await supabase
    .from("credit_holds")
    .select("id", { count: "exact", head: true })
    .eq("service", FACESTUDIO_V_SERVICE)
    .eq("estimate->>daily_free", "true")
    .in("status", ["open", "captured"])
    .gte("created_at", since);
  if (site.error) throw new Error(`video daily free count failed: ${site.error.message}`);

  // Tries are counted from the grants, so a try whose reservation never got made still counts.
  const tries = await supabase
    .from("credit_ledger")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .like("idempotency_key", `${triesKey(userId, ptDay())}%`);
  if (tries.error) throw new Error(`video daily free tries failed: ${tries.error.message}`);

  const mine = await supabase
    .from("credit_holds")
    .select("status")
    .eq("service", FACESTUDIO_V_SERVICE)
    .eq("user_id", userId)
    .eq("estimate->>daily_free", "true")
    .gte("created_at", since);
  if (mine.error) throw new Error(`video daily free lookup failed: ${mine.error.message}`);
  return { mine: (mine.data ?? []).map((h) => String((h as { status: string }).status)), attempts: tries.count ?? 0, siteCount: site.count ?? 0 };
}

/** Whether this account can use today's free video now, and if not, why. */
export async function getVideoDailyFreeState(userId: string, isPaid: boolean): Promise<VideoDailyFreeState & { attempts: number }> {
  const cap = videoDailyFreeCap();
  if (cap <= 0) return { ...state(false, "off"), attempts: 0 };
  const testers = videoDailyFreeTestUsers();
  if (testers && !testers.has(userId.toLowerCase())) return { ...state(false, "off"), attempts: 0 };
  // Only for accounts that have never bought credits: a paying account sees no free video at all.
  if (isPaid) return { ...state(false, "off"), attempts: 0 };
  // A listed tester skips the free-claim check: a test account made on the owner's own network is refused sign-up credits.
  if (!testers) {
    const outcome = await getFreeClaimOutcome(userId);
    if (outcome !== "granted" && outcome !== "grandfathered") return { ...state(false, "not_eligible"), attempts: 0 };
  }
  const { mine, attempts, siteCount } = await today(userId);
  if (mine.some((s) => s === "open" || s === "captured")) return { ...state(false, "used"), attempts };
  if (attempts >= VIDEO_DAILY_FREE_ATTEMPTS) return { ...state(false, "used"), attempts };
  if (siteCount >= cap) return { ...state(false, "sold_out"), attempts };
  return { ...state(true), attempts };
}

/**
 * Grant the credits for today's free video, if this account has one left. Returns what the hold
 * should record, or null when there is none to give. The caller reserves `credits` straight after
 * and calls `returnVideoDailyFree` (with day and attempt) if that reservation does not go through.
 */
export async function claimVideoDailyFree(params: {
  userId: string;
  credits: number;
  isPaid: boolean;
}): Promise<{ day: string; attempt: number } | null> {
  const s = await getVideoDailyFreeState(params.userId, params.isPaid);
  if (!s.available) return null;
  const day = ptDay();
  const attempt = s.attempts + 1;
  const grant = await grantCredits({
    userId: params.userId,
    amount: params.credits,
    kind: "promo",
    idempotencyKey: `${triesKey(params.userId, day)}${attempt}`,
    reference: { service: FACESTUDIO_V_SERVICE, reason: "daily_free_video", day, attempt },
  });
  // Already granted under this key (a double click): the first request owns it.
  if (!grant.applied) return null;
  return { day, attempt };
}

/**
 * Take back the credits of a daily free video that never landed. Keyed on the hold, so every path
 * that releases it can call this and only the first counts. Without a hold (the reservation itself
 * failed), pass the grant's day and attempt.
 */
export async function returnVideoDailyFree(params: {
  userId: string;
  credits: number;
  holdId?: string;
  day?: string;
  attempt?: number;
}): Promise<void> {
  const key = params.holdId
    ? `video_daily_free_back:${params.holdId}`
    : `video_daily_free_back:${params.userId}:${params.day}:${params.attempt}`;
  try {
    await grantCredits({
      userId: params.userId,
      amount: -params.credits,
      kind: "admin_adjust",
      idempotencyKey: key,
      reference: { service: FACESTUDIO_V_SERVICE, reason: "daily_free_video_unused", hold_id: params.holdId ?? null },
    });
  } catch (err: unknown) {
    // Worst case the account keeps one short video's worth of credits; not worth failing the reply over.
    console.error("[facestudio-v] daily free return failed:", err instanceof Error ? err.message : err);
  }
}

/** After a video hold was released: if it was a daily free one, take its credits back. */
export async function returnIfVideoDailyFree(holdId: string): Promise<void> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from("credit_holds").select("user_id, amount, estimate").eq("id", holdId).single();
    if (error || !data) return;
    const estimate = (data.estimate as Record<string, unknown> | null) ?? {};
    if (estimate.daily_free !== true) return;
    await returnVideoDailyFree({ userId: String(data.user_id), credits: Number(data.amount), holdId });
  } catch (err: unknown) {
    console.error("[facestudio-v] daily free check on release failed:", err instanceof Error ? err.message : err);
  }
}

/**
 * After a video hold was charged: if it was a daily free one and the studio charged less than was
 * granted, take the rest back, so the free video never leaves spare credits behind.
 */
export async function trimVideoDailyFree(holdId: string, charged: number): Promise<void> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from("credit_holds").select("user_id, amount, estimate").eq("id", holdId).single();
    if (error || !data) return;
    const estimate = (data.estimate as Record<string, unknown> | null) ?? {};
    const rest = Number(data.amount) - charged;
    if (estimate.daily_free !== true || !(rest > 0)) return;
    await grantCredits({
      userId: String(data.user_id),
      amount: -rest,
      kind: "admin_adjust",
      idempotencyKey: `video_daily_free_rest:${holdId}`,
      reference: { service: FACESTUDIO_V_SERVICE, reason: "daily_free_video_rest", hold_id: holdId },
    });
  } catch (err: unknown) {
    console.error("[facestudio-v] daily free trim failed:", err instanceof Error ? err.message : err);
  }
}
