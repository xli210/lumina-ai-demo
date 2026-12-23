import type { Metadata } from "next";
import { ComparisonShell, type ComparisonData } from "@/app/components/comparison-shell";
import {
  NP_DIFFUSION,
  NP_ENTRY_PRICE,
  NP_FREE_TIER,
  NP_HEAD_SWAP,
  NP_LOCAL_OPTION,
  NP_NUM,
  NP_PRICING_MODEL,
  NP_RESOLUTION,
  NP_VIDEO_FAST_PER_MIN,
  NP_VIDEO_LIMITS,
  SKIN_TEST,
} from "@/lib/compare-facts";
import { googleNoindex } from "@/lib/google-noindex";

const PAGE_URL = "https://nanopocket.ai/compare/nanopocket-vs-akool";

/**
 * Akool facts read on 2026-12-01 from akool.com/pricing and akool.com/apps/faceswap. We have not run Akool on our
 * test inputs, so this page makes no quality claim against it.
 */
export const metadata: Metadata = {
  ...googleNoindex("/compare/nanopocket-vs-akool"),
  title: "NanoPocket vs Akool — Honest 2026 Comparison",
  description:
    "NanoPocket vs Akool, checked December 2026: free tiers, credits vs per-seat plans, video length and resolution, head swap, real-time and API, and which one fits a creator or a business.",
  keywords: [
    "nanopocket vs akool",
    "akool alternative",
    "akool face swap",
    "akool head swap",
    "ai video face swap",
  ],
  alternates: { canonical: "/compare/nanopocket-vs-akool" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "article",
    url: PAGE_URL,
    title: "NanoPocket vs Akool",
    description:
      "Pay-as-you-go face and head swap for creators vs a per-seat AI video platform with real-time swap, API and long videos.",
  },
};

const data: ComparisonData = {
  competitorName: "Akool",
  slug: "akool",
  competitorUrl: "https://akool.com",
  lastVerified: "2026-12-01",
  datePublished: "2026-05-29",
  evidence: [SKIN_TEST, { href: "/data/face-swap-stats", label: "Live job statistics" }],
  tldr:
    `Akool is an AI video platform for creators and companies: face swap and head swap alongside real-time face swap, video translation, a Video Agent and an API, sold as per-seat monthly plans. NanoPocket is built for one person making face and head swaps: online tools paid in prepaid credits that never expire, from ${NP_ENTRY_PRICE}, plus optional desktop apps that run on your own PC. Akool handles much longer videos and has real-time and API features NanoPocket does not have. NanoPocket's head swap and best video modes are diffusion models, measured for skin detail in a published test; we have not run Akool on the same inputs, so this page makes no quality claim either way.`,
  pickIf: {
    nanopocket: [
      "You make face or head swaps now and then and don't want a monthly per-seat plan.",
      "You want 4K video on any account, free ones included.",
      "Realistic skin texture matters, and you want to see the test inputs and outputs before you pay.",
      "You may want to run face swaps on your own PC later, with nothing uploaded.",
    ],
    competitor: [
      "Your videos run several minutes.",
      "You need real-time (live) face swap, an API, or team seats.",
      "Face swap is part of a wider workflow with video translation or marketing video.",
      "You want a longer free trial clip (30 seconds on Akool's free plan).",
    ],
  },
  rows: [
    {
      dimension: "What it is",
      nanopocket: "Face swap, head swap and video face swap for individuals, online and as desktop apps, plus SpotEdit photo retouching.",
      competitor:
        "An AI video platform: face swap and head swap, real-time face swap, video translation, a Video Agent and an API, with team and enterprise plans.",
      winner: "even",
    },
    {
      dimension: "Free tier",
      nanopocket: NP_FREE_TIER,
      competitor: "A free plan with face swap videos of up to 30 seconds (150 MB); paid plans remove the watermark.",
      winner: "competitor",
      source: "Akool face swap page, read 2026-12-01.",
    },
    {
      dimension: "Pricing model",
      nanopocket: NP_PRICING_MODEL,
      competitor:
        "Per-seat monthly plans: Starter $12 a seat a month billed yearly ($144) with 200 credits a month; Pro and team plans above it; extra credit packs on top.",
      winner: "nanopocket",
      source: "Akool pricing page, read 2026-12-01.",
    },
    {
      dimension: "Video price per minute",
      nanopocket: `${NP_VIDEO_FAST_PER_MIN[0].toUpperCase()}${NP_VIDEO_FAST_PER_MIN.slice(1)}. Neo and head swap cost more; the price is shown before you start.`,
      competitor: "Credits per video depend on the model and length; the face swap tool shows 2+ credits per job.",
      winner: "even",
    },
    {
      dimension: "Video length",
      nanopocket: NP_VIDEO_LIMITS,
      competitor: "Face swap videos of up to 5 minutes on paid plans (30 seconds free).",
      winner: "competitor",
      source: "Akool face swap page, read 2026-12-01.",
    },
    {
      dimension: "Output resolution",
      nanopocket: NP_RESOLUTION,
      competitor: "Up to 1080p on Starter and up to 4K on Pro; the face swap page mentions 4K and 8K output.",
      winner: "nanopocket",
      source: "Akool pricing and face swap pages, read 2026-12-01.",
    },
    {
      dimension: "How the face is made",
      nanopocket: `${NP_DIFFUSION} Measured for skin detail against FaceFusion, roop and Magic Hour's free tools in a published test.`,
      competitor:
        "Several face swap models (Starter has access to all of them); Akool says they handle fast motion, occlusion and lighting changes. Not tested by us.",
      winner: "even",
    },
    {
      dimension: "Head swap",
      nanopocket: NP_HEAD_SWAP,
      competitor: "A head swap that replaces the entire head and keeps pose and lighting.",
      winner: "even",
    },
    {
      dimension: "Real-time, API and teams",
      nanopocket: "None of these: NanoPocket is made for one person at a browser or PC.",
      competitor: "Real-time face swap, a public API, team seats and enterprise plans.",
      winner: "competitor",
    },
    {
      dimension: "Run it on your own computer",
      nanopocket: NP_LOCAL_OPTION,
      competitor: "Web app and API in Akool's cloud.",
      winner: "nanopocket",
    },
  ],
  verdicts: {
    nanopocket: {
      label: "Best for individuals who pay as they go",
      detail:
        `Wins for a person making face and head swaps without a subscription: ${NP_ENTRY_PRICE} gets started, credits never expire, every account gets 4K, and the diffusion modes' skin detail is published with the test files. It stops at ${NP_NUM.videoMaxSeconds}-second videos and has no real-time swap or API.`,
    },
    competitor: {
      label: "Best for long videos, live swap and teams",
      detail:
        "Wins when videos run for minutes, when you need real-time face swap or an API, or when a team shares the work. You pay per seat every month, and resolution depends on the plan.",
    },
  },
  faqs: [
    {
      q: "Is NanoPocket better quality than Akool?",
      a: "We don't know yet, and we won't claim it: we have not run Akool on our test inputs. What we have published is a side-by-side skin test of Nano HeadSwap Pro (model 1.0) and Neo against FaceFusion, roop and Magic Hour's free tools, with every input and output at full size. If you are choosing between the two, try the same short clip on both free tiers.",
    },
    {
      q: "Is Akool free?",
      a: `Akool has a free plan with face swap videos of up to 30 seconds; paid plans remove the watermark and allow up to 5 minutes. NanoPocket gives ${NP_NUM.signupCredits} free credits on sign-up and ${NP_NUM.dailyFree} free photo face swap a day; its free videos are up to ${NP_NUM.freeVideoSeconds} seconds (${NP_NUM.freeHeadSeconds} for head swaps) with a watermark until the first top-up.`,
    },
    {
      q: "Which is cheaper for occasional use?",
      a: `NanoPocket, because there is no subscription: the smallest pack is ${NP_ENTRY_PRICE} and the credits never expire. Akool's entry plan is $12 a seat a month billed yearly ($144 up front).`,
    },
    {
      q: "Does NanoPocket have an API or real-time face swap?",
      a: "No. If you need either, Akool is the better fit.",
    },
    {
      q: "Can I swap a whole head, hair included?",
      a: `Both do it. NanoPocket's Nano HeadSwap Pro does photos at the photo's own resolution, and Headswap Fast and Headswap Best do clips of up to ${NP_NUM.headMaxSeconds} seconds.`,
    },
  ],
};

export default function CompareAkoolPage() {
  return <ComparisonShell data={data} />;
}
