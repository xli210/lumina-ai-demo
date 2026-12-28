import type { Metadata } from "next";
import { PAY_FAQ } from "@/lib/trust-faq";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { FACESTUDIO_V_LAUNCH } from "@/lib/facestudio-v";
import { MOUTH_FIX_AVERAGE, MOUTH_FIX_SCORES } from "../[locale]/facestudio-v/mouth-fix-section";

/**
 * /fix-lip-sync-after-face-swap: the answer page for "my face swap / head swap video is out of lip sync".
 * Mouth fix (live 2026-12-07, 0519be8) only had a section on /facestudio-v; the pages that win ChatGPT
 * landings are one capability per page, linked from every footer (geo-playbook rules 2, 6, 9).
 *
 * Scope on purpose: Mouth fix repairs the mouth of a swapped video against that video's own sound. It is
 * not a talking-avatar or dubbing tool, and the page says so; the desktop V Pro's lip sync to an audio file
 * is mentioned as the local option. Facts, prices and scores are the ones on /facestudio-v#mouthfix
 * (messages/pages/en.source.json video.mouthfix); scores come from mouth-fix-section.tsx. English only.
 */

export const revalidate = 600;

const PATH = "/fix-lip-sync-after-face-swap";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-28";
const TITLE = "Fix Lip Sync After a Face or Head Swap in Video";
const H1 = "Fix the lip sync after a face swap or head swap in video";
const DESCRIPTION =
  "A face or head swap can blur the mouth, keep it half closed or move it a beat late. Mouth fix in NanoPocket's Video FaceSwap checks each speaking part against your original video and redraws the mouth from the original sound: SyncNet 3.5 after the swap, 7.3 after the fix (original 7.0).";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "fix lip sync after face swap",
    "face swap video lip sync",
    "head swap lip sync",
    "face swap mouth out of sync",
    "face swap mouth blurry",
    "lip sync repair video",
    "deepfake lip sync fix",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/facestudio-v/media/cmp/mf_city.jpg", alt: "A head swap video before and after Mouth fix, side by side" }],
  },
  other: { "article:modified_time": MODIFIED },
};

const MEDIA = "/facestudio-v/media/cmp";

const ANSWER =
  "When you swap a face or a whole head in a video, the new mouth often stops following the words: it blurs, stays half closed, or moves a beat late. NanoPocket's Video FaceSwap has a step for this, Mouth fix. It checks every part of the video where the person speaks against the same part of your original, and redraws the mouth from the original sound only where it no longer matches. On our four test clips the lip-sync score (SyncNet) fell from 7.0 in the originals to 3.5 after a head swap, and came back to 7.3 with Mouth fix. It works with the Fast, Best quality (Neo), Headswap Fast and Headswap Best modes, for one person per video. You pay only for the frames it changes, at least 20 credits (about 24 credits for 10 seconds), and checking a finished video is free.";

const CLIPS: { name: string; cap: string; wide?: boolean }[] = [
  { name: "mf_city", cap: "Rooftop video call, in English (Headswap Best)" },
  { name: "mf_cereal", cap: "Food vlog, in Chinese (Headswap Fast)" },
  { name: "mf_street", cap: "Street vlog, in Japanese (Headswap Best)", wide: true },
  { name: "mf_sofa", cap: "Phone call home, in Spanish (Headswap Best)", wide: true },
];
const ROWS = ["Video call, English", "Food vlog, Chinese", "Street vlog, Japanese", "Phone call, Spanish"];

const WHY: { term: string; text: string }[] = [
  {
    term: "The new face is drawn, not moved",
    text: "A swap model draws the new face or head frame by frame from your photo. It follows the pose and expression, but small, fast mouth shapes (p, b, m, f) are easy to lose, so the lips can look soft or stay half closed.",
  },
  {
    term: "Whole-head swaps change more",
    text: "A head swap replaces hair, face and jaw together, so it moves the mouth further from the original than a face swap does. In our tests it was the head swaps that lost the most lip sync.",
  },
  {
    term: "Nothing in the swap listens to the sound",
    text: "The swap looks only at the pictures. Mouth fix is the step that listens: it compares the mouth with the audio, the same way SyncNet scores it, and redraws only the parts that fail.",
  },
];

const HOW: { term: string; text: string }[] = [
  {
    term: "When you start a video",
    text: "Tick Mouth fix. Choose to fix only the parts that no longer match, or every part where someone speaks.",
  },
  {
    term: "On a video you already made",
    text: "Run Check lip sync, which is free. Every speaking part is listed with its score next to the original's, and the ones we suggest fixing are already ticked. You choose, and get a new video. This works for videos made since Mouth fix launched in December 2026, while the video is kept.",
  },
  {
    term: "Price",
    text: "Only the frames it changes, at least 20 credits: about 24 credits for 10 seconds and 140 for a minute at 30 fps. Credits it does not use come back, all of them if nothing needs fixing.",
  },
  {
    term: "Limits",
    text: "One person per video, and the whole video with its sound. Parts that were already out of sync in your original stay as they are. Cartoons, tiny faces far away and fights work less well.",
  },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Why is my face swap video out of lip sync?",
    a: "The swap model redraws the face or head from your photo frame by frame and does not listen to the sound, so fast mouth shapes get lost: the lips blur, stay half closed or lag behind the words. Whole-head swaps lose more than face swaps. On our test clips a head swap brought the SyncNet lip-sync score from 7.0 down to 3.5.",
  },
  {
    q: "How do I fix the lip sync after a face swap?",
    a: "In NanoPocket's Video FaceSwap, tick Mouth fix before you start, or run Check lip sync (free) on a finished video and fix the parts it marks. Mouth fix compares each speaking part with your original video and redraws the mouth from the original sound where it no longer matches. On our four test clips it brought the average score back to 7.3, against 7.0 for the originals.",
  },
  {
    q: "Does Mouth fix work with head swaps?",
    a: "Yes. It works with Headswap Fast and Headswap Best, which replace the whole head with the hair, and with the Fast and Best quality (Neo) face swap modes. One person per video.",
  },
  {
    q: "How much does Mouth fix cost?",
    a: "You pay only for the frames it changes, at least 20 credits: about 24 credits for 10 seconds and 140 credits for a minute at 30 fps. Unused credits come back, all of them if nothing needs fixing. Checking the lip sync of a finished video is free. New accounts get 100 credits.",
  },
  {
    q: "Can it make a person say new words, or dub a video into another language?",
    a: "No. Mouth fix uses the video's own sound: it makes the swapped mouth match what was already said. Talking avatars and dubbing are a different kind of tool. If you want the mouth to follow a new audio file on your own PC, Nano FaceStudio V Pro, our Windows video app, has an optional lip sync to an audio file.",
  },
  {
    q: "How is the lip sync measured?",
    a: "With SyncNet, an independent lip-sync model that scores how well the mouth follows the sound; higher is better, and the original video is the bar to reach. Mouth fix runs the same check on your video before it redraws anything. The figures on this page come from four of our own test clips: a measurement, not a benchmark.",
  },
  PAY_FAQ,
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
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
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
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={FACESTUDIO_V_LAUNCH} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try Mouth fix
            </Link>
            <Link href="/video-head-swap" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Video head swap
            </Link>
          </div>

          <h2 className={h2}>Before and after, with sound</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            Each clip shows the head swap alone on the left and the same video after Mouth fix on the right. Turn the sound on.
          </p>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {CLIPS.map((c) => (
              <li key={c.name} className={`min-w-0 overflow-hidden rounded-2xl bg-black ${c.wide ? "md:col-span-2" : ""}`}>
                <div className="relative">
                  <video src={`${MEDIA}/${c.name}.mp4`} poster={`${MEDIA}/${c.name}.jpg`} controls playsInline preload="none" className="block h-auto w-full" />
                  <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">Head swap only</span>
                  <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-black">Mouth fix</span>
                </div>
                <p className="px-3 py-2 text-xs leading-snug text-white/75">{c.cap}</p>
              </li>
            ))}
          </ul>

          <h2 className={h2}>Lip-sync scores</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Clip</th>
                  <th className="px-4 py-3 text-right font-medium">Original</th>
                  <th className="px-4 py-3 text-right font-medium">Head swap only</th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">Mouth fix</th>
                </tr>
              </thead>
              <tbody>
                {MOUTH_FIX_SCORES.map((r, i) => (
                  <tr key={ROWS[i]} className="border-b border-border/50">
                    <th scope="row" className="px-4 py-3 text-left font-normal text-muted-foreground">{ROWS[i]}</th>
                    <td className="px-4 py-3 text-right text-muted-foreground">{r[0]}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{r[1]}</td>
                    <td className="px-4 py-3 text-right font-semibold text-foreground">{r[2]}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-foreground">Average</th>
                  {MOUTH_FIX_AVERAGE.map((v, i) => (
                    <td key={i} className="px-4 py-3 text-right font-semibold text-foreground">{v}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            SyncNet confidence, from an independent lip-sync model: higher is better, and the original is the bar to reach. Four of our own
            test clips; a measurement, not a benchmark. Demo clips: Mixkit stock footage of real people; the new heads come from photos of
            other stock actors and the voices were generated by AI, each original&rsquo;s mouth first matched to its voice.
          </p>

          <h2 className={h2}>Why a swap breaks the lip sync</h2>
          <ul className="space-y-2">
            {WHY.map((w) => (
              <li key={w.term} className={`${listItem} list-disc`}>
                <strong className="text-foreground">{w.term}</strong>: {w.text}
              </li>
            ))}
          </ul>

          <h2 className={h2}>How to use Mouth fix</h2>
          <ul className="space-y-2">
            {HOW.map((w) => (
              <li key={w.term} className={`${listItem} list-disc`}>
                <strong className="text-foreground">{w.term}</strong>: {w.text}
              </li>
            ))}
          </ul>

          <h2 className={h2}>What it is not</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Mouth fix keeps the words that were already spoken in your video. It does not make anyone say something new, translate or
            dub a video, or animate a still photo; those are talking-avatar and dubbing tools (to make a new talking video from a typed script, use{" "}
            <Link href="/ai-avatar" className="text-primary hover:underline">NanoPocket AI Avatar</Link>). For lip sync to a new audio file on your
            own Windows PC, <Link href="/apps/nano-facestudio-v-pro" className="text-primary hover:underline">Nano FaceStudio V Pro</Link> has
            an optional lip sync download.
          </p>
        </div>
      </article>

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
              <Link href="/video-face-swap" className="font-medium text-primary hover:underline">Free video face swap</Link>
              {" · "}
              <Link href="/video-head-swap" className="font-medium text-primary hover:underline">Video head swap</Link>
              {" · "}
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Head swap</Link>
              {" · "}
              <Link href="/facestudio-v#mouthfix" className="font-medium text-primary hover:underline">Video FaceSwap</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and never to put words in someone&rsquo;s mouth that they did not say.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
