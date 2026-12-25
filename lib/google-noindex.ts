import type { Metadata } from "next";

/**
 * Pages kept out of Google's index only (2026-12-23, after the 12/22 site-wide Google demotion).
 *
 * They stay live for visitors, in the sitemap and open to every other crawler (Bing, ChatGPT,
 * Perplexity...): the tag is `<meta name="googlebot" content="noindex, follow">`, which only
 * Google reads. Chosen because they had little or no Google traffic and match the patterns Google
 * demotes: comparison and "best/alternative" pages about other tools, posts off the face-swap
 * topic, and pages with very little text of their own. To undo, remove a path from this list.
 */
export const GOOGLE_NOINDEX_PATHS: ReadonlySet<string> = new Set([
  // Comparison pages
  "/compare",
  "/compare/nanopocket-vs-akool",
  "/compare/nanopocket-vs-deepswap",
  "/compare/nanopocket-vs-facefusion",
  "/compare/nanopocket-vs-magic-hour",
  "/compare/nanopocket-vs-nano-banana",
  "/compare/nanopocket-vs-reface",
  "/compare/nanopocket-vs-wavespeed",
  // "Best" and "alternative" pages
  "/best-free-face-swap",
  "/pt-BR/best-free-face-swap",
  "/best-ai-head-swap",
  "/magic-hour-head-swap-alternative",
  "/facefusion-alternative",
  // 2026-12-25: the AI Avatar comparison post, kept out of Google during the freeze (read 1/7-1/21); Bing and ChatGPT still get it.
  "/blog/heygen-alternative-real-person-avatar",
  // Blog lists and comparisons
  "/blog/best-video-face-swap-tools-2026-how-to-choose",
  "/zh-CN/guides/best-video-face-swap-tools-2026-how-to-choose",
  "/blog/best-local-ai-image-generator-2026",
  "/blog/nanopocket-vs-comfyui",
  "/blog/nanopocket-vs-runway",
  "/blog/nanopocket-vs-topaz",
  // Blog posts off the face-swap topic
  "/blog/run-flux-locally",
  "/blog/run-ltx-locally",
  "/blog/how-to-run-ai-locally-2026",
  "/blog/local-ai-vs-cloud-ai",
  // Thin pages
  "/use-cases",
  "/use-cases/real-estate-photos",
  "/use-cases/signs-menus-and-posters",
  "/use-cases/travel-and-street-photos",
  "/release-notes/nano-videoenhance",
  "/release-notes/nano-imagetryon",
  "/release-notes/nano-videogen",
  // Third batch (2026-12-23, branch headswap-merge-1223, not live yet): Portuguese head swap guides that repeat /pt-BR/head-swap,
  // thin release notes and the status page. ChatGPT and Bing still index them.
  "/pt-BR/guides/how-to-head-swap-a-photo-online","/pt-BR/guides/how-to-do-a-video-head-swap",
  "/release-notes/nano-facestudio-v-pro","/release-notes/nano-facialedit","/release-notes/nano-imageedit","/release-notes/nano-imageenh",
  "/status",
  // Fourth batch (2026-12-23, same branch): the self-ranked app list, the five-tool head swap test (look-alike faces,
  // rival tools) and the last short release note.
  "/best-face-swap-app-2026",
  "/head-swap-test",
  "/release-notes/nano-faceswap",
]);

/**
 * The day each path got the tag, for the sitemap's lastModified (2026-12-25). The page's head changed that day, so the date is
 * true, and a fresh date is what makes Google come back, see the tag and drop the page: in the first 44 hours it recrawled only
 * 2 of these pages, and "Request indexing" in Search Console is refused for a noindex page. Paths not listed here got it 12/23.
 */
const GOOGLE_NOINDEX_SINCE_LATER: Record<string, string> = {
  "/pt-BR/guides/how-to-head-swap-a-photo-online": "2026-12-24",
  "/pt-BR/guides/how-to-do-a-video-head-swap": "2026-12-24",
  "/release-notes/nano-facestudio-v-pro": "2026-12-24",
  "/release-notes/nano-facialedit": "2026-12-24",
  "/release-notes/nano-imageedit": "2026-12-24",
  "/release-notes/nano-imageenh": "2026-12-24",
  "/status": "2026-12-24",
  "/best-face-swap-app-2026": "2026-12-24",
  "/head-swap-test": "2026-12-24",
  "/release-notes/nano-faceswap": "2026-12-24",
};

/** When `path` got the Google-only noindex, or null if it does not have it. */
export function googleNoindexSince(path: string): Date | null {
  if (!GOOGLE_NOINDEX_PATHS.has(path)) return null;
  return new Date(GOOGLE_NOINDEX_SINCE_LATER[path] ?? "2026-12-23");
}

/**
 * For a dated page (a sale): out of Google's index once `endsAt` has passed, so an "offer ended" page doesn't sit in
 * Google as stale content. The URL stays live for next year's sale. Evaluated per request (the page must not be static).
 */
export function googleNoindexAfter(endsAt: number, now: number = Date.now()): Pick<Metadata, "robots"> {
  return now >= endsAt ? { robots: { googleBot: { index: false, follow: true } } } : {};
}

/** Spread into a page's metadata: `{ ...googleNoindex("/compare"), title: ... }`. */
export function googleNoindex(path: string): Pick<Metadata, "robots"> {
  return GOOGLE_NOINDEX_PATHS.has(path) ? { robots: { googleBot: { index: false, follow: true } } } : {};
}
