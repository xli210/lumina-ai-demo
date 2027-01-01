/**
 * Christmas 2026 gift (owner, 2026-12-23): every signed-in account may claim 200 credits once, from
 * 24 December 00:00 to 1 January 23:59, Pacific time. The credits are for use by 1 January: any of
 * the 200 still unspent after that are taken back (the gift counts as spent first). Accounts that
 * the free-credit rules refuse (lib/free-claim.ts), and accounts whose free credits were cleared for
 * farming, cannot claim it. At most CHRISTMAS_CAP accounts get it.
 *
 * No discount: Black Friday ends on 24 December as announced. Output follows the usual rule: an
 * account that has never bought credits gets the free-account watermark.
 *
 * Pure rules and copy (client-safe). The claim itself is lib/christmas-server.ts. Billing wording
 * stays in English on every locale.
 */
import { PRO_BONUS_PERCENT_REGULAR, proHowToJoinSentence } from "@/lib/pro-member";

/** 24 December 2026, 00:00 PST. */
export const CHRISTMAS_STARTS_AT = Date.parse("2026-12-24T08:00:00Z");
/** 31 December 2026, 10:45 pm PST: the first instant after the gift (claims and use). Ended early at the owner's word
 *  (was 2 January 00:00 PST) so the New Year pack starts at once. */
export const CHRISTMAS_ENDS_AT = Date.parse("2027-01-01T06:45:00Z");
export const CHRISTMAS_ENDS_LABEL = "Dec 31, 10:45 pm PT";
export const CHRISTMAS_STARTS_LABEL = "Dec 24";
export const CHRISTMAS_CREDITS = 200;
/** Accounts that can get the gift in all. */
export const CHRISTMAS_CAP = 3000;
export const CHRISTMAS_CAMPAIGN = "xmas-2026";
export const CHRISTMAS_PATH = "/christmas";

export function christmasOn(now: number = Date.now()): boolean {
  return now >= CHRISTMAS_STARTS_AT && now < CHRISTMAS_ENDS_AT;
}

/** One gift per account: the ledger's idempotency key. */
export function christmasGiftKey(userId: string): string {
  return `${CHRISTMAS_CAMPAIGN}:${userId}`;
}

export type ChristmasReason = "not_on" | "signed_out" | "claimed" | "not_eligible" | "sold_out" | "error";

export interface ChristmasState {
  on: boolean;
  signed_in: boolean;
  claimed: boolean;
  /** Can claim now. */
  available: boolean;
  reason: ChristmasReason | null;
}

/** What 200 credits buy, at the regular prices (credits only, never dollars). */
export const CHRISTMAS_BUYS =
  "10 HeadSwap Pro images, 20 photo face swaps, or a short video face swap";

export const CHRISTMAS_HEADLINE = `${CHRISTMAS_CREDITS} free credits for Christmas`;

export const CHRISTMAS_LINE = `Sign in and claim ${CHRISTMAS_CREDITS} credits once, until ${CHRISTMAS_ENDS_LABEL}. Use them on any tool, photo or video, by then.`;

/** Why an account cannot claim, in plain words (shown to that account only). */
export const CHRISTMAS_NOT_ELIGIBLE =
  "This account can't claim the Christmas credits. They follow the same rules as our free sign-up credits: one account per person and device, no throwaway email addresses, and accounts that collected free credits with many accounts are left out. Buying credits always works.";

export const CHRISTMAS_SOLD_OUT = `All ${CHRISTMAS_CAP.toLocaleString("en-US")} Christmas gifts have been claimed.`;

/** The rules, in order, for the page and its FAQ. */
export function christmasRules(): string[] {
  return [
    `Every signed-in account can claim ${CHRISTMAS_CREDITS} credits once, from ${CHRISTMAS_STARTS_LABEL} to ${CHRISTMAS_ENDS_LABEL}. New accounts can claim too.`,
    `Use them on any tool, photo or video, by ${CHRISTMAS_ENDS_LABEL}. Christmas credits are spent first; whatever is left of the ${CHRISTMAS_CREDITS} after that date is taken back. Credits you bought are never touched.`,
    "Accounts our free-credit checks refuse can't claim it: more than one account on a device or network, throwaway email addresses, and accounts that collected free credits with many accounts.",
    `At most ${CHRISTMAS_CAP.toLocaleString("en-US")} accounts get the gift; when they are gone, the offer ends early and this page says so.`,
    "Results follow the usual rule: an account that has never bought credits gets the free-account watermark. Buy any pack and they come out clean.",
    "There is no discount on credit packs: the Black Friday prices end on Dec 24, 11:59 pm PT, as announced.",
  ];
}

/** NanoPocket Pro (lib/pro-member.ts), as the Christmas page explains it. */
export function christmasProParagraphs(): string[] {
  return [
    `From Dec 25, NanoPocket Pro members get ${PRO_BONUS_PERCENT_REGULAR}% more credits on every credit pack than regular accounts (during Black Friday it was 10%).`,
    proHowToJoinSentence(),
    "Your account page shows whether you are Pro and, if not, how far you are: what you paid and how many credits you used in the last 30 days.",
  ];
}
