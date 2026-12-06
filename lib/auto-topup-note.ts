/**
 * What an auto top-up did when a job could not be reserved, and the sentence that tells the person.
 *
 * `holdCredits` (lib/credits-server.ts) attaches the outcome to a refused hold; the tool routes put
 * `autoTopUpNote` into their 402 text, so someone who turned auto top-up on is told why it did not
 * buy, instead of seeing a plain "not enough credits" and thinking it is broken. Billing text, so
 * English on every page. No server imports: the type is shared with code that must stay light.
 */
export type AutoTopUpOutcome =
  /** It bought a pack; the credits are in the balance. */
  | { status: "added" }
  /** Auto top-up is not on for this account. Nothing to say. */
  | { status: "off" }
  /** The balance is not below the threshold the person agreed to (a consent from before Terms 1.8). */
  | { status: "not_due"; threshold: number }
  /** One more pack would still not be enough for this job. */
  | { status: "too_small"; adds: number }
  /** The daily or 30-day limit. */
  | { status: "limit" }
  /** A charge was made, or one is still in flight, and Stripe has not confirmed it yet. */
  | { status: "processing" }
  /** The card could not be charged; auto top-up has been turned off. */
  | { status: "failed" };

/**
 * Whether an auto top-up that is switched on should buy now. Returns null to buy, or the outcome to
 * report instead. Below the threshold it always buys (what every consent agreed to). At or above it,
 * it buys only for a job (`needed` above `available`), only under a Terms 1.8+ consent
 * (`coversJobs`), and only when one more pack (`adds`) is enough for that job.
 */
export function autoTopUpDue(o: {
  available: number;
  needed?: number;
  threshold: number;
  coversJobs: boolean;
  adds: number;
}): AutoTopUpOutcome | null {
  if (o.available < o.threshold) return null;
  if (o.needed === undefined || !Number.isFinite(o.needed) || o.needed <= o.available) return { status: "off" };
  if (!o.coversJobs) return { status: "not_due", threshold: o.threshold };
  if (o.available + o.adds < o.needed) return { status: "too_small", adds: o.adds };
  return null;
}

/** A sentence (with a trailing space) to put into the out-of-credits reply, or "" when there is nothing to say. */
export function autoTopUpNote(outcome: AutoTopUpOutcome | undefined): string {
  switch (outcome?.status) {
    case "not_due":
      return (
        `Your auto top-up buys only when your balance drops below ${outcome.threshold.toLocaleString("en-US")} credits, ` +
        `so it did not buy for this. Buy your next pack with the auto top-up box ticked and it will also buy when a job needs more than you have. `
      );
    case "too_small":
      return `Your auto top-up adds ${outcome.adds.toLocaleString("en-US")} credits, not enough for this, so it did not buy. `;
    case "limit":
      return "Your auto top-up has reached its limit for now, so it did not buy. ";
    case "processing":
      return "Your auto top-up payment is still being confirmed; try again in a minute. ";
    case "failed":
      return "Your auto top-up could not charge your card and has been turned off (see your credits page). ";
    default:
      return "";
  }
}
