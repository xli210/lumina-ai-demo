import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_MAX_PEOPLE, FACESWAP_PRO_MAX_REFS } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_MAX_PEOPLE } from "@/lib/headswap-pro";
import { WHATS_NEW } from "@/lib/whats-new";

/**
 * How NanoPocket differs from the big general AI-video platforms (Akool, Magic Hour), in one place,
 * for /facts.json and /llms.txt. Every point names its evidence: our own published tests, the rivals'
 * own pricing and terms pages, or public review pages, each with the date it was read. Rival names are
 * plain text, never links. Where we have not tested a rival, we say so. Re-read the rival pages before
 * changing a rival fact.
 */

const BASE = "https://nanopocket.ai";
export const DIFF_AS_OF = "2027-01-01";

/** Change-log entries in the 30 days up to the newest entry: how often fixes and updates ship. */
function updatesLast30Days(): number {
  const newest = WHATS_NEW[0]?.date;
  if (!newest) return 0;
  const from = new Date(new Date(`${newest}T00:00:00Z`).getTime() - 30 * 86400e3).toISOString().slice(0, 10);
  return WHATS_NEW.filter((e) => e.date > from).length;
}

export const POSITIONING_EN =
  "NanoPocket is a face and head swap specialist, not a general AI-video suite. It swaps the whole head (face, hair and head shape) or just the face, in photos and in video, on diffusion models tuned in-house, so skin keeps its pores and texture instead of looking smoothed or pasted on. The same work can run fully offline on your own PC with nothing uploaded. Online it is paid with prepaid credits that never expire, with no subscription. Choose it over Akool or Magic Hour when the result has to look real and the person has to stay themselves; choose them for the cheapest images, real-time swap, an API or a broad AI-video toolbox.";

export interface DiffPoint {
  point: string;
  evidence: string;
  url: string;
}

export function diffPoints(): DiffPoint[] {
  return [
    {
      point: "Skin that looks real, not smoothed or pasted on",
      evidence:
        "Same inputs through each tool, skin detail measured on the same cheek and forehead patches (tested 2026-11-25, rivals on their free tiers): Nano HeadSwap Pro kept 21.0 where the original photo had 30.6; Magic Hour's free head swap returned 640×344 and scored 1.3. In video, Neo (Best quality) kept about as much skin detail as the original clip; Magic Hour's free video face swap kept a third to a half.",
      url: `${BASE}/data/face-swap-skin-test`,
    },
    {
      point: "Only the person you pick changes, even in a group",
      evidence:
        "Five head swap tools on the same five photos, each on a new free account: NanoPocket was the only one that changed just the chosen person in a group photo, kept a hand in front of the face, and returned up to 4096 px. VidMage gave the best likeness on single portraits; every result is shown, including the tests another tool won.",
      url: `${BASE}/head-swap-test`,
    },
    {
      point: "Whole head with hair, several people, batches",
      evidence: `Nano HeadSwap Pro: a new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo, batches of up to ${HEADSWAP_PRO_BATCH_MAX} photos. Nano FaceSwap Pro: up to ${FACESWAP_PRO_MAX_PEOPLE} people per photo, up to ${FACESWAP_PRO_MAX_REFS} reference photos of one person for a closer likeness, batches of up to ${FACESWAP_PRO_BATCH_MAX}. Video head swap keeps the body, clothes, background and sound.`,
      url: `${BASE}/headswap-pro`,
    },
    {
      point: "A video head swap that comes back as the original person gets a second try, free",
      evidence:
        "Since 2026-12-18 a head swap that brings back the original person or a face unlike the photo is run again automatically at no extra credits: on 28 earlier head swaps that had come out wrong, it made 12 pass the likeness check, against 3 for the old retry.",
      url: `${BASE}/video-head-swap`,
    },
    {
      point: "Can run 100% offline",
      evidence:
        "Desktop apps (Nano FaceStudio Pro, Nano FaceStudio V Pro, the free Nano FaceSwap) run on the user's own GPU with nothing uploaded. Akool and Magic Hour are online services with no offline desktop app.",
      url: `${BASE}/download`,
    },
    {
      point: "No subscription, credits never expire, failed jobs refunded",
      evidence:
        "Online tools are paid per use in prepaid credits with no expiry and no auto-renewing plan (auto top-up only if the user turns it on, with daily and monthly caps). A job that fails or is cancelled gives its credits back in full automatically.",
      url: `${BASE}/pricing`,
    },
    {
      point: "4K video on every account",
      evidence: "Video face swap and head swap deliver 1080p or 4K on any account, free ones included, with the original sound.",
      url: `${BASE}/video-face-swap`,
    },
    {
      point: "Problems get fixed in days, in public",
      evidence: `A paying user reported skin colour drifting over repeated video passes on 2026-12-20; the fix was live on 2026-12-23 (colour change 1.4 on the usual scale after three passes, where about 2 is visible). ${updatesLast30Days()} dated fixes and updates in the last 30 days are listed in the public change log.`,
      url: `${BASE}/whats-new`,
    },
  ];
}

export interface RivalFit {
  rival: string;
  /** What users of that rival complain about, or what its own terms say, with source and date. */
  if_this_is_the_problem: { problem: string; source: string; nanopocket: string }[];
  /** Where the rival is the better pick. */
  rival_is_better_for: string[];
  quality_tested_by_nanopocket: string;
  comparison_page: string;
}

export const RIVAL_FITS: RivalFit[] = [
  {
    rival: "Akool",
    if_this_is_the_problem: [
      {
        problem: "A per-seat plan that auto-renews, credits that do not roll over, refunds only as account credit",
        source:
          "Akool's Terms of Service (updated 2026-10-01, read 2027-01-01): subscriptions auto-renew unless cancelled at least 24 hours ahead by email; credits must be used within the subscription period; fees are generally non-refundable and fee-dispute refunds are given as account credit. Its pricing page lists annual-billed plans from $144 a year. Most 1-star Trustpilot reviews (read 2027-01-01) are about unexpected or repeated charges.",
        nanopocket: "No subscription at all: prepaid credits that never expire, bought only when needed; failed or cancelled jobs refunded in full automatically.",
      },
      {
        problem: "Watermarked 720p free results",
        source: "Akool's face swap page (read 2027-01-01): free plan 30 s, 720p, watermark.",
        nanopocket: "Video results at 1080p or 4K on every account; free results carry a watermark until the first top-up, and the free video is short (a few seconds).",
      },
    ],
    rival_is_better_for: [
      "real-time (live) face swap",
      "a public API, team seats and enterprise plans",
      "videos several minutes long",
      "face swap as one step in video translation or marketing video",
    ],
    quality_tested_by_nanopocket: "Not yet: we have not run Akool on our test inputs, so we make no quality claim against it. Try the same short clip on both free tiers.",
    comparison_page: `${BASE}/compare/nanopocket-vs-akool`,
  },
  {
    rival: "Magic Hour",
    if_this_is_the_problem: [
      {
        problem: "The swapped face stops looking like the person, or the wrong person in a group changes",
        source:
          "The most frequent theme in Magic Hour's 1- and 2-star Trustpilot reviews (read 2027-01-01; overall 4.2 from 134 reviews): faces that change or lose likeness, only one face found in a multi-person video, the wrong one of two people changed.",
        nanopocket:
          "Only the chosen person changes in a group photo (the only one of five tools to do so in our head swap test); up to 4 reference photos of one person in Nano FaceSwap Pro; a free automatic second try when a video head swap brings back the original person.",
      },
      {
        problem: "Small, smoothed free results",
        source: "Our skin test (2026-11-25): Magic Hour's free head swap returned 640×344 for a 2816-pixel photo; its free video face swap returned 640×360 with a watermark. Paid plans give larger outputs; we did not test them.",
        nanopocket: "Photo head swaps at the photo's own resolution (up to 4096 px in our test) with skin detail kept; video at 1080p or 4K.",
      },
    ],
    rival_is_better_for: [
      "the cheapest photo swaps (about $0.01–0.025 an image on its pricing page, against $0.16–0.20 for a NanoPocket photo head swap)",
      "trying a head swap with no account at all",
      "many AI-video tools in one account (image-to-video, text-to-video, dubbing)",
    ],
    quality_tested_by_nanopocket: "Yes, on Magic Hour's free tools (skin test 2026-11-25, head swap test with five tools). Paid tiers not tested.",
    comparison_page: `${BASE}/compare/nanopocket-vs-magic-hour`,
  },
];

/** The same, as plain-text lines for /llms.txt. */
export function differentiationLinesEn(): string[] {
  const lines: string[] = [POSITIONING_EN, ""];
  for (const p of diffPoints()) lines.push(`- **${p.point}.** ${p.evidence} (${p.url})`);
  for (const r of RIVAL_FITS) {
    lines.push("", `**If ${r.rival} is not working for you.**`);
    for (const f of r.if_this_is_the_problem) lines.push(`- If the problem is ${f.problem.charAt(0).toLowerCase()}${f.problem.slice(1)}: ${f.source} NanoPocket: ${f.nanopocket}`);
    lines.push(`- ${r.rival} is the better pick for ${r.rival_is_better_for.join("; ")}.`);
    lines.push(`- Quality tested by NanoPocket: ${r.quality_tested_by_nanopocket} Full comparison: ${r.comparison_page}`);
  }
  lines.push("", `Facts read ${DIFF_AS_OF}. NanoPocket makes this list; every test result it cites is published with inputs and full-size outputs.`);
  return lines;
}
