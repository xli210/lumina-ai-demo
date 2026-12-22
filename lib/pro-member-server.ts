import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { FACESTUDIO_SERVICE } from "@/lib/facestudio";
import { FACESWAP_PRO_SERVICE } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_SERVICE } from "@/lib/headswap-pro";
import { IMAGEEDIT_SERVICE } from "@/lib/imageedit";
import {
  PRO_WINDOW_DAYS,
  isProUseCase,
  proReasons,
  type ProActivity,
  type ProReason,
  type ProUseCase,
} from "@/lib/pro-member";

/** The photo tools whose charged jobs count towards Pro (video is priced per second and counted by money instead). */
const PHOTO_SERVICES = [FACESTUDIO_SERVICE, HEADSWAP_PRO_SERVICE, FACESWAP_PRO_SERVICE, IMAGEEDIT_SERVICE];

export interface ProStatus {
  active: boolean;
  reasons: ProReason[];
  activity: ProActivity;
}

/** The last PRO_WINDOW_DAYS days of one account, read from the ledger and the job reservations. */
export async function proActivityOf(userId: string, now: number = Date.now()): Promise<ProActivity> {
  const since = new Date(now - PRO_WINDOW_DAYS * 24 * 3600 * 1000).toISOString();
  const admin = createAdminClient();
  const [purchases, jobs] = await Promise.all([
    admin.from("credit_ledger").select("amount").eq("user_id", userId).eq("kind", "purchase").gt("created_at", since).limit(500),
    admin
      .from("credit_holds")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "captured")
      .in("service", PHOTO_SERVICES)
      .gt("created_at", since),
  ]);
  if (purchases.error) throw new Error(`Pro: purchases unreadable: ${purchases.error.message}`);
  if (jobs.error) throw new Error(`Pro: jobs unreadable: ${jobs.error.message}`);
  const rows = (purchases.data ?? []) as { amount: number }[];
  return {
    purchases: rows.length,
    // A purchase's credits are one per cent collected (app/api/webhooks/stripe/route.ts), so the sum is the money.
    paidCents: rows.reduce((sum, r) => sum + Math.max(0, Number(r.amount) || 0), 0),
    photoJobs: jobs.count ?? 0,
  };
}

/** Never throws: an unreadable account is simply not Pro this time (no perk is worth failing a checkout or a page). */
export async function proStatusOf(userId: string): Promise<ProStatus> {
  try {
    const activity = await proActivityOf(userId);
    const reasons = proReasons(activity);
    return { active: reasons.length > 0, reasons, activity };
  } catch (err: unknown) {
    console.error("[pro] status read failed:", err instanceof Error ? err.message : err);
    return { active: false, reasons: [], activity: { purchases: 0, paidCents: 0, photoJobs: 0 } };
  }
}

/** The answer to "What do you mostly use NanoPocket for?", if one was given. */
export function proUseCaseFrom(metadata: Record<string, unknown> | undefined | null): ProUseCase | null {
  const v = metadata?.pro_use_case;
  return isProUseCase(v) ? v : null;
}
