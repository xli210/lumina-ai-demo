import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { facestudioProPriceText } from "@/lib/facestudio-pro-price";
import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_BATCH_URL, FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_NAME, FACESWAP_PRO_PATH } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";

/**
 * /batch-face-swap (2026-12-15): the /video-face-swap pattern for a paying-intent question. Logged-out ChatGPT, 12/15:
 * "best tool to batch face swap hundreds of photos at once with the same face? Paid is fine" named Akool (50 files),
 * FaceFusion (local, folders) and Magic Hour (5 per run), not us, although Nano FaceStudio Pro 1.2 has a batch swap with
 * no fixed cap, on the user's own computer.
 *
 * Ours: Nano FaceStudio Pro 1.2 batch (app/apps/nano-facestudio-pro: "Add a whole set of photos, pick one reference face,
 * and press Start. The app swaps them one after another while you keep editing. In group photos you choose who gets the
 * new face."), up to 16 faces per photo, Windows 10/11 + NVIDIA 8 GB VRAM or Apple Silicon M1+ macOS 14+, Mac speed
 * measured ~10 s/photo M5 24 GB, 20-23 s M4 16 GB (2816 x 1536). No Windows speed figure is published: do not invent one.
 * Online: Nano HeadSwap Pro Batch (public/headswap-pro/batch.html), one head into up to HEADSWAP_PRO_BATCH_MAX photos per
 * run, accounts that have bought credits, HEADSWAP_PRO_CREDITS_PER_IMAGE credits per photo, no watermark.
 * Others, read 2026-12-15 on their own pages: Magic Hour /products/batch-face-swap ("upload up to 5 target photos", free to
 * try); Akool /apps/face-swap FAQ ("upload up to 50 files at once"); FaceFusion docs CLI `batch-run` with target/output
 * patterns. Never name the models we use.
 */

const URL_ = "https://nanopocket.ai/batch-face-swap";
const MODIFIED = "2026-12-15";
const READ_ON = "December 15, 2026";
const IMG = "/images/nano-facestudio";

/** Re-rendered every 10 minutes, so the Black Friday price of Nano FaceStudio Pro comes and goes with the sale. */
export const revalidate = 600;

const TITLE = "Batch Face Swap: One Face Into Hundreds of Photos";
const H1 = "Batch face swap: put one face into a whole set of photos";
const DESCRIPTION = (): string =>
  `Swap the same face into hundreds of photos in one run. Nano FaceStudio Pro takes a whole set of photos and one reference face and swaps them on your own computer (Windows with NVIDIA or Apple Silicon Mac), no per-photo charge, ${facestudioProPriceText({ short: true })}. Online, ${HEADSWAP_PRO_NAME} Batch swaps the whole head into up to ${HEADSWAP_PRO_BATCH_MAX} photos per run.`;
const ANSWER = (): string =>
  `To put the same face into hundreds of photos, use Nano FaceStudio Pro: add a whole set of photos, pick one reference face and press Start, and the app swaps them one after another on your own computer while you keep editing. There is no fixed number of photos per run and no charge per photo: it costs ${facestudioProPriceText()}, with no subscription, and the photos are never uploaded. It finds up to 16 faces in each photo, and in group photos you choose who gets the new face. It runs on Windows with an NVIDIA GPU (8 GB of video memory or more) or on an Apple Silicon Mac, where we measured about 10 seconds per 2816 x 1536 photo on an M5 with 24 GB, or roughly 350 photos an hour. If you want the whole head changed, hair included, and prefer the browser, ${HEADSWAP_PRO_NAME} Batch puts one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos per run, at ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits a photo, for accounts that have bought credits.`;

export function generateMetadata(): Metadata {
  return {
    title: TITLE,
    description: DESCRIPTION(),
    keywords: [
      "batch face swap",
      "bulk face swap photos",
      "face swap hundreds of photos",
      "same face many photos",
      "batch head swap",
      "face swap folder of images",
    ],
    alternates: { canonical: "/batch-face-swap" },
    openGraph: {
      images: [{ url: `${IMG}/face-swap-multi-1.png`, alt: "Nano FaceStudio Pro finding every face in a group photo" }],
      type: "article",
      url: URL_,
      title: TITLE,
      description: DESCRIPTION(),
    },
  };
}

const ROWS = (): ReadonlyArray<{ label: string; pro: string; fs: string; hs: string }> => [
  { label: "What changes", pro: "The face; hair, body and background stay", fs: "The face; hair, body and background stay", hs: "The whole head, hair included; body and background stay" },
  { label: "Photos per run", pro: "A whole set, no fixed number", fs: `Up to ${FACESWAP_PRO_BATCH_MAX}`, hs: `Up to ${HEADSWAP_PRO_BATCH_MAX}` },
  { label: "Faces per photo", pro: "Up to 16 found; in group photos you choose who changes", fs: "One person per photo; in group photos you choose who changes", hs: "One person per photo" },
  { label: "Where it runs", pro: "On your computer: Windows with NVIDIA (8 GB+) or Apple Silicon Mac", fs: "In the browser, on our servers", hs: "In the browser, on our servers" },
  { label: "Cost", pro: `${facestudioProPriceText()}; no per-photo charge`, fs: `${FACESWAP_PRO_CREDITS_PER_FACE} credits a photo`, hs: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits a photo` },
  { label: "Who can use it", pro: "Anyone with a licence; one licence covers Windows and Mac", fs: "Accounts that have bought credits", hs: "Accounts that have bought credits" },
  { label: "Watermark", pro: "None", fs: "None", hs: "None" },
  { label: "Your photos", pro: "Stay on your disk", fs: "Uploaded to run the swap", hs: "Uploaded to run the swap" },
];

const OTHERS = [
  {
    name: "Magic Hour",
    href: "https://magichour.ai/products/batch-face-swap",
    text: "has a browser batch face swap for up to 5 target photos per run, free to try.",
  },
  {
    name: "Akool",
    href: "https://akool.com/apps/face-swap",
    text: "lets you upload up to 50 files at once to its face swap.",
  },
  {
    name: "FaceFusion",
    href: "https://docs.facefusion.io/usage/cli-commands/general.md",
    text: "is open source and runs locally; its batch-run command processes files that match a pattern, from the command line after a Python install.",
  },
];

const STEPS = [
  "Buy Nano FaceStudio Pro on its page and download the Windows or Mac app from /download with your NanoPocket account.",
  "Open the app, enter the licence key and let it download its models once.",
  "Choose batch face swap, add the set of photos and pick one clear, front-facing reference face.",
  "Press Start. The app swaps the photos one after another, and you can keep editing other photos meanwhile.",
];

const FAQ = (): { q: string; a: string }[] => [
  {
    q: "How do I face swap hundreds of photos with the same face?",
    a: `Use a batch swap. In Nano FaceStudio Pro you add the whole set of photos, pick one reference face and press Start; the app swaps them one after another on your own computer. It costs ${facestudioProPriceText({ plain: true })} with no per-photo charge.`,
  },
  {
    q: "Is there a limit on how many photos one batch can take?",
    a: `Nano FaceStudio Pro has no fixed number per run: the limit is your disk and your time. In the browser, ${FACESWAP_PRO_NAME} Batch and ${HEADSWAP_PRO_NAME} Batch each take up to ${HEADSWAP_PRO_BATCH_MAX} photos per run.`,
  },
  {
    q: "How long does a batch take?",
    a: "It depends on the computer. We measured about 10 seconds per 2816 x 1536 photo on an Apple Silicon M5 with 24 GB and 20 to 23 seconds on an M4 with 16 GB, so roughly 160 to 350 photos an hour on those Macs. We have not published a Windows figure yet.",
  },
  {
    q: "Can I batch swap the whole head, with the hair?",
    a: `Yes, online: ${HEADSWAP_PRO_NAME} Batch puts one new head, hair and head shape included, into up to ${HEADSWAP_PRO_BATCH_MAX} photos per run at ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits a photo, for accounts that have bought credits. Nano FaceStudio Pro's batch swaps faces; its Head Swap works one photo at a time.`,
  },
  {
    q: "Does it work on group photos?",
    a: "Yes. Nano FaceStudio Pro finds up to 16 faces in a photo, and in a batch you choose who gets the new face, so the other people stay as they are.",
  },
  {
    q: "Are my photos uploaded?",
    a: `Not with Nano FaceStudio Pro: the swap runs on your own GPU or Mac and the photos stay on your disk. The app goes online only to install, to download its models once and to check the licence every 7 days. ${FACESWAP_PRO_NAME} Batch and ${HEADSWAP_PRO_NAME} Batch run in the browser, so those photos are uploaded.`,
  },
  {
    q: "Did the other apps review this page?",
    a: `No. We make NanoPocket. Magic Hour's, Akool's and FaceFusion's facts come from their own pages, read on ${READ_ON}. If something here is wrong, tell us and we will correct it.`,
  },
];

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
        operatingSystem: "Windows 10/11 (NVIDIA); macOS 14+ on Apple Silicon",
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
            By NanoPocket, the maker of Nano FaceStudio Pro, {FACESWAP_PRO_NAME} and {HEADSWAP_PRO_NAME} · speeds measured by us on Apple Silicon Macs · other apps&rsquo; facts from their own pages, read on{" "}
            <time dateTime={MODIFIED}>{READ_ON}</time>
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/apps/nano-facestudio-pro" className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              See Nano FaceStudio Pro
            </Link>
            <a href={FACESWAP_PRO_BATCH_URL} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              {FACESWAP_PRO_NAME} Batch (online)
            </a>
            <a href="/headswap-pro/batch.html" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              {HEADSWAP_PRO_NAME} Batch (online)
            </a>
          </div>

          <h2 className={h2}>On screen</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Shot src={`${IMG}/face-swap-multi-1.png`} caption="Every face in a group photo is found; choose who gets the new face" />
            <Shot src={`${IMG}/face-swap-auto.png`} caption="A swap, before and after, made on your own computer" />
          </div>

          <h2 className={h2}>Three ways to batch swap with NanoPocket</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/apps/nano-facestudio-pro" className="hover:underline">Nano FaceStudio Pro (desktop)</Link>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <a href={FACESWAP_PRO_BATCH_URL} className="hover:underline">{FACESWAP_PRO_NAME} Batch (online)</a>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <a href="/headswap-pro/batch.html" className="hover:underline">{HEADSWAP_PRO_NAME} Batch (online)</a>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS().map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-40 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.pro}</td>
                    <td className={td}>{r.fs}</td>
                    <td className={td}>{r.hs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Other batch options</h2>
          <ul className="space-y-2">
            {OTHERS.map((o) => (
              <li key={o.name} className={`${listItem} list-disc`}>
                <a href={o.href} rel="noopener nofollow" className="font-medium text-primary hover:underline">{o.name}</a> {o.text}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Read on their own pages on {READ_ON}; none of them reviewed this page. Pick Magic Hour for a few photos without
            installing anything, FaceFusion if you want open code and are comfortable with the command line.
          </p>

          <h2 className={h2}>Getting started with Nano FaceStudio Pro</h2>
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
              <Link href={FACESWAP_PRO_PATH} className="font-medium text-primary hover:underline">{FACESWAP_PRO_NAME}</Link>
              {" · "}
              <Link href="/headswap-pro" className="font-medium text-primary hover:underline">{HEADSWAP_PRO_NAME}</Link>
              {" · "}
              <Link href="/group-face-swap" className="font-medium text-primary hover:underline">Group face swap</Link>
              {" · "}
              <Link href="/mac-face-swap-app" className="font-medium text-primary hover:underline">Face swap app for Mac</Link>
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
