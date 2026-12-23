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
]);

/** Spread into a page's metadata: `{ ...googleNoindex("/compare"), title: ... }`. */
export function googleNoindex(path: string): Pick<Metadata, "robots"> {
  return GOOGLE_NOINDEX_PATHS.has(path) ? { robots: { googleBot: { index: false, follow: true } } } : {};
}
