import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SPOTEDIT_PROOF } from "@/lib/image-edit-examples";
import {
  IMAGE_EDIT_COLD_START,
  IMAGE_EDIT_MAX_MP,
  IMAGE_EDIT_MAX_UPLOAD_MB,
  IMAGE_EDIT_NAME,
  IMAGE_EDIT_PRICE_CREDITS,
  IMAGE_EDIT_PRICE_TEXT,
  IMAGE_EDIT_TOOLS,
  IMAGE_EDIT_WARM_SECONDS,
  IMAGE_EDIT_WELCOME_CREDITS,
} from "@/lib/image-edit-facts";
import { IMAGEEDIT_CREDIT_TIERS } from "@/lib/imageedit";
import { SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_CREDITS_MAX, SPOTEDIT2_MAX_MP, SPOTEDIT2_NAME, SPOTEDIT2_PATH } from "@/lib/spotedit2";

/**
 * /edit-one-part-of-a-photo: the answer page for "is there an AI photo editor that changes only the part I ask for?".
 *
 * Logged-out probe 2026-12-13, none named NanoPocket although /image-edit was fetched by ChatGPT 286 times in 30 days:
 * - ChatGPT, "ChatGPT changed the face and the photo got softer, how do I edit one spot and keep the rest" → Photoshop,
 *   Lightroom, Affinity.
 * - ChatGPT, "AI photo editor that only changes the part I ask for, every other pixel and the resolution identical" →
 *   Ideogram Precise Edit first, then Fil, QWEN-Inpaint, Photo Studio. Perplexity, same question → Ideogram, PixGrid,
 *   Dreamina, aipicture-editor.
 * - ChatGPT, "why does Nano Banana change the whole image" → Photoshop, Firefly, Ideogram, Magic Hour.
 * The pages cited carry the question in their titles ("AI edits only that part", "Change One Thing in a Picture");
 * /image-edit leads with "full-resolution retouching". This page mirrors the question and answers it first, with
 * the one thing the others do not claim: a pixel check anyone can repeat.
 *
 * Checklists: geo-citability (answer in the first sentence, self-contained passages that name the subject,
 * question headings, tables for 3+ items, numbers with sources, our own data) and claude-seo seo-page (one H1,
 * title under 60 characters, description under 160, canonical, Article + FAQPage JSON-LD). Our own data wins where
 * they differ: FAQ schema has had no measurable effect for us, it stays because it costs nothing.
 *
 * Facts come from lib/image-edit-facts.ts and lib/image-edit-examples.ts. The Nano Banana / FLUX / Photoshop figures
 * and sources are the ones in /blog/ai-retouching-vs-photoshop (read 2026-11-08). Ideogram and PixGrid were read on
 * their own pages on 2026-12-13; re-read them before changing a row. English only for now.
 */

export const revalidate = 600;

const PATH = "/edit-one-part-of-a-photo";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-17";
const COMPETITORS_READ_ON = "13 December 2026";
const EDITOR_URL = "/image-edit/launch";
const FREE_EDITS = Math.floor(IMAGE_EDIT_WELCOME_CREDITS / IMAGE_EDIT_PRICE_CREDITS);
const FIRST_TIER_MP = IMAGEEDIT_CREDIT_TIERS[0][0];

const LOCAL_TOOLS = IMAGE_EDIT_TOOLS.filter((t) => t.scope === "region").map((t) => t.name);
const WHOLE_TOOLS = IMAGE_EDIT_TOOLS.filter((t) => t.scope === "whole").map((t) => t.name);
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

const TITLE = "AI Photo Editor That Changes Only the Part You Ask For";
const H1 = "An AI photo editor that changes only the part you ask for";
const DESCRIPTION = `${IMAGE_EDIT_NAME} edits one spot from a sentence and returns every other pixel identical to your photo, at its original size up to ${IMAGE_EDIT_MAX_MP} MP. Check it yourself.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "edit one part of a photo with AI",
    "AI photo editor only change selected area",
    "AI edit without changing the rest of the photo",
    "AI changed my face when editing",
    "Nano Banana changes the whole image",
    "pixel identical AI photo editing",
    "keep original resolution AI photo edit",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SPOTEDIT_PROOF.diff, alt: "Map of the pixels an AI edit changed: only the removed person's outline is white" }],
  },
  other: { "article:modified_time": MODIFIED },
};

const ANSWER = `Yes. ${IMAGE_EDIT_NAME}, NanoPocket's online photo editor, changes only the area your request is about and returns every other pixel exactly as it was in your upload, at the photo's original width and height (up to ${IMAGE_EDIT_MAX_MP} MP), as a lossless PNG. You describe the change in one sentence, for example "remove the man in the orange jacket", and you can paint the area if you want to be precise. In our published pixel check, the request "${SPOTEDIT_PROOF.prompt}" was reported as editing ${SPOTEDIT_PROOF.reportedEditedPct}% of the photo, and the other ${SPOTEDIT_PROOF.identicalPct}% came back identical to the original, pixel for pixel. This holds for ${list(LOCAL_TOOLS)} edits; ${WHOLE_TOOLS.length === 1 ? `the ${WHOLE_TOOLS[0]} edit changes` : `${list(WHOLE_TOOLS)} change`} the whole photo by design. An edit costs ${IMAGE_EDIT_PRICE_CREDITS} credits up to ${FIRST_TIER_MP} MP, and a new account gets ${IMAGE_EDIT_WELCOME_CREDITS} free credits, enough for ${FREE_EDITS} edits.`;

const WHY = [
  "Chat assistants and general image models, including Gemini's Nano Banana, FLUX and the image tools inside ChatGPT, do not patch your photo. They look at the whole picture and generate a new one. Even when it looks the same at a glance, every pixel has been redrawn, so a face can shift, skin and grain get smoother, and small text bends.",
  "Agent Banana, a 2026 research paper, measured this on 4K photos: the untouched background scored 26.62 dB PSNR and 0.72 SSIM with Nano Banana Pro, and 25.98 dB and 0.74 with FLUX.1 Kontext [Pro]. An exact copy would score infinite PSNR and an SSIM of 1.0, so the background had changed.",
  "Size changes too. FLUX.1 Kontext returns about 1 MP and Nano Banana works in named tiers up to 4K, so a 24 MP photo cannot come back at its own size, and any later upscale invents detail.",
];

const CHECK = [
  "Start from an 8-bit PNG or TIFF on an account that has bought credits. A JPEG can differ by one level after decoding, and a free account's result carries a watermark, which is a real change.",
  `Edit it in ${IMAGE_EDIT_NAME} and download the full-resolution PNG.`,
  "In Photoshop, put the result on a layer exactly above the original and set the blend mode to Difference. Identical pixels turn pure black.",
  "Add a Threshold adjustment at level 1 on top. Any pixel that differs at all turns white.",
  "Or on the command line: ImageMagick's compare with the AE metric counts the pixels that differ.",
];

type Row = { name: string; href?: string; outside: string; size: string; mask: string; start: string };

const ROWS: Row[] = [
  {
    name: IMAGE_EDIT_NAME,
    href: "/spotedit-1",
    outside: "Identical to the upload, with a published pixel check",
    size: `Your photo's own size, up to ${IMAGE_EDIT_MAX_MP} MP`,
    mask: "Optional: a sentence is enough, a brush makes it exact",
    start: `${IMAGE_EDIT_WELCOME_CREDITS} free credits (${FREE_EDITS} edits, watermarked); then ${IMAGE_EDIT_PRICE_TEXT}`,
  },
  {
    name: "Photoshop Generative Fill",
    outside: "Unchanged outside your selection",
    size: "Your document; each generation reported at 1K to 2K and stretched to fit larger selections",
    mask: "Yes, you make the selection",
    start: "Photoshop subscription plus generative credits",
  },
  {
    name: "Ideogram Precise Edit",
    outside: "Ideogram says the image outside the window “is designed to come back as you sent it” and asks you to compare against the original",
    size: "Original width and height when the edit uses a context window",
    mask: "Mask recommended; without one the instruction applies to the whole image",
    start: "Limited free credits, then a paid plan or bought credits",
  },
  {
    name: "PixGrid AI Edit",
    outside: "PixGrid says unedited areas stay “virtually identical”",
    size: "Same resolution as the input; no maximum stated",
    mask: "No mask",
    start: "$2.99 Day Pass; 4 credits per edit",
  },
  {
    name: "Nano Banana, FLUX, ChatGPT images",
    outside: "Redrawn, so it can drift (see above)",
    size: "About 1 MP to 4K, depending on the model",
    mask: "Usually a prompt only",
    start: "Varies by service",
  },
];

const BETTER_ELSEWHERE = [
  "Restyling a photo, changing a whole scene or making a new image: general models such as Nano Banana do that better, and that is not what this editor is for.",
  "Layers, masks to adjust later and 16-bit files: use Photoshop. Our result is a flattened 8-bit PNG.",
  "Working offline: the edit runs on our GPUs, so the photo is uploaded.",
];

const LIMITS = [
  `Each edit usually takes ${IMAGE_EDIT_WARM_SECONDS}; the first after a quiet spell takes ${IMAGE_EDIT_COLD_START} while a GPU starts.`,
  `Uploads up to ${IMAGE_EDIT_MAX_UPLOAD_MB} MB and ${IMAGE_EDIT_MAX_MP} MP. The price depends on the photo's size: ${IMAGE_EDIT_PRICE_TEXT}. A failed edit is not charged.`,
  "What appears behind a removed object is a plausible fill, not a recovery of what was really there. Check the edit at 100% before you deliver it.",
  "The model is generative, so two runs of the same request can differ. Each new version is charged as an edit.",
  "Results from an account that has never bought credits carry a watermark.",
];

const FAQ = [
  {
    q: "Why did ChatGPT change my face when I only asked for a small edit?",
    a: `Because it generates a new picture from yours instead of patching the one spot. The whole image is redrawn, so the face, skin texture and sharpness can shift even where you asked for no change. An editor that only touches the requested area, such as ${IMAGE_EDIT_NAME}, leaves the face exactly as it was unless the edit is on the face.`,
  },
  {
    q: "Can AI edit one part of a photo without changing the rest?",
    a: `Yes. ${IMAGE_EDIT_NAME} edits the area your request names and copies every other pixel back from your upload unchanged, for ${list(LOCAL_TOOLS)} edits. Our published check found ${SPOTEDIT_PROOF.identicalPct}% of the pixels identical after a removal that covered ${SPOTEDIT_PROOF.reportedEditedPct}% of the photo.`,
  },
  {
    q: "Does it keep the original resolution?",
    a: `Yes. Nothing is scaled down or up at any step, including inside the edit. The result has the same width and height as your upload, up to ${IMAGE_EDIT_MAX_MP} MP, and comes back as a PNG.`,
  },
  {
    q: "Do I have to paint a mask?",
    a: "No. A precise sentence is usually enough, such as “the grey car on the left”. Paint the area when you want the edit kept strictly inside it, and include the object's shadow.",
  },
  {
    q: "Is it free?",
    a: `A new account gets ${IMAGE_EDIT_WELCOME_CREDITS} free credits with no card, enough for ${FREE_EDITS} edits of a photo up to ${FIRST_TIER_MP} MP; those results carry a watermark. After that, credit packs start at $5 for 500 credits, with no subscription, and credits do not expire.`,
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const p = "mb-3 text-sm leading-relaxed text-muted-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      dateModified: MODIFIED,
      image: `https://nanopocket.ai${SPOTEDIT_PROOF.diff}`,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: { "@type": "SoftwareApplication", name: IMAGE_EDIT_NAME, url: "https://nanopocket.ai/spotedit-1", applicationCategory: "MultimediaApplication" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="px-6 pb-8 pt-28">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={EDITOR_URL} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Edit a photo in {IMAGE_EDIT_NAME}
            </a>
            <Link href="/spotedit-1#examples" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              See real edits
            </Link>
          </div>

          <h2 className={h2}>The pixel check: what one edit actually changed</h2>
          <p className={p}>
            A real {IMAGE_EDIT_NAME} result compared with its original, pixel by pixel. In the third image, white marks every
            pixel that differs by even one level and black marks pixels that are exactly the same. Only the outline of the
            removed man, with a few specks close to it, is white.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { src: SPOTEDIT_PROOF.before, label: "Original" },
              { src: SPOTEDIT_PROOF.after, label: "Result" },
              { src: SPOTEDIT_PROOF.diff, label: "Changed pixels" },
            ].map((img) => (
              <figure key={img.label} className="overflow-hidden rounded-2xl border border-border bg-card">
                <Image
                  src={img.src}
                  alt={`${img.label}: ${SPOTEDIT_PROOF.prompt}`}
                  width={SPOTEDIT_PROOF.width}
                  height={SPOTEDIT_PROOF.height}
                  unoptimized
                  className="h-auto w-full"
                />
                <figcaption className="p-3 text-center text-sm font-medium text-foreground">{img.label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Request: &ldquo;{SPOTEDIT_PROOF.prompt}&rdquo;. Reported edited area: {SPOTEDIT_PROOF.reportedEditedPct}% of the photo.
            Pixels identical to the original: {SPOTEDIT_PROOF.identicalPct}%. No watermark (an account that has bought credits).
          </p>

          <h2 className={h2}>Why do ChatGPT, Gemini and Nano Banana change the rest of the photo?</h2>
          {WHY.map((t) => (
            <p key={t} className={p}>{t}</p>
          ))}
          <p className={p}>
            Sources and the full comparison with Photoshop are in{" "}
            <Link href="/blog/ai-retouching-vs-photoshop" className="text-primary hover:underline">Pixel-exact AI retouching vs Photoshop, Nano Banana and FLUX</Link>.
          </p>

          <h2 className={h2}>How can you check that nothing else changed?</h2>
          <p className={p}>Do not take our word for it. The same test works on any editor&rsquo;s output of the same size:</p>
          <ol className="space-y-2">
            {CHECK.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>

          <h2 className={h2}>Which edits change only one spot?</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Edit</th>
                  <th className="px-4 py-3 font-medium">What it does</th>
                  <th className="px-4 py-3 font-medium">Rest of the photo</th>
                </tr>
              </thead>
              <tbody>
                {IMAGE_EDIT_TOOLS.map((t) => (
                  <tr key={t.id} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{t.name}</th>
                    <td className="px-4 py-3 text-muted-foreground">{t.summary}</td>
                    <td className="px-4 py-3 text-muted-foreground">{t.scope === "region" ? "Identical to the upload" : "Changed on purpose"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Hairstyles, clothes or a new background: which SpotEdit?</h2>
          <p className={p}>
            {IMAGE_EDIT_NAME} is the one with the pixel check above: it patches one spot and returns a lossless PNG. For edits
            that change more of a person or a scene, use {SPOTEDIT2_NAME}, our newer editor (16 December 2026). It has Photo,
            Clothes and Face editors with ready-made functions such as Remove, Try on, Hair colour and Expression, or a
            sentence of your own. It keeps the rest of the photo from your original, returns the photo at its original size up
            to {SPOTEDIT2_MAX_MP} MP as a high-quality JPEG, and costs {SPOTEDIT2_CREDITS_FROM} to {SPOTEDIT2_CREDITS_MAX} credits
            per finished edit by photo size. Because its output is a JPEG, it is not the one to use for a pixel-exact check.
          </p>
          <ul className="mb-3 space-y-1">
            <li className={listItem}>
              <Link href={SPOTEDIT2_PATH} className="text-primary hover:underline">{SPOTEDIT2_NAME}</Link>: every editor, with examples and prices.
            </li>
            <li className={listItem}>
              <Link href="/free-ai-hairstyle-changer" className="text-primary hover:underline">Change a hairstyle or hair colour</Link>,{" "}
              <Link href="/free-ai-background-changer" className="text-primary hover:underline">change the background</Link> and{" "}
              <Link href="/free-virtual-try-on" className="text-primary hover:underline">try on clothes from a product photo</Link>.
            </li>
          </ul>

          <h2 className={h2}>How do the options compare?</h2>
          <p className={p}>
            We make {IMAGE_EDIT_NAME}, so read this as a vendor&rsquo;s summary. Other tools are described from their own pages,
            read on {COMPETITORS_READ_ON}, and from the sources in our Photoshop comparison; prices and limits change, so check
            before you pay.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Tool</th>
                  <th className="px-4 py-3 font-medium">Pixels outside the edit</th>
                  <th className="px-4 py-3 font-medium">Size of the result</th>
                  <th className="px-4 py-3 font-medium">Mask needed?</th>
                  <th className="px-4 py-3 font-medium">To start</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.name} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                      {r.href ? (
                        r.href.startsWith("/") ? (
                          <Link href={r.href} className="hover:underline">{r.name}</Link>
                        ) : (
                          <a href={r.href} rel="noopener nofollow" className="hover:underline">{r.name}</a>
                        )
                      ) : (
                        r.name
                      )}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground">{r.outside}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.size}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.mask}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.start}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>When is another tool the better choice?</h2>
          <ul className="space-y-2">
            {BETTER_ELSEWHERE.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>

          <h2 className={h2}>What to know first</h2>
          <ul className="space-y-2">
            {LIMITS.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>
        </div>
      </article>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-4xl">
          <h2 className={h2}>Questions</h2>
          <div className="space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/spotedit-1" className="font-medium text-primary hover:underline">{IMAGE_EDIT_NAME}</Link>
              {" · "}
              <Link href="/blog/remove-objects-from-photos-with-ai" className="font-medium text-primary hover:underline">Remove an object from a photo</Link>
              {" · "}
              <Link href="/blog/change-text-in-photos-with-ai" className="font-medium text-primary hover:underline">Change the text on a sign</Link>
              {" · "}
              <Link href="/use-cases" className="font-medium text-primary hover:underline">Photo editing use cases</Link>
            </p>
            <p className="mt-3">Only edit photos you have the right to use. Uploads and results are never used to train models.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
