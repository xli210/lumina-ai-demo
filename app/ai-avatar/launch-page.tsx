import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { hreflangAlternates, LOCALE_LABELS } from "@/lib/i18n/locales";
import {
  PRESENTER_CREDITS_PER_MINUTE,
  PRESENTER_MAX_SECONDS,
  PRESENTER_MIN_CREDITS,
  PRESENTER_PATH,
  presenterIsOpen,
} from "@/lib/presenter";
import { PR_COPY, PR_LOCALES, PR_TRANSLATED, fill, type PrLocale } from "./copy";
import { PresenterGenerator } from "./generator";

/**
 * AI Presenter: the product page and the generator on one page (like SpotEdit 2.0 on /image-edit). The opening says what it
 * is and the price, the generator follows at once, then how it works, why it looks real, examples, uses, facts, the rules and the FAQ.
 * One layout for every language; the words are in ./copy.ts. English is /ai-avatar, the others /<locale>/ai-avatar.
 * NEXT_PUBLIC_PRESENTER_SITE=0 makes the page a 404.
 *
 * The opening film (public/ai-presenter/hero.mp4, made by the live studio on 2026-12-25: Leo reads a line about the product; muted until the
 * visitor turns the sound on). NEXT_PUBLIC_PRESENTER_HERO=0 leaves the opening text only.
 */

const BASE = "https://nanopocket.ai";
const HERO_VIDEO = process.env.NEXT_PUBLIC_PRESENTER_HERO === "0" ? null : "/ai-presenter/hero.mp4";
/** Examples made by the live studio on 2026-12-25 (demo_avatar/tpl_real/launch_examples, make_examples.py), 720p, each with its poster. */
const EXAMPLES: { id: string; name: string; lang: string; portrait?: boolean }[] = [
  { id: "zh_yuna", name: "Yuna", lang: "zh", portrait: true },
  { id: "en_marcus", name: "Marcus", lang: "en" },
  { id: "ja_mina", name: "Mina", lang: "ja" },
  { id: "ko_ivy", name: "Ivy", lang: "ko" },
  { id: "en_sofia", name: "Sofia", lang: "en" },
  { id: "zh_ethan_eric", name: "Ethan", lang: "zh" },
];

const pathFor = (locale: PrLocale) => (locale === "en" ? PRESENTER_PATH : `/${locale}${PRESENTER_PATH}`);
const VARS = { min: PRESENTER_MIN_CREDITS, perMin: PRESENTER_CREDITS_PER_MINUTE, max: PRESENTER_MAX_SECONDS };

export function presenterMetadata(locale: PrLocale): Metadata {
  const c = PR_COPY[locale];
  const description = fill(c.metaDescription, VARS);
  return {
    title: c.metaTitle,
    description,
    alternates: { canonical: pathFor(locale), languages: hreflangAlternates(BASE, PRESENTER_PATH, PR_TRANSLATED) },
    openGraph: { type: "website", url: `${BASE}${pathFor(locale)}`, title: c.metaTitle, description, locale: locale.replace("-", "_") },
    twitter: { card: "summary_large_image", title: c.metaTitle, description },
  };
}

export function PresenterLaunchPage({ locale }: { locale: PrLocale }) {
  if (!presenterIsOpen()) notFound();
  const c = PR_COPY[locale];
  const f = (s: string) => fill(s, VARS);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: c.name,
      url: `${BASE}${pathFor(locale)}`,
      description: f(c.metaDescription),
      inLanguage: locale,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      publisher: { "@type": "Organization", name: "NanoPocket", url: BASE },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: c.faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: f(q.a) } })),
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />

      {/* opening */}
      <section className="relative overflow-hidden px-6 pb-10 pt-28 text-center sm:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(120,119,198,0.35),transparent_65%)]" />
        <div className="relative mx-auto max-w-4xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-white/60">{c.kicker}</p>
          <h1 className="mb-6 text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{c.title}</h1>
          <p className="mx-auto mb-6 max-w-2xl text-pretty text-base leading-relaxed text-white/70 sm:text-lg">{c.lead}</p>
          <p className="mx-auto mb-8 max-w-2xl text-sm text-white/50">{f(c.priceLine)}</p>
          <a href="#make" className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-white/80 hover:text-white">
            {c.try} <ArrowDown className="h-4 w-4" />
          </a>
        </div>
        {HERO_VIDEO && (
          <div className="relative mx-auto mt-10 max-w-3xl overflow-hidden rounded-3xl border border-white/10">
            <video src={HERO_VIDEO} poster="/ai-presenter/hero-poster.jpg" autoPlay muted loop playsInline controls preload="metadata" className="w-full" />
          </div>
        )}
      </section>

      {/* the generator */}
      <section id="make" className="scroll-mt-24 px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <PresenterGenerator locale={locale} ui={c.ui} />
        </div>
      </section>

      {/* how it works */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">{c.howTitle}</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {c.steps.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <span className="mb-3 block text-sm font-semibold text-white/40">0{i + 1}</span>
                <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-white/60">{f(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* why it looks real */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">{c.whyTitle}</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {c.points.map((p) => (
              <div key={p.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="mb-2 text-lg font-semibold">{p.title}</h3>
                <p className="text-sm leading-relaxed text-white/60">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* examples */}
      <section id="examples" className="scroll-mt-24 border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-3 text-center text-3xl font-semibold tracking-tight">{c.examplesTitle}</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-sm text-white/60">{c.examplesLead}</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((e) => (
              <figure key={e.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
                <video
                  src={`/ai-presenter/examples/${e.id}.mp4`}
                  poster={`/ai-presenter/examples/${e.id}.jpg`}
                  controls
                  playsInline
                  preload="none"
                  className={`w-full bg-black ${e.portrait ? "aspect-video object-contain" : "aspect-video object-cover"}`}
                />
                <figcaption className="px-4 py-3 text-sm text-white/70">
                  {e.name} · {c.ui.languages[e.lang] || e.lang}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* uses + facts */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">{c.usesTitle}</h2>
            <ul className="flex flex-wrap gap-2">
              {c.uses.map((u) => (
                <li key={u} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80">
                  {u}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">{c.factsTitle}</h2>
            <dl className="divide-y divide-white/10 rounded-3xl border border-white/10">
              {c.facts.map((x) => (
                <div key={x.label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                  <dt className="text-white/50">{x.label}</dt>
                  <dd className="text-right text-white">{f(x.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* rules */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">{c.rulesTitle}</h2>
          <ul className="space-y-3 text-sm leading-relaxed text-white/70">
            {c.rules.map((r) => (
              <li key={r} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/50" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight">{c.faqTitle}</h2>
          <div className="divide-y divide-white/10">
            {c.faq.map((q) => (
              <details key={q.q} className="group py-4">
                <summary className="cursor-pointer list-none text-base font-medium text-white marker:hidden">{q.q}</summary>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{f(q.a)}</p>
              </details>
            ))}
          </div>
          <nav aria-label="Language" className="mt-12 flex flex-wrap gap-x-4 gap-y-2 text-xs text-white/40">
            {PR_LOCALES.map((l) => (
              <a key={l} href={pathFor(l)} hrefLang={l} className={l === locale ? "text-white" : "hover:text-white"}>
                {LOCALE_LABELS[l]}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <Footer />
    </div>
  );
}
