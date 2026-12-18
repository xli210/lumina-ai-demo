import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";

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
const MODIFIED = "2026-12-18";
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
    q: "What does it cost, and what happens if it fails?",
    a: "It is paid for in credits and the exact price is shown before you start. If a video fails, the credits are returned. A head swap cannot be cancelled once you press Create.",
  },
  {
    q: "What if the head swap gives me the original person back, or a face that doesn't look like my photo?",
    a: `Every head swap now gets a likeness check (since December 18, 2026). When it finds the original person drawn back, or a face unlike the photo, the head swap tries once more on its own, a different way: a quick face swap puts the new face in place first, the whole head is drawn again on top of it, and the version closer to your photo is kept. It costs no extra credits and can add a few minutes to that video. On ${HEAD_RETRY.total} earlier head swaps that had come out wrong, the new second try made ${HEAD_RETRY.newFixed} pass the check, against ${HEAD_RETRY.oldFixed} for the old one; where the original person had come back, likeness to the photo went from ${HEAD_RETRY.likeBefore} to ${HEAD_RETRY.likeAfter} on average. It does not fix every case, and a face that is only a little unlike the photo is not caught, so a sharp, front-facing photo with the hair visible still helps most.`,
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
            Best and Headswap Fast, and a head swap that brings the original person back now tries once more on its own, at no
            extra cost. Free to try: the {SIGNUP_GRANT_CREDITS} sign-up credits (email, no card) make a 3-second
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

        {/* New 2026-12-18: the automatic second try. No clip: the rescued jobs are customers' videos. */}
        <section id="second-try" className="mx-auto mt-28 max-w-6xl scroll-mt-28 px-6">
          <p className="mb-4 text-sm font-medium text-neutral-400">New · December 18, 2026</p>
          <SectionHead title="The wrong face comes back far less often." sub="A head swap that doesn't take now tries again, a different way." />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 text-[15px] leading-7 text-neutral-300">
              <p>
                A head swap can sometimes draw the person from your video back, or a face that looks like no one in your photo. A
                likeness check now looks at every head swap. When it sees that, the swap first puts the new face in place with a
                quick face swap, then draws the whole head again on top of it, and keeps whichever version looks more like your
                photo.
              </p>
              <p className="text-neutral-400">
                Nothing to tick and no extra credits: it runs by itself in Headswap Best and Headswap Fast, on every account, only
                on a head swap that did not take, and can add a few minutes to that video. It is about whose face it is; the hair
                and head shape come out as before. It does not fix every case: more than half of the head swaps in the table still did
                not come out right, and a face that is only a little unlike the photo is not caught by the check. If a head swap
                of yours came out as the wrong person before, it is worth running again.
              </p>
            </div>
            <div className="rounded-3xl bg-neutral-900 p-6 ring-1 ring-white/10">
              <h3 className="text-base font-semibold text-white">{HEAD_RETRY.total} earlier head swaps that came out wrong, run again</h3>
              <table className="mt-4 w-full text-sm tabular-nums">
                <thead>
                  <tr className="text-neutral-500">
                    <th />
                    <th scope="col" className="py-1 text-right font-normal">Old second try</th>
                    <th scope="col" className="py-1 text-right font-semibold text-white">New second try</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-white/10">
                    <th scope="row" className="py-3 pr-2 text-left font-normal text-neutral-400">Now pass the likeness check</th>
                    <td className="py-3 text-right text-neutral-400">{HEAD_RETRY.oldFixed} / {HEAD_RETRY.total}</td>
                    <td className="py-3 text-right font-semibold text-white">{HEAD_RETRY.newFixed} / {HEAD_RETRY.total}</td>
                  </tr>
                  <tr className="border-t border-white/10">
                    <th scope="row" className="py-3 pr-2 text-left font-normal text-neutral-400">Likeness to the photo, where the original person had come back</th>
                    <td className="py-3 text-right text-neutral-400">{HEAD_RETRY.likeBefore}</td>
                    <td className="py-3 text-right font-semibold text-white">{HEAD_RETRY.likeAfter}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                The old second try only drew the head again from a different random start. Likeness is scored by a
                face-recognition model, from 0 to 1. Head swaps made before the change that our check had marked as not taken,
                run again through the old and the new process; a measurement, not a benchmark.
              </p>
            </div>
          </div>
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
                    alt=""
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

        <section className="mx-auto mt-28 max-w-5xl px-6">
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

        <section className="mx-auto mt-28 max-w-5xl px-6">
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

        <section className="mx-auto mt-28 max-w-3xl px-6">
          <SectionHead title="Where it works best." sub="And where it does not." />
          <ul className="mt-8 space-y-3 text-[15px] leading-7 text-neutral-400">
            <li>Use a sharp, front-facing reference photo with the whole face visible.</li>
            <li>The face in the video should be large enough to see clearly, and not covered by hands, microphones or props.</li>
            <li>In heavy lens flare or strong backlight the head can be lost for a moment.</li>
            <li>If two people are equally prominent, the studio asks you to choose instead of guessing.</li>
          </ul>
        </section>

        <section className="mx-auto mt-28 max-w-3xl px-6">
          <SectionHead title="Questions." />
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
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

        <section className="mx-auto mt-28 max-w-5xl px-6">
          <div className="rounded-[2rem] bg-white/[0.04] px-6 py-14 text-center ring-1 ring-white/10 sm:px-12">
            <p className="text-balance text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">Try it on your own clip.</p>
            <p className="mx-auto mb-8 mt-3 max-w-md text-sm text-neutral-400">
              {SIGNUP_GRANT_CREDITS} free credits for new accounts: a 3-second head swap (with a watermark), no card.
            </p>
            <Ctas center />
          </div>

          <div className="mx-auto mt-12 max-w-3xl text-sm leading-relaxed text-neutral-500">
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
