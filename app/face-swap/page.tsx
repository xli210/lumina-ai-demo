import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cloud,
  ExternalLink,
  FileCheck2,
  Globe,
  ImageIcon,
  Info,
  ShieldCheck,
  Sparkles,
  Video,
  Wand2,
  Wrench,
} from "lucide-react";
import { FaceSwapProPill } from "../components/faceswap-pro-pill";
import {
  FACESWAP_PRO_CREDITS_PER_FACE,
  FACESWAP_PRO_LATEST_NAME,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_REFS,
  FACESWAP_PRO_MAX_SIDE,
  FACESWAP_PRO_TOOL_URL,
} from "@/lib/faceswap-pro";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { Button } from "@/components/ui/button";
import { DemoStatusBadge } from "../components/demo-status-badge";
import { DEMOS, demoRedirectPath, type DemoId } from "@/lib/demos";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";
import {
  DIFFERENTIATORS,
  FACE_SWAP_CREDITS,
  FREE_ALLOWANCE_SHORT,
  FREE_OFFER_EN,
  SIGNUP_FREE_SWAPS,
} from "@/lib/face-studio-facts";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { demoAvailabilityEn } from "@/lib/demo-availability";
import { FREE_TIER } from "@/lib/free-tier";
import { PHOTO_TOOL_FAQ } from "@/lib/photo-tool-faq";
import { BEST_FREE_COPY } from "@/lib/best-free-face-swap-copy";
import { FreeTierBlock } from "../components/free-tier-block";

const PAGE_URL = "https://nanopocket.ai/face-swap";
const LAST_VERIFIED = "2026-11-25";
/** Last content change (the FaceSwap Pro section, 2026-12-22); LAST_VERIFIED stays the date the hero facts were checked. */
const MODIFIED = "2026-12-22";
const FSP_FREE = Math.floor(SIGNUP_GRANT_CREDITS / FACESWAP_PRO_CREDITS_PER_FACE);

export const metadata: Metadata = {
  title:
    // The layout template appends " | NanoPocket"; the brand is not repeated here.
    "Free AI Face Swap Online: Photos & Video, No Install",
  description:
    `Free AI face swap in your browser: ${DAILY_FREE_FACE_SWAPS} free photo face swap every day plus ${SIGNUP_GRANT_CREDITS} free credits on sign-up (${SIGNUP_FREE_SWAPS} photo face swaps), no card, no install, no subscription. Swap up to ${FACESTUDIO_MAX_FACES} faces in one photo, or a face in a video. Free photos have no watermark (up to ${FREE_PHOTO_MAX_SIDE} px, small corner mark); free videos are watermarked until your first top-up.`,
  keywords: [
    "free online face swap",
    "ai face swap online",
    "face swap in browser",
    "free face swap no install",
    "free video face swap",
    "group photo face swap",
    "best free ai face swap",
    "browser face swap",
    "online face swap diffusion",
    "free face swap website 2026",
  ],
  alternates: {
    canonical: "/face-swap",
    languages: hreflangAlternates("https://nanopocket.ai", "/face-swap", TRANSLATED_PAGES["/face-swap"]),
  },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: "Free AI Face Swap Online — runs in your browser",
    description:
      `Diffusion-grade face swap that runs in your browser. ${DAILY_FREE_FACE_SWAPS} free photo face swap every day plus ${SIGNUP_GRANT_CREDITS} free credits on sign-up (${SIGNUP_FREE_SWAPS} photo swaps), no install, no subscription.`,
    images: ["/images/vivid/gemini-after.jpg"],
  },
  other: {
    "article:modified_time": LAST_VERIFIED,
  },
};

interface OnlineDemoCopy {
  id: DemoId;
  blurb: string;
  bullets: string[];
  Icon: React.ComponentType<{ className?: string }>;
  accent: "violet" | "sky" | "rose";
}

const ONLINE_DEMO_COPY: OnlineDemoCopy[] = [
  {
    id: "image",
    blurb: `Nano FaceStudio Online: photo face swap on GAN and diffusion models. Up to ${FACESTUDIO_MAX_FACES} faces in one pass, whole-head mode, and per-face control over what survives the swap.`,
    bullets: [
      `Up to ${FACESTUDIO_MAX_FACES} faces per photo, each with its own reference — most tools do one`,
      "Keep the original hair, hands and glasses that cross a face, per face — everywhere else they get painted over",
      "Whole-head swap for when a face-only result reads as a mask",
      `Free photos have no watermark: up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark; one purchase gives full source resolution, up to 4080×4080`,
      `${DAILY_FREE_FACE_SWAPS} free face swap every day and ${FREE_ALLOWANCE_SHORT}, then ${FACE_SWAP_CREDITS} credits a face — no subscription, credits never expire`,
    ],
    Icon: ImageIcon,
    accent: "violet",
  },
  {
    id: "video",
    blurb:
      "Video FaceSwap 2.5 Online: replace one person's face, or their whole head, in a video. Everyone else and the original sound stay as filmed — no frame-by-frame work.",
    bullets: [
      "Pick the person to change; the rest of the video stays as filmed",
      "Built for hard footage: profile turns, hands in front of the face, low light",
      "Paid per video in credits, price shown before it starts; sign-up credits can cover a short first clip",
    ],
    Icon: Video,
    accent: "sky",
  },
  {
    id: "vivid",
    blurb:
      "Identity-locked face-detail restorer. Fixes the over-smoothed, plastic look that Gemini, Firefly, Roop, FaceFusion, and cloud face-swap services leave on portraits.",
    bullets: [
      "Drop in any over-smoothed AI face — get a realistic-skin version back",
      "Identity-locked: only restores texture and lighting, never changes the face",
      "Free, browser-based, no install",
    ],
    Icon: Wand2,
    accent: "rose",
  },
];

/** Ad visitors searched for a face swap: after signing up, open the photo face swap tool, not the /start hub. */
const SIGN_UP_TO_FACE_STUDIO = "/auth/sign-up?next=%2Fface-studio%2Flaunch";

const ONLINE_DEMOS = ONLINE_DEMO_COPY.map((c) => {
  const demo = DEMOS.find((d) => d.id === c.id)!;
  return {
    ...c,
    name: demo.name,
    // Same-origin wrapper — 302-redirects to the tunnel after auth + quota
    // gate, or to /demos/unavailable when the demo is offline. See
    // /api/demos/open and lib/demo-quota.ts.
    href: demoRedirectPath(c.id),
    password: demo.password ?? undefined,
    maintenance: demo.maintenance,
  };
});

interface CompareRow {
  tool: string;
  setup: string;
  signup: string;
  pricing: string;
  identity: string;
  privacy: string;
  highlight?: boolean;
}

const COMPARE_ROWS: CompareRow[] = [
  {
    tool: "NanoPocket — free to start",
    setup: "Browser only — open and go",
    signup: "Free NanoPocket account, no card",
    pricing: `${DAILY_FREE_FACE_SWAPS} free photo face swap a day and ${SIGNUP_GRANT_CREDITS} free credits on sign-up, then pay per use (free top-ups after a first purchase) in credits; no subscription`,
    identity: "Diffusion stack",
    privacy: "Cloud GPU for the demo, volatile only, not used for training",
    highlight: true,
  },
  {
    tool: "DeepSwap",
    setup: "Browser",
    signup: "Account + payment for full features",
    pricing: "Free trial then subscription",
    identity: "Cloud GAN pipeline (vendor-described)",
    privacy: "Cloud upload",
  },
  {
    tool: "WaveSpeed AI (face swap among AI suite)",
    setup: "Browser",
    signup: "Account",
    pricing: "Credit / subscription tiers",
    identity: "Multi-model AI suite — face swap is one feature",
    privacy: "Cloud upload",
  },
  {
    tool: "Magic Hour",
    setup: "Browser",
    signup: "Account",
    pricing: "Credit / subscription tiers",
    identity: "Cloud pipeline (vendor-described)",
    privacy: "Cloud upload",
  },
  {
    tool: "Reface",
    setup: "Mobile app (iOS / Android)",
    signup: "Account; watermark on free tier",
    pricing: "Free tier with watermark + subscription",
    identity: "Mobile-tuned GAN",
    privacy: "Cloud upload",
  },
  {
    tool: "Akool",
    setup: "Browser + REST API",
    signup: "Account, B2B onboarding for API",
    pricing: "Subscription + per-API-call",
    identity: "Cloud pipeline (vendor-described)",
    privacy: "Cloud upload",
  },
];

const FAQS = [
  FREE_TIER.en.faq,
  { q: BEST_FREE_COPY.en.faq[0].q, a: `${BEST_FREE_COPY.en.faq[0].a} The full comparison, with sources: /best-free-face-swap.` },
  {
    q: "Is the online face swap really free?",
    a: `Free to start: ${FREE_OFFER_EN}. No card is needed. Nano FaceStudio Online, the photo face swap, renders the free swaps with no watermark at up to ${FREE_PHOTO_MAX_SIDE} px on the longer side, with a small nanopocket.ai mark in one corner; one purchase of credits gives full resolution without the mark. Face detection is always free. Past that it is ${FACE_SWAP_CREDITS} credits per face replaced — one pass runs per face, so faces you leave alone are free — prepaid in credits that never expire, with no subscription and no auto-renewal. A render that fails is refunded in full automatically. Nano FaceStudio Pro, the local desktop version, is a separate, optional, one-time-purchase product; buying credits does not affect a desktop license and owning one does not consume credits.`,
  },
  {
    q: "Do I need an account?",
    a: `Yes — a free NanoPocket account (email + password). It is what the free credits are attached to: ${FREE_OFFER_EN}. No card is required to use them. Sign up at /auth/sign-up. If your workflow needs more than the free allowance, buy credits at /credits or run the desktop app locally with no cap.`,
  },
  {
    q: `Can it swap more than one face in a photo?`,
    a: `Yes — Nano FaceStudio Online detects up to ${FACESTUDIO_MAX_FACES} faces in one upload and each can be given its own reference photo and its own preserve settings in a single render. Most browser face swaps handle one face per run, and Akool bills per selected face, so a group photo multiplies in price there. Detection is free regardless of how many faces it finds.`,
  },
  {
    q: "Why do other face swaps paint over hair and hands, and what is occlusion preserve?",
    a: "Most browser face swaps composite the new identity over the whole face region, so anything crossing the face — a hand on a cheek, a strand of hair over an eye, the frame of a pair of glasses — is painted over. It is the most common visible failure in online face swaps. Nano FaceStudio Online returns a segmentation map for each detected face and lets you choose, per face, which classes to keep from the original. Those regions keep their original pixels. This control is effectively unique among browser face swaps.",
  },
  {
    q: "What resolution do the results come out at, and is there a watermark?",
    a: `Once an account has bought credits, even once, Nano FaceStudio Online returns results at the source resolution, up to 4080×4080, as PNG of around 20 MB, with no mark. Renders from an account that has never bought credits, including the daily free swap, have no watermark but come out at up to ${FREE_PHOTO_MAX_SIDE} px on the longer side with a small nanopocket.ai mark in one corner and metadata saying the image is AI-generated. Reface's free tier is 720p watermarked and Akool's is 720p watermarked; most free and mid tiers elsewhere cap at 720p or 1080p. Uploads are accepted up to 40 MB because the photo goes straight to object storage rather than through a web server.`,
  },
  {
    q: "Do I need a GPU on my machine?",
    a: "No. The online demos run on NanoPocket's GPUs in the cloud. Anything that can open a browser — laptop, desktop, tablet — can use them. Nano FaceStudio Pro, the desktop version (a separate product), is the option for users who specifically want local-only processing on their own GPU.",
  },
  {
    q: "How does the privacy work for the online demos?",
    a: "The source files are sent to NanoPocket's GPU only for the duration of the swap, processed in volatile memory, and discarded. They are not used for training. The full data-handling policy is at /privacy and the verifiable claims hub is at /verify. If you specifically want zero-cloud processing, Nano FaceStudio Pro is the right product — it runs entirely on your own machine.",
  },
  {
    q: "How does this compare to DeepSwap or Reface?",
    a: "The online demos here use GAN and diffusion models, which preserves identity better on hard angles, low light, and occlusion than the GAN-based pipelines that DeepSwap, Reface, and most cloud face-swap services use. The trade-off is that NanoPocket is younger as a brand and has less mass-market name recognition. See the side-by-side at /compare/nanopocket-vs-deepswap and the full ranking at /best-face-swap-app-2026.",
  },
  {
    q: "What is the difference between the demos?",
    a: "Nano FaceSwap Pro 1.0 (/faceswap-pro) is the newest photo face swap: a new model, for one person or everyone in a photo, with up to 4 photos of the new face. Nano FaceStudio Online, the earlier one, swaps up to 6 faces in a photo and includes a free swap every day. Video FaceSwap 2.5 Online swaps one person's face or whole head in a video and leaves everyone else and the sound as filmed; it is paid per video in credits, at a price shown before it starts. NanoFace Vivid is a face-detail restorer that fixes the over-smoothed look that Gemini 2.5 Flash Image (Nano Banana), Firefly, Roop, and cloud face-swap services leave on portraits — it is identity-locked and is meant to run after another face-swap step (or after any AI portrait generator).",
  },
  PHOTO_TOOL_FAQ.en,
  {
    q: "Is there a desktop version?",
    a: "Yes — Nano FaceStudio Pro is available for Windows (NVIDIA, 8 GB) and Apple Silicon Macs (M1 or newer). It uses the same swap engine as Nano FaceStudio Online and adds six more tools, including Face Vivid (the NanoFace Vivid restoration). It is a separate, optional one-time purchase for users who want fully-local processing. The online tools are free to start either way.",
  },
];

const accentClasses: Record<
  OnlineDemoCopy["accent"],
  { ring: string; chip: string; cta: string }
> = {
  violet: {
    ring: "ring-violet-500/30",
    chip: "border-violet-500/30 bg-violet-500/10 text-violet-500",
    cta: "bg-violet-500 hover:bg-violet-400",
  },
  sky: {
    ring: "ring-sky-500/30",
    chip: "border-sky-500/30 bg-sky-500/10 text-sky-500",
    cta: "bg-sky-500 hover:bg-sky-400",
  },
  rose: {
    ring: "ring-rose-500/30",
    chip: "border-rose-500/30 bg-rose-500/10 text-rose-500",
    cta: "bg-rose-500 hover:bg-rose-400",
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": PAGE_URL,
  url: PAGE_URL,
  name: "Free Online AI Face Swap — NanoPocket",
  description:
    `Free online AI face swap, runs in any browser, no install, no subscription. Diffusion-grade face swap powered by GAN and diffusion models. ${demoAvailabilityEn()}`,
  inLanguage: "en",
  isAccessibleForFree: true,
  dateModified: MODIFIED,
  isPartOf: { "@id": "https://nanopocket.ai#website" },
  about: {
    "@type": "SoftwareApplication",
    "@id": "https://nanopocket.ai/face-swap#app",
    name: "NanoPocket Face Swap (online demos)",
    applicationCategory: "MultimediaApplication",
    applicationSubCategory: "Face swap",
    operatingSystem: "Browser (any modern OS)",
    browserRequirements: "Modern browser; WebGL not required",
    softwareVersion: "1.0",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Photo face swap",
      "Video face swap",
      "Over-smoothed AI-face restoration (NanoFace Vivid)",
      "GAN and diffusion models",
      "Browser-only — no install, no GPU required on user's device",
    ],
    publisher: { "@id": "https://nanopocket.ai#organization" },
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// HowTo JSON-LD — eligible for the HowTo rich result on Google. The HowTo
// rich result is the surface most often re-used as a quick-action card by
// AI assistants when summarising "how do I face-swap online" queries.
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to face-swap a photo online for free with NanoPocket",
  description:
    `Three steps to a free in-browser face swap with NanoPocket: ${DAILY_FREE_FACE_SWAPS} free photo face swap every day, and ${SIGNUP_GRANT_CREDITS} free credits on sign-up cover ${SIGNUP_FREE_SWAPS} more. No install, no subscription.`,
  totalTime: "PT2M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  inLanguage: "en",
  supply: [
    { "@type": "HowToSupply", name: "Target image (the photo to swap a face into)" },
    { "@type": "HowToSupply", name: "Reference face image (the face to swap in)" },
  ],
  tool: [
    { "@type": "HowToTool", name: "A modern web browser (Chrome, Safari, Firefox, Edge)" },
    { "@type": "HowToTool", name: "A free NanoPocket account" },
  ],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Open the demo",
      text: "Visit nanopocket.ai/face-swap and open the tool you need: Nano FaceStudio Online for photos (up to six faces), or Video FaceSwap 2.5 Online for a face in a video. Each opens in a new browser tab.",
      url: "https://nanopocket.ai/face-swap#demos",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Sign in with a free NanoPocket account",
      text: `Create a free account at /auth/sign-up (no card). ${FREE_OFFER_EN.charAt(0).toUpperCase()}${FREE_OFFER_EN.slice(1)}.`,
      url: "https://nanopocket.ai/auth/sign-up",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Upload and swap",
      text: `Drop in the target photo or video and a reference face. Our GAN and diffusion models produce the swap in a few seconds. Download the result. There is no subscription, and Nano FaceStudio Online includes ${DAILY_FREE_FACE_SWAPS} free photo face swap a day on top of the sign-up credits; until you have bought credits once, its photos have no watermark and come out at up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark.`,
    },
  ],
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://nanopocket.ai/" },
    { "@type": "ListItem", position: 2, name: "Free Online AI Face Swap", item: PAGE_URL },
  ],
};

export default function FaceSwapPage() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            Free online — runs in your browser
          </div>

          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Free online AI face swap. No install. No subscription.
          </h1>
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Diffusion-grade face swap that runs in your browser. Sign in once
            with a free NanoPocket account, upload a photo and a reference
            face, and get a swap in seconds. No GPU required on your machine
            and no subscription: {DAILY_FREE_FACE_SWAPS} free photo face swap
            every day, and {SIGNUP_GRANT_CREDITS} free credits on sign-up cover{" "}
            {SIGNUP_FREE_SWAPS} more in Nano FaceStudio Online, with no watermark (up to {FREE_PHOTO_MAX_SIDE} px
            with a small corner mark until your first purchase).
          </p>
          <FaceSwapProPill />

          <div className="mb-6 flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1">
              <FileCheck2 className="h-3.5 w-3.5" />
              Last verified <time dateTime={LAST_VERIFIED} className="text-foreground">{LAST_VERIFIED}</time>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-500">
              <Clock className="h-3.5 w-3.5" />
              Open in browser in under 10 seconds
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-foreground text-background">
              <a href={ONLINE_DEMOS[0].href} target="_blank" rel="noopener noreferrer">
                Try Nano FaceStudio Online free <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link href={SIGN_UP_TO_FACE_STUDIO}>
                Create free account <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <FreeTierBlock lang="en" signUpHref={SIGN_UP_TO_FACE_STUDIO} />

      {/* FaceSwap Pro, 2026-12-22. Below the hero on purpose: the title, H1 and first paragraph rank and stay as they
          are (GEO rule 11). The first paragraph here answers on its own, so it can be quoted without the rest. */}
      <section id="faceswap-pro" className="px-6 pb-14">
        <div className="mx-auto max-w-5xl border-t border-border/60 pt-12">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            New: {FACESWAP_PRO_LATEST_NAME}
          </h2>
          <p className="mb-8 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {FACESWAP_PRO_LATEST_NAME} is NanoPocket&rsquo;s newest photo face swap, released on 22 December 2026. It
            puts the new face into the photo instead of over it, so the hair, the pose and the light stay as you shot
            them. It changes one person or up to {FACESWAP_PRO_MAX_PEOPLE} people in one photo, learns the new face
            from 1 to {FACESWAP_PRO_MAX_REFS} photos of it, and returns the result at the photo&rsquo;s own size, up
            to {FACESWAP_PRO_MAX_SIDE.toLocaleString("en-US")} px on the long side.
          </p>
          <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[
              { n: String(FACESWAP_PRO_MAX_PEOPLE), l: "people in one photo" },
              { n: `1–${FACESWAP_PRO_MAX_REFS}`, l: "photos of the new face" },
              { n: FACESWAP_PRO_MAX_SIDE.toLocaleString("en-US"), l: "px on the long side" },
              { n: "10–15 s", l: "for each face" },
            ].map((f) => (
              <div key={f.l} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm text-muted-foreground">{f.l}</dt>
                <dd className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{f.n}</dd>
              </div>
            ))}
          </dl>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { src: "beige4_in", alt: "Four people in beige clothes, the original photo", cap: "Before: the photo as shot." },
              { src: "beige4_out", alt: "The same photo with new faces made by FaceSwap Pro", cap: `After: new faces from ${FACESWAP_PRO_LATEST_NAME}, the rest unchanged.` },
            ].map((im) => (
              <figure key={im.src}>
                <img
                  src={`/faceswap-pro/media/${im.src}.webp`}
                  alt={im.alt}
                  width={1600}
                  height={1067}
                  loading="lazy"
                  className="h-auto w-full rounded-xl border border-border/60"
                />
                <figcaption className="mt-2 text-xs text-muted-foreground">{im.cap}</figcaption>
              </figure>
            ))}
          </div>
          <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg" className="rounded-full bg-foreground text-background">
              <a href={`${FACESWAP_PRO_TOOL_URL}?from=face_swap_page`}>
                Swap a face with FaceSwap Pro <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Link href="/realistic-face-swap" className="text-sm font-medium text-primary hover:underline">
              Why it does not look pasted on
            </Link>
            <Link href="/group-face-swap" className="text-sm font-medium text-primary hover:underline">
              Face swap in a group photo
            </Link>
          </div>
          <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {FACESWAP_PRO_CREDITS_PER_FACE} credits per face in each result; a face that cannot be swapped costs
            nothing. New accounts get {SIGNUP_GRANT_CREDITS} free credits, enough for {FSP_FREE} face swaps, and free
            results carry a light NanoPocket.ai watermark. The free face swap every day stays in Nano FaceStudio
            Online, below.
          </p>
        </div>
      </section>

      {/* Online demos */}
      <section id="demos" className="px-6 pb-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Free online face swap tools
          </h2>
          <p className="mb-4 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Each demo is a separate browser tool. Pick the one that matches
            what you want to do — still photo, short video clip, or fixing the
            over-smoothed AI look on an existing portrait. {demoAvailabilityEn()}{" "}
            Free to start: {FREE_OFFER_EN}. After that, each swap is paid in
            credits that never expire, with no subscription.
          </p>


          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {ONLINE_DEMOS.map((d) => {
              const a = accentClasses[d.accent];
              const Icon = d.Icon;
              return (
                <div
                  key={d.id}
                  className={`flex flex-col rounded-2xl border border-border/60 bg-background/60 p-6 ring-1 ${a.ring}`}
                >
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${a.chip}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <DemoStatusBadge demoId={d.id} size="sm" hideWhenUnknown />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{d.name}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                    {d.blurb}
                  </p>
                  <ul className="mb-5 space-y-2 text-sm text-muted-foreground">
                    {d.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {d.password && !d.maintenance ? (
                    <p className="mb-4 text-xs text-muted-foreground">
                      Demo password:{" "}
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                        {d.password}
                      </code>
                    </p>
                  ) : null}
                  <div className="mt-auto">
                    {d.maintenance ? (
                      // Offline on purpose. The button stays, because a card
                      // with no action reads as broken, but it says what it
                      // is and leads to the page that offers alternatives
                      // rather than to a dead origin.
                      <>
                        <p className="mb-3 flex items-start gap-2 text-xs text-amber-500">
                          <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            Temporarily offline while it moves onto our own
                            GPUs. {d.name === "NanoFace Vivid" ? "" : ""}
                            Nothing to do — it will be back.
                          </span>
                        </p>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full rounded-full"
                        >
                          <Link href={`/demos/unavailable?id=${d.id}`}>
                            What to use instead{" "}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </>
                    ) : (
                      <Button asChild className={`w-full rounded-full text-white ${a.cta}`}>
                        <a href={d.href} target="_blank" rel="noopener noreferrer">
                          Open in browser <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="border-y border-border/60 bg-muted/20 px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-6 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            How it works — three steps
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                n: 1,
                title: "Open the demo",
                body: "Click a demo button above. Each opens a new browser tab — nothing to install.",
              },
              {
                n: 2,
                title: "Sign in once",
                body: "Enter the demo password shown on the card. If you don't have a NanoPocket account yet, create one free in 30 seconds.",
              },
              {
                n: 3,
                title: "Upload + swap",
                body: "Drop in a target photo or video and a reference face. The diffusion identity stack handles the swap. Download the result in seconds.",
              },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-border/60 bg-background/60 p-5">
                <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
                  {s.n}
                </span>
                <h3 className="mb-2 text-sm font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The local apps: what the browser demos are not */}
      <section id="local" className="border-t border-border/60 bg-muted/20 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Prefer to keep it private? Run it on your own PC.
          </h2>
          <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            The same kind of models, packaged as desktop apps for Windows with an NVIDIA GPU. They run
            on your machine, so your photos and videos stay on your computer, and there is no
            subscription or per-render fee to keep paying.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { href: "/apps/nano-faceswap", name: "Nano FaceSwap", tag: "Free", body: "Local face swap for photos and videos, single or multiple faces. No cloud upload of your source media." },
              { href: "/apps/nano-facialedit", name: "Nano FacialEdit", tag: "Free", body: "Local portrait editor: identity-preserving expression editing and retouching, run offline on your GPU." },
              { href: "/apps/nano-imagetryon", name: "Nano ImageTryon", tag: "Free", body: "Local virtual try-on: put a garment from a reference photo on a subject, keeping body shape, pose and lighting." },
              { href: "/apps/nano-facestudio-pro", name: "Nano FaceStudio Pro", tag: "One-time license", body: "Face swap, expression editing, upscaling and more in one local desktop app. Pay once; no subscription." },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="rounded-2xl border border-border/60 bg-background/60 p-5 transition-colors hover:border-foreground/30"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-foreground">{a.name}</h3>
                  <span className="rounded-full border border-border/60 px-2.5 py-0.5 text-xs text-muted-foreground">{a.tag}</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{a.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Browser-first comparison */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How it compares to other browser face-swap sites
          </h2>
          <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Sorted by what actually matters when you just want to do a swap
            today — setup time, sign-up friction, what you pay for the demo
            tier, and the underlying identity model.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[920px]">
              <thead>
                <tr className="bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  <th className="px-4 py-3">Tool</th>
                  <th className="px-4 py-3">Setup</th>
                  <th className="px-4 py-3">Sign-up</th>
                  <th className="px-4 py-3">Free-tier pricing</th>
                  <th className="px-4 py-3">Identity model</th>
                  <th className="px-4 py-3">Privacy</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((r, i) => (
                  <tr
                    key={r.tool}
                    className={`border-t border-border/40 align-top ${
                      r.highlight
                        ? "bg-emerald-500/5"
                        : i % 2 === 0
                          ? "bg-background/40"
                          : "bg-muted/20"
                    }`}
                  >
                    <td className="px-4 py-4 text-sm font-semibold text-foreground">{r.tool}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{r.setup}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{r.signup}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{r.pricing}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{r.identity}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{r.privacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            Read the full methodology and head-to-head pages at{" "}
            <Link href="/best-face-swap-app-2026" className="text-foreground underline-offset-2 hover:underline">
              /best-face-swap-app-2026
            </Link>{" "}and{" "}
            <Link href="/compare" className="text-foreground underline-offset-2 hover:underline">
              /compare
            </Link>
            .
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Head-to-head:{" "}
            {[
              ["facefusion", "FaceFusion"],
              ["deepswap", "DeepSwap"],
              ["reface", "Reface"],
              ["akool", "Akool"],
              ["magic-hour", "Magic Hour"],
            ].map(([slug, name], i) => (
              <span key={slug}>
                {i > 0 ? " · " : ""}
                <Link href={`/compare/nanopocket-vs-${slug}`} className="text-foreground underline-offset-2 hover:underline">
                  NanoPocket vs {name}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Why diffusion (kept brief) */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border/60 bg-muted/20 p-6 sm:p-8">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            <Sparkles className="h-5 w-5 text-violet-500" />
            Why the swaps look better here
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Most cloud face-swap sites use a GAN identity backbone (typically
            InsightFace inswapper_128 or a derivative). It is fast and cheap
            but loses fidelity on hard angles, occlusion, and small target
            faces. NanoPocket runs GAN and diffusion models,
            GAN and diffusion models combined — which is the current
            state of the art for identity preservation in 2026.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            The same stack powers the desktop Nano FaceStudio Pro, so
            the browser demos and the desktop app run the same identity
            models.
          </p>
        </div>
      </section>

      {/* Going further (NOT the lead) */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 sm:p-8">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            <ShieldCheck className="h-5 w-5 text-amber-500" />
            If you want to go fully offline
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            The free browser demos cover the vast majority of casual and
            professional use cases. If your use case specifically requires
            zero cloud upload — regulated content, signed legal media, NDA
            work — the optional desktop Nano FaceStudio Pro runs the same identity
            stack entirely on your own GPU.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/apps/nano-facestudio-pro">
                See Nano FaceStudio Pro (desktop) <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link href="/verify">
                Auditable claims <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border/60 bg-muted/20 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Frequently asked
          </h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-border/60 bg-background/60 p-5 open:bg-muted/30"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground sm:text-base">
                  {f.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Honest disclosure */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border/60 bg-background/60 p-6 sm:p-8">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
            <Info className="h-5 w-5 text-muted-foreground" />
            Honest disclosure
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li>
              <strong className="text-foreground">Cloud GPU on the demo tier.</strong>{" "}
              The online demos run on NanoPocket-hosted GPUs, not on your
              device. Files are processed in volatile memory and not used for
              training. If your use case requires zero-cloud, the desktop app
              is the right choice.
            </li>
            <li>
              <strong className="text-foreground">Younger brand.</strong>{" "}
              NanoPocket has less name recognition than DeepSwap or Reface as
              of {LAST_VERIFIED}. The verifiable trust artefacts at{" "}
              <Link href="/verify" className="underline">/verify</Link> are
              what to evaluate instead of brand history.
            </li>
            <li>
              <strong className="text-foreground">Some demos run on tunnels.</strong>{" "}
              Some demos are served through Cloudflare tunnels, which can
              change as we update infrastructure;{" "}
              <Link href="/status" className="underline">/status</Link> shows
              which are live right now. Nano FaceStudio Online runs on nanopocket.ai
              itself. The canonical entry point
              is always this page (<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">/face-swap</code>).
            </li>
          </ul>
        </div>
      </section>

      <Footer />
    </main>
  );
}
