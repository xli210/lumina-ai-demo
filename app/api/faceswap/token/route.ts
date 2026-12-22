import { hasEverPurchased } from "@/lib/credits-server";
import { settleStaleFaceswapHolds } from "@/lib/faceswap-pro-server";
import { currentUserId, entitlementToken, privateJson } from "@/lib/headswap-pro-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/faceswap/token -> { token, paid }: who is asking, signed for the gateway, and whether the page should show the
 * free-account notes. Signed out: { token: "", paid: false }. The page never decides the watermark or Batch: the ticket does.
 *
 * Every open of the page also settles a few reservations whose page went away (see /api/headswap/token).
 */
export async function GET() {
  try {
    const userId = await currentUserId();
    if (!userId) return privateJson({ token: "", paid: false }, 200);
    await Promise.race([settleStaleFaceswapHolds(5).catch(() => 0), new Promise((r) => setTimeout(r, 3000))]);
    const paid = await hasEverPurchased(userId);
    return privateJson({ token: entitlementToken(userId, paid) ?? "", paid }, 200);
  } catch (err: unknown) {
    console.error("[faceswap-pro] token failed:", err instanceof Error ? err.message : err);
    return privateJson({ detail: "Could not check your account. Please try again." }, 500);
  }
}
