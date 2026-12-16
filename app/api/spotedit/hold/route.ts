import { NextRequest } from "next/server";

import { provisionCredits } from "@/lib/facestudio-gate";
import { countOpenHolds, hasEverPurchased, holdCredits } from "@/lib/credits-server";
import { suggestPack, suggestionSentence, topUpPath } from "@/lib/credit-packs";
import { autoTopUpNote } from "@/lib/auto-topup-note";
import { currentUserId, privateJson } from "@/lib/headswap-pro-server";
import {
  SPOTEDIT2_HOLD_TTL_SECONDS,
  SPOTEDIT2_NAME,
  SPOTEDIT2_SERVICE,
  isSpotEdit2Price,
  spotedit2MaxOpen,
  SPOTEDIT2_LAUNCH_PERCENT_OFF,
  spotedit2LaunchCredits,
  spotedit2LaunchOn,
} from "@/lib/spotedit2";
import { editTicket, reconcileSpotEdit2Holds, spotedit2Unavailable } from "@/lib/spotedit2-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * POST /api/spotedit/hold  { credits, kind? }  ->  { hold_id, ticket, credits, available, watermark }
 *
 * Reserve one edit's price before it starts. `credits` is the price the page read off the photo's size; the gateway
 * refuses a ticket worth less than its own price for that photo, so asking for less gets nothing. Nothing is charged
 * yet: /settle charges a finished edit or gives everything back.
 */
export async function POST(req: NextRequest) {
  if (spotedit2Unavailable()) return privateJson({ detail: `${SPOTEDIT2_NAME} is not configured on this deployment.` }, 503);

  const userId = await currentUserId();
  if (!userId) return privateJson({ detail: `Sign in to use ${SPOTEDIT2_NAME}.`, reason: "sign_in" }, 401);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return privateJson({ detail: "Request body must be JSON." }, 400);
  }
  const price = body.credits;
  if (!isSpotEdit2Price(price)) return privateJson({ detail: "Unknown price for this photo." }, 400);
  const kind = body.kind === "refine" ? "refine" : "edit";
  const launch = spotedit2LaunchOn();

  try {
    // The welcome credits and the free top-up are paid out first, so a new account's first edits come out of them.
    await provisionCredits(userId);
    await reconcileSpotEdit2Holds(userId).catch((err: unknown) =>
      console.error("[spotedit2] reconcile failed:", err instanceof Error ? err.message : err)
    );
    // Decided here from our own records, never from the request.
    let paid = false;
    try {
      paid = await hasEverPurchased(userId);
    } catch (err: unknown) {
      console.error("[spotedit2] purchase lookup failed:", err instanceof Error ? err.message : err);
    }

    const open = await countOpenHolds(SPOTEDIT2_SERVICE, userId);
    if (open >= spotedit2MaxOpen(paid)) {
      return privateJson(
        {
          detail:
            `You already have ${open} edits waiting. Let one finish first.` +
            (paid ? "" : " Add credits once to queue up to 4 at a time."),
          reason: "too_many_open",
        },
        429
      );
    }

    const hold = await holdCredits({
      userId,
      amount: price,
      service: SPOTEDIT2_SERVICE,
      ttlSeconds: SPOTEDIT2_HOLD_TTL_SECONDS,
      // launch_off: the settlement charges this much less than the reserved price (lib/spotedit2.ts).
      estimate: { model: "spotedit-2", kind, watermark: !paid, price_version: 1, ...(launch ? { launch_off: SPOTEDIT2_LAUNCH_PERCENT_OFF } : {}) },
    });
    if (!hold.ok || !hold.hold_id) {
      const shortfall = hold.shortfall ?? Math.max(0, price - hold.available);
      const pack = suggestPack(shortfall);
      const cost = launch
        ? `This edit needs ${price} credits free to start and is charged ${spotedit2LaunchCredits(price)} at the launch price; you have ${hold.available}.`
        : `This edit costs ${price} credits and you have ${hold.available}.`;
      return privateJson(
        {
          detail: `${cost} ${autoTopUpNote(hold.autoTopUp)}${suggestionSentence(shortfall)}`,
          reason: "insufficient_credits",
          required: price,
          available: hold.available,
          shortfall,
          suggested_pack: pack.id,
          topup_url: topUpPath(pack, "se2_low"),
        },
        402
      );
    }

    const ticket = editTicket(userId, hold.hold_id, price, paid);
    if (!ticket) return privateJson({ detail: "Could not prepare the edit." }, 500);
    return privateJson({ hold_id: hold.hold_id, ticket, credits: price, available: hold.available, watermark: !paid }, 200);
  } catch (err: unknown) {
    console.error("[spotedit2] hold failed:", err instanceof Error ? err.message : err);
    return privateJson({ detail: "Could not reserve your credits. Nothing was charged." }, 500);
  }
}
