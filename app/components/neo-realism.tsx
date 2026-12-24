import Link from "next/link";
import { FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME, FACESTUDIO_V_NEO_TIME_10S } from "@/lib/facestudio-v";
import { HARD_TESTED } from "@/lib/hard-footage-1219";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";

/**
 * Why Neo looks filmed rather than pasted on, with the skin figures and the known limits. English /neo only.
 *
 * Moved here on 2026-12-23 from /realistic-video-face-swap (now a 308 to /neo), so the realism answer lives on the page about the
 * model that gives it, instead of on a second page aimed at the same question. Rules from that page still apply: "diffusion" and
 * "trained and tuned in-house" are fine, never name the underlying model; Fast is not a diffusion model, so realism claims are about
 * Neo; no claim about Glitch fix and likeness; no overall success rate. The hard-footage table is on /video-face-swap-test-results.
 */

// Skin detail in video, from /data/face-swap-skin-test (VIDEO_CLIPS there): mean of left cheek, right cheek, forehead.
const SKIN_ROWS = [
  { clip: "Clip 1: smiling man, indoors", original: "3.7", neo: "5.1", magichour: "1.3" },
  { clip: "Clip 2: smiling woman, shallow focus", original: "2.7", neo: "2.7", magichour: "1.4" },
];

const CAUSES = [
  {
    h: "A small face, enlarged",
    p: "Classic face swappers make the new face at about 128×128 pixels and stretch it to fit. A face restorer then paints on clean, even skin to hide the blur, which is where the plastic look comes from.",
    us: "Neo draws the face at the video's own scale, and our enhancement model rebuilds real-looking pores and fine hair at 1080p or 4K.",
  },
  {
    h: "A face that ignores the scene",
    p: "A pasted face keeps its own light and sharpness, so it looks brighter, smoother or cleaner than the head around it, and the edge shows.",
    us: "Because the face is drawn into the frame, it takes the scene's light direction, colour, film grain and focus.",
  },
  {
    h: "Turns, hands and laughter",
    p: "When the head turns, a hand crosses the face or the mouth opens wide, frame-by-frame pasting slips: the old face shows through for a frame, or the new one flickers.",
    us: "Neo keeps the person's expression and mouth movement from the video and redraws the face in every frame, including hands at the face and close-ups that fill the frame.",
  },
];

export const NEO_REALISM_FAQ = [
  {
    q: "What is the most realistic video face swap?",
    a: `One that draws the new face into each frame rather than pasting it on. NanoPocket's Neo (Best quality in ${FACESTUDIO_V_NAME}) is a diffusion model trained and tuned in-house that does this, followed by our own enhancement model at 1080p or 4K. In our published skin test it kept about as much skin detail as the original clip.`,
  },
  {
    q: "Why do face swap videos look pasted on?",
    a: "Usually because the new face is made small and enlarged, then smoothed by a face restorer, and because it keeps its own light instead of the scene's. The result is a face that is too clean, too bright or too sharp-edged for the head it sits on.",
  },
  {
    q: "Does Neo keep skin texture, wrinkles and freckles?",
    a: "Neo draws skin from your photo, and our enhancement model rebuilds pores and fine detail instead of smoothing them away. In the skin test, Neo's skin detail matched the original clip at 1080p; Magic Hour's free video face swap kept a third to a half of it.",
  },
  {
    q: "Does it still look real when the person turns or covers their face?",
    a: `Neo redraws the face in every frame, so turns, hands over the mouth and laughing close-ups are handled in the same pass. In our re-test of ten hard stock clips on ${HARD_TESTED}, full profiles, a dim profile turning back and an arm across the face became the new person in every frame, and so did the glasses-with-a-hand clip. Strong coloured light from one side and hands buried in the hair were the hardest; there, Fast often does better.`,
  },
  {
    q: "How long does Neo take, and what does it cost?",
    a: `About ${FACESTUDIO_V_NEO_TIME_10S} for a 10-second 1080p clip once it starts, for clips up to ${FACESTUDIO_V_MAX_SECONDS.full} seconds. The price in credits depends on length and output size and is shown before you start; a failed video is refunded automatically. A new account gets ${SIGNUP_GRANT_CREDITS} credits on sign-up.`,
  },
];

const h2 = "mb-4 mt-14 text-2xl font-bold tracking-tight text-foreground sm:text-3xl";
const td = "px-4 py-3 text-muted-foreground";

export function NeoRealism() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: NEO_REALISM_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section id="realism" aria-labelledby="realism-h" className="scroll-mt-28 px-6 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="mx-auto max-w-5xl">
        <h2 id="realism-h" className={h2}>Why face swaps look pasted on, and what Neo does instead</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {CAUSES.map((c) => (
            <div key={c.h} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-base font-semibold text-foreground">{c.h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.p}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{c.us}</p>
            </div>
          ))}
        </div>

        <h2 className={h2}>Skin detail, measured</h2>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          Skin detail is the sharpness of fine texture on the cheeks and forehead, averaged over the clip, with every video&rsquo;s face
          scaled to the same size; higher means more real texture kept. Same clips and the same AI-generated face for both tools.{" "}
          <Link href="/data/face-swap-skin-test" className="text-primary hover:underline">Method and full-size results</Link>
        </p>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Clip</th>
                <th className="px-4 py-3 font-medium">Original</th>
                <th className="px-4 py-3 font-medium">Neo, NanoPocket (1080p)</th>
                <th className="px-4 py-3 font-medium">Magic Hour free (640×360)</th>
              </tr>
            </thead>
            <tbody>
              {SKIN_ROWS.map((r) => (
                <tr key={r.clip} className="border-b border-border/50 last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{r.clip}</th>
                  <td className={td}>{r.original}</td>
                  <td className={td}>{r.neo}</td>
                  <td className={td}>{r.magichour}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          How Neo and Fast did on side profiles, glasses with a hand in front and coloured light, clip by clip:{" "}
          <Link href="/video-face-swap-test-results#re-test-2026-12-19" className="text-primary hover:underline">ten hard clips, re-tested</Link>.
        </p>

        <h2 className={h2}>Where it can still look off</h2>
        <ul className="space-y-2">
          <li className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">Strong coloured light on the face (stage lights, a sunset) can pull it away from your photo; in our re-test Fast held up better there than Neo.</li>
          <li className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">Hands buried in the hair or covering most of the face leave less to draw from; try the other mode if one misses.</li>
          <li className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">Very small, distant faces leave little to draw; pick a clip where the face is reasonably large in the frame.</li>
          <li className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">If a video fails, the credits come back automatically. Specs and limits: <Link href="/docs/video-face-swap" className="text-primary hover:underline">video face swap specifications</Link>.</li>
        </ul>

        <h2 className={h2}>Questions about Neo</h2>
        <div className="space-y-5">
          {NEO_REALISM_FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
