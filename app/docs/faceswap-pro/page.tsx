import type { Metadata } from "next";
import { SpecPage, CREDIT_LINE } from "../spec-page";
import {
  FACESWAP_PRO_BATCH_MAX,
  FACESWAP_PRO_CREDITS_PER_FACE,
  FACESWAP_PRO_LATEST_NAME,
  FACESWAP_PRO_MAX_OPEN_FREE,
  FACESWAP_PRO_MAX_OPEN_PAID,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_REFS,
  FACESWAP_PRO_MAX_RESULTS,
  FACESWAP_PRO_MAX_SIDE,
  FACESWAP_PRO_MAX_UPLOAD_MB,
  FACESWAP_PRO_PATH,
  FACESWAP_PRO_TOOL_URL,
} from "@/lib/faceswap-pro";
import { MY_IMAGES_HOURS } from "@/lib/my-images-server";

// Figures checked on CHECKED against lib/faceswap-pro.ts, headswap-gateway/faceswap1/app.py (upload cap, faces, retention)
// and public/faceswap-pro/common.js (accepted files, what is made smaller before it is sent).
const CHECKED = "2026-12-22";
const PATH = "/docs/faceswap-pro";
const TITLE = `${FACESWAP_PRO_LATEST_NAME} specifications`;
const DESCRIPTION = `Photo face swap specs: one person or everyone in a photo, up to ${FACESWAP_PRO_MAX_REFS} photos of the new face, batch (up to ${FACESWAP_PRO_BATCH_MAX}), files, output size, credits per face, free vs paid, time and file retention.`;

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

export default function FaceSwapProSpecs() {
  return (
    <SpecPage
      path={PATH}
      product={FACESWAP_PRO_LATEST_NAME}
      title={TITLE}
      checked={CHECKED}
      appliesTo={`${FACESWAP_PRO_LATEST_NAME}, in the browser at nanopocket.ai`}
      tryHref={FACESWAP_PRO_TOOL_URL}
      tryLabel={`Open ${FACESWAP_PRO_LATEST_NAME}`}
      intro={
        <p>
          {FACESWAP_PRO_LATEST_NAME} puts a new face on one person, or on each person you choose, in a photo. The hair, clothes,
          pose and background stay. It runs in the browser and is not a desktop app; Nano FaceStudio Pro, the desktop app, is a
          separate product with another model.
        </p>
      }
      sections={[
        {
          id: "modes",
          title: "What it does",
          rows: [
            { label: "People in one photo", value: `Up to ${FACESWAP_PRO_MAX_PEOPLE}, each with their own new face. Anyone you leave out stays as they are.` },
            { label: "Photos of the new face", value: `1 to ${FACESWAP_PRO_MAX_REFS} of the same person` },
            { label: "Results per run", value: `Up to ${FACESWAP_PRO_MAX_RESULTS}, to pick the best one` },
            { label: "Refine face edges", value: "A soft brush that brings back details of the original photo, for example a strand of hair" },
            { label: "Batch", value: `One new face into up to ${FACESWAP_PRO_BATCH_MAX} photos (accounts that have bought credits)` },
          ],
        },
        {
          id: "inputs-output",
          title: "Supported inputs and output",
          rows: [
            { label: "Photo files", value: "JPG, PNG, WebP, HEIC/HEIF and other images the browser can open" },
            { label: "Upload size", value: `${FACESWAP_PRO_MAX_UPLOAD_MB} MB per photo. A larger file is made smaller in your browser first.` },
            { label: "Output resolution", value: `The size of your photo, up to ${FACESWAP_PRO_MAX_SIDE} px on the longer side` },
            { label: "Best photo of the new face", value: "One person, sharp, evenly lit. For a side view, add a side photo too." },
          ],
        },
        {
          id: "limits",
          title: "Where to take care",
          rows: [
            { label: "Full side views", value: "Add side photos of the new face and make 2 or more results." },
            { label: "Glasses, masks, piercings, make-up", value: "They can change or disappear. Check the result before you use it." },
            { label: "Mostly hidden faces", value: "If less than half of a face is visible, it may not be found." },
          ],
        },
        {
          id: "credits",
          title: "Credits",
          rows: [
            { label: "Per face, per result", value: `${FACESWAP_PRO_CREDITS_PER_FACE} credits` },
            { label: "Example", value: `Two people with two results: ${FACESWAP_PRO_CREDITS_PER_FACE * 4} credits` },
            { label: "Batch", value: `${FACESWAP_PRO_CREDITS_PER_FACE} credits per photo` },
            { label: "A face that could not be swapped", value: "No charge" },
          ],
          note: CREDIT_LINE,
        },
        {
          id: "free-paid",
          title: "Free and paid accounts",
          rows: [
            { label: "Watermark", value: "Results from an account that has never bought credits carry a light NanoPocket.ai watermark. New results after a purchase do not." },
            { label: "Swaps at once", value: `${FACESWAP_PRO_MAX_OPEN_FREE} for free accounts, ${FACESWAP_PRO_MAX_OPEN_PAID} for accounts that have bought credits` },
            { label: "Free swap every day", value: "Not part of FaceSwap Pro. Nano FaceStudio Online has it." },
          ],
        },
        {
          id: "time",
          title: "Processing time",
          rows: [{ label: "Each face in each result", value: "Usually 10 to 15 seconds" }],
          note: "Measured on our GPUs, after the upload. The first swap after a quiet spell can take about a minute longer, and it takes longer when others are waiting.",
        },
        {
          id: "privacy",
          title: "Privacy and file retention",
          rows: [
            { label: "Where it runs", value: "Your photos are uploaded and processed on GPUs we run or rent." },
            { label: "My images", value: `Results are listed in My images for ${MY_IMAGES_HOURS} hours.` },
            { label: "Deletion", value: "See the privacy policy for how long files are kept and how to have them deleted." },
          ],
        },
      ]}
      related={[
        { href: FACESWAP_PRO_PATH, label: `${FACESWAP_PRO_LATEST_NAME}: overview and examples` },
        { href: "/docs/face-studio", label: "Nano FaceStudio Online specifications (the earlier photo face swap)" },
        { href: "/docs/headswap-pro", label: "Nano HeadSwap Pro specifications" },
        { href: "/credits", label: "Credit packs" },
        { href: "/privacy", label: "Privacy policy" },
      ]}
    />
  );
}
