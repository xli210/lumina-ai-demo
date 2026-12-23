import type { Metadata } from "next";
import { PAY_FAQ } from "@/lib/trust-faq";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_LATEST_NAME,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_NAME,
  HEADSWAP_PRO_TOOL_URL,
} from "@/lib/headswap-pro";
import { googleNoindex } from "@/lib/google-noindex";

/**
 * /magic-hour-head-swap-alternative (2026-12-14): the /video-face-swap pattern for Nano HeadSwap Pro (photo).
 *
 * The "free" question is not ours to win for photo head swaps (Magic Hour: free, no sign-up, no watermark). What we win
 * on is size and detail, and the question that carries it is "an alternative to Magic Hour": the logged-out ChatGPT probe
 * on 2026-12-12 put NanoPocket #1 for "Magic Hour alternatives with better skin detail" and #2 for "whole head with hair,
 * photo or short video". People asking it have already used Magic Hour and hit its limits, so they are closer to paying.
 *
 * Facts and their sources:
 * - Our measurement, 2026-11-25 (public/quality-test/2026-11, /data/face-swap-skin-test): the same 2816×1536 photo came
 *   back 640×344 from Magic Hour's free, no-sign-up head swap and 2080×1120 from Nano HeadSwap Pro (version 1.0, the
 *   version then). Say the version and the date; do not claim "the photo's own resolution" here.
 * - Magic Hour's own pages, read 2026-12-15: head swap page "Replace the whole head, including hair. Free, no sign up,
 *   no watermark."; pricing page Creator $19/month or $12/month billed yearly, "Resolution and credit cost vary by tool".
 *   Its daily free count is not on the page as read; do not state one.
 * - Ours: lib/headswap-pro.ts and lib/credits.ts. Dollar figures only for Magic Hour's plans and our pack price.
 */

const URL_ = "https://nanopocket.ai/magic-hour-head-swap-alternative";
const MODIFIED = "2026-12-15";
const READ_ON = "December 15, 2026";
const PRO_FREE = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);
const MQ = "/quality-test/2026-11";

const TITLE = "Magic Hour Head Swap Alternative, at Full Size";
const H1 = "A Magic Hour head swap alternative: bigger results, real skin detail, group photos";
const DESCRIPTION = `In our test the same photo came back 640×344 from Magic Hour's free head swap and 2080×1120 from ${HEADSWAP_PRO_NAME}. Whole head with hair, up to ${HEADSWAP_PRO_MAX_PEOPLE} people per photo, ${PRO_FREE} free on sign-up.`;
const ANSWER = `If Magic Hour's free head swap comes out too small or too soft, ${HEADSWAP_PRO_LATEST_NAME} from NanoPocket is the alternative built for size and detail. In our test on ${"November 25, 2026"}, the same 2816×1536 photo came back 640×344 from Magic Hour's free, no-sign-up head swap and 2080×1120 from ${HEADSWAP_PRO_NAME}: about ten times the pixels, with pores, stubble and wrinkles still visible. It swaps the whole head, hair included, gives a new head to each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one group photo, and after a first top-up puts one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos at once. A new account gets ${SIGNUP_GRANT_CREDITS} free credits (email, no card): ${PRO_FREE} head swaps at ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits each, with a watermark until the first top-up. Magic Hour is still the better pick if you want a head swap with no account and no watermark at all.`;

export const metadata: Metadata = {
  ...googleNoindex("/magic-hour-head-swap-alternative"),
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["magic hour head swap alternative", "magic hour alternative", "head swap high resolution", "head swap full resolution", "head swap group photo", "AI head swap with hair"],
  alternates: { canonical: "/magic-hour-head-swap-alternative" },
  openGraph: {
    images: [{ url: `${MQ}/p1_headswap_pro.webp`, alt: "A Nano HeadSwap Pro head swap from the skin texture test" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const ROWS: ReadonlyArray<{ label: string; mh: string; ours: string }> = [
  { label: "Whole head, hair included", mh: "Yes, on its head swap page", ours: "Yes" },
  { label: "Result size in our test (same 2816×1536 photo)", mh: "640×344, free tier without an account", ours: "2080×1120 (Pro 1.0, Nov 25, 2026)" },
  { label: "Free to try", mh: "Yes: no sign-up, no watermark, on its page", ours: `${PRO_FREE} head swaps with the ${SIGNUP_GRANT_CREDITS} sign-up credits (email, no card); watermarked` },
  { label: "Group photo", mh: "Not stated on its head swap page", ours: `A new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo` },
  { label: "Many photos at once", mh: "Not stated", ours: `One head into up to ${HEADSWAP_PRO_BATCH_MAX} photos, after a first top-up` },
  { label: "Takes per run", mh: "Not stated", ours: `Up to ${HEADSWAP_PRO_MAX_VARIATIONS} variations, ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits each` },
  { label: "Paying", mh: "Creator plan $19/month, or $12/month billed yearly", ours: "Credit packs from $5, no subscription" },
];

const WHEN_MH = [
  "You want a head swap with no account and no watermark: Magic Hour's free tier has neither; ours asks for an email and marks free results.",
  "You only post small images, where 640 pixels wide is enough.",
  "You already pay for Magic Hour for its other tools.",
];

const STEPS = [
  "Sign up with an email (no card) and open Nano HeadSwap Pro.",
  "Upload the photo to change and one sharp photo of the new head, with the hair visible.",
  `Press Swap head. Each take costs ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits; if a take fails, the credits come back.`,
  "Not quite the person? Rate the result and try the other model (2.0 or 1.0) on the same photos, at the same price.",
];

const FAQ = [
  {
    q: "What is a good alternative to Magic Hour's head swap?",
    a: `${HEADSWAP_PRO_LATEST_NAME}, if the result size and skin detail matter. In our test the same photo came back 640×344 from Magic Hour's free tier and 2080×1120 from ${HEADSWAP_PRO_NAME}. It also does group photos (up to ${HEADSWAP_PRO_MAX_PEOPLE} people) and batches of up to ${HEADSWAP_PRO_BATCH_MAX} photos.`,
  },
  {
    q: "Why is my Magic Hour head swap blurry?",
    a: "Without an account, Magic Hour returned a 640-pixel-wide image in our test, so it looks soft when you view it large or crop it. Magic Hour's pricing page says resolution varies by tool and plan.",
  },
  {
    q: "Is Nano HeadSwap Pro free?",
    a: `You can try it free: ${SIGNUP_GRANT_CREDITS} credits on sign-up (email, no card) make ${PRO_FREE} head swaps, with a watermark. One top-up, from $5, removes the watermark from later results.`,
  },
  {
    q: "Does it keep the hair?",
    a: "It replaces it: a head swap takes the face, the hair and the head shape from the new head photo, and keeps the body, clothes and background.",
  },
  {
    q: "Did Magic Hour pay for or approve this page?",
    a: `No. We make NanoPocket. Magic Hour's rows come from its own pages, read on ${READ_ON}, and from our own test of its free tier on November 25, 2026, published with the method on the skin texture test page.`,
  },
  PAY_FAQ,
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";
const td = "px-4 py-3 text-muted-foreground";

function Shot({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={caption} loading="lazy" className="block h-auto w-full" />
      <figcaption className="px-4 py-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      datePublished: MODIFIED,
      dateModified: MODIFIED,
      image: `https://nanopocket.ai${MQ}/p1_headswap_pro.webp`,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: { "@type": "SoftwareApplication", name: HEADSWAP_PRO_LATEST_NAME, url: "https://nanopocket.ai/headswap-pro" },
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
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="mb-5 text-xs text-muted-foreground">
            By NanoPocket, the maker of {HEADSWAP_PRO_NAME} · Magic Hour&rsquo;s facts from its own pages, read on{" "}
            <time dateTime={MODIFIED}>{READ_ON}</time>, and our test of its free tier · Magic Hour did not pay for or review this page
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={HEADSWAP_PRO_TOOL_URL} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try {HEADSWAP_PRO_NAME} free
            </a>
            <Link href="/data/face-swap-skin-test" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              See the full test and method
            </Link>
          </div>

          <h2 className={h2}>Same photo, same new head</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Shot src={`${MQ}/p1_target.webp`} caption="The photo (2816×1536, AI-generated)" />
            <Shot src={`${MQ}/p1_reference.webp`} caption="The new head (AI-generated)" />
            <Shot src={`${MQ}/p1_magichour_free_zoom.webp`} caption="Magic Hour, free: 640×344, cheek area at the same size" />
            <Shot src={`${MQ}/p1_headswap_pro_zoom.webp`} caption={`${HEADSWAP_PRO_NAME} 1.0: 2080×1120, cheek area at the same size`} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            One run each on November 25, 2026, Magic Hour without an account. Full-size files, the other tools we tested and the method are on the{" "}
            <Link href="/data/face-swap-skin-test" className="text-primary hover:underline">skin texture test</Link> page.
            We also ran a <Link href="/head-swap-test" className="text-primary hover:underline">five-tool head swap test</Link> (NanoPocket, VidMage, Magic Hour, HeadSwap.app, Vidnoz) on the same photos, every result shown.
          </p>

          <h2 className={h2}>Magic Hour and {HEADSWAP_PRO_NAME}, side by side</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium">
                    <a href="https://magichour.ai/products/head-swap" rel="noopener nofollow" className="hover:underline">Magic Hour head swap</a>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/headswap-pro" className="hover:underline">{HEADSWAP_PRO_LATEST_NAME}</Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-56 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.mh}</td>
                    <td className={td}>{r.ours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Magic Hour&rsquo;s column: its <a href="https://magichour.ai/products/head-swap" rel="noopener nofollow" className="text-primary hover:underline">head swap page</a> and{" "}
            <a href="https://magichour.ai/pricing" rel="noopener nofollow" className="text-primary hover:underline">pricing page</a>, read on {READ_ON}, plus our test above. Its paid plans may return larger
            images; we compared the free tier most people try first. If something here is wrong,{" "}
            <Link href="/contact" className="text-primary hover:underline">tell us</Link> and we will correct it.
          </p>

          <h2 className={h2}>When Magic Hour is the better pick</h2>
          <ul className="space-y-2">
            {WHEN_MH.map((w) => (
              <li key={w} className={`${listItem} list-disc`}>{w}</li>
            ))}
          </ul>

          <h2 className={h2}>Switching takes a minute</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>
        </div>
      </article>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-6xl">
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
              <Link href="/headswap-pro" className="font-medium text-primary hover:underline">{HEADSWAP_PRO_NAME}</Link>
              {" · "}
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Head swap</Link>
              {" · "}
              <Link href="/best-ai-head-swap" className="font-medium text-primary hover:underline">Best AI head swap tools</Link>
              {" · "}
              <Link href="/data/face-swap-skin-test" className="font-medium text-primary hover:underline">Skin texture test</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
