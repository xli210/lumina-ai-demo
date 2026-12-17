import { CREDIT_PACKS, baseCredits, totalCredits, type CreditPack } from "@/lib/credit-packs";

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
  if (a.purchases >= PRO_MIN_PURCHASES) reasons.push("purchases");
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

/**
 * The pack put forward to a Pro member who has run out: the smallest of the two bigger packs ($50, $100) that covers
 * what is missing, else the biggest. Someone who buys $20 several times a day pays more per credit than they need to.
 */
export function proSuggestPack(shortfall: number): CreditPack {
  const bigger = CREDIT_PACKS.filter((p) => p.id === "pro" || p.id === "studio");
  if (bigger.length === 0) return CREDIT_PACKS[CREDIT_PACKS.length - 1];
  return bigger.find((p) => totalCredits(p) + proBonusCredits(p) >= shortfall) ?? bigger[bigger.length - 1];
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
