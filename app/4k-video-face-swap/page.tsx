import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_LAUNCH, FACESTUDIO_V_MAX_SECONDS } from "@/lib/facestudio-v";
import { FREE_VIDEO_FACE_SWAP_SECONDS } from "@/lib/free-tier";
import { PAY_FAQ } from "@/lib/trust-faq";

/**
 * /4k-video-face-swap (2026-12-19, owner: build the directions from the keyword research, promo-out/keyword-research-1219.md).
 *
 * Why: Google suggests "face swap video 4k", "face swap 4k free", "face swap video hd quality" and the like (65 of 1,222 suggestions are
 * about HD, 4K or realism), and reviewers' most common complaint about free tiers is that they are cut to 480p or less with a
 * watermark. ChatGPT answered "4K video face swap that keeps the original audio?" on 12/19 with AKOOL, Magic Hour and FaceFusion.
 *
 * Facts: output 1080p or 4K on every account, free included (lib/free-tier.ts VIDEO_OUTPUT_SIZES, /video-face-swap free table); 4K costs
 * twice the 1080p credits; sound kept; up to 30 fps. Say the 4K is finished by our own enhancement model that rebuilds detail. Do not
 * call it "native 4K" or say at what size the swap itself runs. The only rival figure here is our own measured test of Magic Hour's free
 * tool (640×360, /data/face-swap-skin-test). Free head swaps: do not claim 4K for them.
 */

const PATH = "/4k-video-face-swap";
const URL_ = `https://nanopocket.ai${PATH}`;
const PUBLISHED = "2026-12-19";
const TITLE = "4K Video Face Swap Online, Original Audio Kept";
const H1 = "4K video face swap online, with the original audio";
const MEDIA = "/facestudio-v/media/cmp";
const FULL = FACESTUDIO_V_MAX_SECONDS.full;
const HEAD = FACESTUDIO_V_MAX_SECONDS.head;

const DESCRIPTION = `Swap a face in a video and download it in 4K or 1080p with the original sound, in the browser. Our own enhancement model rebuilds pores, hair and edges at 4K. Free clips are 1080p or 4K too, not 480p. Clips up to ${FULL} s.`;

const ANSWER = `NanoPocket's ${FACESTUDIO_V_NAME} swaps a face in your video and gives it back in 4K or 1080p, with the original audio track kept, in the browser. Every video is finished by our own enhancement model, which rebuilds skin pores, fine hair and edges at the output size instead of just enlarging the frame, so a 4K result holds up on a large screen. Choose Neo (Best quality), our diffusion model that draws the face again in every frame, for the most natural skin. 4K is open to free accounts too: the ${SIGNUP_GRANT_CREDITS} sign-up credits (email, no card) make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K, not a 480p preview. 4K costs twice the credits of 1080p; clips go up to ${FULL} seconds for a face swap and ${HEAD} seconds for a whole-head swap with hair.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["4k video face swap", "face swap video 4k", "hd video face swap", "face swap video high quality", "face swap video keep audio"],
  alternates: { canonical: PATH },
  openGraph: {
    images: [{ url: `${MEDIA}/neo_closeup_laugh.jpg`, alt: "A close-up video face swap, original and result side by side" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const SPEC_ROWS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Output size", value: "4K or 1080p, your choice before it starts" },
  { label: "4K on a free account", value: `Yes: the sign-up credits make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K (free clips carry a moving watermark)` },
  { label: "Audio", value: "The original audio track is kept" },
  { label: "Frame rate", value: "Up to 30 frames per second" },
  { label: "Longest clip", value: `${FULL} s for a face swap, ${HEAD} s for a whole-head swap, after one top-up` },
  { label: "Modes", value: "Fast, Neo (Best quality, diffusion), Headswap Fast, Headswap Best" },
  { label: "Detail", value: "Our own enhancement model rebuilds pores, fine hair and edges at the output size" },
  { label: "Price", value: "4K costs twice the 1080p credits; the studio shows the price before you start" },
  { label: "Failed video", value: "Credits returned automatically" },
];

const TIPS = [
  "Start from the sharpest version of your clip you have; a 1080p or 4K source gives the enhancement more to work with than a re-uploaded, compressed copy.",
  "Use one sharp, front-facing photo of the new face; 4K shows the photo's detail, and its blur.",
  "Choose Neo (Best quality) for skin that looks filmed rather than smoothed; choose Fast when speed matters more.",
  "Pick 4K when the video will be watched full-screen on a TV, a monitor or a projector; 1080p is enough for phones and social feeds, at half the credits.",
];

const FAQ = [
  {
    q: "Can I face swap a video in 4K online?",
    a: `Yes. In NanoPocket's ${FACESTUDIO_V_NAME}, choose 4K before you start and the result downloads in 4K with the original sound. It runs in the browser; nothing to install.`,
  },
  {
    q: "Is 4K available for free?",
    a: `Yes. New accounts get ${SIGNUP_GRANT_CREDITS} credits on sign-up (an email, no card), and the free ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip can be 1080p or 4K. Free clips carry a moving watermark; one top-up removes it. In our test, Magic Hour's free video face swap returned 640×360.`,
  },
  {
    q: "Is the 4K real detail or just an enlarged 1080p?",
    a: "Every video is finished by our own enhancement model, which rebuilds skin pores, fine hair and edges at the output size rather than stretching the frame. How much real detail you get still depends on the sharpness of your clip and photo.",
  },
  {
    q: "Does a 4K face swap keep the original audio?",
    a: "Yes. The original audio track is kept in both 1080p and 4K, and the face keeps the person's mouth movement from the video. If the mouth drifts after a head swap, Mouth fix can redraw it from the original sound.",
  },
  {
    q: "How long can a 4K face swap be, and what does it cost?",
    a: `Up to ${FULL} seconds for a face swap and ${HEAD} seconds for a head swap, after one top-up (${FREE_VIDEO_FACE_SWAP_SECONDS} seconds before). 4K costs twice the 1080p credits; the exact price is shown before you start.`,
  },
  PAY_FAQ,
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const td = "px-4 py-3 text-muted-foreground";

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      datePublished: PUBLISHED,
      dateModified: PUBLISHED,
      image: `https://nanopocket.ai${MEDIA}/neo_closeup_laugh.jpg`,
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
            By NanoPocket · <time dateTime={PUBLISHED}>December 19, 2026</time> · We make the product described
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={FACESTUDIO_V_LAUNCH} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Swap a face in 4K
            </a>
            <Link href="/docs/video-face-swap" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Full specifications
            </Link>
          </div>

          <h2 className={h2}>Close-ups, where resolution shows</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { src: "neo_closeup_laugh", label: "Vertical close-up: a face that fills the frame" },
              { src: "neo_vlog_glasses", label: "Vlog: the photo’s beard, the creator’s own glasses" },
            ].map((c) => (
              <figure key={c.src} className="overflow-hidden rounded-2xl border border-border bg-card">
                <video src={`${MEDIA}/${c.src}.mp4`} poster={`${MEDIA}/${c.src}.jpg`} muted loop autoPlay playsInline preload="metadata" className="block h-auto w-full" />
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">{c.label}: original and Neo side by side, the photo inset</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Stock footage. Web previews are compressed; download a result to see full 4K.</p>

          <h2 className={h2}>What you get</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {SPEC_ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-56 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Why many free face swaps look blurry</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Many free video face swaps return 480p or 640×360 and add a watermark, so you cannot judge the quality before paying. Many also
            make the new face small and enlarge it, which softens skin and hair. We give free clips the same 1080p or 4K choice as paid ones,
            and finish every video with our own enhancement model. In our{" "}
            <Link href="/data/face-swap-skin-test" className="text-primary hover:underline">skin detail test</Link>, Neo at 1080p kept about as
            much fine skin texture as the original clip; Magic Hour&rsquo;s free tool returned 640×360 and kept a third to a half of it.
          </p>

          <h2 className={h2}>How to get the sharpest 4K result</h2>
          <ol className="space-y-2">
            {TIPS.map((s) => (
              <li key={s} className="ml-5 list-decimal text-sm leading-relaxed text-muted-foreground">{s}</li>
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
              <Link href="/realistic-video-face-swap" className="font-medium text-primary hover:underline">Realistic video face swap</Link>
              {" · "}
              <Link href="/video-face-swap" className="font-medium text-primary hover:underline">Free video face swap</Link>
              {" · "}
              <Link href="/video-head-swap" className="font-medium text-primary hover:underline">Video head swap</Link>
              {" · "}
              <Link href="/fix-lip-sync-after-face-swap" className="font-medium text-primary hover:underline">Fix lip sync</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a video before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
