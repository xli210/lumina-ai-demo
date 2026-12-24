/**
 * Christmas daily draw (owner, 2026-12-24: "抽奖好 付费用户和收费用户两个不同的pool ... 每天送积分上限10000积分 送完为止; 12/24 later: "把两个池都降半" = 5,000 a day
 * ... 只有非薅羊毛用户可以参加"). Alongside the Christmas gift (lib/christmas.ts), same window.
 *
 * - One draw per account per Pacific day.
 * - Two pools, each with its own prizes and its own daily budget: accounts that have bought credits ("paid")
 *   and accounts that have not ("free"). The two budgets add up to DRAW_DAILY_TOTAL credits a day; when a pool's
 *   budget for the day is gone, that pool's draw closes until 00:00 PT.
 * - A prize bigger than what is left in the pool today becomes the biggest prize that still fits.
 * - Same eligibility as the gift: farm accounts can't draw (lib/christmas-draw-server.ts).
 * - Prize credits are Christmas credits: spent first, and what is left after Jan 1 is taken back, like the gift.
 * - Output follows the usual rule: an account that has never bought credits gets the free-account watermark.
 *
 * Pure rules and copy (client-safe). Billing wording stays in English on every locale.
 */
import { CHRISTMAS_ENDS_LABEL, christmasOn } from "@/lib/christmas";

export const DRAW_CAMPAIGN = "xmas-draw-2026";
export const DRAW_PATH = "/christmas#draw";

export type DrawPoolId = "paid" | "free";

export interface DrawPrize {
  credits: number;
  /** Chance in percent; the chances of one pool add up to 100. */
  percent: number;
}

export interface DrawPool {
  id: DrawPoolId;
  label: string;
  /** Credits this pool can give in one Pacific day, all accounts together. */
  daily: number;
  prizes: DrawPrize[];
}

export const DRAW_POOLS: Record<DrawPoolId, DrawPool> = {
  paid: {
    id: "paid",
    label: "Accounts that have bought credits",
    // 9-19 paid accounts are active a day (12/14-12/24): average 220 credits, about 9 draws a day.
    // Halved from 4,000 on 12/24 (owner: "把两个池都降半").
    daily: 2000,
    prizes: [
      { credits: 100, percent: 55 },
      { credits: 200, percent: 30 },
      { credits: 500, percent: 12 },
      { credits: 1500, percent: 3 },
    ],
  },
  free: {
    id: "free",
    label: "Accounts that have not bought credits",
    // 22-92 eligible free accounts are active a day: average 108 credits, about 28 draws a day.
    // Halved from 6,000 on 12/24.
    daily: 3000,
    prizes: [
      { credits: 50, percent: 60 },
      { credits: 100, percent: 28 },
      { credits: 300, percent: 10 },
      { credits: 1000, percent: 2 },
    ],
  },
};

export const DRAW_DAILY_TOTAL = DRAW_POOLS.paid.daily + DRAW_POOLS.free.daily;

export function drawOn(now: number = Date.now()): boolean {
  return christmasOn(now);
}

/** The Pacific calendar day of a moment, YYYY-MM-DD. The draw resets at 00:00 PT. */
export function ptDay(now: number = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(now)
  );
}

/** One draw per account per day: the ledger's idempotency key. */
export function drawKey(day: string, userId: string): string {
  return `${DRAW_CAMPAIGN}:${day}:${userId}`;
}

/** All draws of one day (for the pool budgets): `like` pattern on the idempotency key. */
export function drawDayPattern(day: string): string {
  return `${DRAW_CAMPAIGN}:${day}:%`;
}

/**
 * The prize for a uniform random number r in [0, 1), given what is left in the pool today.
 * A prize that does not fit becomes the biggest one that does; 0 means the pool is empty for today.
 */
export function pickPrize(pool: DrawPool, r: number, remaining: number): number {
  const x = Math.min(Math.max(r, 0), 0.999999) * 100;
  let acc = 0;
  let won = pool.prizes[pool.prizes.length - 1].credits;
  for (const p of pool.prizes) {
    acc += p.percent;
    if (x < acc) {
      won = p.credits;
      break;
    }
  }
  if (won <= remaining) return won;
  const fits = pool.prizes.map((p) => p.credits).filter((c) => c <= remaining);
  return fits.length ? Math.max(...fits) : 0;
}

/** Average prize of a pool, in credits. */
export function expectedPrize(pool: DrawPool): number {
  return pool.prizes.reduce((s, p) => s + (p.credits * p.percent) / 100, 0);
}

export type DrawReason = "not_on" | "signed_out" | "drawn" | "not_eligible" | "empty" | "error";

export interface DrawState {
  on: boolean;
  signed_in: boolean;
  /** Which pool this account draws from (null when signed out or not eligible). */
  pool: DrawPoolId | null;
  /** Can draw now. */
  available: boolean;
  reason: DrawReason | null;
  /** Credits won today, if this account has drawn today. */
  today: number | null;
  /** The day the state is for (PT). */
  day: string;
}

export const DRAW_HEADLINE = "Christmas daily draw";

const ALL_PRIZES = [...DRAW_POOLS.paid.prizes, ...DRAW_POOLS.free.prizes].map((p) => p.credits);

/** "50 to 1,500 credits": the smallest and biggest prize of both pools. */
export const DRAW_RANGE = `${Math.min(...ALL_PRIZES).toLocaleString("en-US")} to ${Math.max(...ALL_PRIZES).toLocaleString("en-US")} credits`;

export const DRAW_LINE = `Sign in once a day until ${CHRISTMAS_ENDS_LABEL} and open a gift: ${DRAW_RANGE}, on any tool.`;

export const DRAW_NOT_ELIGIBLE =
  "This account can't take part in the daily draw. It follows the same rules as our free sign-up credits: one account per person and device, no throwaway email addresses, and accounts that collected free credits with many accounts are left out.";

export const DRAW_EMPTY = "Today's draw credits have all been given out. The draw opens again at 00:00 PT.";

export function drawRules(): string[] {
  return [
    `One draw per account each day (Pacific time), from Dec 24 to ${CHRISTMAS_ENDS_LABEL}. The prize is added to your account at once.`,
    `Two pools: accounts that have bought credits draw from one, accounts that have not from the other. They give at most ${DRAW_POOLS.paid.daily.toLocaleString("en-US")} and ${DRAW_POOLS.free.daily.toLocaleString("en-US")} credits a day, ${DRAW_DAILY_TOTAL.toLocaleString("en-US")} in all; when a pool's credits for the day are gone, its draw closes until 00:00 PT. A prize bigger than what is left that day becomes the biggest prize that still fits.`,
    `Prize credits work on any tool, photo or video. They are Christmas credits: spent first, and whatever is left of them after ${CHRISTMAS_ENDS_LABEL} is taken back. Credits you bought are never touched.`,
    "Accounts our free-credit checks refuse can't draw: more than one account on a device or network, throwaway email addresses, and accounts that collected free credits with many accounts. Only one account per device or network can draw each day.",
    "Results follow the usual rule: an account that has never bought credits gets the free-account watermark. Buy any pack and they come out clean.",
    "The draw is free. Nothing to buy, and buying does not change your chances within your pool.",
  ];
}
