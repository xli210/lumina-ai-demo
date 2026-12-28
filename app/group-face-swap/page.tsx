import { FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LATEST_NAME, FACESWAP_PRO_MAX_PEOPLE, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_MAX_RESULTS, FACESWAP_PRO_MAX_SIDE, FACESWAP_PRO_PATH, FACESWAP_PRO_TOOL_URL } from "@/lib/faceswap-pro";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { FreeTierNote } from "../components/free-tier-note";
import { GROUP_FREE_NOTE } from "@/lib/free-tier-notes";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS, SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { DAILY_FREE_DEFAULT_CAP, DAILY_FREE_FACE_SWAPS, DAILY_FREE_RESET_LABEL, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { FACESTUDIO_V_FAST_10S_CREDITS, FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_GROUP_URL, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_MAX_PEOPLE, HEADSWAP_PRO_MAX_VARIATIONS } from "@/lib/headswap-pro";
import { PHOTO_FACE_SWAP_MAX_SIZE } from "@/lib/free-tier";
import { SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_CREDITS_MAX, SPOTEDIT2_NAME } from "@/lib/spotedit2";

/**
 * /group-face-swap: one page for one capability, the way /head-swap was. /head-swap (page 11/16, sitewide
 * footer link 11/25) went from 1 to 56 of a week's ChatGPT sign-ups (geo-effect-review, 2026-12-03); the
 * pages that did not work were broad ones (compare, data, how-to guides). This one answers "how do I change
 * only one person in a group photo (or video)?", which every NanoPocket face tool can do and the copy
 * elsewhere only mentions in passing.
 *
 * Every figure comes from the constants that charge or limit it: Face Studio per-face pricing and the
 * free detection (lib/facestudio.ts), the daily free swap covering exactly one face
 * (app/api/facestudio/generate/route.ts), HeadSwap Pro's click-to-choose, and the video studio's
 * "click the person" (public/facestudio-v/index.html, section #choose, whose clip is reused here).
 * English only for now.
 *
 * 2026-12-22: led by Nano FaceSwap Pro (up to 20 people, each from 1 to 4 photos) and titled with "multiple face swap", the words
 * people type (28 autocomplete suggestions) and the name rival pages use. In Google's AI Mode the answer to "face swap multiple faces
 * in one photo online" is a table ranked by how many faces each tool takes (Facy 20, PhotoHero 10, SwapFaces 8); ChatGPT named
 * Magic Hour (3 free), SwapFace.ai (8) and ClothesChange. The old title said "Up to Six" (Face Studio's limit). URL and H1 kept.
 */

const PATH = "/group-face-swap";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-22";
const TITLE = "Multiple Face Swap: Up to 20 People in One Photo";
const FSP_FREE = Math.floor(SIGNUP_GRANT_CREDITS / FACESWAP_PRO_CREDITS_PER_FACE);
const H1 = "Face swap in a group photo: change only the people you pick";
const DESCRIPTION = `Swap several faces in one group photo, each with its own new face, or change one person and leave the rest. ${FACESWAP_PRO_LATEST_NAME} takes up to ${FACESWAP_PRO_MAX_PEOPLE} people, from 1 to ${FACESWAP_PRO_MAX_REFS} photos of each new face. ${FSP_FREE} free swaps at sign-up.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "multiple face swap",
    "face swap multiple faces in one photo",
    "group photo face swap",
    "swap one face in a group photo",
    "face swap multiple faces",
    "multi face swap",
    "change one person in a group photo",
    "face swap one person in a video",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/facestudio-v/media/group_orig.jpg", alt: "A street clip with three people, used to pick one person to replace" }],
  },
  other: { "article:modified_time": MODIFIED },
};

const ANSWER = `To swap several faces in one photo, each with a different new face, use ${FACESWAP_PRO_LATEST_NAME}: it finds everyone in the photo, up to ${FACESWAP_PRO_MAX_PEOPLE} people, and you give each person you want to change their own new face, from 1 to ${FACESWAP_PRO_MAX_REFS} photos of that person. Everyone you leave out stays exactly as they are, and so do the hair, the light and whatever is in front of a face. It costs ${FACESWAP_PRO_CREDITS_PER_FACE} credits per face per result, a face that could not be swapped costs nothing, and a new account\u2019s ${SIGNUP_GRANT_CREDITS} free credits cover ${FSP_FREE} faces (free results carry a light watermark). For one person a day for free, ${FACE_STUDIO_NAME} finds every face (up to ${FACESTUDIO_MAX_FACES}) for free and you choose who changes: give one person a reference photo and only that face is replaced, while everyone else, the bodies and the background stay as they were. Give several people their own reference photos and they are all swapped in one render. You pay ${FACE_SWAP_CREDITS} credits per face replaced, not per photo, and every signed-in account gets ${DAILY_FREE_FACE_SWAPS} one-face swap free each day, which is exactly one person in a group photo. To change whole heads with the hair, ${HEADSWAP_PRO_LATEST_NAME} lets you click one person, or give each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people a new head in one go (${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person). In a video with several people, ${FACESTUDIO_V_NAME} does the same: you click the person and only they change.`;

interface Tool {
  name: string;
  href: string;
  changes: string;
  price: string;
  output: string;
}

const TOOLS: Tool[] = [
  {
    name: FACESWAP_PRO_LATEST_NAME,
    href: FACESWAP_PRO_PATH,
    changes: `The faces you choose, up to ${FACESWAP_PRO_MAX_PEOPLE} people in one photo, each from up to ${FACESWAP_PRO_MAX_REFS} photos of the new face; hair and everything in front of a face stay`,
    price: `${FACESWAP_PRO_CREDITS_PER_FACE} credits per face per result, up to ${FACESWAP_PRO_MAX_RESULTS} results per run; a face that could not be swapped costs nothing`,
    output: `The photo's own size, up to ${FACESWAP_PRO_MAX_SIDE} px on the longer side`,
  },
  {
    name: FACE_STUDIO_NAME,
    href: "/face-studio",
    changes: `The faces you choose, up to ${FACESTUDIO_MAX_FACES} in one render, each from its own reference photo`,
    price: `${FACE_SWAP_CREDITS} credits per face replaced; finding the faces is free; ${DAILY_FREE_FACE_SWAPS} one-face swap free every day`,
    output: `Source resolution, up to ${PHOTO_FACE_SWAP_MAX_SIZE} (free accounts: up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark)`,
  },
  {
    name: `${FACE_STUDIO_NAME} (head mode)`,
    href: "/face-studio",
    changes: "One person's whole head, with the hair, in a group photo; one head per render",
    price: `${HEAD_SWAP_CREDITS} credits per head`,
    output: `Source resolution, up to ${PHOTO_FACE_SWAP_MAX_SIZE}`,
  },
  {
    name: HEADSWAP_PRO_LATEST_NAME,
    href: HEADSWAP_PRO_GROUP_URL,
    changes: `Whole heads, with the hair: click one person, or give each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people their own new head; 2.0 rebuilds the background behind each one`,
    price: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person per take, up to ${HEADSWAP_PRO_MAX_VARIATIONS} takes per run`,
    output: "The photo's own resolution",
  },
  {
    name: FACESTUDIO_V_NAME,
    href: "/facestudio-v",
    changes: "One person in a video with several people: click who; the others, the scene and the sound stay as filmed",
    price: `About ${FACESTUDIO_V_FAST_10S_CREDITS} credits for 10 s at 1080p in Fast mode; up to ${FACESTUDIO_V_MAX_SECONDS.full} s (${FACESTUDIO_V_MAX_SECONDS.free} s before a first top-up)`,
    output: "1080p or 4K, original sound kept",
  },
];

const STEPS = [
  `Create a free NanoPocket account (email, no card) and open ${FACE_STUDIO_NAME}.`,
  `Upload the group photo. Every face it finds, up to ${FACESTUDIO_MAX_FACES}, is shown as its own thumbnail. Finding faces is free.`,
  "Add a reference photo only to the faces you want to change. Faces without one are left untouched.",
  "For each face, tick what to keep from the original: hair across the face, hands, glasses, a microphone.",
  `Render. The price, ${FACE_SWAP_CREDITS} credits times the number of faces you gave a reference, is shown before you start, and a render that fails costs nothing. One face takes about 17 to 25 seconds; each extra face adds its own pass.`,
  "Compare before and after, paint back any part of the original with the brush, and download.",
];

const WHY = [
  { term: "Each face is its own job", text: "Every replaced face gets its own pass with its own reference, so changing one person does not redraw the people next to them." },
  { term: "Per-face occlusion", text: "Each face has its own list of things to keep from the original (hair, hands, glasses), so a hand on a friend's shoulder or a strand of hair across a cheek survives the swap." },
  { term: "You choose, it never guesses", text: "Nothing changes on a face you did not give a reference. In video, the swap stays on the person you clicked." },
];

const TIPS = [
  "Faces that are small in a wide shot give a softer result. Crop closer if the people you want to change are far away.",
  `If the photo has more than ${FACESTUDIO_MAX_FACES} people, crop it to the part with the people you want to change.`,
  "Use a sharp, front-facing reference photo for each person, ideally with similar light.",
  "A face turned well away from the camera or mostly hidden is the hardest case; try a different photo of the same moment if you have one.",
];

const FAQ = [
  {
    q: "How do I swap only one person's face in a group photo?",
    a: `Upload the group photo to ${FACE_STUDIO_NAME}. It finds every face for free; add a reference photo to the one person you want to change and leave the others without one. Only that face is replaced; everyone else stays as they were. It costs ${FACE_SWAP_CREDITS} credits, the same as a portrait, and the daily free face swap covers it.`,
  },
  {
    q: "Can I swap several faces in one photo, each with a different face?",
    a: `Yes. ${FACESWAP_PRO_LATEST_NAME} takes up to ${FACESWAP_PRO_MAX_PEOPLE} people in one photo: give each one their own new face, from 1 to ${FACESWAP_PRO_MAX_REFS} photos of that person, and swap them all in one go. ${FACESWAP_PRO_CREDITS_PER_FACE} credits per face per result; anyone you leave out stays as they are. ${FACE_STUDIO_NAME} also swaps up to ${FACESTUDIO_MAX_FACES} faces in one render, each with its own settings for what to keep (hair, hands, glasses).`,
  },
  {
    q: "How much does a group photo face swap cost?",
    a: `${FACE_SWAP_CREDITS} credits per face replaced, not per photo: one person out of six is ${FACE_SWAP_CREDITS} credits, all six are ${FACE_SWAP_CREDITS * FACESTUDIO_MAX_FACES}. Finding the faces is free, the price is shown before you start, and a failed render costs nothing. A whole-head swap is ${HEAD_SWAP_CREDITS} credits per head.`,
  },
  {
    q: "Is there a free group photo face swap?",
    a: `Yes. Every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free face swap of one face every day, which is one person in a group photo. It resets at ${DAILY_FREE_RESET_LABEL}, and up to ${DAILY_FREE_DEFAULT_CAP} are given out a day in all. A new account also gets ${SIGNUP_GRANT_CREDITS} free credits, enough for ${SIGNUP_FREE_SWAPS} more faces. Free photos have no watermark: they are up to ${FREE_PHOTO_MAX_SIDE} px with a small nanopocket.ai mark in one corner, and one purchase gives full resolution without it.`,
  },
  {
    q: "Can I change one person's whole head, with the hair, in a group photo?",
    a: `Yes. In ${HEADSWAP_PRO_LATEST_NAME} you click the person to change and only that head is replaced, hair and head shape included (${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image). Its group page (${HEADSWAP_PRO_GROUP_URL.split("?")[0]}) gives each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people a new head in one run, ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person. The head mode of ${FACE_STUDIO_NAME} also does one whole head per render (${HEAD_SWAP_CREDITS} credits).`,
  },
  {
    q: "Can I swap the face of one person in a video with several people?",
    a: `Yes. In ${FACESTUDIO_V_NAME} you click the person to replace; only that person changes, and the others, the scene and the sound stay as filmed. One person is replaced per video. Clips can be up to ${FACESTUDIO_V_MAX_SECONDS.full} seconds (${FACESTUDIO_V_MAX_SECONDS.free} seconds before a first top-up), and the price is shown before you start.`,
  },
  {
    q: "What if a hand, glasses or hair cover someone's face?",
    a: "Each face has its own list of things to keep from the original. Tick hands, glasses or hair for that face and they stay in front of the new face instead of being painted over.",
  },
  {
    q: "Can I touch up one person after a group swap?",
    a: `Yes. Under the result, Fix a detail opens the group photo in ${SPOTEDIT2_NAME}, already loaded, so you can change one spot, such as one person's stray hair or a collar, and keep everyone else as they are. It costs one ${SPOTEDIT2_NAME} edit, ${SPOTEDIT2_CREDITS_FROM} to ${SPOTEDIT2_CREDITS_MAX} credits by photo size. Faces you use often can be kept in My faces, so the next group photo starts with one click.`,
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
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
      about: [
        { "@type": "WebApplication", name: FACESWAP_PRO_LATEST_NAME, url: "https://nanopocket.ai/faceswap-pro", applicationCategory: "MultimediaApplication", operatingSystem: "Any (web browser)" },
        { "@type": "WebApplication", name: HEADSWAP_PRO_LATEST_NAME, url: "https://nanopocket.ai/headswap-pro", applicationCategory: "MultimediaApplication", operatingSystem: "Any (web browser)" },
      ],
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to swap faces in a group photo",
      inLanguage: "en",
      step: STEPS.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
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
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={FACESWAP_PRO_TOOL_URL}
              className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Swap faces in a group photo
            </a>
            <Link href="/auth/sign-up?next=%2Fface-studio%2Flaunch" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              One face a day free in {FACE_STUDIO_NAME}
            </Link>
          </div>

          <h2 className={h2}>Five people, five new faces</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { src: "five_in", cap: "Before: the original photo." },
              { src: "five_out", cap: `After: each of the five got their own new face in one run of ${FACESWAP_PRO_LATEST_NAME}. Hair, clothes and light are from the photo.` },
            ].map((f) => (
              <figure key={f.src} className="overflow-hidden rounded-2xl border border-border bg-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/faceswap-pro/media/${f.src}.webp`} alt={f.cap} width={1300} height={1200} loading="lazy" className="block h-auto w-full" />
                <figcaption className="px-4 py-3 text-xs text-muted-foreground">{f.cap}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            One run, no retouching. <Link href={FACESWAP_PRO_PATH} className="text-primary hover:underline">More {FACESWAP_PRO_LATEST_NAME} examples</Link>
          </p>

          <h2 className={h2}>One clip, three people, one changed</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-2xl border border-border bg-card">
              <video
                src="/facestudio-v/media/group_orig.mp4"
                poster="/facestudio-v/media/group_orig.jpg"
                controls
                muted
                loop
                playsInline
                preload="none"
                className="aspect-video w-full bg-black object-cover"
              />
              <figcaption className="px-4 py-3 text-xs text-muted-foreground">Before: the original clip.</figcaption>
            </figure>
            <figure className="overflow-hidden rounded-2xl border border-border bg-card">
              <video
                src="/facestudio-v/media/group_middle_swap.mp4"
                poster="/facestudio-v/media/group_middle_swap.jpg"
                controls
                muted
                loop
                playsInline
                preload="none"
                className="aspect-video w-full bg-black object-cover"
              />
              <figcaption className="flex items-start gap-3 px-4 py-3 text-xs text-muted-foreground">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/facestudio-v/media/gref_brunette.jpg" alt="Reference face used for the swap" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                <span>
                After: only the person in the middle was clicked and replaced; the two others and the background are as filmed.{" "}
                <Link href="/facestudio-v#choose" className="text-primary hover:underline">Pick someone else on the video page</Link>.
                </span>
              </figcaption>
            </figure>
          </div>

          <h2 className={h2}>Which tool for which group shot</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Tool</th>
                  <th className="px-4 py-3 font-medium">What changes</th>
                  <th className="px-4 py-3 font-medium">Credits</th>
                  <th className="px-4 py-3 font-medium">Output</th>
                </tr>
              </thead>
              <tbody>
                {TOOLS.map((t) => (
                  <tr key={t.name} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium">
                      <Link href={t.href} className="text-primary hover:underline">{t.name}</Link>
                    </th>
                    <td className="px-4 py-3 text-muted-foreground">{t.changes}</td>
                    <td className="px-4 py-3 text-muted-foreground">{t.price}</td>
                    <td className="px-4 py-3 text-foreground">{t.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>How to swap faces in a group photo</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>

          <h2 className={h2}>Why only the people you pick change</h2>
          <ul className="space-y-2">
            {WHY.map((w) => (
              <li key={w.term} className={`${listItem} list-disc`}>
                <strong className="text-foreground">{w.term}</strong>: {w.text}
              </li>
            ))}
          </ul>

          <h2 className={h2}>Tips for group photos</h2>
          <ul className="space-y-2">
            {TIPS.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>
        </div>
      </article>

      <FreeTierNote copy={GROUP_FREE_NOTE} lang="en" signUpHref="/auth/sign-up?next=%2Fface-studio%2Flaunch" />

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl">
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
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Head swap with the hair</Link>
              {" · "}
              <Link href="/best-free-face-swap" className="font-medium text-primary hover:underline">Free face swap</Link>
              {" · "}
              <Link href="/face-swap" className="font-medium text-primary hover:underline">Face swap online</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a group photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
