/**
 * Nano FaceSwap Pro: constants, price and the settlement rule. Pure (no database, no network).
 *
 * It runs beside Nano FaceStudio Online (/face-studio, lib/facestudio.ts), which is unchanged. How a swap is paid for is the
 * same reserve-then-settle model as every other hosted tool:
 *   1. the page asks /api/faceswap/hold for faces x results: the credits are reserved and a signed ticket comes back;
 *   2. the page sends the swap to the gateway (headswap-gateway/faceswap1/app.py) with that ticket;
 *   3. /api/faceswap/settle asks the gateway how it ended and charges the faces that were swapped, or gives it all back.
 */

export const FACESWAP_PRO_NAME = "Nano FaceSwap Pro";
export const FACESWAP_PRO_VERSION = "1.0";
export const FACESWAP_PRO_LATEST_NAME = `${FACESWAP_PRO_NAME} ${FACESWAP_PRO_VERSION}`;
/** The introduction, the tool and Batch. */
export const FACESWAP_PRO_PATH = "/faceswap-pro";
export const FACESWAP_PRO_TOOL_URL = "/faceswap-pro/index.html";
export const FACESWAP_PRO_BATCH_URL = "/faceswap-pro/batch.html";
export const FACESWAP_PRO_SERVICE = "faceswap-pro";
export const FACESWAP_PRO_LAUNCH_DATE = "2026-12-22";

/** Credits for one swapped face in one result (1 credit = $0.01). */
export const FACESWAP_PRO_CREDITS_PER_FACE = 20;
export const FACESWAP_PRO_MAX_RESULTS = 4;
/** Photos of the same new person that one swap can use. */
export const FACESWAP_PRO_MAX_REFS = 4;
/** People in one photo who can get a new face. The gateway's MAX_FACES must be the same. */
export const FACESWAP_PRO_MAX_PEOPLE = 20;
/** Photos in one batch (public/faceswap-pro/batch.js, MAX, says the same: change both). For accounts that have bought credits. */
export const FACESWAP_PRO_BATCH_MAX = 20;
/** Longest side of a result; a larger photo comes back at this size. */
export const FACESWAP_PRO_MAX_SIDE = 4096;
export const FACESWAP_PRO_MAX_UPLOAD_MB = 25;

export const FACESWAP_PRO_HOLD_TTL_SECONDS = 2 * 60 * 60;
export const FACESWAP_PRO_TICKET_TTL_SECONDS = 10 * 60;
/** Reservations an account may have open at once; the gateway keeps the order. */
export const FACESWAP_PRO_MAX_OPEN_FREE = 2;
export const FACESWAP_PRO_MAX_OPEN_PAID = 6;
export function faceswapProMaxOpen(paid: boolean): number {
  return paid ? FACESWAP_PRO_MAX_OPEN_PAID : FACESWAP_PRO_MAX_OPEN_FREE;
}

export type FaceswapKind = "one" | "batch";
export function parseFaceswapKind(v: unknown): FaceswapKind {
  return v === "batch" ? "batch" : "one";
}

/** A whole number from 1 to `max`, or null. */
export function parseCount(v: unknown, max: number): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= max ? v : null;
}

export function faceswapCredits(faces: number): number {
  return FACESWAP_PRO_CREDITS_PER_FACE * faces;
}

/** A job id as the gateway makes it, checked before it is stored or put in a URL. */
export function isFaceswapJobId(v: unknown): v is string {
  return typeof v === "string" && /^f-[0-9a-f]{32}$/.test(v);
}

export type FaceswapJob =
  | { found: true; status: string; billable_images?: number; watermarked?: boolean }
  | { found: false }
  | { error: string };

export type FaceswapSettlement =
  | { action: "capture"; amount: number }
  | { action: "release"; reason: string }
  | { action: "wait" }
  | { action: "unreachable"; message: string };

/**
 * What to do with an open reservation, given what the gateway says about the job. Charged: every face that was swapped, in
 * every result, never more than was reserved. A face that did not change is not counted. A result that owed a watermark and
 * came back without one is not charged.
 */
export function decideFaceswapSettlement(reserved: number, job: FaceswapJob, owedWatermark: boolean): FaceswapSettlement {
  if ("error" in job) return { action: "unreachable", message: job.error };
  if (!job.found) return { action: "release", reason: "gateway_job_missing" };
  if (job.status === "error") return { action: "release", reason: "render_failed" };
  if (job.status !== "done") return { action: "wait" };
  if (owedWatermark && job.watermarked !== true) return { action: "release", reason: "watermark_missing" };
  const n = Number.isInteger(job.billable_images) ? (job.billable_images as number) : 0;
  if (n < 1) return { action: "release", reason: "render_failed" };
  return { action: "capture", amount: Math.min(reserved, faceswapCredits(n)) };
}
