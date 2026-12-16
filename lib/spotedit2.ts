/**
 * SpotEdit 2.0 contract: safe to import from both client and server.
 *
 * The page is the static app in public/spotedit2/, shown at /image-edit (app/image-edit/page.tsx) under the site's own
 * navbar. Its API is the SpotEdit 2.0 gateway (headswap-gateway/spotedit2/, served under /se2 by the HeadSwap Pro gateway), in front
 * of the RunPod load-balancer endpoint gmo6pksd9uho7f. Credits work as for HeadSwap Pro:
 *
 *   page ──► /api/spotedit/hold   reserve the edit's price  ──► ticket (e2, signed)
 *   page ──► gateway /api/edit    with the ticket; refused without one, so an unpaid edit never reaches the GPU
 *   page ──► /api/spotedit/job    tie the reservation to the gateway's job
 *   page ──► /api/spotedit/settle the site asks the gateway (GET /api/billing/<job>) and charges or gives back
 *
 * SpotEdit 1.0 (lib/imageedit.ts, /image-edit/launch) keeps running beside it, unchanged.
 */

export const SPOTEDIT2_NAME = "SpotEdit 2.0";
export const SPOTEDIT1_NAME = "SpotEdit 1.0";

/** The public pages. 2.0 took over /image-edit (and its search ranking); 1.0's page moved to /spotedit-1. */
export const SPOTEDIT2_PATH = "/image-edit";
export const SPOTEDIT2_URL = "https://nanopocket.ai/image-edit";
export const SPOTEDIT1_PATH = "/spotedit-1";
/** Straight into the 2.0 editor (the page opens it from the hash). */
export const SPOTEDIT2_LAUNCH = "/image-edit#edit-photo";

/** `service` on credit holds and ledger rows. */
export const SPOTEDIT2_SERVICE = "spotedit2";

/**
 * Credits per finished edit, by the photo's size: [up to this many MP, credits], MP = width x height / 1e6 (not rounded).
 * The gateway's SF_CREDIT_TIERS and the page's data.js CREDIT_TIERS are the same table.
 */
export const SPOTEDIT2_CREDIT_TIERS: ReadonlyArray<readonly [maxMp: number, credits: number]> = [
  [4, 10],
  [12, 15],
  [24, 20],
  [60, 25],
];

export const SPOTEDIT2_CREDITS_FROM = SPOTEDIT2_CREDIT_TIERS[0][1];
export const SPOTEDIT2_CREDITS_MAX = SPOTEDIT2_CREDIT_TIERS[SPOTEDIT2_CREDIT_TIERS.length - 1][1];
export const SPOTEDIT2_MAX_MP = SPOTEDIT2_CREDIT_TIERS[SPOTEDIT2_CREDIT_TIERS.length - 1][0];

export function spotedit2CreditsFor(width: number, height: number): number {
  const mp = (width * height) / 1e6;
  return (SPOTEDIT2_CREDIT_TIERS.find(([maxMp]) => mp <= maxMp) ?? SPOTEDIT2_CREDIT_TIERS[SPOTEDIT2_CREDIT_TIERS.length - 1])[1];
}

/** A price the page may ask to reserve: one of the tiers. The gateway refuses a ticket worth less than the photo's price. */
export function isSpotEdit2Price(v: unknown): v is number {
  return typeof v === "number" && SPOTEDIT2_CREDIT_TIERS.some(([, c]) => c === v);
}

/**
 * Launch price (owner 2026-12-16): every finished edit is charged 30% less until the end of Black Friday, Dec 24, 11:59 pm
 * PT, the same deadline as the sale, so there is one date to remember. The page still reserves the regular price, because
 * the gateway refuses a ticket worth less than its own price for the photo; the settlement then charges the launch price
 * and gives the rest back (lib/spotedit2-server.ts). A hold made while the offer is on keeps it, even if it settles later.
 * public/spotedit2/data.js shows the same numbers on the page.
 */
export const SPOTEDIT2_LAUNCH_PERCENT_OFF = 30;
export const SPOTEDIT2_LAUNCH_ENDS_AT = Date.parse("2026-12-25T07:59:59Z");
export const SPOTEDIT2_LAUNCH_ENDS_LABEL = "Dec 24, 11:59 pm PT";

export function spotedit2LaunchOn(now: number = Date.now()): boolean {
  return now <= SPOTEDIT2_LAUNCH_ENDS_AT;
}

/** A regular price at the launch discount: 10 → 7, 15 → 11, 20 → 14, 25 → 18. */
export function spotedit2LaunchCredits(credits: number, percentOff: number = SPOTEDIT2_LAUNCH_PERCENT_OFF): number {
  return Math.round((credits * (100 - percentOff)) / 100);
}

/** What a finished edit at this regular price is charged right now. */
export function spotedit2ChargeNow(credits: number, now: number = Date.now()): number {
  return spotedit2LaunchOn(now) ? spotedit2LaunchCredits(credits) : credits;
}

/** The cheapest and dearest charge right now, for the places that quote a range. */
export function spotedit2CreditsRangeNow(now: number = Date.now()): { from: number; max: number } {
  return { from: spotedit2ChargeNow(SPOTEDIT2_CREDITS_FROM, now), max: spotedit2ChargeNow(SPOTEDIT2_CREDITS_MAX, now) };
}

/** The prices as one line, for the places that quote them all. */
export const SPOTEDIT2_PRICE_TEXT = "10 credits up to 4 MP, 15 up to 12 MP, 20 up to 24 MP, 25 up to 60 MP";

/** Edits run one after another on the GPU and the page queues them: a few may be reserved at once. */
export const SPOTEDIT2_MAX_OPEN_FREE = 2;
export const SPOTEDIT2_MAX_OPEN_PAID = 4;
export function spotedit2MaxOpen(paid: boolean): number {
  return paid ? SPOTEDIT2_MAX_OPEN_PAID : SPOTEDIT2_MAX_OPEN_FREE;
}

/** Long enough for a GPU cold start (up to ~7 min), a queue of a few edits and the page's polling. */
export const SPOTEDIT2_HOLD_TTL_SECONDS = 60 * 60;
/** A ticket is used within seconds of being made; the page's retries while a GPU starts stay inside this. */
export const SPOTEDIT2_TICKET_TTL_SECONDS = 20 * 60;

/** The gateway's job ids. */
export function isSpotEdit2JobId(v: unknown): v is string {
  return typeof v === "string" && /^[A-Za-z0-9_-]{6,80}$/.test(v);
}

export type SpotEdit2Job =
  | { found: true; status: string; billable_images?: number; credits?: number; watermarked?: boolean }
  | { found: false }
  | { error: string };

export type SpotEdit2Decision =
  | { action: "capture"; amount: number }
  | { action: "release"; reason: string }
  | { action: "wait" }
  | { action: "unreachable"; message: string };

/**
 * What to do with an open reservation, given what the gateway says about its job. A finished edit is charged its
 * price, never more than was reserved; a failed or unknown one costs nothing; an edit that was owed the watermark and
 * came back without it is not what was sold, so it costs nothing either. Not final yet: wait.
 */
export function decideSpotEdit2Settlement(reserved: number, job: SpotEdit2Job, owedWatermark: boolean): SpotEdit2Decision {
  if ("error" in job) return { action: "unreachable", message: job.error };
  if (!job.found) return { action: "release", reason: "gateway_job_missing" };
  if (job.status === "error") return { action: "release", reason: "edit_failed" };
  if (job.status === "cancelled") return { action: "release", reason: "cancelled" };
  if (job.status !== "done") return { action: "wait" };
  if (owedWatermark && job.watermarked !== true) return { action: "release", reason: "watermark_missing" };
  if ((job.billable_images ?? 0) < 1) return { action: "release", reason: "edit_failed" };
  const price = typeof job.credits === "number" && job.credits > 0 ? job.credits : reserved;
  return { action: "capture", amount: Math.min(reserved, price) };
}
