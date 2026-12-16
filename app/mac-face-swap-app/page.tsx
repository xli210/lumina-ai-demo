import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { facestudioProPriceText } from "@/lib/facestudio-pro-price";

/**
 * /mac-face-swap-app (2026-12-15): the /video-face-swap pattern for "face swap on a Mac, offline". Logged-out ChatGPT
 * (12/6, 12/12) answered the Mac question with FaceFusion, Deep-Live-Cam and similar and never named us, although
 * Nano FaceStudio Pro has had a native Apple Silicon build since 1.2. People who ask it want local software and expect
 * to pay once, so it leads to the paid app without touching the online tools.
 *
 * Ours, from app/apps/nano-facestudio-pro (1.2): native arm64 on Metal, signed and notarized, M1 or newer (M4 or newer
 * recommended), macOS 14+, 16 GB memory minimum (24 GB+ recommended), 40 GB free during setup (~25 GB after); Face Swap
 * about 10 s per 2816 x 1536 photo on an M5 with 24 GB, 20-23 s on an M4 with 16 GB; photos only; one licence covers
 * Windows and Mac (same tools on both, incl. Head Swap: owner 12/15); licence checked every 7 days, works up to 14 days offline. Intel Macs are not supported.
 * Others, read 2026-12-15: FaceFusion docs (macOS supported, manual install with Conda/Python, paid macOS installer $30
 * on its site 12/1); Deep-Live-Cam GitHub README (open source, AGPL-3.0, Python + Homebrew setup, CoreML on Apple
 * Silicon, built for live webcam and video). Never name the models we use.
 */

const URL_ = "https://nanopocket.ai/mac-face-swap-app";
const MODIFIED = "2026-12-15";
const READ_ON = "December 15, 2026";
const IMG = "/images/nano-facestudio";

const TITLE = "Offline Face Swap App for Mac (Apple Silicon), No Upload";
const H1 = "A face swap app that runs offline on your Mac";
const DESCRIPTION = (): string => `Nano FaceStudio Pro is a native Apple Silicon app (M1 or newer, macOS 14+) that swaps faces in photos on your Mac, with nothing uploaded: up to 16 faces per photo, batch, head swap, mask and retouching tools. ${facestudioProPriceText({ short: true })}, no subscription, Windows included.`;
const ANSWER = (): string => `If you want to swap faces in photos on a Mac without uploading them, Nano FaceStudio Pro is a native Apple Silicon app: it installs like any Mac app (signed and notarized by Apple), runs on the Mac's own chip with no Python or Terminal setup, and keeps your photos on your disk. It needs an M1 or newer and macOS 14 Sonoma or later; a face swap on a 2816 x 1536 photo takes about 10 seconds on an M5 with 24 GB and 20 to 23 seconds on an M4 with 16 GB. It finds up to 16 faces in a photo, swaps a whole folder in one batch, swaps the whole head with the hair on photos of one person, and adds mask, expression, skin, light and 4x upscale tools. It costs ${facestudioProPriceText()}, with no subscription and no watermark, and the same licence covers Windows. It works on photos, not video, and not on Intel Macs.`;

/** Re-rendered every 10 minutes, so the Black Friday price of Nano FaceStudio Pro comes and goes with the sale. */
export const revalidate = 600;

export function generateMetadata(): Metadata {
  return {
  title: TITLE,
  description: DESCRIPTION(),
  keywords: [
    "face swap app for mac",
    "offline face swap mac",
    "face swap apple silicon",
    "face swap m1 mac",
    "local face swap mac no upload",
    "facefusion mac alternative",
  ],
  alternates: { canonical: "/mac-face-swap-app" },
  openGraph: {
    images: [{ url: `${IMG}/face-swap-multi-1.png`, alt: "Nano FaceStudio Pro finding every face in a group photo" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION(),
  },
  };
}

const MAC_SPECS = (): ReadonlyArray<[string, string]> => ([
  ["Chip", "Apple Silicon, M1 or newer (M4 or newer recommended). Intel Macs are not supported"],
  ["System", "macOS 14 Sonoma or newer"],
  ["Memory", "16 GB minimum, 24 GB or more recommended"],
  ["Disk", "40 GB free during setup, about 25 GB after"],
  ["Speed", "Face swap on a 2816 x 1536 photo: about 10 s on an M5 with 24 GB, 20-23 s on an M4 with 16 GB"],
  ["Build", "Native arm64 on Metal, no Rosetta; signed and notarized by Apple"],
  ["Internet", "To install and download the models once; the licence is checked every 7 days and works up to 14 days offline"],
  ["Licence", `${facestudioProPriceText({ plain: true })}, no subscription; covers Windows (NVIDIA) and Mac`],
]);

const ROWS = (): ReadonlyArray<{ label: string; pro: string; ff: string; dlc: string }> => ([
  {
    label: "Getting started on a Mac",
    pro: "Download the app and enter a licence key",
    ff: "Install Conda, Python, Git and FFmpeg and run its installer, or buy its macOS installer ($30 on its site, Dec 1)",
    dlc: "Install Python and packages with Homebrew and pip, then run it from Terminal",
  },
  { label: "Interface", pro: "A Mac window", ff: "A local page in your browser", dlc: "A small desktop window started from Terminal" },
  { label: "Photos or video", pro: "Photos", ff: "Photos and video", dlc: "Live webcam and video, also photos" },
  { label: "Faces in one photo", pro: "Up to 16, found automatically", ff: "Choose which faces to swap", dlc: "One face, or a map of several" },
  { label: "Whole head with hair", pro: "Yes, on photos of one person", ff: "No, the face only", dlc: "No, the face only" },
  { label: "Batch of photos", pro: "A whole folder, in the app", ff: "From the command line", dlc: "Not its focus" },
  { label: "Retouching tools", pro: "Mask brush, expression, skin restore, light, 4x upscale, crop", ff: "Face enhancers and masks you configure", dlc: "A face enhancer option" },
  { label: "Cost", pro: `${facestudioProPriceText()}`, ff: "Free code, or the paid installer", dlc: "Free code" },
  { label: "Code", pro: "Closed", ff: "Open source", dlc: "Open source (AGPL-3.0)" },
]);

const WHEN_OTHER = [
  "You need video or a live webcam on a Mac: Nano FaceStudio Pro is for photos. FaceFusion and Deep-Live-Cam handle video, and Deep-Live-Cam is built for live webcam use.",
  "You have an Intel Mac: our app needs Apple Silicon.",
  "You want it free and are comfortable with Terminal and Python: FaceFusion and Deep-Live-Cam are open source.",
  "You want to read or change the code, or choose the swap model yourself.",
];

const STEPS = [
  "Check your Mac: Apple menu, About This Mac. You need an M1 chip or newer and macOS 14 Sonoma or later.",
  "Buy Nano FaceStudio Pro on its page and download the Mac app from /download with your NanoPocket account.",
  "Open the app and enter the licence key. The first start downloads the models once; after that the swaps run on your Mac.",
  "Open a photo, pick the reference face and press Swap, or add a whole folder to run a batch.",
];

const FAQ = () => ([
  {
    q: "Is there a face swap app for Mac that works offline?",
    a: `Yes. Nano FaceStudio Pro is a native Apple Silicon app that swaps faces in photos on the Mac itself, with nothing uploaded. It needs an M1 or newer and macOS 14 or later, and costs ${facestudioProPriceText({ plain: true })}. It goes online to install, to download its models once and to check the licence every 7 days; it works up to 14 days without internet.`,
  },
  {
    q: "Does it work on an M1 or M2 MacBook Air?",
    a: "Yes, any Apple Silicon Mac from the M1 on, with macOS 14 or later and at least 16 GB of memory. Newer chips and more memory are faster: we measured about 10 seconds per photo on an M5 with 24 GB and 20 to 23 seconds on an M4 with 16 GB. With 8 GB of memory it is below our minimum.",
  },
  {
    q: "Do I need Python or Terminal?",
    a: "No. It installs and opens like any other Mac app, signed and notarized by Apple. FaceFusion and Deep-Live-Cam, the open-source options, are installed with Python from Terminal unless you buy FaceFusion's installer.",
  },
  {
    q: "Can it swap the whole head, with the hair, on a Mac?",
    a: "Yes. The Mac version has the same tools as the Windows version, Head Swap included: on a photo of one person it replaces the whole head from your reference photo, so the hair, hairline and head shape change too, while the body, clothes and background stay. FaceFusion and Deep-Live-Cam swap the face only.",
  },
  {
    q: "Can it swap faces in videos on a Mac?",
    a: "Not yet. Nano FaceStudio Pro works on photos. On a Mac, FaceFusion and Deep-Live-Cam can swap faces in video. Our free Nano FaceSwap does video, but only on Windows with an NVIDIA GPU.",
  },
  {
    q: "Is it a subscription?",
    a: `No. It is ${facestudioProPriceText({ plain: true })}, with no monthly fee and no per-photo charge, and the licence covers both the Mac and the Windows version.`,
  },
  {
    q: "Are my photos uploaded?",
    a: "No. The swap runs on your Mac's own chip and the photos stay on your disk. The app goes online only to install, to download its models and to check the licence.",
  },
  {
    q: "Did the other apps review this page?",
    a: `No. We make NanoPocket. FaceFusion's facts come from its documentation and site, and Deep-Live-Cam's from its GitHub page, read on ${READ_ON}. If something here is wrong, tell us and we will correct it.`,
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
      about: {
        "@type": "SoftwareApplication",
        name: "Nano FaceStudio Pro",
        url: "https://nanopocket.ai/apps/nano-facestudio-pro",
        operatingSystem: "macOS 14+ on Apple Silicon; Windows 10/11 (NVIDIA)",
      },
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
            By NanoPocket, the maker of Nano FaceStudio Pro · speeds measured by us on Apple Silicon Macs · other apps&rsquo; facts from their own pages, read on{" "}
            <time dateTime={MODIFIED}>{READ_ON}</time>
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/apps/nano-facestudio-pro" className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              See Nano FaceStudio Pro
            </Link>
            <Link href="/download" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Downloads for Mac and Windows
            </Link>
          </div>

          <h2 className={h2}>On screen</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Shot src={`${IMG}/face-swap-multi-1.png`} caption="Every face in a group photo is found; pick the ones to swap" />
            <Shot src={`${IMG}/face-swap-auto.png`} caption="A swap, before and after, made on your own computer" />
          </div>

          <h2 className={h2}>What your Mac needs</h2>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {MAC_SPECS().map(([k, v]) => (
                  <tr key={k} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-40 px-4 py-3 text-left font-medium text-foreground">{k}</th>
                    <td className={td}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Nano FaceStudio Pro, FaceFusion and Deep-Live-Cam on a Mac</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/apps/nano-facestudio-pro" className="hover:underline">Nano FaceStudio Pro</Link>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <a href="https://docs.facefusion.io/" rel="noopener nofollow" className="hover:underline">FaceFusion</a>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <a href="https://github.com/hacksider/Deep-Live-Cam" rel="noopener nofollow" className="hover:underline">Deep-Live-Cam</a>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS().map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-44 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.pro}</td>
                    <td className={td}>{r.ff}</td>
                    <td className={td}>{r.dlc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            FaceFusion: its{" "}
            <a href="https://docs.facefusion.io/installation" rel="noopener nofollow" className="text-primary hover:underline">installation docs</a>, read on {READ_ON}, and its site on December 1, 2026.
            Deep-Live-Cam: its{" "}
            <a href="https://github.com/hacksider/Deep-Live-Cam" rel="noopener nofollow" className="text-primary hover:underline">GitHub page</a>, read on {READ_ON}.
            Neither reviewed this page. If something here is wrong,{" "}
            <Link href="/contact" className="text-primary hover:underline">tell us</Link> and we will correct it.
          </p>

          <h2 className={h2}>When another app is the better pick</h2>
          <ul className="space-y-2">
            {WHEN_OTHER.map((w) => (
              <li key={w} className={`${listItem} list-disc`}>{w}</li>
            ))}
          </ul>

          <h2 className={h2}>Getting started</h2>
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
              <Link href="/offline-face-swap" className="font-medium text-primary hover:underline">Offline face swap</Link>
              {" · "}
              <Link href="/facefusion-alternative" className="font-medium text-primary hover:underline">FaceFusion alternative</Link>
              {" · "}
              <Link href="/download" className="font-medium text-primary hover:underline">Downloads</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
