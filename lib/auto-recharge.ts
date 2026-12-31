import "server-only";

import type Stripe from "stripe";

import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { grantCredits } from "@/lib/credits-server";
import { stripeAutoBonusKey, stripeBonusKey, stripePaymentKey, stripeProBonusKey } from "@/lib/credits";
import { proBonusCredits } from "@/lib/pro-member";
import { proStatusOf } from "@/lib/pro-member-server";
import {
  AUTO_RECHARGE_MAX_PER_DAY,
  AUTO_RECHARGE_MAX_PER_MONTH,
  AUTO_RECHARGE_MAX_THRESHOLD,
  AUTO_RECHARGE_MAX_USD_PER_DAY,
  AUTO_RECHARGE_MAX_USD_PER_MONTH,
  autoRechargeLimitsByAmount,
  autoRechargeCoversJobs,
  autoRechargeCredits,
  autoRechargeExtraBonus,
  autoRechargeThreshold,
  findCreditPack,
  packChargeCents,
  packSaleBonusCredits,
  currentPackOffer,
} from "@/lib/credit-packs";
import { autoTopUpDue, type AutoTopUpOutcome } from "@/lib/auto-topup-note";

/**
 * Auto top-up: the opt-in that buys the same credit pack again when the balance runs low.
 *
 * The person agrees with a checkbox while buying a pack; that purchase saves the card with Stripe
 * (`setup_future_usage`) and the webhook calls `enableAutoRecharge`. After that, any job that
 * settles can call `maybeAutoRecharge`, which charges the saved card off-session for the same pack.
 *
 * What keeps it safe:
 *   - it is off unless the person asked for it, and they can turn it off on /credits at any time;
 *   - `auto_recharge_claim` (migration 018) allows one charge in 24 hours and three in 30 days,
 *     and records the attempt before the card is touched, so two jobs cannot charge twice;
 *   - a declined card, a bank asking for confirmation, or a dispute turns it off, so a problem
 *     card is never retried;
 *   - Stripe emails the receipt for every charge (`receipt_email`).
 *
 * Nothing in here throws into a job's settlement: the caller is a billing path, and a failed
 * auto top-up must never fail a job that already succeeded.
 */

export type AutoRechargeReason =
  | "user"
  | "card_declined"
  | "authentication_required"
  | "dispute"
  | "no_payment_method"
  | "other";

export interface AutoRecharge {
  packId: string;
  enabled: boolean;
  disabledReason: AutoRechargeReason | null;
  /** The terms version the person agreed to; it decides which limits apply (migration 023). */
  termsVersion: string | null;
}

const METADATA_KIND = "credit_topup";

/** A person's auto top-up setting, or null if they never turned it on. */
export async function getAutoRecharge(userId: string): Promise<AutoRecharge | null> {
  const { data, error } = await createAdminClient()
    .from("auto_recharge")
    .select("pack_id, enabled, disabled_reason, terms_version")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Failed to read auto top-up: ${error.message}`);
  if (!data) return null;
  return {
    packId: data.pack_id,
    enabled: data.enabled === true,
    disabledReason: (data.disabled_reason as AutoRechargeReason | null) ?? null,
    termsVersion: data.terms_version ?? null,
  };
}

/**
 * When `auto_recharge_claim` will next allow a charge, or null if it would allow one now. Counts the
 * attempts the way migration 023 does. Failures from before the current consent never count in the
 * last 24 hours. Under Terms 1.5 and later, the sums in dollars must leave room for the pack's price
 * ($100 a day, $1,000 in 30 days, failures from before the consent left out of both); earlier
 * consents keep the counts (1 a day, 3 in 30 days, every attempt in 30 days). Shown on /credits, so
 * that "Auto top-up is on" does not leave someone waiting for a charge the limits will not make yet.
 */
export async function autoRechargeBlockedUntil(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data: row, error: rowError } = await admin
    .from("auto_recharge")
    .select("enabled, consented_at, terms_version, pack_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (rowError) throw new Error(`Failed to read auto top-up: ${rowError.message}`);
  if (!row?.enabled) return null;

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const { data: attempts, error } = await admin
    .from("auto_recharge_attempts")
    .select("status, created_at, amount_cents")
    .eq("user_id", userId)
    .gt("created_at", new Date(now - 30 * day).toISOString())
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to read auto top-up attempts: ${error.message}`);

  const consentedAt = Date.parse(row.consented_at);
  const times = (attempts ?? []).map((a) => ({
    at: Date.parse(a.created_at),
    failed: a.status === "failed",
    cents: Number(a.amount_cents) || 0,
  }));

  if (autoRechargeLimitsByAmount(row.terms_version)) {
    const price = findCreditPack(row.pack_id)?.priceInCents ?? 0;
    const counted = times.filter((a) => !(a.failed && a.at < consentedAt));
    // Oldest first: drop attempts as they age out until what is left plus this charge fits the cap.
    const freeAt = (window: number, capCents: number) => {
      const inWindow = counted.filter((a) => a.at > now - window).sort((x, y) => x.at - y.at);
      let sum = inWindow.reduce((total, a) => total + a.cents, 0);
      let at = 0;
      for (const a of inWindow) {
        if (sum + price <= capCents) break;
        sum -= a.cents;
        at = a.at + window;
      }
      return at;
    };
    const until = Math.max(
      freeAt(day, AUTO_RECHARGE_MAX_USD_PER_DAY * 100),
      freeAt(30 * day, AUTO_RECHARGE_MAX_USD_PER_MONTH * 100)
    );
    return until > now ? new Date(until).toISOString() : null;
  }

  // Newest first: the Nth newest counted attempt is the one whose expiry frees a slot.
  const today = times.filter((a) => a.at > now - day && !(a.failed && a.at < consentedAt));
  let until = 0;
  if (today.length >= AUTO_RECHARGE_MAX_PER_DAY) until = Math.max(until, today[AUTO_RECHARGE_MAX_PER_DAY - 1].at + day);
  if (times.length >= AUTO_RECHARGE_MAX_PER_MONTH) {
    until = Math.max(until, times[AUTO_RECHARGE_MAX_PER_MONTH - 1].at + 30 * day);
  }
  return until > now ? new Date(until).toISOString() : null;
}

/** Turn it on, or move it to a new pack and card. Called once the purchase that agreed to it has been paid. */
export async function enableAutoRecharge(params: {
  userId: string;
  packId: string;
  paymentMethodId: string;
  consentedAt: string;
  termsVersion: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await createAdminClient().from("auto_recharge").upsert(
    {
      user_id: params.userId,
      pack_id: params.packId,
      payment_method_id: params.paymentMethodId,
      enabled: true,
      consented_at: params.consentedAt,
      terms_version: params.termsVersion,
      disabled_reason: null,
      disabled_at: null,
      updated_at: now,
    },
    { onConflict: "user_id" }
  );
  if (error) throw new Error(`Failed to enable auto top-up: ${error.message}`);
}

export async function disableAutoRecharge(userId: string, reason: AutoRechargeReason): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await createAdminClient()
    .from("auto_recharge")
    .update({ enabled: false, disabled_reason: reason, disabled_at: now, updated_at: now })
    .eq("user_id", userId)
    .eq("enabled", true);
  if (error) throw new Error(`Failed to disable auto top-up: ${error.message}`);
}

/** A dispute on any payment from this Stripe customer turns their auto top-up off. */
export async function disableAutoRechargeForCustomer(customerId: string): Promise<void> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (error) throw new Error(`Failed to look up customer: ${error.message}`);
  if (data?.id) await disableAutoRecharge(data.id, "dispute");
}

async function settleAttempt(
  attemptId: string,
  status: "succeeded" | "failed",
  fields: { paymentIntentId?: string; failureCode?: string }
): Promise<void> {
  const { error } = await createAdminClient()
    .from("auto_recharge_attempts")
    .update({
      status,
      payment_intent_id: fields.paymentIntentId ?? null,
      failure_code: fields.failureCode ?? null,
      settled_at: new Date().toISOString(),
    })
    .eq("id", attemptId)
    .eq("status", "pending");
  if (error) console.error("[auto-recharge] could not settle attempt:", attemptId, error.message);
}

function whole(raw: string | undefined): number {
  const value = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

/**
 * Credit a paid auto top-up. Returns false for any payment that is not one.
 *
 * Both the charge itself and the `payment_intent.succeeded` webhook call this; the grants are keyed
 * on the payment intent, so whichever runs second changes nothing.
 */
export async function creditAutoRecharge(pi: Stripe.PaymentIntent): Promise<boolean> {
  const md = pi.metadata ?? {};
  if (md.kind !== METADATA_KIND || md.auto_recharge !== "1") return false;
  if (pi.status !== "succeeded") return false;

  const userId = md.supabase_user_id;
  if (!userId) throw new Error(`Auto top-up ${pi.id} has no supabase_user_id`);

  // As with a checkout, what was collected is a ceiling on what is granted.
  const base = Math.min(whole(md.base_credits), pi.amount_received);
  if (base <= 0) throw new Error(`Auto top-up ${pi.id} resolved to 0 credits`);
  const bonus = whole(md.bonus_credits);
  const extra = whole(md.auto_bonus_credits);
  const pro = whole(md.pro_bonus_credits);

  const reference = {
    source: "stripe_auto_recharge",
    pack_id: md.pack_id ?? "unknown",
    payment_intent_id: pi.id,
    attempt_id: md.attempt_id ?? null,
    amount_total: pi.amount_received,
  };

  await grantCredits({
    userId,
    amount: base,
    kind: "purchase",
    idempotencyKey: stripePaymentKey(pi.id),
    reference,
  });
  if (bonus > 0) {
    await grantCredits({
      userId,
      amount: bonus,
      kind: "bonus",
      idempotencyKey: stripeBonusKey(pi.id),
      reference: { ...reference, bonus_for: md.pack_id },
    });
  }
  if (extra > 0) {
    await grantCredits({
      userId,
      amount: extra,
      kind: "bonus",
      idempotencyKey: stripeAutoBonusKey(pi.id),
      reference: { ...reference, bonus_for: "auto_recharge" },
    });
  }

  if (pro > 0) {
    await grantCredits({
      userId,
      amount: pro,
      kind: "bonus",
      idempotencyKey: stripeProBonusKey(pi.id),
      reference: { ...reference, bonus_for: "pro" },
    });
  }

  if (md.attempt_id) await settleAttempt(md.attempt_id, "succeeded", { paymentIntentId: pi.id });
  return true;
}

/** A failed auto top-up charge: record it, and stop trying if the card is the problem. */
export async function failAutoRecharge(pi: Stripe.PaymentIntent): Promise<boolean> {
  const md = pi.metadata ?? {};
  if (md.kind !== METADATA_KIND || md.auto_recharge !== "1") return false;

  const code = pi.last_payment_error?.code ?? pi.last_payment_error?.type ?? "unknown";
  if (md.attempt_id) await settleAttempt(md.attempt_id, "failed", { paymentIntentId: pi.id, failureCode: code });
  if (md.supabase_user_id) await disableAutoRecharge(md.supabase_user_id, reasonFor(code));
  return true;
}

function reasonFor(code: string | undefined): AutoRechargeReason {
  if (code === "authentication_required") return "authentication_required";
  if (code === "card_declined" || code === "expired_card" || code === "incorrect_cvc" || code === "insufficient_funds") {
    return "card_declined";
  }
  return "other";
}

/**
 * Call after a job settles, or when a job cannot be reserved, with the balance now available. Buys
 * the person's pack again if they turned auto top-up on and the balance is below its threshold.
 * Returns true only when the credits are already in the balance. Never throws.
 */
export async function maybeAutoRecharge(userId: string, available: number): Promise<boolean> {
  return (await autoRecharge(userId, available)).status === "added";
}

/**
 * The same, for a job that could not be reserved: `needed` is what that job costs. Under a consent
 * from Terms 1.8 or later it also buys when the balance is not below the threshold but is too low for
 * this job, provided one more pack covers it (so a charge never leaves the job still unaffordable for
 * that reason). Earlier consents were shown the threshold alone and keep it. Says what happened, so
 * the refusal can tell the person why no top-up was bought. Never throws.
 */
export async function autoRechargeForJob(userId: string, available: number, needed: number): Promise<AutoTopUpOutcome> {
  return autoRecharge(userId, available, needed);
}

async function autoRecharge(userId: string, available: number, needed?: number): Promise<AutoTopUpOutcome> {
  const forJob = needed !== undefined && Number.isFinite(needed) && needed > available;
  // The common case after a job settles: a balance nobody would top up at. No database read.
  if (!forJob && available >= AUTO_RECHARGE_MAX_THRESHOLD) return { status: "off" };

  try {
    const setting = await getAutoRecharge(userId);
    if (!setting?.enabled) return { status: "off" };
    const pack = findCreditPack(setting.packId);
    if (!pack) return { status: "off" };
    const threshold = autoRechargeThreshold(pack);
    const skip = autoTopUpDue({
      available,
      needed: forJob ? needed : undefined,
      threshold,
      coversJobs: autoRechargeCoversJobs(setting.termsVersion),
      adds: autoRechargeCredits(pack),
    });
    if (skip) return skip;
    // A sale lowers the charge, not the credits (lib/credit-packs.ts packSaleBonusCredits).
    const now = Date.now();
    const chargeCents = packChargeCents(pack, now);

    const admin = createAdminClient();
    const { data: claim, error: claimError } = await admin.rpc("auto_recharge_claim", {
      p_user_id: userId,
      p_amount_cents: chargeCents,
      p_max_per_day: AUTO_RECHARGE_MAX_PER_DAY,
      p_max_per_month: AUTO_RECHARGE_MAX_PER_MONTH,
    });
    if (claimError) throw new Error(`auto_recharge_claim failed: ${claimError.message}`);
    const result = new Map(Object.entries((claim ?? {}) as Record<string, unknown>));
    if (result.get("claimed") !== true) {
      const reason = String(result.get("reason"));
      console.log(`[auto-recharge] ${userId} not charged: ${reason}`);
      if (reason === "off") return { status: "off" };
      if (reason === "no_payment_method") return { status: "failed" };
      if (reason === "pending") return { status: "processing" };
      return { status: "limit" }; // daily_limit, monthly_limit
    }
    const attemptId = String(result.get("attempt_id"));
    const paymentMethodId = String(result.get("payment_method_id"));

    const { data: profile } = await admin
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", userId)
      .maybeSingle();
    const customerId = profile?.stripe_customer_id;
    if (typeof customerId !== "string" || customerId.length === 0) {
      await settleAttempt(attemptId, "failed", { failureCode: "no_customer" });
      await disableAutoRecharge(userId, "no_payment_method");
      return { status: "failed" };
    }
    const email = (await admin.auth.admin.getUserById(userId)).data.user?.email;
    // NanoPocket Pro (lib/pro-member.ts) earns its extra (proBonusPercent() at the time of the charge) on automatic top-ups too.
    const proBonus = (await proStatusOf(userId)).active ? proBonusCredits(pack) : 0;

    let pi: Stripe.PaymentIntent;
    try {
      pi = await getStripe().paymentIntents.create(
        {
          amount: chargeCents,
          currency: "usd",
          customer: customerId,
          payment_method: paymentMethodId,
          off_session: true,
          confirm: true,
          description: `NanoPocket auto top-up: ${pack.name} credits`,
          receipt_email: email,
          metadata: {
            kind: METADATA_KIND,
            auto_recharge: "1",
            pack_id: pack.id,
            supabase_user_id: userId,
            attempt_id: attemptId,
            base_credits: String(chargeCents),
            bonus_credits: String(pack.bonusCredits + packSaleBonusCredits(pack, now)),
            auto_bonus_credits: String(autoRechargeExtraBonus(pack)),
            ...(packSaleBonusCredits(pack, now) > 0 ? { campaign: currentPackOffer(now)?.campaign ?? "" } : {}),
            ...(proBonus > 0 ? { pro_bonus_credits: String(proBonus) } : {}),
          },
        },
        { idempotencyKey: `auto-recharge:${attemptId}` }
      );
    } catch (err: unknown) {
      const e = err as { type?: string; code?: string; message?: string };
      const isCardProblem = e.type === "StripeCardError";
      await settleAttempt(attemptId, "failed", { failureCode: e.code ?? e.type ?? "unknown" });
      // A card that is declined or wants the bank's confirmation is not tried again. Anything else
      // (Stripe unreachable) leaves the setting on; the frequency limit still applies.
      if (isCardProblem) await disableAutoRecharge(userId, reasonFor(e.code));
      console.error("[auto-recharge] charge failed:", userId, e.code ?? e.type, e.message);
      // Stripe unreachable leaves the setting on and says nothing rather than something untrue.
      return { status: isCardProblem ? "failed" : "off" };
    }

    if (pi.status === "succeeded") {
      await creditAutoRecharge(pi);
      console.log(`[auto-recharge] ${userId} topped up ${pack.id} (${pi.id})${available >= threshold ? " for a job" : ""}`);
      return { status: "added" };
    } else if (pi.status === "processing") {
      // Still settling: leave the attempt pending and the setting on. The payment_intent.succeeded
      // webhook credits it, or payment_failed turns the setting off.
      console.log(`[auto-recharge] ${userId} charge ${pi.id} is processing`);
      return { status: "processing" };
    } else {
      // requires_action and the like: off-session cannot ask the person, so stop.
      await settleAttempt(attemptId, "failed", { paymentIntentId: pi.id, failureCode: pi.status });
      await disableAutoRecharge(userId, "authentication_required");
      console.error("[auto-recharge] needs the person:", userId, pi.id, pi.status);
      return { status: "failed" };
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[auto-recharge] failed:", userId, message);
  }
  return { status: "off" };
}
