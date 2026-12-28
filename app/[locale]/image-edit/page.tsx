import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ToolLanding } from "../tool-landing";
import { hreflangAlternates, isAppLocale, TRANSLATED_PAGES, type AppLocale } from "@/lib/i18n/locales";
import { fillCopy, pageCopy } from "@/lib/i18n/page-copy";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  SPOTEDIT2_CREDIT_TIERS,
  SPOTEDIT2_CREDITS_FROM,
  SPOTEDIT2_CREDITS_MAX,
  SPOTEDIT2_LAUNCH,
  SPOTEDIT2_MAX_MP,
  SPOTEDIT2_NAME,
} from "@/lib/spotedit2";

// SpotEdit 2.0 in the other languages (rewritten from SpotEdit 1.0 on 2026-12-28). The English page is app/image-edit/page.tsx;
// the editor is part of that page, so the button opens it there (its words are English, and the copy says so).
// The examples are four of the English page's own 2.0 pairs (public/spotedit2/media, prompts in public/spotedit2/data.js).

const BASE = "https://nanopocket.ai";
const PATH = "/image-edit";
const MEDIA = "/spotedit2/media";
const EXAMPLES = [
  { id: "car", before: "car", after: "car_blue", width: 1500, height: 1000 },
  { id: "glasses", before: "glasses", after: "glasses_clear", width: 1500, height: 1000 },
  { id: "hoodie", before: "hoodie", after: "hoodie_leather", width: 1000, height: 1500 },
  { id: "braces", before: "braces", after: "braces_off", width: 1000, height: 1500 },
];
const IDEOGRAPHIC_COMMA_LOCALES: readonly string[] = ["zh-CN", "ja"];

interface PageProps {
  params: Promise<{ locale: string }>;
}

const isTranslated = (l: string): l is AppLocale => isAppLocale(l) && TRANSLATED_PAGES[PATH].includes(l);

async function copyFor(locale: AppLocale) {
  const all = await pageCopy(locale);
  const n = (v: number) => v.toLocaleString(locale);
  // The price by size, in the words the pricing page uses (messages/pages/<locale>.json pricing.spotEdit2Tier).
  const tiers = SPOTEDIT2_CREDIT_TIERS.map(([mp, cr]) => fillCopy(all.pricing.spotEdit2Tier, { c: n(cr), mp: n(mp) })).join(
    IDEOGRAPHIC_COMMA_LOCALES.includes(locale) ? "、" : ", ",
  );
  return fillCopy(all.imageEdit, {
    grant: SIGNUP_GRANT_CREDITS,
    tiers,
    from: SPOTEDIT2_CREDITS_FROM,
    maxc: SPOTEDIT2_CREDITS_MAX,
    mp: SPOTEDIT2_MAX_MP,
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isTranslated(locale)) return {};
  const c = await copyFor(locale);
  const path = `/${locale}${PATH}`;
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: path, languages: hreflangAlternates(BASE, PATH, TRANSLATED_PAGES[PATH]) },
    openGraph: { type: "website", url: `${BASE}${path}`, title: c.title, description: c.description, locale: locale.replace("-", "_") },
  };
}

export default async function LocalizedImageEditPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isTranslated(locale)) notFound();
  setRequestLocale(locale);
  const c = await copyFor(locale);

  return (
    <ToolLanding
      locale={locale}
      name={SPOTEDIT2_NAME}
      copy={c}
      launchHref={SPOTEDIT2_LAUNCH}
      englishHref={PATH}
      examples={EXAMPLES.map((e) => ({
        key: e.id,
        before: `${MEDIA}/${e.before}.webp`,
        after: `${MEDIA}/${e.after}.webp`,
        width: e.width,
        height: e.height,
      }))}
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: SPOTEDIT2_NAME,
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web",
          inLanguage: locale,
          url: `${BASE}/${locale}${PATH}`,
          description: c.description,
          publisher: { "@id": `${BASE}#organization` },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        },
      ]}
    />
  );
}
