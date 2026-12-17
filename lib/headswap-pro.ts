/**
 * Nano HeadSwap Pro: constants, price and the settlement rule. Pure (no database, no network),
 * so the rules can be tested on their own (scripts/check-headswap-pro.mjs).
 *
 * How a swap is paid for (the same reserve-then-settle model as every other hosted tool):
 *   1. the page asks /api/headswap/hold for n images (variations, x people for a group swap): credits are reserved and a
 *      signed ticket comes back;
 *   2. the page sends the swap to the gateway with that ticket (the gateway refuses a swap without one);
 *   3. /api/headswap/settle asks the gateway how the job ended and charges what was delivered, or gives it all back.
 */

/** The one place the public name lives. */
export const HEADSWAP_PRO_NAME = "Nano HeadSwap Pro";
export const HEADSWAP_PRO_TAGLINE = "Starring you.";
/** The model version the tool opens with (Nano HeadSwap Pro 2.0, launched 2026-12-04; 1.0 can still be chosen in the tool). */
export const HEADSWAP_PRO_VERSION = "2.0";
export const HEADSWAP_PRO_LATEST_NAME = `${HEADSWAP_PRO_NAME} ${HEADSWAP_PRO_VERSION}`;
/** The tool and the group page with 2.0 chosen, and the 1.0 vs 2.0 section of the launch page. */
export const HEADSWAP_PRO_TOOL_URL = "/headswap-pro/index.html?model=v2";
export const HEADSWAP_PRO_GROUP_URL = "/headswap-pro/group.html?model=v2";
export const HEADSWAP_PRO_COMPARE_URL = "/headswap-pro#pro2";
export const HEADSWAP_PRO_SERVICE = "headswap-pro";

/** Credits for one delivered image (1 credit = $0.01). */
export const HEADSWAP_PRO_CREDITS_PER_IMAGE = 20;
export const HEADSWAP_PRO_MAX_VARIATIONS = 4;
/** People given a new head in one group swap (public/headswap-pro/group.html). The gateway's HS_GROUP_MAX_PEOPLE must be the same. */
export const HEADSWAP_PRO_MAX_PEOPLE = 6;
/** Photos in one batch (public/headswap-pro/batch.html, MAX_PHOTOS, says the same: change both). Batch is for accounts that have bought credits. */
export const HEADSWAP_PRO_BATCH_MAX = 20;

/** The day Nano HeadSwap Pro 2.0 became the default model (2026-12-04, PT). */
export const HEADSWAP_PRO_2_LAUNCH_DATE = "2026-12-04";
/** The tool pages with the 1.0 / 2.0 choice went live at 15:20 PT on 2026-12-04 (Vercel production deploy of f9a71c3). Every swap
 *  reserved before that ran on 1.0 (the old pages sent no model and the gateway's default was v1). */
export const HEADSWAP_PRO_ALL_V1_BEFORE_ISO = "2026-12-04T23:20:00Z";
/** Reservations record their model ("model_version") from 19:29 PT on 2026-12-04 (production deploy of 2794d14). Those between the
 *  two times ran on 2.0 or 1.0, whichever the person picked, but the reservation does not say which. */
export const HEADSWAP_PRO_MODEL_RECORDED_FROM_ISO = "2026-12-05T03:29:00Z";
/** The models a swap can run on, as the tool pages send them ("model" on /api/swap and /api/headswap/hold). */
export const HEADSWAP_PRO_MODELS = { v1: "Pro 1.0", v2: "Pro 2.0" } as const;
export type HeadswapModel = keyof typeof HEADSWAP_PRO_MODELS;
export function parseHeadswapModel(v: unknown): HeadswapModel | null {
  return v === "v1" || v === "v2" ? v : null;
}
/** The ways a swap is made: one person (index.html), a group (group.html) or a batch (batch.html). */
export const HEADSWAP_PRO_KINDS = { one: "One person", group: "Group", batch: "Batch" } as const;
export type HeadswapKind = keyof typeof HEADSWAP_PRO_KINDS;
export function parseHeadswapKind(v: unknown): HeadswapKind | null {
  return v === "one" || v === "group" || v === "batch" ? v : null;
}

/**
 * What 2.0 changes, in one English sentence for pages, llms.txt and facts.json. Every claim is one of the five takes of
 * The Director's Cut (app/headswap-pro/cut-copy.ts): the same photo and the same new head, one run on each model, no retouching.
 */
export const HEADSWAP_PRO_2_SUMMARY_EN =
  "Version 2.0, the default since 4 December 2026 (1.0 can still be chosen in the tool), keeps a truer likeness of the new head, rebuilds the background behind it in group photos so no trace of the old hair is left, renders the skin in the photo's own light and colour, and keeps the original pose at steep angles.";
export const HEADSWAP_PRO_GROUP_EN = `Group swap (/headswap-pro/group.html): a new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo, ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person per take, or click just one person.`;

export const HEADSWAP_PRO_HOLD_TTL_SECONDS = 60 * 60;
/**
 * Reservations an account may have open at once. Since 12/17 the gateway's scheduler keeps the order (fair share per account,
 * Pro > credits > free, at most 2 of one account running while others wait), so this is only a ceiling against runaway tabs,
 * not what keeps the line moving.
 */
export const HEADSWAP_PRO_MAX_OPEN_FREE = 2;
export const HEADSWAP_PRO_MAX_OPEN_PAID = 10;
export function headswapMaxOpen(paid: boolean): number {
  return paid ? HEADSWAP_PRO_MAX_OPEN_PAID : HEADSWAP_PRO_MAX_OPEN_FREE;
}
/** How long a ticket is good for: long enough to pick the head photo, not worth keeping. */
export const HEADSWAP_PRO_TICKET_TTL_SECONDS = 20 * 60;

/** Off until HEADSWAP_PRO=1 is set, which happens only after the gateway is deployed. */
export function headswapProEnabled(env: string | undefined = process.env.HEADSWAP_PRO): boolean {
  return env === "1";
}

export function creditsFor(images: number): number {
  return HEADSWAP_PRO_CREDITS_PER_IMAGE * images;
}

/** The variation count from a request, or null when it is not 1 to 4. */
export function parseVariations(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= HEADSWAP_PRO_MAX_VARIATIONS ? v : null;
}

/** The number of people from a request: 1 when it is not given (a one-person swap), null when it is not 1 to HEADSWAP_PRO_MAX_PEOPLE. */
export function parsePeople(v: unknown): number | null {
  if (v === undefined || v === null) return 1;
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= HEADSWAP_PRO_MAX_PEOPLE ? v : null;
}

/** A RunPod job id as the gateway returns it, checked before it is stored or put in a URL. */
export function isGatewayJobId(v: unknown): v is string {
  return typeof v === "string" && /^[A-Za-z0-9-]{8,80}$/.test(v);
}

export type GatewayJob =
  | { found: true; status: string; billable_images?: number; watermarked?: boolean }
  | { found: false }
  | { error: string };

export type SettlementDecision =
  | { action: "capture"; amount: number }
  | { action: "release"; reason: string }
  | { action: "wait" }
  | { action: "unreachable"; message: string };

/**
 * What to do with an open reservation, given what the gateway says about the job.
 * Charged: what was delivered (billable images x the price), never more than was reserved.
 * A failed job costs nothing. A render that was owed a watermark and came back without one is
 * not delivered, so it costs nothing either. Not final yet: wait.
 */
export function decideSettlement(reserved: number, job: GatewayJob, owedWatermark: boolean): SettlementDecision {
  if ("error" in job) return { action: "unreachable", message: job.error };
  if (!job.found) return { action: "release", reason: "gateway_job_missing" };
  if (job.status === "error") return { action: "release", reason: "render_failed" };
  if (job.status !== "done") return { action: "wait" };
  if (owedWatermark && job.watermarked !== true) return { action: "release", reason: "watermark_missing" };
  const n = Number.isInteger(job.billable_images) ? (job.billable_images as number) : 0;
  if (n < 1) return { action: "release", reason: "render_failed" };
  return { action: "capture", amount: Math.min(reserved, creditsFor(n)) };
}
