import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { facestudioProPrice } from "@/lib/facestudio-pro-price";
import { PRODUCTS } from "@/lib/products";
import {
  BLACK_FRIDAY_ENDS_LABEL,
  FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS,
  facestudioVProLaunchPriceOn,
  formatUsdCents,
  promoUntilLabel,
} from "@/lib/black-friday";

/**
 * /offline-face-swap: the answer page for "offline / local face swap software for PC (or Mac)".
 * A 4-engine probe on 2026-12-06 (geo-citation-assets) found: Google AI Mode names us for these
 * questions, ChatGPT names only V Pro and only when the question says "video, one-time, NVIDIA",
 * and nobody explains how our three local apps differ. FaceStudio Pro was named once ("photos only").
 * This page states, from the apps' own pages, what each local app does, what "offline" means for
 * each (activation, licence checks, days without a connection), and what FaceStudio Pro adds over
 * the free Nano FaceSwap (owner's request, 2026-12-06).
 *
 * Sources of each fact: app/apps/nano-faceswap/page.tsx, app/apps/nano-facestudio-pro/page.tsx,
 * app/apps/nano-facestudio-v-pro/page.tsx. Prices are read at render time, so the Black Friday prices
 * leave on their own after Dec 24. English only for now.
 */

export const revalidate = 600;

const PATH = "/offline-face-swap";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-06";
const TITLE = "Offline Face Swap Software for PC and Mac (2026)";
const H1 = "Offline face swap software for PC and Mac: three local apps, and what each does";
const DESCRIPTION =
  "Face swap that runs on your own computer, with nothing uploaded: the free Nano FaceSwap (photos and video, Windows + NVIDIA), Nano FaceStudio Pro (photos, Windows and Mac, diffusion quality and editing tools) and Nano FaceStudio V Pro (video). What offline means for each.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "offline face swap",
    "offline face swap software for PC",
    "local face swap",
    "face swap without uploading",
    "face swap app for Mac offline",
    "free offline face swap",
    "FaceFusion alternative",
    "private face swap",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/images/nano-facestudio/face-swap-detection.png", alt: "Nano FaceStudio Pro finding every face in a group photo on the user's own computer" }],
  },
  other: { "article:modified_time": MODIFIED },
};

function prices() {
  const fs = facestudioProPrice();
  const v = PRODUCTS.find((p) => p.id === "nano-facestudio-v-pro");
  const vLaunch = facestudioVProLaunchPriceOn();
  const vCurrent = formatUsdCents(v?.priceInCents ?? FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS);
  const vRegular = formatUsdCents(v?.originalPriceInCents ?? v?.priceInCents ?? FACESTUDIO_V_PRO_REGULAR_PRICE_CENTS);
  return {
    pro: fs.sale ? `$${fs.price} one time until ${BLACK_FRIDAY_ENDS_LABEL} ($${fs.regular} after)` : `$${fs.regular} one time`,
    vpro: vLaunch ? `${vCurrent} one time until ${promoUntilLabel(v?.promoValidUntil)} (then ${v?.promoThenText ?? vRegular})` : `${vCurrent} one time`,
  };
}

const ANSWER =
  "NanoPocket makes three face swap apps that run entirely on your own computer, so your photos and videos are never uploaded. Nano FaceSwap is free: photos and video on Windows with an NVIDIA graphics card, no watermark and no usage limit. Nano FaceStudio Pro is a one-time purchase for photos on Windows (NVIDIA) or an Apple Silicon Mac: it adds diffusion models for more natural skin and hard angles, and the tools to finish the picture (keep hair, glasses and jewellery, brush back any detail, change the expression, restore plastic-looking skin, upscale, batch-swap a whole folder). Nano FaceStudio V Pro is a one-time purchase for swapping a face in video at 1080p or 4K on an NVIDIA RTX card. All three need the internet once, to activate the licence (and, for the paid apps, to download the models); after that, the swap itself never needs a connection. The paid apps check the licence online every 7 days.";

interface Row {
  label: string;
  free: string;
  pro: string;
  vpro: string;
}

const rows = (p: ReturnType<typeof prices>): Row[] => [
  { label: "Price", free: "Free (free licence key with a NanoPocket account)", pro: p.pro, vpro: p.vpro },
  { label: "Photos / video", free: "Photos and video", pro: "Photos (single, group and batch)", vpro: "Video (and photos)" },
  { label: "Face swap models", free: "GAN face swap model", pro: "GAN and diffusion models", vpro: "Fast or Best quality modes" },
  { label: "Editing tools", free: "Face swap only", pro: "Region protection, Mask Edit brush, Expression Edit, Face Vivid, 2×/3×/4× upscale, light adjust, crop", vpro: "Adjust the look, fix a spot, retouch, optional lip sync" },
  { label: "Output", free: "Keeps the input resolution, up to 4K; no watermark", pro: "The photo's own resolution, up to 4× upscale", vpro: "MP4 at 1080p or 4K, sound kept" },
  { label: "Computer", free: "Windows 10/11, NVIDIA GPU (GTX 1660 / RTX 30, 40, 50 class)", pro: "Windows 10/11 with NVIDIA, 8 GB video memory; or Apple Silicon Mac (M1 or newer), macOS 14+, 16 GB memory", vpro: "Windows 11 x64, NVIDIA RTX 20 to 50 series, 8 GB video memory (16 GB recommended)" },
  { label: "Internet", free: "To activate the free licence key", pro: "Setup download (about 25 GB); licence checked every 7 days; works up to 14 days offline", vpro: "Setup download (about 14.6 GB); licence checked every 7 days; works 7 days offline" },
];

const PRO_ADDS: { term: string; text: string }[] = [
  {
    term: "Diffusion models, not only a GAN",
    text: "Nano FaceSwap uses a GAN face swap model, the same kind of model as Roop and FaceFusion: fast, and good enough for video, but up close the skin tends to look smooth. Nano FaceStudio Pro adds diffusion models that draw the new face at the photo's own resolution, so pores, stubble and fine skin detail come through.",
  },
  {
    term: "Hard angles",
    text: "A GAN swap loses the likeness on faces turned far to the side (about 75° and beyond). That is the case Nano FaceSwap's own page sends to Nano FaceStudio Pro.",
  },
  {
    term: "Keeps what is in front of the face",
    text: "Per-region switches for hair, clothing and accessories tell the swap which pixels to leave alone, so a ring, an earring, glasses or a fringe of hair stay exactly as they were (the two pictures below).",
  },
  {
    term: "Brush back any detail (Mask Edit)",
    text: "If the swap redrew something you wanted to keep, a tooth, a freckle, the edge of a hat, paint over it and that part comes back from the original photo, while the rest of the swap stays.",
  },
  {
    term: "Change the expression",
    text: "Sliders for head turn, eyes and mouth, or copy a smile or closed eyes from another photo, without changing who the person is.",
  },
  {
    term: "Fix plastic-looking skin (Face Vivid)",
    text: "A restoration pass that brings skin texture back to over-smoothed faces, from a swap or from AI image generators, keeping the same person.",
  },
  {
    term: "Finish the picture in the same app",
    text: "Upscale the whole image 2×, 3× or 4×, auto light adjust, and crop to print or social sizes, so nothing goes out to another editor.",
  },
  {
    term: "Batch face swap",
    text: "Add a whole set of photos, pick one reference face, and it swaps them one after another (new in version 1.2).",
  },
  {
    term: "Runs on a Mac",
    text: "A native Apple Silicon app (M1 or newer). Nano FaceSwap is Windows only. One licence covers Windows and Mac.",
  },
];

const FREE_WINS = [
  "Video: Nano FaceStudio Pro is for photos. For video, use the free Nano FaceSwap, or Nano FaceStudio V Pro for 1080p/4K with Fast and Best quality.",
  "Price: Nano FaceSwap costs nothing, with no watermark and no daily or clip-length limit.",
  "Smaller cards: Nano FaceSwap runs from GTX 1660-class cards; Nano FaceStudio Pro needs 8 GB of video memory on Windows.",
  "Speed: a GAN swap is quicker than a diffusion swap, which matters when you have many quick photos and the skin detail does not.",
];

const PICK = [
  { who: "You want it free, for photos or video, on a Windows PC with an NVIDIA card", app: "Nano FaceSwap", href: "/apps/nano-faceswap" },
  { who: "You care how the face looks up close (skin, side angles, glasses and hair kept), want to edit the result, or use a Mac", app: "Nano FaceStudio Pro", href: "/apps/nano-facestudio-pro" },
  { who: "You swap faces in video and want 1080p or 4K, Best quality and lip sync, with a one-time payment", app: "Nano FaceStudio V Pro", href: "/apps/nano-facestudio-v-pro" },
  { who: "You need a tool that never connects to the internet at all, not even for a licence", app: "FaceFusion (open source, not ours)", href: "https://github.com/facefusion/facefusion" },
];

const FAQ = (p: ReturnType<typeof prices>) => [
  {
    q: "Is there a face swap app that works completely offline?",
    a: "Yes, after setup. Nano FaceSwap, Nano FaceStudio Pro and Nano FaceStudio V Pro run every model on your own computer and never upload your photos or videos. Each needs the internet once to activate its licence; the paid apps also download their models then. Nano FaceStudio Pro then checks the licence every 7 days and keeps working for up to 14 days without a connection; Nano FaceStudio V Pro keeps working for 7 days. Your images are never part of that traffic.",
  },
  {
    q: "What is the best free offline face swap for Windows?",
    a: "Nano FaceSwap is free, runs on an NVIDIA GPU on Windows 10 or 11, swaps faces in photos and videos, keeps the input resolution up to 4K, and has no watermark or usage limit. It is a normal Windows installer, so there is no Python setup. FaceFusion is the free open-source alternative if you are comfortable installing it with Python.",
  },
  {
    q: "What does Nano FaceStudio Pro do better than the free Nano FaceSwap?",
    a: "It adds diffusion models on top of a GAN swap, so the face keeps more skin detail and holds up at steep angles; it keeps hair, glasses and jewellery in front of the face; it lets you brush back any detail from the original, change the expression, restore plastic-looking skin, upscale up to 4×, adjust light, crop and batch-swap a folder; and it runs on Apple Silicon Macs as well as Windows. It does not do video; for video use Nano FaceSwap or Nano FaceStudio V Pro.",
  },
  {
    q: "Is there an offline face swap app for Mac?",
    a: "Nano FaceStudio Pro has a native Apple Silicon build: M1 or newer (M4 or newer recommended), macOS 14 Sonoma or newer, 16 GB of memory minimum. A face swap takes about 10 seconds per photo on an M5 with 24 GB, and 20 to 23 seconds on an M4 with 16 GB. It is for photos; Intel Macs are not supported, and our video apps are Windows only.",
  },
  {
    q: "How much do the offline face swap apps cost?",
    a: `Nano FaceSwap is free. Nano FaceStudio Pro is ${p.pro}, for one licence that covers Windows and Mac. Nano FaceStudio V Pro is ${p.vpro}, for one Windows PC. No subscription and no per-image fee.`,
  },
  {
    q: "How is this different from FaceFusion or Roop?",
    a: "FaceFusion and Roop are free open-source projects that you install with Python and run through a browser interface, and they never need a licence check. Nano FaceSwap uses the same kind of GAN swap but comes as one Windows installer with a desktop app. Nano FaceStudio Pro goes further with diffusion models and editing tools, and Nano FaceStudio V Pro with Best-quality 4K video.",
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";

export default function Page() {
  const p = prices();
  const faq = FAQ(p);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      dateModified: MODIFIED,
      about: [
        { "@type": "SoftwareApplication", name: "Nano FaceSwap", url: "https://nanopocket.ai/apps/nano-faceswap", applicationCategory: "MultimediaApplication", operatingSystem: "Windows (NVIDIA GPU)", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
        { "@type": "SoftwareApplication", name: "Nano FaceStudio Pro", url: "https://nanopocket.ai/apps/nano-facestudio-pro", applicationCategory: "MultimediaApplication", operatingSystem: "Windows (NVIDIA GPU), macOS (Apple Silicon)" },
      ],
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="px-6 pb-8 pt-28">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/download" className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Download the apps
            </Link>
            <Link href="/apps/nano-facestudio-pro" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              See Nano FaceStudio Pro
            </Link>
          </div>

          <h2 className={h2}>The three apps side by side</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium" />
                  <th className="px-4 py-3 font-medium"><Link href="/apps/nano-faceswap" className="text-primary hover:underline">Nano FaceSwap</Link></th>
                  <th className="px-4 py-3 font-medium"><Link href="/apps/nano-facestudio-pro" className="text-primary hover:underline">Nano FaceStudio Pro</Link></th>
                  <th className="px-4 py-3 font-medium"><Link href="/apps/nano-facestudio-v-pro" className="text-primary hover:underline">Nano FaceStudio V Pro</Link></th>
                </tr>
              </thead>
              <tbody>
                {rows(p).map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className="px-4 py-3 text-muted-foreground">{r.free}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.pro}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.vpro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>What Nano FaceStudio Pro does that the free Nano FaceSwap does not</h2>
          <ul className="space-y-2">
            {PRO_ADDS.map((w) => (
              <li key={w.term} className={`${listItem} list-disc`}>
                <strong className="text-foreground">{w.term}</strong>: {w.text}
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/nano-facestudio/face-swap-protect-before.png" alt="A face swap without region protection: the ring on the hand is redrawn" loading="lazy" className="h-auto w-full" />
              <figcaption className="px-4 py-3 text-xs text-muted-foreground">Default swap: the ring is redrawn.</figcaption>
            </figure>
            <figure className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/nano-facestudio/face-swap-protect-after.png" alt="The same swap in Nano FaceStudio Pro with clothing and accessories protected: the ring is kept" loading="lazy" className="h-auto w-full" />
              <figcaption className="px-4 py-3 text-xs text-muted-foreground">Nano FaceStudio Pro with accessories protected: the ring stays pixel for pixel.</figcaption>
            </figure>
          </div>
          <figure className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/nano-facestudio/face-vivid.png" alt="Face Vivid in Nano FaceStudio Pro: an over-smoothed AI face on the left, the same face with skin texture restored on the right" loading="lazy" className="h-auto w-full" />
            <figcaption className="px-4 py-3 text-xs text-muted-foreground">Face Vivid: over-smoothed AI skin on the left, restored on the right, same person.</figcaption>
          </figure>

          <h2 className={h2}>Where the free Nano FaceSwap is the better choice</h2>
          <ul className="space-y-2">
            {FREE_WINS.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>

          <h2 className={h2}>What &ldquo;offline&rdquo; means for each app</h2>
          <ul className="space-y-2">
            <li className={`${listItem} list-disc`}>
              <strong className="text-foreground">Your files</strong>: in all three, photos and videos stay on your disk. Nothing is uploaded, and there is no server-side copy.
            </li>
            <li className={`${listItem} list-disc`}>
              <strong className="text-foreground">First start</strong>: each app needs the internet once, to activate its licence; the paid apps also download their models then (about 25 GB for Nano FaceStudio Pro, about 14.6 GB for Nano FaceStudio V Pro, plus 2.8 GB for lip sync if you want it).
            </li>
            <li className={`${listItem} list-disc`}>
              <strong className="text-foreground">After that</strong>: Nano FaceSwap needs the internet only to activate its free key. Nano FaceStudio Pro checks its licence online every 7 days and keeps working for up to 14 days without a connection; Nano FaceStudio V Pro checks every 7 days and keeps working for 7 days offline, then asks you to activate again.
            </li>
            <li className={`${listItem} list-disc`}>
              <strong className="text-foreground">If you can never connect</strong>: for a machine that must stay off the internet for good, an open-source tool with no licence at all, such as FaceFusion, fits better than any of ours.
            </li>
          </ul>

          <h2 className={h2}>Which one to pick</h2>
          <ul className="space-y-2">
            {PICK.map((x) => (
              <li key={x.app} className={`${listItem} list-disc`}>
                {x.who}:{" "}
                {x.href.startsWith("http") ? (
                  <a href={x.href} rel="noopener nofollow" className="font-medium text-primary hover:underline">{x.app}</a>
                ) : (
                  <Link href={x.href} className="font-medium text-primary hover:underline">{x.app}</Link>
                )}
              </li>
            ))}
          </ul>

          <h2 className={h2}>Compared with FaceFusion and Roop</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            FaceFusion and Roop are free and open source, and they never check a licence. You install them with Python and the
            right CUDA libraries, and run them through a browser interface. Our apps are normal installers with a desktop
            interface: Nano FaceSwap gives you the same kind of GAN swap without the Python setup, Nano FaceStudio Pro adds
            diffusion models and the editing tools above, and Nano FaceStudio V Pro adds Best-quality 4K video. In exchange,
            they need a NanoPocket account for the licence key and, for the paid apps, a licence check every 7 days.
          </p>

          <h2 className={h2}>On a Mac</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Nano FaceStudio Pro is the one NanoPocket app that runs on a Mac: a native Apple Silicon build on Metal, signed and
            notarized by Apple, for M1 or newer (M4 or newer recommended) on macOS 14 Sonoma or newer, with 16 GB of memory
            minimum (24 GB or more recommended). A face swap takes about 10 seconds per photo on an M5 with 24 GB and 20 to 23
            seconds on an M4 with 16 GB. It is for photos; for video on a Mac,{" "}
            <Link href="/video-face-swap" className="text-primary hover:underline">the online video face swap</Link> runs in the browser.
          </p>
        </div>
      </article>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className={h2}>Questions</h2>
          <div className="space-y-5">
            {faq.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/best-free-face-swap" className="font-medium text-primary hover:underline">Free face swap</Link>
              {" · "}
              <Link href="/video-face-swap" className="font-medium text-primary hover:underline">Video face swap</Link>
              {" · "}
              <Link href="/download" className="font-medium text-primary hover:underline">All downloads</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
