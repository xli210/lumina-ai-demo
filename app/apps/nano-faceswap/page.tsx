import type { Metadata } from "next";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FREE_ALLOWANCE_SHORT } from "@/lib/face-studio-facts";
import { FREE_VIDEO_FACE_SWAP_SECONDS } from "@/lib/free-tier";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { facestudioProPriceText } from "@/lib/facestudio-pro-price";
import { facestudioVProPriceText, VPRO_ADDS } from "@/lib/facestudio-v-pro-price";

import {
  ProductLandingShell,
  type ProductLandingData,
} from "@/app/components/product-landing-shell";

/** Re-rendered every 10 minutes, so the Black Friday price of Nano FaceStudio Pro comes and goes with the sale. */
export const revalidate = 600;

export const metadata: Metadata = {
  title:
    "Free Unlimited Face Swap App for Windows: Nano FaceSwap",
  description:
    "Nano FaceSwap is a free desktop face swap app for Windows: unlimited photo and video swaps, no watermark, output up to 4K, single or multiple faces, on your own NVIDIA GPU. Free license key, no fees, nothing uploaded.",
  keywords: [
    "Nano FaceSwap",
    "desktop face swap",
    "local face swap",
    "offline face swap",
    "Windows face swap app",
    "face swap NVIDIA",
    "Roop alternative",
    "Roop Unleashed alternative",
    "FaceFusion alternative",
    "Rope alternative",
    "Reactor alternative",
    "Deep-Live-Cam alternative",
    "Akool alternative",
    "DeepSwap alternative",
    "private face swap",
    "no cloud face swap",
  ],
  alternates: { canonical: "/apps/nano-faceswap", languages: hreflangAlternates("https://nanopocket.ai", "/apps/nano-faceswap", TRANSLATED_PAGES["/apps/nano-faceswap"]) },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    title: "Nano FaceSwap — Free Local Desktop Face Swap",
    description:
      "Free local desktop face swap for Windows NVIDIA GPUs. Free license, no per-minute fees, no cloud upload.",
    type: "website",
    url: "https://nanopocket.ai/apps/nano-faceswap",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nano FaceSwap — Free Local Desktop Face Swap",
    description:
      "Free local desktop face swap on a single NVIDIA GPU. No cloud upload.",
  },
};

const data = (): ProductLandingData => ({
  slug: "nano-faceswap",
  productMeta: {
    sku: "NPK-FSW-104",
    mpn: "NPK-FSW-104",
    brand: "NanoPocket",
    url: "https://nanopocket.ai/apps/nano-faceswap",
    image: "https://nanopocket.ai/og-image.jpg",
    category: "Local Desktop Face Swap (Photos & Video)",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Windows 10/11 (NVIDIA CUDA)",
    softwareVersion: "1.0.6",
    releaseDate: "2026-01-12",
    description:
      "Nano FaceSwap — local Windows desktop face-swap for photos and video on a single NVIDIA GPU. Single-face and multi-face swap in one app. Free, with a free license key; no per-minute or per-frame fees, no cloud upload of source media. A local alternative to Roop, FaceFusion, Rope, DeepSwap, DeepFaceLab.",
    offer: {
      price: "0.00",
      priceCurrency: "USD",
      availability: "InStock",
      priceValidUntil: "2027-12-31",
    },
    additionalProperties: [
      { name: "Modes", value: "Single-face swap, multi-face (group) swap" },
      { name: "Media types", value: "Photos and video, in one app" },
      { name: "Output resolution", value: "Keeps the input resolution, up to 4K" },
      { name: "Usage limit", value: "None: no daily cap, no clip-length cap, no watermark" },
      { name: "Identity preservation", value: "Stable across frames in video mode" },
      { name: "GPU runtime", value: "Single NVIDIA GPU (CUDA), Windows 10/11" },
      { name: "Tested GPUs", value: "RTX 30, RTX 40, RTX 50 series" },
      { name: "Data handling", value: "100% local; no upload of source media" },
      { name: "Network requirement", value: "Only for license activation" },
      { name: "License model", value: "Free, machine-bound license key; no per-minute or per-frame fees" },
      { name: "Pro upgrade", value: "Nano FaceStudio Pro: Windows and Apple Silicon Mac, up to 16 faces, batch, head swap, retouching tools" },
    ],
  },
  documentation: {
    lastVerified: "2026-05-29",
    methodology:
      "Identity transfer fidelity is reported as face-recognition cosine similarity between the swap output and the reference identity, measured on the in-house FS-Eval-100 photo set and FS-Vid-Eval-30 video set. Per-photo and per-frame wall-clock measured on RTX 4060 (8 GB VRAM, fp16) and RTX 4070 (12 GB VRAM, fp16) on Windows 11 23H2 driver 553.62.",
    scope: {
      bestFor: [
        "Hobbyists and creators wanting a one-click Windows installer",
        "Single-face swap on social-format photos and videos",
        "Group portraits with up to ~6 faces",
        "Buyers who want a desktop app, not a Python / Gradio script",
        "Users who do not need the batch, head swap and retouching tools of Nano FaceStudio Pro",
      ],
      notRecommendedFor: [
        "Real-time webcam streaming (use Rope-Live)",
        "Apple Silicon Macs (Windows + NVIDIA only in v1.0.6)",
        "Any non-consensual likeness use — explicitly prohibited",
        "Sub-360p source media where landmarks are unreliable",
      ],
    },
    limitations: [
      {
        title: "Profile angles beyond 75° yaw",
        detail:
          "Identity-similarity drops on near-profile shots because the face model is trained on frontal-to-three-quarter views. Re-shoot at ≤60° yaw, or use Head Swap in Nano FaceStudio Pro on photos of one person.",
      },
      {
        title: "Strong motion blur on video",
        detail:
          "Faces blurred for 3+ consecutive frames lose landmark anchors. The output may flicker briefly; trim around the blur or pre-deblur the source.",
      },
      {
        title: "Lighting that differs sharply from the reference",
        detail:
          "Mismatched colour temperature between source and reference can produce a colour cast on the swapped face. Match the reference lighting or grade-correct in post.",
      },
      {
        title: "Apple Silicon is not supported",
        detail:
          "v1.0.6 is Windows + NVIDIA CUDA only. On an Apple Silicon Mac, Nano FaceStudio Pro swaps faces in photos locally (a paid app); Nano FaceStudio Online runs in any browser.",
      },
      {
        title: "Group photos > 6 faces",
        detail:
          "Per-face targeting handles up to 16 detections, but identity-similarity beyond 6 simultaneously-swapped faces is outside the QA matrix and not warranted.",
      },
    ],
    evidence: [
      {
        label: "InsightFace — ArcFace recognition model",
        url: "https://github.com/deepinsight/insightface",
        note: "Reference identity-similarity metric used in QA.",
      },
      {
        label: "FaceFusion (s0md3v) — open-source GAN-based face swap",
        url: "https://github.com/facefusion/facefusion",
        note: "Closely related open-source competitor — referenced for direct comparison.",
      },
      {
        label: "Roop / Rope — Gradio-based desktop face swap projects",
        url: "https://github.com/Hillobar/Rope",
        note: "Closest community-script alternatives — referenced for direct comparison.",
      },
    ],
  },
  hero: {
    eyebrow: "Desktop Face Swap",
    versionChip: "v1.0.6",
    title: "Nano",
    titleAccent: "FaceSwap",
    lead: `Free video face swap for Windows: no watermark, no length limit, up to 4K. Nano FaceSwap swaps one face or several in videos and photos on your own NVIDIA GPU, so nothing is uploaded and there are no per-minute fees; a free NanoPocket account gets the license key. No NVIDIA PC? The online studio works in any browser, with free ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clips that carry a watermark.`,
    parameters: [
      { value: "Single & group", label: "One-face and multi-face swap" },
      {
        value: "Photos + video",
        label: "Same app, both media types",
      },
      {
        value: "Free license",
        label: "No per-minute or per-frame fees",
      },
    ],
    primaryCta: { label: "Download for Windows", href: "/download" },
    secondaryCta: {
      label: "Best quality video: Nano FaceStudio V Pro",
      href: "/apps/nano-facestudio-v-pro",
      variant: "secondary",
    },
  },
  trust: [
    { label: "Single-GPU NVIDIA CUDA" },
    { label: "100% local · no cloud upload" },
    { label: "Free license" },
    { label: "Photos + video in one app" },
  ],
  sections: [
    {
      index: "01",
      eyebrow: "Local NVIDIA GPU",
      title: "One GPU, photos and video.",
      lead: "Nano FaceSwap runs the full identity swap pipeline on a single NVIDIA GPU on Windows 10 or 11, supports both still photos and video clips inside the same desktop app, and does not require a multi-GPU rig or external render farm.",
      bullets: [
        "Single-GPU local inference (CUDA)",
        "Photos and video in the same desktop app",
        "No multi-GPU or render-farm setup required",
        "Offline operation during inference",
      ],
      hint: "Single GPU · Windows 10/11",
    },
    {
      index: "02",
      eyebrow: "When you need more",
      title: "What Nano FaceStudio V Pro adds for video.",
      lead: `Nano FaceSwap stays free for video too. Nano FaceStudio V Pro is the paid video app: ${facestudioVProPriceText()}, no subscription, on a Windows PC with an NVIDIA RTX 20 to 50 series card, nothing uploaded.`,
      bullets: [...VPRO_ADDS],
      hint: `Nano FaceStudio V Pro · ${facestudioVProPriceText({ suffix: "one-time", short: true })} · Windows`,
    },
    {
      index: "03",
      eyebrow: "When you need more",
      title: "What Nano FaceStudio Pro adds for photos.",
      lead: `Nano FaceSwap stays free. For photo work that goes further, Nano FaceStudio Pro is the paid local app: ${facestudioProPriceText()}, no subscription, still on your own computer with nothing uploaded.`,
      bullets: [
        "Runs on Apple Silicon Macs too: one licence covers Windows and Mac",
        "Up to 16 faces found per photo, and batch swaps across a whole folder",
        "Whole-head swap, hair included, on photos of one person",
        "Mask brush, expression edit, skin restore, light and 4x upscale",
        "Photos only: keep free Nano FaceSwap for video",
      ],
      hint: `Nano FaceStudio Pro · ${facestudioProPriceText({ suffix: "one-time", short: true })} · Windows + Mac`,
    },
    {
      index: "04",
      eyebrow: "Single & group swap",
      title: "Swap one face or every face.",
      lead: "The face picker detects every face in the source frame and exposes per-face targeting, so a single subject can be swapped while bystanders remain untouched, or a group portrait can be swapped wholesale with a single click.",
      bullets: [
        "Per-face targeting with a numbered picker",
        "Bystanders left untouched when needed",
        "One-click swap-all for group portraits",
        "Same fidelity on a single face or several",
      ],
      hint: "Per-face control · batch swap",
    },
    {
      index: "05",
      eyebrow: "License protection",
      title: "Product-bound license activation.",
      lead: "Each install activates against a product-bound license that protects the bundled face-swap model weights from redistribution; license activation is the only network handshake the application makes during a session.",
      bullets: [
        "Product-bound license activation",
        "Bundled weights protected from redistribution",
        "License is the only network call",
        "Inference itself is fully offline",
      ],
      hint: "Activation only · offline inference",
    },
    {
      index: "06",
      eyebrow: "Privacy",
      title: "Source media never leaves the disk.",
      lead: "Source photos and videos remain on the user's local drive. There is no cloud upload of source media, no remote proxy generation, and no content-level telemetry; the application is suitable for private, NDA, and editorial work where source media must not leave the machine.",
      bullets: [
        "No cloud upload of source media",
        "No remote proxy generation",
        "No content-level telemetry",
        "Suitable for NDA and editorial work",
      ],
      hint: "Local-only · GDPR-friendly",
    },
    {
      index: "07",
      eyebrow: "How it compares",
      title: "Roop & FaceFusion stack, productised.",
      lead: "Roop, Roop-Unleashed, FaceFusion, Rope, Rope-Live, and Reactor are open-source projects you install with Python and run as scripts or a local web page. Nano FaceSwap is a single Windows installer with a real desktop UI, single-license activation, and no Python environment to maintain.",
      bullets: [
        "Single Windows installer, no pip / conda environment",
        "Desktop UI instead of a Gradio script",
        "Single-license activation, no per-machine recompilation",
        "Runs on one NVIDIA GPU, like the open-source scripts",
      ],
      hint: "vs Roop · vs FaceFusion · vs Rope",
    },
  ],
  faqs: [
    {
      q: "Is there a free video face swap with no watermark and no time limit?",
      a: `Yes, on a Windows PC with an NVIDIA graphics card: Nano FaceSwap is free and swaps faces in videos of any length with no watermark, keeping the resolution up to 4K. It runs on your own GPU, so nothing is uploaded. Online tools, ours included, limit free clips: our ${FACESTUDIO_V_NAME} gives free accounts ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clips with a watermark, in 1080p or 4K.`,
    },
    {
      q: "Is Nano FaceSwap really free? Is there a limit or a watermark?",
      a: "Yes, it is free. There is no daily limit, no limit on video length and no watermark, and photos and videos keep their resolution, up to 4K. You need a free NanoPocket account to get the license key; after activation it runs on your PC.",
    },
    {
      q: "Will it run on my Windows laptop?",
      a: "If the laptop has an NVIDIA discrete GPU (GTX 1660 / RTX 30 / 40 / 50 class) and runs Windows 10 or 11, yes. The pipeline runs on a single GPU; integrated graphics (Intel UHD, AMD Radeon Graphics) are not supported. Apple Silicon is not in v1.0.6.",
    },
    {
      q: "Can I swap faces in a video, not just photos?",
      a: "Yes. The same desktop app handles both still photos and video clips. Identity is tracked across frames so the swapped face stays stable through motion. There is no per-minute charge and no clip-length cap beyond what the GPU can process.",
    },
    {
      q: "Can I swap multiple faces in a group photo?",
      a: "Yes. The face picker detects every face in the frame and exposes per-face targeting, so a single subject can be swapped while bystanders remain untouched, or every face can be swapped in one click.",
    },
    {
      q: "How is this different from Roop or FaceFusion?",
      a: "Roop, Roop-Unleashed, FaceFusion, Rope, Rope-Live, and Reactor are open-source projects: you set up Python and its packages yourself and run them as scripts or a local web page. Nano FaceSwap ships as a single Windows installer with a desktop UI and a free license key. No Python required.",
    },
    {
      q: "Should I get this or Nano FaceStudio Pro?",
      a: `Start with Nano FaceSwap (this app): it is free, does photos and videos up to 4K, with no usage limit and no watermark, on Windows with an NVIDIA GPU. Get Nano FaceStudio Pro, ${facestudioProPriceText({ short: true })}, if you work on a Mac with Apple Silicon, swap many faces or whole folders of photos, want whole-head swaps with the hair, or need the mask, expression, skin, light and 4x upscale tools in the same window. Pro is for photos; keep Nano FaceSwap for video. Both run on your own computer. Nano FaceStudio Online, the browser edition, gives every signed-in NanoPocket account ${DAILY_FREE_FACE_SWAPS} free photo face swap a day and new accounts ${FREE_ALLOWANCE_SHORT}; free photos come out at up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark.`,
    },
    {
      q: "Should I get this or Nano FaceStudio V Pro for video?",
      a: `Start with Nano FaceSwap: it is free and swaps faces in videos of any length up to 4K, with no watermark. Get Nano FaceStudio V Pro, ${facestudioVProPriceText({ short: true })}, if you want Best quality, which also restores and upscales the whole picture; an enhance-only mode that improves a video without swapping; Fix a spot on the finished video; or a queue of up to 50 videos. V Pro needs an NVIDIA RTX 20 series card or newer with 8 GB of video memory.`,
    },
    {
      q: "Do my photos and videos stay private?",
      a: "Yes. Source photos and videos stay on the local disk. There is no cloud upload, no remote proxy generation, and no content-level telemetry. The only network call is a one-time license-activation handshake.",
    },
    {
      q: "Can I use it for marketing campaigns or client work?",
      a: "Yes. The app is free; its license key is machine-bound, and there are no per-minute or per-frame fees. Swapped photos and videos can be used in commercial deliverables under the standard Terms of Use, with the usual subject-consent requirements.",
    },
  ],
  closing: {
    title: "Install Nano FaceSwap.",
    body: "Local desktop face swap for photos and videos on a single NVIDIA GPU. Free, no per-minute fees, source media stays on your disk.",
    primaryCta: { label: "Download for Windows", href: "/download" },
    secondaryCta: {
      label: "See Nano FaceStudio Pro",
      href: "/apps/nano-facestudio-pro",
      variant: "secondary",
    },
  },
});

export default function NanoFaceSwapPage() {
  return <ProductLandingShell data={data()} />;
}
