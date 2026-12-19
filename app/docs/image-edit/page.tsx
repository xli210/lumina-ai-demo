import type { Metadata } from "next";
import { SpecPage, CREDIT_LINE } from "../spec-page";
import {
  SPOTEDIT2_NAME,
  SPOTEDIT1_NAME,
  SPOTEDIT2_PATH,
  SPOTEDIT2_LAUNCH,
  SPOTEDIT1_PATH,
  SPOTEDIT2_CREDIT_TIERS,
  SPOTEDIT2_MAX_MP,
  SPOTEDIT2_MAX_OPEN_FREE,
  SPOTEDIT2_MAX_OPEN_PAID,
} from "@/lib/spotedit2";
import { IMAGEEDIT_PRICE_TEXT, IMAGEEDIT_MAX_UPLOAD_MB } from "@/lib/imageedit";
import { MY_IMAGES_HOURS } from "@/lib/my-images-server";

// Figures checked on CHECKED against lib/spotedit2.ts, lib/imageedit.ts, the facts list and FAQ in
// public/spotedit2/index.html (output, speed, editors) and the privacy policy's retention line. List prices only.
const CHECKED = "2026-12-19";
const PATH = "/docs/image-edit";
const TITLE = `${SPOTEDIT2_NAME} (AI photo editor) specifications`;
const DESCRIPTION =
  "AI photo editing specs: editors (photo, clothes try-on, face and hair, background), photo size up to 60 MP, supported files, output at original size, credits per edit, speed and file retention.";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${TITLE} | NanoPocket Docs`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: `https://nanopocket.ai${PATH}`, title: TITLE, description: DESCRIPTION },
};

const tiers = SPOTEDIT2_CREDIT_TIERS.map(([mp, c]) => `${c} credits up to ${mp} MP`).join(" · ");

export default function ImageEditSpecs() {
  return (
    <SpecPage
      path={PATH}
      product={SPOTEDIT2_NAME}
      title={TITLE}
      checked={CHECKED}
      appliesTo={`${SPOTEDIT2_NAME} at ${SPOTEDIT2_PATH}; ${SPOTEDIT1_NAME} at ${SPOTEDIT1_PATH}`}
      tryHref={SPOTEDIT2_LAUNCH}
      tryLabel="Open the editor"
      intro={
        <p>
          {SPOTEDIT2_NAME} changes one part of a photo from a description or a reference picture and keeps everything else as it
          was, at the photo&apos;s original size. Virtual try-on, hairstyle and background changes are functions of this editor.
          It runs in the browser.
        </p>
      }
      sections={[
        {
          id: "quality",
          title: "Why the quality is different",
          rows: [
            { label: "Full resolution, never scaled down", value: `Photos up to ${SPOTEDIT2_MAX_MP} MP come back at their original size.` },
            { label: "Only the edit changes", value: "Everything outside the edited area is kept from your original, and Show what changed marks exactly where the edit went." },
            { label: "Diffusion editing, tuned in-house", value: "Edits are made by diffusion models we tuned for photo work, so new skin, cloth and light blend with the photo instead of sitting on top of it." },
            { label: "Colour kept", value: "The colour profile (ICC) of your photo is kept." },
          ],
        },
        {
          id: "editors",
          title: "Editors",
          rows: [
            { label: "Photo", value: "Remove, add, replace, colour, relight, background, text and logos" },
            { label: "Clothes", value: "Virtual try-on from a product photo, new outfits, logos, accessories" },
            { label: "Face", value: "14 expression sliders with live preview, hair colour, hairstyle, glasses, hats and makeup" },
            { label: "Ready-made functions", value: "20, plus Custom" },
            { label: "Outside the edit", value: "Kept from your original. Show what changed marks the edited area; Adjust the area lets you redraw it." },
          ],
        },
        {
          id: "when-it-goes-wrong",
          title: "When an edit is not right",
          rows: [
            { label: "The edit went in the wrong place", value: "Show what changed marks the edited area; Adjust the area lets you redraw it and run the edit again." },
            { label: "Not sure about an expression", value: "Slider previews are free and take about 0.15 seconds, so you see it before paying." },
            { label: "The edit fails", value: "No charge." },
          ],
        },
        {
          id: "inputs-output",
          title: "Supported inputs and output",
          rows: [
            { label: "Photo files", value: "JPEG, PNG or WebP" },
            { label: "Largest photo", value: `${SPOTEDIT2_MAX_MP} MP` },
            { label: "Output", value: `The photo at its original size, up to ${SPOTEDIT2_MAX_MP} MP and 40 MB, never scaled down, as a high-quality JPEG with its colour profile (ICC) kept` },
          ],
        },
        {
          id: "credits",
          title: "Credits per edit",
          rows: [
            { label: "By photo size", value: tiers },
            { label: "Slider previews", value: "Free" },
            { label: "Failed edit", value: "No charge" },
          ],
          note: `${CREDIT_LINE} These are list prices; a launch or sale price, when one runs, is shown in the editor.`,
        },
        {
          id: "free-paid",
          title: "Free and paid accounts",
          rows: [
            { label: "Watermark", value: "Edits from an account that has never added credits carry a watermark. Adding credits once removes it from later edits." },
            { label: "Edits at once", value: `${SPOTEDIT2_MAX_OPEN_FREE} for free accounts, ${SPOTEDIT2_MAX_OPEN_PAID} for accounts that have added credits` },
          ],
        },
        {
          id: "time",
          title: "Processing time",
          rows: [
            { label: "Typical edit", value: "About 9 seconds (7 to 17 s on the GPU), plus upload and download" },
            { label: "58 MP photo", value: "About 31 seconds at full size" },
            { label: "Expression slider preview", value: "About 0.15 seconds" },
          ],
        },
        {
          id: "spotedit-1",
          title: SPOTEDIT1_NAME,
          rows: [
            { label: "Where", value: `${SPOTEDIT1_PATH}, still running beside ${SPOTEDIT2_NAME}` },
            { label: "Credits", value: IMAGEEDIT_PRICE_TEXT },
            { label: "Upload size", value: `Up to ${IMAGEEDIT_MAX_UPLOAD_MB} MB` },
            { label: "Output", value: "Lossless PNG" },
            { label: "Time", value: "40 to 70 seconds per edit" },
          ],
        },
        {
          id: "privacy",
          title: "Privacy and file retention",
          rows: [
            { label: "Storage", value: "Private storage, reachable only through signed links that expire within an hour" },
            { label: "My images", value: `Edits are listed in My images for ${MY_IMAGES_HOURS} hours.` },
            { label: "Deletion", value: "See the privacy policy for how long files are kept and how to have them deleted." },
            { label: "Training", value: "Uploads are not used to train models" },
          ],
        },
      ]}
      related={[
        { href: SPOTEDIT2_PATH, label: `${SPOTEDIT2_NAME}: overview and examples` },
        { href: "/free-virtual-try-on", label: "Free virtual try-on" },
        { href: "/free-ai-hairstyle-changer", label: "Free AI hairstyle changer" },
        { href: "/free-ai-background-changer", label: "Free AI background changer" },
        { href: "/credits", label: "Credit packs" },
      ]}
    />
  );
}
