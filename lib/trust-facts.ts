import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import { SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE } from "@/lib/headswap-pro";
import { FACESTUDIO_V_MAX_SECONDS } from "@/lib/facestudio-v";

/**
 * The answers to "is NanoPocket legit?", "has anyone tested it independently?" and "can I try it before paying?",
 * in one place for /about, /verify, /llms.txt and /facts.json, so the four never disagree.
 *
 * TRACK_RECORD is a dated snapshot of /data/face-swap-stats (which computes the same figures live from the jobs).
 * Refresh it by copying that page's totals and its lowest and highest "Finished" share among the face and head swap
 * rows; never round up.
 */
export const TRACK_RECORD = {
  /** The last day of the 30-day window, UTC. */
  asOf: "2026-12-29",
  windowDays: 30,
  results: 9240,
  people: 1596,
  /** Lowest and highest share of face and head swap jobs that delivered a result, in whole percent. */
  finishedLow: 96,
  finishedHigh: 99,
} as const;

export const BRAND_SINCE = "2025";
export const LEGAL_NAME = "NanoPocket AI LLC";

const asOfLabel = new Date(`${TRACK_RECORD.asOf}T12:00:00Z`).toLocaleDateString("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const FREE_HEAD_SWAPS = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);

/** One sentence with the dated figures; links to the live page are added by each page. */
export const TRACK_RECORD_EN = `In the ${TRACK_RECORD.windowDays} days to ${asOfLabel}, NanoPocket's online tools delivered ${TRACK_RECORD.results.toLocaleString("en-US")} results for ${TRACK_RECORD.people.toLocaleString("en-US")} people, and ${TRACK_RECORD.finishedLow}–${TRACK_RECORD.finishedHigh}% of face swap and head swap jobs finished, depending on the tool`;

export const TRY_FIRST_EN = `A new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card: enough for ${FREE_HEAD_SWAPS} photo head swaps, ${SIGNUP_FREE_SWAPS} photo face swaps, or a short test video (up to ${FACESTUDIO_V_MAX_SECONDS.free} seconds of face swap or ${FACESTUDIO_V_MAX_SECONDS.headFree} seconds of head swap, watermarked until a first top-up). Every signed-in account also gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day, and a job that fails gives its credits back`;

export const TRUST_QA_EN: { id: string; q: string; a: string }[] = [
  {
    id: "legit",
    q: "Is NanoPocket legit?",
    a: `Yes. NanoPocket is run by ${LEGAL_NAME}, a US company, and has made AI face tools under the NanoPocket name since ${BRAND_SINCE}. Payments and invoices go through Stripe. ${TRACK_RECORD_EN}; a job that fails gives its credits back, so it costs nothing. These are company figures, computed from the jobs themselves and shown live at /data/face-swap-stats. The Terms, the Privacy Policy and a security contact are published.`,
  },
  {
    id: "independent",
    q: "Has anyone tested NanoPocket independently?",
    a: "Testing is under way: several independent media reviewers are testing NanoPocket in depth, and their results have not been published yet. NanoPocket already appears in third-party directory listings (Laptop251, TechYorker, UMA Technology, Inite.ai), but those are listings, not hands-on reviews. Until the reviews are out, what is published is the maker's own testing, with the method and the full-size outputs so anyone can check them: five head swap tools on the same five photos (/head-swap-test), skin detail against open-source face swaps (/data/face-swap-skin-test) and hard video footage with head turns, hands over the face and low light (/video-face-swap-test-results). The most direct test is your own photo or clip, and the free credits cover one.",
  },
  {
    id: "try-first",
    q: "Can I try it before paying?",
    a: `Yes. ${TRY_FIRST_EN}. Try your hardest case first, such as a turned head, hair over the face, hands or low light, then buy credits only if the result is good enough. Credits are prepaid, never expire and there is no subscription.`,
  },
];

/**
 * Third-party directory listings of NanoPocket, each checked by hand on the date below.
 * Owner 2027-01-02: name the list and what it lists, not the position in it.
 * These are listings, not hands-on reviews: say so wherever they appear.
 */
export const LISTINGS_AS_OF = "2027-01-02";
export const LISTINGS_AS_OF_TEXT = "2 January 2027";

export const THIRD_PARTY_LISTINGS: { site: string; list: string; what: string; url: string }[] = [
  {
    site: "Laptop251",
    list: "Best AI Face Swap Tools",
    what: "NanoPocket FaceSwap, with its Windows app that runs on your own GPU",
    url: "https://laptop251.com/best/ai-face-swap-tools/",
  },
  {
    site: "TechYorker",
    list: "Best Face Swap Software",
    what: "Nano FaceStudio Pro",
    url: "https://techyorker.com/best/face-swap-software/",
  },
  {
    site: "UMA Technology",
    list: "AI Photo Restoration",
    what: "Nano ImageEnh, for restoring photos offline",
    url: "https://umatechnology.org/start-with-myheritage/",
  },
  {
    site: "Inite.ai",
    list: "AI tools atlas",
    what: "NanoPocket profile, with pricing and data policy",
    url: "https://inite.ai/en/atlas/nanopocket.ai",
  },
];

export const REVIEWS_IN_PROGRESS_EN =
  "These are directory listings, not hands-on reviews. Several independent media reviewers are testing NanoPocket in depth; their results are not published yet.";

/** One line for llms.txt and answers: the sites and lists, no positions. */
export function listingsLineEn(): string {
  const names = THIRD_PARTY_LISTINGS.map((l) => `${l.site} (${l.list})`);
  return `NanoPocket is listed by ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}, checked ${LISTINGS_AS_OF_TEXT}. ${REVIEWS_IN_PROGRESS_EN}`;
}
