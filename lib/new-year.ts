/**
 * New Year pack 2027 (owner, 2026-12-31: "给我们50刀的credit包裹做成新年礼包 在原来的价格上打九折"): the $50 Pro
 * pack is 10% off, $45 instead of $50, from 2 January 00:00 to 15 January 23:59, Pacific time, right after the
 * Christmas gift ends. The pack keeps its 5,750 credits; only the charge is smaller. Pro members still get their
 * extra on top (lib/pro-member.ts), and automatic top-ups of the pack are charged the same price. No limit per
 * account.
 *
 * Read by the clock, like the Black Friday sale (lib/black-friday.ts): checkout charges the regular price from the
 * instant the window ends and every page drops the offer the next time it renders. Billing wording stays English.
 */

/** 31 December 2026, 10:45 pm PST: the first instant after the Christmas gift (lib/christmas.ts CHRISTMAS_ENDS_AT). */
export const NEW_YEAR_STARTS_AT = Date.parse("2027-01-01T06:45:00Z");
/** 16 January 2027, 00:00 PST: the first instant at the regular price again. */
export const NEW_YEAR_ENDS_AT = Date.parse("2027-01-16T08:00:00Z");
export const NEW_YEAR_STARTS_LABEL = "Dec 31";
export const NEW_YEAR_ENDS_LABEL = "Jan 15, 11:59 pm PT";
/** Stamped on checkout metadata so these purchases can be counted later. */
export const NEW_YEAR_CAMPAIGN = "new-year-2027";
/** The offer's name on the pack card and in receipts. */
export const NEW_YEAR_OFFER_NAME = "New Year pack";

/** Percent off each credit pack while the New Year pack runs, by pack id. */
export const NEW_YEAR_PACK_PERCENT_OFF: Readonly<Record<string, number>> = {
  pro: 10,
};

export function newYearOn(now: number = Date.now()): boolean {
  return now >= NEW_YEAR_STARTS_AT && now < NEW_YEAR_ENDS_AT;
}
