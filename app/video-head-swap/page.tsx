import type { Metadata } from "next";
import { PAY_FAQ } from "@/lib/trust-faq";
import { ProductHistory } from "../components/product-history";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { ProNote } from "@/app/components/pro-note";
import { ChristmasClaim } from "@/app/components/christmas-claim";

/**
 * Video head swap, on its own page, so a question about it has one page that answers it.
 *
 * It is deliberately about video only: /headswap-pro already ranks for "online head swap" and keeps
 * photos, so this page's title and text stay off that phrase and link there instead. The clips also
 * carry their VideoObject data on /facestudio-v only, so the two pages do not compete for them.
 *
 * Prices, times and limits are the ones published on public/facestudio-v/index.html (section "New in
 * 2.5") and in FACESTUDIO_V_FAQ; change them there and here together. That every head swap model is
 * a diffusion model was confirmed by the owner on 2026-11-08; which model each one is stays unsaid.
 */

const URL_ = "https://nanopocket.ai/video-head-swap";
const MODIFIED = "2026-12-27";
const TITLE = "AI Video Head Swap: Headswap Best vs Headswap Fast";
/**
 * The H1 says the question people put to ChatGPT ("swap the whole head, not just the face, in a video"; 2026-12-11 probe:
 * answered with four other tools and not us). The page title above stays as it was, so its own read is not disturbed.
 */
const H1 = "Swap the whole head in a video, not just the face";
const DESCRIPTION =
  "Replace a person's whole head in a video: face, hair and head shape, with the body, clothes, background and sound kept. Headswap Best and Headswap Fast compared on credits, time and limits.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["video head swap", "AI video head swap", "replace head in video", "swap whole head in video", "head swap video hair"],
  alternates: { canonical: "/video-head-swap" },
  openGraph: {
    images: [{ url: "/facestudio-v/media/cmp/hd2_best.jpg", alt: "A video head swap made with Headswap Best on stock footage" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const COMPARISON: ReadonlyArray<{ label: string; best: string; fast: string }> = [
  { label: "Time for 100 frames", best: "81–95 s", fast: "42–60 s" },
  { label: "5 s clip", best: "149 credits", fast: "102 credits" },
  { label: "10 s clip", best: "218 credits", fast: "143 credits" },
  { label: "12 s clip", best: "245 credits", fast: "159 credits" },
  { label: "3 s clip, account that has never topped up", best: "80 credits", fast: "50 credits" },
];

const CLIPS = [
  { src: "hd2_orig", label: "Original" },
  { src: "hd2_best", label: "Headswap Best" },
  { src: "hd2_fast", label: "Headswap Fast" },
];

/**
 * The automatic second try (live on every worker 2026-12-18 07:17 UTC; Matrix memory h3-preswap-retry): the full production flow re-run on
 * 28 earlier head swaps our likeness check had marked as not taken. Old second try (a new random seed) 3 pass, new (quick face swap first,
 * then the head drawn again on it) 12; the "original drawn back" group's likeness to the photo 0.25 -> 0.50. Hair is not changed by it, and
 * results that are only a little unlike the photo pass the check and get no retry, so the copy says neither. Same figures in
 * app/[locale]/facestudio-v/head-retry-section.tsx, public/facestudio-v/index.html #headretry, llms.txt and facts.json.
 */
const HEAD_RETRY = { total: 28, oldFixed: 3, newFixed: 12, likeBefore: "0.25", likeAfter: "0.50" };

const FAQ = [
  {
    q: "How do I swap the whole head in a video, not just the face?",
    a: `Use a head swap instead of a face swap. In ${FACESTUDIO_V_NAME}, upload the clip and one photo of the new head, then choose Headswap Fast or Headswap Best: the face, hair and head shape all come from the photo, and the body, clothes, background and sound stay as filmed. New accounts get ${SIGNUP_GRANT_CREDITS} free credits, enough for a 3-second clip; after one top-up a clip can be up to 12 seconds.`,
  },
  {
    q: "What is a video head swap?",
    a: "A video head swap replaces a person's whole head in a clip: the face, the hair and the head shape all come from one reference photo. The body, clothes, background, everyone else in the shot and the original sound stay as filmed. A video face swap changes only the face and keeps the original hair and head shape.",
  },
  {
    q: "What model does it use?",
    a: "Both Headswap Best and Headswap Fast are diffusion models. A diffusion model redraws the whole head, which is why the hair and head shape can change; a typical GAN face swapper replaces only the inner face.",
  },
  {
    q: "Which should I choose, Headswap Best or Headswap Fast?",
    a: "Headswap Best is for the highest quality. Headswap Fast is about 40% faster and uses about 35% fewer credits, and its quality may be slightly lower. Fast is a sensible first try on a new clip.",
  },
  {
    q: "How long can the clip be?",
    a: "Up to 12 seconds on an account that has topped up credits, and 3 seconds on an account that never has. A clip is counted by its frames, at 30 frames per second at most, so a 60 fps clip counts as twice as long as it plays. For longer clips, a face swap runs up to 60 seconds.",
  },
  {
    q: "How long does it take?",
    a: "Generation takes about 42 to 60 seconds per 100 frames in Headswap Fast and 81 to 95 seconds in Headswap Best, measured on our GPUs with the models already loaded. Requests are queued, so a clip may wait for its turn, and an account that has never topped up waits behind those that have.",
  },
  {
    // From the video head swap guide, merged into this page on 2026-12-23.
    q: "How do I prepare a clip for a clean head swap?",
    a: "Trim it to the part you need first: only that part counts. Keep the person whose head you replace large in the frame and not hidden behind hands, a microphone or props for long. Use a sharp, front-facing photo of the new head with the hair fully visible; if the result does not look like the photo, a sharper, more front-facing reference usually helps. If the head flickers or disappears for a moment, look for backlight, flare or something crossing the face in those frames, and trim around them.",
  },
  {
    q: "What does it cost, and what happens if it fails?",
    a: "It is paid for in credits and the exact price is shown before you start. If a video fails, the credits are returned. A head swap cannot be cancelled once you press Create.",
  },
  {
    q: "Does the mouth still match the words after the head swap?",
    a: "Yes, with Mouth fix. A swap can blur the mouth or move it a beat late; Mouth fix checks each speaking part against the original video and redraws the mouth from the original sound where it no longer matches (SyncNet 3.5 after a head swap, 7.3 after the fix, 7.0 for the originals, on four test clips). It costs only the frames it changes, at least 20 credits, and checking a finished video is free. Details and clips: /fix-lip-sync-after-face-swap.",
  },
  {
    q: "Can I try it for free?",
    a: `New accounts start with ${SIGNUP_GRANT_CREDITS} free credits, enough for a 3-second head swap. Videos from an account that has never topped up carry a moving NanoPocket watermark; one top-up removes it from later videos and unlocks the full 12 seconds.`,
  },
  {
    q: "What if the head in my video is small or far away?",
    a: "A small face now gets more room to be drawn in every head swap, at no extra cost. For the sharpest result, tick Sharper face when you start: the face is drawn again at the full output size after the upscale. It adds 20% to the head swap's credits, at least 10, and about 2 minutes for a 4-second clip. On our own test clips small faces came out with 1.4 to 2.1 times the detail; faces that already fill the frame change little. If a finished head swap came out small, the result page offers to make it again with Sharper face.",
  },
  {
    q: "What if the head swap gives me back the original person?",
    a: `Since December 18, 2026 it tries again on its own. A likeness check looks at every head swap; if the face is the original person's or unlike your photo, the head is redrawn a different way and the closer version is kept. No extra credits; it may add a few minutes. In a re-run of ${HEAD_RETRY.total} earlier failed head swaps, ${HEAD_RETRY.newFixed} passed with the new retry and ${HEAD_RETRY.oldFixed} with the old one. It doesn't save every swap, so a sharp, front-facing photo with the hair visible still helps most.`,
  },
  PAY_FAQ,
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    url: URL_,
    inLanguage: "en",
    dateModified: MODIFIED,
    author: { "@id": "https://nanopocket.ai#organization" },
    publisher: { "@id": "https://nanopocket.ai#organization" },
    about: { "@type": "SoftwareApplication", name: FACESTUDIO_V_NAME, url: "https://nanopocket.ai/facestudio-v" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
];

const MEDIA = "/facestudio-v/media/cmp";
/** Straight into the studio in head swap mode (signed-out visitors sign in first and come back here). */
const LAUNCH_FAST = "/facestudio-v/launch?m=head_fast";
const LAUNCH_BEST = "/facestudio-v/launch?m=head";
const LAUNCH_FACE = "/facestudio-v/launch?m=fast";

/** Section heading: a statement, then a quieter second line (the /facestudio-v page's style). */
function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <h2 className="text-balance text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
      {title}
      {sub && <span className="block text-neutral-500">{sub}</span>}
    </h2>
  );
}

const CHANGES: ReadonlyArray<{ label: string; head: string; face: string; headNew: boolean }> = [
  { label: "Face", head: "From the photo", face: "From the photo", headNew: true },
  { label: "Hair and hairline", head: "From the photo", face: "Kept from the video", headNew: true },
  { label: "Head shape", head: "From the photo", face: "Kept from the video", headNew: true },
  { label: "Expression and mouth movement", head: "Kept from the video", face: "Kept from the video", headNew: false },
  { label: "Body, clothes, background, other people", head: "Kept", face: "Kept", headNew: false },
  { label: "Original sound", head: "Kept", face: "Kept", headNew: false },
];

const STEPS: ReadonlyArray<{ title: string; text: string }> = [
  { title: "Upload a clip", text: "Up to 12 seconds. One person, large in the frame, works best." },
  { title: "Add one photo", text: "Sharp and front-facing, with the hair visible: the head in the photo is the head you get." },
  { title: "Pick Fast or Best", text: "The price is shown before it starts. If a video fails, the credits come back." },
];

const MOUTH_FIX = [
  { src: "mf_city", caption: "Rooftop video call, in English (Headswap Best)" },
  { src: "mf_cereal", caption: "Food vlog, in Chinese (Headswap Fast)" },
];

/** More head swaps, each as the original clip | the head swap, with the one reference photo. Stock footage (Pexels). */
const HSG = "/facestudio-v/media/hsg";
const EXAMPLES: ReadonlyArray<{ key: string; title: string; ref: string }> = [
  { key: "cross_gender", title: "Man to woman: the cap goes, her hair and glasses come in", ref: "ref_woman" },
  { key: "side_profile", title: "In profile, head down: the red hair becomes a new haircut", ref: "ref_ai_man" },
  { key: "hands_face", title: "Hands in front of the face stay in front", ref: "ref_woman" },
  { key: "low_angle", title: "Shot from below, against the sky", ref: "ref_woman" },
  { key: "guitar_sing", title: "Coloured stage light and smoke", ref: "ref_man" },
  { key: "band_multi", title: "Singing behind the mic: mouth and microphone kept", ref: "ref_man" },
];

function Ctas({ center = false }: { center?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${center ? "justify-center" : ""}`}>
      <Link
        href={LAUNCH_FAST}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-black transition-colors hover:bg-neutral-200"
      >
        Swap a head in a video
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <Link
        href={LAUNCH_BEST}
        className="inline-flex h-12 items-center rounded-full px-7 text-[15px] font-semibold text-white ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/[0.08]"
      >
        Use Headswap Best
      </Link>
    </div>
  );
}

function Tag({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur ${light ? "bg-white/90 text-black" : "bg-black/60 text-white"}`}
    >
      {children}
    </span>
  );
}

export default function VideoHeadSwapPage() {
  return (
    <main className="relative min-h-screen bg-black">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="pb-24 pt-24 lg:pt-32">
        {/* First screen. Phone order: heading, buttons, demo, then the answer paragraph (CSS order only). */}
        <header className="mx-auto flex max-w-6xl flex-col px-6">
          <p className="mb-4 text-center text-sm font-medium text-neutral-400">Video head swap · {FACESTUDIO_V_NAME}</p>
          <h1 className="mx-auto max-w-4xl text-balance text-center text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
            {H1}
          </h1>
          <p className="order-last mx-auto mt-10 max-w-2xl text-[15px] leading-7 text-neutral-400 lg:order-none lg:mt-6 lg:text-center">
            {/* Answer-first for the question ChatGPT answered without us on 12/11 (commit 691d7a2): keep the figures here. */}
            To change the whole head in a video, not just the face, use a head swap: {FACESTUDIO_V_NAME} replaces one
            person&apos;s face, hair and head shape with the head from one photo, in the browser, and keeps the body, clothes,
            background, everyone else in the shot and the original sound as filmed. It runs on two diffusion models, Headswap
            Best and Headswap Fast. Free to try: the {SIGNUP_GRANT_CREDITS} sign-up credits (email, no card) make a 3-second
            clip, 50 credits with Headswap Fast or 80 with Headswap Best, with a moving watermark. After one top-up a clip can
            be up to 12 seconds, without the watermark; for anything longer, a face swap runs up to 60 seconds and keeps the
            original hair.
          </p>
          <div className="mt-8">
            <Ctas center />
            <p className="mt-4 text-center text-xs text-neutral-500">
              The exact price is shown before a video starts. Runs in{" "}
              <Link href={FACESTUDIO_V_PAGE} className="underline-offset-4 hover:text-neutral-300 hover:underline">{FACESTUDIO_V_NAME}</Link>, in your browser.
            </p>
            {/* NanoPocket Pro: video counts toward it (owner, 12/22). */}
            <ProNote className="mx-auto mt-6 max-w-2xl" />
            <ChristmasClaim className="mx-auto mt-4 max-w-2xl text-left" />
          </div>

          {/* Your video + one photo -> the result. */}
          <figure className="relative mt-12 lg:mt-16">
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <div className="relative overflow-hidden rounded-2xl bg-neutral-900 ring-1 ring-white/10 sm:rounded-3xl">
                <video src={`${MEDIA}/hd2_orig.mp4`} poster={`${MEDIA}/hd2_orig.jpg`} muted loop autoPlay playsInline preload="metadata" className="block h-auto w-full" />
                <div className="absolute left-3 top-3"><Tag>Your video</Tag></div>
              </div>
              <div className="relative overflow-hidden rounded-2xl bg-neutral-900 ring-1 ring-white/25 sm:rounded-3xl">
                <video src={`${MEDIA}/hd2_best.mp4`} poster={`${MEDIA}/hd2_best.jpg`} muted loop autoPlay playsInline preload="metadata" className="block h-auto w-full" />
                <div className="absolute left-3 top-3"><Tag light>Head swap</Tag></div>
              </div>
            </div>
            {/* The one photo, between the two clips. */}
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${MEDIA}/hd2_ref.jpg`}
                alt="The one reference photo"
                width={112}
                height={112}
                className="h-16 w-16 rounded-full object-cover shadow-2xl ring-4 ring-black sm:h-28 sm:w-28"
              />
              <span className="rounded-full bg-black/80 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15">One photo</span>
            </div>
            <figcaption className="mx-auto mt-4 max-w-2xl text-center text-xs leading-relaxed text-neutral-500">
              Straight hair in the video, curls in the photo: the hair, hairline and head shape come from the photo; her smile,
              the body and the park stay. AI-generated test render (Headswap Best) on stock footage.
            </figcaption>
          </figure>
        </header>

        {/* New 2026-12-18: the automatic second try. Same container, heading and text sizes as the other sections. */}
        <section id="second-try" className="mx-auto mt-28 max-w-6xl scroll-mt-28 px-6">
          <p className="mb-4 text-sm font-medium text-neutral-400">December 18, 2026 · New in head swap</p>
          <SectionHead title="Wrong face?" sub="It tries again." />
          <p className="mt-6 max-w-2xl text-[15px] leading-7 text-neutral-400">
            If a head swap brings back the person from your video, it now redraws the head a different way and keeps the version
            that looks more like your photo. Automatic, at no extra cost.
          </p>
          <div className="mt-10 grid max-w-3xl grid-cols-3 gap-6">
            {[
              [`${HEAD_RETRY.newFixed}/${HEAD_RETRY.total}`, `failed swaps saved (was ${HEAD_RETRY.oldFixed}/${HEAD_RETRY.total})`, "1"],
              ["2×", "the likeness to your photo", "2"],
              ["0", "extra credits", ""],
            ].map(([n, label, fn]) => (
              <div key={label}>
                <p className="text-4xl font-semibold leading-none tracking-[-0.03em] text-white tabular-nums sm:text-5xl">{n}</p>
                <p className="mt-3 text-sm leading-snug text-neutral-400">
                  {label}
                  {fn && <sup className="ml-0.5 text-neutral-500">{fn}</sup>}
                </p>
              </div>
            ))}
          </div>
          <Link href={LAUNCH_FAST} className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline">
            Try a head swap <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <ol className="mt-8 max-w-3xl space-y-1 text-xs leading-relaxed text-neutral-500">
            <li>
              1. Of {HEAD_RETRY.total} earlier head swaps our likeness check marked as failed, {HEAD_RETRY.newFixed} passed after the new retry
              and {HEAD_RETRY.oldFixed} after the old one. More than half still fail.
            </li>
            <li>
              2. Where the original person came back. Likeness is a face-recognition score from 0 to 1: {HEAD_RETRY.likeBefore} before,{" "}
              {HEAD_RETRY.likeAfter} after.
            </li>
            <li>Runs only when a swap fails, and may add a few minutes. Both head swap modes, every account. Hair is unchanged.</li>
          </ol>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="More head swaps." sub="Each from one photo." />
          <div className="mt-10 grid gap-x-4 gap-y-8 md:grid-cols-2">
            {EXAMPLES.map((e) => (
              <figure key={e.key}>
                <div className="relative overflow-hidden rounded-3xl bg-neutral-900 ring-1 ring-white/10">
                  <video
                    src={`${HSG}/${e.key}.mp4`}
                    poster={`${HSG}/${e.key}.jpg`}
                    muted
                    loop
                    autoPlay
                    playsInline
                    preload="none"
                    width={800}
                    height={500}
                    className="block aspect-[8/5] h-auto w-full"
                  />
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-between">
                    <Tag>Original</Tag>
                    <Tag light>Head swap</Tag>
                  </div>
                  {/* The one photo, on the seam between the two halves. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${HSG}/${e.ref}.jpg`}
                    alt="The one reference photo for this head swap"
                    width={56}
                    height={56}
                    loading="lazy"
                    className="absolute bottom-3 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full object-cover ring-[3px] ring-black sm:h-14 sm:w-14"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-neutral-300">{e.title}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-xs text-neutral-500">
            Left: the stock clip. Right: the head swap, from the photo in the circle. AI-generated test renders on stock footage.
          </p>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="Head swap or face swap?" sub="One changes the face. The other, everything above the neck." />
          <p className="mt-6 max-w-2xl text-[15px] leading-7 text-neutral-400">
            A face swap changes the face and keeps the hair and head shape from the video. A head swap redraws all of it from
            your photo, which is why the woman above ends up with curls.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/25">
              <h3 className="text-xl font-semibold text-white">Head swap</h3>
              <p className="mt-1 text-sm text-neutral-400">Up to 12 s (3 s free) · minutes for a few seconds</p>
              <dl className="mt-6 space-y-3">
                {CHANGES.map((r) => (
                  <div key={r.label} className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3 text-sm">
                    <dt className="text-neutral-400">{r.label}</dt>
                    <dd className={r.headNew ? "font-medium text-white" : "text-neutral-300"}>{r.head}</dd>
                  </div>
                ))}
              </dl>
              <Link href={LAUNCH_FAST} className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline">
                Swap a head <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-3xl bg-white/[0.02] p-7 ring-1 ring-white/10">
              <h3 className="text-xl font-semibold text-white">Face swap</h3>
              <p className="mt-1 text-sm text-neutral-400">Up to 60 s (5 s free) · seconds with Fast</p>
              <dl className="mt-6 space-y-3">
                {CHANGES.map((r) => (
                  <div key={r.label} className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3 text-sm">
                    <dt className="text-neutral-400">{r.label}</dt>
                    <dd className="text-neutral-300">{r.face}</dd>
                  </div>
                ))}
              </dl>
              <Link href={LAUNCH_FACE} className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-300 hover:text-white hover:underline">
                Open face swap <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-neutral-400">
            Pick the head swap when the hair and head shape matter, or for a completely new look in a short clip. Pick the face
            swap for a different face with the same hair and expression, or for a long clip: it takes far less time.
          </p>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="Three steps." sub="No install, no editing." />
          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl bg-white/[0.03] p-7 ring-1 ring-white/10">
                <span className="text-4xl font-semibold tabular-nums tracking-tight text-neutral-600">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 text-lg font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Ctas />
          </div>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="The same clip, both models." sub="Headswap Best and Headswap Fast." />
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {CLIPS.map((c) => (
              <figure key={c.src} className="relative overflow-hidden rounded-3xl bg-neutral-900 ring-1 ring-white/10">
                <video
                  src={`${MEDIA}/${c.src}.mp4`}
                  poster={`${MEDIA}/${c.src}.jpg`}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="block h-auto w-full"
                />
                <figcaption className="absolute left-3 top-3"><Tag light={c.src !== "hd2_orig"}>{c.label}</Tag></figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs text-neutral-500">AI-generated test renders on stock footage, with a reference photo of a stock model.</p>

          <div className="mt-10 overflow-x-auto rounded-3xl ring-1 ring-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left">
                  <th className="px-6 py-4 font-medium text-neutral-500" />
                  <th className="px-6 py-4 font-semibold text-white">Headswap Best</th>
                  <th className="px-6 py-4 font-semibold text-white">Headswap Fast</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label} className="border-b border-white/[0.06] last:border-0">
                    <th scope="row" className="px-6 py-4 text-left font-normal text-neutral-400">{row.label}</th>
                    <td className="px-6 py-4 tabular-nums text-neutral-200">{row.best}</td>
                    <td className="px-6 py-4 tabular-nums text-neutral-200">{row.fast}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">
            Credits are for 1080p, one person, 30 fps. Times were measured on our GPUs with the models already loaded and do not
            include any wait in the queue. Headswap Fast&apos;s quality may be slightly lower than Headswap Best&apos;s. The exact
            price of your clip is shown before you start.
          </p>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="Talking clips stay in sync." sub="Mouth fix, after the head swap." />
          <p className="mt-6 max-w-2xl text-[15px] leading-7 text-neutral-400">
            A head swap can blur the mouth or move it a beat late. Mouth fix checks each speaking part against the original video
            and redraws the mouth from the original sound where it no longer matches. Checking a finished video is free.{" "}
            <Link href="/fix-lip-sync-after-face-swap" className="font-medium text-white underline-offset-4 hover:underline">How Mouth fix works</Link>
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {MOUTH_FIX.map((c) => (
              <figure key={c.src}>
                <div className="relative overflow-hidden rounded-3xl bg-neutral-900 ring-1 ring-white/10">
                  <video src={`${MEDIA}/${c.src}.mp4`} poster={`${MEDIA}/${c.src}.jpg`} controls playsInline preload="none" className="block h-auto w-full" />
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-between">
                    <Tag>Headswap only</Tag>
                    <Tag light>Mouth fix</Tag>
                  </div>
                </div>
                <figcaption className="mt-3 text-xs text-neutral-500">{c.caption} · with sound</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="Where it works best." sub="And where it does not." />
          <ul className="mt-8 max-w-3xl space-y-3 text-[15px] leading-7 text-neutral-400">
            <li>Use a sharp, front-facing reference photo with the whole face visible.</li>
            <li>The face in the video should be large enough to see clearly, and not covered by hands, microphones or props.</li>
            <li>In heavy lens flare or strong backlight the head can be lost for a moment.</li>
            <li>If two people are equally prominent, the studio asks you to choose instead of guessing.</li>
          </ul>
        </section>

        <section id="music-videos-short-dramas-ads" className="mx-auto mt-28 max-w-6xl scroll-mt-28 px-6">
          <SectionHead title="Music videos, short dramas and ads." sub="One shot at a time." />
          <div className="mt-8 max-w-3xl space-y-3 text-[15px] leading-7 text-neutral-400">
            <p>
              Each head swap changes one person in one shot of up to 12 seconds and keeps the expression, the mouth movement and the
              original sound. For a music video or an episode, cut the edit into shots, swap the shots in which that person appears,
              and put them back in your editor. Use the same photo of the new head for every shot, so the person looks the same
              throughout.
            </p>
            <p>
              For longer shots in which only the face needs to change, a{" "}
              <Link href="/video-face-swap#music-videos-short-dramas-ads" className="text-white underline underline-offset-4">video face swap</Link>{" "}
              runs up to 60 seconds a clip. Use only faces of people who have agreed to it, and check the{" "}
              <Link href="/terms" className="text-white underline underline-offset-4">Terms</Link> for how results may be used.
            </p>
          </div>
        </section>

        <ProductHistory product="video-head" name="Video head swap" dark className="mt-28" />

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <SectionHead title="Questions." />
          <div className="mt-8 max-w-3xl divide-y divide-white/10 border-y border-white/10">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-medium text-white">
                  <h3>{f.q}</h3>
                  <span aria-hidden="true" className="text-xl leading-none text-neutral-500 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-28 max-w-6xl px-6">
          <div className="rounded-[2rem] bg-white/[0.04] px-6 py-14 text-center ring-1 ring-white/10 sm:px-12">
            <p className="text-balance text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">Try it on your own clip.</p>
            <p className="mx-auto mb-8 mt-3 max-w-md text-sm text-neutral-400">
              {SIGNUP_GRANT_CREDITS} free credits for new accounts: a 3-second head swap (with a watermark), no card.
            </p>
            <Ctas center />
          </div>

          <div className="mt-12 max-w-3xl text-sm leading-relaxed text-neutral-500">
            <p>
              Working with a photo instead? <Link href="/headswap-pro" className="text-neutral-300 underline-offset-4 hover:underline">{HEADSWAP_PRO_NAME}</Link> is
              our tool for images, and <Link href="/head-swap" className="text-neutral-300 underline-offset-4 hover:underline">AI head swap online</Link> compares every head swap we offer, photo and video. How diffusion differs from a GAN is in{" "}
              <Link href="/blog/diffusion-head-swap-vs-gan-face-swap" className="text-neutral-300 underline-offset-4 hover:underline">Diffusion Head Swap vs GAN Face Swap</Link>,
              and live job figures are on the <Link href="/data/face-swap-stats" className="text-neutral-300 underline-offset-4 hover:underline">statistics page</Link>.
            </p>
            <p className="mt-3">Use a face only if you have the right to. NanoPocket asks you to confirm it before a video starts.</p>
          </div>
        </section>
      </article>
      <Footer />
    </main>
  );
}
