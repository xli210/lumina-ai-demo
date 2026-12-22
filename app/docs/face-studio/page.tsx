import type { Metadata } from "next";
import { SpecPage, CREDIT_LINE } from "../spec-page";
import { FACE_STUDIO_NAME, FACE_STUDIO_URL, PERFORMANCE } from "@/lib/face-studio-facts";
import { FACESTUDIO_PRICE_PER_FACE, FACESTUDIO_MAX_FACES, FACESTUDIO_MAX_UPLOAD_BYTES } from "@/lib/facestudio";
import { PHOTO_FACE_SWAP_MAX_SIZE } from "@/lib/free-tier";
import {
  DAILY_FREE_FACE_SWAPS,
  DAILY_FREE_ATTEMPTS,
  DAILY_FREE_RESET_LABEL,
  FREE_PHOTO_MAX_SIDE,
} from "@/lib/facestudio-daily-free-rules";
import { SAVED_FACES_MAX } from "@/lib/saved-faces-server";
import { MY_IMAGES_HOURS } from "@/lib/my-images-server";

// Figures checked on CHECKED against lib/facestudio.ts, lib/face-studio-facts.ts (PERFORMANCE), lib/free-tier.ts,
// lib/facestudio-daily-free-rules.ts and the privacy policy's retention line. List prices only: a sale price,
// when one runs, is shown in the tool.
const CHECKED = "2026-12-19";
const PATH = "/docs/face-studio";
const TITLE = `${FACE_STUDIO_NAME} specifications`;
const DESCRIPTION =
  "Photo face swap specs: faces per photo, supported files, upload size, output resolution up to 4080×4080, credits per face, the daily free face swap, time and file retention.";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

const perf = (label: string) => PERFORMANCE.find((p) => p.label === label)?.value ?? "";

export default function FaceStudioSpecs() {
  return (
    <SpecPage
      path={PATH}
      product={FACE_STUDIO_NAME}
      title={TITLE}
      checked={CHECKED}
      appliesTo="the browser tool at nanopocket.ai"
      tryHref={FACE_STUDIO_URL}
      tryLabel={`Open ${FACE_STUDIO_NAME}`}
      intro={
        <p>
          {FACE_STUDIO_NAME} swaps faces in a photo: one face or several in a group photo, from one photo of each new face. It can
          also replace one person&apos;s whole head. It runs in the browser.
        </p>
      }
      sections={[
        {
          id: "quality",
          title: "Why the quality is different",
          rows: [
            { label: "Diffusion, one pass per face", value: "Each face is drawn again by a diffusion model in its own pass, at the photo's resolution, instead of pasting a small generated face and sharpening it." },
            { label: "High resolution", value: `Results at the photo's own size, up to ${PHOTO_FACE_SWAP_MAX_SIZE} px (about 16 MP).` },
            { label: "Natural skin", value: "Skin texture and the photo's light are kept, so the new face does not look pasted on." },
            { label: "Group photos", value: `Up to ${FACESTUDIO_MAX_FACES} faces, each with its own new face, in one photo.` },
          ],
        },
        {
          id: "modes",
          title: "Modes",
          rows: [
            { label: "Face swap", value: `Up to ${FACESTUDIO_MAX_FACES} faces in one photo, each with its own new face` },
            { label: "Head swap", value: "One person's whole head: face, hair and head shape" },
            { label: "My faces", value: `Save up to ${SAVED_FACES_MAX} faces to use again` },
          ],
        },
        {
          id: "inputs-output",
          title: "Supported inputs and output",
          rows: [
            { label: "Photo files", value: "JPEG, PNG or WebP" },
            { label: "Upload size", value: `Up to ${Math.round(FACESTUDIO_MAX_UPLOAD_BYTES / (1024 * 1024))} MB per photo` },
            { label: "Output resolution", value: `The photo's own size, up to ${PHOTO_FACE_SWAP_MAX_SIZE} px, as PNG, for accounts that have added credits` },
            { label: "Free output", value: `Up to ${FREE_PHOTO_MAX_SIDE} px on the long side, with a small corner mark; no tiled watermark` },
          ],
        },
        {
          id: "credits",
          title: "Credits",
          rows: [
            { label: "Face swap", value: `${FACESTUDIO_PRICE_PER_FACE.face_swap} credits per face replaced` },
            { label: "Head swap", value: `${FACESTUDIO_PRICE_PER_FACE.head_swap} credits` },
            { label: "Face detection", value: "Free" },
            { label: "Failed render", value: "Credits returned automatically" },
          ],
          note: `${CREDIT_LINE} These are list prices; a sale price, when one runs, is shown in the tool.`,
        },
        {
          id: "when-it-goes-wrong",
          title: "When a result is not right",
          rows: [
            { label: "Wrong face picked", value: "Face detection is free and shows every face it found before you pay; you choose which ones to swap." },
            { label: "The render fails", value: "Credits returned automatically." },
            { label: "Another part of the photo needs fixing", value: <>Open it in <a href="/image-edit" className="text-primary hover:underline">SpotEdit 2.0</a> and describe the change.</> },
            { label: "Daily free swap", value: `Up to ${DAILY_FREE_ATTEMPTS} tries for the one free swap a day.` },
          ],
        },
        {
          id: "daily-free",
          title: "Daily free face swap",
          rows: [
            { label: "How many", value: `${DAILY_FREE_FACE_SWAPS} face swap a day per account, with up to ${DAILY_FREE_ATTEMPTS} tries` },
            { label: "Resets", value: `At ${DAILY_FREE_RESET_LABEL}` },
            { label: "Output", value: `Up to ${FREE_PHOTO_MAX_SIDE} px, small corner mark` },
            { label: "Places", value: "Limited each day across the site" },
          ],
        },
        {
          id: "time",
          title: "Processing time",
          rows: [
            { label: "Face swap", value: perf("Face swap render time") },
            { label: "Head swap", value: perf("Head swap render time") },
            { label: "Face detection", value: perf("Face detection") },
          ],
          note: "Measured on a 4000 px photo on our GPUs; longer when many jobs are waiting.",
        },
        {
          id: "privacy",
          title: "Privacy and file retention",
          rows: [
            { label: "Storage", value: "Private storage, reachable only through signed links that expire within an hour" },
            { label: "My images", value: `Results are listed in My images for ${MY_IMAGES_HOURS} hours.` },
            { label: "Deletion", value: "See the privacy policy for how long files are kept and how to have them deleted." },
            { label: "Training", value: "Uploads are not used to train models" },
          ],
        },
      ]}
      related={[
        { href: FACE_STUDIO_URL, label: `${FACE_STUDIO_NAME}: overview and examples` },
        { href: "/group-face-swap", label: "Group photo face swap" },
        { href: "/docs/faceswap-pro", label: "Nano FaceSwap Pro specifications (the newest photo face swap)" },
        { href: "/docs/headswap-pro", label: "Nano HeadSwap Pro specifications (photo head swap)" },
        { href: "/credits", label: "Credit packs" },
        { href: "/privacy", label: "Privacy policy" },
      ]}
    />
  );
}
