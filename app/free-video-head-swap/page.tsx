import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
} from "@/lib/free-tier";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { VIDEO_DAILY_FREE_PUBLIC as DF, VIDEO_DAILY_FREE_PUBLIC_CAP as DF_CAP, VIDEO_DAILY_FREE_SECONDS as DF_S } from "@/lib/facestudio-v-daily-free-rules";
import { HAIR_FAQ, PAY_FAQ, PRIVACY_FAQ } from "@/lib/trust-faq";
import { OTHER_APPS_READ_ON, OTHER_APPS_READ_ON_ISO, OTHER_HEAD_SWAP_TOOLS } from "@/lib/head-swap-competitors";

/**
 * /free-video-head-swap (2026-12-14): the /video-face-swap pattern applied to video head swap.
 *
 * Why this question: /video-face-swap (12/4) took ChatGPT sign-ups from 0 to 20-27 a day because (1) many people ask it,
 * (2) ChatGPT cannot do it itself, (3) the question asks what is free, and (4) the page answers with free limits as
 * numbers that beat the other tools'. "Free video head swap" has all four and its sign-ups pay far more often (ChatGPT
 * sign-ups landing on /video-head-swap: 3 of 22 paid, vs 2 of 175 on /video-face-swap, 11/16-12/13). Logged-out probes
 * 12/12-12/14 named iSamurai, AKOOL, iMideo, Oiiyao, Magic Hour, never us.
 *
 * The numbers: none of the five tools in lib/head-swap-competitors.ts gives a free video head swap on its own pages
 * (read 2026-12-12), and ours does. /video-head-swap keeps its own title and H1 (its read is due 12/18-19); this page
 * answers the "free" question and links there for modes and examples. Do not name or describe the model here.
 * Prices, lengths and modes must match /video-head-swap and public/facestudio-v/index.html.
 */

const URL_ = "https://nanopocket.ai/free-video-head-swap";
const MODIFIED = "2026-12-21";
const VIDEO_HEAD_SWAP_MAX_SECONDS = 12; // same figure as lib/head-swap-copy.ts and /video-head-swap
const FAST_CLIPS = Math.floor(SIGNUP_GRANT_CREDITS / FREE_VIDEO_HEAD_SWAP_FAST_CREDITS);
const FAST_CLIPS_WORD = ["no", "one", "two", "three", "four", "five"][FAST_CLIPS] ?? String(FAST_CLIPS);
const TITLE = "Free AI Video Head Swap Online, Hair Included";
const H1 = "Free video head swap online: the whole head, hair included";
const DESCRIPTION = `Swap a person's whole head in a video for free: face, hair and head shape. ${SIGNUP_GRANT_CREDITS} credits on sign-up (email, no card) make ${FAST_CLIPS_WORD} ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second clips in 1080p, sound kept. Up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} s after one top-up.`;
const ANSWER = `NanoPocket's ${FACESTUDIO_V_NAME} swaps a person's whole head in a video, in the browser: the face, the hair and the head shape come from one photo, and the body, clothes, background, everyone else and the original sound stay as filmed. It is free to try: a new account gets ${SIGNUP_GRANT_CREDITS} credits on sign-up (an email, no card), and a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second head swap in 1080p costs ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits in Headswap Fast or ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} in Headswap Best, so the free credits make ${FAST_CLIPS} Fast clips or one Best clip. Free clips carry a moving watermark; one top-up removes it and allows clips up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds. Of the five other head swap tools below, none offers a free video head swap on its own pages.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["free video head swap", "AI video head swap free", "head swap video online free", "swap head in video free", "video head swap with hair"],
  alternates: { canonical: "/free-video-head-swap" },
  openGraph: {
    images: [{ url: "/facestudio-v/media/cmp/hd2_fast.jpg", alt: "A free video head swap made with Headswap Fast on stock footage" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const MEDIA = "/facestudio-v/media/cmp";
const LAUNCH_FAST = "/facestudio-v/launch?m=head_fast";

const FREE_ROWS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Free credits", value: `${SIGNUP_GRANT_CREDITS} on sign-up, with an email; no card` },
  { label: "Longest free clip", value: `${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds` },
  { label: "Free clips", value: `${FAST_CLIPS} in Headswap Fast (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits each), or 1 in Headswap Best (${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} credits)` },
  { label: "Output", value: "1080p, with the original sound" },
  { label: "What changes", value: "Face, hair and head shape, from one photo" },
  { label: "What stays", value: "Expression and mouth movement, body, clothes, background, other people" },
  { label: "Watermark", value: "A moving NanoPocket watermark on free clips; gone after one top-up" },
  { label: "After one top-up", value: `Clips up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds, no watermark` },
];

const STEPS = [
  "Sign up with an email (no card) and open the video studio in head swap mode.",
  `Upload a clip of up to ${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds with one person large in the frame.`,
  "Add one sharp, front-facing photo with the hair visible: that head is the head you get.",
  "Choose Headswap Fast for your first try. The price is shown before it starts, and if a video fails the credits come back.",
];

const FAQ = [
  {
    q: "Is there a free AI video head swap?",
    a: `Yes. NanoPocket gives ${SIGNUP_GRANT_CREDITS} free credits on sign-up (email, no card), enough for ${FAST_CLIPS_WORD} ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second head swaps in Headswap Fast or one in Headswap Best, in 1080p with the sound kept. Of Magic Hour, iSamurai, iMideo, oVideo and AKOOL, none offers a free video head swap on its own pages (read ${OTHER_APPS_READ_ON}).`,
  },
  {
    q: "Does a free video head swap change the hair too?",
    a: "Yes. A head swap takes the face, the hair and the head shape from the photo. A face swap changes only the inner face and keeps the hair from the video.",
  },
  {
    q: "Is the free video watermarked?",
    a: `Yes, free clips carry a moving NanoPocket watermark. One top-up removes it from later videos and raises the limit to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds.`,
  },
  ...(DF
    ? [
        {
          q: "Is there a free video swap I can make every day?",
          a: `For face swaps, yes: every account that has not bought credits gets one Fast video face swap a day, up to ${DF_S} seconds, with no watermark and at the video's own size, on top of the sign-up credits; the site gives out up to ${DF_CAP} a day in all. Head swaps are not part of it: they use the sign-up credits, as above.`,
        },
      ]
    : []),
  {
    q: "How long can a free video head swap be?",
    a: `${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds on an account that has never topped up, and ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds after one top-up. Clips are counted at 30 frames per second at most, so a 60 fps clip counts as twice as long as it plays.`,
  },
  {
    q: "Can I swap a head in a longer video for free?",
    a: `Not with us: head swaps go up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds. iSamurai (paid plans, up to 2 minutes) and iMideo (up to 120 seconds) take longer clips. To keep the original hair, our video face swap goes up to 60 seconds.`,
  },
  {
    q: "Do I need to install an app?",
    a: "No. It runs in the browser.",
  },
  {
    q: "Does the mouth still match the words after a video head swap?",
    a: "Not always: a new head can blur the mouth or move it a beat late. Mouth fix checks each part where the person speaks against your original video and redraws the mouth from the original sound only where it no longer matches. In our four test clips the lip-sync score went from 7.0 in the originals to 3.5 after a head swap and back to 7.3 with Mouth fix. It works with Headswap Fast and Headswap Best, for one person per video, and you pay only for the frames it changes, at least 20 credits. Details: /fix-lip-sync-after-face-swap.",
  },
  {
    q: "What if the face in my video is small or far away?",
    a: "Head swaps give a small face more room to be drawn, for everyone at no extra cost. For the sharpest result, tick Sharper face: after the upscale the face is drawn again at full output size. It adds 20% to the head swap's credits (at least 10) and about 2 minutes for a 4-second clip, and in our tests it gave small faces 1.4 to 2.1 times the detail. A face that already fills the frame changes little.",
  },
  {
    q: "What if the head swap gives me back the original person?",
    a: "Since December 18, 2026 it tries again on its own, free swaps included. If the face is the original person's or unlike your photo, the head is redrawn a different way and the closer version is kept, at no extra credits. In a re-run of 28 earlier failed head swaps, 12 passed with the new retry and 3 with the old one. A sharp, front-facing photo still helps most. Details: /video-head-swap#second-try.",
  },
  HAIR_FAQ,
  PAY_FAQ,
  PRIVACY_FAQ.en,
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";
const td = "px-4 py-3 text-muted-foreground";

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener nofollow" className="font-medium text-foreground hover:underline">
      {children}
    </a>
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
      datePublished: "2026-12-14",
      dateModified: MODIFIED,
      image: `https://nanopocket.ai${MEDIA}/hd2_fast.jpg`,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: { "@type": "SoftwareApplication", name: FACESTUDIO_V_NAME, url: "https://nanopocket.ai/facestudio-v" },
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
            By NanoPocket · Updated <time dateTime={MODIFIED}>December 14, 2026</time> · Other tools&rsquo; facts from their own sites, read on{" "}
            <time dateTime={OTHER_APPS_READ_ON_ISO}>{OTHER_APPS_READ_ON}</time>
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={LAUNCH_FAST} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try a free video head swap
            </a>
            <Link href="/video-head-swap" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Headswap Fast vs Best
            </Link>
          </div>
          {DF && (
            <p className="mt-4 text-sm text-muted-foreground">
              Only the face?{" "}
              <Link href="/video-face-swap#free-daily" className="font-medium text-primary hover:underline">
                One {DF_S}-second video face swap a day is free, with no watermark →
              </Link>
            </p>
          )}

          <h2 className={h2}>A free head swap, start to finish</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { src: "hd2_orig", label: "Original clip" },
              { src: "hd2_fast", label: "Headswap Fast, the mode a free account starts with" },
            ].map((c) => (
              <figure key={c.src} className="overflow-hidden rounded-2xl border border-border bg-card">
                <video src={`${MEDIA}/${c.src}.mp4`} poster={`${MEDIA}/${c.src}.jpg`} muted loop autoPlay playsInline preload="metadata" className="block h-auto w-full" />
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">{c.label}</figcaption>
              </figure>
            ))}
            <figure className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${MEDIA}/hd2_ref.jpg`} alt="The one photo the new head comes from" className="block h-auto w-full" loading="lazy" />
              <figcaption className="px-4 py-3 text-sm text-muted-foreground">The one photo: face, hair and head shape come from here</figcaption>
            </figure>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Stock footage. Shown without the free-tier watermark; free clips carry one.</p>

          <h2 className={h2}>What the free tier gives you</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {FREE_ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-56 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Is a video head swap free anywhere else?</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            We make NanoPocket. These rows are what each tool&rsquo;s own page says, read on {OTHER_APPS_READ_ON}; we did not test them for this page.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Tool</th>
                  <th className="px-4 py-3 font-medium">Video head swap</th>
                  <th className="px-4 py-3 font-medium">Video output</th>
                  <th className="px-4 py-3 font-medium">Free to try</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50 align-top">
                  <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                    <Link href="/video-head-swap" className="hover:underline">NanoPocket</Link>
                  </th>
                  <td className={td}>Up to {VIDEO_HEAD_SWAP_MAX_SECONDS} s a clip ({FREE_VIDEO_HEAD_SWAP_SECONDS} s before a first top-up)</td>
                  <td className={td}>1080p or 4K</td>
                  <td className={td}>Yes: {FAST_CLIPS_WORD} free {FREE_VIDEO_HEAD_SWAP_SECONDS}-second clips in 1080p, watermarked</td>
                </tr>
                {OTHER_HEAD_SWAP_TOOLS.map((t) => (
                  <tr key={t.name} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                      <Ext href={t.source}>{t.name}</Ext>
                    </th>
                    <td className={td}>{t.video}</td>
                    <td className={td}>{t.videoRes}</td>
                    <td className={td}>{t.free}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Plans change; check the vendor&rsquo;s page before you pay. If a row about your product is wrong,{" "}
            <Link href="/contact" className="text-primary hover:underline">tell us</Link> and we will correct it.
          </p>

          <h2 className={h2}>How to do it</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>

          <h2 className={h2}>Where another tool is the better pick</h2>
          <ul className="space-y-2">
            <li className={`${listItem} list-disc`}>Your clip is longer than {VIDEO_HEAD_SWAP_MAX_SECONDS} seconds: iSamurai (paid plans, up to 2 minutes) and iMideo (up to 120 seconds) take longer clips.</li>
            <li className={`${listItem} list-disc`}>You only need a photo and no account: Magic Hour does 3 photo head swaps a day without sign-up.</li>
          </ul>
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
              <Link href="/video-head-swap" className="font-medium text-primary hover:underline">Video head swap</Link>
              {" · "}
              <Link href="/video-face-swap" className="font-medium text-primary hover:underline">Free video face swap</Link>
              {" · "}
              <Link href="/best-ai-head-swap" className="font-medium text-primary hover:underline">Best AI head swap tools</Link>
              {" · "}
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Photo head swap</Link>
              {" · "}
              <Link href="/faceswap-pro" className="font-medium text-primary hover:underline">Photo face swap (FaceSwap Pro)</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a video before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
