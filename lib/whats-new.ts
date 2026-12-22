/**
 * Dated product updates, newest first. The home page shows only the first entry (one line above
 * the hero title); /whats-new lists them all, and /llms.txt points at that page.
 *
 * Each entry says what changed and links to the page with the details, limits and prices; keep the
 * text factual and dated (chatbots quote it), and leave offers and prices out so an entry does not
 * go stale. Add new entries at the top.
 */
export interface WhatsNewEntry {
  id: string;
  /** ISO date, Pacific time, the day it went live. */
  date: string;
  /** Short headline, no more than about eight words. */
  title: string;
  /** One or two sentences: what changed for the user. */
  text: string;
  href: string;
  /** Short line for the home page link (falls back to title). */
  short?: string;
}

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    id: "faceswap-pro",
    date: "2026-12-22",
    title: "Nano FaceSwap Pro 1.0",
    text: "A new photo face swap. Give one person or everyone in a photo a new face from 1 to 4 photos; hair, pose, light and whatever is in front of the face stay. FaceStudio, the earlier face swap, is still there.",
    href: "/faceswap-pro",
    short: "New: FaceSwap Pro 1.0 for photos",
  },
  {
    id: "video-fast-3x",
    date: "2026-12-22",
    title: "Video face swap Fast, about 3x faster",
    text: "The Fast video face swap now finishes in about a third of the time it took before, at the same credits. Your clip may still wait for its turn in the queue first.",
    href: "/video-face-swap",
  },
  {
    id: "head-swap-retry",
    date: "2026-12-18",
    title: "Video head swap tries again",
    text: "If a video head swap brings back the person from the video, it now redraws the head a different way and keeps the version that looks more like your photo. Automatic, in both head swap modes, at no extra cost.",
    href: "/video-head-swap#second-try",
    short: "Wrong face in a head swap? It tries again",
  },
  {
    id: "glitch-fix",
    date: "2026-12-17",
    title: "Glitch fix for Video FaceSwap Fast",
    text: "An option for the Fast face swap that steadies the face when the head turns: less flicker, no dark or light rim along the cheek, and glasses lines kept whole. For accounts that have added credits.",
    href: "/facestudio-v#glitchfix",
  },
  {
    id: "spotedit-2",
    date: "2026-12-16",
    title: "SpotEdit 2.0",
    text: "Photo editing by description, now with face edits, virtual try-on and edits that follow a reference photo. Most edits take about 10 seconds.",
    href: "/image-edit",
  },
  {
    id: "mouth-fix",
    date: "2026-12-07",
    title: "Mouth fix for video face swaps",
    text: "Where a swapped mouth no longer matches the words, it is drawn again from the original sound. A free check comes first, and you pay only for the frames it changes.",
    href: "/facestudio-v#mouthfix",
  },
  {
    id: "headswap-pro-2",
    date: "2026-12-04",
    title: "Nano HeadSwap Pro 2.0",
    text: "The photo head swap draws the new head in the light of your scene, and a group photo can get a new head for each of up to 6 people.",
    href: "/headswap-pro",
  },
  {
    id: "daily-free-face-swap",
    date: "2026-11-25",
    title: "1 free photo face swap a day",
    text: "Every signed-in account gets one free photo face swap a day. Free photos come out at up to 1536 px with a small mark in the corner instead of a watermark across the image.",
    href: "/face-studio",
  },
  {
    id: "neo",
    date: "2026-11-20",
    title: "Neo, our own video model",
    text: "Neo is our first in-house multi-step diffusion video model. It now makes every Best quality video face swap.",
    href: "/neo",
  },
  {
    id: "sharper-face",
    date: "2026-11-18",
    title: "Sharper face for video head swaps",
    text: "Small or distant faces in a video head swap come out with real hair, skin and eye detail.",
    href: "/facestudio-v",
  },
  {
    id: "spotedit",
    date: "2026-11-08",
    title: "SpotEdit",
    text: "Retouching at full resolution: only the spot you name changes, the rest of the photo stays as it was.",
    href: "/spotedit-1",
  },
  {
    id: "free-head-swap-3s",
    date: "2026-11-08",
    title: "Free video head swaps are 3 seconds",
    text: "A free video head swap is now 3 seconds long instead of 2, for the same credits.",
    href: "/free-video-head-swap",
  },
  {
    id: "headswap-fast",
    date: "2026-11-05",
    title: "Headswap Fast for video",
    text: "A second video head swap mode that redraws the whole head about 40% faster than Headswap Best.",
    href: "/video-head-swap",
  },
];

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
