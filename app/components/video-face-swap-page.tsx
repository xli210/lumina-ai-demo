import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { ProductHistory } from "./product-history";
import { FreeTierNote } from "./free-tier-note";
import { VIDEO_FREE_NOTE } from "@/lib/free-tier-notes";
import {
  VIDEO_FACE_SWAP_COPY,
  VIDEO_FACE_SWAP_DEMO,
  VIDEO_FACE_SWAP_MODIFIED,
  VIDEO_FACE_SWAP_PATH,
  type VideoFaceSwapLang,
} from "@/lib/video-face-swap-copy";
import { hreflangAlternates, TRANSLATED_PAGES, translatedOrEnglish } from "@/lib/i18n/locales";
import { ProNote } from "@/app/components/pro-note";
import { ChristmasClaim } from "@/app/components/christmas-claim";
import { VIDEO_DAILY_FREE_PUBLIC } from "@/lib/facestudio-v-daily-free-rules";
import { PRESENTER_NAME, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";
import { FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME } from "@/lib/facestudio-v";

/**
 * /video-face-swap and /pt-BR/video-face-swap: the same page in each language. Copy is in lib/video-face-swap-copy.ts.
 * Links go to the page in the same language where one exists.
 */

const BASE = "https://nanopocket.ai";
type Lang = VideoFaceSwapLang;

const pageUrl = (lang: Lang) => `${BASE}${lang === "en" ? "" : `/${lang}`}${VIDEO_FACE_SWAP_PATH}`;

export function videoFaceSwapMetadata(lang: Lang): Metadata {
  const c = VIDEO_FACE_SWAP_COPY[lang];
  return {
    title: c.title,
    description: c.description,
    keywords: c.keywords,
    alternates: {
      canonical: pageUrl(lang),
      languages: hreflangAlternates(BASE, VIDEO_FACE_SWAP_PATH, TRANSLATED_PAGES[VIDEO_FACE_SWAP_PATH]),
    },
    openGraph: {
      type: "article",
      url: pageUrl(lang),
      title: c.title,
      description: c.description,
      images: [{ url: VIDEO_FACE_SWAP_DEMO.after.poster, alt: c.h1 }],
      locale: lang.replace("-", "_"),
    },
    other: { "article:modified_time": VIDEO_FACE_SWAP_MODIFIED },
  };
}

/** "More" links at the bottom; labels per language (pages that exist only in English say so). */
const MORE_LINKS: { href: string; label: Record<Lang, string> }[] = [
  { href: "/facestudio-v", label: { en: "Video FaceSwap 2.5 Online", "pt-BR": "Video FaceSwap 2.5 Online", "zh-CN": "Video FaceSwap 2.5 Online" } },
  { href: "/neo", label: { en: "Neo", "pt-BR": "Neo", "zh-CN": "Neo" } },
  { href: "/video-head-swap", label: { en: "Video head swap", "pt-BR": "Troca de cabeça em vídeo (em inglês)", "zh-CN": "视频换头（英文）" } },
  { href: "/video-face-swap-examples", label: { en: "Video face swap examples", "pt-BR": "Exemplos de troca de rosto em vídeo (em inglês)", "zh-CN": "视频换脸示例（英文）" } },
  { href: "/data/face-swap-skin-test", label: { en: "Skin texture test", "pt-BR": "Teste de textura da pele", "zh-CN": "皮肤质感测试（英文）" } },
  { href: "/head-swap", label: { en: "Head swap", "pt-BR": "Troca de cabeça", "zh-CN": "换头" } },
  { href: "/faceswap-pro", label: { en: "Photo face swap (FaceSwap Pro)", "pt-BR": "Troca de rosto em foto (FaceSwap Pro, em inglês)", "zh-CN": "照片换脸（FaceSwap Pro，英文）" } },
  { href: "/best-free-face-swap", label: { en: "Best free face swap", "pt-BR": "Melhor troca de rosto grátis", "zh-CN": "最好的免费换脸（英文）" } },
  { href: "/apps/nano-faceswap", label: { en: "Nano FaceSwap for Windows (free, no watermark)", "pt-BR": "Nano FaceSwap para Windows (grátis, sem marca d'água)", "zh-CN": "Nano FaceSwap Windows 版（免费，无水印）" } },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";
const th = "px-4 py-3 font-medium";
const td = "px-4 py-3 text-muted-foreground";

export function VideoFaceSwapPage({ lang }: { lang: Lang }) {
  const c = VIDEO_FACE_SWAP_COPY[lang];
  const url = pageUrl(lang);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: c.h1,
      description: c.description,
      url,
      inLanguage: lang,
      dateModified: VIDEO_FACE_SWAP_MODIFIED,
      image: `${BASE}${VIDEO_FACE_SWAP_DEMO.after.poster}`,
      author: { "@id": `${BASE}#organization` },
      publisher: { "@id": `${BASE}#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: FACESTUDIO_V_NAME,
      url,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      inLanguage: lang,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Free credits on sign-up; then paid per use in credits, no subscription" },
      featureList: [
        "Replaces one chosen person's face in a video with the face from one photo",
        "1080p or 4K output, original sound kept",
        `Clips up to ${FACESTUDIO_V_MAX_SECONDS.full} seconds after a top-up`,
        "Fast and Best quality modes",
      ],
      publisher: { "@id": `${BASE}#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: c.demoAfter,
      description: c.demoCaption,
      thumbnailUrl: `${BASE}${VIDEO_FACE_SWAP_DEMO.after.poster}`,
      contentUrl: `${BASE}${VIDEO_FACE_SWAP_DEMO.after.src}`,
      uploadDate: "2026-11-25",
      inLanguage: lang,
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: c.howHeading,
      inLanguage: lang,
      step: c.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
          <h1 className="mb-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{c.h1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{c.answer}</p>
          <Link
            href="/auth/sign-up?next=%2Ffacestudio-v%2Flaunch"
            className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {c.cta}
          </Link>
          {VIDEO_DAILY_FREE_PUBLIC && (
            <section id="free-daily" aria-labelledby="free-daily-h" className="mt-10 scroll-mt-24 border-t border-border pt-8">
              <h2 id="free-daily-h" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {c.daily.heading}
              </h2>
              <dl className="mt-6 grid grid-cols-3 gap-6">
                {c.daily.figures.map((f) => (
                  <div key={f.label}>
                    <dt className="sr-only">{f.label}</dt>
                    <dd className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">{f.value}</dd>
                    <dd className="mt-1 text-sm text-muted-foreground">{f.label}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">{c.daily.notes}</p>
              <Link
                href="/auth/sign-up?next=%2Ffacestudio-v%2Flaunch"
                className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
              >
                {c.daily.cta} →
              </Link>
            </section>
          )}
          <aside className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5">
            <p className="text-sm font-semibold text-foreground">{c.firstClip.heading}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.firstClip.body}</p>
          </aside>
          <aside className="mt-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <p className="text-sm font-semibold text-foreground">{c.topUp.heading}</p>
            <ul className="mt-2 space-y-1">
              {c.topUp.points.map((pt) => (
                <li key={pt} className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">{pt}</li>
              ))}
            </ul>
            <Link href={translatedOrEnglish("/pricing", lang)} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              {c.topUp.link}
            </Link>
          </aside>
          {/* NanoPocket Pro: video counts toward it (owner, 12/22). English billing wording on every locale. */}
          <ProNote className="mt-4" />
          <ChristmasClaim className="mx-auto mt-4 max-w-2xl text-left" />

          <h2 className={h2}>{c.demoHeading}</h2>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <figure>
              <video
                src={VIDEO_FACE_SWAP_DEMO.before.src}
                poster={VIDEO_FACE_SWAP_DEMO.before.poster}
                controls
                muted
                loop
                playsInline
                preload="none"
                className="w-full rounded-xl border border-border"
              />
              <figcaption className="mt-2 text-xs text-muted-foreground">{c.demoBefore}</figcaption>
            </figure>
            <figure>
              <video
                src={VIDEO_FACE_SWAP_DEMO.after.src}
                poster={VIDEO_FACE_SWAP_DEMO.after.poster}
                controls
                muted
                loop
                playsInline
                preload="none"
                className="w-full rounded-xl border border-border"
              />
              <figcaption className="mt-2 text-xs text-muted-foreground">{c.demoAfter}</figcaption>
            </figure>
            <figure className="sm:w-40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VIDEO_FACE_SWAP_DEMO.reference} alt={c.demoReference} loading="lazy" className="w-full rounded-xl border border-border" />
              <figcaption className="mt-2 text-xs text-muted-foreground">{c.demoReference}</figcaption>
            </figure>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.demoCaption}</p>

          <h2 className={h2}>{c.freeHeading}</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className={th}>{c.freeHead.item}</th>
                  <th className={th}>{c.freeHead.free}</th>
                  <th className={th}>{c.freeHead.paid}</th>
                </tr>
              </thead>
              <tbody>
                {c.freeRows.map((r) => (
                  <tr key={r.item} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{r.item}</th>
                    <td className={td}>{r.free}</td>
                    <td className={td}>{r.paid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>{c.modesHeading}</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className={th}>{c.modesHead.mode}</th>
                  <th className={th}>{c.modesHead.changes}</th>
                  <th className={th}>{c.modesHead.credits}</th>
                  <th className={th}>{c.modesHead.note}</th>
                </tr>
              </thead>
              <tbody>
                {c.modes.map((m) => (
                  <tr key={m.name} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium">
                      <Link href={translatedOrEnglish(m.href, lang)} className="text-primary hover:underline">{m.name}</Link>
                    </th>
                    <td className={td}>{m.changes}</td>
                    <td className={td}>{m.credits}</td>
                    <td className={td}>{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>{c.qualityHeading}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {c.quality}{" "}
            <Link href={translatedOrEnglish("/data/face-swap-skin-test", lang)} className="font-medium text-primary hover:underline">
              /data/face-swap-skin-test
            </Link>
          </p>

          <h2 className={h2}>{c.howHeading}</h2>
          <ol className="space-y-2">
            {c.steps.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>

          <h2 className={h2}>{c.tipsHeading}</h2>
          <ul className="space-y-2">
            {c.tips.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>

          {lang === "en" && (
            <section id="music-videos-short-dramas-ads" className="scroll-mt-24">
              <h2 className={h2}>Music videos, short dramas and ads</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each job changes one chosen person in one clip of up to {FACESTUDIO_V_MAX_SECONDS.full} seconds, in 1080p or 4K, and keeps
                the original sound. For a music video or an episode, cut your edit into shots, swap the shots in which that person
                appears, and put them back in your editor: everyone else, the background and the camera move stay as filmed.
              </p>
              <ul className="mt-3 space-y-2">
                <li className={`${listItem} list-disc`}>Use the same reference photo for every shot, so the person looks the same from shot to shot.</li>
                <li className={`${listItem} list-disc`}>Use Fast to try many shots, and Best quality for close-ups where the face is large and on screen for long. The table above shows what each mode changes and costs.</li>
                <li className={`${listItem} list-disc`}>
                  To change the hair as well as the face, use a{" "}
                  <Link href="/video-head-swap" className="font-medium text-primary hover:underline">video head swap</Link> (shots up to{" "}
                  {FACESTUDIO_V_MAX_SECONDS.head} seconds). To put one face into many photos for an ad set, use{" "}
                  <Link href="/batch-face-swap" className="font-medium text-primary hover:underline">batch face swap</Link>.
                </li>
                {PRESENTER_OPEN && (
                  <li className={`${listItem} list-disc`}>
                    No footage yet? <Link href={PRESENTER_PATH} className="font-medium text-primary hover:underline">{PRESENTER_NAME}</Link> makes a
                    talking video from a typed script, read by a real, filmed person.
                  </li>
                )}
                <li className={`${listItem} list-disc`}>
                  Use only faces of people who have agreed to it, and check the{" "}
                  <Link href="/terms" className="font-medium text-primary hover:underline">Terms</Link> for how results may be used.
                </li>
              </ul>
            </section>
          )}
        </div>
      </article>

      {/* The note has English and Portuguese copy only; every language states its video limits in the table above. */}
      {lang !== "zh-CN" && <FreeTierNote copy={VIDEO_FREE_NOTE[lang]} lang={lang} signUpHref="/auth/sign-up?next=%2Ffacestudio-v%2Flaunch" />}

      <ProductHistory product="video-face" name={lang === "zh-CN" ? "视频换脸" : lang === "pt-BR" ? "Troca de rosto em vídeo" : "Video face swap"} locale={lang} className="pb-16" />

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className={h2}>{c.faqHeading}</h2>
          <div className="space-y-5">
            {c.faq.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              {c.more}{" "}
              {MORE_LINKS.map((l, i) => (
                <span key={l.href}>
                  {i > 0 && " · "}
                  <Link href={translatedOrEnglish(l.href, lang)} className="font-medium text-primary hover:underline">{l.label[lang]}</Link>
                </span>
              ))}
            </p>
            <p className="mt-3">{c.consent}</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
