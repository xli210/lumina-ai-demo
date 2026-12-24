import type { Metadata } from "next";
import { googleNoindex } from "@/lib/google-noindex";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  FileCheck2,
  Flag,
  XCircle,
} from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { demoAvailabilityEn } from "@/lib/demo-availability";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FREE_ALLOWANCE_SHORT } from "@/lib/face-studio-facts";
import { Button } from "@/components/ui/button";

const PAGE_URL = "https://nanopocket.ai/best-face-swap-app-2026";
/** First published with the April–May tests. */
const PUBLISHED = "2026-05-29";
/** Each tool's facts (pricing, platforms, models) re-read on its own site or store listing. The ranking and the
 *  April–May test results are unchanged. */
const LAST_VERIFIED = "2026-11-29";
const TEST_PERIOD = "April–May 2026";
/** When the page was last edited, as distinct from when the tools were tested. 12/22: NanoPocket's own tools were
 *  taken out of the list and described in a section of their own, so the list no longer puts us first. */
const LAST_EDITED = "2026-12-22";

export const metadata: Metadata = {
  ...googleNoindex("/best-face-swap-app-2026"),
  // absolute: the "| NanoPocket" suffix would push the title past what Google shows.
  title: { absolute: "8 Best Face Swap Apps in 2026, Tested (Updated November)" },
  description:
    "8 face swap apps tested in 2026, prices re-checked in November: FaceFusion, Akool, DeepSwap, Magic Hour, Reface and more. Which are free, do video, run offline.",
  keywords: [
    "best face swap app",
    "best face swap app 2026",
    "best ai face swap",
    "best face swap website",
    "private face swap",
    "offline face swap",
    "face swap comparison",
    "face swap app review",
  ],
  alternates: { canonical: "/best-face-swap-app-2026" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "article",
    url: PAGE_URL,
    title: "8 Best Face Swap Apps in 2026, Tested (Updated November)",
    description:
      "8 face swap apps tested in 2026, prices re-checked in November: which are free, which do video, which run offline.",
  },
};

interface Tool {
  /** What kind of tool it is; the list is grouped by kind, not ranked. */
  tier: string;
  name: string;
  url: string;
  tagline: string;
  bestFor: string;
  platform: string;
  pricing: string;
  identityModel: string;
  videoSupport: string;
  privacyPosture: "Local" | "Cloud" | "Hybrid";
  strengths: string[];
  weaknesses: string[];
  internalCompare?: string;
}

/** NanoPocket's own tools. We publish this page, so they are not in the list: they are described on their own,
 *  after it, with the same fields. */
const NANOPOCKET: Tool =
{
    tier: "Our own tools: online and desktop",
    name: "NanoPocket (Nano FaceSwap Pro 1.0, Nano FaceStudio Online, Nano HeadSwap Pro 2.0, Video FaceSwap 2.5 Online)",
    url: "https://nanopocket.ai/face-studio",
    tagline:
      "In-browser face, head and video swaps, with diffusion models for head swap and video, plus optional desktop editions that run fully on your own PC.",
    bestFor:
      "Anyone who wants the easiest free online face swap, plus optional desktop editions (Nano FaceStudio Pro for photos, Nano FaceStudio V Pro for video) for users who specifically need zero-cloud processing.",
    platform: "Browser-first (Nano FaceStudio Online, no install) + optional desktop editions (Nano FaceStudio Pro 1.2: Windows and Apple Silicon Macs; Nano FaceStudio V Pro: Windows with an NVIDIA RTX GPU)",
    pricing: `${DAILY_FREE_FACE_SWAPS} free photo face swap a day for every signed-in account (Nano FaceStudio Online, one face, no watermark) and free credits for new accounts, then prepaid credits that never expire; free desktop apps with no usage limit (Nano FaceSwap, Nano FacialEdit, Nano ImageTryon); one-time license for the Pro desktop apps; no subscription`,
    identityModel:
      "GAN and diffusion models: Nano FaceSwap Pro, Nano HeadSwap Pro and every video model except Fast are diffusion models (stronger identity preservation than GAN-only swappers like inswapper_128)",
    videoSupport: "Video FaceSwap 2.5 Online (formerly Video FaceSwap Online; official release since October 2026) swaps a face or whole head in an uploaded clip and keeps the original sound; the free local Nano FaceSwap app also swaps video, with no usage limit and no watermark, up to 4K. Nano FaceStudio V Pro swaps faces in video locally on Windows; Nano FaceStudio Pro is a photo studio",
    privacyPosture: "Cloud (free online demo) / Local (optional desktop)",
    strengths: [
      `In-browser tools — no install, no GPU on the user's device, no subscription; new accounts start with free credits, and every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day`,
      "GAN and diffusion models — better fidelity than GAN baselines used by most cloud face-swap services",
      "Five single-purpose online tools: photo face swap (Nano FaceSwap Pro 1.0, with up to four photos of the new face, and Nano FaceStudio Online, up to six faces), photo head swap (Nano HeadSwap Pro 2.0, face and hair, up to six people in a group photo), video face and head swap, and text-based photo editing",
      "Free Windows app Nano FaceSwap: unlimited photo and video face swaps, no watermark, up to 4K, on the user's own NVIDIA GPU",
      "Optional desktop editions for users who want zero-cloud processing on their own GPU",
      "Auditable trust posture: /verify, /privacy, /security, /.well-known/security.txt",
    ],
    weaknesses: [
      "Newer brand — no major-outlet press coverage as of " + LAST_VERIFIED,
      "The video desktop edition (Nano FaceStudio V Pro) is Windows-only and needs an NVIDIA RTX GPU — no native mobile app",
      "Demo tier runs on NanoPocket-hosted GPUs (volatile, not used for training); fully-local processing requires a desktop edition",
    ],
  };

/** The seven other tools, grouped by kind (the "seven tiers"), in no ranked order. */
const TOOLS: Tool[] = [
  {
    tier: "Open source, runs on your PC",
    name: "FaceFusion",
    url: "https://github.com/facefusion/facefusion",
    tagline:
      "Best open-source choice for technical users who can run a Python CLI.",
    bestFor:
      "Power users with a GPU, ML engineers, and anyone comfortable with conda / pip / git who wants full control of the pipeline.",
    platform: "Windows, macOS, Linux — built-in browser UI plus a CLI; manual install, or a paid one-click Windows installer",
    pricing: "Free, open-source",
    identityModel: "14 swapper models; the default is HyperSwap 1a, and InsightFace inswapper_128 (the Roop / Rope backbone) is still offered",
    videoSupport: "Yes — frame-by-frame, with optional temporal smoothing scripts",
    privacyPosture: "Local",
    strengths: [
      "Free and fully open-source",
      "Local processing — full data control",
      "Active community, frequent updates",
      "Direct access to underlying weights and pipeline",
    ],
    weaknesses: [
      "GAN-based identity model is weaker on extreme angles, occlusion, and small targets vs diffusion stacks",
      "Manual setup: conda Python environment, git, an accelerator profile and model downloads",
      "Its own README says installation is not recommended for beginners; the one-click Windows installer costs $20",
      "Model licences vary (inswapper_128 non-commercial, HyperSwap ResearchRAIL) — the license check is on the user",
    ],
    internalCompare: "/compare/nanopocket-vs-facefusion",
  },
  {
    tier: "Business and API",
    name: "Akool",
    url: "https://akool.com",
    tagline: "Best B2B / API choice for teams generating face swaps at scale.",
    bestFor:
      "Marketing teams, ad-tech, video-production studios, and developers integrating face swap into their own apps via API.",
    platform: "Web + REST API",
    pricing: "Free plan (watermarked, 720p uploads); paid plans from $12 a month billed yearly; API access from the Pro Max plan",
    identityModel: "Proprietary cloud pipeline (vendor-described)",
    videoSupport: "Yes — talking-head and avatar workflows",
    privacyPosture: "Cloud",
    strengths: [
      "Mature REST API for programmatic generation",
      "Talking-avatar and lip-sync workflows beyond pure face swap",
      "Enterprise contracts and team billing",
    ],
    weaknesses: [
      "Cloud-only — uploads leave the user's device",
      "Subscription cost scales with volume",
      "API-first product; not a fast path for one-off creators",
    ],
    internalCompare: "/compare/nanopocket-vs-akool",
  },
  {
    tier: "Web, one click",
    name: "DeepSwap",
    url: "https://www.deepswap.ai",
    tagline: "Best web-based choice if you want one-click swaps without any install.",
    bestFor:
      "Casual creators, social-content workflows, and users who specifically want a web UI rather than a desktop install.",
    platform: "Web + Android",
    pricing: "1-month or 12-month passes ($9.99 / $49.99 on a first order, one-time, no auto-renewal), with monthly credits",
    identityModel: "Cloud GAN-based pipeline (vendor-described)",
    videoSupport: "Yes — short clips on web; mobile has additional limits",
    privacyPosture: "Cloud",
    strengths: [
      "Lowest setup friction — works in a browser",
      "Both image and short-clip video swap available without install",
      "Android companion app",
    ],
    weaknesses: [
      "Cloud uploads — every swap leaves the user's device",
      "Paid passes with monthly credits — cost compounds for heavy users",
      "GAN-based identity model — weaker on hard angles vs diffusion stacks",
    ],
    internalCompare: "/compare/nanopocket-vs-deepswap",
  },
  {
    tier: "AI video suite",
    name: "Magic Hour",
    url: "https://magichour.ai",
    tagline:
      "Best for creators whose primary workflow is AI video, with face swap as one feature among many.",
    bestFor:
      "Short-form video creators who already use AI video tools and want face swap as part of the same suite.",
    platform: "Web",
    pricing: "Free: 5 photo face swaps a day without an account, 3 short watermarked video swaps a day; paid plans from $15 a month billed yearly",
    identityModel: "Cloud pipeline (vendor-described)",
    videoSupport: "Yes — video face swap is a first-class workflow",
    privacyPosture: "Cloud",
    strengths: [
      "Strong overall AI-video suite — face swap sits next to lip-sync, avatar, and image-to-video",
      "Polished web UI",
      "Predictable monthly pricing",
    ],
    weaknesses: [
      "Cloud-only",
      "Credits run out — heavy users can outpace the included quota",
      "Less specialised on identity preservation vs dedicated face-swap stacks",
    ],
    internalCompare: "/compare/nanopocket-vs-magic-hour",
  },
  {
    tier: "All-in-one AI hub",
    name: "WaveSpeed AI",
    url: "https://wavespeed.ai",
    tagline:
      "Best when face swap is one feature inside a broader generative-AI suite (image gen, video gen, upscaling).",
    bestFor:
      "Creators who already use a single AI hub for multiple workflows and want face swap to live next to their image / video / upscaling tools.",
    platform: "Web",
    pricing: "Pay per use from a prepaid balance (face swap from $0.01 per image or per second of video), $1 free credit for new accounts, no monthly fee",
    identityModel: "Multi-model AI suite — face swap is exposed as one of many cloud workflows",
    videoSupport: "Yes — short-clip video swap available alongside other video AI features",
    privacyPosture: "Cloud",
    strengths: [
      "All-in-one AI suite — face swap, image gen, video gen, upscaling in one site",
      "Polished web UX with generous free / trial usage on most workflows",
      "Active product development and frequent feature releases",
    ],
    weaknesses: [
      "Cloud-only — every swap is a cloud upload",
      "Face swap is one feature among many; not specialised on identity preservation the way a dedicated swap stack is",
      "Pay-per-use pricing — cost compounds for heavy users",
    ],
    internalCompare: "/compare/nanopocket-vs-wavespeed",
  },
  {
    tier: "Mobile, for fun",
    name: "Reface",
    url: "https://reface.ai",
    tagline:
      "Best mobile-first choice for casual, social-share face swaps and meme videos.",
    bestFor:
      "Casual mobile users, meme creators, and anyone who wants a quick swap from a phone gallery to a social post.",
    platform: "Android app (100M+ installs) + web app; its iOS listing could not be confirmed on 2026-11-29",
    pricing: "Free with ads; web plans from $7.58 a month billed yearly ($12.99 monthly) remove watermarks and ads",
    identityModel: "Mobile-tuned GAN pipeline",
    videoSupport: "Yes — short video clips, GIFs",
    privacyPosture: "Cloud",
    strengths: [
      "Massive consumer reach on mobile app stores",
      "Polished casual workflows (swap into a movie clip, GIF, etc.)",
      "Data-safety disclosures on its app store listing",
    ],
    weaknesses: [
      "Cloud uploads",
      "Lower fidelity than diffusion-grade desktop tools on hard cases",
      "Watermark on free tier; subscription to remove",
    ],
    internalCompare: "/compare/nanopocket-vs-reface",
  },
  {
    tier: "General image model",
    name: "Nano Banana (Google's Gemini image models) and wrapper sites",
    url: "https://deepmind.google/technologies/gemini/",
    tagline:
      "Best general image-editing model from Google — face swap is a side-use, not the core product.",
    bestFor:
      "Users who want Google's general image-edit / image-gen model directly via Google AI Studio or the Gemini API, or who want to use one of the third-party wrapper sites for casual web swaps.",
    platform: "Cloud — the Gemini app, Google AI Studio, the Gemini API, third-party wrapper websites (nanobanana.ai, nano-banana.com, nanobnana, etc.)",
    pricing:
      "Direct: in the Gemini app (free tier with a visible watermark), or the Gemini API per image (Nano Banana 2.1 from $0.0336 at 1K). Wrappers: monthly subscriptions or credit packs.",
    identityModel:
      "Nano Banana 2.1, Nano Banana 2 and Nano Banana Pro (the original Gemini 2.5 Flash Image is now legacy) — general image-edit / image-gen models. Identity preservation is via prompting and reference images, not a specialised face-swap pipeline.",
    videoSupport: "Image-edit only — not a video face-swap product.",
    privacyPosture: "Cloud",
    strengths: [
      "Strong general image editing — object insertion, style transfer, in-painting",
      "Direct access via Google AI Studio with no install",
      "Backed by Google's infrastructure and responsible-AI documentation",
    ],
    weaknesses: [
      "Not specialised on identity preservation — diffusion identity stacks lead on hard cases",
      "Cloud-only; every edit is an API call to Google",
      "Wrapper sites vary widely in privacy posture and trust artefacts",
      "No native video face-swap workflow",
    ],
    internalCompare: "/compare/nanopocket-vs-nano-banana",
  },
];

const METHODOLOGY = [
  {
    dim: "Time-to-first-swap",
    desc:
      "How long from landing on the homepage to a finished swap, including any sign-up, install, model download, and password / payment friction. Browser-only tools score highest here.",
  },
  {
    dim: "Identity fidelity",
    desc:
      "Same source / target pair fed to each tool, evaluated on identity-embedding distance vs the reference face (lower = better). GAN and diffusion models currently lead this metric.",
  },
  {
    dim: "Video support",
    desc:
      "Whether the tool ships a first-class video face-swap workflow with temporal smoothing, not just frame-by-frame inference.",
  },
  {
    dim: "Platform & install",
    desc: "Where the tool runs (web, mobile, desktop, CLI) and what's required to start.",
  },
  {
    dim: "Pricing model",
    desc:
      "One-time vs subscription vs per-call vs free. Long-run total cost of ownership is calculated for a user generating ~50 swaps/month.",
  },
  {
    dim: "Privacy posture",
    desc:
      "Local vs cloud. Whether the tool documents an offline-execution procedure that the user can verify with pktmon, Little Snitch, or tcpdump.",
  },
  {
    dim: "Verifiability",
    desc:
      "Whether the tool publishes SHA-256 checksums, model provenance, and a security-disclosure policy.",
  },
  {
    dim: "Failure transparency",
    desc:
      "Whether the tool documents known limitations and failure modes (occlusion, extreme angles, micro-expressions) rather than only marketing best-case output.",
  },
  {
    dim: "Community signal",
    desc:
      "Active community channels, public release cadence, and presence on Hugging Face / GitHub / app stores. Not a quality measure on its own; included for completeness.",
  },
];

const FAQS = [
  {
    q: "What is the best face swap app overall in 2026?",
    a:
      "There is no single best — the right answer depends on platform and privacy needs. FaceFusion is the strongest open-source choice for technical users. Akool wins for B2B / API workflows. DeepSwap and Magic Hour are stronger for cloud-web users; Reface wins on mobile reach. For local processing without a Python setup there are desktop apps, ours among them (Nano FaceStudio Pro for photos, Nano FaceStudio V Pro for video); we make them, so they are described separately on this page. The methodology section explains the criteria.",
  },
  {
    q: "What is the best face swap app for privacy?",
    a:
      "For privacy specifically, the only categorically-correct answer is a tool that runs locally and lets the user verify it. Among ranked options, the NanoPocket desktop apps and FaceFusion are the only fully-local choices. NanoPocket additionally publishes a step-by-step pktmon / Little Snitch verification procedure on its /verify page. Cloud-based tools (DeepSwap, Magic Hour, Reface, Akool) require trust in the vendor's policy rather than local verification.",
  },
  {
    q: "What is the best free face swap?",
    a:
      `For a free, no-install, browser-only swap: Magic Hour gives 5 free photo face swaps a day without an account; NanoPocket (we make it) gives every signed-in account ${DAILY_FREE_FACE_SWAPS} free photo face swap a day plus free credits for new accounts at /face-swap; WaveSpeed AI gives new accounts $1 of credit; DeepSwap, Akool and Reface's web app put most use behind a paid plan or pass. FaceFusion is also free, but needs a local install and is not browser-based.`,
  },
  {
    q: "What is the easiest free online face swap that runs in the browser?",
    a:
      `Without an account, Magic Hour's free photo face swap is the quickest start. With a free account, NanoPocket (we make it) has its photo face swap, Nano FaceStudio Online at /face-studio, with ${DAILY_FREE_FACE_SWAPS} free face swap a day and ${FREE_ALLOWANCE_SHORT} for a free NanoPocket account, no install, and no watermark on free photos (up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark until a first purchase). ${demoAvailabilityEn()} Among other browser tools, DeepSwap is the next-easiest but gates non-trivial use behind a paid pass; WaveSpeed AI and Magic Hour bundle face swap inside a broader AI suite that's slightly more navigation overhead.`,
  },
  {
    q: "Is face swap legal?",
    a:
      "Face swap as a technology is legal in most jurisdictions. Specific use cases are not — non-consensual intimate imagery (NCII), CSAM, impersonation for fraud, election interference, and infringing a person's right of publicity are illegal in many places. Each tool's terms of service typically prohibit these uses; NanoPocket's acceptable-use policy is at /terms.",
  },
  {
    q: "How accurate is identity preservation in 2026?",
    a:
      "GAN and diffusion models are currently strongest on hard cases (extreme angles, partial occlusion, small targets). GAN baselines like InsightFace inswapper_128 — used by Roop and Rope, and still offered in FaceFusion, whose default is now HyperSwap — remain very fast and competitive on frontal portraits but lag on harder cases.",
  },
  {
    q: "What is the best face swap app for video?",
    a:
      "For temporal-consistent video swap, NanoPocket Video FaceSwap 2.5 Online and Magic Hour both ship first-class workflows. Akool covers video swap inside its enterprise pipeline. FaceFusion supports video frame-by-frame; results depend on user-side scripting. For mobile-only short clips, DeepSwap and Reface are easier but cloud-based.",
  },
  {
    q: "Is NanoPocket the same as Nano Banana, NanoBnana, or nanobanana.ai?",
    a:
      "No. NanoPocket is an independent desktop product company at nanopocket.ai. \"Nano Banana\" is Google's name for its Gemini image models (now Nano Banana 2.1, Nano Banana 2 and Nano Banana Pro; the original was Gemini 2.5 Flash Image), and websites like nanobanana.ai, nano-banana.com, and nanobnana are independent third-party services that wrap Google's API. NanoPocket has no commercial or technical affiliation with any of them. The full disambiguation is at /compare/nanopocket-vs-nano-banana and /about.",
  },
  {
    q: "Why isn't <Tool X> in this list?",
    a:
      "We restricted this ranking to actively-maintained tools that publish enough information to be honestly compared. If a tool you use is missing and you'd like to nominate it, email tech@nanopocket.ai with a link and we will consider it for the next revision. Tools with non-disclosed pipelines or no public privacy policy will not be added.",
  },
  {
    q: "Can I trust this page — NanoPocket made it?",
    a:
      "We have a conflict of interest, and we name it openly. That is why our own tools are not in the list: the seven tools in it are grouped by kind, not ranked, and NanoPocket is described in a section of its own after them, with the same fields and its weaknesses. Where we make a claim about our tools, we link to /verify so it can be checked. Where other tools are the better pick (mobile reach, B2B API, no-account use, open source), we say so.",
  },
];

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Best Face Swap App 2026",
  description:
    "Seven face swap tools from other makers, grouped by kind (open source, business API, web, AI video, AI hub, mobile, general image model), not ranked. NanoPocket's own tools are described separately.",
  url: PAGE_URL,
  itemListOrder: "https://schema.org/ItemListUnordered",
  numberOfItems: TOOLS.length,
  itemListElement: TOOLS.map((t, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "SoftwareApplication",
      name: t.name,
      url: t.url,
      applicationCategory: "MultimediaApplication",
      operatingSystem: t.platform,
      description: t.tagline,
      offers: {
        "@type": "Offer",
        priceSpecification: {
          "@type": "PriceSpecification",
          description: t.pricing,
        },
      },
    },
  })),
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Face Swap App 2026 — Honest Ranking with Methodology",
  url: PAGE_URL,
  datePublished: PUBLISHED,
  dateModified: LAST_EDITED,
  inLanguage: "en",
  isAccessibleForFree: true,
  publisher: {
    "@type": "Organization",
    "@id": "https://nanopocket.ai#organization",
    name: "NanoPocket",
  },
  about: [NANOPOCKET, ...TOOLS].map((t) => ({
    "@type": "SoftwareApplication",
    name: t.name,
    url: t.url,
  })),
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

export default function BestFaceSwapPage() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-500">
            <FileCheck2 className="h-3.5 w-3.5" />
            Tested · {TEST_PERIOD}
          </div>
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            The best face swap app in 2026 depends on what you&apos;re actually optimising for.
          </h1>
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            We compared seven face-swap tools across seven tiers — local desktop, open-source CLI,
            B2B API, cloud web, AI video suite, consumer mobile, and Google&apos;s Nano Banana
            image models. Each is rated on identity fidelity, video support,
            platform, pricing, privacy posture, and verifiability, with an explicit methodology
            and a stated conflict-of-interest disclosure.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1">
              <FileCheck2 className="h-3.5 w-3.5" />
              Last verified{" "}
              <time dateTime={LAST_VERIFIED} className="text-foreground">
                {LAST_VERIFIED}
              </time>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-500">
              <CircleAlert className="h-3.5 w-3.5" />
              Conflict of interest disclosed below
            </span>
          </div>
        </div>
      </section>

      {/* Conflict of interest box */}
      <section className="px-6 py-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
          <h2 className="mb-2 flex items-center gap-2 text-base font-semibold text-foreground">
            <Flag className="h-4 w-4 text-amber-500" />
            Conflict of interest — read this first
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This page is published by NanoPocket, and we have a financial interest in users picking
            NanoPocket. So our own tools are not in the list: the seven tools below are grouped by
            what each is best at, not ranked, and NanoPocket is described separately after them,
            with the same fields and its weaknesses. We also name the criteria in advance and link
            to each tool&apos;s own site so readers can check our facts.
          </p>
        </div>
      </section>

      {/* Tools */}
      <section className="px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Seven tools, by what each is best at
          </h2>
          <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Grouped by kind of tool, not ranked: pick the group that matches how you want to work.
          </p>
          <div className="space-y-6">
            {TOOLS.map((t) => (
              <ToolCard key={t.name} tool={t} />
            ))}
          </div>

          <h2 className="mb-3 mt-16 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            NanoPocket, the tools we make
          </h2>
          <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Described with the same fields as the seven above, weaknesses included. It is left out of the
            list because we publish this page.
          </p>
          <ToolCard tool={NANOPOCKET} />
        </div>
      </section>

      {/* Methodology */}
      <section className="border-t border-border/60 bg-muted/20 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Methodology
          </h2>
          <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Eight dimensions, weighted equally. Tested on a fixed set of source and target faces
            covering frontal portraits, three-quarter angles, partial occlusion, and small-target
            cases. Each tool was used at its highest-quality public preset; cloud tools were
            invoked under a paying account.
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {METHODOLOGY.map((m) => (
              <div
                key={m.dim}
                className="rounded-xl border border-border/60 bg-background/60 p-4"
              >
                <p className="mb-1 text-sm font-semibold text-foreground">{m.dim}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Frequently asked
          </h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-border/60 bg-muted/20 p-5 open:bg-muted/30"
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

      {/* Cross-link to /compare and /verify */}
      <section className="border-t border-border/60 bg-muted/20 px-6 py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-3 text-xl font-bold tracking-tight text-foreground">
            Want to see the head-to-heads?
          </h2>
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Each tool above has a dedicated NanoPocket-vs-X comparison page with a full
            dimension-by-dimension table and a written verdict.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/compare">
              <Button variant="outline" size="lg">
                All comparisons <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/apps/nanoface-vivid">
              <Button variant="outline" size="lg">
                NanoFace Vivid (post-processor)
              </Button>
            </Link>
            <Link href="/verify">
              <Button variant="ghost" size="lg">
                How we verify claims
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <article className="rounded-2xl border border-border/60 bg-muted/20 p-6 sm:p-8">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            {tool.tier}
          </p>
          <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {tool.name}
          </h3>
        </div>
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Visit <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <p className="mb-4 text-sm leading-relaxed text-foreground sm:text-base">{tool.tagline}</p>

      <dl className="mb-5 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
        <Field label="Best for" value={tool.bestFor} />
        <Field label="Platform" value={tool.platform} />
        <Field label="Pricing" value={tool.pricing} />
        <Field label="Identity model" value={tool.identityModel} />
        <Field label="Video support" value={tool.videoSupport} />
        <Field label="Privacy posture" value={tool.privacyPosture} />
      </dl>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-500">
            Strengths
          </p>
          <ul className="space-y-1.5">
            {tool.strengths.map((s) => (
              <li key={s} className="flex gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-500" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-[11px] font-mono uppercase tracking-[0.18em] text-rose-500">
            Weaknesses (honest)
          </p>
          <ul className="space-y-1.5">
            {tool.weaknesses.map((w) => (
              <li key={w} className="flex gap-2 text-sm text-muted-foreground">
                <XCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-rose-500" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {tool.internalCompare ? (
        <div className="mt-5 border-t border-border/40 pt-4">
          <Link
            href={tool.internalCompare}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 hover:underline"
          >
            Full NanoPocket vs {tool.name.split(" ")[0]} comparison <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : null}
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 text-xs leading-relaxed text-foreground">{value}</dd>
    </div>
  );
}
