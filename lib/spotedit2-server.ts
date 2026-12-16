import "server-only";
import { createHmac } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";
import { captureHold, releaseHold, type CreditHoldRecord } from "@/lib/credits-server";
import type { StaleReport } from "@/lib/settle-sweep";
import {
  SPOTEDIT2_SERVICE,
  SPOTEDIT2_TICKET_TTL_SECONDS,
  decideSpotEdit2Settlement,
  isSpotEdit2JobId,
  spotedit2LaunchCredits,
  type SpotEdit2Job,
} from "@/lib/spotedit2";

/**
 * The website's side of the SpotEdit 2.0 gateway (headswap-gateway/spotedit2/app.py, served under /se2 by the HeadSwap Pro gateway).
 *
 *   entitlement  v1.<b64url {"uid","paid","exp"}>.<hex HMAC>                    a signed-in account (lib/headswap-pro-server.ts makes it)
 *   ticket       e2.<b64url {"uid","hold","credits","paid","exp"}>.<hex HMAC>    "credits are reserved for this one edit"
 *
 * Both are signed with HS_ENTITLEMENT_SECRET, the same value as on the gateway (and on HeadSwap Pro's).
 */

function secret(): string | null {
  return process.env.HS_ENTITLEMENT_SECRET?.trim() || null;
}

/**
 * The gateway's address, for the page (config.js) and for settling. It runs inside the HeadSwap Pro gateway's service,
 * under /se2 (headswap-gateway/app.py), so by default it is HEADSWAP_GATEWAY_URL + "/se2". SPOTEDIT2_GATEWAY_URL
 * overrides it; "off" takes the editor offline (the page then says it is not connected and shows only the samples).
 */
export function spotedit2Gateway(): string | null {
  const hs = process.env.HEADSWAP_GATEWAY_URL?.trim().replace(/\/$/, "");
  const raw = (process.env.SPOTEDIT2_GATEWAY_URL ?? (hs ? `${hs}/se2` : "")).trim().replace(/\/$/, "");
  if (raw === "off") return null;
  return /^https:\/\//.test(raw) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(raw) ? raw : null;
}

export function spotedit2Unavailable(): string | null {
  if (!secret() || !spotedit2Gateway()) return "not_configured";
  return null;
}

export function editTicket(userId: string, holdId: string, credits: number, paid: boolean, now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, hold: holdId, credits, paid, exp: Math.floor(now / 1000) + SPOTEDIT2_TICKET_TTL_SECONDS })
  ).toString("base64url");
  const sig = createHmac("sha256", key).update(`e2.${payload}`).digest("hex");
  return `e2.${payload}.${sig}`;
}

/** What the gateway says about a job (job ids are unguessable; the gateway needs no key to read one). */
export async function fetchSpotEdit2Job(jobId: string): Promise<SpotEdit2Job> {
  const base = spotedit2Gateway();
  if (!base) return { error: "The SpotEdit 2.0 gateway address is not configured." };
  if (!isSpotEdit2JobId(jobId)) return { found: false };
  try {
    const r = await fetch(`${base}/api/billing/${jobId}`, { cache: "no-store", signal: AbortSignal.timeout(25000) });
    if (!r.ok) return { error: `The gateway answered ${r.status}.` };
    const j = (await r.json()) as { found?: boolean; status?: string; billable_images?: number; credits?: number; watermarked?: boolean };
    if (j.found !== true) return { found: false };
    return { found: true, status: String(j.status ?? ""), billable_images: j.billable_images, credits: j.credits, watermarked: j.watermarked };
  } catch {
    return { error: "The gateway did not answer." };
  }
}

export type SpotEdit2SettleOutcome =
  | { status: "settled"; charged: number }
  | { status: "refunded"; reason: string }
  | { status: "held"; note?: string };

/** An edit that never got as far as a job is given back after this long: past a GPU start (the gateway waits up to 7 min). */
const NO_JOB_GRACE_MS = 9 * 60 * 1000;

/** Charge or release one open reservation by what the gateway says about its job. Safe to repeat: only an open hold changes. */
export async function settleSpotEdit2Hold(hold: CreditHoldRecord, abandon = false): Promise<SpotEdit2SettleOutcome> {
  if (!hold.job_ref) {
    if (abandon || Date.now() - Date.parse(hold.created_at) > NO_JOB_GRACE_MS) {
      await releaseHold(hold.id, "no_job_started");
      return { status: "refunded", reason: "no_job_started" };
    }
    return { status: "held" };
  }
  const d = decideSpotEdit2Settlement(hold.amount, await fetchSpotEdit2Job(hold.job_ref), hold.estimate?.watermark === true);
  switch (d.action) {
    case "unreachable":
      return { status: "held", note: d.message };
    case "wait":
      return { status: "held" };
    case "release":
      await releaseHold(hold.id, d.reason);
      return { status: "refunded", reason: d.reason };
    case "capture": {
      // A hold made during the launch offer (lib/spotedit2.ts) is charged the launch price; the rest goes back.
      const off = hold.estimate?.launch_off;
      const amount =
        typeof off === "number" && off > 0 && off < 100 ? Math.min(d.amount, spotedit2LaunchCredits(d.amount, off)) : d.amount;
      const r = await captureHold({
        holdId: hold.id,
        actualAmount: amount,
        reference: { service: SPOTEDIT2_SERVICE, job: hold.job_ref },
      });
      return { status: "settled", charged: r.charged ?? amount };
    }
  }
}

const HOLD_COLUMNS = "id, user_id, amount, status, service, job_ref, created_at, estimate";

export async function spotedit2HoldOf(userId: string, holdId: string): Promise<CreditHoldRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(holdId)) return null;
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("id", holdId)
    .eq("user_id", userId)
    .eq("service", SPOTEDIT2_SERVICE)
    .maybeSingle();
  if (error) throw new Error(`Failed to read the hold: ${error.message}`);
  return (data as CreditHoldRecord | null) ?? null;
}

/** Settle what this account left open (a closed tab) before a new reservation, so it never counts against the cap. */
export async function reconcileSpotEdit2Holds(userId: string): Promise<void> {
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("service", SPOTEDIT2_SERVICE)
    .eq("user_id", userId)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw new Error(`Failed to list open holds: ${error.message}`);
  for (const h of (data ?? []) as CreditHoldRecord[]) await settleSpotEdit2Hold(h);
}

/**
 * Settle everyone's oldest open SpotEdit 2.0 reservations by asking the gateway. The page settles its own edit when it
 * sees the end; this covers a tab closed while an edit ran. Runs before the expiry sweep, which cannot tell a made edit
 * from one that never ran. A hold the gateway cannot be asked about stays open.
 */
export async function settleStaleSpotEdit2Holds(limit = 10, report?: StaleReport): Promise<number> {
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("service", SPOTEDIT2_SERVICE)
    .eq("status", "open")
    .lt("created_at", new Date(Date.now() - 3 * 60 * 1000).toISOString())
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) throw new Error(`Failed to list open holds: ${error.message}`);
  let settled = 0;
  for (const h of (data ?? []) as CreditHoldRecord[]) {
    try {
      const o = await settleSpotEdit2Hold(h);
      if (o.status === "settled" || o.status === "refunded") settled += 1;
      if (report) {
        report.seen += 1;
        if (o.status === "held" && o.note) report.unreachable += 1;
      }
    } catch (err: unknown) {
      if (report) {
        report.seen += 1;
        report.failed += 1;
      }
      console.error("[spotedit2] settling a stale hold failed:", err instanceof Error ? err.message : err);
    }
  }
  if (report) report.settled += settled;
  return settled;
}
