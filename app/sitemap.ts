import { BLACK_FRIDAY_ENDS_AT } from "@/lib/black-friday";
import { christmasOn } from "@/lib/christmas";

// Rebuilt hourly rather than only at deploy, so dated entries (the Black Friday pages) drop out when the sale ends.
export const revalidate = 3600;
import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { ZH_GUIDES, zhGuideFor } from "@/lib/zh-guides";
import { PT_GUIDES, ptGuideFor } from "@/lib/pt-guides";
import { appReleases } from "@/lib/release-data";
import { IMAGE_EDIT_USE_CASES } from "@/lib/image-edit-use-cases";
import { VIDEO_EXAMPLES_PATH } from "@/lib/video-examples";
import { TRANSLATED_PAGES } from "@/lib/i18n/locales";
import { PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";
import { googleNoindexSince } from "@/lib/google-noindex";

const BASE = "https://nanopocket.ai";

// `lastModified` is the date a page's content last changed, not the build
// time. Stamping every URL with new Date() on each deploy tells crawlers that
// everything changed every time, which teaches them to ignore the field.
// /status is the exception: its content is live.

function latestReleaseDate(dates: string[]): Date {
  const times = dates.map((d) => new Date(d).getTime()).filter((t) => !Number.isNaN(t));
  return new Date(times.length ? Math.max(...times) : "2026-03-19");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const blogEntries = BLOG_POSTS.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    // A guide with a Chinese counterpart points at it, and the counterpart points back.
    ...(zhGuideFor(post.slug) || ptGuideFor(post.slug)
      ? {
          alternates: {
            languages: {
              en: `${BASE}/blog/${post.slug}`,
              ...(zhGuideFor(post.slug) ? { "zh-CN": `${BASE}/zh-CN/guides/${post.slug}` } : {}),
              ...(ptGuideFor(post.slug) ? { "pt-BR": `${BASE}/pt-BR/guides/${post.slug}` } : {}),
            },
          },
        }
      : {}),
  }));
  const zhGuideEntries = [
    { url: `${BASE}/zh-CN/guides`, lastModified: new Date("2026-10-30"), changeFrequency: "weekly" as const, priority: 0.8 },
    ...ZH_GUIDES.map((g) => ({
      url: `${BASE}/zh-CN/guides/${g.slug}`,
      lastModified: new Date(g.date),
      changeFrequency: "monthly" as const,
      priority: 0.75,
      ...(g.english === false
        ? {}
        : { alternates: { languages: { en: `${BASE}/blog/${g.slug}`, "zh-CN": `${BASE}/zh-CN/guides/${g.slug}` } } }),
    })),
  ];

  const ptGuideEntries = [
    { url: `${BASE}/pt-BR/guides`, lastModified: new Date("2026-11-29"), changeFrequency: "weekly" as const, priority: 0.8 },
    ...PT_GUIDES.map((g) => ({
      url: `${BASE}/pt-BR/guides/${g.slug}`,
      lastModified: new Date(g.date),
      changeFrequency: "monthly" as const,
      priority: 0.75,
      ...(BLOG_POSTS.some((p) => p.slug === g.slug)
        ? { alternates: { languages: { en: `${BASE}/blog/${g.slug}`, "pt-BR": `${BASE}/pt-BR/guides/${g.slug}` } } }
        : {}),
    })),
  ];

  const releaseNoteEntries = appReleases.map((app) => ({
    url: `${BASE}/release-notes/${app.slug}`,
    lastModified: latestReleaseDate(app.releases.map((r) => r.date)),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const homeLanguages: Record<string, string> = { en: BASE };
  for (const l of TRANSLATED_PAGES["/"]) homeLanguages[l] = `${BASE}/${l}`;

  /** A page's English address and its translations, each pointing at all the others. */
  const translatedEntries = (path: string, changeFrequency: "weekly" | "daily", priority: number, lastModified: string, localeLastModified = "2026-11-01") => {
    const languages: Record<string, string> = { en: `${BASE}${path}`, "x-default": `${BASE}${path}` };
    for (const l of TRANSLATED_PAGES[path]) languages[l] = `${BASE}/${l}${path}`;
    return [
      { url: `${BASE}${path}`, lastModified: new Date(lastModified), changeFrequency, priority, alternates: { languages } },
      ...TRANSLATED_PAGES[path].map((l) => ({
        url: `${BASE}/${l}${path}`,
        lastModified: new Date(localeLastModified),
        changeFrequency: "weekly" as const,
        priority: priority - 0.1,
        alternates: { languages },
      })),
    ];
  };

  const entries: MetadataRoute.Sitemap = [
    {
      url: BASE,
      lastModified: new Date("2026-10-30"),
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: { languages: homeLanguages },
    },
    ...TRANSLATED_PAGES["/"].map((l) => ({
      url: `${BASE}/${l}`,
      lastModified: new Date("2026-11-01"),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: { languages: homeLanguages },
    })),
    // FaceSwap Pro 1.0 (since 2026-12-22; English only, so no language alternates).
    { url: `${BASE}/faceswap-pro`, lastModified: new Date("2026-12-27"), changeFrequency: "weekly" as const, priority: 0.95 },
    // Nano FaceStudio Online. High priority because it is the only indexable description
    // of the hosted product, and because /api/demos/open?id=image — every
    // "Try online" button on the site — now lands on it.
    ...translatedEntries("/face-studio", "weekly", 0.95, "2026-11-25", "2026-12-28"), // translations got speed and limits, desktop note, two price questions 12/28
    // SpotEdit 2.0 (since 2026-12-16) and, since 2026-12-28, its pages in the other languages, rewritten from 1.0.
    ...translatedEntries("/image-edit", "weekly", 0.95, "2026-12-28", "2026-12-28"),
    // Video FaceSwap Online 1.1.0: the public page of the release (its studio is behind sign-in).
    ...translatedEntries("/headswap-pro", "weekly", 0.9, "2026-12-27", "2026-12-28"), // translations got the version history 12/28
    ...translatedEntries("/facestudio-v", "daily", 0.95, "2026-11-20"),
    // AI Presenter: the product page with its generator, in every language (only once it is open).
    ...(PRESENTER_OPEN ? translatedEntries(PRESENTER_PATH, "weekly", 0.9, "2026-12-28") : []),
    // Neo, the model behind Best quality: its own launch page.
    ...translatedEntries("/neo", "weekly", 0.9, "2026-11-20", "2026-12-28"), // translations got the realism, skin and questions sections 12/28
    // The example gallery: all nineteen clips on one page since 12/22 (see lib/video-examples.ts).
    { url: `${BASE}${VIDEO_EXAMPLES_PATH}`, lastModified: new Date("2026-12-22"), changeFrequency: "monthly", priority: 0.8 },
    // The catalogue of desktop apps and the index of release notes: the parents of the per-app pages.
    { url: `${BASE}/apps`, lastModified: new Date("2026-10-21"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/download`, lastModified: new Date("2026-11-09"), changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/video-face-swap-test-results`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.75 },
    ...translatedEntries("/head-swap", "weekly", 0.9, "2026-12-12"),
    ...translatedEntries("/best-free-face-swap", "weekly", 0.9, "2026-12-31"),
    { url: `${BASE}/video-head-swap`, lastModified: new Date("2026-12-27"), changeFrequency: "monthly", priority: 0.85 },
    ...translatedEntries("/video-face-swap", "weekly", 0.9, "2026-12-28"),
    { url: `${BASE}/offline-face-swap`, lastModified: new Date("2026-12-06"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/free-video-head-swap`, lastModified: new Date("2026-12-19"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/magic-hour-head-swap-alternative`, lastModified: new Date("2026-12-19"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/facefusion-alternative`, lastModified: new Date("2026-12-15"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/mac-face-swap-app`, lastModified: new Date("2026-12-15"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/batch-face-swap`, lastModified: new Date("2026-12-15"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/free-virtual-try-on`, lastModified: new Date("2026-12-16"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/free-ai-hairstyle-changer`, lastModified: new Date("2026-12-16"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/free-ai-background-changer`, lastModified: new Date("2026-12-16"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/head-swap-test`, lastModified: new Date("2026-12-20"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/best-ai-head-swap`, lastModified: new Date("2026-12-19"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/edit-one-part-of-a-photo`, lastModified: new Date("2026-12-13"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/fix-lip-sync-after-face-swap`, lastModified: new Date("2026-12-28"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/group-face-swap`, lastModified: new Date("2026-12-22"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/release-notes`, lastModified: new Date("2026-10-21"), changeFrequency: "weekly", priority: 0.7 },
    // What everything costs: read from the code that charges it, so it is always current.
    ...translatedEntries("/pricing", "weekly", 0.9, "2026-12-28"),
    { url: `${BASE}/use-cases`, lastModified: new Date("2026-10-05"), changeFrequency: "monthly", priority: 0.8 },
    ...IMAGE_EDIT_USE_CASES.map((u) => ({ url: `${BASE}/use-cases/${u.slug}`, lastModified: new Date("2026-10-05"), changeFrequency: "monthly" as const, priority: 0.85 })),
    // The index changes whenever a post is added, so it carries the newest post's date.
    { url: `${BASE}/blog`, lastModified: new Date(Math.max(...BLOG_POSTS.map((p) => new Date(p.date).getTime()))), changeFrequency: "weekly", priority: 0.8 },
    ...blogEntries,
    ...zhGuideEntries,
    ...ptGuideEntries,
    ...releaseNoteEntries,
    // 10 SEO product landings
    { url: `${BASE}/apps/nanoface-vivid`, lastModified: new Date("2026-06-02"), changeFrequency: "weekly", priority: 0.9 },
    ...(() => {
      const faceSwapLocales = TRANSLATED_PAGES["/face-swap"];
      const faceSwapLanguages: Record<string, string> = { en: `${BASE}/face-swap` };
      for (const l of faceSwapLocales) faceSwapLanguages[l] = `${BASE}/${l}/face-swap`;
      return [
        {
          url: `${BASE}/face-swap`,
          lastModified: new Date("2026-12-22"),
          changeFrequency: "weekly" as const,
          priority: 0.95,
          alternates: { languages: faceSwapLanguages },
        },
        ...faceSwapLocales.map((l) => ({
          url: `${BASE}/${l}/face-swap`,
          lastModified: new Date("2026-12-28"), // FaceSwap Pro section added 12/28
          changeFrequency: "weekly" as const,
          priority: 0.9,
          alternates: { languages: faceSwapLanguages },
        })),
      ];
    })(),
    { url: `${BASE}/compare/nanopocket-vs-wavespeed`, lastModified: new Date("2026-10-30"), changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE}/status`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.6 },
    ...translatedEntries("/apps/nano-facestudio-pro", "weekly", 0.95, "2026-11-23"),
    { url: `${BASE}/apps/nano-facestudio-pro-1-2`, lastModified: new Date("2026-11-23"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/apps/nano-facestudio-v-pro`, lastModified: new Date("2026-11-23"), changeFrequency: "weekly", priority: 0.95 },
    // Only while the sale runs (the sitemap is built at deploy; after Dec 24 the pages are out of Google too).
    ...(Date.now() < BLACK_FRIDAY_ENDS_AT ? translatedEntries("/black-friday", "daily", 0.9, "2026-11-23") : []),
    // Only while the gift runs (to 2027-01-02 08:00Z); the sitemap revalidates hourly, so it drops out by itself.
    ...(christmasOn() ? [{ url: `${BASE}/christmas`, lastModified: new Date("2026-12-24"), changeFrequency: "daily" as const, priority: 0.9 }] : []),
    { url: `${BASE}/apps/nano-imageenh-pro`, lastModified: new Date("2026-05-29"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/apps/nano-videoenhance`, lastModified: new Date("2026-05-29"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/apps/nano-videogen`, lastModified: new Date("2026-05-29"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/apps/nano-imageedit`, lastModified: new Date("2026-05-29"), changeFrequency: "monthly", priority: 0.85 },
    ...translatedEntries("/apps/nano-facialedit", "weekly", 0.8, "2026-05-29", "2026-12-28"), // translations got scope and limits 12/28
    ...translatedEntries("/apps/nano-imagetryon", "weekly", 0.8, "2026-05-29", "2026-12-28"),
    ...translatedEntries("/apps/nano-faceswap", "weekly", 0.8, "2026-05-29", "2026-12-28"),
    { url: `${BASE}/best-face-swap-app-2026`, lastModified: new Date("2026-10-30"), changeFrequency: "monthly", priority: 0.95 },
    { url: `${BASE}/compare`, lastModified: new Date("2026-10-30"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/compare/nanopocket-vs-reface`, lastModified: new Date("2026-10-30"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/compare/nanopocket-vs-deepswap`, lastModified: new Date("2026-10-30"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/compare/nanopocket-vs-facefusion`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/compare/nanopocket-vs-akool`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/compare/nanopocket-vs-magic-hour`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/compare/nanopocket-vs-nano-banana`, lastModified: new Date("2026-06-02"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/about`, lastModified: new Date("2026-12-29"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/whats-new`, lastModified: new Date("2026-12-18"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/trust`, lastModified: new Date("2026-12-29"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/verify`, lastModified: new Date("2026-12-29"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/community`, lastModified: new Date("2026-05-29"), changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE}/docs`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/docs/video-face-swap`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/docs/headswap-pro`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/docs/faceswap-pro`, lastModified: new Date("2026-12-22"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/docs/face-studio`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/docs/image-edit`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/docs/desktop-apps`, lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    // Live figures: recomputed on every load, so "today" is when they last changed.
    { url: `${BASE}/data/face-swap-stats`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    // Skin-texture test of HeadSwap Pro and Neo against FaceFusion, roop and Magic Hour free (2026-11-25).
    ...["", "/pt-BR"].map((prefix) => ({
      url: `${BASE}${prefix}/data/face-swap-skin-test`,
      lastModified: new Date("2026-12-05"), // the 2.0 note; tested 2026-11-25
      changeFrequency: "monthly" as const,
      priority: prefix ? 0.75 : 0.85,
      alternates: {
        languages: {
          en: `${BASE}/data/face-swap-skin-test`,
          "x-default": `${BASE}/data/face-swap-skin-test`,
          "pt-BR": `${BASE}/pt-BR/data/face-swap-skin-test`,
        },
      },
    })),
    {
      url: `${BASE}/zh-CN/faq`,
      lastModified: new Date("2026-10-30"),
      changeFrequency: "monthly",
      priority: 0.85,
      alternates: {
        languages: {
          en: `${BASE}/face-swap`,
          "zh-CN": `${BASE}/zh-CN/faq`,
        },
      },
    },
    { url: `${BASE}/privacy`, lastModified: new Date("2026-10-30"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/terms`, lastModified: new Date("2026-10-30"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/security`, lastModified: new Date("2026-10-30"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/contact`, lastModified: new Date("2026-03-19"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/business`, lastModified: new Date("2026-11-07"), changeFrequency: "monthly", priority: 0.6 },
  ];

  // A page that got the Google-only noindex (lib/google-noindex.ts) shows the day it got it, if that is later than its own date,
  // so Google recrawls it and sees the tag sooner.
  return entries.map((e) => {
    const since = googleNoindexSince(e.url.slice(BASE.length) || "/");
    const own = e.lastModified ? new Date(e.lastModified) : null;
    return since && (!own || own < since) ? { ...e, lastModified: since } : e;
  });
}
