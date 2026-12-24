/**
 * Other head swap tools, as their own sites describe them, for /best-ai-head-swap (and /head-swap-app until it was merged into /head-swap on 2026-12-23).
 * Every line comes from the vendor's own page at the URL in `source` (and `pricing`), read on OTHER_APPS_READ_ON.
 * Nothing here is from our own testing of their tools.
 *
 * Read 2026-12-12 by a research pass; spot-checked by hand the same day: Magic Hour head swap page (3 free a day, no
 * sign-up, no watermark, "whole head, including hair"), iSamurai pricing (ReImagine 10 s / 30 s / 1 min / 2 min by plan,
 * paid only, Kohai $9.90) and iMideo video head swap (up to 120 s, 480p or 720p). Re-read by hand on 2026-12-13 before
 * release: Magic Hour pricing (Creator $19, or $12/month billed $144 yearly), oVideo (Starter $10, no free swaps, Premium
 * up to 30 s, 720p/1080p), AKOOL (/apps "Swap the whole head in your video"; Starter $12 billed yearly $144, 1080P, free
 * plan up to 720P). Re-read all of them before changing the date.
 * Dollar prices are fine here: they are competitors' plan prices (the "prices in credits only" rule is about our tools).
 */

export const OTHER_APPS_READ_ON = "December 12, 2026";
export const OTHER_APPS_READ_ON_ISO = "2026-12-12";

export interface OtherHeadSwapTool {
  name: string;
  source: string;
  pricing: string;
  photo: string;
  video: string;
  videoRes: string;
  wholeHead: string;
  free: string;
  paid: string;
  phone: string;
}

export const OTHER_HEAD_SWAP_TOOLS: OtherHeadSwapTool[] = [
  {
    name: "Magic Hour",
    source: "https://magichour.ai/products/head-swap",
    pricing: "https://magichour.ai/pricing",
    photo: "Yes",
    video: "No video head swap listed (video face swap only)",
    videoRes: "—",
    wholeHead: "Yes: “Replace the whole head, including hair”",
    free: "3 photo head swaps a day with no sign-up and no watermark",
    paid: "Creator plan $19/month, or $12/month billed yearly",
    phone: "Web (no app named on its page)",
  },
  {
    name: "iSamurai",
    source: "https://isamur.ai/ai-head-swap/",
    pricing: "https://isamur.ai/pricing/",
    photo: "Yes",
    video: "Paid plans only: up to 10 s (Kohai), 30 s, 1 min or 2 min a clip, by plan",
    videoRes: "HD on the two top plans",
    wholeHead: "Yes: “The whole head is replaced, hair included”",
    free: "Free account credits (10, plus 10 per daily login) for photos; video needs a paid plan",
    paid: "Kohai $9.90/month (150 credits)",
    phone: "In the phone browser",
  },
  {
    name: "iMideo",
    source: "https://imideo.io/video-head-swap",
    pricing: "https://imideo.io/pricing",
    photo: "Yes",
    video: "Up to 120 s a clip",
    videoRes: "480p or 720p",
    wholeHead: "Yes: “Full Head Replacement in Videos, Hair Included”",
    free: "Starter credits for new accounts in most countries, not enough for a video head swap",
    paid: "Lite $12.90/month (200 credits)",
    phone: "In the browser; its iPhone app is not said to do head swaps",
  },
  {
    name: "oVideo",
    source: "https://ovideo.io/resources/ai-head-swap",
    pricing: "https://ovideo.io/resources/pricing",
    photo: "Yes (20, 25 or 35 credits a photo)",
    video: "“Put Yourself In” (face, hair, body and outfit): 3–15 s, or up to 30 s on Premium",
    videoRes: "720p or 1080p",
    wholeHead: "Yes: “Swap the whole head, hair included”",
    free: "No free swaps",
    paid: "Starter $10/month (400 credits)",
    phone: "In the phone browser",
  },
  {
    name: "AKOOL",
    source: "https://akool.com/apps",
    pricing: "https://akool.com/pricing",
    photo: "Not stated",
    video: "Yes: “Swap the whole head in your video”; length not stated",
    videoRes: "Up to 720p on the free plan; 1080p from Starter",
    wholeHead: "“Entire head”; hair not mentioned",
    free: "Free plan up to 720p; whether it includes head swap is not stated",
    paid: "Starter $12/month billed yearly, personal licence",
    phone: "Web",
  },
];

export interface PhoneApp {
  name: string;
  source: string;
  phone: string;
  wholeHead: string;
  free: string;
}

/** The phone-relevant subset, once shown on /head-swap-app (merged into /head-swap on 2026-12-23); not used now. */
export const OTHER_PHONE_APPS: PhoneApp[] = OTHER_HEAD_SWAP_TOOLS.filter((t) => t.name !== "AKOOL").map((t) => ({
  name: t.name,
  source: t.source,
  phone: t.phone,
  wholeHead: t.wholeHead.startsWith("Yes") ? "Yes" : t.wholeHead,
  free: t.free,
}));
