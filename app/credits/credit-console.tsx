"use client";

import Link from "next/link";
import { SPOTEDIT2_LAUNCH_ENDS_LABEL, spotedit2LaunchOn } from "@/lib/spotedit2";
import { blackFridayCopy } from "@/lib/black-friday-copy";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { AlertTriangle, Check, Coins, Loader2, Lock, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { startCreditCheckoutSession, turnOffAutoRecharge } from "../actions/credits";
import { trackEvent } from "@/lib/analytics";
import { InvoiceToggle } from "../components/invoice-toggle";
import {
  AUTO_RECHARGE_EXTRA_BONUS_PERCENT,
  AUTO_RECHARGE_MAX_PER_DAY,
  AUTO_RECHARGE_MAX_PER_MONTH,
  AUTO_RECHARGE_MAX_USD_PER_DAY,
  AUTO_RECHARGE_MAX_USD_PER_MONTH,
  CREDIT_PACKS,
  autoRechargeCredits,
  autoRechargeCoversJobs,
  autoRechargeLimitsByAmount,
  autoRechargeThreshold,
  bonusPercent,
  findCreditPack,
  formatPackListPrice,
  formatPackPrice,
  packChargeCents,
  packPercentOff,
  currentPackOffer,
  packOfferLine,
  totalCredits,
  type CreditPack,
  type RepeatTopUpOffer,
} from "@/lib/credit-packs";
import { BLACK_FRIDAY_ENDS_LABEL } from "@/lib/black-friday";
import { creditsPageCopy, fill } from "@/lib/credits-page-copy";
import { FACESTUDIO_V_FAST_10S_CREDITS, FACESTUDIO_V_MAX_SECONDS } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE } from "@/lib/headswap-pro";
import { ChristmasClaim } from "@/app/components/christmas-claim";
import { ChristmasDraw } from "@/app/components/christmas-draw";
import {
  PRO_BONUS_PERCENT_REGULAR,
  PRO_BONUS_REGULAR_FROM_LABEL,
  PRO_MIN_CREDITS_USED,
  PRO_MIN_PAID_CENTS,
  PRO_WINDOW_DAYS,
  proBonusCredits,
  proBonusPercent,
  proBonusRiseSentence,
  proBonusRisesLater,
  proHowToJoinSentence,
} from "@/lib/pro-member";
import { FACESTUDIO_MEMBER_FACE_SWAP_CREDITS, FACESTUDIO_PRICE_PER_FACE, memberFaceSwapPriceOn } from "@/lib/facestudio";
import {
  formatCredits,
  type CreditAccountState,
  type CreditLedgerEntry,
} from "@/lib/credits";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

/** How long to wait for the webhook before telling the user to come back. */
const CONFIRM_POLL_INTERVAL_MS = 1500;
const CONFIRM_POLL_ATTEMPTS = 12;

/** Human labels for ledger kinds, so a statement does not read like SQL. */
const KIND_LABELS = new Map<string, string>([
  ["purchase", "kindPurchase"],
  ["bonus", "kindBonus"],
  ["signup_grant", "kindSignupGrant"],
  ["promo", "kindPromo"],
  ["spend", "kindSpend"],
  ["refund", "kindRefund"],
]);
/** Rare and about billing: stated in English in every language, like the auto top-up terms. */
const ENGLISH_KIND_LABELS = new Map<string, string>([
  ["reversal", "Payment reversed"],
  ["admin_adjust", "Manual adjustment"],
]);

/** A pack's one-line description, by pack id. */
function labelFor(entry: CreditLedgerEntry, t: (key: never) => string): string {
  if (entry.reference.source === "stripe_auto_recharge") {
    return entry.kind === "bonus" ? "Auto top-up bonus" : "Auto top-up";
  }
  const key = KIND_LABELS.get(entry.kind);
  return key ? t(key as never) : ENGLISH_KIND_LABELS.get(entry.kind) ?? entry.kind;
}

/** What the server knows about the person's auto top-up setting. */
export interface AutoRechargeView {
  packId: string;
  enabled: boolean;
  disabledReason: string | null;
  /** The terms version the person agreed to: it decides which limits apply. */
  termsVersion?: string | null;
  /** When the daily or 30-day limit next allows an automatic charge, if it does not now. */
  blockedUntil?: string | null;
}

/** The limits as the person was shown them: in dollars from Terms 1.5, in charges before that. */
function autoRechargeLimitsText(termsVersion: string | null | undefined): string {
  return autoRechargeLimitsByAmount(termsVersion)
    ? `At most $${AUTO_RECHARGE_MAX_USD_PER_DAY} a day and $${AUTO_RECHARGE_MAX_USD_PER_MONTH.toLocaleString("en-US")} in 30 days.`
    : `At most ${AUTO_RECHARGE_MAX_PER_DAY} a day and ${AUTO_RECHARGE_MAX_PER_MONTH} in 30 days.`;
}

/** Why an auto top-up that was switched off by us, rather than by the person, was switched off. */
const PAUSED_REASONS = new Map<string, string>([
  ["card_declined", "your card was declined"],
  ["authentication_required", "your bank asked you to confirm the payment"],
  ["dispute", "a payment was disputed"],
  ["no_payment_method", "there is no saved card"],
  ["other", "the payment could not be completed"],
]);

function AutoRechargeCard({ setting }: { setting: AutoRechargeView | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const pack = setting ? findCreditPack(setting.packId) : undefined;

  async function turnOff() {
    setBusy(true);
    try {
      await turnOffAutoRecharge();
      trackEvent("auto_recharge_off", { pack_id: setting?.packId });
      toast.success("Auto top-up is off");
      router.refresh();
    } catch {
      toast.error("Could not turn auto top-up off. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (setting?.enabled && pack) {
    return (
      <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <RefreshCw className="h-4 w-4 text-primary" />
            Auto top-up is on
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            When your balance drops below {autoRechargeThreshold(pack).toLocaleString("en-US")} credits
            {autoRechargeCoversJobs(setting.termsVersion) && ", or is too low for a job that one more pack would cover,"} we
            charge your saved card {formatPackPrice(pack)}
            {packPercentOff(pack) > 0 && ` (${currentPackOffer()?.name} price until ${currentPackOffer()?.endsLabel}, then ${formatPackListPrice(pack)})`} and
            add {formatCredits(autoRechargeCredits(pack))} (the {pack.name} pack plus {AUTO_RECHARGE_EXTRA_BONUS_PERCENT}% extra). {autoRechargeLimitsText(setting.termsVersion)} Stripe
            emails a receipt each time.
          </p>
          {!autoRechargeCoversJobs(setting.termsVersion) && (
            <p className="mt-1 text-xs text-muted-foreground">
              It does not buy for a job that needs more than your balance while you are still above{" "}
              {autoRechargeThreshold(pack).toLocaleString("en-US")} credits. Buy your next pack with the auto top-up box
              ticked and it will.
            </p>
          )}
          {setting.blockedUntil && (
            // The time is rendered in the server's zone, then the browser's: the text may differ once.
            <p className="mt-1 text-xs font-medium text-amber-600" suppressHydrationWarning>
              The limit has been reached, so the next automatic top-up can happen from{" "}
              {formatWhen(setting.blockedUntil, "en-US")}.
              Until then, buy a pack below if you need credits now.
            </p>
          )}
        </div>
        <Button type="button" variant="outline" disabled={busy} onClick={turnOff} className="rounded-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Turn off"}
        </Button>
      </div>
    );
  }

  const paused = setting && !setting.enabled ? PAUSED_REASONS.get(setting.disabledReason ?? "") : undefined;
  return (
    <div className="glass rounded-2xl px-5 py-4">
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <RefreshCw className="h-4 w-4 text-primary" />
        Auto top-up
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Off
        </span>
      </p>
      {paused && (
        <p className="mt-1 text-xs font-medium text-amber-600">
          Auto top-up was switched off because {paused}, and no further automatic charge will be tried. Your
          credits and jobs are not affected. To turn it back on, buy a pack below with the box ticked; you can use
          a different card.
        </p>
      )}
      <p className="mt-1 text-xs text-muted-foreground">
        Optional. Tick the box at checkout and we buy the same pack again when your balance runs low, with{" "}
        {AUTO_RECHARGE_EXTRA_BONUS_PERCENT}% extra credits on every automatic top-up. Nothing is charged
        automatically unless you turn this on, and you can turn it off here at any time.
      </p>
    </div>
  );
}

function formatWhen(iso: string, locale: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** True when this ledger entry came from the given Checkout session. */
function matchesSession(entry: CreditLedgerEntry, sessionId: string): boolean {
  return entry.reference.session_id === sessionId;
}

function BalanceCard({ account }: { account: CreditAccountState }) {
  const t = useTranslations("Ui.credits");
  return (
    <div className="glass-strong rounded-2xl p-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Coins className="h-4 w-4" />
            {t("availableToSpend")}
          </p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-foreground">
            {account.available.toLocaleString("en-US")}
          </p>
        </div>
        <dl className="flex gap-8 text-sm">
          <div>
            <dt className="text-muted-foreground">{t("balance")}</dt>
            <dd className="mt-1 font-medium tabular-nums text-foreground">
              {account.balance.toLocaleString("en-US")}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-muted-foreground">
              <Lock className="h-3 w-3" />
              {t("reserved")}
            </dt>
            <dd className="mt-1 font-medium tabular-nums text-foreground">
              {account.held.toLocaleString("en-US")}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t("spentToDate")}</dt>
            <dd className="mt-1 font-medium tabular-nums text-foreground">
              {account.lifetime_spent.toLocaleString("en-US")}
            </dd>
          </div>
        </dl>
      </div>
      {account.held > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          Reserved credits are held by jobs still running. They are returned
          automatically if a job fails, and only the metered cost is charged
          when one finishes.
        </p>
      )}
    </div>
  );
}

/**
 * For an account that has never bought credits: what the first top-up changes besides the credits.
 * Every line is a rule the tools enforce (see lib/credits-page-copy.ts).
 */
function FirstTopUpCard() {
  const locale = useLocale();
  const c = creditsPageCopy(locale).firstTopUp;
  const v = FACESTUDIO_V_MAX_SECONDS;
  const values = { fullSeconds: v.full, freeSeconds: v.free, headSeconds: v.head, freeHeadSeconds: v.headFree };
  const lines = c.items.map((item) => fill(item, values));
  if (memberFaceSwapPriceOn(true)) {
    lines.push(
      `${fill(c.blackFriday, { member: FACESTUDIO_MEMBER_FACE_SWAP_CREDITS, regular: FACESTUDIO_PRICE_PER_FACE.face_swap })} (Black Friday, until ${BLACK_FRIDAY_ENDS_LABEL})`,
    );
  }
  // SpotEdit 2.0's launch price (lib/spotedit2.ts), for everyone while it is on.
  if (spotedit2LaunchOn()) lines.push(`${blackFridayCopy(locale).spotEdit.bannerLine} (until ${SPOTEDIT2_LAUNCH_ENDS_LABEL})`);
  return (
    <div className="mb-5 rounded-2xl border border-primary/30 bg-primary/5 px-5 py-4">
      <p className="text-sm font-semibold text-foreground">{c.title}</p>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-2 text-sm text-foreground/85">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PackCard({
  pack,
  disabled,
  onSelect,
  recommended,
  pro = false,
}: {
  pack: CreditPack;
  disabled: boolean;
  onSelect: (pack: CreditPack) => void;
  /** The pack a tool's "not enough credits" message pointed to. */
  recommended: boolean;
  /** A NanoPocket Pro member: the checkout adds proBonusPercent() more (lib/pro-member.ts). */
  pro?: boolean;
}) {
  const t = useTranslations("Ui.credits");
  const locale = useLocale();
  const bonus = bonusPercent(pack);
  const marked = recommended || pack.highlight;
  const off = packPercentOff(pack);

  return (
    <div
      id={recommended ? "recommended-pack" : undefined}
      className={`relative flex flex-col rounded-2xl p-6 ${
        recommended
          ? "glass-strong ring-2 ring-primary"
          : pack.highlight
            ? "glass-strong ring-1 ring-primary/40"
            : "glass"
      }`}
    >
      {marked && (
        <span className="absolute -top-2.5 left-6 rounded-full bg-primary px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
          {recommended ? t("recommended") : t("mostPopular")}
        </span>
      )}
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold text-foreground">{pack.name}</h3>
        <span className="text-2xl font-bold text-foreground">
          {off > 0 && (
            <span className="mr-2 text-base font-medium text-muted-foreground line-through">
              {formatPackListPrice(pack)}
            </span>
          )}
          {formatPackPrice(pack)}
        </span>
      </div>
      {off > 0 && (
        // Price wording stays in English on every locale, like the rest of the billing text.
        <p className="mt-1 text-xs font-semibold text-amber-500">
          {packOfferLine(pack)}
        </p>
      )}
      <p className="mt-3 text-sm font-medium text-foreground">
        {t("creditCount", { count: totalCredits(pack).toLocaleString("en-US") })}
      </p>
      {bonus > 0 && (
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
          <Sparkles className="h-3 w-3" />
          {t("extraFree", { bonus })}
        </p>
      )}
      {pro && (
        // Billing wording, so English on every locale.
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
          <Sparkles className="h-3 w-3" />
          +{proBonusCredits(pack).toLocaleString("en-US")} NanoPocket Pro credits ({proBonusPercent()}% more)
        </p>
      )}
      {/* What the pack makes, from the real prices: clearer than a credit count on its own. */}
      <p className="mt-3 flex-1 text-xs text-muted-foreground">
        {fill(creditsPageCopy(locale).packUses, {
          videos: Math.floor(totalCredits(pack) / FACESTUDIO_V_FAST_10S_CREDITS).toLocaleString("en-US"),
          photos: Math.floor(totalCredits(pack) / HEADSWAP_PRO_CREDITS_PER_IMAGE).toLocaleString("en-US"),
        })}
      </p>
      <Button
        type="button"
        disabled={disabled}
        onClick={() => onSelect(pack)}
        variant={marked ? "default" : "outline"}
        className="mt-5 rounded-full"
      >
        {t("buyCredits")}
      </Button>
    </div>
  );
}

/** Whole dollars when it is a whole number of them. */
function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

/** For someone buying Starter again: what they have paid lately against one bigger pack. */
function RepeatOfferCard({
  offer,
  disabled,
  onBuy,
}: {
  offer: RepeatTopUpOffer;
  disabled: boolean;
  onBuy: (pack: CreditPack) => void;
}) {
  const t = useTranslations("Ui.credits");
  const pack = findCreditPack(offer.packId);
  if (!pack) return null;
  const price = formatPackPrice(pack);
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-4">
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium text-foreground">
          {t("repeatOfferSpent", {
            spent: formatUsd(offer.spentCents),
            credits: offer.credits.toLocaleString("en-US"),
          })}
        </p>
        <p className="mt-1 text-muted-foreground">
          {t("repeatOfferCompare", {
            price,
            pack: pack.name,
            total: totalCredits(pack).toLocaleString("en-US"),
            more: offer.moreCredits.toLocaleString("en-US"),
            extra: formatUsd(offer.moreCents),
          })}
        </p>
      </div>
      <Button type="button" disabled={disabled} onClick={() => onBuy(pack)} className="rounded-full">
        {t("repeatOfferBuy", { price, pack: pack.name })}
      </Button>
    </div>
  );
}

function Statement({ entries }: { entries: CreditLedgerEntry[] }) {
  const t = useTranslations("Ui.credits");
  const locale = useLocale();
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("emptyStatement")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex items-center justify-between gap-4 py-3"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {labelFor(entry, t)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatWhen(entry.created_at, locale)}
            </p>
          </div>
          <div className="text-right">
            <p
              className={`text-sm font-semibold tabular-nums ${
                entry.amount > 0 ? "text-emerald-500" : "text-foreground"
              }`}
            >
              {entry.amount > 0 ? "+" : ""}
              {entry.amount.toLocaleString("en-US")}
            </p>
            <p className="text-xs tabular-nums text-muted-foreground">
              {t("balanceAfter", { count: entry.balance_after.toLocaleString("en-US") })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CreditConsole({
  account: initialAccount,
  initialLedger,
  recommendedPackId,
  openPackId,
  repeatOffer,
  source,
  autoRecharge,
  autoRechargeReady,
  pro = false,
  proProgress = null,
}: {
  account: CreditAccountState;
  initialLedger: CreditLedgerEntry[];
  recommendedPackId?: string;
  /** A pack whose checkout opens as the page loads (?buy=1 from a tool's out-of-credits card). */
  openPackId?: string;
  repeatOffer: RepeatTopUpOffer | null;
  /** How the person reached this page, kept on the purchase. */
  source: string;
  autoRecharge: AutoRechargeView | null;
  /** False until migration 018 exists in the database: then the feature is not offered at all. */
  autoRechargeReady: boolean;
  /** A NanoPocket Pro member (lib/pro-member.ts). */
  pro?: boolean;
  /** Not Pro yet: what the account did in the last 30 days, to show how close it is. */
  proProgress?: { paidCents: number; creditsUsed: number } | null;
}) {
  const router = useRouter();
  const t = useTranslations("Ui.credits");
  const locale = useLocale();
  const [account, setAccount] = useState(initialAccount);
  // Read once from the first render: the layout does not jump when a purchase lands on this page.
  const [neverPaid] = useState(initialAccount.lifetime_purchased === 0);
  const [ledger, setLedger] = useState(initialLedger);
  const [selectedPack, setSelectedPack] = useState<CreditPack | null>(null);
  const [clicked, setClicked] = useState<"card" | "repeat_offer">("card");
  // The auto top-up box at checkout. Never ticked for the person.
  const [autoOn, setAutoOn] = useState(false);
  // "I need an invoice", for a buyer who has to file one. Never ticked for the person.
  const [invoiceOn, setInvoiceOn] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const confirmStarted = useRef(false);

  const refresh = useCallback(async (): Promise<CreditLedgerEntry[]> => {
    const [balanceRes, ledgerRes] = await Promise.all([
      fetch("/api/credits/balance", { cache: "no-store" }),
      fetch("/api/credits/ledger?limit=10", { cache: "no-store" }),
    ]);

    if (balanceRes.ok) {
      // Merged rather than replaced: the endpoint returns the figures only,
      // not the user id the server handed us on first render.
      const balance = await balanceRes.json();
      setAccount((prev) => ({ ...prev, ...balance }));
    }

    if (!ledgerRes.ok) return [];
    const body = await ledgerRes.json();
    const entries: CreditLedgerEntry[] = body.entries ?? [];
    setLedger(entries);
    return entries;
  }, []);

  // Stripe returns the browser here the moment payment succeeds, but the
  // credits are written by the webhook, which is a separate round trip.
  // Poll until this session's own ledger entry shows up rather than
  // guessing at a delay or trusting a balance that may be stale.
  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id"
    );
    if (!sessionId || confirmStarted.current) return;
    confirmStarted.current = true;

    let cancelled = false;
    setConfirming(true);

    (async () => {
      for (let attempt = 0; attempt < CONFIRM_POLL_ATTEMPTS; attempt++) {
        if (cancelled) return;
        const entries = await refresh();
        if (entries.some((entry) => matchesSession(entry, sessionId))) {
          if (cancelled) return;
          setConfirming(false);
          toast.success(t("added"));
          router.replace("/credits");
          return;
        }
        await new Promise((resolve) =>
          setTimeout(resolve, CONFIRM_POLL_INTERVAL_MS)
        );
      }

      if (cancelled) return;
      setConfirming(false);
      toast.info(
        "Payment received. Your credits will appear here shortly — reload if they have not."
      );
      router.replace("/credits");
    })();

    return () => {
      cancelled = true;
    };
  }, [refresh, router, t]);

  // Arriving from a tool's out-of-credits card with buy=1: open that pack's checkout once, as if its card had been
  // clicked. Closing it leaves the page as usual.
  const autoOpened = useRef(false);
  useEffect(() => {
    if (autoOpened.current || !openPackId || stripePromise === null) return;
    autoOpened.current = true;
    const pack = findCreditPack(openPackId);
    if (!pack) return;
    setClicked("card");
    setSelectedPack(pack);
  }, [openPackId]);

  // Arriving from a "not enough credits" link: bring the recommended pack into view (it is below the fold on a phone).
  useEffect(() => {
    if (!recommendedPackId) return;
    document.getElementById("recommended-pack")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [recommendedPackId]);

  const fetchClientSecret = useCallback(async () => {
    if (!selectedPack) throw new Error("No pack selected");
    try {
      const secret = await startCreditCheckoutSession(selectedPack.id, autoRechargeReady && autoOn, {
        source,
        recommended: recommendedPackId,
        offerPack: repeatOffer?.packId,
        clicked,
      }, invoiceOn);
      trackEvent("begin_checkout", {
        auto_recharge: autoOn,
        source,
        clicked,
        currency: "USD",
        value: packChargeCents(selectedPack) / 100,
        items: [
          {
            item_id: selectedPack.id,
            item_name: `${selectedPack.name} credit pack`,
            item_category: "credits",
            price: packChargeCents(selectedPack) / 100,
            quantity: 1,
          },
        ],
      });
      return secret;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not start checkout";
      setCheckoutError(message);
      throw err;
    }
  }, [selectedPack, autoOn, invoiceOn, autoRechargeReady, source, recommendedPackId, repeatOffer, clicked]);

  function closeCheckout() {
    setSelectedPack(null);
    setCheckoutError(null);
    setAutoOn(false);
  }

  return (
    <div className="flex flex-col gap-10">
      {confirming && (
        <div className="glass flex items-center gap-3 rounded-2xl px-5 py-4">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p className="text-sm text-foreground">
            {t("confirming")}
          </p>
        </div>
      )}

      <BalanceCard account={account} />

      {/* Someone who has never bought sees the packs first; the auto top-up explainer follows them. */}
      {autoRechargeReady && !neverPaid && <AutoRechargeCard setting={autoRecharge} />}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          {t("addCredits")}
        </h2>
        {stripePromise === null ? (
          <div className="glass flex items-center gap-3 rounded-2xl px-5 py-4">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <p className="text-sm text-muted-foreground">
              Payments are not configured on this deployment.
            </p>
          </div>
        ) : (
          <>
            {neverPaid && <FirstTopUpCard />}
            {repeatOffer && (
              <RepeatOfferCard
                offer={repeatOffer}
                disabled={confirming}
                onBuy={(pack) => {
                  setClicked("repeat_offer");
                  setSelectedPack(pack);
                }}
              />
            )}
            <ChristmasClaim className="mb-4" showDrawLink={false} />
            <ChristmasDraw className="mb-4" />
            {pro && (
              // NanoPocket Pro (lib/pro-member.ts). Billing wording, so English on every locale.
              <div className="mb-4 rounded-xl border border-primary/40 bg-primary/5 p-4 text-sm">
                <p className="font-medium text-foreground">Thank you for being one of our most loyal customers</p>
                <p className="mt-0.5 text-muted-foreground">
                  Your account is NanoPocket Pro: every pack below adds {proBonusPercent()}% more credits than it does for
                  regular accounts. Small or big, it is your choice; the bigger the pack, the more credits you get per
                  dollar. {proBonusRiseSentence()}{proBonusRiseSentence() ? " " : ""}
                  <Link href="/account#pro" className="font-medium text-primary underline-offset-4 hover:underline">
                    See all your perks
                  </Link>
                </p>
              </div>
            )}
            {!pro && (
              // How to become NanoPocket Pro (lib/pro-member.ts), for everyone who is not yet. Billing wording, English.
              <div className="mb-4 rounded-xl border border-border bg-card/40 p-4 text-sm">
                <p className="font-medium text-foreground">
                  NanoPocket Pro: {proBonusPercent()}% more credits on every pack
                  {proBonusRisesLater() ? ` (${PRO_BONUS_PERCENT_REGULAR}% from ${PRO_BONUS_REGULAR_FROM_LABEL}, when the sale prices end)` : ""}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {proHowToJoinSentence()}
                  {proProgress && (
                    <>
                      {" "}
                      You, last {PRO_WINDOW_DAYS} days: $
                      {(proProgress.paidCents / 100).toFixed(proProgress.paidCents % 100 === 0 ? 0 : 2)} paid,{" "}
                      {proProgress.creditsUsed.toLocaleString("en-US")} credits used.
                    </>
                  )}{" "}
                  <Link href="/account#pro" className="font-medium text-primary underline-offset-4 hover:underline">
                    How it works
                  </Link>
                </p>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CREDIT_PACKS.map((pack) => (
                <PackCard
                  key={pack.id}
                  pack={pack}
                  disabled={confirming}
                  onSelect={(chosen) => {
                    setClicked("card");
                    setSelectedPack(chosen);
                  }}
                  pro={pro}
                  recommended={pack.id === recommendedPackId}
                />
              ))}
            </div>
          </>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          1 credit = $0.01. Credits pay for hosted cloud processing only —
          desktop app licenses remain a one-time purchase and are unaffected.
          {locale !== "en" && <span className="mt-1 block">{t("englishTerms")}</span>}
        </p>
      </section>

      {autoRechargeReady && neverPaid && <AutoRechargeCard setting={autoRecharge} />}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          {t("recentActivity")}
        </h2>
        <div className="glass rounded-2xl px-6 py-2">
          <Statement entries={ledger} />
        </div>
      </section>

      <Dialog
        open={selectedPack !== null}
        onOpenChange={(open) => {
          if (!open) closeCheckout();
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedPack
                ? `${selectedPack.name} — ${t("creditCount", { count: (totalCredits(selectedPack) + (pro ? proBonusCredits(selectedPack) : 0)).toLocaleString("en-US") })}`
                : t("checkout")}
            </DialogTitle>
          </DialogHeader>

          {selectedPack !== null && checkoutError === null && (
            // NanoPocket Pro on the pack being bought. Billing wording, English.
            <p className="-mt-2 text-xs text-muted-foreground">
              {pro
                ? `Includes ${proBonusCredits(selectedPack).toLocaleString("en-US")} NanoPocket Pro credits (${proBonusPercent()}% more than regular accounts).`
                : `NanoPocket Pro members get ${proBonusCredits(selectedPack).toLocaleString("en-US")} more credits on this pack (${proBonusPercent()}% more). Pay $${PRO_MIN_PAID_CENTS / 100} within ${PRO_WINDOW_DAYS} days or use ${PRO_MIN_CREDITS_USED.toLocaleString("en-US")} credits and you are Pro.`}
            </p>
          )}

          {checkoutError !== null && (
            <div className="flex flex-col items-center gap-3 p-8 text-center">
              <AlertTriangle className="h-8 w-8 text-red-500" />
              <p className="text-sm font-medium text-foreground">
                {t("unableToStart")}
              </p>
              <p className="text-xs text-muted-foreground">{checkoutError}</p>
              <Button
                type="button"
                variant="outline"
                onClick={closeCheckout}
                className="mt-2 rounded-full"
              >
                {t("close")}
              </Button>
            </div>
          )}

          {checkoutError === null && selectedPack !== null && stripePromise && (
            <>
              {autoRechargeReady && (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card/40 p-3 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={autoOn}
                  onChange={(e) => {
                    setAutoOn(e.target.checked);
                    if (e.target.checked) trackEvent("auto_recharge_opt_in", { pack_id: selectedPack.id });
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  <span className="font-medium text-foreground">Auto top-up (optional).</span> When my balance drops
                  below {autoRechargeThreshold(selectedPack).toLocaleString("en-US")} credits, or is too low for a job
                  that one more pack would cover, charge this card{" "}
                  {formatPackPrice(selectedPack)}
                  {packPercentOff(selectedPack) > 0 &&
                    ` (the ${currentPackOffer()?.name} price until ${currentPackOffer()?.endsLabel}, ${formatPackListPrice(selectedPack)} after)`}{" "}
                  for another {selectedPack.name} pack and add{" "}
                  {formatCredits(autoRechargeCredits(selectedPack))} ({AUTO_RECHARGE_EXTRA_BONUS_PERCENT}% extra). At most $
                  {AUTO_RECHARGE_MAX_USD_PER_DAY} a day and ${AUTO_RECHARGE_MAX_USD_PER_MONTH.toLocaleString("en-US")} in
                  30 days. I can turn it off at
                  any time on this page. Card payments only. See the{" "}
                  <a href="/terms#billing" target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    terms
                  </a>
                  .
                </span>
              </label>
              )}
              <InvoiceToggle checked={invoiceOn} onChange={setInvoiceOn} />
              <EmbeddedCheckoutProvider
                // Remounting per pack and per auto top-up choice is required: the
                // provider caches the client secret it was created with, so a change
                // without a new key would pay for the previous one.
                key={`${selectedPack.id}:${autoOn}:${invoiceOn}:${clicked}`}
                stripe={stripePromise}
                options={{ fetchClientSecret }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
