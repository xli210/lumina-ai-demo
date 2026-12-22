import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { FACE_STUDIO_NAME } from "@/lib/face-studio-facts";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { FACESWAP_PRO_LATEST_NAME } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { IMAGEEDIT_NAME } from "@/lib/imageedit";

/**
 * Public, aggregate job figures for /data/face-swap-stats, read from the credit holds every paid job
 * goes through: a hold is opened when a job starts, captured when it delivers, released when it
 * fails, and expires when nothing came back. Only counts and durations leave this file: no account,
 * no file, no prompt. The team's admin accounts are left out.
 *
 * The duration is from the hold to the capture, so it includes any queue. It is what a person waits,
 * not GPU time.
 */

export const JOB_STATS_WINDOW_DAYS = 30;
/** A tool with fewer jobs in the window than this is not reported: its percentages would mislead. */
export const JOB_STATS_MIN_JOBS = 50;

/** `modes` (the job's mode) or `models` (HeadSwap Pro's model_version) makes a row a part of its tool's row: those jobs only, and left out of the page's totals. */
const SERVICES: ReadonlyArray<{ service: string; name: string; href: string; kind: string; modes?: readonly string[]; models?: readonly string[] }> = [
  { service: "facestudio-v", name: FACESTUDIO_V_NAME, href: "/facestudio-v", kind: "Video face swap and head swap" },
  { service: "facestudio-v", name: "Headswap Best", href: "/video-head-swap", kind: "of which: video head swap", modes: ["head"] },
  { service: "facestudio-v", name: "Headswap Fast", href: "/video-head-swap", kind: "of which: video head swap, faster", modes: ["head_fast"] },
  { service: "headswap-pro", name: HEADSWAP_PRO_NAME, href: "/headswap-pro", kind: "Photo head swap" },
  // Shown once it has JOB_STATS_MIN_JOBS jobs in the window: swaps that recorded the model, from 2026-12-04 on.
  { service: "headswap-pro", name: HEADSWAP_PRO_LATEST_NAME, href: "/headswap-pro#pro2", kind: "of which: model 2.0 (counted from 4 Dec 2026, 19:29 PT)", models: ["v2"] },
  { service: "faceswap-pro", name: FACESWAP_PRO_LATEST_NAME, href: "/faceswap-pro", kind: "Photo face swap" },
  { service: "facestudio", name: FACE_STUDIO_NAME, href: "/face-studio", kind: "Photo face swap" },
  { service: "spotedit2", name: "SpotEdit 2.0", href: "/image-edit", kind: "Photo editing" },
  { service: "imageedit", name: IMAGEEDIT_NAME, href: "/spotedit-1", kind: "Photo editing" },
];

export interface ServiceStats {
  service: string;
  name: string;
  href: string;
  kind: string;
  started: number;
  delivered: number;
  /** Delivered as a share of jobs that have ended (still-open jobs are left out), 0 to 1. */
  deliveredShare: number | null;
  people: number;
  modes?: readonly string[];
  models?: readonly string[];
  medianSeconds: number | null;
  p90Seconds: number | null;
}

export interface JobStats {
  from: string;
  to: string;
  services: ServiceStats[];
  totalDelivered: number;
  totalPeople: number;
}

interface HoldRow {
  service: string;
  status: string;
  user_id: string;
  created_at: string;
  settled_at: string | null;
  estimate: { mode?: unknown; model_version?: unknown } | null;
}

function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return Math.round(sorted[index]);
}

export async function getJobStats(): Promise<JobStats> {
  const admin = createAdminClient();
  const to = new Date();
  const from = new Date(to.getTime() - JOB_STATS_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const { data: admins, error: adminError } = await admin.from("profiles").select("id").eq("role", "admin");
  if (adminError) throw new Error(`Failed to read admin accounts: ${adminError.message}`);
  const excluded = new Set((admins ?? []).map((a) => a.id as string));

  // Paged: PostgREST returns at most 1,000 rows per request.
  const rows: HoldRow[] = [];
  const page = 1000;
  for (let offset = 0; offset < 100_000; offset += page) {
    const { data, error } = await admin
      .from("credit_holds")
      .select("service, status, user_id, created_at, settled_at, estimate")
      .gte("created_at", from.toISOString())
      .order("created_at", { ascending: true })
      .range(offset, offset + page - 1);
    if (error) throw new Error(`Failed to read jobs: ${error.message}`);
    rows.push(...((data ?? []) as HoldRow[]));
    if (!data || data.length < page) break;
  }

  const kept = rows.filter((r) => !excluded.has(r.user_id));
  const services = SERVICES.map((s) => {
    const mine = kept.filter(
      (r) =>
        r.service === s.service &&
        (!s.modes || (typeof r.estimate?.mode === "string" && s.modes.includes(r.estimate.mode))) &&
        (!s.models || (typeof r.estimate?.model_version === "string" && s.models.includes(r.estimate.model_version)))
    );
    const delivered = mine.filter((r) => r.status === "captured");
    const ended = mine.filter((r) => r.status !== "open");
    const seconds = delivered
      .filter((r) => r.settled_at)
      .map((r) => (Date.parse(r.settled_at as string) - Date.parse(r.created_at)) / 1000)
      .filter((x) => x >= 0)
      .sort((a, b) => a - b);
    return {
      ...s,
      started: mine.length,
      delivered: delivered.length,
      deliveredShare: ended.length > 0 ? delivered.length / ended.length : null,
      people: new Set(mine.map((r) => r.user_id)).size,
      medianSeconds: percentile(seconds, 0.5),
      p90Seconds: percentile(seconds, 0.9),
    };
  }).filter((s) => s.started >= JOB_STATS_MIN_JOBS);

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    services,
    totalDelivered: services.filter((s) => !s.modes && !s.models).reduce((sum, s) => sum + s.delivered, 0),
    totalPeople: new Set(kept.filter((r) => services.some((s) => s.service === r.service)).map((r) => r.user_id)).size,
  };
}
