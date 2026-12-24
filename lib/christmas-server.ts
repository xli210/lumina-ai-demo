import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { grantCredits, hasEverPurchased } from "@/lib/credits-server";
import { claimKeysFromRequest, getFreeClaimOutcome, IP_WINDOW_DAYS, isAllowedOutcome } from "@/lib/free-claim";
import {
  CHRISTMAS_CAMPAIGN,
  CHRISTMAS_CAP,
  CHRISTMAS_CREDITS,
  CHRISTMAS_ENDS_AT,
  christmasGiftKey,
  christmasOn,
  type ChristmasReason,
  type ChristmasState,
} from "@/lib/christmas";

/**
 * The Christmas 2026 gift (lib/christmas.ts): 200 credits, once per account.
 *
 * Who may claim (owner, 2026-12-23: "薅羊毛账户没办法参加这个活动"):
 *   - an account that has bought credits, unless its free credits were ever cleared for farming;
 *   - any other account only if its free sign-up claim was allowed (granted or grandfathered: the
 *     same device, network and email rules as the welcome credits, lib/free-claim.ts), it was never
 *     farm-cleared, and no other account got the gift from the same browser, from the same network
 *     within IP_WINDOW_DAYS, from the device its account was opened on, or from its watched email
 *     family (lib/farm-rules.ts watchFamily).
 * At most CHRISTMAS_CAP gifts in all.
 *
 * The grant is a `promo` ledger row keyed `xmas-2026:<user>` (one per account, a retry is a no-op).
 * Its reference keeps the hashed keys the checks above compare (never a raw IP or cookie) and
 * expires_at, for taking back what is left unspent after 1 January.
 */

export type Admin = ReturnType<typeof createAdminClient>;

async function alreadyClaimed(supabase: Admin, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("id")
    .eq("user_id", userId)
    .eq("idempotency_key", christmasGiftKey(userId))
    .limit(1);
  if (error) throw new Error(`christmas lookup failed: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

export async function farmCleared(supabase: Admin, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("id")
    .eq("user_id", userId)
    .like("idempotency_key", "farm-clear%")
    .limit(1);
  if (error) throw new Error(`farm-clear lookup failed: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

async function claimedCount(supabase: Admin): Promise<number> {
  const { count, error } = await supabase
    .from("credit_ledger")
    .select("id", { count: "exact", head: true })
    .like("idempotency_key", `${CHRISTMAS_CAMPAIGN}:%`);
  if (error) throw new Error(`christmas count failed: ${error.message}`);
  return count ?? 0;
}

/** Another account's gift already carries this value under reference->>field (optionally only recently). */
async function giftWith(supabase: Admin, field: string, value: string, sinceMs?: number): Promise<boolean> {
  let q = supabase
    .from("credit_ledger")
    .select("id")
    .like("idempotency_key", `${CHRISTMAS_CAMPAIGN}:%`)
    .eq(`reference->>${field}`, value);
  if (sinceMs) q = q.gte("created_at", new Date(sinceMs).toISOString());
  const { data, error } = await q.limit(1);
  if (error) throw new Error(`christmas ${field} lookup failed: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

export interface SignupClaim {
  device_hash: string | null;
  watch_family: string | null;
}

export async function signupClaim(supabase: Admin, userId: string): Promise<SignupClaim> {
  const { data, error } = await supabase
    .from("free_credit_claims")
    .select("device_hash, watch_family")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    // 42703: watch_family missing (migration 031 not applied): fall back to the device only.
    if (error.code === "42703" || error.code === "PGRST204") {
      const r = await supabase.from("free_credit_claims").select("device_hash").eq("user_id", userId).maybeSingle();
      return { device_hash: (r.data as { device_hash?: string } | null)?.device_hash ?? null, watch_family: null };
    }
    throw new Error(`signup claim lookup failed: ${error.message}`);
  }
  const row = data as Partial<SignupClaim> | null;
  return { device_hash: row?.device_hash ?? null, watch_family: row?.watch_family ?? null };
}

interface Check {
  ok: boolean;
  reason: ChristmasReason | null;
  reference?: Record<string, unknown>;
}

async function check(userId: string, now: number): Promise<Check> {
  if (!christmasOn(now)) return { ok: false, reason: "not_on" };
  const supabase = createAdminClient();
  if (await alreadyClaimed(supabase, userId)) return { ok: false, reason: "claimed" };
  if (await farmCleared(supabase, userId)) return { ok: false, reason: "not_eligible" };

  const paid = await hasEverPurchased(userId);
  const keys = await claimKeysFromRequest();
  const signup = await signupClaim(supabase, userId);

  if (!paid) {
    const outcome = await getFreeClaimOutcome(userId);
    if (!outcome || !isAllowedOutcome(outcome)) return { ok: false, reason: "not_eligible" };
    if (keys.deviceHash && (await giftWith(supabase, "device", keys.deviceHash))) return { ok: false, reason: "not_eligible" };
    if (signup.device_hash && (await giftWith(supabase, "signup_device", signup.device_hash)))
      return { ok: false, reason: "not_eligible" };
    if (keys.ipHash && (await giftWith(supabase, "ip", keys.ipHash, now - IP_WINDOW_DAYS * 86_400_000)))
      return { ok: false, reason: "not_eligible" };
    if (signup.watch_family && (await giftWith(supabase, "family", signup.watch_family))) return { ok: false, reason: "not_eligible" };
  }

  if ((await claimedCount(supabase)) >= CHRISTMAS_CAP) return { ok: false, reason: "sold_out" };

  return {
    ok: true,
    reason: null,
    reference: {
      campaign: CHRISTMAS_CAMPAIGN,
      expires_at: new Date(CHRISTMAS_ENDS_AT).toISOString(),
      paid_account: paid,
      ...(keys.deviceHash ? { device: keys.deviceHash } : {}),
      ...(keys.ipHash ? { ip: keys.ipHash } : {}),
      ...(signup.device_hash ? { signup_device: signup.device_hash } : {}),
      ...(signup.watch_family ? { family: signup.watch_family } : {}),
    },
  };
}

/** What the claim button shows for this account. A failed check shows nothing claimable (never a false "you can"). */
export async function getChristmasState(userId: string, now: number = Date.now()): Promise<ChristmasState> {
  try {
    const c = await check(userId, now);
    return { on: christmasOn(now), signed_in: true, claimed: c.reason === "claimed", available: c.ok, reason: c.reason };
  } catch (err: unknown) {
    console.error("[christmas] state failed:", err instanceof Error ? err.message : err);
    return { on: christmasOn(now), signed_in: true, claimed: false, available: false, reason: "error" };
  }
}

/** Claim the gift. Checks again at the moment of the claim; the ledger key makes a second claim a no-op. */
export async function claimChristmas(userId: string, now: number = Date.now()): Promise<ChristmasState & { credits?: number; balance?: number }> {
  const c = await check(userId, now);
  if (!c.ok) return { on: christmasOn(now), signed_in: true, claimed: c.reason === "claimed", available: false, reason: c.reason };
  const r = await grantCredits({
    userId,
    amount: CHRISTMAS_CREDITS,
    kind: "promo",
    idempotencyKey: christmasGiftKey(userId),
    reference: c.reference,
  });
  return { on: true, signed_in: true, claimed: true, available: false, reason: "claimed", credits: CHRISTMAS_CREDITS, balance: r.balance };
}
