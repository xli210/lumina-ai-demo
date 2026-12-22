import type { Metadata } from "next";
import { SpecPage, CREDIT_LINE } from "../spec-page";
import {
  FACESTUDIO_V_NAME,
  FACESTUDIO_V_VERSION,
  FACESTUDIO_V_MAX_SECONDS,
  FACESTUDIO_V_FAST_10S_CREDITS,
  FACESTUDIO_V_NEO_TIME_10S,
  FACESTUDIO_V_NEO_LIKENESS,
  FACESTUDIO_V_LAUNCH,
} from "@/lib/facestudio-v";
import {
  VIDEO_OUTPUT_SIZES,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
} from "@/lib/free-tier";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";

// Same figures as /video-head-swap (re-run of 28 earlier failed head swaps, 2026-12-18).
const HEAD_RETRY = { total: 28, oldFixed: 3, newFixed: 12 };

// Figures checked on CHECKED against: lib/facestudio-v.ts, lib/free-tier.ts, the studio's limits in
// Matrix/swap_pipelines (STUDIO_MAX_UPLOAD_MB public default 200, media.MAX_SIDE 1920, media.MAX_FPS 30,
// accepted file types in ui/public.html), the head swap table on /video-head-swap, app/facts.json
// (add-on prices) and the privacy policy's retention line.
const CHECKED = "2026-12-19";
const PATH = "/docs/video-face-swap";
const TITLE = `${FACESTUDIO_V_NAME} specifications`;
const DESCRIPTION =
  "Video face swap and video head swap specs: clip length, 1080p or 4K output, 30 fps, original audio kept, supported files, upload size, credits per clip, free vs paid, processing time and file retention.";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

const S = FACESTUDIO_V_MAX_SECONDS;

export default function VideoFaceSwapSpecs() {
  return (
    <SpecPage
      path={PATH}
      product={FACESTUDIO_V_NAME}
      title={TITLE}
      checked={CHECKED}
      appliesTo={`version ${FACESTUDIO_V_VERSION}, in the browser at nanopocket.ai`}
      tryHref={FACESTUDIO_V_LAUNCH}
      tryLabel="Open the video studio"
      intro={
        <p>
          {FACESTUDIO_V_NAME} replaces one person&apos;s face, or their whole head with hair, in a video you upload, using one
          photo of the new face. The body, clothes, background and original sound stay as filmed. It runs in the browser; there is
          nothing to install. The figures below are the limits the studio enforces.
        </p>
      }
      sections={[
        {
          id: "quality",
          title: "Why the quality is different",
          rows: [
            { label: "Diffusion models, tuned in-house", value: "Neo (Best quality) and both Headswap modes are diffusion models that we trained and tuned ourselves: they draw the face or head again from your photo in every frame, instead of pasting a small low-resolution face on top. Fast is the quick option, finished by the same enhancement model." },
            { label: "Our own enhancement model", value: "Every video is finished by our own enhancement model at 1080p or 4K: skin pores, fine hair and edges are rebuilt, not just enlarged." },
            { label: "No pasted-on look", value: <>Because the face is drawn into the frame rather than stuck on top, it takes the scene&apos;s light, grain and skin texture. <a href="/realistic-video-face-swap" className="text-primary hover:underline">Why face swaps look pasted on</a></> },
            { label: "Measured likeness", value: `Neo raised likeness to the photo from ${FACESTUDIO_V_NEO_LIKENESS.before} to ${FACESTUDIO_V_NEO_LIKENESS.neo} (face-recognition score, same clips, our previous engine vs Neo).` },
            { label: "Measured skin detail", value: <>In our skin test, Neo kept about as much fine skin detail as the original clip at 1080p. <a href="/data/face-swap-skin-test" className="text-primary hover:underline">Method and full-size results</a></> },
            { label: "Whole head with hair", value: "Headswap modes replace face, hair and head shape together, which face-only tools cannot." },
          ],
        },
        {
          id: "modes",
          title: "Modes",
          rows: [
            { label: "Fast", value: "Face swap. The quickest and lowest-cost mode; about 3 times faster since 22 December 2026, at the same credits." },
            { label: "Neo (Best quality)", value: "Face swap with the closest likeness to the photo. Slower and costs more than Fast." },
            { label: "Headswap Fast", value: "Replaces the whole head: face, hair and head shape." },
            { label: "Headswap Best", value: "Whole-head swap with more detail than Headswap Fast. Slower." },
          ],
        },
        {
          id: "length-resolution",
          title: "Length, resolution and audio",
          rows: [
            { label: "Longest clip, face swap", value: `${S.full} seconds (Fast and Neo)` },
            { label: "Longest clip, head swap", value: `${S.head} seconds (Headswap Fast and Headswap Best)` },
            { label: "Accounts that have never added credits", value: `${S.free} seconds for a face swap, ${S.headFree} seconds for a head swap` },
            { label: "Output resolution", value: `${VIDEO_OUTPUT_SIZES.join(" or ")}, chosen for each video. 4K costs twice as much as 1080p.` },
            { label: "Output format", value: "MP4" },
            { label: "Frame rate", value: "Up to 30 fps. A clip filmed at a higher rate is converted to 30 fps when it is uploaded." },
            { label: "Audio", value: "The original soundtrack is kept: voice, music and sound effects." },
            { label: "People per video", value: "One. In a clip with several people, you choose which one to swap." },
          ],
        },
        {
          id: "inputs",
          title: "Supported inputs",
          rows: [
            { label: "Video files", value: "MP4, MOV, WebM, MKV, AVI, M4V, WMV, FLV, MPG/MPEG, 3GP, TS/MTS/M2TS" },
            { label: "Video upload size", value: "Up to 200 MB per video" },
            { label: "Face photo", value: "One photo: JPG, PNG, WebP, HEIC/HEIF, AVIF, JFIF, TIFF, BMP or GIF" },
            { label: "Best face photo", value: "Front-facing, sharp, evenly lit, one person, no sunglasses or hands over the face." },
          ],
        },
        {
          id: "credits",
          title: "Credits per video",
          rows: [
            { label: "How the price is set", value: "From the mode, output size, clip length and frame count. The studio shows the price before you start." },
            { label: "Fast, 10 s at 1080p", value: `About ${FACESTUDIO_V_FAST_10S_CREDITS} credits` },
            { label: "Neo (Best quality)", value: "More than Fast; shown before you start" },
            { label: "Headswap Best / Fast at 1080p", value: "5 s: 149 / 102 credits · 10 s: 218 / 143 · 12 s: 245 / 159" },
            { label: "3 s head swap, account that has never added credits", value: `${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} credits (Best) / ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits (Fast)` },
            { label: "4K", value: "Twice the 1080p price" },
            { label: "Failed or cancelled video", value: "Credits returned automatically" },
          ],
          note: `${CREDIT_LINE} Head swap prices are for one person at 30 fps.`,
        },
        {
          id: "when-it-goes-wrong",
          title: "When a swap goes wrong",
          rows: [
            { label: "Head swap brings back the original person", value: `It tries again on its own. A likeness check looks at every head swap; if the face is the original person's or unlike your photo, the head is redrawn a different way and the closer version is kept. No extra credits. In a re-run of ${HEAD_RETRY.total} earlier failed head swaps, ${HEAD_RETRY.newFixed} passed with this retry and ${HEAD_RETRY.oldFixed} with the old one.` },
            { label: "Glitches when the head turns, glasses flicker", value: <>Glitch fix. In our test clip with glasses, flicker during the head turn fell to 41% of plain Fast. Fast mode, accounts that have added credits; +20% of the swap&apos;s credits, at least 10, and credits back if it was not applied. <a href="/facestudio-v#glitchfix" className="text-primary hover:underline">See the side-by-side</a></> },
            { label: "Mouth does not match the words", value: <>Mouth fix redraws the mouth to match the sound. All four modes, one person. Charged only for the frames it changes: at least 20 credits, about 24 per 10 seconds. <a href="/fix-lip-sync-after-face-swap" className="text-primary hover:underline">How it works</a></> },
            { label: "Face small or far from the camera", value: "Sharper face (head swaps) draws the face again at full output size. +20%, at least 10 credits; credits back if it was not applied." },
            { label: "Two people of the same size", value: "The studio asks you which one to swap instead of guessing." },
            { label: "The render fails or you cancel it", value: "Credits returned automatically, in full." },
            { label: "You close the page", value: "The video keeps rendering and waits in My videos." },
            { label: "Head turned too far", value: "Those frames stay as filmed rather than showing a broken face." },
          ],
          note: "No tool gets every video right; a sharp, front-facing photo, with the hair visible for head swaps, helps most.",
        },
        {
          id: "free-paid",
          title: "Free and paid accounts",
          rows: [
            { label: "Free start", value: `${SIGNUP_GRANT_CREDITS} credits at sign-up, once per person and device` },
            { label: "Watermark", value: "Videos from an account that has never added credits carry a slowly moving, semi-transparent NanoPocket mark. Adding credits once removes it from later videos." },
            { label: "Clip length", value: `Free: ${S.free} s face swap, ${S.headFree} s head swap. After adding credits: ${S.full} s and ${S.head} s.` },
            { label: "Queue", value: "Accounts that have added credits go ahead of free accounts." },
            { label: "Subscription", value: "None. Credits are prepaid and never expire." },
          ],
        },
        {
          id: "time",
          title: "Processing time",
          rows: [
            { label: "Neo, 10 s at 1080p", value: FACESTUDIO_V_NEO_TIME_10S },
            { label: "Headswap Best", value: "81–95 s per 100 frames" },
            { label: "Headswap Fast", value: "42–60 s per 100 frames" },
            { label: "Closing the page", value: "The video keeps rendering; it waits in My videos." },
          ],
          note: "Times are measured on our GPUs and grow when many videos are waiting.",
        },
        {
          id: "privacy",
          title: "Privacy and file retention",
          rows: [
            { label: "Uploads", value: "Deleted within 24 hours" },
            { label: "Finished videos", value: "Deleted 24 hours after they are made, or 7 days after for accounts that have added credits" },
            { label: "Training", value: "Uploads are not used to train models" },
            { label: "Consent", value: "The studio asks you to confirm you have the right to use the face before it starts." },
          ],
        },
        {
          id: "limits",
          title: "Known limits",
          bullets: [
            "Frames where the head turns beyond the usable angle stay as filmed.",
            "When two people are equally prominent, the studio asks you to choose instead of guessing.",
          ],
        },
      ]}
      related={[
        { href: "/video-face-swap", label: "Video face swap: overview and examples" },
        { href: "/video-head-swap", label: "Video head swap: Headswap Best vs Headswap Fast" },
        { href: "/docs/desktop-apps", label: "Nano FaceStudio V Pro: the same on your own PC, longer videos" },
        { href: "/credits", label: "Credit packs" },
        { href: "/privacy", label: "Privacy policy" },
      ]}
    />
  );
}
