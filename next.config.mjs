import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const PUBLIC_CACHE = {
  key: "Cache-Control",
  value: "public, max-age=0, s-maxage=600, stale-while-revalidate=86400",
};
// Next overwrites Cache-Control on these pages with no-store (the root layout reads the request
// headers for the locale), so PUBLIC_CACHE alone never let the CDN keep a page and every view was
// rendered again. Vercel-CDN-Cache-Control is read by Vercel's CDN only, is not sent to the browser,
// and wins over Cache-Control there. Checked on /security (2026-11-20): HTML and the RSC payload are
// kept apart (Vary), a different query string is a different entry, and a new deployment starts
// with an empty cache. Only pages whose HTML is the same for every visitor may get it: signed-in
// state, balances and live figures are fetched in the browser. Never add a page that reads cookies,
// the signed-in user or a cookie-chosen language (lib/i18n/locales.ts COOKIE_LOCALE_PATHS), nor a
// path that redirects signed-out visitors (lib/supabase/middleware.ts PROTECTED_PATH_PREFIXES).
const PUBLIC_PAGE = [
  PUBLIC_CACHE,
  { key: "Vercel-CDN-Cache-Control", value: "max-age=600, stale-while-revalidate=86400" },
];

// The daily free video's public copy (lib/facestudio-v-daily-free-rules.ts VIDEO_DAILY_FREE_PUBLIC): the
// day's ceiling when the offer is open to every account (cap set, no test list), else "". Through `env`
// so the homepage's client components read the same value as the server.
const fsvCap = Number.parseInt(process.env.FSV_DAILY_FREE_CAP ?? "", 10);
const FSV_DAILY_FREE_PUBLIC =
  Number.isFinite(fsvCap) && fsvCap > 0 && (process.env.FSV_DAILY_FREE_TEST_USERS ?? "").trim() === "" ? String(fsvCap) : "";

const nextConfig = {
  env: { FSV_DAILY_FREE_PUBLIC },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Installers now live in Supabase Storage (bucket: product-downloads)
  // and are streamed to the browser via short-lived signed URLs in
  // /api/downloads/[filename]. The downloads-private/ folder stays in
  // git-lfs as the source-of-truth mirror but must NOT be bundled into
  // the Vercel Lambda — that would blow past the 250 MB function limit.
  outputFileTracingExcludes: {
    "*": ["./downloads-private/**/*"],
  },
  // Nano FaceStudio-V Online's page is a static file in public/facestudio-v/; serve it at the clean
  // address. Its videos and pictures are at /facestudio-v/media/. (Next does not map a folder to its
  // index.html on its own.)
  async rewrites() {
    return [
      { source: "/facestudio-v", destination: "/facestudio-v/index.html" },
      // Nano FaceStudio Pro 1.2's launch page, made as a static page by the design team (public/facestudio-pro-1-2/).
      { source: "/apps/nano-facestudio-pro-1-2", destination: "/facestudio-pro-1-2/index.html" },
    ];
  },
  async redirects() {
    return [
      // SpotEdit 2.0's static page is shown at /image-edit (app/image-edit/page.tsx), never at its file's own address.
      { source: "/spotedit2", destination: "/image-edit", permanent: true },
      // 2026-12-25: AI Presenter was renamed AI Avatar on its first day (lib/presenter.ts PRESENTER_OLD_PATH).
      { source: "/ai-presenter", destination: "/ai-avatar", permanent: true },
      { source: "/:locale(zh-CN|ja|ko|es|pt-BR|de|fr)/ai-presenter", destination: "/:locale/ai-avatar", permanent: true },
      // 2026-12-19: the old pipeline reference named third-party models and was out of date; the specs live at /docs.
      { source: "/docs/face-swap-pipeline", destination: "/docs", permanent: true },
      { source: "/spotedit2/index.html", destination: "/image-edit", permanent: true },
      // Addresses Google found linked from outside the site (Search Console 404s, 2026-11-11).
      { source: "/faq", destination: "/#faq", permanent: true },
      // 12/22/2026: the nineteen example watch pages were merged into the gallery (lib/video-examples.ts).
      // 12/23/2026: three head swap pages that repeated /head-swap and /video-head-swap were merged into them;
      // what was only on them (phone use, upload limits, preparing a clip) is now in those pages' FAQ.
      { source: "/head-swap-app", destination: "/head-swap", permanent: true },
      { source: "/blog/how-to-head-swap-a-photo-online", destination: "/head-swap", permanent: true },
      { source: "/blog/how-to-do-a-video-head-swap", destination: "/video-head-swap", permanent: true },
      // Three pages aimed at a modifier ("realistic", "4K") of a question a product page already answers were folded into it:
      // the realism explainer and skin figures are on /neo (#realism), the photo twin's answers in /faceswap-pro's FAQ, the 4K
      // answer in /video-face-swap's FAQ. The hard-footage table was already on /video-face-swap-test-results.
      { source: "/realistic-video-face-swap", destination: "/neo", permanent: true },
      { source: "/realistic-face-swap", destination: "/faceswap-pro", permanent: true },
      { source: "/4k-video-face-swap", destination: "/video-face-swap", permanent: true },
      { source: "/video-face-swap-examples/:slug", destination: "/video-face-swap-examples#:slug", permanent: true },
      // /video-face-swap (12/4) is the page that answers "video face swap"; the studio is one click from it.
      { source: "/face-swap-video", destination: "/video-face-swap", permanent: true },
      // Blog addresses that never existed but were crawled (Search Console 404s, 2026-12-06): send them to the page on that topic.
      { source: "/blog/how-to-swap-faces-in-a-group-photo", destination: "/group-face-swap", permanent: true },
      { source: "/blog/how-to-make-a-face-swap-video-on-your-phone", destination: "/video-face-swap", permanent: true },
      // SpotEdit is built to change one spot: colourising and restoring old photos did not work in our tests.
      { source: "/blog/restore-and-colorize-old-photos-with-ai", destination: "/image-edit", permanent: true },
      { source: "/use-cases/old-family-photos", destination: "/use-cases", permanent: true },
      // "Nano FaceSwap Pro 2.0" never shipped as a desktop product; its pages
      // described Nano FaceStudio Online (browser) and Nano FaceStudio Pro
      // (desktop). Send old links and search results to the real pages.
      { source: "/apps/nano-faceswap-pro", destination: "/face-studio", permanent: true },
      // The free "Video FaceSwap Pro" demo (its tunnel was retired on 2026-09-28) is replaced by
      // Video FaceSwap Online 1.1.0, which is paid in credits. The old page still promised a free,
      // watermark-free demo, and ChatGPT was sending people to it with that promise.
      { source: "/apps/nano-faceswap-pro/video", destination: "/facestudio-v", permanent: true },
      {
        // The illustrated feature tour now lives on /face-studio itself.
        source: "/apps/nano-faceswap-pro/features",
        destination: "/face-studio#features",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
      // Public pages are identical for every visitor (the signed-in state is read
      // in the browser), so the CDN may keep them briefly. Next marks pages that
      // read request headers as no-store, and the middleware's own Cache-Control is
      // overridden on Vercel, so it is set here. Keep in step with middleware.ts.
      {
        // Exact pages. /image-edit and /face-studio only: their sub-paths need a session.
        // /headswap-pro and /faceswap-pro only: their config.js is read fresh (no-store) on purpose.
        // /status and /data/ are left out on purpose: they show live figures.
        source:
          "/:path(|about|blog|face-swap|image-edit|spotedit-1|face-studio|compare|trust|security|privacy|terms|best-face-swap-app-2026|best-free-face-swap|docs|release-notes|apps|pricing|ai-avatar|headswap-pro|faceswap-pro|head-swap|video-head-swap|group-face-swap|video-face-swap|offline-face-swap|fix-lip-sync-after-face-swap|use-cases|video-face-swap-examples|video-face-swap-test-results|verify|business|contact|community|black-friday)",
        headers: PUBLIC_PAGE,
      },
      {
        // internal-preview reads the signed-in user on the server: never cached.
        source: "/apps/:rest((?!nano-facestudio-pro/internal-preview).*)",
        headers: PUBLIC_PAGE,
      },
      {
        source:
          "/:section(blog|compare|release-notes|docs|face-swap|use-cases|video-face-swap-examples|head-swap)/:rest*",
        headers: PUBLIC_PAGE,
      },
      {
        // The translated pages (app/[locale]): landing pages only, none reads the visitor.
        source: "/:locale(zh-CN|ja|ko|es|pt-BR|de|fr)/:rest*",
        headers: PUBLIC_PAGE,
      },
      {
        // Pictures and videos in public/ were sent with max-age=0, so a returning visitor's
        // browser asked about every one again. A day, not a year: some files are replaced
        // under the same name (bump ?v= on the reference when it must show at once).
        source:
          "/:dir(images|videos|email|face-studio|facestudio-v|facestudio-v-pro|facestudio-pro-1-2|headswap-pro|faceswap-pro|image-edit|ai-presenter)/:rest*(jpg|jpeg|png|webp|avif|gif|svg|mp4|webm)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
}

export default withNextIntl(nextConfig);
