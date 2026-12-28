import Link from "next/link";
import { FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME, FACESTUDIO_V_NEO_TIME_10S } from "@/lib/facestudio-v";
import { HARD_TESTED } from "@/lib/hard-footage-1219";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { fillCopy } from "@/lib/i18n/page-copy";
import { NEO_REALISM_COPY } from "@/lib/neo-realism-copy";

/**
 * Why Neo looks filmed rather than pasted on, with the skin figures and the known limits, on /neo in every language
 * (words in lib/neo-realism-copy.ts; translated 2026-12-28). The FAQPage data stays on the English page only.
 *
 * Moved here on 2026-12-23 from /realistic-video-face-swap (now a 308 to /neo), so the realism answer lives on the page about the
 * model that gives it, instead of on a second page aimed at the same question. Rules from that page still apply: "diffusion" and
 * "trained and tuned in-house" are fine, never name the underlying model; Fast is not a diffusion model, so realism claims are about
 * Neo; no claim about Glitch fix and likeness; no overall success rate. The hard-footage table is on /video-face-swap-test-results.
 */

// Skin detail in video, from /data/face-swap-skin-test (VIDEO_CLIPS there): mean of left cheek, right cheek, forehead.
const SKIN_ROWS = [
  { original: "3.7", neo: "5.1", magichour: "1.3" },
  { original: "2.7", neo: "2.7", magichour: "1.4" },
];

const HARD_TESTED_ISO = "2026-12-19";

function faqFor(locale: AppLocale) {
  const c = NEO_REALISM_COPY[locale];
  const values = {
    name: FACESTUDIO_V_NAME,
    time: FACESTUDIO_V_NEO_TIME_10S.replace(/ min$/, c.minutes),
    max: FACESTUDIO_V_MAX_SECONDS.full,
    grant: SIGNUP_GRANT_CREDITS,
    date:
      locale === "en"
        ? HARD_TESTED
        : new Date(`${HARD_TESTED_ISO}T12:00:00Z`).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" }),
  };
  return c.faq.map((f) => ({ q: f.q, a: fillCopy(f.a, values) }));
}

export const NEO_REALISM_FAQ = faqFor("en");

const h2 = "mb-4 mt-14 text-2xl font-bold tracking-tight text-foreground sm:text-3xl";
const td = "px-4 py-3 text-muted-foreground";

export function NeoRealism({ locale = "en" }: { locale?: AppLocale }) {
  const c = NEO_REALISM_COPY[locale];
  const faq = faqFor(locale);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "en",
    mainEntity: NEO_REALISM_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section id="realism" aria-labelledby="realism-h" className="scroll-mt-28 px-6 pb-8">
      {locale === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <div className="mx-auto max-w-5xl">
        <h2 id="realism-h" className={h2}>{c.causesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {c.causes.map((x) => (
            <div key={x.h} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-base font-semibold text-foreground">{x.h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.p}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{x.us}</p>
            </div>
          ))}
        </div>

        <h2 className={h2}>{c.skinTitle}</h2>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          {c.skinIntro}{" "}
          <Link href={translatedOrEnglish("/data/face-swap-skin-test", locale)} className="text-primary hover:underline">{c.skinLink}</Link>
        </p>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                {c.skinCols.map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SKIN_ROWS.map((r, i) => (
                <tr key={c.skinClips[i]} className="border-b border-border/50 last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{c.skinClips[i]}</th>
                  <td className={td}>{r.original}</td>
                  <td className={td}>{r.neo}</td>
                  <td className={td}>{r.magichour}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {c.hardLine}{" "}
          <Link href="/video-face-swap-test-results#re-test-2026-12-19" className="text-primary hover:underline">{c.hardLink}</Link>.
        </p>

        <h2 className={h2}>{c.limitsTitle}</h2>
        <ul className="space-y-2">
          {c.limits.map((l) => (
            <li key={l} className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">{l}</li>
          ))}
          <li className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">{c.limitRefund} <Link href="/docs/video-face-swap" className="text-primary hover:underline">{c.specsLink}</Link>.</li>
        </ul>

        <h2 className={h2}>{c.faqTitle}</h2>
        <div className="space-y-5">
          {faq.map((f) => (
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
