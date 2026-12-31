import { CREDIT_PACKS, baseCredits, currentPackOffer, formatPackListPrice, formatPackPrice, packChargeCents, packPercentOff, suggestPack, totalCredits, type CreditPack } from "@/lib/credit-packs";
import { BLACK_FRIDAY_ENDS_AT } from "@/lib/black-friday";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE } from "@/lib/headswap-pro";

/**
 * NanoPocket Pro: the accounts that use the site as a working tool, recognised from what they do.
 *
 * Nobody signs up for it and nobody pays for it. In the 30 days before 2026-12-17 a handful of accounts (most of them
 * HeadSwap Pro users swapping one person inside group photos) made 100-300 photo jobs a day and bought a $20 pack each
 * time they ran out, several times a day, by hand. They never wrote to us; a personal email felt wrong to the owner, so
 * the site says it instead: in /account and on the HeadSwap Pro page, with perks that suit that way of working.
 *
 * Any one of the three is enough, counted over the last PRO_WINDOW_DAYS days. The status follows the activity: an
 * account that stops falls out of it 30 days later, and comes back as soon as it qualifies again.
 */
export const PRO_WINDOW_DAYS = 30;
export const PRO_MIN_PURCHASES = 3;
/** The three top-ups must add up to at least this: three $5 Starter packs alone are not enough (owner, 12/17). */
export const PRO_MIN_PURCHASES_PAID_CENTS = 4_000;
export const PRO_MIN_PAID_CENTS = 5_000;
/**
 * Credits used in the window on any tool, photo or video. Was "150 photo jobs" (12/17), which left out heavy video users
 * who pay a little at a time (owner, 12/22). 3,000 is 150 HeadSwap Pro images; every member who qualified by photo jobs
 * on 12/22 had used 3,980 or more.
 */
export const PRO_MIN_CREDITS_USED = 3_000;

/**
 * Pro members get this much more on every credit pack, at checkout and on automatic top-ups: 10% while the Black Friday
 * sale prices last, 20% from the moment the sale ends (owner, 2026-12-22: "先加送20%试一下", a trial). The checkout
 * decides the extra when it opens and the webhook grants what the checkout decided, so a pack bought at a sale price
 * keeps its 10%.
 */
export const PRO_BONUS_PERCENT_DURING_SALE = 10;
export const PRO_BONUS_PERCENT_REGULAR = 20;
/** The day the 20% starts, as the copy states it. */
export const PRO_BONUS_REGULAR_FROM_LABEL = "Dec 25";

export function proBonusPercent(now: number = Date.now()): number {
  return now < BLACK_FRIDAY_ENDS_AT ? PRO_BONUS_PERCENT_DURING_SALE : PRO_BONUS_PERCENT_REGULAR;
}

/** True while the members' extra is still the sale-time one and a bigger one is on its way. */
export function proBonusRisesLater(now: number = Date.now()): boolean {
  return proBonusPercent(now) < PRO_BONUS_PERCENT_REGULAR;
}

/** "From Dec 25, when the sale ends, it is 20%." while the sale lasts, "" after. Billing wording, English only. */
export function proBonusRiseSentence(now: number = Date.now()): string {
  return proBonusRisesLater(now)
    ? `From ${PRO_BONUS_REGULAR_FROM_LABEL}, when the sale prices end, the Pro extra goes up to ${PRO_BONUS_PERCENT_REGULAR}%.`
    : "";
}

/** What the credit perk is today, for people who are not Pro yet: "every pack gives 10% more credits (20% from Dec 25 ...)". */
export function proPerkPhrase(now: number = Date.now()): string {
  const pct = proBonusPercent(now);
  return proBonusRisesLater(now)
    ? `every credit pack gives ${pct}% more credits than it does for regular accounts (${PRO_BONUS_PERCENT_REGULAR}% from ${PRO_BONUS_REGULAR_FROM_LABEL}, when the sale prices end)`
    : `every credit pack gives ${pct}% more credits than it does for regular accounts`;
}

/**
 * NanoPocket Pro on the video pages (owner, 12/22: video users must see that video counts). One English sentence (billing
 * wording) for a member, for an account that is not Pro yet (with its own last 30 days), or for someone signed out (null).
 */
export function proVideoNote(status: { active: boolean; activity: ProActivity } | null, now: number = Date.now()): string {
  const pct = proBonusPercent(now);
  const later = proBonusRisesLater(now)
    ? ` (${PRO_BONUS_PERCENT_REGULAR}% from ${PRO_BONUS_REGULAR_FROM_LABEL}, when the sale prices end)`
    : "";
  if (status?.active) {
    return `Your account is NanoPocket Pro: every credit pack gives you ${pct}% more credits than regular accounts${later}, for video and every other tool.`;
  }
  const rule = `Video counts toward NanoPocket Pro: use ${PRO_MIN_CREDITS_USED.toLocaleString("en-US")} credits on any tool, video included, or pay $${PRO_MIN_PAID_CENTS / 100} for credits, within ${PRO_WINDOW_DAYS} days, and your account becomes Pro by itself, with ${pct}% more credits on every pack${later}. Nothing to sign up for.`;
  if (!status) return rule;
  const a = status.activity;
  const paid = `$${(a.paidCents / 100).toFixed(a.paidCents % 100 === 0 ? 0 : 2)}`;
  return `${rule} You, last ${PRO_WINDOW_DAYS} days: ${a.creditsUsed.toLocaleString("en-US")} credits used, ${paid} paid.`;
}

/**
 * The same for the HeadSwap Pro pages (owner, 12/22): the launch page and the studio (index, group, batch). 3,000 credits
 * is put as HeadSwap Pro images, the unit these users count in.
 */
export function proHeadSwapNote(status: { active: boolean; activity: ProActivity } | null, now: number = Date.now()): string {
  const pct = proBonusPercent(now);
  const later = proBonusRisesLater(now)
    ? ` (${PRO_BONUS_PERCENT_REGULAR}% from ${PRO_BONUS_REGULAR_FROM_LABEL}, when the sale prices end)`
    : "";
  if (status?.active) {
    return `Your account is NanoPocket Pro: every credit pack gives you ${pct}% more credits than regular accounts${later}, and your head swaps get the highest priority in line.`;
  }
  const images = Math.round(PRO_MIN_CREDITS_USED / HEADSWAP_PRO_CREDITS_PER_IMAGE);
  const rule = `Every head swap counts toward NanoPocket Pro: use ${PRO_MIN_CREDITS_USED.toLocaleString("en-US")} credits on any tool (${images} HeadSwap Pro images), or pay $${PRO_MIN_PAID_CENTS / 100} for credits, within ${PRO_WINDOW_DAYS} days, and your account becomes Pro by itself, with ${pct}% more credits on every pack${later} and the highest priority in line. Nothing to sign up for.`;
  if (!status) return rule;
  const a = status.activity;
  const paid = `$${(a.paidCents / 100).toFixed(a.paidCents % 100 === 0 ? 0 : 2)}`;
  return `${rule} You, last ${PRO_WINDOW_DAYS} days: ${a.creditsUsed.toLocaleString("en-US")} credits used, ${paid} paid.`;
}

/** How an account becomes Pro, in one English sentence for people who are not Pro yet. */
export function proHowToJoinSentence(): string {
  return `Pay $${PRO_MIN_PAID_CENTS / 100} or more for credits within ${PRO_WINDOW_DAYS} days, make ${PRO_MIN_PURCHASES} or more top-ups adding up to $${PRO_MIN_PURCHASES_PAID_CENTS / 100}, or use ${PRO_MIN_CREDITS_USED.toLocaleString("en-US")} or more credits on any tool, photo or video, and your account becomes NanoPocket Pro by itself. There is nothing to sign up for.`;
}

export interface ProActivity {
  /** Credit purchases (checkout and auto top-up) in the window. */
  purchases: number;
  /** What those purchases collected, in cents. */
  paidCents: number;
  /** Credits charged for finished jobs on every tool, photo and video. */
  creditsUsed: number;
}

export type ProReason = "purchases" | "paid" | "usage";

export function proReasons(a: ProActivity): ProReason[] {
  const reasons: ProReason[] = [];
  if (a.purchases >= PRO_MIN_PURCHASES && a.paidCents >= PRO_MIN_PURCHASES_PAID_CENTS) reasons.push("purchases");
  if (a.paidCents >= PRO_MIN_PAID_CENTS) reasons.push("paid");
  if (a.creditsUsed >= PRO_MIN_CREDITS_USED) reasons.push("usage");
  return reasons;
}

export function isProActivity(a: ProActivity): boolean {
  return proReasons(a).length > 0;
}

/** The Pro extra on one pack: proBonusPercent() of the credits bought, on top of the pack's own bonus. */
export function proBonusCredits(pack: CreditPack, now: number = Date.now()): number {
  return Math.round((baseCredits(pack) * proBonusPercent(now)) / 100);
}

export interface ProPackOption {
  pack: CreditPack;
  /** Everything the pack adds for a Pro member: its credits, its own bonus and the Pro extra. */
  credits: number;
  /** Price as charged now, e.g. "$16". */
  price: string;
  /** The pack's list price, e.g. "$20". */
  listPrice: string;
  /** True while a sale charges less than the list price. */
  onSale: boolean;
  /** "$20 Standard pack (now $16)" during a sale, "$20 Standard pack" otherwise. */
  label: string;
  /** Credits per dollar charged, rounded. */
  perDollar: number;
}

/** A pack as a Pro member gets it. */
export function proPackOption(pack: CreditPack, now: number = Date.now()): ProPackOption {
  const credits = totalCredits(pack) + proBonusCredits(pack, now);
  const cents = packChargeCents(pack, now);
  const price = formatPackPrice(pack, now);
  const listPrice = formatPackListPrice(pack);
  const onSale = packPercentOff(pack, now) > 0;
  return {
    pack,
    credits,
    price,
    listPrice,
    onSale,
    label: `${listPrice} ${pack.name} pack${onSale ? ` (now ${price})` : ""}`,
    perDollar: cents > 0 ? Math.round((credits * 100) / cents) : 0,
  };
}

/**
 * The packs put to a Pro member side by side: the one that covers what is missing (Standard at least), and the bigger packs
 * after it, cheapest first. They choose; the message says that the bigger ones give more credits per dollar.
 */
export function proPackOptions(shortfall: number, now: number = Date.now()): ProPackOption[] {
  // Never smaller than Standard: these accounts buy Standard or more, and Starter is not worth showing them.
  const standardIndex = CREDIT_PACKS.findIndex((p) => p.id === "standard");
  const firstIndex = Math.max(CREDIT_PACKS.indexOf(suggestPack(shortfall)), standardIndex);
  const first = CREDIT_PACKS[firstIndex];
  const bigger = CREDIT_PACKS.filter((p, i) => i > firstIndex && (p.id === "pro" || p.id === "studio"));
  return [first, ...bigger].map((p) => proPackOption(p, now));
}

/** One English sentence for a low-balance message: the packs and what each adds, and that bigger is better value. */
export function proPacksSentence(options: ProPackOption[]): string {
  const list = options.map((o) => `the ${o.label} adds ${o.credits.toLocaleString("en-US")} credits`).join("; ");
  const sale = options.some((o) => o.onSale) ? ` ${currentPackOffer()?.name} prices until ${currentPackOffer()?.endsLabel}.` : "";
  const rise = proBonusRiseSentence();
  const after = rise ? ` ${rise}` : "";
  if (options.length < 2) return `${list[0].toUpperCase()}${list.slice(1)}.${sale}${after}`;
  const small = options[0];
  const big = options[options.length - 1];
  return `${list[0].toUpperCase()}${list.slice(1)}.${sale} Choose any size; the bigger the pack, the more you get: ${big.pack.name} gives ${big.perDollar} credits per dollar, ${small.pack.name} ${small.perDollar}.${after}`;
}

/** What someone told us they use NanoPocket for, from the Pro card in /account. Stored in their account's metadata. */
export const PRO_USE_CASES = [
  { id: "client_retouching", label: "Photo editing for clients" },
  { id: "events", label: "Wedding and event photos" },
  { id: "ecommerce", label: "Product, e-commerce or marketing images" },
  { id: "content", label: "Social media or video content" },
  { id: "personal", label: "Personal projects" },
  { id: "other", label: "Something else" },
] as const;

export type ProUseCase = (typeof PRO_USE_CASES)[number]["id"];

export function isProUseCase(v: unknown): v is ProUseCase {
  return typeof v === "string" && PRO_USE_CASES.some((u) => u.id === v);
}
