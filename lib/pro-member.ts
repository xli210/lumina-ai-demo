import { CREDIT_PACKS, baseCredits, formatPackListPrice, formatPackPrice, packChargeCents, packPercentOff, suggestPack, totalCredits, type CreditPack } from "@/lib/credit-packs";
import { BLACK_FRIDAY_ENDS_LABEL } from "@/lib/black-friday";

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
export const PRO_MIN_PHOTO_JOBS = 150;

/** Pro members get this much more on every credit pack, at checkout and on automatic top-ups. */
export const PRO_BONUS_PERCENT = 10;

export interface ProActivity {
  /** Credit purchases (checkout and auto top-up) in the window. */
  purchases: number;
  /** What those purchases collected, in cents. */
  paidCents: number;
  /** Photo jobs that were made and charged: Face Studio, HeadSwap Pro, SpotEdit. */
  photoJobs: number;
}

export type ProReason = "purchases" | "paid" | "photo_jobs";

export function proReasons(a: ProActivity): ProReason[] {
  const reasons: ProReason[] = [];
  if (a.purchases >= PRO_MIN_PURCHASES && a.paidCents >= PRO_MIN_PURCHASES_PAID_CENTS) reasons.push("purchases");
  if (a.paidCents >= PRO_MIN_PAID_CENTS) reasons.push("paid");
  if (a.photoJobs >= PRO_MIN_PHOTO_JOBS) reasons.push("photo_jobs");
  return reasons;
}

export function isProActivity(a: ProActivity): boolean {
  return proReasons(a).length > 0;
}

/** The Pro extra on one pack: a tenth of the credits bought, on top of the pack's own bonus. */
export function proBonusCredits(pack: CreditPack): number {
  return Math.round((baseCredits(pack) * PRO_BONUS_PERCENT) / 100);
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
  const credits = totalCredits(pack) + proBonusCredits(pack);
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
  const sale = options.some((o) => o.onSale) ? ` Sale prices until ${BLACK_FRIDAY_ENDS_LABEL}.` : "";
  if (options.length < 2) return `${list[0].toUpperCase()}${list.slice(1)}.${sale}`;
  const small = options[0];
  const big = options[options.length - 1];
  return `${list[0].toUpperCase()}${list.slice(1)}.${sale} Choose any size; the bigger the pack, the more you get: ${big.pack.name} gives ${big.perDollar} credits per dollar, ${small.pack.name} ${small.perDollar}.`;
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
