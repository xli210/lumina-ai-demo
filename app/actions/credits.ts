"use server";

import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, negotiateLocale, stripeLocale } from "@/lib/i18n/locales";
import type Stripe from "stripe";

import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { disableAutoRecharge } from "@/lib/auto-recharge";
import { firstTouchMetadata, recordFirstTouch } from "@/lib/first-touch-server";
import { invoiceCheckoutParams } from "@/lib/checkout-invoice";
import { TERMS_VERSION } from "@/lib/terms-version";
import { BLACK_FRIDAY_CAMPAIGN } from "@/lib/black-friday";
import { proBonusCredits } from "@/lib/pro-member";
import { proStatusOf } from "@/lib/pro-member-server";
import {
  cleanTopUpLabel,
  findCreditPack,
  formatPackListPrice,
  formatPackPrice,
  packChargeCents,
  packPercentOff,
  currentPackOffer,
  packSaleBonusCredits,
  totalCredits,
  type CreditPack,
  type TopUpAttribution,
} from "@/lib/credit-packs";

/**
 * Get the Stripe Customer for a user, creating it on first top-up.
 *
 * Attaching a Customer is what lets someone see their whole top-up history
 * in one place and lets us reach the email a receipt should go to. The id
 * is cached on `profiles.stripe_customer_id` (added in migration 007) so a
 * user never accumulates duplicate Customers.
 */
async function resolveStripeCustomer(
  userId: string,
  email: string | undefined
): Promise<string> {
  const admin = createAdminClient();

  const { data: profile, error: readError } = await admin
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", userId)
    .maybeSingle();

  if (readError) {
    throw new Error(`Could not read profile: ${readError.message}`);
  }

  const existing = profile?.stripe_customer_id;
  if (typeof existing === "string" && existing.length > 0) {
    return existing;
  }

  const customer = await getStripe().customers.create({
    email,
    metadata: { supabase_user_id: userId },
  });

  const { error: writeError } = await admin
    .from("profiles")
    .update({ stripe_customer_id: customer.id, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (writeError) {
    // The Customer exists in Stripe either way. Failing here would strand
    // it and create a second one on the next attempt, so surface it.
    throw new Error(`Could not save Stripe customer: ${writeError.message}`);
  }

  return customer.id;
}

function buildLineItem(
  pack: CreditPack,
  now: number,
  proBonus = 0
): Stripe.Checkout.SessionCreateParams.LineItem {
  const bonusNote =
    pack.bonusCredits > 0
      ? ` (includes ${pack.bonusCredits.toLocaleString("en-US")} bonus credits)`
      : "";
  const proNote = proBonus > 0 ? `, plus ${proBonus.toLocaleString("en-US")} NanoPocket Pro credits` : "";
  const off = packPercentOff(pack, now);
  const saleNote = off > 0 ? `, ${currentPackOffer(now)?.name} ${off}% off ${formatPackListPrice(pack)}` : "";

  return {
    price_data: {
      currency: "usd",
      product_data: {
        name: `${(totalCredits(pack) + proBonus).toLocaleString("en-US")} credits`,
        description: `${pack.name} top-up — ${formatPackPrice(pack, now)}${saleNote}${bonusNote}${proNote}`,
      },
      unit_amount: packChargeCents(pack, now),
    },
    quantity: 1,
  };
}

/**
 * Open an embedded Checkout session for a credit top-up.
 *
 * Only a pack id crosses the wire; the price and the credit amount are
 * both resolved here from `lib/credit-packs.ts`. The amount granted is
 * written into session metadata at creation time, because that is what the
 * customer was sold — the webhook honours that figure even if the pack is
 * later repriced.
 *
 * Unlike the one-time app purchase, this refuses anonymous checkout: there
 * is no way to deliver credits to someone with no account to hold them.
 *
 * `autoRecharge` is the person's tick of the auto top-up box. It asks Stripe to keep the card for
 * later charges and records, in the metadata the webhook reads, that they agreed and to which
 * version of the terms. Nothing is switched on until the payment has been made.
 *
 * `attribution` says which prompt led here. It only labels the purchase for our own reading, so
 * what the browser sends is cleaned and never decides anything.
 *
 * `invoice` is the "I need an invoice" tick: Stripe collects the billing address and any tax number
 * and emails a numbered invoice after payment (lib/checkout-invoice.ts).
 */
export async function startCreditCheckoutSession(
  packId: string,
  autoRecharge = false,
  attribution: TopUpAttribution = {},
  invoice = false
): Promise<string> {
  const pack = findCreditPack(packId);
  if (!pack) {
    throw new Error(`Unknown credit pack "${packId}"`);
  }
  // One instant for the price and the credits, so a session opened as the sale ends is consistent.
  const now = Date.now();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Please sign in before topping up credits");
  }

  const customerId = await resolveStripeCustomer(user.id, user.email);
  // NanoPocket Pro (lib/pro-member.ts): proBonusPercent() more on the pack, decided now, granted by the webhook from the metadata.
  const proBonus = (await proStatusOf(user.id)).active ? proBonusCredits(pack) : 0;

  const labels: Record<string, string> = {};
  const addLabel = (key: string, raw: unknown) => {
    const label = cleanTopUpLabel(raw);
    if (label) labels[key] = label;
  };
  addLabel("source", attribution.source);
  addLabel("recommended_pack", attribution.recommended);
  addLabel("offer_pack", attribution.offerPack);
  addLabel("clicked", attribution.clicked);

  await recordFirstTouch(user.id);
  const firstTouch = await firstTouchMetadata(user.id);

  const headersList = await headers();
  const origin =
    headersList.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    ui_mode: "embedded",
    locale: stripeLocale(negotiateLocale((await cookies()).get(LOCALE_COOKIE)?.value, headersList.get("accept-language"))),
    mode: "payment",
    customer: customerId,
    return_url: `${origin}/credits?session_id={CHECKOUT_SESSION_ID}`,
    line_items: [buildLineItem(pack, now, proBonus)],
    // Cards only (wallets such as Apple Pay count): a bank debit settles days later, which an
    // automatic top-up cannot wait for, and some methods cannot be charged without the person.
    ...(autoRecharge
      ? {
          payment_method_types: ["card" as const],
          payment_intent_data: { setup_future_usage: "off_session" as const },
        }
      : {}),
    ...(invoice ? invoiceCheckoutParams(`${pack.name} credit pack, ${totalCredits(pack).toLocaleString("en-US")} credits`, true) : {}),
    metadata: {
      // The webhook dispatches on this. Absent it, a session is treated as
      // the legacy one-time app purchase.
      kind: "credit_topup",
      pack_id: pack.id,
      supabase_user_id: user.id,
      // During a sale the charge is smaller than the list price but the pack's credits are not:
      // what was paid is the purchase, the rest is bonus (lib/credit-packs.ts packSaleBonusCredits).
      base_credits: String(packChargeCents(pack, now)),
      bonus_credits: String(pack.bonusCredits + packSaleBonusCredits(pack, now)),
      ...(proBonus > 0 ? { pro_bonus_credits: String(proBonus) } : {}),
      ...(packPercentOff(pack, now) > 0 ? { campaign: currentPackOffer(now)?.campaign ?? BLACK_FRIDAY_CAMPAIGN } : {}),
      ...labels,
      ...firstTouch,
      ...(invoice ? { invoice: "1" } : {}),
      ...(autoRecharge
        ? {
            auto_recharge: "1",
            auto_consent_at: new Date().toISOString(),
            auto_terms_version: TERMS_VERSION,
          }
        : {}),
    },
  });

  if (!session.client_secret) {
    throw new Error("Stripe did not return a client secret");
  }

  return session.client_secret;
}

/** Turn auto top-up off for the signed-in person. The saved card stays with Stripe but is no longer used. */
export async function turnOffAutoRecharge(): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in first");
  await disableAutoRecharge(user.id, "user");
}
