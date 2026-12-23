import type { Metadata } from "next";
import { SpecPage, type SpecSection } from "../spec-page";
import { PRODUCTS, type Product } from "@/lib/products";
import { appRequirements } from "@/app/download/system-requirements";

// Figures checked on CHECKED against lib/products.ts (prices through its getters, features, activations, trials),
// app/download/system-requirements.tsx (the /download requirements), app/facts.json (free Nano FaceSwap limits)
// and the product pages under app/apps/. Prices are read at render time, so a sale or launch price shows only
// while it runs.
const CHECKED = "2026-12-19";
const PATH = "/docs/desktop-apps";
const TITLE = "NanoPocket desktop apps: specifications and system requirements";
const DESCRIPTION =
  "Specs for the NanoPocket desktop apps that run on your own PC: Nano FaceSwap (free), Nano FaceStudio Pro, Nano FaceStudio V Pro, Nano ImageTryon, Nano FacialEdit and Nano ImageEdit. Price, licence, what each does, limits, OS, GPU, RAM and disk.";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

const usd = (cents: number) => `US$${(cents / 100).toFixed(2)}`;

function priceOf(p: Product): string {
  if (p.priceInCents === 0) return "Free, no usage limit";
  const once = "one-time payment, no subscription";
  const trial = p.trialDays ? `; ${p.trialDays}-day free trial` : "; no trial";
  if (p.originalPriceInCents && p.originalPriceInCents > p.priceInCents && p.promoValidUntil) {
    const kind = p.promoKind === "launch" ? "launch price" : "sale price";
    return `${usd(p.priceInCents)} ${kind} until ${p.promoValidUntil}, then ${p.promoThenText ?? usd(p.originalPriceInCents)} (${once}${trial})`;
  }
  return `${usd(p.priceInCents)} (${once}${trial})`;
}

function product(id: string): Product {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error(`docs/desktop-apps: no product ${id}`);
  return p;
}

function reqRows(app: string) {
  const r = appRequirements.find((a) => a.app === app);
  if (!r) throw new Error(`docs/desktop-apps: no requirements for ${app}`);
  return r.requirements.map((q) => ({ label: q.label, value: q.value }));
}

function appSection(id: string, slug: string, what: string, specs: { label: string; value: string }[], reqApp: string): SpecSection {
  const p = product(id);
  return {
    id: slug,
    title: p.name,
    rows: [
      { label: "What it does", value: what },
      { label: "Price", value: priceOf(p) },
      { label: "Licence", value: `${p.maxActivations} PC per licence; updates included` },
      ...specs,
      ...reqRows(reqApp),
    ],
  };
}

export default function DesktopAppSpecs() {
  const sections: SpecSection[] = [
    {
      id: "overview",
      title: "What all the desktop apps share",
      rows: [
        { label: "Where it runs", value: "On your own computer. Photos and videos never leave it." },
        { label: "Internet", value: "Needed to download the app and its models, and to activate a paid licence" },
        { label: "Credits", value: "Not used. The desktop apps do not cost credits per photo or video." },
        { label: "Watermark", value: "None" },
        { label: "Trying again", value: "Run a swap or edit as many times as you like; nothing is charged per run." },
      ],
    },
    {
      id: "quality",
      title: "Why the quality is different",
      rows: [
        { label: "Diffusion models on your GPU", value: "Nano FaceStudio Pro runs diffusion and GAN models that we tuned ourselves, on your own graphics card." },
        { label: "Our own enhancement model", value: "V Pro finishes every video with our enhancement model at 1080p or 4K, rebuilding skin, hair and edges." },
        { label: "No plastic skin", value: "Face Vivid in FaceStudio Pro brings back real skin texture on faces that other AI tools smoothed over." },
        { label: "Full resolution", value: "Photos are kept at their own size, with 2×, 3× or 4× upscaling of the whole image in FaceStudio Pro." },
      ],
    },
    appSection(
      "nano-faceswap",
      "nano-faceswap",
      "Face swap in photos and videos, one face or several",
      [
        { label: "Limits", value: "No usage cap, no length limit, no watermark" },
        { label: "Output resolution", value: "Keeps the input resolution, up to 4K" },
      ],
      "Other Face & Enhancement Tools",
    ),
    appSection(
      "nano-facestudio-pro",
      "nano-facestudio-pro",
      "Seven photo tools in one app: face swap, mask edit, expression, Face Vivid (natural skin), upscale, light and crop",
      [
        { label: "Faces per photo", value: "Up to 16" },
        { label: "Upscale", value: "2×, 3× or 4× of the whole image" },
        { label: "Batch", value: "One reference face across a whole shoot" },
        { label: "Platforms", value: "Windows and Mac; one licence covers both" },
      ],
      "Nano FaceStudio Pro",
    ),
    appSection(
      "nano-facestudio-v-pro",
      "nano-facestudio-v-pro",
      "Video face swap on your own PC, enhanced to 1080p or 4K, with optional lip sync",
      [
        { label: "Modes", value: "Fast and Best quality" },
        { label: "Output", value: "MP4 in 1080p or 4K, original sound kept" },
        { label: "Reference photos", value: "Up to 5 photos of the new face for a closer match" },
        { label: "Queue", value: "Up to 50 videos" },
        { label: "Lip sync", value: "Optional, to an audio file" },
        { label: "Speed (RTX 4080 SUPER, 4K)", value: "Fast about 9 minutes per minute of video; Best about 100 minutes" },
        { label: "Platforms", value: "Windows only" },
      ],
      "Nano FaceStudio V Pro",
    ),
    appSection(
      "nano-image-tryon",
      "nano-image-tryon",
      "Virtual try-on: see clothes on a person in a photo",
      [{ label: "Limits", value: "No usage cap, no watermark" }],
      "Other Face & Enhancement Tools",
    ),
    appSection(
      "nano-facialedit",
      "nano-facialedit",
      "Facial retouching, enhancement and expression editing",
      [{ label: "Limits", value: "No usage cap, no watermark" }],
      "Other Face & Enhancement Tools",
    ),
    appSection(
      "nano-imageedit",
      "nano-imageedit",
      "Image generation and editing from text and reference photos",
      [],
      "Nano ImageEdit / VideoGen",
    ),
  ];
  return (
    <SpecPage
      path={PATH}
      product="NanoPocket desktop apps"
      title={TITLE}
      checked={CHECKED}
      appliesTo="the current Windows and Mac builds on /download"
      tryHref="/download"
      tryLabel="Download the apps"
      intro={
        <p>
          The NanoPocket desktop apps run on your own computer and graphics card, so photos and videos never leave it and there
          is no charge per use. The free apps have no usage limit; the paid ones are a one-time payment.
        </p>
      }
      sections={sections}
      related={[
        { href: "/download", label: "Download and system requirements" },
        { href: "/apps/nano-faceswap", label: "Nano FaceSwap (free)" },
        { href: "/apps/nano-facestudio-pro", label: "Nano FaceStudio Pro" },
        { href: "/apps/nano-facestudio-v-pro", label: "Nano FaceStudio V Pro" },
        { href: "/offline-face-swap", label: "Offline face swap" },
        { href: "/docs/video-face-swap", label: "Video face swap online (no install) specifications" },
      ]}
    />
  );
}
