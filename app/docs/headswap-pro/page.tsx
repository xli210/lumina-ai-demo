import type { Metadata } from "next";
import { SpecPage, CREDIT_LINE } from "../spec-page";
import {
  HEADSWAP_PRO_NAME,
  HEADSWAP_PRO_MODELS,
  HEADSWAP_PRO_2_LAUNCH_DATE,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_MAX_OPEN_FREE,
  HEADSWAP_PRO_MAX_OPEN_PAID,
  HEADSWAP_PRO_TOOL_URL,
} from "@/lib/headswap-pro";
import { SAVED_FACES_MAX, SAVED_FACE_MAX_SIDE, SAVED_FACE_MAX_BYTES } from "@/lib/saved-faces-server";
import { MY_IMAGES_HOURS } from "@/lib/my-images-server";

// Figures checked on CHECKED against lib/headswap-pro.ts, lib/saved-faces-server.ts, the gateway's upload cap
// (headswap-gateway/app.py HS_MAX_UPLOAD_BYTES, default 25 MB), public/headswap-pro/index.html (accepted files),
// app/llms.txt + app/headswap-pro/copy.ts (output size, time) and the privacy policy's retention line.
const CHECKED = "2026-12-19";
const PATH = "/docs/headswap-pro";
const TITLE = `${HEADSWAP_PRO_NAME} specifications`;
const DESCRIPTION =
  "Photo head swap specs: models, one person, group (up to 6) and batch (up to 20), variations, supported files, upload size, output resolution, credits per image, free vs paid, time and file retention.";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

const mb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

export default function HeadSwapProSpecs() {
  return (
    <SpecPage
      path={PATH}
      product={HEADSWAP_PRO_NAME}
      title={TITLE}
      checked={CHECKED}
      appliesTo={`${HEADSWAP_PRO_MODELS.v2} (default) and ${HEADSWAP_PRO_MODELS.v1}, in the browser at nanopocket.ai`}
      tryHref={HEADSWAP_PRO_TOOL_URL}
      tryLabel={`Open ${HEADSWAP_PRO_NAME}`}
      intro={
        <p>
          {HEADSWAP_PRO_NAME} puts a new head (face, hair and head shape) on a person in a photo, from one photo of the new head.
          The body, clothes, pose and background stay as they were. It runs in the browser.
        </p>
      }
      sections={[
        {
          id: "quality",
          title: "Why the quality is different",
          rows: [
            { label: "Diffusion model, tuned in-house", value: "The new head is drawn by a diffusion model we tuned ourselves, at the photo's full resolution, instead of a small generated face that is pasted in and sharpened." },
            { label: "Real skin, no plastic look", value: "Pores, wrinkles, freckles and age spots of the new person are carried into the photo; skin is not smoothed over." },
            { label: "Measured skin detail", value: <>On the same inputs, {HEADSWAP_PRO_MODELS.v1} kept two to seven times more fine skin detail than FaceFusion and roop. <a href="/data/face-swap-skin-test" className="text-primary hover:underline">Method and full-size results</a></> },
            { label: "Whole head with hair", value: "Face, hair and head shape change together, and the light on the new head matches the photo." },
            { label: "Full resolution", value: "The result comes back at the size of your photo, not at a fixed small size." },
          ],
        },
        {
          id: "models-modes",
          title: "Models and modes",
          rows: [
            { label: "Models", value: `${HEADSWAP_PRO_MODELS.v2} (default since ${HEADSWAP_PRO_2_LAUNCH_DATE}); ${HEADSWAP_PRO_MODELS.v1} can still be chosen` },
            { label: "One person", value: "A new head for one person in the photo" },
            { label: "Group", value: `A new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo` },
            { label: "Batch", value: `One head on up to ${HEADSWAP_PRO_BATCH_MAX} photos at once (accounts that have added credits)` },
            { label: "Variations", value: `Up to ${HEADSWAP_PRO_MAX_VARIATIONS} results per run, to pick the best one` },
            { label: "Fix a detail", value: "Opens a finished result in SpotEdit 2.0 to change one part, charged as one SpotEdit edit" },
          ],
        },
        {
          id: "when-it-goes-wrong",
          title: "When a result is not right",
          rows: [
            { label: "Not the best likeness", value: `Ask for up to ${HEADSWAP_PRO_MAX_VARIATIONS} results in one run and keep the best; you pay only for results delivered. ${HEADSWAP_PRO_MODELS.v1} can still be chosen if you prefer its look.` },
            { label: "One part is off (an ear, hair, a collar)", value: <>Fix a detail opens the result in SpotEdit 2.0 to change just that part, charged as one edit. <a href="/edit-one-part-of-a-photo" className="text-primary hover:underline">How it works</a></> },
            { label: "The job fails", value: "No charge." },
            { label: "Same head again next time", value: `Save it in My faces (up to ${SAVED_FACES_MAX}), so a head photo that worked well is one click away.` },
          ],
        },
        {
          id: "inputs-output",
          title: "Supported inputs and output",
          rows: [
            { label: "Photo files", value: "JPG, PNG, WebP, HEIC/HEIF and other images the browser can open" },
            { label: "Upload size", value: "Up to 25 MB per photo" },
            { label: "Output resolution", value: "The same size as the photo you upload" },
            { label: "Best head photo", value: "One person, hair visible, face toward the camera, sharp and evenly lit" },
            { label: "My faces", value: `Save up to ${SAVED_FACES_MAX} heads to use again (each up to ${SAVED_FACE_MAX_SIDE} px and ${mb(SAVED_FACE_MAX_BYTES)})` },
          ],
        },
        {
          id: "credits",
          title: "Credits",
          rows: [
            { label: "Per delivered image", value: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits` },
            { label: "Group", value: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person per result` },
            { label: "Variations", value: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits for each result delivered` },
            { label: "Failed job", value: "No charge" },
          ],
          note: CREDIT_LINE,
        },
        {
          id: "free-paid",
          title: "Free and paid accounts",
          rows: [
            { label: "Watermark", value: "Results from an account that has never added credits carry a watermark. Adding credits once removes it from later results." },
            { label: "Jobs at once", value: `${HEADSWAP_PRO_MAX_OPEN_FREE} for free accounts, ${HEADSWAP_PRO_MAX_OPEN_PAID} for accounts that have added credits` },
            { label: "Queue", value: "Accounts that have added credits go ahead of free accounts, with no hourly limit." },
            { label: "Batch", value: "Accounts that have added credits only" },
          ],
        },
        {
          id: "time",
          title: "Processing time",
          rows: [{ label: "One portrait", value: "About 40 seconds" }],
          note: "Measured on our GPUs; longer when many jobs are waiting.",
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
        { href: "/headswap-pro", label: `${HEADSWAP_PRO_NAME}: overview and examples` },
        { href: "/head-swap", label: "AI head swap" },
        { href: "/docs/video-face-swap", label: "Video head swap specifications" },
        { href: "/credits", label: "Credit packs" },
        { href: "/privacy", label: "Privacy policy" },
      ]}
    />
  );
}
