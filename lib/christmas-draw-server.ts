import "server-only";

import { randomInt } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { grantCredits, hasEverPurchased } from "@/lib/credits-server";
import { claimKeysFromRequest, getFreeClaimOutcome, isAllowedOutcome } from "@/lib/free-claim";
import { CHRISTMAS_ENDS_AT } from "@/lib/christmas";
import { farmCleared, signupClaim, type Admin } from "@/lib/christmas-server";
import {
  DRAW_CAMPAIGN,
  DRAW_POOLS,
  drawDayPattern,
  drawKey,
  drawOn,
  pickPrize,
  ptDay,
  type DrawPoolId,
  type DrawReason,
  type DrawState,
} from "@/lib/christmas-draw";

/**
 * The Christmas daily draw (lib/christmas-draw.ts).
 *
 * Who may draw (owner: only non-farm accounts):
 *   - an account that has bought credits ("paid" pool), unless its free credits were ever cleared for farming;
 *   - any other account ("free" pool) only if its free sign-up claim was allowed (granted or grandfathered, the
 *     same device, network and email rules as the welcome credits, lib/free-claim.ts), it was never farm-cleared,
 *     and no other account has drawn today from the same browser, the same network, the device its account was
 *     opened on, or its watched email family.
 *
 * The prize is a `promo` ledger row keyed `xmas-draw-2026:<PT day>:<user>`. credit_grant locks the account row
 * before it checks the key, so a double click or two tabs can never win twice in a day. The prize is drawn on the
 * server with crypto.randomInt; the page only shows it. The reference keeps the pool, the day, expires_at (for
 * taking back what is left after Jan 1) and the hashed keys the checks compare (never a raw IP or cookie).
 *
 * The daily budget is read just before the grant. Two draws in the same instant can both see the same remainder,
 * so a pool can go over its day by at most one prize in that rare case; it never refuses a fair draw for it.
 */

interface TodayRow {
  amount: number;
  pool: DrawPoolId | null;
}

async function todaysDraw(supabase: Admin, userId: string, day: string): Promise<TodayRow | null> {
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("amount, reference")
    .eq("user_id", userId)
    .eq("idempotency_key", drawKey(day, userId))
    .limit(1);
  if (error) throw new Error(`draw lookup failed: ${error.message}`);
  const row = data?.[0] as { amount: number; reference: { pool?: DrawPoolId } | null } | undefined;
  return row ? { amount: Number(row.amount) || 0, pool: row.reference?.pool ?? null } : null;
}

async function givenToday(supabase: Admin, pool: DrawPoolId, day: string): Promise<number> {
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("amount")
    .like("idempotency_key", drawDayPattern(day))
    .eq("reference->>pool", pool);
  if (error) throw new Error(`draw budget failed: ${error.message}`);
  return (data ?? []).reduce((s, r) => s + (Number((r as { amount: number }).amount) || 0), 0);
}

/** Another account has drawn today with this value under reference->>field. */
async function drawnTodayWith(supabase: Admin, day: string, field: string, value: string, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("id")
    .like("idempotency_key", drawDayPattern(day))
    .eq(`reference->>${field}`, value)
    .neq("user_id", userId)
    .limit(1);
  if (error) throw new Error(`draw ${field} lookup failed: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

interface Check {
  ok: boolean;
  reason: DrawReason | null;
  pool: DrawPoolId | null;
  today: number | null;
  remaining?: number;
  reference?: Record<string, unknown>;
}

async function check(userId: string, now: number): Promise<Check> {
  if (!drawOn(now)) return { ok: false, reason: "not_on", pool: null, today: null };
  const day = ptDay(now);
  const supabase = createAdminClient();

  const mine = await todaysDraw(supabase, userId, day);
  if (mine) return { ok: false, reason: "drawn", pool: mine.pool, today: mine.amount };
  if (await farmCleared(supabase, userId)) return { ok: false, reason: "not_eligible", pool: null, today: null };

  const paid = await hasEverPurchased(userId);
  const pool: DrawPoolId = paid ? "paid" : "free";
  const keys = await claimKeysFromRequest();
  const signup = await signupClaim(supabase, userId);

  if (!paid) {
    const outcome = await getFreeClaimOutcome(userId);
    const refuse: Check = { ok: false, reason: "not_eligible", pool: null, today: null };
    if (!outcome || !isAllowedOutcome(outcome)) return refuse;
    if (keys.deviceHash && (await drawnTodayWith(supabase, day, "device", keys.deviceHash, userId))) return refuse;
    if (signup.device_hash && (await drawnTodayWith(supabase, day, "signup_device", signup.device_hash, userId))) return refuse;
    if (keys.ipHash && (await drawnTodayWith(supabase, day, "ip", keys.ipHash, userId))) return refuse;
    if (signup.watch_family && (await drawnTodayWith(supabase, day, "family", signup.watch_family, userId))) return refuse;
  }

  const p = DRAW_POOLS[pool];
  const remaining = p.daily - (await givenToday(supabase, pool, day));
  const smallest = Math.min(...p.prizes.map((x) => x.credits));
  if (remaining < smallest) return { ok: false, reason: "empty", pool, today: null };

  return {
    ok: true,
    reason: null,
    pool,
    today: null,
    remaining,
    reference: {
      campaign: DRAW_CAMPAIGN,
      day,
      pool,
      expires_at: new Date(CHRISTMAS_ENDS_AT).toISOString(),
      paid_account: paid,
      ...(keys.deviceHash ? { device: keys.deviceHash } : {}),
      ...(keys.ipHash ? { ip: keys.ipHash } : {}),
      ...(signup.device_hash ? { signup_device: signup.device_hash } : {}),
      ...(signup.watch_family ? { family: signup.watch_family } : {}),
    },
  };
}

function toState(c: Check, now: number): DrawState {
  return { on: drawOn(now), signed_in: true, pool: c.pool, available: c.ok, reason: c.reason, today: c.today, day: ptDay(now) };
}

/** What the draw shows for this account. A failed check shows nothing drawable (never a false "you can"). */
export async function getDrawState(userId: string, now: number = Date.now()): Promise<DrawState> {
  try {
    return toState(await check(userId, now), now);
  } catch (err: unknown) {
    console.error("[christmas-draw] state failed:", err instanceof Error ? err.message : err);
    return { on: drawOn(now), signed_in: true, pool: null, available: false, reason: "error", today: null, day: ptDay(now) };
  }
}

/** Draw today's prize. Checks again at the moment of the draw; the ledger key makes a second draw that day a no-op. */
export async function drawChristmas(userId: string, now: number = Date.now()): Promise<DrawState & { balance?: number }> {
  const c = await check(userId, now);
  if (!c.ok || !c.pool || c.remaining === undefined) return toState(c, now);
  const prize = pickPrize(DRAW_POOLS[c.pool], randomInt(0, 1_000_000) / 1_000_000, c.remaining);
  if (prize <= 0) return toState({ ok: false, reason: "empty", pool: c.pool, today: null }, now);
  const day = ptDay(now);
  const r = await grantCredits({ userId, amount: prize, kind: "promo", idempotencyKey: drawKey(day, userId), reference: c.reference });
  // Not applied: another request of this account drew a moment earlier. Show the prize that was really given.
  const won = r.applied ? prize : (await todaysDraw(createAdminClient(), userId, day))?.amount ?? prize;
  return { on: true, signed_in: true, pool: c.pool, available: false, reason: "drawn", today: won, day, balance: r.balance };
}
