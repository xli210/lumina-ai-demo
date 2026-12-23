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
  NP_VIDEO_LIMITS,
  SKIN_TEST,
} from "@/lib/compare-facts";
import { googleNoindex } from "@/lib/google-noindex";

const PAGE_URL = "https://nanopocket.ai/compare/nanopocket-vs-facefusion";

/**
 * FaceFusion facts read on 2026-12-01 from facefusion.io and github.com/facefusion/facefusion/releases (3.9.2,
 * 2026-10-26). Our skin test (2026-11-25) ran FaceFusion 3.3.2 with HyperSwap 1b 256 in a community Hugging Face Space;
 * the page says so wherever the figures appear.
 */
export const metadata: Metadata = {
  ...googleNoindex("/compare/nanopocket-vs-facefusion"),
  title: "NanoPocket vs FaceFusion — Honest 2026 Comparison",
  description:
    "NanoPocket vs FaceFusion, checked December 2026: skin detail measured on the same photos, whole-head swap vs inner-face swap, setup and hardware, privacy, cost, and where free, open-source FaceFusion is the better pick.",
  keywords: [
    "nanopocket vs facefusion",
    "facefusion alternative",
    "facefusion online",
    "facefusion head swap",
    "hyperswap vs diffusion",
  ],
  alternates: { canonical: "/compare/nanopocket-vs-facefusion" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "article",
    url: PAGE_URL,
    title: "NanoPocket vs FaceFusion",
    description:
      "Diffusion head swap with measured skin detail, in a browser, vs free open-source face swap that runs on your own GPU.",
  },
};

const data: ComparisonData = {
  competitorName: "FaceFusion",
  slug: "facefusion",
  competitorUrl: "https://facefusion.io",
  lastVerified: "2026-12-01",
  datePublished: "2026-05-29",
  evidence: [SKIN_TEST, { href: "/blog/diffusion-head-swap-vs-gan-face-swap", label: "Diffusion vs GAN face swap" }],
  tldr:
    "FaceFusion is the best-known open-source face swapper: free code that runs on your own computer, with many models and settings, and paid one-click installers. NanoPocket runs in the browser with no setup, paid in prepaid credits, and also has desktop apps. The main difference is how the face is made: FaceFusion's swap models generate the inner face at a fixed small size (128 to 512 pixels, depending on the model) and keep the original hair, while NanoPocket's head swap and best video modes are diffusion models that redraw the whole head at full resolution. In our side-by-side test (model 1.0, before 2.0 came out), Nano HeadSwap Pro kept two to four times more fine skin detail than FaceFusion's HyperSwap. Pick FaceFusion if you want free, private and fully configurable on your own GPU; pick NanoPocket for realistic skin and whole-head swaps without installing anything.",
  pickIf: {
    nanopocket: [
      "You want realistic skin: pores, stubble, wrinkles and freckles, not the smooth look of a small face scaled up.",
      "You want the whole head swapped, hair and head shape included, not only the inner face.",
      "You don't have a strong NVIDIA GPU, or don't want to install Python, CUDA and models.",
      "You want to work from a phone or any browser.",
    ],
    competitor: [
      "Free matters most, and you have a capable GPU.",
      "Everything must stay on your own machine.",
      "You want to choose models, masks and enhancers, script batch runs, or read and change the code.",
      "Your videos are long: there is no length limit and no per-video cost.",
    ],
  },
  rows: [
    {
      dimension: "What it is",
      nanopocket: "Online face swap, head swap and video face swap paid in credits, plus desktop apps.",
      competitor:
        "Open-source face swap and face editing that you run on your own computer through a local web interface. Current release 3.9.2 (October 2026).",
      winner: "even",
    },
    {
      dimension: "Skin detail (same photos)",
      nanopocket:
        "Nano HeadSwap Pro 1.0 averaged 21.0, 21.0 and 23.6 on our skin-detail measure across three photo pairs, carrying the new person's stubble, wrinkles and freckles.",
      competitor:
        "HyperSwap 1b 256 averaged 9.7, 5.0 and 8.4 on the same patches: smoother skin, most fine lines gone. (roop's inswapper_128 with GFPGAN: 3.9, 3.1 and 5.9.)",
      winner: "nanopocket",
      source: `FaceFusion 3.3.2 in a community Hugging Face Space, its recommended model, no face enhancer, one run: ${SKIN_TEST.label}. Other versions, models or enhancers can look different.`,
    },
    {
      dimension: "How the face is made",
      nanopocket: NP_DIFFUSION,
      competitor:
        "Swap models generate the inner face at a fixed size, 128 to 512 px depending on the model (128 for inswapper_128, 256 for HyperSwap), scaled up to the photo, optionally with a face enhancer such as GFPGAN.",
      winner: "nanopocket",
    },
    {
      dimension: "What gets replaced",
      nanopocket: NP_HEAD_SWAP,
      competitor: "The inner face; the original hair and head shape stay.",
      winner: "nanopocket",
    },
    {
      dimension: "Setup and hardware",
      nanopocket: "Nothing to install for the online tools; works in any browser, including on a phone.",
      competitor:
        "Clone the code and install Python, Conda and FFmpeg, or buy the installer ($20 Windows, $30 macOS one-time). A good GPU makes it practical.",
      winner: "nanopocket",
      source: "facefusion.io, read 2026-12-01.",
    },
    {
      dimension: "Cost",
      nanopocket: `${NP_PRICING_MODEL} The Nano FaceSwap desktop app is free.`,
      competitor: "Free code; optional paid installers and membership. No per-video cost once it runs.",
      winner: "competitor",
    },
    {
      dimension: "Free tier",
      nanopocket: NP_FREE_TIER,
      competitor: "Everything is free if you install it yourself; no watermark.",
      winner: "competitor",
    },
    {
      dimension: "Privacy",
      nanopocket: `Online uploads are processed on NanoPocket's cloud GPUs. ${NP_LOCAL_OPTION}`,
      competitor: "Everything runs on your machine; nothing is uploaded.",
      winner: "competitor",
    },
    {
      dimension: "Control",
      nanopocket: "A few choices per tool (mode, size, variations); tuned defaults.",
      competitor: "Many swap models, masks, enhancers and frame processors; scriptable and open to change.",
      winner: "competitor",
    },
    {
      dimension: "Video length",
      nanopocket: NP_VIDEO_LIMITS,
      competitor: "No limit; speed depends on your GPU.",
      winner: "competitor",
    },
    {
      dimension: "Community",
      nanopocket: "A young product; its job numbers are public on the live statistics page.",
      competitor: "30,500+ GitHub stars and 41,000+ Discord members.",
      winner: "competitor",
      source: "facefusion.io, read 2026-12-01.",
    },
  ],
  verdicts: {
    nanopocket: {
      label: "Best for realistic skin and whole-head swaps",
      detail: `Wins when the result has to hold up at full size: in our test HeadSwap Pro 1.0 kept two to four times FaceFusion's fine skin detail, and it swaps the hair and head shape too. It runs in a browser from ${NP_ENTRY_PRICE}, but it costs credits per job, videos stop at ${NP_NUM.videoMaxSeconds} seconds, and the online tools upload your files.`,
    },
    competitor: {
      label: "Best free, private and configurable",
      detail:
        "Wins when you have a capable GPU and want free, unlimited, fully local face swaps with every setting in reach. Its swap models work on a small, fixed-size face, so skin comes out smoother, and the hair is never swapped.",
    },
  },
  faqs: [
    {
      q: "Why does FaceFusion skin look smooth?",
      a: "Its swap models make the new face at a fixed size: 128 pixels for inswapper_128, 256 for HyperSwap, at most 512 for the largest. On a face that fills a big photo, that face is scaled up to fit the photo and often passed through a face enhancer, which invents clean, even skin. Diffusion models such as Nano HeadSwap Pro draw the face again at the photo's resolution, so pores, stubble and wrinkles are part of the drawing.",
    },
    {
      q: "Which version of FaceFusion did you test?",
      a: "FaceFusion 3.3.2 with HyperSwap 1b 256, its recommended model, without a face enhancer, in a community Hugging Face Space, on 2026-11-25. The current release is 3.9.2. Installed locally with other models or an enhancer, results can look different; every input and output is on the test page so you can compare.",
    },
    {
      q: "Can FaceFusion swap the whole head with the hair?",
      a: `No: it replaces the inner face and keeps the original hair and head shape. NanoPocket's Nano HeadSwap Pro (photos) and Headswap Fast and Headswap Best (videos up to ${NP_NUM.headMaxSeconds} seconds) replace the face, hair and head shape.`,
    },
    {
      q: "Is there a FaceFusion online version?",
      a: "FaceFusion itself runs on your computer; community Hugging Face Spaces host copies with their own limits. NanoPocket is an online alternative with nothing to install.",
    },
    {
      q: "Is NanoPocket free like FaceFusion?",
      a: `Partly. New accounts get ${NP_NUM.signupCredits} free credits and ${NP_NUM.dailyFree} free photo face swap a day online, and the Nano FaceSwap desktop app is free with no usage limit. The online tools are otherwise paid in credits; FaceFusion's code is free.`,
    },
  ],
};

export default function CompareFaceFusionPage() {
  return <ComparisonShell data={data} />;
}
