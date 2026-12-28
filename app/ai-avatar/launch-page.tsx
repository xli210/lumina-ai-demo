import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDown, AudioLines, FileText, ImageIcon, Video } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { hreflangAlternates, LOCALE_LABELS } from "@/lib/i18n/locales";
import {
  PRESENTER_CREDITS_PER_MINUTE,
  PRESENTER_FREE_CHARS,
  PRESENTER_FREE_CHARS_CJK,
  PRESENTER_FREE_SECONDS,
  PRESENTER_LAUNCH_DATE,
  PRESENTER_MAX_SECONDS,
  PRESENTER_MIN_CREDITS,
  PRESENTER_PATH,
  PRESENTER_VOICE_NAMES,
  presenterIsOpen,
} from "@/lib/presenter";
import { PR_COPY, PR_LOCALES, PR_TRANSLATED, fill, type PrLocale } from "./copy";
import { PresenterGenerator } from "./generator";
import { PrefillButton, type Prefill } from "./prefill-button";

/**
 * AI Presenter: the product page and the generator on one page (like SpotEdit 2.0 on /image-edit). The opening says what it
 * is and the price; four ways to use it (each sets the generator up), the generator, why it looks real, examples with their scripts
 * ("Use this script" fills the generator), the facts, the rules and the FAQ. The longer how-to is on the blog (WAYS_TIPS, SCRIPT_TIPS).
 * One layout for every language; the words are in ./copy.ts. English is /ai-avatar, the others /<locale>/ai-avatar.
 * NEXT_PUBLIC_PRESENTER_SITE=0 makes the page a 404.
 *
 * The opening film (public/ai-presenter/hero.mp4, made by the live studio on 2026-12-25: Leo reads a line about the product; muted until the
 * visitor turns the sound on). NEXT_PUBLIC_PRESENTER_HERO=0 leaves the opening text only.
 */

const BASE = "https://nanopocket.ai";
/** The day the facts below last changed: keep it equal to dateModified in the JSON-LD and the sitemap lastmod, and change it only when a fact changes. */
const UPDATED = "2026-12-28";
const UPDATED_LABEL = "December 28, 2026";
const HERO_VIDEO = process.env.NEXT_PUBLIC_PRESENTER_HERO === "0" ? null : "/ai-presenter/hero.mp4";
/** Examples made by the live studio on 2026-12-25 (demo_avatar/tpl_real/launch_examples, make_examples.py), 720p, each with its poster. */
type Example = { id: string; name: string; lang: string; portrait?: boolean; tpl: string; voice: string; style: string; text: string };
const EXAMPLES: Example[] = [
  { id: "zh_yuna", name: "Yuna", lang: "zh", portrait: true, tpl: "r01_8048443", voice: "vivian", style: "calm",
    text: "大家好，这条视频是用 NanoPocket AI 数字人做的。你只要输入文案，选一位数字人和声音，几分钟就能拿到一条真人出镜的讲解视频。" },
  { id: "en_marcus", name: "Marcus", lang: "en", tpl: "r13_m28287", voice: "aiden", style: "serious",
    text: "Welcome to the team! In the next minute I will show you where to find your tools, who to ask for help, and what to do on your first day." },
  { id: "ja_mina", name: "Mina", lang: "ja", tpl: "r12_m4834", voice: "ono_anna", style: "calm",
    text: "こんにちは。新しいサービスのご案内です。文章を入力するだけで、プレゼン動画をすぐに作ることができます。" },
  { id: "ko_ivy", name: "Ivy", lang: "ko", tpl: "r19_cv_red", voice: "sohee", style: "calm",
    text: "안녕하세요. 원고만 입력하면 몇 분 만에 발표 영상을 만들 수 있어요. 지금 바로 사용해 보세요." },
  { id: "en_sofia", name: "Sofia", lang: "en", tpl: "r18_cv_wave", voice: "vivian", style: "energetic",
    text: "Hey everyone! There is a new video every Friday, so hit follow and don't miss the next one." },
  { id: "zh_ethan_eric", name: "Ethan", lang: "zh", tpl: "r14_m23887", voice: "eric", style: "energetic",
    text: "大家好！欢迎收看本周更新，三分钟带你看完这周最重要的三个变化。" },
];
/** The four ways, in the order of PrCopy.ways: what each button sets in the generator. */
const WAYS: { icon: typeof FileText; prefill: Prefill }[] = [
  { icon: FileText, prefill: { source: "ours", byRecording: false } },
  { icon: AudioLines, prefill: { byRecording: true } },
  { icon: Video, prefill: { source: "own" } },
  { icon: ImageIcon, prefill: { source: "photo" } },
];
/** The longer how-to, in English on the blog (lib/blog-posts-ai-avatar.ts): the page keeps to what each way needs. */
const WAYS_TIPS = "/blog/ai-avatar-own-voice-video-photo-tips";
const SCRIPT_TIPS = "/blog/make-a-product-explainer-video-from-a-script";

const pathFor = (locale: PrLocale) => (locale === "en" ? PRESENTER_PATH : `/${locale}${PRESENTER_PATH}`);
const VARS = {
  min: PRESENTER_MIN_CREDITS,
  perMin: PRESENTER_CREDITS_PER_MINUTE,
  max: PRESENTER_MAX_SECONDS,
  freeChars: PRESENTER_FREE_CHARS,
  freeCjk: PRESENTER_FREE_CHARS_CJK,
  freeS: PRESENTER_FREE_SECONDS,
};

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
      name: `NanoPocket ${c.name}`,
      url: `${BASE}${pathFor(locale)}`,
      description: f(c.metaDescription),
      inLanguage: locale,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      datePublished: PRESENTER_LAUNCH_DATE,
      dateModified: UPDATED,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: `Free accounts can try it (up to ${PRESENTER_FREE_CHARS} characters or a ${PRESENTER_FREE_SECONDS}-second recording, with a watermark); then from ${PRESENTER_MIN_CREDITS} credits for a video up to about 20 seconds, about ${PRESENTER_CREDITS_PER_MINUTE} credits a minute.`,
      },
      publisher: { "@type": "Organization", name: "NanoPocket", url: BASE },
    },
    ...(HERO_VIDEO
      ? [
          {
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: `NanoPocket ${c.name}`,
            description: f(c.metaDescription),
            thumbnailUrl: `${BASE}/ai-presenter/hero-poster.jpg`,
            contentUrl: `${BASE}${HERO_VIDEO}`,
            uploadDate: PRESENTER_LAUNCH_DATE,
            inLanguage: "en",
          },
        ]
      : []),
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

      {/* four ways to use it: each button sets the generator up */}
      <section id="ways" className="scroll-mt-24 px-4 pb-12 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-3 text-center text-2xl font-semibold tracking-tight sm:text-3xl">{c.waysTitle}</h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-white/60">{c.waysLead}</p>
          <ol className="grid gap-4 sm:grid-cols-2">
            {c.ways.map((w, i) => {
              const Icon = WAYS[i].icon;
              return (
                <li key={w.title} className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-white/60" aria-hidden="true" />
                    <h3 className="text-base font-semibold">{w.title}</h3>
                  </div>
                  <p className="mb-2 text-sm leading-relaxed text-white/70">{w.text}</p>
                  <p className="mb-4 text-xs leading-relaxed text-white/50">{f(w.need)}</p>
                  <PrefillButton
                    prefill={WAYS[i].prefill}
                    className="mt-auto self-start rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-white hover:bg-white hover:text-black"
                  >
                    {w.button}
                  </PrefillButton>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <Link href={SCRIPT_TIPS} className="text-white/70 underline underline-offset-4 hover:text-white">{c.scriptTips}</Link>
            <Link href={WAYS_TIPS} className="text-white/70 underline underline-offset-4 hover:text-white">{c.waysTips}</Link>
          </p>
        </div>
      </section>

      {/* the generator */}
      <section id="make" className="scroll-mt-24 px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <PresenterGenerator locale={locale} ui={c.ui} />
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

      {/* what happens to the script (the steps the first launch post explained; folded in here so the page and the blog do not repeat) */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">{c.pipelineTitle}</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {c.pipeline.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <span className="mb-2 block text-sm font-semibold text-white/40">0{i + 1}</span>
                <h3 className="mb-2 text-base font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-white/60">{s.text}</p>
              </li>
            ))}
          </ol>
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
                <figcaption className="flex flex-col gap-2 px-4 py-4">
                  <span className="text-xs font-semibold uppercase tracking-widest text-white/50">{c.exampleUses[e.id]}</span>
                  <q lang={e.lang} className="text-sm leading-relaxed text-white/85">{e.text}</q>
                  <span className="text-xs text-white/50">
                    {e.name} · {PRESENTER_VOICE_NAMES[e.voice] || e.voice} · {c.ui.languages[e.lang] || e.lang} · {c.ui.styles[e.style] || e.style}
                  </span>
                  <PrefillButton
                    prefill={{ source: "ours", tpl: e.tpl, text: e.text, voice: e.voice, lang: e.lang, style: e.style }}
                    className="self-start rounded-full border border-white/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black"
                  >
                    {c.ui.useScript}
                  </PrefillButton>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* facts */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight">{c.factsTitle}</h2>
          <dl className="divide-y divide-white/10 rounded-3xl border border-white/10">
            {c.facts.map((x) => (
              <div key={x.label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                <dt className="text-white/50">{x.label}</dt>
                <dd className="text-right text-white">{f(x.value)}</dd>
              </div>
            ))}
          </dl>
          {locale === "en" && (
            <div className="mt-5 space-y-2 text-xs leading-relaxed text-white/50">
              <p>
                Last updated <time dateTime={UPDATED}>{UPDATED_LABEL}</time>. Price, length and script limits are the live studio&rsquo;s own
                settings, the same ones that set the price shown before you start; the time is typical for a 20-second video. Launched{" "}
                December 25, 2026; every change since is on <Link href="/whats-new" className="underline underline-offset-4 hover:text-white">What&rsquo;s new</Link>.
              </p>
              <p>
                Related: <Link href="/pricing" className="underline underline-offset-4 hover:text-white">credit prices</Link>
                {" · "}
                <Link href="/video-face-swap" className="underline underline-offset-4 hover:text-white">change the face in a video you already have</Link>
                {" · "}
                <Link href="/fix-lip-sync-after-face-swap" className="underline underline-offset-4 hover:text-white">fix the lip sync after a face swap</Link>
              </p>
            </div>
          )}
          {locale !== "en" && c.factsNote && (
            <div className="mt-5 space-y-2 text-xs leading-relaxed text-white/50">
              <p>
                {c.factsNote.updated}
                <time dateTime={UPDATED}>
                  {new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${UPDATED}T12:00:00Z`))}
                </time>
                {c.factsNote.sources}{c.factsNote.launched}
                <Link href="/whats-new" className="underline underline-offset-4 hover:text-white">{c.factsNote.whatsNew}</Link>
                {c.factsNote.end}
              </p>
              <p>
                {c.factsNote.related}
                <Link href={`/${locale}/pricing`} className="underline underline-offset-4 hover:text-white">{c.factsNote.prices}</Link>
                {" · "}
                <Link href={locale === "zh-CN" || locale === "pt-BR" ? `/${locale}/video-face-swap` : "/video-face-swap"} className="underline underline-offset-4 hover:text-white">{c.factsNote.videoSwap}</Link>
                {" · "}
                <Link href="/fix-lip-sync-after-face-swap" className="underline underline-offset-4 hover:text-white">{c.factsNote.lipSync}</Link>
              </p>
            </div>
          )}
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
