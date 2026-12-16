import { PRODUCTS } from "@/lib/products";
import { BLACK_FRIDAY_ENDS_LABEL, FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS, formatUsdCents } from "@/lib/black-friday";

/**
 * Nano FaceStudio V Pro's price as a phrase for page copy, read from the product's getters at the moment of use
 * (the same source as checkout). During the launch: "$84.90 once (launch price until Dec 24, 11:59 pm PT; $119.90 after)";
 * `short` gives "$84.90 once until Dec 24 ($119.90 after)"; after the launch: "$119.90 once".
 * Pages that use it must render at request time (export const revalidate), not at build.
 */
export function facestudioVProPriceText(opts: { suffix?: string; short?: boolean } = {}): string {
  const p = PRODUCTS.find((x) => x.id === "nano-facestudio-v-pro");
  const cents = p?.priceInCents ?? FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS;
  const regular = p?.originalPriceInCents;
  const suffix = opts.suffix ?? "once";
  if (!regular || regular <= cents) return `${formatUsdCents(cents)} ${suffix}`;
  if (opts.short) return `${formatUsdCents(cents)} ${suffix} until ${BLACK_FRIDAY_ENDS_LABEL.split(",")[0]} (${formatUsdCents(regular)} after)`;
  return `${formatUsdCents(cents)} ${suffix} (launch price until ${BLACK_FRIDAY_ENDS_LABEL}; ${formatUsdCents(regular)} after)`;
}

/** What a paid app adds for people who already use free Nano FaceSwap (owner-confirmed 12/16: enhance-only exists). */
export const VPRO_ADDS: readonly string[] = [
  "Best quality: also restores and upscales the whole picture, so lashes, brows and skin come out sharper",
  "Enhance only: restore and upscale a video without swapping a face",
  "Fix a spot or Retouch on the finished video, followed through the clip",
  "Controls for how the face sits: keep the person's own mouth, eyes or beard, swap strength, eye direction",
  "Up to five photos of the same face, a queue of up to 50 videos, optional lip sync to an audio file",
];
