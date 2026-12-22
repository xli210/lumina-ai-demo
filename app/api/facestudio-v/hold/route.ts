import { countOpenHolds, hasEverPurchased, holdCredits, releaseExpiredHolds } from "@/lib/credits-server";
import { settleStaleFaceswapHolds } from "@/lib/faceswap-pro-server";
import { settleStaleEdits } from "@/lib/imageedit-server";
import { provisionCredits } from "@/lib/facestudio-gate";
import {
  FSV_HOLD_TTL_SECONDS,
  FSV_MAX_CREDITS,
  fsvMaxOpen,
  reconcileOpenHolds,
  settleStaleHolds,
} from "@/lib/facestudio-v-server";
import { settleStaleHolds as settleStaleHeadswapHolds } from "@/lib/headswap-pro-server";
import { signEntitlement } from "@/lib/facestudio-v-entitlement";
import { claimVideoDailyFree, getVideoDailyFreeState, returnVideoDailyFree } from "@/lib/facestudio-v-daily-free";
import { VIDEO_DAILY_FREE_MAX_CREDITS, VIDEO_DAILY_FREE_MODE, VIDEO_DAILY_FREE_SECONDS } from "@/lib/facestudio-v-daily-free-rules";
import { FACESTUDIO_V_MODES, FACESTUDIO_V_SERVICE, facestudioVIsOpen } from "@/lib/facestudio-v";
import { suggestPack, suggestionSentence, topUpPath } from "@/lib/credit-packs";
import { autoTopUpNote } from "@/lib/auto-topup-note";
import { authenticate, preflight, readJson, reply } from "../_shared";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export function OPTIONS(request: Request) {
  return preflight(request);
}

/**
 * POST /api/facestudio-v/hold  { credits, mode?, daily_free?, seconds? }  ->  { hold_id, available, entitlement, daily_free? }
 *
 * With daily_free: true (mode "fast", at most VIDEO_DAILY_FREE_MAX_CREDITS) the price is today's
 * free video (seconds = the trimmed clip's length, at most VIDEO_DAILY_FREE_SECONDS, stored on the hold): granted and reserved here, and the entitlement carries "f":1 so the studio makes it
 * without the mark and without the enhancer. Refused with 403 + reason when there is none left.
 *
 * Reserve the studio's price before the studio page starts the job. Nothing is
 * charged yet: /settle charges or releases once the studio says how it went.
 * An unaffordable video is refused here, before it reaches the GPU.
 */
export async function POST(request: Request) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  if (!facestudioVIsOpen()) {
    return reply(request, { error: "Video FaceSwap 2.5 Online is not open right now." }, 403);
  }
  const body = await readJson(request);
  const credits = body?.credits;
  if (typeof credits !== "number" || !Number.isInteger(credits) || credits < 1 || credits > FSV_MAX_CREDITS) {
    return reply(request, { error: "The price is missing or not valid." }, 400);
  }

  const wantsDailyFree = body?.daily_free === true;
  const seconds = typeof body?.seconds === "number" && Number.isFinite(body.seconds) ? body.seconds : NaN;
  if (
    wantsDailyFree &&
    (body?.mode !== VIDEO_DAILY_FREE_MODE || credits > VIDEO_DAILY_FREE_MAX_CREDITS || !(seconds > 0) || seconds > VIDEO_DAILY_FREE_SECONDS + 0.05)
  ) {
    return reply(request, { error: "Today's free video is a short Fast face swap.", reason: "daily_free_not_this_video" }, 400);
  }

  try {
    // Free whatever this user left hanging (a closed tab) before counting and charging.
    await reconcileOpenHolds(auth.userId);
    // Charge what was made for people who closed the page while it was being made, BEFORE the
    // sweep returns whatever has expired (it cannot tell a made video from one that never ran).
    await settleStaleHolds(10).catch(() => 0);
    await settleStaleHeadswapHolds(10).catch(() => 0);          // (the sweep below frees every service's expired holds: HeadSwap Pro's too, made or not)
    await settleStaleEdits(10).catch(() => undefined);          // (and SpotEdit's)
    await settleStaleFaceswapHolds(10).catch(() => 0);          // (and FaceSwap Pro's)
    await releaseExpiredHolds(20).catch(() => 0);
    await provisionCredits(auth.userId);

    // An account that has bought credits may have more videos in line; a failed lookup keeps the free limit.
    let paid = false;
    try {
      paid = await hasEverPurchased(auth.userId);
    } catch (err: unknown) {
      console.error("[facestudio-v] purchase lookup for the cap failed:", err instanceof Error ? err.message : err);
    }
    const open = await countOpenHolds(FACESTUDIO_V_SERVICE, auth.userId);
    if (open >= fsvMaxOpen(paid)) {
      return reply(
        request,
        { error: "You already have videos in line. Wait for them to finish first.", reason: "too_many_open" },
        429
      );
    }

    // Today's free video: its credits are granted just before they are reserved.
    let dailyFree: { day: string; attempt: number } | null = null;
    if (wantsDailyFree) {
      dailyFree = await claimVideoDailyFree({ userId: auth.userId, credits, isPaid: paid });
      if (!dailyFree) {
        const s = await getVideoDailyFreeState(auth.userId, paid);
        return reply(request, { error: "Today's free video is not available.", reason: `daily_free_${s.reason ?? "used"}` }, 403);
      }
    }

    let hold: Awaited<ReturnType<typeof holdCredits>>;
    try {
      hold = await holdCredits({
        userId: auth.userId,
        amount: credits,
        service: FACESTUDIO_V_SERVICE,
        ttlSeconds: FSV_HOLD_TTL_SECONDS,
        // Which studio mode this was, so reliability can be read per mode. Optional and
        // checked against the known list: an unknown value is dropped, never stored.
        estimate: {
          credits,
          ...(typeof body?.mode === "string" && Object.prototype.hasOwnProperty.call(FACESTUDIO_V_MODES, body.mode) ? { mode: body.mode } : {}),
          ...(dailyFree ? { daily_free: true, daily_free_day: dailyFree.day, seconds: Math.round(seconds * 100) / 100 } : {}),
        },
      });
    } catch (err: unknown) {
      if (dailyFree) await returnVideoDailyFree({ userId: auth.userId, credits, ...dailyFree });
      throw err;
    }
    if ((!hold.ok || !hold.hold_id) && dailyFree) await returnVideoDailyFree({ userId: auth.userId, credits, ...dailyFree });
    if (!hold.ok || !hold.hold_id) {
      const shortfall = hold.shortfall ?? Math.max(0, credits - hold.available);
      const pack = suggestPack(shortfall);
      // The studio is on another origin and shows `error` as it is, so the link is spelled out in it.
      return reply(
        request,
        {
          error: `You need ${credits} credits for this video and have ${hold.available}. ${autoTopUpNote(hold.autoTopUp)}${suggestionSentence(shortfall)} Top up at nanopocket.ai${topUpPath(pack)}`,
          reason: "insufficient_credits",
          shortfall,
          available: hold.available,
          suggested_pack: pack.id,
          topup_url: `https://nanopocket.ai${topUpPath(pack)}`,
        },
        402
      );
    }
    // Tells the studio whether to leave the NanoPocket mark off this video. If the
    // lookup or the secret fails, no token goes out and the video is marked: the
    // safe side to fail on, and it never stops a hold.
    let entitlement: string | null = null;
    try {
      entitlement = signEntitlement(await hasEverPurchased(auth.userId), undefined, undefined, auth.userId, dailyFree !== null);
    } catch (err: unknown) {
      console.error("[facestudio-v] entitlement failed:", err instanceof Error ? err.message : err);
    }
    return reply(request, { hold_id: hold.hold_id, available: hold.available, ...(entitlement ? { entitlement } : {}), ...(dailyFree ? { daily_free: true } : {}) });
  } catch (err: unknown) {
    console.error("[facestudio-v] hold failed:", err instanceof Error ? err.message : err);
    return reply(request, { error: "Could not reserve your credits. Nothing was charged." }, 500);
  }
}
