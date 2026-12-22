import { NextRequest } from "next/server";

import { autoTopUpNote } from "@/lib/auto-topup-note";
import { suggestPack, suggestionSentence, topUpPath } from "@/lib/credit-packs";
import { countOpenHolds, hasEverPurchased, holdCredits } from "@/lib/credits-server";
import { provisionCredits } from "@/lib/facestudio-gate";
import {
  FACESWAP_PRO_HOLD_TTL_SECONDS,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_RESULTS,
  FACESWAP_PRO_NAME,
  FACESWAP_PRO_SERVICE,
  FACESWAP_PRO_VERSION,
  faceswapCredits,
  faceswapProMaxOpen,
  parseCount,
  parseFaceswapKind,
} from "@/lib/faceswap-pro";
import { faceswapTicket, faceswapUnavailable, reconcileFaceswapHolds } from "@/lib/faceswap-pro-server";
import { currentUserId, privateJson } from "@/lib/headswap-pro-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * POST /api/faceswap/hold  { people, results, kind? }  ->  { hold_id, ticket, credits, available, watermark }
 *
 * Reserve people x results faces before the swap starts. Nothing is charged yet: /settle charges the faces that were swapped
 * or gives everything back. The gateway refuses a swap without the ticket, and one larger than the ticket.
 */
export async function POST(req: NextRequest) {
  if (faceswapUnavailable()) return privateJson({ detail: `${FACESWAP_PRO_NAME} is not open yet.`, reason: "not_configured" }, 503);

  const userId = await currentUserId();
  if (!userId) return privateJson({ detail: `Sign in to use ${FACESWAP_PRO_NAME}.`, reason: "sign_in" }, 401);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return privateJson({ detail: "Request body must be JSON." }, 400);
  }
  const people = parseCount(body?.people, FACESWAP_PRO_MAX_PEOPLE);
  const results = parseCount(body?.results, FACESWAP_PRO_MAX_RESULTS);
  if (people === null) return privateJson({ detail: `Choose 1 to ${FACESWAP_PRO_MAX_PEOPLE} people.` }, 400);
  if (results === null) return privateJson({ detail: `Choose 1 to ${FACESWAP_PRO_MAX_RESULTS} results.` }, 400);
  const kind = parseFaceswapKind(body.kind);
  const faces = people * results;
  const price = faceswapCredits(faces);

  try {
    // The welcome credits and the free top-up are paid out first, so a new account's first swaps come out of them.
    await provisionCredits(userId);
    // A swap that finished while its tab was closed is charged now, before it can count as "still running".
    await reconcileFaceswapHolds(userId).catch((err: unknown) =>
      console.error("[faceswap-pro] reconcile failed:", err instanceof Error ? err.message : err)
    );
    // Decided here from our own records, never from the request.
    let paid = false;
    let known = true;
    try {
      paid = await hasEverPurchased(userId);
    } catch (err: unknown) {
      known = false;
      console.error("[faceswap-pro] purchase lookup failed:", err instanceof Error ? err.message : err);
    }
    if (kind === "batch" && !paid) {
      return known
        ? privateJson({ detail: "Batch is for accounts that have bought credits.", reason: "batch_paid_only", topup_url: "/credits?pack=starter&from=fsp_batch" }, 403)
        : privateJson({ detail: "Could not check your account right now. Nothing was charged. Please try again." }, 503);
    }

    const open = await countOpenHolds(FACESWAP_PRO_SERVICE, userId);
    if (open >= faceswapProMaxOpen(paid)) {
      return privateJson(
        {
          detail:
            `You already have ${open} swap${open === 1 ? "" : "s"} running. Wait for ${open === 1 ? "it" : "one"} to finish first.` +
            (paid ? "" : ` Add credits once to run up to ${faceswapProMaxOpen(true)} at a time.`),
          reason: "too_many_open",
        },
        429
      );
    }

    const hold = await holdCredits({
      userId,
      amount: price,
      service: FACESWAP_PRO_SERVICE,
      ttlSeconds: FACESWAP_PRO_HOLD_TTL_SECONDS,
      estimate: { mode: "faceswap-pro", model_version: FACESWAP_PRO_VERSION, kind, people, variations: results, images: faces, watermark: !paid, price_version: 1 },
    });
    if (!hold.ok || !hold.hold_id) {
      const shortfall = hold.shortfall ?? Math.max(0, price - hold.available);
      const pack = suggestPack(shortfall);
      return privateJson(
        {
          detail: `This swap costs ${price} credits and you have ${hold.available}. ${autoTopUpNote(hold.autoTopUp)}${suggestionSentence(shortfall)}`,
          reason: "insufficient_credits",
          required: price,
          available: hold.available,
          shortfall,
          suggested_pack: pack.id,
          topup_url: topUpPath(pack, "fsp_low"),
        },
        402
      );
    }

    const ticket = faceswapTicket(userId, hold.hold_id, faces, paid, kind);
    if (!ticket) return privateJson({ detail: "Could not prepare the swap." }, 500);
    return privateJson({ hold_id: hold.hold_id, ticket, credits: price, available: hold.available, watermark: !paid }, 200);
  } catch (err: unknown) {
    console.error("[faceswap-pro] hold failed:", err instanceof Error ? err.message : err);
    return privateJson({ detail: "Could not reserve your credits. Nothing was charged." }, 500);
  }
}
