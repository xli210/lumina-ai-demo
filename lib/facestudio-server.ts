import "server-only";

import {
  FACESTUDIO_DEFAULT_BASE_URL,
  isFaceStudioJobId,
  type FaceStudioMode,
} from "@/lib/facestudio";
import { fetchResultPreferStorage } from "@/lib/facestudio-result";
import { normalizeUpstream } from "@/lib/facestudio-upstream";
import { presignR2Get, r2DownloadsConfig } from "@/lib/r2-sign";

/**
 * Server-side plumbing for the Nano FaceStudio Online gateway.
 *
 * The gateway holds the RunPod key and the R2 credentials, so the browser can
 * never reach either. The console at /face-studio talks only to our own
 * /api/facestudio/* routes, and this module is the single place that sees
 * FACESTUDIO_GATEWAY_TOKEN:
 *
 *   browser ──► /api/facestudio/* (auth + credits) ──► gateway ──► RunPod
 *
 * The two bulk transfers stay out of this path: the browser PUTs the photo
 * straight to storage using a presigned URL the gateway minted, and the
 * result PNG is streamed back through us only because the page draws it on a
 * canvas and therefore needs a same-origin image. A 40 MB upload could not
 * pass through here anyway — a Vercel function body caps out at 4.5 MB.
 */

interface UpstreamConfig {
  baseUrl: string;
  token: string;
}

function upstream(): UpstreamConfig {
  const baseUrl = (
    process.env.FACESTUDIO_BASE_URL || FACESTUDIO_DEFAULT_BASE_URL
  ).replace(/\/+$/, "");
  return { baseUrl, token: process.env.FACESTUDIO_GATEWAY_TOKEN || "" };
}

export function isFaceStudioConfigured(): boolean {
  return !!process.env.FACESTUDIO_GATEWAY_TOKEN;
}

export interface UpstreamResult {
  status: number;
  /** Parsed JSON, or `{ detail }` when the upstream sent something else. */
  body: Record<string, unknown>;
}

/** True for any 2xx. */
export function isOk(result: UpstreamResult): boolean {
  return result.status >= 200 && result.status < 300;
}

/** Read a string field out of an upstream body without prototype lookups. */
export function upstreamString(
  body: Record<string, unknown>,
  key: string
): string | undefined {
  const value = new Map(Object.entries(body)).get(key);
  return typeof value === "string" ? value : undefined;
}

/**
 * Call the gateway with the Bearer token injected.
 *
 * Every route we proxy returns a small JSON document, so this buffers rather
 * than streams. The one exception is the result PNG, handled by
 * `fetchResult` below. Exported for lib/imageedit-server.ts, which shares the
 * gateway and its token.
 */
export async function callUpstream(
  path: string,
  init: { method: "GET" | "POST"; json?: unknown; timeoutMs?: number }
): Promise<UpstreamResult> {
  const { baseUrl, token } = upstream();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };
  if (init.json !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${baseUrl}${path}`, {
    method: init.method,
    headers,
    body: init.json === undefined ? undefined : JSON.stringify(init.json),
    cache: "no-store",
    signal:
      init.timeoutMs === undefined
        ? undefined
        : AbortSignal.timeout(init.timeoutMs),
  });

  // Render's edge serves an HTML page when the service is cold-starting or
  // suspended. normalizeUpstream turns that (and any 5xx that is not the
  // gateway's own error) into a message the console words for the user, rather
  // than handing the page its markup.
  return normalizeUpstream(response.status, await response.text());
}

/* -------------------------------------------------------------------------- */
/* Routes                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Ask the gateway to start a worker. Fire-and-forget: a failure here only
 * means the user pays the cold start they would have paid anyway. The user id
 * is for the gateway's per-person limit.
 */
export async function warmGateway(userId: string): Promise<UpstreamResult> {
  return callUpstream("/v5/api/visit", { method: "POST", json: { user: userId }, timeoutMs: 15_000 });
}

/** Mint a presigned PUT so the browser can upload straight to storage. */
export async function requestUploadTicket(params: {
  filename: string;
  contentType: string;
}): Promise<UpstreamResult> {
  return callUpstream("/v5/api/uploads", {
    method: "POST",
    json: { filename: params.filename, content_type: params.contentType },
    timeoutMs: 30_000,
  });
}

/**
 * Detect faces in an already-uploaded photo.
 *
 * Synchronous by design — the console cannot draw the face cards until it has
 * them. The gateway bounds its own wait below our function timeout so a stuck
 * GPU produces a clean error instead of a platform-level 504.
 */
export async function detectFaces(inputKey: string): Promise<UpstreamResult> {
  return callUpstream("/v5/api/detect", {
    method: "POST",
    json: { input_key: inputKey },
    timeoutMs: 55_000,
  });
}

/**
 * Queue a detect job and return at once: `{ job_id, state: "starting" }`.
 *
 * The asynchronous form of `detectFaces`. The job id carries the time it was
 * queued, so the gateway can cancel one that has waited too long for a GPU
 * without keeping any state.
 */
export async function detectStart(inputKey: string): Promise<UpstreamResult> {
  return callUpstream("/v5/api/detect/start", {
    method: "POST",
    json: { input_key: inputKey },
    timeoutMs: 20_000,
  });
}

/** Where a queued detect job is: starting, processing, done or error. */
export async function detectStatus(jobId: string): Promise<UpstreamResult> {
  return callUpstream(`/v5/api/detect/status/${encodeURIComponent(jobId)}`, {
    method: "GET",
    timeoutMs: 20_000,
  });
}

/** Start a render. Returns `{ job_id }` on success. */
export async function startGenerate(params: {
  detectionId: string;
  mode: FaceStudioMode;
  /** face index (as a string) -> storage key of that face's reference photo */
  refs: Record<string, string>;
  preserveClasses: Record<string, number[]>;
  /**
   * Whether the render must carry the NanoPocket.ai mark. Decided here from the
   * database (lib/facestudio-watermark.ts), never from the browser, and sent
   * explicitly as true or false. Left out entirely while the rollout flag is off.
   */
  watermark?: boolean;
}): Promise<UpstreamResult> {
  return callUpstream("/v5/api/generate", {
    method: "POST",
    json: {
      detection_id: params.detectionId,
      mode: params.mode,
      refs: params.refs,
      preserve_classes_map: params.preserveClasses,
      ...(typeof params.watermark === "boolean" ? { watermark: params.watermark } : {}),
    },
    timeoutMs: 30_000,
  });
}

export async function getJobStatus(jobId: string, opts: { finishFree?: boolean } = {}): Promise<UpstreamResult> {
  // `finish=free`: the gateway turns a finished free render into its free version
  // (lib/facestudio-watermark.ts, freeOutputStyle) before it reports it done.
  const query = opts.finishFree ? "?finish=free" : "";
  return callUpstream(`/v5/api/status/${encodeURIComponent(jobId)}${query}`, {
    method: "GET",
    timeoutMs: 20_000,
  });
}

export async function sendFeedback(params: {
  jobId: string;
  rating: string;
}): Promise<UpstreamResult> {
  return callUpstream("/v5/api/feedback", {
    method: "POST",
    json: { job_id: params.jobId, rating: params.rating },
    timeoutMs: 15_000,
  });
}

/**
 * Fetch the finished PNG.
 *
 * Returns the raw Response so the caller can stream the body through without
 * buffering ~20 MB of image into the function's memory.
 */
export async function fetchResult(jobId: string): Promise<Response> {
  return fetchResultPreferStorage(jobId, {
    // Straight from R2 with a short-lived signed address. R2 charges nothing for
    // egress; sending the image through the gateway used Render's bandwidth and
    // got the service suspended on 2026-10-17 (see lib/facestudio-result.ts).
    storageUrl: (key) => {
      const r2 = r2DownloadsConfig();
      return r2 ? presignR2Get(r2, key, { expiresIn: 120 }) : null;
    },
    fetchFn: (url) => fetch(url, { cache: "no-store" }),
    viaGateway: () => {
      const { baseUrl, token } = upstream();
      return fetch(`${baseUrl}/v5/api/result/${encodeURIComponent(jobId)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
    },
    // Must equal the gateway's S3_OUTPUT_PREFIX (render.yaml).
    outputPrefix: process.env.FACESTUDIO_OUTPUT_PREFIX || "facestudio/output",
    isValidJobId: isFaceStudioJobId,
  });
}
