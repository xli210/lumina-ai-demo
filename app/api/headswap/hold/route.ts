import { NextRequest } from "next/server";

import { provisionCredits } from "@/lib/facestudio-gate";
import { countOpenHolds, hasEverPurchased, holdCredits } from "@/lib/credits-server";
import { suggestPack, suggestionSentence, topUpPath } from "@/lib/credit-packs";
import { PRO_BONUS_PERCENT, proPackOptions, proPacksSentence } from "@/lib/pro-member";
import { proStatusOf } from "@/lib/pro-member-server";
import { autoTopUpNote } from "@/lib/auto-topup-note";
import {
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_HOLD_TTL_SECONDS,
  HEADSWAP_PRO_MAX_PEOPLE,
  headswapMaxOpen,
  HEADSWAP_PRO_NAME,
  HEADSWAP_PRO_SERVICE,
  creditsFor,
  parseHeadswapKind,
  parseHeadswapModel,
  parsePeople,
  parseVariations,
} from "@/lib/headswap-pro";
import { currentUserId, privateJson, reconcileOpenHolds, swapTicket, unavailableReason } from "@/lib/headswap-pro-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * POST /api/headswap/hold  { variations, people?, model?, kind? }  ->  { hold_id, ticket, credits, available, watermark }
 *
 * people (1 when left out) is for a group swap, where every take gives each of them a new head: variations x people images.
 *
 * Reserve the price of the swap before it starts. Nothing is charged yet: /settle charges what was
 * delivered or gives everything back. The ticket is the gateway's proof that credits are reserved:
 * the gateway refuses a swap without one, so a render nobody has paid for never reaches a GPU.
 */
export async function POST(req: NextRequest) {
  const why = unavailableReason();
  if (why) {
    return privateJson(
      { detail: why === "not_open" ? `${HEADSWAP_PRO_NAME} is not open yet.` : `${HEADSWAP_PRO_NAME} is not configured on this deployment.` },
      503
    );
  }

  const userId = await currentUserId();
  if (!userId) return privateJson({ detail: `Sign in to use ${HEADSWAP_PRO_NAME}.`, reason: "sign_in" }, 401);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return privateJson({ detail: "Request body must be JSON." }, 400);
  }
  const variations = parseVariations(body.variations);
  if (variations === null) return privateJson({ detail: "Choose 1 to 4 variations." }, 400);
  const people = parsePeople(body.people);
  if (people === null) return privateJson({ detail: `Choose 1 to ${HEADSWAP_PRO_MAX_PEOPLE} people.` }, 400);
  const images = variations * people;
  const price = creditsFor(images);
  // Which model and which page the swap came from, for the admin pages (reliability, result feedback) and the Batch rule
  // below. Not used for the price, and left out of the reservation when the page did not say.
  const model = parseHeadswapModel(body.model);
  const kind = parseHeadswapKind(body.kind) ?? (people > 1 ? "group" : null);

  try {
    // The welcome credits and the free top-up are paid out first, so a new account's first swaps come out of them.
    await provisionCredits(userId);
    // A swap that finished while its tab was closed is charged now, before it can count as "still running".
    await reconcileOpenHolds(userId).catch((err: unknown) =>
      console.error("[headswap] reconcile failed:", err instanceof Error ? err.message : err)
    );
    // Decided here from our own records, never from the request. NanoPocket Pro gets the highest weight in the gateway's line.
    let paid = false;
    let pro = false;
    const [paidLookup, proLookup] = await Promise.allSettled([hasEverPurchased(userId), proStatusOf(userId)]);
    if (paidLookup.status === "fulfilled") paid = paidLookup.value;
    else console.error("[headswap] purchase lookup failed:", paidLookup.reason instanceof Error ? paidLookup.reason.message : paidLookup.reason);
    if (proLookup.status === "fulfilled") pro = proLookup.value.active;

    // Batch is for accounts that have bought credits; the page says so too, but it is decided here. When the purchase
    // lookup itself failed the swap goes on (and is marked), so a paying account is never turned away by a fault of ours.
    if (kind === "batch" && paidLookup.status === "fulfilled" && !paid) {
      return privateJson({ detail: "Batch is for accounts that have bought credits.", reason: "batch_paid_only", topup_url: "/credits?pack=starter" }, 403);
    }

    const open = await countOpenHolds(HEADSWAP_PRO_SERVICE, userId);
    if (open >= headswapMaxOpen(paid)) {
      return privateJson(
        {
          detail:
            `You already have ${open} swap${open === 1 ? "" : "s"} running. Wait for ${open === 1 ? "it" : "one"} to finish first.` +
            (paid ? "" : ` Add credits once to run up to ${headswapMaxOpen(true)} at a time, with priority in the line when the GPUs are busy.`),
          reason: "too_many_open",
        },
        429
      );
    }

    const hold = await holdCredits({
      userId,
      amount: price,
      service: HEADSWAP_PRO_SERVICE,
      ttlSeconds: HEADSWAP_PRO_HOLD_TTL_SECONDS,
      estimate: {
        mode: "headswap-pro",
        variations,
        people,
        images,
        watermark: !paid,
        price_version: 1,
        ...(model ? { model_version: model } : {}),
        ...(kind ? { kind } : {}),
      },
    });
    if (!hold.ok || !hold.hold_id) {
      const shortfall = hold.shortfall ?? Math.max(0, price - hold.available);
      // NanoPocket Pro members (lib/pro-member.ts) are told they are recognised, and shown the pack that covers this
      // next to the bigger ones, with what each adds for them and that bigger means more credits per dollar.
      const options = pro ? proPackOptions(shortfall) : [];
      const pack = pro ? options[0].pack : suggestPack(shortfall);
      const offer = pro
        ? `You are one of our most loyal customers, so your account is NanoPocket Pro and gets ${PRO_BONUS_PERCENT}% more on every pack than regular accounts. ${proPacksSentence(options)} Batch mode swaps one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos in one go.`
        : suggestionSentence(shortfall);
      return privateJson(
        {
          detail: `You need ${price} credits for ${images === 1 ? "this image" : `these ${images} images`} and have ${hold.available}. ${autoTopUpNote(hold.autoTopUp)}${offer}`,
          reason: "insufficient_credits",
          required: price,
          available: hold.available,
          shortfall,
          suggested_pack: pack.id,
          topup_url: topUpPath(pack, pro ? "hs_low_pro" : "hs_low"),
        },
        402
      );
    }

    const ticket = swapTicket(userId, hold.hold_id, images, paid, Date.now(), {
      tier: pro ? "pro" : paid ? "paid" : "free",
      ...(kind ? { kind } : {}),
    });
    if (!ticket) return privateJson({ detail: "Could not prepare the swap." }, 500);
    return privateJson({ hold_id: hold.hold_id, ticket, credits: price, available: hold.available, watermark: !paid }, 200);
  } catch (err: unknown) {
    console.error("[headswap] hold failed:", err instanceof Error ? err.message : err);
    return privateJson({ detail: "Could not reserve your credits. Nothing was charged." }, 500);
  }
}
