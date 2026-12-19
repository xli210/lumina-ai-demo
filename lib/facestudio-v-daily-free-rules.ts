/**
 * The daily free video face swap's numbers, shared by the server (lib/facestudio-v-daily-free.ts)
 * and, once it is on, the public copy. Pure: no database, no network.
 *
 * Owner, 2026-12-18: one free Fast video face swap a day, no watermark, not enhanced
 * (the clip's own size), with a look at what the enhancer would have made.
 */

/** Longest clip, in seconds, of the daily free video (the studio's free Fast limit). */
export const VIDEO_DAILY_FREE_SECONDS = 5;

/** The only studio mode the daily free video is for. */
export const VIDEO_DAILY_FREE_MODE = "fast";

/** The most credits a daily free video may reserve: a 5 s Fast clip is ~20–40. Anything above is not this offer. */
export const VIDEO_DAILY_FREE_MAX_CREDITS = 60;

/** Tries a day (failed renders included) before the day's free video counts as used. */
export const VIDEO_DAILY_FREE_ATTEMPTS = 3;

/**
 * Site-wide ceiling per day from FSV_DAILY_FREE_CAP. Unset or 0 = the offer is off: the studio
 * must know the free token ("f":1) before the site hands any out, so it starts off.
 */
export function videoDailyFreeCap(env: string | undefined = process.env.FSV_DAILY_FREE_CAP): number {
  if (env === undefined || env.trim() === "") return 0;
  const n = Number.parseInt(env, 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * While FSV_DAILY_FREE_TEST_USERS lists user ids (comma or space separated), only those accounts
 * see the offer, and they skip the free-claim check (a test account made on the owner's network is
 * refused sign-up credits): the live test before it opens to everyone. Unset or empty = no restriction.
 */
export function videoDailyFreeTestUsers(env: string | undefined = process.env.FSV_DAILY_FREE_TEST_USERS): Set<string> | null {
  const ids = (env ?? "").split(/[\s,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  return ids.length ? new Set(ids) : null;
}

/**
 * The day's ceiling once the offer is open to every account, else 0: FSV_DAILY_FREE_PUBLIC, which
 * next.config.mjs works out at build from FSV_DAILY_FREE_CAP and FSV_DAILY_FREE_TEST_USERS (cap set,
 * no test list) and writes into server and browser code alike. The pages, llms.txt and facts.json
 * mention the daily free video only while it is set, so the copy goes live, and comes off, with the
 * offer at the next deploy (an env change needs one anyway): a free claim must always be true.
 */
export const VIDEO_DAILY_FREE_PUBLIC_CAP = Number.parseInt(process.env.FSV_DAILY_FREE_PUBLIC || "0", 10) || 0;
export const VIDEO_DAILY_FREE_PUBLIC = VIDEO_DAILY_FREE_PUBLIC_CAP > 0;
/** The day it opened to every account, for facts.json and llms.txt: set it to the real day when it opens. */
export const VIDEO_DAILY_FREE_SINCE = "2026-12-19";

export type VideoDailyFreeReason = "used" | "sold_out" | "not_eligible" | "off";

export interface VideoDailyFreeState {
  available: boolean;
  reason?: VideoDailyFreeReason;
  seconds: number;
  mode: string;
  /** When the next free video is there: the coming midnight in Los Angeles, ISO. */
  resets_at: string;
}
