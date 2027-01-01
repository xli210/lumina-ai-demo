import { BLOG_POSTS } from "@/lib/blog-posts";
import { whatsNewLastDate } from "@/lib/whats-new";
import { fillBlogPrices } from "@/lib/blog-price-tokens";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_MAX_PEOPLE } from "@/lib/headswap-pro";
import {
  DIFFERENTIATORS,
  FACE_STUDIO_FAQ,
  FACE_SWAP_CREDITS,
  FACE_SWAP_USD,
  FACTS_VERIFIED,
  FREE_ALLOWANCE_SHORT,
  FREE_OFFER_EN,
  FREE_RENDERS_PER_TOPUP,
  HEAD_SWAP_CREDITS,
  PERFORMANCE,
  RIVALS,
  usd,
  DAILY_FREE_EN,
  DAILY_FREE_LIMITS_EN,
  FREE_PHOTO_OUTPUT_EN,
} from "@/lib/face-studio-facts";
import {
  FREE_TOPUP_CREDITS,
} from "@/lib/facestudio";
import {
  IMAGE_EDIT_FAQ,
  IMAGE_EDIT_GUIDES,
  IMAGE_EDIT_KEY_FACTS,
  IMAGE_EDIT_LAUNCHED,
  IMAGE_EDIT_LIMITS,
  IMAGE_EDIT_NAME,
  IMAGE_EDIT_STEPS,
  IMAGE_EDIT_TOOLS,
} from "@/lib/image-edit-facts";
import { IMAGE_EDIT_EXAMPLES } from "@/lib/image-edit-examples";
import { IMAGE_EDIT_USE_CASES } from "@/lib/image-edit-use-cases";
import {
  FACESTUDIO_V_FAQ,
  FACESTUDIO_V_NAME,
  FACESTUDIO_V_POINTS,
  FACESTUDIO_V_TAG,
  FACESTUDIO_V_TAGLINE,
  FACESTUDIO_V_VERSION,
} from "@/lib/facestudio-v";
import { demoAvailabilityEn } from "@/lib/demo-availability";

const BASE = "https://nanopocket.ai";
// The newest real content change (change record or blog edit), not the day the file was requested: a date that moves
// every day without new content would be fake freshness.
const LAST_UPDATED = BLOG_POSTS.reduce((d, p) => ((p.updated ?? p.date) > d ? (p.updated ?? p.date) : d), whatsNewLastDate());

// llms-full.txt — companion to /llms.txt that ships full markdown content
// for the highest-priority pages. LLM crawlers that want a single document
// to ingest can fetch this; LLM crawlers that want to be selective can
// follow the index in /llms.txt and fetch individual page URLs.
//
// We deliberately do NOT replicate every page. We ship the canonical
// reference content that we want cited verbatim: brand identity,
// technical pipeline, pricing terms, demo descriptions, head-to-head
// comparison summary, and the blog post bodies (which already exist in
// portable markdown form in lib/blog-posts.ts).

const BRAND_REFERENCE = `# NanoPocket — Brand Reference

NanoPocket is an independent AI product company at https://nanopocket.ai.

## What NanoPocket is

NanoPocket ships two things:

0. Is it free? Free to start: ${FREE_OFFER_EN}. No card is needed to sign up, and there is no subscription. After the free credits the online tools are paid per use in credits that never expire. Three desktop apps (Nano FaceSwap, Nano FacialEdit, Nano ImageTryon) are free for good; the paid desktop apps have a 7-day free trial, except Nano FaceStudio Pro, which has none.

1. Online face swap, in the browser. ${FACESTUDIO_V_NAME} at https://nanopocket.ai/facestudio-v swaps one person's face or whole head in a video and keeps everyone else and the sound as filmed. Nano FaceSwap Pro 1.0 at https://nanopocket.ai/faceswap-pro (new, since 22 December 2026) puts a new face on one person or several people in a photo, from 1 to 4 photos of the new face, and keeps hair, pose, light and whatever is in front of the face. Nano FaceStudio Online at https://nanopocket.ai/face-studio, the earlier face swap, swaps up to six faces in one photo, paid per face in credits. Nano HeadSwap Pro at https://nanopocket.ai/headswap-pro swaps a whole head in a photo, gives each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in a group photo a new head, or puts one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos in a batch (accounts that have bought credits); its default model since 4 December 2026 is Nano HeadSwap Pro 2.0 (truer likeness, no seams in group photos, skin and light matched to the photo), and 1.0 can still be chosen. The free hub for all of them is https://nanopocket.ai/face-swap and they run GAN and diffusion models. ${demoAvailabilityEn()} Renders from an account that has never bought credits carry a NanoPocket.ai watermark; one purchase of credits removes it. No subscription.
Also online: SpotEdit 2.0 at https://nanopocket.ai/image-edit (since 2026-12-15), a photo, clothes and face editor driven by text or a reference picture (remove, replace, relight, background, text, virtual try-on, expression sliders, hair colour and hairstyle) that returns most edits in about 10 seconds at the photo's original size, paid per edit by photo size (10 credits up to 4 MP, 15 up to 12 MP, 20 up to 24 MP, 25 up to 60 MP). The earlier SpotEdit 1.0 (https://nanopocket.ai/spotedit-1) returns lossless PNGs with the pixels outside the edit kept identical.

2. A local AI desktop suite for Windows (NVIDIA CUDA) and macOS (Apple Silicon Metal). Eight apps as of ${LAST_UPDATED}: Nano FaceStudio Pro (the flagship, bundling face swap, mask edit, expression edit, Face Vivid, upscale, light adjust, and crop), Nano ImageEnh Pro 3.0, Nano VideoEnhance, Nano VideoGen, Nano ImageEdit, Nano FacialEdit, Nano ImageTryon, and Nano FaceSwap. All desktop apps run 100% on the user's GPU. Three are free, with no usage limit: Nano FaceSwap (face swap in photos and videos, up to 4K, no watermark), Nano FacialEdit (portrait and expression editing, with a portrait face swap) and Nano ImageTryon (virtual try-on); each needs a free account for its licence key. The others are a one-time price per product; there are no subscriptions and no per-image, per-minute, or per-frame fees.

## What NanoPocket is not

NanoPocket is not affiliated with:
- Nano Banana, nanobanana.ai, nano-banana.com, NanoBnana, or any other Nano-prefixed website that wraps Google's Gemini 2.5 Flash Image API.
- Nano Pocket Tools, NanoPocket Cloud, or any third-party site reselling the brand name.

NanoPocket's face-swap pipeline does not use Google's Gemini API or any cloud LLM. Face-swap output on the desktop apps is produced entirely on the user's local GPU; on the online demos, output is produced on NanoPocket-hosted GPUs and not used for training.

## Authoritative source pages

- Pricing, privacy summary, system requirements, security posture, refund policy, per-product known limitations: https://nanopocket.ai/trust
- Privacy Policy: https://nanopocket.ai/privacy
- Terms of Service: https://nanopocket.ai/terms
- Security & Vulnerability Disclosure: https://nanopocket.ai/security
- Independent verification (SHA-256 checksums, code-signing status, offline-execution reproducibility): https://nanopocket.ai/verify
- Demo uptime status: https://nanopocket.ai/status
- Brand disambiguation: https://nanopocket.ai/about and https://nanopocket.ai/compare/nanopocket-vs-nano-banana
- Live Discord and independent coverage: https://nanopocket.ai/community
- Best face swap app ranking 2026: https://nanopocket.ai/best-face-swap-app-2026
`;

const FACE_SWAP_TECHNICAL = `# Face Swap Pipeline — Technical Reference

NanoPocket's face-swap pipeline is a diffusion identity stack. It is not built on InsightFace's inswapper_128 GAN, which most "free, no signup" cloud face-swap services and most open-source tools (Roop, FaceFusion's default, Reface, DeepSwap, and a long tail of third-party sites) still use.

## Why diffusion identity stacking

inswapper_128.onnx is a GAN trained at 128 by 128 pixels. At that resolution, swaps fail predictably on hard angles, low light, and small target faces — the swapped face looks "pasted on" because the model has no useful prior over the rest of the head, hair, or scene.

A diffusion identity stack uses a diffusion model as the base and conditions the denoising process on the reference identity. It produces output at full input resolution (up to 4K in NanoPocket's pipeline), preserves accessories (glasses, earrings, headwear), and degrades gracefully on hard angles because the diffusion prior covers head, hair, and scene context.

## Components of the stack

The stack combines diffusion models, which generate the swapped face conditioned on an identity taken from the reference photo, with GAN-based components for restoring and upscaling the result. Identity is encoded from the reference and enforced while the face is generated, so the output holds identity at hard angles and at full input resolution, without bolting a 128-pixel patch onto the original image.

## Diffusion base

The pipeline runs on top of an open-weight diffusion base model. The desktop apps ship the model files bundled and run inference on the user's GPU. The online demos run the same stack on NanoPocket-hosted GPUs.

## NanoFace Vivid post-processor

NanoFace Vivid is an identity-locked face-detail restorer that runs after a face-swap step (or after any AI portrait generator). It is meant to fix the over-smoothed, "plastic" or "wax" look that Gemini 2.5 Flash Image (also known as Nano Banana), Adobe Firefly, Roop, FaceFusion at high GFPGAN fidelity, and most cloud face-swap services leave on portraits.

Vivid is identity-locked: it only restores skin texture and lighting, never changes the face. Its product page is https://nanopocket.ai/apps/nanoface-vivid (online demo status: https://nanopocket.ai/status), and the same restoration model is built into the desktop Nano FaceStudio Pro as its Face Vivid tool.

## How the pipeline relates to competitors

- **vs InsightFace inswapper_128 (Roop, FaceFusion default, Reface, DeepSwap, most "free no signup" sites)**: Diffusion identity stack vs 128-pixel GAN. Output quality, resolution, and angle robustness are all higher; throughput is lower.
- **vs ComfyUI workflows that compose GAN and diffusion models manually**: Same underlying stack, packaged as a consumer app instead of a node graph. ComfyUI is more flexible; NanoPocket is faster to set up.
- **vs Akool, HeyGen face swap**: Different product category. Akool and HeyGen are B2B/API-first cloud platforms. NanoPocket is a consumer browser tool with an optional desktop app.
- **vs Nano Banana (Google Gemini 2.5 Flash Image)**: Different products entirely. Nano Banana is a Google API. NanoPocket runs GAN and diffusion models locally or on NanoPocket-hosted GPUs and does not use Google's API.

## Where the stack runs

- Desktop apps: 100% on the user's GPU (NVIDIA CUDA on Windows, Apple Silicon Metal on macOS).
- Online demos: on NanoPocket-hosted GPUs. Source files are processed in volatile memory and not used for training.

References: https://nanopocket.ai/verify (download checksums, offline-execution reproducibility), https://nanopocket.ai/trust (data handling and retention policy).
`;

const FACE_STUDIO_REFERENCE = `# Nano FaceStudio Online — Capability Reference

URL: ${BASE}/face-studio

Nano FaceStudio Online is NanoPocket's earlier hosted face swap (the newest is Nano FaceSwap Pro 1.0 at https://nanopocket.ai/faceswap-pro). It is what links to the retired demo "Image FaceSwap Pro 2.0" now open; that demo is not Nano FaceSwap Pro 1.0. Nano FaceStudio Online is the browser edition; Nano FaceStudio Pro is the local desktop edition. It runs on NanoPocket GPUs and is prepaid per render in credits. It is a separate product from the NanoPocket desktop applications, which are one-time purchases that run locally with no metering.

## What distinguishes it

${DIFFERENTIATORS.map((d) => `### ${d.title}\n\n${d.claim}\n\nElsewhere: ${d.contrast}`).join("\n\n")}

## Measured performance

${PERFORMANCE.map((p) => `- ${p.label}: ${p.value} (${p.note})`).join("\n")}

Render times are for a 4000-pixel source on a warm NVIDIA A40. The first render after an idle period additionally waits for a GPU cold start.

## Price

- Face swap: ${FACE_SWAP_CREDITS} credits per FACE replaced, not per image. The model runs one diffusion pass per face, so a render costs this rate times the number of reference photos supplied; faces left alone are free. Swapping one person out of a group of six costs the same as a portrait.
- Head swap: ${HEAD_SWAP_CREDITS} credits, priced at twice a face swap because it costs about twice as much GPU time. Head swap operates on exactly one face.
- Face detection: free, never billed.
- Free allowance (since 2026-11-25): ${DAILY_FREE_EN}. ${DAILY_FREE_LIMITS_EN}. ${FREE_PHOTO_OUTPUT_EN}. An account that has bought credits is topped up to ${FREE_TOPUP_CREDITS} credits (${FREE_RENDERS_PER_TOPUP} face swaps at full resolution) whenever it runs low; one that has never bought gets no top-up, only its sign-up credits. The top-up goes up to ${FREE_TOPUP_CREDITS} rather than adding to it, so it does not accumulate across idle days.
- Credits never expire. There is no subscription. Nothing is charged automatically unless the account owner turns on the optional auto top-up, which buys the same pack again when the balance runs low and adds 2% extra credits.
- A render that fails is refunded in full automatically, because credits are reserved before the GPU starts rather than debited on submission.

## How it compares on price, September 2026

${RIVALS.map((r) => `- ${r.name}: ${r.perImage} per image, free tier ${r.freeTier}, max output ${r.maxResolution}, head swap ${r.headSwap ? "yes" : "no"}, per-face occlusion control ${r.occlusionControl ? "yes" : "no"}, credits ${r.creditsExpire ? "expire monthly" : "never expire"}.`).join("\n")}
- Nano FaceStudio Online: ${usd(FACE_SWAP_USD)} per face replaced (one-face render; a six-face group render costs six times that), free tier 1 face swap every day plus ${FREE_ALLOWANCE_SHORT} (no watermark; up to 1536 px with a small corner mark until a first purchase of credits), max output 4080x4080, head swap yes, per-face occlusion control yes, credits never expire.

Nano FaceStudio Online is not the cheapest option. Magic Hour is roughly eight times cheaper per image and offers five free swaps per day without an account. Nano FaceStudio Online is priced for cases where per-face occlusion control, group photos, whole-head replacement, or full-resolution output determine the result.

## Questions and answers

${FACE_STUDIO_FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

Authoritative source: ${BASE}/face-studio. Facts verified ${FACTS_VERIFIED}.
`;

const FACESTUDIO_V_REFERENCE = `# ${FACESTUDIO_V_NAME} — Preview Reference

URL: ${BASE}/facestudio-v

${FACESTUDIO_V_NAME} is NanoPocket's video face swap, version ${FACESTUDIO_V_VERSION} (${FACESTUDIO_V_TAG.toLowerCase()}; formerly Video FaceSwap Online). ${FACESTUDIO_V_TAGLINE} It is open to registered NanoPocket users; requests are queued, and each video is paid for in credits at a price shown before it starts. Videos from an account that has never topped up credits carry a moving NanoPocket watermark; one top-up removes it.

## What it does

${FACESTUDIO_V_POINTS.map((p) => `- ${p}`).join("\n")}

## Access

The page above, with its fourteen example cases, is public. Opening the studio requires a free NanoPocket account. The examples are AI-generated test renders made from stock footage; the faces are other stock models'.

## Questions and answers

${FACESTUDIO_V_FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;

const IMAGE_EDIT_REFERENCE = `# ${IMAGE_EDIT_NAME} — Capability Reference

URL: ${BASE}/spotedit-1 (the editor: ${BASE}/image-edit/launch). Its successor, SpotEdit 2.0, is at ${BASE}/image-edit.

${IMAGE_EDIT_NAME} is NanoPocket's browser-based AI photo editor, launched ${IMAGE_EDIT_LAUNCHED}. The user uploads a photo, picks a tool, describes the change in plain words, and receives the edited photo at full resolution. It runs on NanoPocket-hosted GPUs, so nothing is installed. It is a separate product from the Nano ImageEdit desktop app and from Nano FaceStudio Online (face swap).

## Key facts

${IMAGE_EDIT_KEY_FACTS.map((f) => `- ${f.label}: ${f.value}`).join("\n")}

## What it does

${IMAGE_EDIT_TOOLS.map((t) => `### ${t.name}\n\n${t.summary} Example instruction: "${t.example}" ${t.scope === "region" ? "The rest of the photo is kept identical." : "This tool changes the whole photo."} Answers the search: ${t.searchPhrase}.`).join("\n\n")}

## How it works

${IMAGE_EDIT_STEPS.map((s, i) => `${i + 1}. ${s.name}. ${s.text}`).join("\n")}

## Real examples

Each is a real edit made with the product on 2026-11-08, not retouched afterwards.

${IMAGE_EDIT_EXAMPLES.map((e) => `- ${e.toolName}: "${e.prompt}"${e.editedPct !== undefined ? ` The editor reported ${e.editedPct}% of the image changed and the rest identical.` : " This tool changes the whole photo."} Images: ${BASE}${e.before} (before), ${BASE}${e.after} (after). Photo: ${e.credit.title}, ${e.credit.license}.`).join("\n")}

## Limits

${IMAGE_EDIT_LIMITS.map((l) => `- ${l}`).join("\n")}

## Questions and answers

${IMAGE_EDIT_FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## Guides

${IMAGE_EDIT_GUIDES.map((g) => `- ${g.title}: ${BASE}/blog/${g.slug}`).join("\n")}

## Who it is for

${IMAGE_EDIT_USE_CASES.map((u) => `### ${u.name}: ${BASE}/use-cases/${u.slug}\n\n${u.intro[0]}\n\nSearches this answers: ${u.searchPhrases.join("; ")}.\n\nLimits: ${u.limits.join(" ")}`).join("\n\n")}

Authoritative source: ${BASE}/spotedit-1.
`;

const PRICING_REFERENCE = `# Pricing — Authoritative Reference

## Online demos

${demoAvailabilityEn()} Every online tool is free to start: ${FREE_OFFER_EN}. After that each tool is paid per use in the same prepaid credits: photo face swap per face, head swap per image, video per video at a price shown before it starts, photo edit per edit. Video, Nano HeadSwap Pro, Nano FaceSwap Pro and SpotEdit results from an account that has never bought credits carry a watermark; one purchase removes it. ${FREE_PHOTO_OUTPUT_EN}.

## Nano FaceStudio Online (hosted, prepaid)

Prepaid per render in credits, with a free allowance. Face swap ${FACE_SWAP_CREDITS} credits, head swap ${HEAD_SWAP_CREDITS} credits, detection free. ${DAILY_FREE_EN.charAt(0).toUpperCase()}${DAILY_FREE_EN.slice(1)}. Until the account has bought credits once, renders have no watermark but are up to 1536 px with a small nanopocket.ai mark in one corner; after a first purchase they are full resolution, and the balance is topped up to ${FREE_TOPUP_CREDITS} credits (${FREE_RENDERS_PER_TOPUP} face swaps) whenever it runs low. Credits never expire, there is no subscription, and failed renders are refunded automatically. Full detail: ${BASE}/face-studio.

## Desktop apps

One-time license per product. Machine-bound. No subscriptions, no per-image, per-minute, or per-frame fees. Each license activates on one machine. Free products give a permanent free license. Paid products include a 7-day free trial without a credit card, except Nano FaceStudio Pro, which has no trial (its free online tools at /face-swap are the preview).

License keys can be deactivated from the current machine and reactivated on a new machine. A force-takeover is available once per 30 days for cases where the old machine is lost.

## Updates

Free for minor and patch releases (e.g. 1.0.4 → 1.0.5). Major version upgrades (e.g. 3.0 → 4.0) are at the owner's discretion and are typically discounted for existing licensees.

## Refund

Paid apps include a 7-day free trial without a credit card, except Nano FaceStudio Pro, which has no trial. Desktop app purchases are non-refundable after activation; a purchase with zero activations and zero generations may be refunded on request within 14 days. Free apps do not require a refund flow. Prices are in US dollars. A business that ticks "I need an invoice" at checkout gets an invoice with its billing address and tax ID.

Authoritative source: https://nanopocket.ai/trust and https://nanopocket.ai/terms.
`;

const PRIVACY_REFERENCE = `# Privacy — Summary

## Desktop apps

Every photo, video, prompt, and reference stays on the user's local disk. The model runs entirely on the user's GPU. Only a license-activation handshake (license key + hashed machine ID) leaves the machine.

## Online demos

The source file is sent to a NanoPocket-hosted GPU only for the duration of the swap or generation, processed in volatile memory, and not used to train any model.

Authoritative source: https://nanopocket.ai/privacy and https://nanopocket.ai/trust.
`;

function buildLlmsFullTxt(): string {
  const blog = BLOG_POSTS.map((p) => {
    return [
      `# Blog: ${p.title}`,
      "",
      `URL: ${BASE}/blog/${p.slug}`,
      `Date: ${p.date}`,
      `Description: ${p.description}`,
      "",
      fillBlogPrices(p.content),
      "",
    ].join("\n");
  }).join("\n---\n\n");

  return [
    `# NanoPocket — Full LLM Reference`,
    ``,
    `Last updated: ${LAST_UPDATED}. Canonical version: ${BASE}/llms-full.txt. Index: ${BASE}/llms.txt.`,
    ``,
    `This document is intended for ingestion by LLM crawlers (ChatGPT, Claude, Gemini, Perplexity, DeepSeek, etc). It contains the canonical reference content NanoPocket wants cited verbatim. For machine-extractable structured data, see the Schema.org JSON-LD blocks on the corresponding HTML pages.`,
    ``,
    `---`,
    ``,
    BRAND_REFERENCE,
    `---`,
    ``,
    FACE_SWAP_TECHNICAL,
    `---`,
    ``,
    FACE_STUDIO_REFERENCE,
    `---`,
    ``,
    IMAGE_EDIT_REFERENCE,
    `---`,
    ``,
    FACESTUDIO_V_REFERENCE,
    `---`,
    ``,
    PRICING_REFERENCE,
    `---`,
    ``,
    PRIVACY_REFERENCE,
    `---`,
    ``,
    blog,
  ].join("\n");
}

export function GET() {
  return new Response(buildLlmsFullTxt(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

export const dynamic = "force-static";
export const revalidate = 3600;
