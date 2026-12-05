/**
 * NanoPocket's side of the /compare pages, worked out from the same constants the tools and price pages use, so a
 * price or limit change reaches the comparisons too. Competitor facts stay in each page, with the date they were read.
 *
 * Quality figures come from the skin-texture test at /data/face-swap-skin-test (tested 2026-11-25, HeadSwap Pro on model 1.0): only HeadSwap Pro
 * (photo) and Neo (video) were measured. Photo face swap in Nano FaceStudio Online is not a diffusion model and was
 * not part of that test, so no comparison may say it is.
 */
import { CREDIT_PACKS } from "@/lib/credit-packs";
import { CREDITS_PER_USD, SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import {
  FACESTUDIO_V_FAST_10S_CREDITS,
  FACESTUDIO_V_MAX_SECONDS,
  FACESTUDIO_V_NAME,
  FACESTUDIO_V_NEO_NAME,
} from "@/lib/facestudio-v";
import { FREE_VIDEO_FACE_SWAP_SECONDS, FREE_VIDEO_HEAD_SWAP_SECONDS } from "@/lib/free-tier";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_MAX_PEOPLE, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";

const cheapest = CREDIT_PACKS[0];
const largest = CREDIT_PACKS[CREDIT_PACKS.length - 1];
const credits = (p: (typeof CREDIT_PACKS)[number]) => p.priceInCents + p.bonusCredits;
const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

/** "$5" */
export const NP_ENTRY_PRICE = usd(cheapest.priceInCents);

/** "$5 for 500 credits" */
export const NP_ENTRY_PACK = `${usd(cheapest.priceInCents)} for ${credits(cheapest).toLocaleString("en-US")} credits`;

/** Fast mode, 1080p, one person: credits for a minute of video. */
const FAST_CREDITS_PER_MIN = FACESTUDIO_V_FAST_10S_CREDITS * 6;
const perMin = (p: (typeof CREDIT_PACKS)[number]) => (FAST_CREDITS_PER_MIN * p.priceInCents) / credits(p) / CREDITS_PER_USD;

/** "about 150 credits a minute in Fast mode at 1080p (about $1.50 with the $5 pack, $1.20 with the $100 pack)" */
export const NP_VIDEO_FAST_PER_MIN = `about ${FAST_CREDITS_PER_MIN} credits a minute in Fast mode at 1080p (about $${perMin(cheapest).toFixed(2)} with the ${usd(cheapest.priceInCents)} pack, $${perMin(largest).toFixed(2)} with the ${usd(largest.priceInCents)} pack)`;

export const NP_PRICING_MODEL = `Prepaid credits, no subscription: packs from ${NP_ENTRY_PACK}, and credits never expire. Every price is shown before a job starts, and a job that fails costs nothing.`;

export const NP_FREE_TIER = `${SIGNUP_GRANT_CREDITS} free credits on sign-up (email, no card) for every online tool, plus ${DAILY_FREE_FACE_SWAPS} free photo face swap a day in ${FACE_STUDIO_NAME}. Free videos are up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds (head swaps ${FREE_VIDEO_HEAD_SWAP_SECONDS}) and carry a watermark until the first top-up.`;

export const NP_VIDEO_LIMITS = `${FACESTUDIO_V_NAME}: clips up to ${FACESTUDIO_V_MAX_SECONDS.full} seconds (head swaps up to ${FACESTUDIO_V_MAX_SECONDS.head}) after a first top-up. Longer videos have to be done in parts.`;

export const NP_RESOLUTION = `Every account, free ones included, can choose 1080p or 4K video (4K costs twice the credits; Headswap Best is 1080p only). ${HEADSWAP_PRO_NAME} returns the photo at its own resolution.`;

export const NP_HEAD_SWAP = `Photo head swap with ${HEADSWAP_PRO_LATEST_NAME} (${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits a picture; one person, or a new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in a group photo at ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits each) and video head swap with Headswap Fast or Headswap Best: the face, hair and head shape all change, and the body, clothes and background stay.`;

export const NP_PHOTO_FACE_SWAP = `${FACE_STUDIO_NAME}: ${FACE_SWAP_CREDITS} credits a face, several faces in one photo.`;

export const NP_DIFFUSION = `${HEADSWAP_PRO_NAME} and the ${FACESTUDIO_V_NEO_NAME}, Headswap Fast and Headswap Best video modes are diffusion models: they draw the face or head again at the photo's or video's resolution instead of pasting a small generated face and sharpening it.`;

export const NP_LOCAL_OPTION =
  "Optional Windows desktop apps run on your own PC with no uploads: Nano FaceStudio Pro (photos, also on Apple Silicon Macs), Nano FaceStudio V Pro (video) as one-time licences, and Nano FaceSwap free.";

/** The test, as the comparisons cite it. */
export const SKIN_TEST = {
  href: "/data/face-swap-skin-test",
  date: "2026-11-25",
  label: "Skin texture test (2026-11-25)",
} as const;

/** Bare numbers for sentences in the comparison FAQs. */
export const NP_NUM = {
  signupCredits: SIGNUP_GRANT_CREDITS,
  dailyFree: DAILY_FREE_FACE_SWAPS,
  freeVideoSeconds: FREE_VIDEO_FACE_SWAP_SECONDS,
  freeHeadSeconds: FREE_VIDEO_HEAD_SWAP_SECONDS,
  headMaxSeconds: FACESTUDIO_V_MAX_SECONDS.head,
  videoMaxSeconds: FACESTUDIO_V_MAX_SECONDS.full,
  headswapProCredits: HEADSWAP_PRO_CREDITS_PER_IMAGE,
} as const;
