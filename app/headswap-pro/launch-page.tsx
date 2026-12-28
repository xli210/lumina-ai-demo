import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { ProductHistory } from "../components/product-history";
import {
  HEADSWAP_PRO_2_LAUNCH_DATE,
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_NAME,
} from "@/lib/headswap-pro";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { AtAGlance } from "../components/at-a-glance";
import { HS_GLANCE } from "./glance-copy";
import { translatedOrEnglish } from "@/lib/i18n/locales";
import { fillCopy } from "@/lib/i18n/page-copy";
import { unavailableReason } from "@/lib/headswap-pro-server";
import { hreflangAlternates, LOCALE_LABELS } from "@/lib/i18n/locales";
import { FilmFacade, Reveal, TeaserVideo } from "./launch-client";
import { DirectorsCut } from "./directors-cut";
import { CUT_COPY } from "./cut-copy";
import { SkinTestNote } from "../components/skin-test-note";
import { HS_COPY, HS_LOCALES, HS_TRANSLATED, type HsLocale } from "./copy";
import { HS_TOPUP } from "./topup-copy";
import { ProNote } from "../components/pro-note";

/**
 * The launch page for Nano HeadSwap Pro, laid out like a product keynote: a full-screen opening, a few big
 * statements, the launch film, side-by-side proof, then the plain facts and the price. One layout for every
 * language; the words are in ./copy.ts. English is /headswap-pro, the others /<locale>/headswap-pro.
 *
 * Weight is the design constraint, because the launch film is long: the film itself is a picture and a button
 * until someone presses play (YouTube is not contacted before that), the opening loop is a 700 KB silent clip that
 * starts only after the page is done loading and never on slow or data-saving connections, the compare images
 * are lazy-loaded WebP, and there is no animation library or web font.
 *
 * The tool itself is the static page at /headswap-pro/index.html (English only). Until the gateway is deployed and
 * HEADSWAP_PRO=1 is set, the button says "opening soon" instead of linking to a tool that cannot run.
 */

const BASE = "https://nanopocket.ai";
const PATH = "/headswap-pro";
const FILM_ID = "qy2w3wVwZq0";
const FILM_URL = `https://youtu.be/${FILM_ID}`;
// Last real change to the English facts block; keep equal to the JSON-LD dateModified.
const UPDATED = "2026-12-27";
const FREE_HEADS = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);

/** The line under the skin test pointing at /head-swap-test (an English page, so the other languages say so). Rival names are plain text. */
const RIVAL_TEST: Record<HsLocale, { text: string; link: string }> = {
  en: { text: "We also tested HeadSwap Pro against VidMage, Magic Hour, HeadSwap.app and Vidnoz on the same five photos.", link: "See every result →" },
  "zh-CN": { text: "我们还在同样的五张照片上，把 HeadSwap Pro 和 VidMage、Magic Hour、HeadSwap.app、Vidnoz 做了对比测试。", link: "查看全部结果（英文）→" },
  ja: { text: "同じ 5 枚の写真で、HeadSwap Pro を VidMage、Magic Hour、HeadSwap.app、Vidnoz とも比較しました。", link: "すべての結果を見る（英語）→" },
  ko: { text: "같은 사진 5장으로 HeadSwap Pro를 VidMage, Magic Hour, HeadSwap.app, Vidnoz와도 비교했습니다.", link: "모든 결과 보기(영어) →" },
  es: { text: "También probamos HeadSwap Pro frente a VidMage, Magic Hour, HeadSwap.app y Vidnoz con las mismas cinco fotos.", link: "Ver todos los resultados (en inglés) →" },
  "pt-BR": { text: "Também testamos o HeadSwap Pro contra VidMage, Magic Hour, HeadSwap.app e Vidnoz nas mesmas cinco fotos.", link: "Ver todos os resultados (em inglês) →" },
  de: { text: "Wir haben HeadSwap Pro außerdem mit VidMage, Magic Hour, HeadSwap.app und Vidnoz an denselben fünf Fotos verglichen.", link: "Alle Ergebnisse ansehen (auf Englisch) →" },
  fr: { text: "Nous avons aussi comparé HeadSwap Pro à VidMage, Magic Hour, HeadSwap.app et Vidnoz sur les cinq mêmes photos.", link: "Voir tous les résultats (en anglais) →" },
};

/** The at-a-glance block in the other languages: the same rows and figures as the English one. */
function TranslatedGlance({ locale }: { locale: Exclude<HsLocale, "en"> }) {
  const g = HS_GLANCE[locale];
  const date = new Date(`${HEADSWAP_PRO_2_LAUNCH_DATE}T12:00:00Z`).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" });
  const v = { c: HEADSWAP_PRO_CREDITS_PER_IMAGE, grant: SIGNUP_GRANT_CREDITS, free: FREE_HEADS, max: HEADSWAP_PRO_MAX_PEOPLE, vars: HEADSWAP_PRO_MAX_VARIATIONS, batch: HEADSWAP_PRO_BATCH_MAX, date };
  const f = (t: string) => fillCopy(t, v);
  const hrefs = [translatedOrEnglish("/data/face-swap-skin-test", locale), "/video-head-swap", "/faceswap-pro", translatedOrEnglish("/pricing", locale), "/head-swap-test"];
  return (
    <AtAGlance
      tone="dark"
      locale={locale}
      labels={{ updated: g.updated, related: g.related }}
      heading={g.heading}
      lead={f(g.lead)}
      rows={g.labels.map((label, i) => ({ label, value: f(g.values[i]) }))}
      sources={g.sources}
      updated={UPDATED}
      links={hrefs.map((href, i) => ({ href, text: g.links[i] }))}
    />
  );
}

const pathFor = (locale: HsLocale) => (locale === "en" ? PATH : `/${locale}${PATH}`);

export function headswapMetadata(locale: HsLocale): Metadata {
  const c = HS_COPY[locale];
  const url = `${BASE}${pathFor(locale)}`;
  const og = [{ url: "/headswap-pro/og.jpg", width: 1200, height: 630, alt: `${HEADSWAP_PRO_NAME}: ${c.tagline}` }];
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: pathFor(locale), languages: hreflangAlternates(BASE, PATH, HS_TRANSLATED) },
    openGraph: { images: og, type: "website", url, title: c.metaTitle, description: c.metaDescription, locale: locale.replace("-", "_") },
    twitter: { card: "summary_large_image", title: c.metaTitle, description: c.metaDescription, images: ["/headswap-pro/og.jpg"] },
  };
}

function YouTubeMark() {
  return (
    <svg width="20" height="14" viewBox="0 0 28 20" aria-hidden="true" className="shrink-0">
      <rect width="28" height="20" rx="5" fill="#ff0033" />
      <path d="M11 6l7 4-7 4z" fill="#fff" />
    </svg>
  );
}

function Cta({ open, label, soon, className = "" }: { open: boolean; label: string; soon: string; className?: string }) {
  return open ? (
    <a href="/headswap-pro/index.html?model=v2" className={`inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold uppercase tracking-widest text-black transition hover:bg-white/90 ${className}`}>
      {label} <ArrowRight className="h-4 w-4" />
    </a>
  ) : (
    <span className={`inline-flex rounded-full border border-white/25 px-8 py-3.5 text-sm font-semibold uppercase tracking-widest text-white/70 ${className}`}>{soon}</span>
  );
}

export function HeadSwapLaunchPage({ locale }: { locale: HsLocale }) {
  const c = HS_COPY[locale];
  const cut = CUT_COPY[locale];
  const t = HS_TOPUP[locale];
  const open = unavailableReason() === null;

  const faq = [...c.faq, { q: c.batch.q, a: c.batch.a }];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: HEADSWAP_PRO_NAME,
      url: `${BASE}${pathFor(locale)}`,
      description: c.metaDescription,
      inLanguage: locale,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      softwareVersion: "2.0",
      dateModified: UPDATED,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: `${FREE_HEADS} free head swaps on sign-up, then ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits an image` },
      publisher: { "@type": "Organization", name: "NanoPocket", url: BASE },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main lang={locale} className="relative min-h-screen bg-black text-white">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />

      {/* 1. The opening: the 2.0 launch */}
      <section className="relative flex min-h-[78svh] items-center justify-center overflow-hidden px-6 pb-16 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(120,160,255,0.22),transparent_60%)]" />
        <div className="relative mx-auto max-w-5xl pt-24">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.5em] text-white/65">
            <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-white align-middle shadow-[0_0_0_4px_rgba(255,255,255,0.12)]" />
            {cut.eyebrow}
          </p>
          <h1 className="text-balance text-6xl font-extrabold uppercase leading-[0.92] tracking-tight sm:text-8xl lg:text-9xl">
            <span className="mb-6 block text-balance text-base font-semibold normal-case leading-snug tracking-normal text-white/85 sm:text-xl">{c.h1Lead}</span>{" "}
            Head<span className="text-white/45">Swap</span> Pro{" "}
            <span className="inline-block whitespace-nowrap rounded-[0.14em] bg-gradient-to-b from-white to-[#d9d6ce] px-[0.12em] text-black">2.0</span>
          </h1>
          <p className="mt-8 text-2xl font-light tracking-[0.4em] text-white/90 sm:text-3xl">{c.tagline.toUpperCase()}</p>
          <p className="mx-auto mt-8 max-w-xl text-pretty text-base leading-relaxed text-white/75 sm:text-lg">{cut.heroLine}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Cta open={open} label={c.ctaOpen} soon={c.ctaSoon} />
            <a href="#pro2" className="text-sm text-white/80 underline underline-offset-4 hover:text-white">
              {cut.heroCompare} ↓
            </a>
            <a href={FILM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline">
              <YouTubeMark /> {c.watchFilm}
            </a>
          </div>
          <p className="mt-6 text-xs tracking-wide text-white/50">{c.heroNote}</p>
          {open && (
            <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-white/15 bg-black/40 px-5 py-4 text-left backdrop-blur">
              <p className="text-sm font-semibold text-white/90">{t.heading}</p>
              <ul className="mt-2 space-y-1">
                {t.points.map((pt) => (
                  <li key={pt} className="ml-5 list-disc text-sm leading-relaxed text-white/65">{pt}</li>
                ))}
              </ul>
              <Link href="/credits" className="mt-2 inline-block text-sm font-medium text-white underline-offset-4 hover:underline">{t.link}</Link>
            </div>
          )}
          {open && <ProNote kind="headswap" tone="dark" className="mx-auto mt-3 max-w-2xl" />}
          {c.toolNote && <p className="mt-2 text-xs tracking-wide text-white/40">{c.toolNote}</p>}
        </div>
      </section>

      {/* 1b. The film's own pictures, clear, in a frame under the headline */}
      <section className="px-6 pb-24 sm:pb-32">
        <div className="relative mx-auto aspect-video max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-[0_30px_120px_-30px_rgba(120,160,255,0.35)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/headswap-pro/teaser-poster.webp" alt={c.teaserAlt} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <TeaserVideo src="/headswap-pro/teaser.mp4" poster="/headswap-pro/teaser-poster.webp" />
        </div>
      </section>

      {/* 1c. The plain facts first, for people and answer engines that want the short version (other languages: ./glance-copy.ts) */}
      {locale !== "en" && <TranslatedGlance locale={locale} />}
      {locale === "en" && (
        <AtAGlance
          tone="dark"
          heading="HeadSwap Pro 2.0 at a glance"
          lead={`Nano HeadSwap Pro 2.0 is an online head swap for photos. It replaces a person's whole head (face, hair and head shape) with the head from one photo, keeps the body, the pose, the light and everyone else, and returns the photo at its own resolution. It costs ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits an image, a failed swap costs nothing, and the ${SIGNUP_GRANT_CREDITS} free credits of a new account cover ${FREE_HEADS} head swaps.`}
          rows={[
            { label: "What changes", value: "The whole head: face, hair and head shape. Body, clothes, pose, background and everyone you did not pick stay as they were." },
            { label: "New head", value: "One clear, front-facing photo with the face fully visible. Saved faces can be reused from My faces." },
            { label: "People in one photo", value: `One person, or up to ${HEADSWAP_PRO_MAX_PEOPLE} on the group page, each with their own new head, in one go.` },
            { label: "Light and angle", value: "The new head takes the light and colour of your photo and is rebuilt in the pose of the head it replaces, including side views and shots from below." },
            { label: "Output size", value: "Your photo's own resolution. JPG, PNG or WebP up to 25 MB." },
            { label: "Takes per run", value: `Up to ${HEADSWAP_PRO_MAX_VARIATIONS} variations, each charged as one image.` },
            { label: "Price", value: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits an image, shown before you start. Pay per use: no subscription, and credits do not expire while your account exists.` },
            { label: "Many photos", value: `Batch puts one new head into up to ${HEADSWAP_PRO_BATCH_MAX} photos, for accounts that have bought credits.` },
            { label: "Watermark", value: "A small NanoPocket.ai mark until an account has bought credits once; clean results after that." },
            { label: "Model", value: `A diffusion model. Version 2.0 is the default since ${new Date(`${HEADSWAP_PRO_2_LAUNCH_DATE}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}; 1.0 can still be chosen in the tool.` },
          ]}
          sources="Limits and prices are the tool's own. Comparisons: the same five photos run through HeadSwap Pro, VidMage, Magic Hour, HeadSwap.app and Vidnoz (head swap test), and a skin-detail test against other face swaps."
          updated={UPDATED}
          links={[
            { href: "/head-swap-test", text: "Head swap test: 5 tools, same photos" },
            { href: "/data/face-swap-skin-test", text: "Skin detail test" },
            { href: "/video-head-swap", text: "Head swap in a video" },
            { href: "/faceswap-pro", text: "Face swap that keeps the hair" },
            { href: "/pricing", text: "Pricing" },
          ]}
        />
      )}

      {/* 2. The statements */}
      <section className="px-6 py-28 sm:py-40">
        <div className="mx-auto max-w-4xl space-y-10 text-center sm:space-y-14">
          <Reveal>
            <h2 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">{c.statementA}<br /><span className="text-white/45">{c.statementB}</span></h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="mx-auto max-w-2xl text-pretty text-lg leading-relaxed text-white/65 sm:text-2xl">{c.statementBody}</p>
          </Reveal>
          <Reveal delay={200}>
            <p className="text-sm uppercase tracking-[0.35em] text-white/45">{c.statementTags}</p>
          </Reveal>
        </div>
      </section>

      {/* 3. The film */}
      <section id="film" className="px-6 pb-28 sm:pb-40">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <p className="mb-6 text-center text-[11px] font-medium uppercase tracking-[0.5em] text-white/55">{c.filmKicker}</p>
            <FilmFacade id={FILM_ID} poster="/headswap-pro/film-poster.webp" title={c.filmTitle} badge={c.filmBadge} playLabel={c.playLabel} />
            <div className="mt-6 flex flex-col items-center gap-2">
              <a
                href={FILM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <YouTubeMark /> {c.watchOnYouTube}
              </a>
              <p className="text-xs text-white/50">{FILM_URL.replace("https://", "")} · {c.filmLength}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3b. The Director's Cut: Nano HeadSwap Pro 1.0 next to 2.0 on the same photos (./directors-cut.tsx) */}
      <DirectorsCut copy={CUT_COPY[locale]} open={open} />
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <SkinTestNote locale={locale} kind="headswap" dark />
          <p className="mx-auto mt-4 flex max-w-3xl items-start gap-2 text-sm leading-relaxed text-white/70">
            <span>
              {RIVAL_TEST[locale].text}{" "}
              <Link href="/head-swap-test" className="font-medium text-white underline underline-offset-4">
                {RIVAL_TEST[locale].link}
              </Link>
            </span>
          </p>
        </div>
      </section>

      {/* 5. The facts */}
      <section className="border-t border-white/10 px-6 py-24">
        <div className="mx-auto grid max-w-5xl gap-12 sm:grid-cols-2">
          {c.facts.map((f, i) => (
            <Reveal key={f.k} delay={i * 80}>
              <h3 className="text-base font-semibold uppercase tracking-widest text-white">{f.k}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{f.v}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5b. Batch: one head into many photos (public/headswap-pro/batch.html), for accounts that have bought credits */}
      <section className="border-t border-white/10 px-6 py-24 text-center">
        <Reveal>
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.5em] text-white/55">{c.batch.kicker}</p>
          <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            {c.batch.titleA} <span className="text-white/45">{c.batch.titleB}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/65">{c.batch.body}</p>
          {open && (
            <a href="/headswap-pro/batch.html" className="mt-8 inline-block rounded-full border border-white/30 px-7 py-3 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-black">
              {c.batch.cta}
            </a>
          )}
        </Reveal>
      </section>

      {/* 6. How it works */}
      <section className="border-t border-white/10 px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-12 text-center text-sm font-medium uppercase tracking-[0.4em] text-white/60">{c.stepsHeading}</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {c.steps.map((s, i) => (
              <li key={s.title} className="border-l border-white/20 pl-6">
                <p className="text-4xl font-extrabold text-white/25">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-lg font-semibold uppercase tracking-wide">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. The close */}
      <section className="border-t border-white/10 px-6 py-28 text-center sm:py-36">
        <Reveal>
          <h2 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">{c.tagline}</h2>
          <p className="mx-auto mt-5 max-w-lg text-base text-white/60">{c.closeBody}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Cta open={open} label={c.ctaOpen} soon={c.ctaSoon} />
            <Link href={open ? "/credits" : "/contact"} className="text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">
              {open ? c.packsLink : c.wantInLink}
            </Link>
          </div>
        </Reveal>
      </section>

      {/* 7b. Version history (English only), from lib/whats-new.ts */}
      <ProductHistory product="photo-head" name="HeadSwap Pro" locale={locale} dark className="border-t border-white/10 py-24" />

      {/* 8. Questions */}
      <section className="border-t border-white/10 px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-10 text-center text-sm font-medium uppercase tracking-[0.4em] text-white/60">{c.faqHeading}</h2>
          <div className="space-y-7">
            {faq.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-white">{f.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-14 text-center text-xs text-white/40">
            {c.footerMadeBy} {c.footerSee} <Link href="/face-studio" className="underline underline-offset-4">Nano FaceStudio Online</Link> {c.footerAnd}{" "}
            <Link href="/apps" className="underline underline-offset-4">{c.footerDesktop}</Link>{c.footerEnd}
          </p>
          <p className="mt-4 text-center text-xs text-white/40">
            {[
              ...HS_LOCALES.map((l) => ({ l, label: LOCALE_LABELS[l] })),
            ].map(({ l, label }, i) => (
              <span key={l}>
                {i > 0 && " · "}
                {l === locale ? <span className="text-white/70">{label}</span> : <Link href={pathFor(l)} hrefLang={l} className="underline underline-offset-4 hover:text-white">{label}</Link>}
              </span>
            ))}
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
