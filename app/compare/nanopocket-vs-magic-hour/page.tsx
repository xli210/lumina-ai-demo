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

const PAGE_URL = "https://nanopocket.ai/compare/nanopocket-vs-magic-hour";

/**
 * Magic Hour facts read on 2026-12-01 from magichour.ai/pricing, /products/head-swap and /products/face-swap/video.
 * AI Avatar rows updated 2027-01-02 (launched 2026-12-25).
 * Quality figures are from our skin test (2026-11-25) against Magic Hour's free, no-sign-up tier only.
 */
export const metadata: Metadata = {
  ...googleNoindex("/compare/nanopocket-vs-magic-hour"),
  title: "NanoPocket vs Magic Hour — Honest 2026 Comparison",
  description:
    "NanoPocket vs Magic Hour, checked December 2026: skin detail measured on the same photos and clips, head swap, 1080p/4K output, free tiers, credits vs subscription, and where Magic Hour's bigger AI-video suite is the better pick.",
  keywords: [
    "nanopocket vs magic hour",
    "magic hour alternative",
    "magic hour face swap",
    "magic hour head swap",
    "ai video face swap",
  ],
  alternates: { canonical: "/compare/nanopocket-vs-magic-hour" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "article",
    url: PAGE_URL,
    title: "NanoPocket vs Magic Hour",
    description:
      "Face and head swap depth with measured skin detail vs a broad AI-video suite with a no-sign-up free tier.",
  },
};

const data: ComparisonData = {
  competitorName: "Magic Hour",
  slug: "magic-hour",
  competitorUrl: "https://magichour.ai",
  lastVerified: "2026-12-01",
  datePublished: "2026-05-29",
  evidence: [SKIN_TEST, { href: "/data/face-swap-stats", label: "Live job statistics" }],
  tldr:
    "Magic Hour is a broad AI video, image and audio suite where face swap and head swap are a few tools among many, with a free photo head swap that needs no sign-up. NanoPocket is built around face swap and head swap only: online tools paid in prepaid credits, plus optional desktop apps. In our side-by-side skin test, NanoPocket's diffusion head swap and its Neo video mode kept far more pores, stubble and wrinkles than Magic Hour's free tools, which returned 640-pixel results; Magic Hour's paid plans, which we did not test, give larger outputs. Pick Magic Hour for breadth and the easiest free try; pick NanoPocket when the face has to look like real skin at full size.",
  pickIf: {
    nanopocket: [
      "Realistic skin matters: pores, stubble, wrinkles and freckles that survive the swap, not a smooth, airbrushed face.",
      "You want a whole-head swap (face, hair and head shape) in photos or in short videos.",
      "You want 1080p or 4K video on any account, including a free one.",
      "You'd rather pay for what you use with credits that never expire than keep a monthly plan.",
      "You may want to run face swaps on your own PC later, with nothing uploaded.",
    ],
    competitor: [
      "You need many AI-video tools in one place: lip sync, talking photos, image-to-video, upscaling, text-to-video.",
      "You want to try a head swap right now with no account at all.",
      `Your videos run longer than ${NP_NUM.videoMaxSeconds} seconds.`,
      "A well-known brand with a large creator community matters to you.",
    ],
  },
  rows: [
    {
      dimension: "What it is",
      nanopocket:
        "Face swap, head swap and video face swap, online and as desktop apps, plus SpotEdit photo retouching and AI Avatar (a typed script read by a filmed presenter). No text-to-video or image-to-video.",
      competitor:
        "A wide AI suite: face swap and head swap alongside lip sync, talking photo, image-to-video, text-to-video, upscaling, audio and image tools.",
      winner: "even",
    },
    {
      dimension: "Skin detail, photo head swap",
      nanopocket:
        "Nano HeadSwap Pro 1.0 kept 21.0 on our skin-detail measure for the same cheek and forehead patches (the photo before the swap: 30.6), with the new person's stubble drawn hair by hair.",
      competitor:
        "The free, no-sign-up head swap returned a 640×344 image for a 2816-pixel input and scored 1.3 at the same size. Paid plans give larger outputs; we did not test them.",
      winner: "nanopocket",
      source: `Same inputs, default settings, one run each: ${SKIN_TEST.label}.`,
    },
    {
      dimension: "Skin detail, video",
      nanopocket:
        "Neo, the Best quality video mode, kept about as much skin detail as the original clips (clip 1 cheeks 7.0 and 4.3 vs 5.8 and 2.7 in the original), at 1080p.",
      competitor:
        "The free video face swap returned 640×360 with a Magic Hour watermark (1.8 and 1.1 on the same clip). Paid plans give 1024 px to 4K; not tested.",
      winner: "nanopocket",
      source: `Two 4-second stock clips, every 8th frame measured: ${SKIN_TEST.label}.`,
    },
    {
      dimension: "How the face is made",
      nanopocket: NP_DIFFUSION,
      competitor: "Not published.",
      winner: "even",
    },
    {
      dimension: "Head swap",
      nanopocket: NP_HEAD_SWAP,
      competitor: "A free photo head swap that replaces the whole head, hair included, with no sign-up and no watermark.",
      winner: "even",
    },
    {
      dimension: "Output resolution",
      nanopocket: NP_RESOLUTION,
      competitor:
        "Set by plan: 1024 px on Creator, 1472 px on Pro, 4K on Business ($99 a month, or $66 a month billed yearly).",
      winner: "nanopocket",
      source: "Magic Hour pricing page, read 2026-12-01.",
    },
    {
      dimension: "Free tier",
      nanopocket: NP_FREE_TIER,
      competitor:
        "Photo head swap with no account and no watermark, at a small size; a free video face swap with a watermark; more free use after sign-up.",
      winner: "competitor",
      source: "Magic Hour head swap and video face swap pages, read 2026-12-01.",
    },
    {
      dimension: "Pricing model",
      nanopocket: NP_PRICING_MODEL,
      competitor:
        "Subscriptions from $24 a month ($15 a month billed yearly, 180,000 credits up front, about 2.1 hours of video a year), or credit packs from $10 (about 2.8 minutes of video) that never expire.",
      winner: "even",
    },
    {
      dimension: "Video price per minute",
      nanopocket: `${NP_VIDEO_FAST_PER_MIN[0].toUpperCase()}${NP_VIDEO_FAST_PER_MIN.slice(1)}. Neo and head swap cost more; the price is shown before you start.`,
      competitor:
        "About $1.43 a minute on Creator billed yearly ($180 for about 2.1 hours), about $3.57 a minute with the $10 pack.",
      winner: "even",
      source: "Magic Hour pricing page, read 2026-12-01.",
    },
    {
      dimension: "Video length",
      nanopocket: NP_VIDEO_LIMITS,
      competitor: "Plans are sized in hours of video; suited to longer edits.",
      winner: "competitor",
    },
    {
      dimension: "Tools beyond face swap",
      nanopocket: "SpotEdit photo retouching, and desktop apps for image editing, upscaling and video generation, each sold on its own.",
      competitor: "Dozens of AI video, image and audio tools in one account.",
      winner: "competitor",
    },
    {
      dimension: "Run it on your own computer",
      nanopocket: NP_LOCAL_OPTION,
      competitor: "Cloud only (web app and API).",
      winner: "nanopocket",
    },
    {
      dimension: "Brand and community",
      nanopocket: "A young brand; its numbers are public on the live job statistics page.",
      competitor: "An established AI-video brand with a large creator following.",
      winner: "competitor",
    },
  ],
  verdicts: {
    nanopocket: {
      label: "Best when the face must look real",
      detail:
        `Wins for face and head swaps that will be seen at full size: in our test it kept real skin texture where Magic Hour's free tools came back small and soft, and every account gets 1080p or 4K video. It is narrower: no dubbing, text-to-video or image-to-video; its AI Avatar reads a typed script with filmed presenters rather than animating any photo, and swap videos stop at ${NP_NUM.videoMaxSeconds} seconds.`,
    },
    competitor: {
      label: "Best for breadth and a no-account try",
      detail:
        "Wins when face swap is one step among many AI-video jobs, or when you want to try a head swap without making an account. Its free results are 640 px; for full-size, realistic skin you would need a paid plan, which we have not tested.",
    },
  },
  faqs: [
    {
      q: "Which keeps more realistic skin, NanoPocket or Magic Hour?",
      a: "In our test on the same photos and clips (published with every input and output at full size), Nano HeadSwap Pro 1.0 and Neo kept pores, stubble and wrinkles, while Magic Hour's free, no-sign-up tools returned 640-pixel results that look soft at the same size. We tested Magic Hour's free tier only, because that is what most people try first; its paid plans give 1024 px to 4K and may look different. We make NanoPocket, so check the full-size files on the test page yourself.",
    },
    {
      q: "Is Magic Hour's head swap free?",
      a: "Yes: Magic Hour's photo head swap works with no sign-up and no watermark, and it changes the hair too. The free result is small (640×344 in our test for a 2816-pixel photo). NanoPocket needs an email sign-up, then the free credits cover several head swaps at the photo's own resolution, with a watermark until the first top-up.",
    },
    {
      q: "Can NanoPocket swap a whole head in a video?",
      a: `Yes. Headswap Fast and Headswap Best in Video FaceSwap Online replace the face, hair and head shape for clips of up to ${NP_NUM.headMaxSeconds} seconds, and keep the body, clothes, background and sound.`,
    },
    {
      q: "Which is cheaper?",
      a: `It depends on how much you make. For a few videos, NanoPocket's smallest pack is ${NP_ENTRY_PRICE} and the credits never expire; Magic Hour's smallest pack is $10. For hours of video every month, Magic Hour's yearly plans come out at about $1.43 a minute, close to NanoPocket's Fast mode with its largest pack; NanoPocket's Neo and head swap modes cost more per minute.`,
    },
    {
      q: "Does NanoPocket do lip sync, avatars or image-to-video like Magic Hour?",
      a: "Partly. Since 25 December 2026, NanoPocket AI Avatar turns a typed script into a talking video: a real, filmed presenter says it with the mouth matched to every word (9 voices, 10 languages, 1080p), or you use your own recording or your own video. Mouth fix separately repairs the mouth after a video face swap. NanoPocket does not animate an arbitrary photo, dub an existing video or make video from text or an image, so if you need those in the same account, Magic Hour is the better fit.",
    },
    {
      q: "Can either run offline?",
      a: "Magic Hour is cloud only. NanoPocket's online tools run in the cloud too, but its desktop apps (Nano FaceStudio Pro, Nano FaceStudio V Pro and the free Nano FaceSwap) run on your own PC with nothing uploaded.",
    },
  ],
};

export default function CompareMagicHourPage() {
  return <ComparisonShell data={data} />;
}
