import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { RecentPurchase } from "@/lib/credit-packs";
import { longestWindowDays, topUpAllowed, type TopUpLimit } from "@/lib/free-topup";
import { createClient as createSessionClient } from "@/lib/supabase/server";
import {
  claimFreeCredits,
  getFreeClaimOutcome,
  isAllowedOutcome,
} from "@/lib/free-claim";
import {
  DEFAULT_HOLD_TTL_SECONDS,
  SIGNUP_GRANT_CREDITS,
  isCreditEntryKind,
  isCreditHoldStatus,
  signupGrantKey,
  type CreditAccountState,
  type CreditCaptureResult,
  type CreditEntryKind,
  type CreditHoldResult,
  type CreditHoldStatus,
  type CreditLedgerEntry,
  type CreditMutationResult,
} from "@/lib/credits";
import type {
  CreditDailyRow,
  CreditSummary,
  CreditTopUser,
} from "@/lib/credit-analytics";

/**
 * Typed surface over the credit RPCs in scripts/010_create_credit_functions.sql.
 *
 * The mutation functions go through the service-role client, because those
 * RPCs are granted to `service_role` only — a signed-in user calling
 * `credit_grant` directly would be minting money, so the grant was revoked
 * from `authenticated` in that migration.
 *
 * The analytics functions are the deliberate exception and use the caller's
 * own session, because `is_admin()` resolves the user through `auth.uid()`,
 * which is NULL for the service role. See the note above them.
 *
 * Callers are responsible for having authenticated the user first and
 * passing a trusted user id, exactly like the existing
 * `increment_demo_usage` path in app/api/demos/open/route.ts.
 */

/** How many abandoned holds one sweeper run will free. */
const SWEEP_BATCH_LIMIT = 500;

/** Default reporting window for the admin dashboard. */
const ANALYTICS_WINDOW_DAYS = 30;

/** How many accounts the admin dashboard ranks. */
const ANALYTICS_TOP_USERS = 25;

/** Statement page size when a caller does not ask for one. */
const LEDGER_PAGE_SIZE = 25;

/** Hard ceiling on a caller-supplied statement page size. */
const LEDGER_PAGE_LIMIT = 100;

/**
 * The RPCs return jsonb, which the Supabase client hands back as `any`.
 * Reading it through a Map rather than by index keeps the accessors off the
 * prototype chain, so a key like `__proto__` in a payload cannot resolve to
 * anything.
 */
function asFields(value: unknown): Map<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return new Map(Object.entries(value));
  }
  throw new Error("Credit RPC returned an unexpected payload");
}

function num(fields: ReadonlyMap<string, unknown>, key: string): number {
  const raw = fields.get(key);
  return typeof raw === "number" ? raw : 0;
}

function flag(fields: ReadonlyMap<string, unknown>, key: string): boolean {
  return fields.get(key) === true;
}

function str(
  fields: ReadonlyMap<string, unknown>,
  key: string
): string | undefined {
  const raw = fields.get(key);
  return typeof raw === "string" ? raw : undefined;
}

function toAccountState(
  source: ReadonlyMap<string, unknown>
): CreditAccountState {
  return {
    user_id: str(source, "user_id") ?? "",
    balance: num(source, "balance"),
    held: num(source, "held"),
    available: num(source, "available"),
    lifetime_purchased: num(source, "lifetime_purchased"),
    lifetime_spent: num(source, "lifetime_spent"),
  };
}

/* ------------------------------------------------------------------ */
/* Reads                                                               */
/* ------------------------------------------------------------------ */

/**
 * Current balance. Returns a zeroed state for users who have never had a
 * credit account row, which is every user until their first grant.
 */
export async function getCreditAccount(
  userId: string
): Promise<CreditAccountState> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_accounts")
    .select("user_id, balance, held, lifetime_purchased, lifetime_spent")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(`Failed to read credit account: ${error.message}`);

  if (!data) {
    return {
      user_id: userId,
      balance: 0,
      held: 0,
      available: 0,
      lifetime_purchased: 0,
      lifetime_spent: 0,
    };
  }

  const row = asFields(data);
  return {
    ...toAccountState(row),
    user_id: userId,
    available: num(row, "balance") - num(row, "held"),
  };
}

function toLedgerEntry(
  source: ReadonlyMap<string, unknown>
): CreditLedgerEntry {
  const kind = source.get("kind");
  if (!isCreditEntryKind(kind)) {
    throw new Error(`Ledger row ${num(source, "id")} has an unknown kind`);
  }

  const reference = source.get("reference");
  const isPlainObject =
    typeof reference === "object" &&
    reference !== null &&
    !Array.isArray(reference);

  return {
    id: num(source, "id"),
    amount: num(source, "amount"),
    kind,
    balance_after: num(source, "balance_after"),
    hold_id: str(source, "hold_id") ?? null,
    reference: isPlainObject
      ? Object.fromEntries(asFields(reference))
      : {},
    created_at: str(source, "created_at") ?? "",
  };
}

/**
 * One page of a user's statement, newest first.
 *
 * Reads the ledger rather than summing it: `balance_after` on each row is
 * what makes a statement auditable line by line.
 */
export async function listCreditLedger(params: {
  userId: string;
  limit?: number;
  before?: number;
}): Promise<CreditLedgerEntry[]> {
  const limit = Math.min(
    Math.max(params.limit ?? LEDGER_PAGE_SIZE, 1),
    LEDGER_PAGE_LIMIT
  );

  const supabase = createAdminClient();
  let query = supabase
    .from("credit_ledger")
    .select("id, amount, kind, balance_after, hold_id, reference, created_at")
    .eq("user_id", params.userId)
    .order("id", { ascending: false })
    .limit(limit);

  if (params.before !== undefined) {
    query = query.lt("id", params.before);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to read credit ledger: ${error.message}`);

  return (data ?? []).map((row) => toLedgerEntry(asFields(row)));
}

/**
 * A reservation, looked up by the upstream job id it was attached to.
 *
 * This is how a metered service answers "whose job is this?". The row
 * survives settlement, so it keeps authorising downloads of a finished
 * result, and the partial unique index on (service, job_ref) in migration
 * 009 guarantees at most one match.
 */
export interface CreditHoldRecord {
  id: string;
  user_id: string;
  amount: number;
  status: CreditHoldStatus;
  service: string;
  job_ref: string | null;
  created_at: string;
  /** What was recorded when the hold was made (price version, watermark, ...). Only findHoldByJobRef fills it. */
  estimate?: Record<string, unknown>;
}

/**
 * How many of this user's reservations for a service are still open.
 *
 * Metered GPU work needs a concurrency cap: every open hold is a job burning
 * real compute, and without a ceiling one account can occupy the whole pool.
 * Counting open holds is the cap, since a hold exists for exactly the window
 * a job is running.
 */
export async function countOpenHolds(
  service: string,
  userId: string
): Promise<number> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from("credit_holds")
    .select("id", { head: true, count: "exact" })
    .eq("service", service)
    .eq("user_id", userId)
    .eq("status", "open");

  if (error) throw new Error(`Failed to count open holds: ${error.message}`);
  return count ?? 0;
}

export async function findHoldByJobRef(
  service: string,
  jobRef: string
): Promise<CreditHoldRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_holds")
    .select("id, user_id, amount, status, service, job_ref, created_at, estimate")
    .eq("service", service)
    .eq("job_ref", jobRef)
    .maybeSingle();

  if (error) throw new Error(`Failed to look up hold: ${error.message}`);
  if (!data) return null;

  const row = asFields(data);
  const status = row.get("status");
  if (!isCreditHoldStatus(status)) {
    throw new Error(`Hold ${str(row, "id") ?? "?"} has an unknown status`);
  }

  const rawEstimate = row.get("estimate");
  return {
    id: str(row, "id") ?? "",
    user_id: str(row, "user_id") ?? "",
    amount: num(row, "amount"),
    status,
    service: str(row, "service") ?? "",
    job_ref: str(row, "job_ref") ?? null,
    created_at: str(row, "created_at") ?? "",
    estimate:
      typeof rawEstimate === "object" && rawEstimate !== null && !Array.isArray(rawEstimate)
        ? (rawEstimate as Record<string, unknown>)
        : {},
  };
}

/**
 * Has this person ever bought credits? Only a `purchase` counts: signup grants,
 * free top-ups, promos and admin adjustments do not. A volume bonus is always
 * attached to a purchase, so it needs no check of its own. Used by the
 * watermark policies of both Face Studio Online and Video FaceSwap Online.
 */
export async function hasEverPurchased(userId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("id")
    .eq("user_id", userId)
    .eq("kind", "purchase")
    .limit(1);
  if (error) throw new Error(`Failed to read purchases: ${error.message}`);
  return (data?.length ?? 0) > 0;
}

/**
 * Credit packs bought since a moment, bonus included, leaving out any payment that was reversed.
 * Grouped on the payment intent in the idempotency key (see the key builders in lib/credits.ts).
 */
export async function recentCreditPurchases(userId: string, since: Date): Promise<RecentPurchase[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("credit_ledger")
    .select("amount, kind, reference, idempotency_key, created_at")
    .eq("user_id", userId)
    .in("kind", ["purchase", "bonus", "reversal"])
    .like("idempotency_key", "stripe:%")
    .gte("created_at", since.toISOString());
  if (error) throw new Error(`Failed to read purchases: ${error.message}`);

  const byIntent = new Map<string, { purchase?: RecentPurchase; bonus: number; reversed: boolean }>();
  for (const row of data ?? []) {
    const intent = String(row.idempotency_key).split(":")[1];
    const entry = byIntent.get(intent) ?? { bonus: 0, reversed: false };
    byIntent.set(intent, entry);
    const reference = (row.reference ?? {}) as Record<string, unknown>;
    const amount = Number(row.amount);
    if (row.kind === "reversal") entry.reversed = true;
    else if (row.kind === "bonus") entry.bonus += amount;
    else
      entry.purchase = {
        packId: String(reference.pack_id ?? "unknown"),
        paidCents: Number(reference.amount_total ?? amount),
        credits: amount,
        at: new Date(String(row.created_at)).getTime(),
      };
  }

  const purchases: RecentPurchase[] = [];
  for (const { purchase, bonus, reversed } of byIntent.values()) {
    if (purchase && !reversed) purchases.push({ ...purchase, credits: purchase.credits + bonus });
  }
  return purchases;
}

/* ------------------------------------------------------------------ */
/* Writes                                                             */
/* ------------------------------------------------------------------ */

/**
 * Add credits.
 *
 * `idempotencyKey` must be derived from the thing that caused the grant
 * (see the key builders in lib/credits.ts), never generated per call —
 * that is what makes a Stripe redelivery or a retried request a no-op
 * instead of a second grant.
 */
export async function grantCredits(params: {
  userId: string;
  amount: number;
  kind: CreditEntryKind;
  idempotencyKey: string;
  reference?: Record<string, unknown>;
}): Promise<CreditMutationResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_grant", {
    p_user_id: params.userId,
    p_amount: params.amount,
    p_kind: params.kind,
    p_idempotency_key: params.idempotencyKey,
    p_reference: params.reference ?? {},
  });

  if (error) throw new Error(`credit_grant failed: ${error.message}`);

  const row = asFields(data);
  return {
    ...toAccountState(row),
    applied: flag(row, "applied"),
    ledger_id: num(row, "ledger_id"),
  };
}

/**
 * Give an account its one-off welcome credits if it has not had them.
 *
 * Done lazily on first read instead of in the signup trigger so the users
 * who registered before credits existed are covered by the same code path.
 * The pre-check is only there to keep an ordinary balance read off the
 * write path — `credit_grant` takes a row lock before it checks its own
 * idempotency key, and correctness still rests on that key, not on this.
 *
 * The grant is free money, so it is also the thing a person with several
 * accounts collects several times. Before paying it out we ask
 * `free_credit_claim` whether this device or network has already claimed
 * (lib/free-claim.ts). A refused account gets nothing here and is remembered
 * as refused, so it is not asked again on every balance read.
 *
 * If that check cannot run, the grant goes ahead: an outage in the abuse
 * check must not take free credits, or the whole product, away from everyone.
 */
export async function ensureSignupGrant(
  userId: string
): Promise<CreditAccountState> {
  const idempotencyKey = signupGrantKey(userId);
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("credit_ledger")
    .select("id")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to check signup grant: ${error.message}`);
  }

  if (data) return getCreditAccount(userId);

  // A new account (no welcome grant yet, granted or refused below): note where it first came from.
  const { recordFirstTouch } = await import("@/lib/first-touch-server");
  await recordFirstTouch(userId);

  try {
    const prior = await getFreeClaimOutcome(userId);
    if (prior && !isAllowedOutcome(prior)) return getCreditAccount(userId);

    const outcome = prior ?? (await claimFreeCredits(userId));
    // null means the limit is not active yet (migration 015 not applied).
    if (outcome !== null && !isAllowedOutcome(outcome)) {
      return getCreditAccount(userId);
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[credits] free-claim check failed, granting anyway:", message);
  }

  const granted = await grantCredits({
    userId,
    amount: SIGNUP_GRANT_CREDITS,
    kind: "signup_grant",
    idempotencyKey,
    reference: { reason: "welcome_grant" },
  });

  // A new account that came through an invite link is linked to its inviter
  // now, and only now: an account refused free credits above never gets here.
  if (granted.applied) {
    const { recordReferralForNewAccount } = await import("@/lib/referral-server");
    await recordReferralForNewAccount(userId);
  }
  return granted;
}

/**
 * May this account receive free credits (the daily top-up)?
 *
 *   - An account that has bought credits always may. Whoever paid is not
 *     farming, and it is the way out for a real person who shares a network
 *     with someone who already claimed.
 *   - Otherwise the verdict recorded by `free_credit_claim` decides.
 *   - An account with no verdict that already holds welcome credits was
 *     created before the limit existed. It is recorded as grandfathered, so
 *     it keeps its allowance but cannot be used to claim twice on one device.
 *
 * Fails open, for the reason given on `ensureSignupGrant`.
 */
async function isFreeEligible(
  userId: string,
  account: CreditAccountState
): Promise<boolean> {
  if (account.lifetime_purchased > 0) return true;

  try {
    const recorded = await getFreeClaimOutcome(userId);
    if (recorded) return isAllowedOutcome(recorded);

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("credit_ledger")
      .select("id")
      .eq("idempotency_key", signupGrantKey(userId))
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return true; // no welcome grant either: nothing to compare against

    const outcome = await claimFreeCredits(userId, { grandfather: true });
    return outcome === null || isAllowedOutcome(outcome);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[credits] free-eligibility check failed, allowing:", message);
    return true;
  }
}

/**
 * When this account was last topped up, within the last `days` days, as
 * millisecond timestamps; null if that could not be read.
 *
 * Read from the ledger rather than a separate counter, for the reason the
 * top-up is a `promo` grant at all: one source of truth, visible on the user's
 * statement. The top-up's idempotency key starts with `allowance:`.
 */
async function recentTopUpTimes(userId: string, days: number): Promise<number[] | null> {
  try {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("credit_ledger")
      .select("created_at")
      .eq("user_id", userId)
      .eq("kind", "promo")
      .like("idempotency_key", "allowance:%")
      .gte("created_at", since)
      .limit(200);
    if (error) throw new Error(error.message);
    return (data ?? [])
      .map((row) => Date.parse(String((row as { created_at: unknown }).created_at)))
      .filter((t) => Number.isFinite(t));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[credits] could not read recent top-ups:", message);
    return null;
  }
}

/**
 * Top an account up to a free allowance, within `limits` (each: at most `max`
 * top-ups in any rolling `days` days), and never twice in one UTC day.
 *
 * Deliberately a `promo` grant rather than a parallel quota counter, so a
 * free render is indistinguishable from a paid one everywhere downstream:
 * the same reservation protects the GPU, a failure refunds by the same path,
 * ownership resolves through the same hold, and the user sees the allowance
 * as a line on their statement instead of an invisible counter.
 *
 * Tops *up to* `amount`, never adds to it. Adding would let an allowance
 * accumulate across idle days into a balance nobody paid for; topping up
 * bounds the free tier at `amount` per top-up no matter how long an account
 * sits unused. An account already above the line gets nothing, and
 * `credit_grant` rejects a zero amount, so that case must not call it.
 *
 * The limit applies only to accounts that have never bought credits. Someone
 * who has paid keeps a top-up whenever they run low: the free tier is for
 * trying the product, and the people it should not be rationing are the ones
 * who have shown they will pay. If the count cannot be read, nothing is
 * granted: a free grant is the one thing that is safe to skip.
 *
 * The date in the idempotency key is what makes it once-daily.
 */
export async function ensureDailyAllowance(params: {
  userId: string;
  amount: number;
  /** Distinguishes one service's allowance from another's. */
  service: string;
  /** UTC date as YYYY-MM-DD. */
  day: string;
  /** Rate limits for an account that has never bought; all must hold. */
  limits?: readonly TopUpLimit[];
  /** No top-up at all for an account that has never bought credits. */
  paidOnly?: boolean;
}): Promise<CreditAccountState> {
  const account = await getCreditAccount(params.userId);
  if (account.available >= params.amount) return account;
  if (params.paidOnly && account.lifetime_purchased === 0) return account;
  if (!(await isFreeEligible(params.userId, account))) return account;

  if (account.lifetime_purchased === 0 && params.limits && params.limits.length > 0) {
    const times = await recentTopUpTimes(params.userId, longestWindowDays(params.limits));
    if (times === null || !topUpAllowed(times, params.limits, Date.now())) return account;
  }

  return grantCredits({
    userId: params.userId,
    amount: params.amount - account.available,
    kind: "promo",
    idempotencyKey: `allowance:${params.service}:${params.userId}:${params.day}`,
    reference: {
      reason: "daily_free_allowance",
      service: params.service,
      day: params.day,
      topped_up_to: params.amount,
    },
  });
}

/**
 * Reserve credits before starting async work.
 *
 * Check `ok` before doing anything upstream: a false value means the user
 * cannot afford the job, and `shortfall` is how many credits short they are
 * — the number the 402 response should quote.
 */
export async function holdCredits(params: {
  userId: string;
  amount: number;
  service: string;
  jobRef?: string;
  ttlSeconds?: number;
  estimate?: Record<string, unknown>;
}): Promise<CreditHoldResult> {
  const first = await tryHold(params);
  if (first.ok || first.reason !== "insufficient_credits") return first;

  // Auto top-up is otherwise only noticed when a job settles (captureHold). A balance already too
  // low to start a job never gets there, so someone who turned it on was still stopped and had to
  // buy by hand (seen 2026-11-06). Try it here, under the same threshold and limits (and, for a
  // Terms 1.8+ consent, also when this job needs more than the balance and one pack covers it; a
  // balance just above the threshold stopped a video buyer for good, seen 2026-12-06), and reserve
  // again once if it added credits. Otherwise the 402 stands, saying why no top-up was bought.
  const { autoRechargeForJob } = await import("@/lib/auto-recharge");
  // What credit_hold measured, from its own two numbers, so a missing field can never read as 0.
  if (first.required === undefined || first.shortfall === undefined) return first;
  const available = first.required - first.shortfall;
  if (first.required <= 0 || first.shortfall <= 0 || available < 0) return first;
  const outcome = await autoRechargeForJob(params.userId, available, first.required);
  if (outcome.status !== "added") return { ...first, autoTopUp: outcome };
  return tryHold(params);
}

async function tryHold(params: {
  userId: string;
  amount: number;
  service: string;
  jobRef?: string;
  ttlSeconds?: number;
  estimate?: Record<string, unknown>;
}): Promise<CreditHoldResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_hold", {
    p_user_id: params.userId,
    p_amount: params.amount,
    p_service: params.service,
    p_job_ref: params.jobRef ?? null,
    p_ttl_seconds: params.ttlSeconds ?? DEFAULT_HOLD_TTL_SECONDS,
    p_estimate: params.estimate ?? {},
  });

  if (error) throw new Error(`credit_hold failed: ${error.message}`);

  const row = asFields(data);
  const reason = str(row, "reason");
  return {
    ...toAccountState(row),
    ok: flag(row, "ok"),
    applied: flag(row, "applied"),
    hold_id: str(row, "hold_id"),
    reason: reason === "insufficient_credits" ? reason : undefined,
    required: num(row, "required"),
    shortfall: num(row, "shortfall"),
  };
}

/**
 * Record the upstream job id against a hold, once the gateway has issued
 * one. Reserving happens first so an unaffordable job never reaches the
 * gateway at all.
 */
export async function attachJobToHold(
  holdId: string,
  jobRef: string
): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_hold_attach_job", {
    p_hold_id: holdId,
    p_job_ref: jobRef,
  });

  if (error) throw new Error(`credit_hold_attach_job failed: ${error.message}`);
  return flag(asFields(data), "ok");
}

/**
 * Settle a hold at the metered cost.
 *
 * `actualAmount` above what was reserved is clamped by the SQL function —
 * the user was quoted an estimate, so the difference is absorbed rather
 * than billed — and the uncapped figure is written to the ledger reference
 * so pricing can be recalibrated against it.
 */
export async function captureHold(params: {
  holdId: string;
  actualAmount: number;
  reference?: Record<string, unknown>;
}): Promise<CreditCaptureResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_capture", {
    p_hold_id: params.holdId,
    p_actual_amount: params.actualAmount,
    p_reference: params.reference ?? {},
  });

  if (error) throw new Error(`credit_capture failed: ${error.message}`);

  const row = asFields(data);
  const result = {
    ...toAccountState(row),
    ok: flag(row, "ok"),
    applied: flag(row, "applied"),
    charged: num(row, "charged"),
    ledger_id: num(row, "ledger_id"),
  };

  // Every job that costs credits ends here, so this is where a low balance is noticed. Only a
  // capture that actually took credits can have lowered it; a replay cannot. Imported when needed
  // because lib/auto-recharge.ts grants credits through this file.
  if (result.ok && result.applied && result.user_id) {
    const { maybeAutoRecharge } = await import("@/lib/auto-recharge");
    await maybeAutoRecharge(result.user_id, result.available);
  }

  return result;
}

/**
 * Return a reservation in full and charge nothing. This is the correct
 * response to any failed, cancelled or timed-out job — a render that did
 * not produce a file is not billable.
 */
export async function releaseHold(
  holdId: string,
  reason: string
): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_release", {
    p_hold_id: holdId,
    p_reason: reason,
    p_status: "released",
  });

  if (error) throw new Error(`credit_release failed: ${error.message}`);
  return flag(asFields(data), "ok");
}

/**
 * Claw credits back after a Stripe refund or chargeback. The balance is
 * allowed to go negative if the credits were already spent; further holds
 * then fail on their own, because available is negative too.
 */
export async function reverseCredits(params: {
  userId: string;
  amount: number;
  idempotencyKey: string;
  reference?: Record<string, unknown>;
}): Promise<CreditMutationResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_reverse", {
    p_user_id: params.userId,
    p_amount: params.amount,
    p_idempotency_key: params.idempotencyKey,
    p_reference: params.reference ?? {},
  });

  if (error) throw new Error(`credit_reverse failed: ${error.message}`);

  const row = asFields(data);
  return {
    ...toAccountState(row),
    applied: flag(row, "applied"),
    ledger_id: num(row, "ledger_id"),
  };
}

/** Sweep reservations nothing ever settled. Returns how many were freed. */
export async function releaseExpiredHolds(
  limit = SWEEP_BATCH_LIMIT
): Promise<number> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("credit_release_expired_holds", {
    p_limit: limit,
  });

  if (error) {
    throw new Error(`credit_release_expired_holds failed: ${error.message}`);
  }
  return typeof data === "number" ? data : 0;
}

/* ------------------------------------------------------------------ */
/* Admin analytics                                                     */
/* ------------------------------------------------------------------ */

/**
 * The analytics RPCs are the exception to this file's service-role rule:
 * they must be called with the *caller's own session*.
 *
 * `public.is_admin()` resolves the current user with `auth.uid()`, and
 * `auth.uid()` is NULL for the service role — it is not a user. So these
 * functions, which re-check `is_admin()` by design, raise
 * "not authorized" (42501) when reached through `createAdminClient()`,
 * however genuinely admin the human at the keyboard is.
 *
 * Migration 012 grants EXECUTE to `authenticated` precisely so this path
 * works. Do not "fix" a 42501 here by switching to the admin client; that
 * would remove the check rather than satisfy it.
 */
/** Headline credit metrics for the admin dashboard. */
export async function getCreditSummary(
  windowDays = ANALYTICS_WINDOW_DAYS
): Promise<CreditSummary> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("credit_admin_summary", {
    p_days: windowDays,
  });

  if (error) throw new Error(`credit_admin_summary failed: ${error.message}`);
  return data as CreditSummary;
}

/** Per-UTC-day series with zero-filled gaps. */
export async function getCreditDaily(
  windowDays = ANALYTICS_WINDOW_DAYS
): Promise<CreditDailyRow[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("credit_admin_daily", {
    p_days: windowDays,
  });

  if (error) throw new Error(`credit_admin_daily failed: ${error.message}`);
  return (data ?? []) as CreditDailyRow[];
}

/** Accounts ranked by lifetime spend. */
export async function getCreditTopUsers(
  limit = ANALYTICS_TOP_USERS
): Promise<CreditTopUser[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("credit_admin_top_users", {
    p_limit: limit,
  });

  if (error) throw new Error(`credit_admin_top_users failed: ${error.message}`);
  return (data ?? []) as CreditTopUser[];
}

/* ------------------------------------------------------------------ */
/* Recent orders (admin)                                               */
/* ------------------------------------------------------------------ */

export interface RecentOrder {
  ledger_id: number;
  created_at: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  pack_id: string;
  /** What the card was charged, in USD cents (0 when the reference has none). */
  paid_cents: number;
  credits: number;
  bonus_credits: number;
  /** The NanoPocket Pro extra (`:pro_bonus`) and the auto top-up extra (`:auto_bonus`), each its own ledger row. */
  pro_bonus_credits: number;
  auto_bonus_credits: number;
  payment_intent_id: string | null;
  /** Credits clawed back by a refund or chargeback against this payment. */
  reversed_credits: number;
}

/**
 * The latest credit purchases, newest first, with the account, the pack, what was
 * charged, the free bonus that came with it, and whether the money has since gone back.
 * Service-role read: call it only from a page that has already checked for an admin.
 */
export async function getRecentOrders(limit = 10): Promise<RecentOrder[]> {
  const supabase = createAdminClient();
  const { data: rows, error } = await supabase
    .from("credit_ledger")
    .select("id, user_id, amount, reference, created_at")
    .eq("kind", "purchase")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Failed to read recent orders: ${error.message}`);
  const orders = rows ?? [];
  if (orders.length === 0) return [];

  const intents = orders
    .map((r) => (r.reference as { payment_intent_id?: string } | null)?.payment_intent_id)
    .filter((x): x is string => typeof x === "string" && x.length > 0);

  const bonusByIntent = new Map<string, number>();
  const proBonusByIntent = new Map<string, number>();
  const autoBonusByIntent = new Map<string, number>();
  const reversedByIntent = new Map<string, number>();
  if (intents.length > 0) {
    const { data: bonuses } = await supabase
      .from("credit_ledger")
      .select("amount, idempotency_key")
      .in(
        "idempotency_key",
        intents.flatMap((pi) => [`stripe:${pi}:bonus`, `stripe:${pi}:pro_bonus`, `stripe:${pi}:auto_bonus`])
      );
    for (const b of bonuses ?? []) {
      const [, pi, suffix] = String(b.idempotency_key).split(":");
      const into = suffix === "pro_bonus" ? proBonusByIntent : suffix === "auto_bonus" ? autoBonusByIntent : bonusByIntent;
      if (pi) into.set(pi, Number(b.amount));
    }
    const { data: reversals } = await supabase
      .from("credit_ledger")
      .select("amount, idempotency_key")
      .eq("kind", "reversal")
      .like("idempotency_key", "stripe:%:reversal:%")
      .order("created_at", { ascending: false })
      .limit(500);
    for (const r of reversals ?? []) {
      const pi = String(r.idempotency_key).split(":")[1];
      if (pi) reversedByIntent.set(pi, (reversedByIntent.get(pi) ?? 0) + Math.abs(Number(r.amount)));
    }
  }

  const userIds = Array.from(new Set(orders.map((r) => r.user_id as string)));
  const who = new Map<string, { email: string | null; display_name: string | null }>();
  await Promise.all(
    userIds.map(async (id) => {
      const [{ data: u }, { data: p }] = await Promise.all([
        supabase.auth.admin.getUserById(id),
        supabase.from("profiles").select("display_name").eq("id", id).maybeSingle(),
      ]);
      who.set(id, { email: u?.user?.email ?? null, display_name: (p?.display_name as string | null) ?? null });
    })
  );

  return orders.map((r) => {
    const ref = (r.reference ?? {}) as { pack_id?: string; amount_total?: number; payment_intent_id?: string };
    const pi = ref.payment_intent_id ?? null;
    const w = who.get(r.user_id as string);
    return {
      ledger_id: Number(r.id),
      created_at: r.created_at as string,
      user_id: r.user_id as string,
      email: w?.email ?? null,
      display_name: w?.display_name ?? null,
      pack_id: ref.pack_id ?? "unknown",
      paid_cents: Number(ref.amount_total ?? 0),
      credits: Number(r.amount),
      bonus_credits: pi ? bonusByIntent.get(pi) ?? 0 : 0,
      pro_bonus_credits: pi ? proBonusByIntent.get(pi) ?? 0 : 0,
      auto_bonus_credits: pi ? autoBonusByIntent.get(pi) ?? 0 : 0,
      payment_intent_id: pi,
      reversed_credits: pi ? reversedByIntent.get(pi) ?? 0 : 0,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Today's spenders (admin)                                            */
/* ------------------------------------------------------------------ */

export interface TodaySpender {
  user_id: string;
  email: string | null;
  display_name: string | null;
  /** Credits spent today, before any refund. */
  spent: number;
  /** Spend entries today: one per settled job. */
  jobs: number;
  /** Credits spent today per service, largest first. */
  services: { service: string; credits: number }[];
  balance: number;
  /** Credit purchases ever, and what they charged in USD cents. */
  credit_orders: number;
  paid_cents: number;
  /** Desktop licences bought with a card (a trial or a test licence has no payment intent). */
  licences: number;
}

/** Midnight in Los Angeles today, as an instant: the day the owner reads in. */
export function startOfTodayPT(now = new Date()): Date {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZoneName: "shortOffset",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  // "GMT-8" or "GMT-7"
  const offset = Number(String(parts.timeZoneName).replace("GMT", "")) || 0;
  const sign = offset <= 0 ? "-" : "+";
  const hh = String(Math.abs(offset)).padStart(2, "0");
  return new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00${sign}${hh}:00`);
}

/**
 * Who spent the most credits since midnight PT, with whether they have ever paid: credit
 * purchases (and what they charged) and desktop licences bought with a card.
 * Service-role read: call it only from a page that has already checked for an admin.
 */
export async function getTodaySpenders(limit = 20): Promise<TodaySpender[]> {
  const supabase = createAdminClient();
  const since = startOfTodayPT().toISOString();

  const byUser = new Map<string, { spent: number; jobs: number; services: Map<string, number> }>();
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("credit_ledger")
      .select("user_id, amount, reference")
      .eq("kind", "spend")
      .gte("created_at", since)
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Failed to read today's spend: ${error.message}`);
    for (const r of data ?? []) {
      const id = r.user_id as string;
      const service = (r.reference as { service?: string } | null)?.service ?? "unattributed";
      const credits = Math.abs(Number(r.amount));
      const u = byUser.get(id) ?? { spent: 0, jobs: 0, services: new Map<string, number>() };
      u.spent += credits;
      u.jobs += 1;
      u.services.set(service, (u.services.get(service) ?? 0) + credits);
      byUser.set(id, u);
    }
    if (!data || data.length < PAGE) break;
  }

  const top = Array.from(byUser.entries())
    .sort((a, b) => b[1].spent - a[1].spent)
    .slice(0, limit);
  if (top.length === 0) return [];
  const ids = top.map(([id]) => id);

  const [{ data: purchases, error: pErr }, { data: licences, error: lErr }, { data: accounts, error: aErr }] =
    await Promise.all([
      supabase.from("credit_ledger").select("user_id, reference").eq("kind", "purchase").in("user_id", ids),
      supabase.from("licenses").select("user_id").in("user_id", ids).not("stripe_payment_intent_id", "is", null),
      supabase.from("credit_accounts").select("user_id, balance").in("user_id", ids),
    ]);
  if (pErr) throw new Error(`Failed to read purchases: ${pErr.message}`);
  if (lErr) throw new Error(`Failed to read licences: ${lErr.message}`);
  if (aErr) throw new Error(`Failed to read balances: ${aErr.message}`);

  const paid = new Map<string, { orders: number; cents: number }>();
  for (const p of purchases ?? []) {
    const id = p.user_id as string;
    const cents = Number((p.reference as { amount_total?: number } | null)?.amount_total ?? 0);
    const x = paid.get(id) ?? { orders: 0, cents: 0 };
    paid.set(id, { orders: x.orders + 1, cents: x.cents + cents });
  }
  const licenceCount = new Map<string, number>();
  for (const l of licences ?? []) {
    const id = l.user_id as string;
    licenceCount.set(id, (licenceCount.get(id) ?? 0) + 1);
  }
  const balance = new Map<string, number>((accounts ?? []).map((a) => [a.user_id as string, Number(a.balance)]));

  const who = new Map<string, { email: string | null; display_name: string | null }>();
  await Promise.all(
    ids.map(async (id) => {
      const [{ data: u }, { data: p }] = await Promise.all([
        supabase.auth.admin.getUserById(id),
        supabase.from("profiles").select("display_name").eq("id", id).maybeSingle(),
      ]);
      who.set(id, { email: u?.user?.email ?? null, display_name: (p?.display_name as string | null) ?? null });
    })
  );

  return top.map(([id, u]) => ({
    user_id: id,
    email: who.get(id)?.email ?? null,
    display_name: who.get(id)?.display_name ?? null,
    spent: u.spent,
    jobs: u.jobs,
    services: Array.from(u.services.entries())
      .map(([service, credits]) => ({ service, credits }))
      .sort((a, b) => b.credits - a.credits),
    balance: balance.get(id) ?? 0,
    credit_orders: paid.get(id)?.orders ?? 0,
    paid_cents: paid.get(id)?.cents ?? 0,
    licences: licenceCount.get(id) ?? 0,
  }));
}

/* ------------------------------------------------------------------ */
/* Stripe webhook de-duplication                                       */
/* ------------------------------------------------------------------ */

/**
 * Claim a Stripe event for processing.
 *
 * Returns false when this delivery should be acknowledged and dropped
 * because another delivery already handled it, or is handling it right now.
 * This only removes redundant work — the guarantee that a payment grants
 * credits once is the ledger's unique idempotency key, not this.
 */
export async function beginStripeEvent(params: {
  eventId: string;
  type: string;
  payload?: unknown;
}): Promise<boolean> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("stripe_event_begin", {
    p_event_id: params.eventId,
    p_type: params.type,
    p_payload: params.payload ?? null,
  });

  if (error) throw new Error(`stripe_event_begin failed: ${error.message}`);
  return data === true;
}

/**
 * Mark a claimed event finished. Passing an error message leaves the event
 * unprocessed so Stripe's next retry is allowed to try again.
 */
export async function completeStripeEvent(
  eventId: string,
  errorMessage?: string
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.rpc("stripe_event_complete", {
    p_event_id: eventId,
    p_error: errorMessage ?? null,
  });

  if (error) {
    // Never fail the webhook over bookkeeping: the work itself already
    // succeeded, and a stuck row is recoverable on the next delivery.
    console.error("[credits] stripe_event_complete failed:", error.message);
  }
}
