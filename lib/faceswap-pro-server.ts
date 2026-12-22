import "server-only";
import { createHmac } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";
import { captureHold, releaseHold, type CreditHoldRecord } from "@/lib/credits-server";
import type { StaleReport } from "@/lib/settle-sweep";
import {
  FACESWAP_PRO_SERVICE,
  FACESWAP_PRO_TICKET_TTL_SECONDS,
  decideFaceswapSettlement,
  isFaceswapJobId,
  type FaceswapJob,
  type FaceswapKind,
} from "@/lib/faceswap-pro";

/**
 * The website's side of the FaceSwap Pro gateway (headswap-gateway/faceswap1/app.py, served under /fs1 by the HeadSwap Pro gateway).
 *
 *   entitlement  v1.<b64url {"uid","paid","exp"}>.<hex HMAC>                    a signed-in account (lib/headswap-pro-server.ts makes it)
 *   ticket       f1.<b64url {"uid","hold","n","paid","kind","exp"}>.<hex HMAC>  "credits are reserved for n faces"
 *
 * Both are signed with HS_ENTITLEMENT_SECRET, the same value as on the gateway.
 */

function secret(): string | null {
  return process.env.HS_ENTITLEMENT_SECRET?.trim() || null;
}

/**
 * The gateway's address: HEADSWAP_GATEWAY_URL + "/fs1", unless FACESWAP_PRO_GATEWAY_URL says otherwise. "off" takes the tool
 * offline: the page then says it is not open and offers Nano FaceStudio Online.
 */
export function faceswapGateway(): string | null {
  const hs = process.env.HEADSWAP_GATEWAY_URL?.trim().replace(/\/$/, "");
  const raw = (process.env.FACESWAP_PRO_GATEWAY_URL ?? (hs ? `${hs}/fs1` : "")).trim().replace(/\/$/, "");
  if (raw === "off") return null;
  return /^https:\/\//.test(raw) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(raw) ? raw : null;
}

export function faceswapUnavailable(): boolean {
  return !secret() || !faceswapGateway();
}

export function faceswapTicket(userId: string, holdId: string, faces: number, paid: boolean, kind: FaceswapKind, now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, hold: holdId, n: faces, paid, kind, exp: Math.floor(now / 1000) + FACESWAP_PRO_TICKET_TTL_SECONDS })
  ).toString("base64url");
  return `f1.${payload}.${createHmac("sha256", key).update(`f1.${payload}`).digest("hex")}`;
}

/** What the gateway says about a job (job ids are unguessable; without a token it answers with the numbers only). */
export async function fetchFaceswapJob(jobId: string): Promise<FaceswapJob> {
  const base = faceswapGateway();
  if (!base) return { error: "The FaceSwap Pro gateway address is not configured." };
  if (!isFaceswapJobId(jobId)) return { found: false };
  try {
    const r = await fetch(`${base}/api/job/${jobId}`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    // Only the gateway's own "not known here" gives the credits back: a 404 from a service without FaceSwap Pro does not count.
    if (r.status === 404) {
      const j = (await r.json().catch(() => null)) as { detail?: string } | null;
      return j?.detail === "This swap is not known here." ? { found: false } : { error: "The gateway does not have FaceSwap Pro." };
    }
    if (!r.ok) return { error: `The gateway answered ${r.status}.` };
    const j = (await r.json()) as { status?: string; billable_images?: number; watermarked?: boolean };
    return { found: true, status: String(j.status ?? ""), billable_images: j.billable_images, watermarked: j.watermarked };
  } catch {
    return { error: "The gateway did not answer." };
  }
}

export type FaceswapSettleOutcome =
  | { status: "settled"; charged: number }
  | { status: "refunded"; reason: string }
  | { status: "held"; note?: string };

/** A swap that never got as far as a job is given back after this long. */
const NO_JOB_GRACE_MS = 3 * 60 * 1000;

/** Charge or release one open reservation by what the gateway says about its job. Safe to repeat: only an open hold changes. */
export async function settleFaceswapHold(hold: CreditHoldRecord, abandon = false): Promise<FaceswapSettleOutcome> {
  if (!hold.job_ref) {
    if (abandon || Date.now() - Date.parse(hold.created_at) > NO_JOB_GRACE_MS) {
      await releaseHold(hold.id, "no_job_started");
      return { status: "refunded", reason: "no_job_started" };
    }
    return { status: "held" };
  }
  const d = decideFaceswapSettlement(hold.amount, await fetchFaceswapJob(hold.job_ref), hold.estimate?.watermark === true);
  switch (d.action) {
    case "unreachable":
      return { status: "held", note: d.message };
    case "wait":
      return { status: "held" };
    case "release":
      await releaseHold(hold.id, d.reason);
      return { status: "refunded", reason: d.reason };
    case "capture": {
      const r = await captureHold({
        holdId: hold.id,
        actualAmount: d.amount,
        reference: { service: FACESWAP_PRO_SERVICE, job: hold.job_ref },
      });
      return { status: "settled", charged: r.charged ?? d.amount };
    }
  }
}

const HOLD_COLUMNS = "id, user_id, amount, status, service, job_ref, created_at, estimate";

export async function faceswapHoldOf(userId: string, holdId: string): Promise<CreditHoldRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(holdId)) return null;
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("id", holdId)
    .eq("user_id", userId)
    .eq("service", FACESWAP_PRO_SERVICE)
    .maybeSingle();
  if (error) throw new Error(`Failed to read the hold: ${error.message}`);
  return (data as CreditHoldRecord | null) ?? null;
}

/** Settle what this account left open (a closed tab) before a new reservation, so it never counts against the cap. */
export async function reconcileFaceswapHolds(userId: string): Promise<void> {
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("service", FACESWAP_PRO_SERVICE)
    .eq("user_id", userId)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw new Error(`Failed to list open holds: ${error.message}`);
  for (const h of (data ?? []) as CreditHoldRecord[]) await settleFaceswapHold(h);
}

/**
 * Settle everyone's oldest open FaceSwap Pro reservations by asking the gateway: the page settles its own swap when it sees
 * the end, this covers a tab closed while it ran. Runs before the expiry sweep, which cannot tell a made swap from one that
 * never ran. A hold the gateway cannot be asked about stays open.
 */
export async function settleStaleFaceswapHolds(limit = 10, report?: StaleReport): Promise<number> {
  const { data, error } = await createAdminClient()
    .from("credit_holds")
    .select(HOLD_COLUMNS)
    .eq("service", FACESWAP_PRO_SERVICE)
    .eq("status", "open")
    .lt("created_at", new Date(Date.now() - 3 * 60 * 1000).toISOString())
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) throw new Error(`Failed to list open holds: ${error.message}`);
  let settled = 0;
  for (const h of (data ?? []) as CreditHoldRecord[]) {
    try {
      const o = await settleFaceswapHold(h);
      if (o.status !== "held") settled += 1;
      if (report) {
        report.seen += 1;
        if (o.status === "held" && o.note) report.unreachable += 1;
      }
    } catch (err: unknown) {
      if (report) {
        report.seen += 1;
        report.failed += 1;
      }
      console.error("[faceswap-pro] settling a stale hold failed:", err instanceof Error ? err.message : err);
    }
  }
  if (report) report.settled += settled;
  return settled;
}
