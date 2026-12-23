import { PRODUCTS } from "@/lib/products";
import { FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS, formatUsdCents, promoUntilLabel } from "@/lib/black-friday";

/**
 * Nano FaceStudio V Pro's price as a phrase for page copy, read from the product's getters at the moment of use
 * (the same source as checkout). During the launch: "$94.90 once (launch price until Jan 24, 11:59 pm PT; then $119.90)";
 * `short` gives "$94.90 once until Jan 24 (then $119.90)"; after the launch: "$119.90 once". Until Dec 24 the
 * "then" part names both later steps ("$94.90 until Jan 24, 11:59 pm PT, then $119.90").
 * Pages that use it must render at request time (export const revalidate), not at build.
 */
export function facestudioVProPriceText(opts: { suffix?: string; short?: boolean } = {}): string {
  const p = PRODUCTS.find((x) => x.id === "nano-facestudio-v-pro");
  const cents = p?.priceInCents ?? FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS;
  const regular = p?.originalPriceInCents;
  const suffix = opts.suffix ?? "once";
  if (!regular || regular <= cents) return `${formatUsdCents(cents)} ${suffix}`;
  const until = promoUntilLabel(p?.promoValidUntil);
  const then = p?.promoThenText ?? formatUsdCents(regular);
  if (opts.short) return `${formatUsdCents(cents)} ${suffix} until ${until.split(",")[0]} (then ${then})`;
  return `${formatUsdCents(cents)} ${suffix} (launch price until ${until}; then ${then})`;
}

/** What a paid app adds for people who already use free Nano FaceSwap (owner-confirmed 12/16: enhance-only exists). */
export const VPRO_ADDS: readonly string[] = [
  "Best quality: also restores and upscales the whole picture, so lashes, brows and skin come out sharper",
  "Enhance only: restore and upscale a video without swapping a face",
  "Fix a spot or Retouch on the finished video, followed through the clip",
  "Controls for how the face sits: keep the person's own mouth, eyes or beard, swap strength, eye direction",
  "Up to five photos of the same face, a queue of up to 50 videos, optional lip sync to an audio file",
];
