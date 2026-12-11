import { privateJson } from "@/lib/facestudio-gate";
import { currentUserId, signInRequired } from "@/lib/imageedit-server";
import { imageLink, imagesOf } from "@/lib/my-images-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * GET /api/headswap/recent -> { swaps: [{ job, hold, created_at, status, credits, variations?, people?, link, result? }] }
 *
 * The account's HeadSwap Pro swaps of the last day, newest first, as "My images" lists them: the tool pages show them in the
 * "Recent" column, so a swap made earlier can be compared, zoomed and downloaded again without leaving the page.
 * `result` (signed links, an hour) is there once the pictures are in storage; `link` reopens a swap still being made.
 */
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return signInRequired();
  try {
    const swaps = await imagesOf(userId, 12, ["headswap-pro"]);
    return privateJson(
      {
        swaps: swaps.map((s) => ({
          job: s.job,
          hold: s.hold,
          created_at: s.createdAt,
          status: s.status,
          credits: s.credits,
          variations: s.variations,
          people: s.people,
          link: imageLink(s),
          result: s.result,
        })),
      },
      200
    );
  } catch (err: unknown) {
    console.error("[headswap] recent swaps failed:", err instanceof Error ? err.message : err);
    return privateJson({ detail: "Could not load your recent swaps." }, 500);
  }
}
