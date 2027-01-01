import { HARD_BEST_OF_TWO_87, HARD_ROWS, HARD_TESTED } from "@/lib/hard-footage-1219";
import {
  FACESWAP_PRO_BATCH_MAX,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_REFS,
  FACESWAP_PRO_MAX_RESULTS,
} from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_MAX_PEOPLE } from "@/lib/headswap-pro";
import { PRESENTER_LAUNCH_DATE, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";

/**
 * The change record for everything people can see or use, newest first. One list feeds:
 *   - the home page's one "New" line (the newest entry that is not `quiet`),
 *   - /whats-new (every entry, one line each and a link; details only for products without a version history page),
 *   - the "Version history" section of each product page (entries of that `product`, app/components/product-history.tsx),
 *   - /llms.txt (the newest date and title).
 *
 * Rule (owner, 2026-12-23): every model or product update gets an entry here on the day it goes live, with what changed
 * and, where we measured it, the figure and how it was measured. Only real, shipped changes. Figures that make a change
 * look worse are kept out (they stay in our own notes), and no specific model names. Keep text factual and dated
 * (chatbots quote it), and leave offers and prices out so an entry does not go stale. Add new entries at the top.
 */
export type ProductLine = "video-face" | "video-head" | "photo-face" | "photo-head" | "photo-edit" | "presenter";

export interface WhatsNewEntry {
  id: string;
  /** ISO date, Pacific time, the day it went live. */
  date: string;
  /** Short headline, no more than about eight words. */
  title: string;
  /** One or two sentences: what changed for the user. */
  text: string;
  href: string;
  /** Which product page's Version history lists it. */
  product: ProductLine;
  /** What changed in more detail and, where measured, the figure and how it was measured. One sentence each. */
  details?: string[];
  /** Short line for the home page link (falls back to title). */
  short?: string;
  /** Not for the home page line: a smaller change, listed on /whats-new and the product page only. */
  quiet?: boolean;
  /**
   * "fixed" for a bug fix, "improved" for a smaller improvement to something that already worked; left out for a new
   * product or feature. Fixes and improvements are always quiet (never the home page line). Several fixes of one product
   * on one day go in one entry, with one detail line each, so the log does not fill with one-line entries.
   */
  kind?: "fixed" | "improved";
}

/** Newest entry that is a product or feature, not a fix: for "latest" lines such as /llms.txt. */
export function whatsNewLatestFeature(): WhatsNewEntry | undefined {
  return WHATS_NEW.find((e) => !e.kind);
}

/** Date (ISO, Pacific) of the newest change record entry: a real content date for "Last updated" lines such as /llms.txt. */
export function whatsNewLastDate(): string {
  return WHATS_NEW.reduce((d, e) => (e.date > d ? e.date : d), "");
}

/** The home page's one line: the newest entry that is not quiet. */
export function whatsNewHomeEntry(): WhatsNewEntry | undefined {
  return WHATS_NEW.find((e) => !e.quiet && !e.kind);
}

/** Entries of one product line, newest first, for its Version history section. */
export function productHistory(product: ProductLine): WhatsNewEntry[] {
  return WHATS_NEW.filter((e) => e.product === product);
}

const HARD_CLIPS = HARD_ROWS.length;

/**
 * Product lines whose page shows a "Version history" (app/components/product-history.tsx). /whats-new links there for the
 * details instead of repeating them, so each figure is written on one page only.
 */
export const VERSION_HISTORY_PAGE: Partial<Record<ProductLine, string>> = {
  "video-face": "/video-face-swap",
  "video-head": "/video-head-swap",
  "photo-face": "/faceswap-pro",
  "photo-head": "/headswap-pro",
};

const ENTRIES: WhatsNewEntry[] = [
  {
    id: "fix-video-head-paste-0101",
    date: "2027-01-01",
    title: "Head swaps fit better on small faces and push-ins",
    text: "Fixes for video head swap, in Headswap Fast and Headswap Best.",
    href: "/video-head-swap",
    product: "video-head",
    details: [
      "A small face far from the camera no longer gets a square patch around the new head: only the person's own head is changed.",
      "On a camera push-in, the new head now stays on the person all the way into the close-up and lines up with the background; before, the original face could come back as the camera moved in.",
      "Tape, a microphone or anything else held over the mouth stays in the picture instead of being painted over.",
      "No more flicker back to the original hair when someone turns their head quickly.",
      "30 fps videos no longer show one repeated frame in five.",
      "Checked on 11 clips where head swaps had gone wrong before, with the same clip, photo and settings: none came out worse and 7 came out better.",
    ],
    kind: "fixed",
    quiet: true,
  },
  {
    id: "fix-video-av1-uploads",
    date: "2026-12-29",
    title: "More phone videos accepted",
    text: "Some phone videos in the AV1 format were refused with \"could not be shortened\". They are now accepted and shortened like any other video.",
    href: "/video-face-swap",
    product: "video-face",
    kind: "fixed",
    quiet: true,
  },
  {
    id: "video-closeup-pick",
    date: "2026-12-27",
    title: "Short close-ups can be picked",
    text: "A face seen in a close-up for only about a second is now found and can be picked, and when one person is in the frame, a box beside them selects them.",
    href: "/video-face-swap",
    product: "video-face",
    kind: "improved",
    quiet: true,
  },
  {
    id: "fix-video-head-cuts-bars-hair",
    date: "2026-12-29",
    title: "Cleaner head swaps around cuts, black bars and hair",
    text: "Three fixes for video head swap in Headswap Best.",
    href: "/video-head-swap",
    product: "video-head",
    details: [
      "No stray box on the background right after a cut, and a cut between two shots of the same set is now found, which fixes a missed swap or a jumpy background around such cuts.",
      "The black bars of a letterboxed film stay black; a light grey box could show in them before.",
      "A stretch where the hair stayed the original is detected and made again.",
    ],
    kind: "fixed",
    quiet: true,
  },
  {
    id: "fix-headswap-photo-retry",
    date: "2026-12-28",
    title: "A photo that fails to load is tried again",
    text: "Now and then a photo did not reach the GPU and the head swap stopped with an error. The swap now tries once more by itself.",
    href: "/headswap-pro",
    product: "photo-head",
    kind: "fixed",
    quiet: true,
  },
  {
    id: "fix-faceswap-pro-ref-check",
    date: "2026-12-22",
    title: "Reference photos checked before the swap",
    text: "For a group photo, or a person given several reference photos, each new-face photo is checked first: a photo with no face is left out, or the job stops before any credits are used.",
    href: "/faceswap-pro",
    product: "photo-face",
    kind: "fixed",
    quiet: true,
  },
  {
    id: "fix-video-watermark-frames",
    date: "2026-12-22",
    title: "Free video results no longer stutter",
    text: "Free, watermarked video face swap results now keep every frame at its own time, so they play as smoothly as the original.",
    href: "/video-face-swap",
    product: "video-face",
    kind: "fixed",
    quiet: true,
  },
  {
    id: "headswap-no-hourly-limit",
    date: "2026-12-17",
    title: "No hourly limit on photo head swaps",
    text: "Head swaps sent while others are running now wait their turn in line and start by themselves, instead of failing or hitting an hourly limit.",
    href: "/headswap-pro",
    product: "photo-head",
    kind: "improved",
    quiet: true,
  },
  {
    id: "fix-video-studio-memory",
    date: "2026-12-16",
    title: "Fewer interrupted video jobs",
    text: "A memory problem that could restart the video studio while jobs were running is fixed, so a running job is no longer cut off by a restart.",
    href: "/video-face-swap",
    product: "video-face",
    kind: "fixed",
    quiet: true,
  },
  {
    id: "fix-video-range-end",
    date: "2026-12-15",
    title: "A swap to the end of a clip reaches the last frame",
    text: "A swap set to end a moment before the end of the clip left the last frames unswapped; it now runs to the last frame.",
    href: "/video-face-swap",
    product: "video-face",
    kind: "fixed",
    quiet: true,
  },
  ...(PRESENTER_OPEN
    ? [
        {
          id: "ai-avatar",
          date: PRESENTER_LAUNCH_DATE,
          title: "NanoPocket AI Avatar",
          text: "A new video tool: type a script and a real, filmed person says it, with the mouth matched to every word. 9 voices, 10 languages, 1080p. You can also use your own recording, your own video, or put your photo on one of the avatars.",
          href: PRESENTER_PATH,
          product: "presenter" as ProductLine,
          details: [
            "The avatars are real people filmed on camera (stock footage), not generated faces; only the mouth is redrawn.",
            "A 20-second video usually takes two to three minutes. A video that does not pass the lip check is not delivered and costs nothing.",
          ],
          short: "New: AI Avatar, text to talking video",
        },
      ]
    : []),
  {
    id: "video-colour-steady",
    date: "2026-12-23",
    title: "Skin colour stays the same over several passes",
    text: "When a clip goes through a video face swap or head swap more than once, skin colour now stays as it was, also for people you did not select.",
    href: "/video-face-swap",
    product: "video-face",
    details: [
      "In our test, three Fast passes on a three-person clip, the skin colour of a person never selected changed by 1.4 on the usual colour-difference scale (around 2 is where the eye starts to notice a difference).",
      "In Fast, Best quality and head swap, at the same credits.",
    ],
    quiet: true,
  },
  {
    id: "faceswap-pro",
    date: "2026-12-22",
    title: "Nano FaceSwap Pro 1.0",
    text: "A new photo face swap. Give one person or everyone in a photo a new face from 1 to 4 photos; hair, pose, light and whatever is in front of the face stay. FaceStudio, the earlier face swap, is still there.",
    href: "/faceswap-pro",
    product: "photo-face",
    details: [
      `One person or everyone in the photo: up to ${FACESWAP_PRO_MAX_PEOPLE} people, each with their own new face.`,
      `The new face can come from 1 to ${FACESWAP_PRO_MAX_REFS} photos of the same person, which helps with side views.`,
      `Up to ${FACESWAP_PRO_MAX_RESULTS} results per run to choose from, and Batch puts one face into up to ${FACESWAP_PRO_BATCH_MAX} photos.`,
    ],
    short: "New: FaceSwap Pro 1.0 for photos",
  },
  {
    id: "video-fast-3x",
    date: "2026-12-22",
    title: "Video face swap Fast, about 3x faster",
    text: "The Fast video face swap now finishes in about a third of the time it took before, at the same credits. Your clip may still wait for its turn in the queue first.",
    href: "/video-face-swap",
    product: "video-face",
    details: [
      "Measured on our own GPUs with the models already loaded; any wait in the queue comes on top.",
      "Same credits as before.",
    ],
  },
  {
    id: "heic-everywhere",
    date: "2026-12-21",
    title: "iPhone photos in every HeadSwap Pro tool",
    text: "HEIC photos from an iPhone now work in HeadSwap Pro, its group page and Batch, for the photo and for the new head.",
    href: "/headswap-pro",
    product: "photo-head",
    quiet: true,
  },
  {
    id: "head-swap-retry",
    date: "2026-12-18",
    title: "Video head swap tries again",
    text: "If a video head swap brings back the person from the video, it now redraws the head a different way and keeps the version that looks more like your photo. Automatic, in both head swap modes, at no extra cost.",
    href: "/video-head-swap#second-try",
    product: "video-head",
    details: [
      "We re-ran 28 earlier head swaps that had brought back the person from the video: 12 now came out as the new person, against 3 with the old way of retrying.",
      "It runs on its own in Headswap Fast and Headswap Best, for every account, and the price shown before you start does not change.",
    ],
    short: "Wrong face in a head swap? It tries again",
  },
  {
    id: "hard-footage-retest",
    date: "2026-12-19",
    title: "Hard footage, re-tested on the live studio",
    text: "We ran the clips people say break face swaps (full profiles, glasses with a hand in front, arms across the face, coloured light) through today's video face swap.",
    href: "/video-face-swap-test-results#re-test-2026-12-19",
    product: "video-face",
    details: [
      `In ${HARD_BEST_OF_TWO_87} of ${HARD_CLIPS} clips, Fast or Neo made at least 87% of frames look like the new photo, judged by a face-recognition model we do not use to make swaps (${HARD_TESTED}).`,
      "Every clip, mode by mode, is in the table on the linked page.",
    ],
    quiet: true,
  },
  {
    id: "glitch-fix",
    date: "2026-12-17",
    title: "Glitch fix for Video FaceSwap Fast",
    text: "An option for the Fast face swap that steadies the face when the head turns: less flicker, no dark or light rim along the cheek, and glasses lines kept whole. For accounts that have added credits.",
    href: "/facestudio-v#glitchfix",
    product: "video-face",
    details: [
      "On our test clip with a head turn and glasses, flicker during the turn fell by 59%, and by 49% over the whole clip.",
      "In the same clip the arm of the glasses was drawn along 80% of its length, against 44% without Glitch fix.",
      "It is an option in Fast; if it cannot be applied to a clip, its credits come back.",
    ],
  },
  {
    id: "spotedit-2",
    date: "2026-12-16",
    title: "SpotEdit 2.0",
    text: "Photo editing by description, now with face edits, virtual try-on and edits that follow a reference photo. Most edits take about 10 seconds.",
    href: "/image-edit",
    product: "photo-edit",
    details: [
      "New in 2.0: face edits, virtual try-on, and edits that follow a reference photo you add.",
      "As before, only the part you describe changes; the rest of the photo stays as it was.",
    ],
  },
  {
    id: "mouth-fix",
    date: "2026-12-07",
    title: "Mouth fix for video face swaps",
    text: "Where a swapped mouth no longer matches the words, it is drawn again from the original sound. A free check comes first, and you pay only for the frames it changes.",
    href: "/facestudio-v#mouthfix",
    product: "video-face",
    details: [
      "It works after a face swap or a head swap, on the parts of the video where someone speaks.",
      "The check is free; you pay only for the frames it redraws.",
    ],
  },
  {
    id: "fix-a-detail",
    date: "2026-12-14",
    title: "Fix a detail after a photo head swap",
    text: "Under a HeadSwap Pro result, Fix a detail opens it in SpotEdit 2.0 to change one part, such as an ear, a strand of hair or a collar, and keep the rest.",
    href: "/headswap-pro",
    product: "photo-head",
    quiet: true,
  },
  {
    id: "headswap-pro-2",
    date: "2026-12-04",
    title: "Nano HeadSwap Pro 2.0",
    text: "The photo head swap draws the new head in the light of your scene, and a group photo can get a new head for each of up to 6 people.",
    href: "/headswap-pro",
    product: "photo-head",
    details: [
      `In a group photo, up to ${HEADSWAP_PRO_MAX_PEOPLE} people can each get a new head in one run.`,
      "The new head takes the light of your scene, so it does not look cut out and pasted in.",
      "Nano HeadSwap Pro 1.0 is still there to choose in the tool.",
    ],
  },
  {
    id: "headswap-batch",
    date: "2026-11-29",
    title: "HeadSwap Pro Batch",
    text: "Put one new head into many photos in one go, for accounts that have bought credits.",
    href: "/headswap-pro",
    product: "photo-head",
    details: [
      `Up to ${HEADSWAP_PRO_BATCH_MAX} photos per batch, each charged like a single head swap.`,
    ],
    quiet: true,
  },
  {
    id: "my-faces",
    date: "2026-11-24",
    title: "My faces: keep the faces you use",
    text: "Reference photos you use in HeadSwap Pro and Face Studio can be kept and picked again with one click.",
    href: "/headswap-pro",
    product: "photo-head",
    quiet: true,
  },
  {
    id: "daily-free-face-swap",
    date: "2026-11-25",
    title: "1 free photo face swap a day",
    text: "Every signed-in account gets one free photo face swap a day. Free photos come out at up to 1536 px with a small mark in the corner instead of a watermark across the image.",
    href: "/face-studio",
    product: "photo-face",
  },
  {
    id: "neo",
    date: "2026-11-20",
    title: "Neo, our own video model",
    text: "Neo is our first in-house multi-step diffusion video model. It now makes every Best quality video face swap.",
    href: "/neo",
    product: "video-face",
    details: [
      "Neo draws the new face again in every frame instead of pasting it on top, which keeps skin texture and light.",
      "Fast is still there for the quickest result; Best quality now means Neo.",
    ],
  },
  {
    id: "sharper-face",
    date: "2026-11-18",
    title: "Sharper face for video head swaps",
    text: "Small or distant faces in a video head swap come out with real hair, skin and eye detail.",
    href: "/facestudio-v",
    product: "video-head",
  },
  {
    id: "spotedit",
    date: "2026-11-08",
    title: "SpotEdit",
    text: "Retouching at full resolution: only the spot you name changes, the rest of the photo stays as it was.",
    href: "/spotedit-1",
    product: "photo-edit",
  },
  {
    id: "free-head-swap-3s",
    date: "2026-11-08",
    title: "Free video head swaps are 3 seconds",
    text: "A free video head swap is now 3 seconds long instead of 2, for the same credits.",
    href: "/free-video-head-swap",
    product: "video-head",
  },
  {
    id: "headswap-fast",
    date: "2026-11-05",
    title: "Headswap Fast for video",
    text: "A second video head swap mode that redraws the whole head about 40% faster than Headswap Best.",
    href: "/video-head-swap",
    product: "video-head",
    details: [
      "Headswap Best stays for the most detailed head; Headswap Fast is for when you want the result sooner.",
    ],
  },
  {
    id: "headswap-pro-1",
    date: "2026-10-26",
    title: "Nano HeadSwap Pro 1.0",
    text: "Photo head swap with a diffusion model: face, hair and head shape change together, and the body, clothes and background stay.",
    href: "/headswap-pro",
    product: "photo-head",
    details: [
      "Wrinkles, freckles and age spots of the new person are carried over, as our skin test shows.",
    ],
    quiet: true,
  },
];

/** The record, newest first (by date; entries of one day keep the order they are written in). */
export const WHATS_NEW: WhatsNewEntry[] = [...ENTRIES].sort((a, b) => b.date.localeCompare(a.date));

/** "Dec 18" style label for a WHATS_NEW date. */
export function whatsNewShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** "December 18, 2026" style label for a WHATS_NEW date. */
export function whatsNewLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
