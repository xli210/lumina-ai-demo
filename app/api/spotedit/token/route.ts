import { hasEverPurchased } from "@/lib/credits-server";
import { currentUserId, entitlementToken } from "@/lib/headswap-pro-server";
import { settleStaleSpotEdit2Holds } from "@/lib/spotedit2-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * GET /api/spotedit/token -> the signed "who is this, and have they ever bought credits" token, as plain text.
 * The SpotEdit 2.0 page sends it to its gateway as X-HS-Entitlement on every call: the gateway serves signed-in accounts
 * only. A visitor who is not signed in gets an empty answer (the page then asks them to sign in).
 *
 * Every open of the editor also settles other people's reservations whose page went away (bounded to a few seconds):
 * the gateway only knows a finished job for a few hours.
 */
export async function GET() {
  const headers = { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store" };
  try {
    const userId = await currentUserId();
    if (!userId) return new Response("", { headers });
    await Promise.race([settleStaleSpotEdit2Holds(5).catch(() => 0), new Promise((r) => setTimeout(r, 4000))]);
    let paid = false;
    try {
      paid = await hasEverPurchased(userId);
    } catch (err: unknown) {
      console.error("[spotedit2] purchase lookup failed:", err instanceof Error ? err.message : err);
    }
    return new Response(entitlementToken(userId, paid) ?? "", { headers });
  } catch (err: unknown) {
    console.error("[spotedit2] token failed:", err instanceof Error ? err.message : err);
    return new Response("", { headers });
  }
}
