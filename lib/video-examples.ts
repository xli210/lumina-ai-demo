// The Video FaceSwap Online example clips, all on one page: /video-face-swap-examples, one section
// per clip at /video-face-swap-examples#<slug>.
//
// Until 12/22/2026 each clip also had a watch page of its own (/video-face-swap-examples/<slug>), so
// Google could index the videos (13 of 19 were, for 9 clicks in 90 days). Nineteen near-identical
// pages of ~100 words each read as templated pages after the 12/22 Google demotion, so they were
// merged into the gallery and each old address now redirects to its section (next.config.mjs).
// Built from the same list as the video sitemap and the markup on /facestudio-v (lib/facestudio-v-videos.ts).

import { FACESTUDIO_V_VIDEOS, type FacestudioVVideo } from "@/lib/facestudio-v-videos";

export const VIDEO_EXAMPLES_PATH = "/video-face-swap-examples";

export interface VideoExample extends FacestudioVVideo {
  slug: string;
  /** Whole-head swap (hair and head shape replaced) rather than a face swap. */
  headSwap: boolean;
  /**
   * The description without its last clause, which points at the original clip and reference face shown
   * beside the result on /facestudio-v; the gallery shows the result alone.
   */
  summary: string;
}

export const VIDEO_EXAMPLES: readonly VideoExample[] = FACESTUDIO_V_VIDEOS.map((v) => ({
  ...v,
  slug: v.key.replace(/_/g, "-"),
  headSwap: v.key.startsWith("h3_"),
  summary: v.description
    .replace(/: the swapped video, with the original clip and the reference face beside it on the page\.$/, ".")
    .replace(/ Shown beside the original clip and the reference face used\.$/, ""),
}));

export function videoExample(slug: string): VideoExample | undefined {
  return VIDEO_EXAMPLES.find((v) => v.slug === slug);
}

/** The clip's section on the gallery page. */
export function videoExamplePath(v: VideoExample): string {
  return `${VIDEO_EXAMPLES_PATH}#${v.slug}`;
}

/** ISO 8601 duration for VideoObject, whole seconds. */
export function isoDuration(seconds: number): string {
  return `PT${Math.max(1, Math.round(seconds))}S`;
}
