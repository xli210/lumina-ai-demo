import { privateJson, requireSpendableBalance } from "@/lib/facestudio-gate";
import { isFaceStudioConfigured, warmGateway } from "@/lib/facestudio-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * POST /api/facestudio/visit
 *
 * Called when the console opens and again when the file picker opens, to start a
 * GPU worker while the person is still picking a photo. A worker that has been
 * stopped takes about 45 s to come back (measured 2026-12-08), and detection
 * itself takes about a second, so without this the first detect after a quiet
 * period is nearly all waiting.
 *
 * Only for an account that could run a detect (the same gate as
 * /detect/start): warming a GPU for someone who cannot use it only costs. The
 * gateway limits it overall and per person, and skips it while a job is
 * already waiting or running, so a reload loop cannot burn GPU time and an
 * outage cannot fill the queue with warm-ups. FACESTUDIO_WARM=0 here, or
 * WARM_ENABLED=0 on the gateway, turns it off.
 *
 * Always answers 200: warming is an optimisation, and a user who cannot be
 * warmed should still see a working page. It spends no credits.
 */
export async function POST() {
  if (process.env.FACESTUDIO_WARM === "0" || !isFaceStudioConfigured()) {
    return privateJson({ ok: true, skipped: true }, 200);
  }

  const gate = await requireSpendableBalance();
  if (!gate.ok) return privateJson({ ok: true, skipped: true }, 200);

  try {
    await warmGateway(gate.userId);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.warn("[facestudio] warm failed (harmless):", message);
  }

  return privateJson({ ok: true }, 200);
}
