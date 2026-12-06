"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { Wordmark } from "./wordmark";

/**
 * Guides that AI search indexers only find through links on pages they already crawl: ChatGPT's indexer re-reads the
 * ~60 pages this footer reaches and had not found /best-free-face-swap, /head-swap or the skin test in 6-9 days
 * (ai_fetches, 2026-11-25). Product and brand names stay in English; the rest is short enough to keep here.
 */
const GUIDE_LABELS: Record<AppLocale, { free: string; head: string; videoHead: string; video: string; group: string; offline: string; skin: string }> = {
  en: { free: "Free face swap", head: "Head swap", videoHead: "Video head swap", video: "Free video face swap", group: "Group photo face swap", offline: "Offline face swap", skin: "Skin texture test" },
  "zh-CN": { free: "免费换脸", head: "换头", videoHead: "视频换头", video: "免费视频换脸", group: "合照换脸", offline: "离线换脸", skin: "皮肤质感测试" },
  ja: { free: "無料フェイススワップ", head: "ヘッドスワップ", videoHead: "動画ヘッドスワップ", video: "無料の動画フェイススワップ", group: "グループ写真のフェイススワップ", offline: "オフラインのフェイススワップ", skin: "肌の質感テスト" },
  ko: { free: "무료 페이스 스왑", head: "헤드 스왑", videoHead: "동영상 헤드 스왑", video: "무료 동영상 페이스 스왑", group: "단체 사진 페이스 스왑", offline: "오프라인 페이스 스왑", skin: "피부 질감 테스트" },
  es: { free: "Face swap gratis", head: "Cambio de cabeza", videoHead: "Cambio de cabeza en vídeo", video: "Face swap de vídeo gratis", group: "Face swap en foto de grupo", offline: "Face swap sin conexión", skin: "Prueba de textura de piel" },
  "pt-BR": { free: "Troca de rosto grátis", head: "Troca de cabeça", videoHead: "Troca de cabeça em vídeo", video: "Face swap em vídeo grátis", group: "Troca de rosto em foto de grupo", offline: "Troca de rosto offline", skin: "Teste de textura de pele" },
  de: { free: "Kostenloser Face Swap", head: "Kopftausch", videoHead: "Kopftausch im Video", video: "Video Face Swap kostenlos", group: "Face Swap im Gruppenfoto", offline: "Offline-Face-Swap", skin: "Hauttextur-Test" },
  fr: { free: "Face swap gratuit", head: "Échange de tête", videoHead: "Échange de tête en vidéo", video: "Face swap vidéo gratuit", group: "Face swap sur photo de groupe", offline: "Face swap hors ligne", skin: "Test de texture de peau" },
};

/**
 * Guides that answer the questions people ask ChatGPT about face and head swap. OAI-SearchBot fetched /blog 152 times
 * in November 2026 and still never opened 13 of the 25 posts it links (the rest once, last on 11/13): one link from an
 * index page is not enough, a link from every page is (the three footer guides above were fetched within hours of
 * going in). The posts are English only, so the row shows on English pages only.
 */
/**
 * Every desktop app page and the photo-editing guides, on English pages. ChatGPT's indexer fetched /apps 123 times
 * from 2026-11-15 to 11-29 but its app pages almost never: Nano FaceStudio V Pro twice, FacialEdit, ImageEdit,
 * ImageTryon, VideoEnhance and VideoGen not at all, while /apps/nanoface-vivid, linked from this footer, was fetched
 * 74 times. The SpotEdit guides and /use-cases were not fetched either.
 */
const FOOTER_APPS: { href: string; label: string }[] = [
  { href: "/apps/nano-facestudio-v-pro", label: "FaceStudio V Pro: video face swap app" },
  { href: "/apps/nano-facestudio-pro", label: "FaceStudio Pro: photo face swap app" },
  { href: "/apps/nano-faceswap", label: "FaceSwap: free face swap app" },
  { href: "/apps/nano-facialedit", label: "FacialEdit: free portrait editor" },
  { href: "/apps/nano-imagetryon", label: "ImageTryon: free virtual try-on" },
  { href: "/apps/nano-imageedit", label: "ImageEdit: local image generator" },
  { href: "/apps/nano-imageenh-pro", label: "ImageEnh Pro: image upscaler" },
  { href: "/apps/nano-videoenhance", label: "VideoEnhance: video upscaler" },
  { href: "/apps/nano-videogen", label: "VideoGen: local video generator" },
];

/**
 * Comparisons re-checked on 2026-12-01. ChatGPT's indexer fetched /compare 92 times in the 14 days to 12/1 but each
 * comparison only once; a link from every page is what gets a page re-read (see the rows above).
 */
const FOOTER_COMPARE: { href: string; label: string }[] = [
  { href: "/compare/nanopocket-vs-magic-hour", label: "NanoPocket vs Magic Hour" },
  { href: "/compare/nanopocket-vs-akool", label: "NanoPocket vs Akool" },
  { href: "/compare/nanopocket-vs-facefusion", label: "NanoPocket vs FaceFusion" },
];

const FOOTER_PHOTO_EDITING: { href: string; label: string }[] = [
  { href: "/blog/remove-objects-from-photos-with-ai", label: "Remove an object from a photo" },
  { href: "/blog/replace-objects-in-photos-with-ai", label: "Replace an object in a photo" },
  { href: "/blog/change-text-in-photos-with-ai", label: "Change the text on a sign" },
  { href: "/blog/ai-retouching-vs-photoshop", label: "AI retouching vs Photoshop" },
  { href: "/use-cases", label: "Photo editing use cases" },
];

/**
 * Brazilian Portuguese pages, linked from every English and Portuguese page. ChatGPT's indexer fetched the
 * Portuguese pages 8 times in November 2026 (never /pt-BR/head-swap or the pt-BR guides): it reaches a localized
 * page only through the language switcher of the same page, so a Portuguese-only page needs a link from the pages it
 * does crawl. The English footer links above got /head-swap crawled within two days the same way.
 */
const FOOTER_PT_PAGES: { href: string; label: string }[] = [
  { href: "/pt-BR/face-swap", label: "Troca de rosto online" },
  { href: "/pt-BR/head-swap", label: "Troca de cabeça com IA" },
  { href: "/pt-BR/best-free-face-swap", label: "Face swap grátis: comparativo" },
  { href: "/pt-BR/video-face-swap", label: "Face swap em vídeo grátis" },
  { href: "/pt-BR/guides/how-to-head-swap-a-photo-online", label: "Trocar a cabeça em uma foto" },
  { href: "/pt-BR/guides/how-to-do-a-video-head-swap", label: "Troca de cabeça em vídeo" },
  { href: "/pt-BR/guides/head-swap-vs-face-swap-which-to-use", label: "Troca de cabeça ou de rosto?" },
  { href: "/pt-BR/data/face-swap-skin-test", label: "Teste de textura de pele" },
];

const FOOTER_GUIDES: { href: string; label: string }[] = [
  { href: "/blog/how-to-head-swap-a-photo-online", label: "How to swap a whole head in a photo" },
  { href: "/blog/how-to-do-a-video-head-swap", label: "How to do a video head swap" },
  { href: "/blog/head-swap-vs-face-swap-which-to-use", label: "Head swap vs face swap" },
  { href: "/blog/how-to-swap-a-face-in-a-video", label: "How to swap a face in a video" },
  { href: "/blog/best-video-face-swap-tools-2026-how-to-choose", label: "Choosing a video face swap tool" },
  { href: "/blog/free-ai-face-swap-no-watermark-what-is-free", label: "What free face swap really includes" },
  { href: "/video-face-swap-test-results", label: "Video face swap test results" },
];

/**
 * Translated pages that only their own language links to. ChatGPT's indexer fetched none of the translated app pages,
 * /<locale>/face-studio or the Chinese guides in the 14 days to 2026-12-01 (ai_fetches). Product names stay in English.
 */
const LOCALE_APP_PAGES: { path: string; label: string }[] = [
  { path: "/face-studio", label: "Nano FaceStudio Online" },
  { path: "/apps/nano-facestudio-pro", label: "Nano FaceStudio Pro" },
  { path: "/apps/nano-faceswap", label: "Nano FaceSwap" },
  { path: "/apps/nano-facialedit", label: "Nano FacialEdit" },
  { path: "/apps/nano-imagetryon", label: "Nano ImageTryon" },
];

const FOOTER_ZH_GUIDES: { href: string; label: string }[] = [
  { href: "/zh-CN/guides/how-to-swap-a-face-in-a-video", label: "视频怎么换脸" },
  { href: "/zh-CN/guides/best-video-face-swap-tools-2026-how-to-choose", label: "视频换脸工具怎么选" },
  { href: "/zh-CN/guides/how-to-make-a-face-swap-video-on-your-phone", label: "手机做换脸视频" },
  { href: "/zh-CN/guides/how-to-swap-faces-in-a-group-photo", label: "合照怎么换脸" },
  { href: "/zh-CN/guides/why-face-swaps-break-on-hands-profile-turns-and-low-light", label: "换脸为什么会出问题" },
  { href: "/zh-CN/guides/local-vs-online-face-swap-privacy-cost-quality", label: "本地还是在线换脸" },
  { href: "/zh-CN/faq", label: "常见问题" },
];

/**
 * Every other language's main pages, on every page. ChatGPT's indexer fetched no /es, /de, /ja, /fr, /ko or /zh-CN
 * page from 2026-11-29 to 12-01 while it fetched each footer-linked /pt-BR page 31-33 times (ai_fetches): it reaches
 * a localized page only through a plain link from a page it already crawls, not through hreflang or the language
 * switcher. pt-BR has its own row above on English pages, so it is left out of this one there.
 */
type LocaleRow = { locale: AppLocale; links: { href: string; label: string }[] };

const OTHER_LANGUAGES_LABEL: Record<AppLocale, string> = {
  en: "Other languages",
  "zh-CN": "其他语言",
  ja: "他の言語",
  ko: "다른 언어",
  es: "Otros idiomas",
  "pt-BR": "Outros idiomas",
  de: "Andere Sprachen",
  fr: "Autres langues",
};

const FOOTER_LOCALE_ROWS: LocaleRow[] = [
  {
    locale: "es",
    links: [
      { href: "/es", label: "Español" },
      { href: "/es/face-swap", label: "Cambio de cara en fotos" },
      { href: "/es/head-swap", label: "Cambio de cabeza" },
      { href: "/es/headswap-pro", label: "HeadSwap Pro" },
      { href: "/es/facestudio-v", label: "Face swap en vídeo" },
    ],
  },
  {
    locale: "de",
    links: [
      { href: "/de", label: "Deutsch" },
      { href: "/de/face-swap", label: "Foto-Face-Swap" },
      { href: "/de/head-swap", label: "Kopftausch" },
      { href: "/de/headswap-pro", label: "HeadSwap Pro" },
      { href: "/de/facestudio-v", label: "Video-Face-Swap" },
    ],
  },
  {
    locale: "fr",
    links: [
      { href: "/fr", label: "Français" },
      { href: "/fr/face-swap", label: "Face swap photo" },
      { href: "/fr/headswap-pro", label: "Échange de tête photo" },
      { href: "/fr/facestudio-v", label: "Face swap vidéo" },
    ],
  },
  {
    locale: "ja",
    links: [
      { href: "/ja", label: "日本語" },
      { href: "/ja/face-swap", label: "写真の顔入れ替え" },
      { href: "/ja/head-swap", label: "ヘッドスワップ" },
      { href: "/ja/headswap-pro", label: "HeadSwap Pro" },
      { href: "/ja/facestudio-v", label: "動画の顔入れ替え" },
    ],
  },
  {
    locale: "ko",
    links: [
      { href: "/ko", label: "한국어" },
      { href: "/ko/face-swap", label: "사진 얼굴 바꾸기" },
      { href: "/ko/headswap-pro", label: "사진 헤드 스왑" },
      { href: "/ko/facestudio-v", label: "동영상 얼굴 바꾸기" },
    ],
  },
  {
    locale: "zh-CN",
    links: [
      { href: "/zh-CN", label: "中文" },
      { href: "/zh-CN/face-swap", label: "照片换脸" },
      { href: "/zh-CN/headswap-pro", label: "照片换头" },
      { href: "/zh-CN/facestudio-v", label: "视频换脸" },
      { href: "/zh-CN/guides", label: "换脸指南" },
    ],
  },
  {
    locale: "pt-BR",
    links: [
      { href: "/pt-BR", label: "Português" },
      { href: "/pt-BR/face-swap", label: "Troca de rosto online" },
      { href: "/pt-BR/head-swap", label: "Troca de cabeça com IA" },
      { href: "/pt-BR/facestudio-v", label: "Troca de rosto em vídeo" },
    ],
  },
  {
    locale: "en",
    links: [
      { href: "/", label: "English" },
      { href: "/face-swap", label: "Face swap online" },
      { href: "/head-swap", label: "Head swap" },
      { href: "/facestudio-v", label: "Video face swap" },
    ],
  },
];


export function Footer() {
  const t = useTranslations("Ui.footer");
  const locale = useLocale() as AppLocale;
  const isEnglish = locale === "en";

  return (
    <footer className="border-t border-border px-6 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 md:flex-row md:justify-between">
        <Link href={translatedOrEnglish("/", locale)} className="flex items-center">
          <Wordmark className="h-4 w-auto text-foreground sm:h-5" />
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          {isEnglish && (
            <Link href="/#demo" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              {t("demo")}
            </Link>
          )}
          {isEnglish && (
            <Link href="/#showcase" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              {t("gallery")}
            </Link>
          )}
          {isEnglish && (
            <Link href="/#how-it-works" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              {t("howItWorks")}
            </Link>
          )}
          {isEnglish && (
            <Link href="/#features" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              {t("features")}
            </Link>
          )}
          <Link
            href="/apps"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("apps")}
          </Link>
          <Link
            href={translatedOrEnglish("/pricing", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("pricing")}
          </Link>
          <Link
            href={translatedOrEnglish("/neo", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Neo
          </Link>
          {isEnglish && (
            <Link href="/#faq" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              {t("faq")}
            </Link>
          )}
          <Link
            href="/download"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("download")}
          </Link>
          <Link
            href="/blog"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("blog")}
          </Link>
          <Link
            href="/about"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("about")}
          </Link>
          <Link
            href="/apps/nanoface-vivid"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Vivid
          </Link>
          <Link
            href={translatedOrEnglish("/face-swap", locale)}
            className="text-xs font-semibold text-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("photoFaceSwap")}
          </Link>
          <Link
            href={translatedOrEnglish("/image-edit", locale)}
            className="text-xs font-semibold text-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("aiImageEdit")}
          </Link>
          <Link
            href={translatedOrEnglish("/headswap-pro", locale)}
            className="text-xs font-semibold text-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("photoHeadSwap")}
          </Link>
          <Link
            href={translatedOrEnglish("/facestudio-v", locale)}
            className="text-xs font-semibold text-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("videoFaceSwap")}
          </Link>
          <Link
            href="/status"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("status")}
          </Link>
          <Link
            href="/best-face-swap-app-2026"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Best of 2026
          </Link>
          <Link
            href={translatedOrEnglish("/best-free-face-swap", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).free}
          </Link>
          <Link
            href={translatedOrEnglish("/head-swap", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).head}
          </Link>
          <Link
            href={translatedOrEnglish("/video-head-swap", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).videoHead}
          </Link>
          <Link
            href={translatedOrEnglish("/video-face-swap", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).video}
          </Link>
          <Link
            href="/group-face-swap"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).group}
          </Link>
          <Link
            href="/offline-face-swap"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).offline}
          </Link>
          <Link
            href={translatedOrEnglish("/data/face-swap-skin-test", locale)}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {(GUIDE_LABELS[locale] ?? GUIDE_LABELS.en).skin}
          </Link>
          <Link
            href="/compare"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("compare")}
          </Link>
          <Link
            href="/trust"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Trust
          </Link>
          <Link
            href="/verify"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Verify
          </Link>
          <Link
            href="/community"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("community")}
          </Link>
          <Link
            href="/privacy"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("privacy")}
          </Link>
          <Link
            href="/terms"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("terms")}
          </Link>
          <Link
            href="/security"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("security")}
          </Link>
          {isEnglish && (
            <Link href="/business" className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm">
              Business
            </Link>
          )}
          <Link
            href="/contact"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("contact")}
          </Link>
          <a
            href="https://discord.gg/bNfPjfUDAn"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            Discord
          </a>
          <Link
            href="/auth/login"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
          >
            {t("signIn")}
          </Link>
        </div>

        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} NanoPocket. All rights reserved.
        </p>
      </div>

      {isEnglish && (
        <nav aria-label="Guides" className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
          <span className="text-xs font-medium text-muted-foreground">Guides:</span>
          {FOOTER_GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {g.label}
            </Link>
          ))}
        </nav>
      )}

      {isEnglish && (
        <>
          <nav aria-label="Desktop apps" className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
            <span className="text-xs font-medium text-muted-foreground">Desktop apps:</span>
            {FOOTER_APPS.map((g) => (
              <Link key={g.href} href={g.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                {g.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Compare" className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
            <span className="text-xs font-medium text-muted-foreground">Compare:</span>
            {FOOTER_COMPARE.map((g) => (
              <Link key={g.href} href={g.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                {g.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Photo editing" className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
            <span className="text-xs font-medium text-muted-foreground">Photo editing:</span>
            {FOOTER_PHOTO_EDITING.map((g) => (
              <Link key={g.href} href={g.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                {g.label}
              </Link>
            ))}
          </nav>
        </>
      )}

      {!isEnglish && (
        <nav aria-label={t("apps")} className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
          <span className="text-xs font-medium text-muted-foreground">{t("apps")}:</span>
          {LOCALE_APP_PAGES.map((g) => (
            <Link key={g.path} href={translatedOrEnglish(g.path, locale)} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
              {g.label}
            </Link>
          ))}
        </nav>
      )}

      {locale === "zh-CN" && (
        <nav aria-label="换脸指南" className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start">
          <span className="text-xs font-medium text-muted-foreground">换脸指南:</span>
          {FOOTER_ZH_GUIDES.map((g) => (
            <Link key={g.href} href={g.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
              {g.label}
            </Link>
          ))}
        </nav>
      )}

      {(isEnglish || locale === "pt-BR") && (
        <nav
          aria-label="Em português"
          lang="pt-BR"
          className={`mx-auto ${isEnglish ? "mt-4" : "mt-8"} flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 md:justify-start`}
        >
          <span className="text-xs font-medium text-muted-foreground">Em português:</span>
          {FOOTER_PT_PAGES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {g.label}
            </Link>
          ))}
        </nav>
      )}

      <nav
        aria-label={OTHER_LANGUAGES_LABEL[locale] ?? OTHER_LANGUAGES_LABEL.en}
        className="mx-auto mt-4 flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 md:justify-start"
      >
        <span className="text-xs font-medium text-muted-foreground">{OTHER_LANGUAGES_LABEL[locale] ?? OTHER_LANGUAGES_LABEL.en}:</span>
        {FOOTER_LOCALE_ROWS.filter((r) => r.locale !== locale && !(isEnglish && r.locale === "pt-BR")).map((r) => (
          <span key={r.locale} lang={r.locale} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {r.links.map((g, k) => (
              <Link
                key={g.href}
                href={g.href}
                className={`text-xs transition-colors hover:text-foreground ${k === 0 ? "font-medium text-foreground/80" : "text-muted-foreground"}`}
              >
                {g.label}
              </Link>
            ))}
          </span>
        ))}
      </nav>

      <div className="mx-auto max-w-7xl border-t border-border mt-8 pt-8 px-6">
        <details className="group">
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors select-none">
            Disclaimer
          </summary>
          <div className="mt-4 space-y-3 text-[11px] leading-relaxed text-muted-foreground/70">
            <p>
              The applications provided by us are offered &ldquo;as is&rdquo; without warranties of any kind, express or implied. While we strive to deliver a high-quality experience, we do not guarantee that our applications will be error-free, uninterrupted, or meet every individual requirement.
            </p>
            <p>
              AI-generated outputs — including images, videos, and other content — are produced by automated systems and may not always be accurate, complete, or suitable for every use case. Users are responsible for reviewing and validating any AI-generated results before use.
            </p>
            <p>
              We are not liable for any direct, indirect, incidental, or consequential damages arising from the use or inability to use our applications, including but not limited to data loss, hardware compatibility issues, or reliance on AI-generated content.
            </p>
            <p>
              Our applications may integrate with or depend on third-party services and technologies. We are not responsible for the availability, performance, or policies of any third-party providers.
            </p>
            <p>
              By downloading and using our applications, you agree to use them in compliance with all applicable laws and regulations. We reserve the right to update, modify, or discontinue any application or feature at any time without prior notice.
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
}
