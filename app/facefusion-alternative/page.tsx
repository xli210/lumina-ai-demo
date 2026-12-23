import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { facestudioProPriceText } from "@/lib/facestudio-pro-price";
import { googleNoindex } from "@/lib/google-noindex";

/**
 * /facefusion-alternative (2026-12-15): the /video-face-swap pattern for the desktop apps (Nano FaceStudio Pro, paid;
 * Nano FaceSwap, free). The question is "an alternative to FaceFusion": ChatGPT names FaceFusion when people want face
 * swap on their own computer, and the people asking already want local and unlimited, which our apps sell.
 *
 * What we win on is setup and the tools around the swap, not the swap model: one installer with a desktop window instead
 * of Python, Conda and FFmpeg; 16 faces, batch, mask, expression, skin, upscale in one app; Windows and Apple Silicon on
 * one licence. Do NOT put the 2026-11-25 skin-test figures for FaceFusion here: those FaceFusion outputs turned out to be
 * barely swapped (face similarity to the original photo ~0.95), so they are not a fair comparison until re-run.
 *
 * FaceFusion facts, read 2026-12-15 from docs.facefusion.io (installation, platform and accelerator pages) and
 * github.com/facefusion/facefusion/releases: release 3.9.2 (26 Oct 2026); manual install with Conda, Python 3.12, Git and
 * FFmpeg, then a browser interface; the docs call it not recommended for beginners; Windows and macOS installers exist
 * (prices $20 Windows / $30 macOS one-time read on facefusion.io 2026-12-01); runs on CPU, NVIDIA (CUDA/TensorRT), AMD,
 * Intel and Apple accelerators, and Linux. Ours: lib/products.ts and app/apps/nano-facestudio-pro (requirements, the
 * 7-day licence check), app/apps/nano-faceswap (free, no limits, up to 4K). Never name the models we use.
 */

const URL_ = "https://nanopocket.ai/facefusion-alternative";
const MODIFIED = "2026-12-15";
const READ_ON = "December 15, 2026";
const IMG = "/images/nano-facestudio";

const TITLE = "FaceFusion Alternative: Local Face Swap App, No Python";
const H1 = "A FaceFusion alternative that installs like a normal app";
const DESCRIPTION = (): string => `Local face swap on your own computer without Python, Conda or FFmpeg: Nano FaceStudio Pro swaps up to 16 faces per photo, in batches, with mask, expression and upscale tools, on Windows (NVIDIA) and Apple Silicon Mac, ${facestudioProPriceText({ suffix: "one-time", short: true })}. Free Nano FaceSwap does photos and video with no limits.`;
const ANSWER = (): string => `If you want to face swap on your own computer, as with FaceFusion, but without setting up Python, Conda and FFmpeg, NanoPocket makes two desktop apps that install like any other program. Nano FaceStudio Pro (photos, Windows with an NVIDIA GPU or an Apple Silicon Mac) swaps up to 16 faces in one photo, runs a whole set of photos in one batch, and adds mask, expression, skin, light and 4x upscale tools in the same window, for ${facestudioProPriceText()}, no subscription and no watermark. Nano FaceSwap (Windows, NVIDIA) is free and swaps faces in photos and videos with no length limit, no watermark and output up to 4K. Both run on your GPU, so your photos are not uploaded. FaceFusion stays the better choice if you want open code, Linux, AMD or Intel graphics, or every setting in reach.`;

/** Re-rendered every 10 minutes, so the Black Friday price of Nano FaceStudio Pro comes and goes with the sale. */
export const revalidate = 600;

export function generateMetadata(): Metadata {
  return {
  ...googleNoindex("/facefusion-alternative"),
  title: TITLE,
  description: DESCRIPTION(),
  keywords: [
    "facefusion alternative",
    "facefusion alternative without python",
    "local face swap app",
    "offline face swap software",
    "face swap app for mac",
    "batch face swap",
    "one-time purchase face swap",
  ],
  alternates: { canonical: "/facefusion-alternative" },
  openGraph: {
    images: [{ url: `${IMG}/face-swap-multi-1.png`, alt: "Nano FaceStudio Pro finding every face in a group photo" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION(),
  },
  };
}

const ROWS = (): ReadonlyArray<{ label: string; ff: string; pro: string; free: string }> => ([
  {
    label: "Getting started",
    ff: "Install Conda, Python 3.12, Git and FFmpeg, clone the code and run its installer, or buy the paid installer for Windows or macOS",
    pro: "One installer and a licence key",
    free: "One installer and a free licence key",
  },
  { label: "Interface", ff: "A local page in your browser, plus command-line runs", pro: "A desktop window", free: "A desktop window" },
  { label: "Computers", ff: "Windows, macOS and Linux; NVIDIA, AMD, Intel, Apple or CPU", pro: "Windows with an NVIDIA GPU (8 GB or more), or an Apple Silicon Mac (M1 or newer, macOS 14+)", free: "Windows with an NVIDIA GPU" },
  { label: "Photos and video", ff: "Both", pro: "Photos", free: "Both; no length limit" },
  { label: "Faces in one photo", ff: "Choose which faces to swap", pro: "Up to 16, found automatically", free: "One or several" },
  { label: "Many photos at once", ff: "Batch runs from the command line", pro: "Batch: one face across a whole set of photos, in the app", free: "One at a time" },
  { label: "Other tools", ff: "Face enhancers, masks and frame processors you configure", pro: "Mask brush, expression edit, skin restore, light, 4x upscale, crop", free: "Face swap only" },
  { label: "Watermark", ff: "None", pro: "None", free: "None" },
  { label: "Cost", ff: "Free code; paid installers ($20 Windows, $30 macOS on its site, Dec 1)", pro: `${facestudioProPriceText()}; Windows and Mac on one licence`, free: "Free" },
  { label: "Internet", ff: "Only to install and download models", pro: "To install; licence checked every 7 days, works up to 14 days offline", free: "To install and activate" },
  { label: "Code", ff: "Open source", pro: "Closed", free: "Closed" },
]);

const WHEN_FF = [
  "You use Linux, or an AMD or Intel graphics card: FaceFusion supports them, our apps do not.",
  "You want to read or change the code, choose the swap model, or script large batch jobs from the command line.",
  "You are comfortable with a terminal and want every setting in reach, at no cost.",
  "The computer must never go online after setup: FaceStudio Pro checks its licence every 7 days.",
];

const STEPS = [
  "Pick the app: Nano FaceStudio Pro for photo work (many faces, batches, retouching), or free Nano FaceSwap for photos and video on Windows.",
  "Download the installer from its page and sign in with a NanoPocket account to get the licence key (free for Nano FaceSwap).",
  "Run the installer. The first start downloads the models once; after that the swaps run on your own GPU.",
  "Open a photo, pick the reference face and press Swap. In FaceStudio Pro, add a whole folder to run it as a batch.",
];

const FAQ = () => ([
  {
    q: "What is a good FaceFusion alternative that doesn't need Python?",
    a: `Nano FaceStudio Pro for photos, on Windows with NVIDIA or an Apple Silicon Mac, at ${facestudioProPriceText()}, and the free Nano FaceSwap for photos and video (Windows with NVIDIA). Both install as normal apps with a desktop window, run on your own GPU and add no watermark. FaceFusion's own docs say its manual install is not recommended for beginners.`,
  },
  {
    q: "Is there a FaceFusion alternative for Mac?",
    a: "Nano FaceStudio Pro has a native Apple Silicon build (M1 or newer, macOS 14 or later), on the same licence as Windows. It works on photos. FaceFusion also runs on Mac, by manual install or its paid macOS installer.",
  },
  {
    q: "Is there a free FaceFusion alternative?",
    a: "Nano FaceSwap is free for Windows with an NVIDIA GPU: photos and videos, no length limit, no watermark, output up to 4K. It needs a free NanoPocket account for the licence key.",
  },
  {
    q: "Are my photos uploaded?",
    a: "No. Both apps run the swap on your own computer. They go online to install, to download models and to check the licence, not to send your photos.",
  },
  {
    q: "Can it swap several faces in one photo?",
    a: "Yes. Nano FaceStudio Pro finds up to 16 faces in a photo and swaps the ones you choose, and its mask brush lets you bring back parts of the original face.",
  },
  {
    q: "Did FaceFusion pay for or review this page?",
    a: `No. We make NanoPocket. FaceFusion's facts come from its own documentation and releases page, read on ${READ_ON}, and its site on December 1, 2026. If something here is wrong, tell us and we will correct it.`,
  },
]);

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";
const td = "px-4 py-3 text-muted-foreground";

function Shot({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={caption} loading="lazy" className="block h-auto w-full" />
      <figcaption className="px-4 py-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION(),
      url: URL_,
      inLanguage: "en",
      datePublished: MODIFIED,
      dateModified: MODIFIED,
      image: `https://nanopocket.ai${IMG}/face-swap-multi-1.png`,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: { "@type": "SoftwareApplication", name: "Nano FaceStudio Pro", url: "https://nanopocket.ai/apps/nano-facestudio-pro" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: FAQ().map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="px-6 pb-8 pt-28">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="mb-5 text-xs text-muted-foreground">
            By NanoPocket, the maker of Nano FaceStudio Pro and Nano FaceSwap · FaceFusion&rsquo;s facts from its own docs and releases, read on{" "}
            <time dateTime={MODIFIED}>{READ_ON}</time> · FaceFusion did not pay for or review this page
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/apps/nano-facestudio-pro" className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              See Nano FaceStudio Pro
            </Link>
            <Link href="/apps/nano-faceswap" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Get free Nano FaceSwap
            </Link>
          </div>

          <h2 className={h2}>Nano FaceStudio Pro on screen</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Shot src={`${IMG}/face-swap-multi-1.png`} caption="Every face in a group photo is found; pick the ones to swap" />
            <Shot src={`${IMG}/face-swap-auto.png`} caption="A swap, before and after, made on your own GPU" />
          </div>

          <h2 className={h2}>FaceFusion, Nano FaceStudio Pro and Nano FaceSwap, side by side</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium">
                    <a href="https://docs.facefusion.io/" rel="noopener nofollow" className="hover:underline">FaceFusion</a>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/apps/nano-facestudio-pro" className="hover:underline">Nano FaceStudio Pro</Link>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/apps/nano-faceswap" className="hover:underline">Nano FaceSwap (free)</Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS().map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-44 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.ff}</td>
                    <td className={td}>{r.pro}</td>
                    <td className={td}>{r.free}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            FaceFusion&rsquo;s column: its{" "}
            <a href="https://docs.facefusion.io/installation" rel="noopener nofollow" className="text-primary hover:underline">installation docs</a> and{" "}
            <a href="https://github.com/facefusion/facefusion/releases" rel="noopener nofollow" className="text-primary hover:underline">releases</a> (3.9.2, October 2026), read on {READ_ON};
            installer prices from its site on December 1, 2026. If something here is wrong,{" "}
            <Link href="/contact" className="text-primary hover:underline">tell us</Link> and we will correct it.
          </p>

          <h2 className={h2}>When FaceFusion is the better pick</h2>
          <ul className="space-y-2">
            {WHEN_FF.map((w) => (
              <li key={w} className={`${listItem} list-disc`}>{w}</li>
            ))}
          </ul>

          <h2 className={h2}>Switching takes a few minutes</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>
        </div>
      </article>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-6xl">
          <h2 className={h2}>Questions</h2>
          <div className="space-y-5">
            {FAQ().map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/apps/nano-facestudio-pro" className="font-medium text-primary hover:underline">Nano FaceStudio Pro</Link>
              {" · "}
              <Link href="/apps/nano-faceswap" className="font-medium text-primary hover:underline">Nano FaceSwap</Link>
              {" · "}
              <Link href="/offline-face-swap" className="font-medium text-primary hover:underline">Offline face swap</Link>
              {" · "}
              <Link href="/compare/nanopocket-vs-facefusion" className="font-medium text-primary hover:underline">NanoPocket vs FaceFusion</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
