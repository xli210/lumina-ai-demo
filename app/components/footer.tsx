"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { Wordmark } from "./wordmark";
import { BUSINESS_HREF, BUSINESS_LINK_LABEL } from "@/lib/business-link";

/**
 * Guides that AI search indexers only find through links on pages they already crawl: ChatGPT's indexer re-reads the
 * ~60 pages this footer reaches and had not found /best-free-face-swap, /head-swap or the skin test in 6-9 days
 * (ai_fetches, 2026-11-25). Product and brand names stay in English; the rest is short enough to keep here.
 */
const GUIDE_LABELS: Record<AppLocale, { realPhoto: string; realVideo: string; video4k: string; free: string; head: string; videoHead: string; video: string; group: string; offline: string; lipsync: string; skin: string; bestHead: string; mhAlt: string; freeVideoHead: string; headApp: string; ffAlt: string; macApp: string; batchSwap: string; tryOn: string; hair: string; bg: string }> = {
  en: { realPhoto: "Realistic photo face swap", realVideo: "Realistic video face swap", video4k: "4K video face swap", free: "Free face swap", head: "Head swap", videoHead: "Video head swap", video: "Free video face swap", group: "Multiple face swap", offline: "Offline face swap", lipsync: "Fix lip sync after a swap", skin: "Skin texture test", bestHead: "Best AI head swap tools", headApp: "Head swap app for phones" , freeVideoHead: "Free video head swap" , mhAlt: "Magic Hour head swap alternative" , ffAlt: "FaceFusion alternative", macApp: "Face swap app for Mac", batchSwap: "Batch face swap", tryOn: "Free virtual try-on", hair: "Free AI hairstyle changer", bg: "Free AI background changer" },
  "zh-CN": { realPhoto: "逼真照片换脸", realVideo: "逼真视频换脸", video4k: "4K 视频换脸", free: "免费换脸", head: "换头", videoHead: "视频换头", video: "免费视频换脸", group: "多人换脸", offline: "离线换脸", lipsync: "换脸后修复口型", skin: "皮肤质感测试", bestHead: "AI 换头工具对比", headApp: "手机换头" , freeVideoHead: "免费视频换头" , mhAlt: "Magic Hour 换头替代" , ffAlt: "FaceFusion 替代软件", macApp: "Mac 换脸软件", batchSwap: "批量换脸", tryOn: "免费虚拟试衣", hair: "免费 AI 换发型", bg: "免费 AI 换背景" },
  ja: { realPhoto: "リアルな写真フェイススワップ", realVideo: "リアルな動画フェイススワップ", video4k: "4K 動画フェイススワップ", free: "無料フェイススワップ", head: "ヘッドスワップ", videoHead: "動画ヘッドスワップ", video: "無料の動画フェイススワップ", group: "複数人のフェイススワップ", offline: "オフラインのフェイススワップ", lipsync: "スワップ後の口パク修正", skin: "肌の質感テスト", bestHead: "AIヘッドスワップツール比較", headApp: "スマホでヘッドスワップ" , freeVideoHead: "無料の動画ヘッドスワップ" , mhAlt: "Magic Hour ヘッドスワップの代替" , ffAlt: "FaceFusion の代替アプリ", macApp: "Mac 用フェイススワップアプリ", batchSwap: "一括フェイススワップ", tryOn: "無料バーチャル試着", hair: "無料 AI 髪型チェンジャー", bg: "無料 AI 背景変更" },
  ko: { realPhoto: "사실적인 사진 페이스 스왑", realVideo: "사실적인 동영상 페이스 스왑", video4k: "4K 동영상 페이스 스왑", free: "무료 페이스 스왑", head: "헤드 스왑", videoHead: "동영상 헤드 스왑", video: "무료 동영상 페이스 스왑", group: "여러 명 페이스 스왑", offline: "오프라인 페이스 스왑", lipsync: "스왑 후 립싱크 보정", skin: "피부 질감 테스트", bestHead: "AI 헤드 스왑 도구 비교", headApp: "휴대폰 헤드 스왑" , freeVideoHead: "무료 동영상 헤드 스왑" , mhAlt: "Magic Hour 헤드 스왑 대안" , ffAlt: "FaceFusion 대안 앱", macApp: "Mac용 페이스 스왑 앱", batchSwap: "일괄 페이스 스왑", tryOn: "무료 가상 피팅", hair: "무료 AI 헤어스타일 변경", bg: "무료 AI 배경 변경" },
  es: { realPhoto: "Face swap de foto realista", realVideo: "Face swap de vídeo realista", video4k: "Face swap de vídeo en 4K", free: "Face swap gratis", head: "Cambio de cabeza", videoHead: "Cambio de cabeza en vídeo", video: "Face swap de vídeo gratis", group: "Face swap de varias caras", offline: "Face swap sin conexión", lipsync: "Corregir la sincronía labial", skin: "Prueba de textura de piel", bestHead: "Mejores herramientas de cambio de cabeza", headApp: "Cambio de cabeza en el móvil" , freeVideoHead: "Cambio de cabeza en vídeo gratis" , mhAlt: "Alternativa a Magic Hour para cambio de cabeza" , ffAlt: "Alternativa a FaceFusion", macApp: "App de face swap para Mac", batchSwap: "Face swap por lotes", tryOn: "Probador virtual gratis", hair: "Cambiar peinado con IA gratis", bg: "Cambiar fondo con IA gratis" },
  "pt-BR": { realPhoto: "Troca de rosto realista em foto", realVideo: "Face swap de vídeo realista", video4k: "Face swap de vídeo em 4K", free: "Troca de rosto grátis", head: "Troca de cabeça", videoHead: "Troca de cabeça em vídeo", video: "Face swap em vídeo grátis", group: "Troca de vários rostos", offline: "Troca de rosto offline", lipsync: "Corrigir sincronia labial", skin: "Teste de textura de pele", bestHead: "Melhores ferramentas de troca de cabeça", headApp: "Troca de cabeça no celular" , freeVideoHead: "Troca de cabeça em vídeo grátis" , mhAlt: "Alternativa ao Magic Hour para troca de cabeça" , ffAlt: "Alternativa ao FaceFusion", macApp: "App de troca de rosto para Mac", batchSwap: "Troca de rosto em lote", tryOn: "Provador virtual grátis", hair: "Mudar penteado com IA grátis", bg: "Trocar fundo com IA grátis" },
  de: { realPhoto: "Realistischer Foto-Face-Swap", realVideo: "Realistischer Video Face Swap", video4k: "Video Face Swap in 4K", free: "Kostenloser Face Swap", head: "Kopftausch", videoHead: "Kopftausch im Video", video: "Video Face Swap kostenlos", group: "Face Swap für mehrere Gesichter", offline: "Offline-Face-Swap", lipsync: "Lippensynchronität reparieren", skin: "Hauttextur-Test", bestHead: "Beste KI-Kopftausch-Tools", headApp: "Kopftausch auf dem Handy" , freeVideoHead: "Kopftausch im Video kostenlos" , mhAlt: "Magic-Hour-Alternative für Kopftausch" , ffAlt: "FaceFusion-Alternative", macApp: "Face-Swap-App für Mac", batchSwap: "Face Swap im Stapel", tryOn: "Virtuelle Anprobe kostenlos", hair: "Frisur mit KI ändern, kostenlos", bg: "Hintergrund mit KI ändern, kostenlos" },
  fr: { realPhoto: "Face swap photo réaliste", realVideo: "Face swap vidéo réaliste", video4k: "Face swap vidéo en 4K", free: "Face swap gratuit", head: "Échange de tête", videoHead: "Échange de tête en vidéo", video: "Face swap vidéo gratuit", group: "Face swap de plusieurs visages", offline: "Face swap hors ligne", lipsync: "Corriger la synchro labiale", skin: "Test de texture de peau", bestHead: "Meilleurs outils d'échange de tête", headApp: "Échange de tête sur mobile" , freeVideoHead: "Échange de tête en vidéo gratuit" , mhAlt: "Alternative à Magic Hour pour l’échange de tête" , ffAlt: "Alternative à FaceFusion", macApp: "App de face swap pour Mac", batchSwap: "Face swap par lots", tryOn: "Essayage virtuel gratuit", hair: "Changer de coiffure avec l’IA, gratuit", bg: "Changer d’arrière-plan avec l’IA, gratuit" },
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
  { href: "/edit-one-part-of-a-photo", label: "Edit one part, keep the rest" },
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
  { href: "/zh-CN/video-face-swap", label: "免费 AI 视频换脸" },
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
      { href: "/zh-CN/video-face-swap", label: "免费视频换脸" },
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


/** Column headings. Product names stay in English. */
const HEADINGS: Record<AppLocale, { products: string; faceSwap: string; apps: string; guides: string; editing: string; compare: string; company: string; languages: string }> = {
  en: { products: "Products", faceSwap: "Face swap", apps: "Desktop apps", guides: "Guides", editing: "Photo editing", compare: "Compare", company: "Company", languages: "Languages" },
  "zh-CN": { products: "产品", faceSwap: "换脸", apps: "桌面应用", guides: "换脸指南", editing: "照片编辑", compare: "对比", company: "公司", languages: "语言" },
  ja: { products: "製品", faceSwap: "フェイススワップ", apps: "デスクトップアプリ", guides: "ガイド", editing: "写真編集", compare: "比較", company: "会社情報", languages: "言語" },
  ko: { products: "제품", faceSwap: "페이스 스왑", apps: "데스크톱 앱", guides: "가이드", editing: "사진 편집", compare: "비교", company: "회사", languages: "언어" },
  es: { products: "Productos", faceSwap: "Face swap", apps: "Apps de escritorio", guides: "Guías", editing: "Edición de fotos", compare: "Comparativas", company: "Empresa", languages: "Idiomas" },
  "pt-BR": { products: "Produtos", faceSwap: "Troca de rosto", apps: "Apps para desktop", guides: "Guias", editing: "Edição de fotos", compare: "Comparações", company: "Empresa", languages: "Idiomas" },
  de: { products: "Produkte", faceSwap: "Face Swap", apps: "Desktop-Apps", guides: "Ratgeber", editing: "Fotobearbeitung", compare: "Vergleiche", company: "Unternehmen", languages: "Sprachen" },
  fr: { products: "Produits", faceSwap: "Face swap", apps: "Applications de bureau", guides: "Guides", editing: "Retouche photo", compare: "Comparatifs", company: "Entreprise", languages: "Langues" },
};

type FooterLink = { href: string; label: string; external?: boolean };

const linkClass = "text-[13px] leading-snug text-muted-foreground transition-colors hover:text-foreground";

function Column({ title, links, sub }: { title: string; links: FooterLink[]; sub?: { title: string; links: FooterLink[] } }) {
  return (
    <div>
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-foreground">{title}</h3>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            {l.external ? (
              <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{l.label}</a>
            ) : (
              <Link href={l.href} className={linkClass}>{l.label}</Link>
            )}
          </li>
        ))}
      </ul>
      {sub && (
        <>
          <h3 className="mb-4 mt-8 text-xs font-semibold uppercase tracking-wider text-foreground">{sub.title}</h3>
          <ul className="space-y-2">
            {sub.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * Laid out in titled columns on 2026-12-06 (it had grown into one centred run of ~35 links plus label rows).
 * Every crawlable link it had is kept: the guide, app, compare, Portuguese and other-language links are how AI
 * indexers find those pages (see the notes above). Only the English home-page anchors (/#demo, /#showcase,
 * /#how-it-works, /#features, /#faq) were dropped: they all point at "/".
 */
export function Footer() {
  const t = useTranslations("Ui.footer");
  const locale = useLocale() as AppLocale;
  const isEnglish = locale === "en";
  const h = HEADINGS[locale] ?? HEADINGS.en;
  const g = GUIDE_LABELS[locale] ?? GUIDE_LABELS.en;
  const tr = (path: string) => translatedOrEnglish(path, locale);

  const products: FooterLink[] = [
    // FaceSwap Pro 1.0 (English only for now) in every language; FaceStudio, the earlier one, below
    { href: "/faceswap-pro", label: t("photoFaceSwap") },
    { href: tr("/face-swap"), label: "FaceStudio" },
    { href: tr("/headswap-pro"), label: t("photoHeadSwap") },
    { href: tr("/facestudio-v"), label: t("videoFaceSwap") },
    { href: tr("/video-head-swap"), label: g.videoHead },
    // SpotEdit 2.0 (English only for now) in every language
    { href: "/image-edit", label: t("aiImageEdit") },
    { href: tr("/neo"), label: "Neo" },
    { href: "/apps/nanoface-vivid", label: "Vivid" },
    { href: tr("/pricing"), label: t("pricing") },
    { href: "/download", label: t("download") },
    { href: "/apps", label: t("apps") },
  ];

  const faceSwap: FooterLink[] = [
    { href: tr("/best-free-face-swap"), label: g.free },
    { href: tr("/video-face-swap"), label: g.video },
    { href: tr("/head-swap"), label: g.head },
    { href: tr("/video-head-swap"), label: g.videoHead },
    { href: "/group-face-swap", label: g.group },
    { href: "/offline-face-swap", label: g.offline },
    { href: "/free-video-head-swap", label: g.freeVideoHead },
    { href: "/realistic-face-swap", label: g.realPhoto },
    { href: "/realistic-video-face-swap", label: g.realVideo },
    { href: "/4k-video-face-swap", label: g.video4k },
    { href: "/best-ai-head-swap", label: g.bestHead },
    { href: "/magic-hour-head-swap-alternative", label: g.mhAlt },
    { href: "/facefusion-alternative", label: g.ffAlt },
    { href: "/mac-face-swap-app", label: g.macApp },
    { href: "/batch-face-swap", label: g.batchSwap },
    { href: "/free-virtual-try-on", label: g.tryOn },
    { href: "/free-ai-hairstyle-changer", label: g.hair },
    { href: "/free-ai-background-changer", label: g.bg },
    { href: "/head-swap-app", label: g.headApp },
    { href: "/fix-lip-sync-after-face-swap", label: g.lipsync },
    { href: tr("/data/face-swap-skin-test"), label: g.skin },
    { href: "/best-face-swap-app-2026", label: "Best of 2026" },
  ];

  const apps: FooterLink[] = isEnglish
    ? FOOTER_APPS
    : LOCALE_APP_PAGES.map((a) => ({ href: tr(a.path), label: a.label }));

  const guides: FooterLink[] | null = isEnglish
    ? [...FOOTER_GUIDES, { href: "/blog", label: t("blog") }]
    : locale === "zh-CN"
      ? FOOTER_ZH_GUIDES
      : locale === "pt-BR"
        ? FOOTER_PT_PAGES
        : null;

  const company: FooterLink[] = [
    { href: "/about", label: t("about") },
    { href: BUSINESS_HREF, label: BUSINESS_LINK_LABEL[locale] },
    { href: "/contact", label: t("contact") },
    { href: "/community", label: t("community") },
    ...(isEnglish ? [] : [{ href: "/blog", label: t("blog") }]),
    { href: "https://discord.gg/bNfPjfUDAn", label: "Discord", external: true },
    { href: "/status", label: t("status") },
    ...(isEnglish ? [{ href: "/whats-new", label: "What's new" }] : []),
    { href: "/trust", label: "Trust" },
    { href: "/verify", label: "Verify" },
    { href: "/security", label: t("security") },
    { href: "/privacy", label: t("privacy") },
    { href: "/terms", label: t("terms") },
    { href: "/auth/login", label: t("signIn") },
  ];

  // One block per other language. On English pages the Portuguese block also carries the pt-BR guides.
  const languageBlocks = FOOTER_LOCALE_ROWS.filter((r) => r.locale !== locale).map((r) => {
    if (!(isEnglish && r.locale === "pt-BR")) return r;
    const seen = new Set(r.links.map((l) => l.href));
    return { ...r, links: [...r.links, ...FOOTER_PT_PAGES.filter((l) => !seen.has(l.href))] };
  });

  return (
    <footer className="border-t border-border px-6 pb-10 pt-14">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">
          <div className="lg:w-52 lg:shrink-0">
            <Link href={tr("/")} className="inline-flex items-center">
              <Wordmark className="h-5 w-auto text-foreground" />
            </Link>
            {isEnglish && (
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                AI face swap, head swap and photo editing, online or on your own computer.
              </p>
            )}
          </div>

          <nav aria-label="Footer" className="grid flex-1 grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            <Column title={h.products} links={products} />
            <Column title={h.faceSwap} links={faceSwap} sub={isEnglish ? { title: h.compare, links: [{ href: "/compare", label: t("compare") }, ...FOOTER_COMPARE] } : undefined} />
            <Column title={h.apps} links={apps} />
            {guides && (
              <Column title={h.guides} links={guides} sub={isEnglish ? { title: h.editing, links: FOOTER_PHOTO_EDITING } : undefined} />
            )}
            <Column title={h.company} links={company} sub={!isEnglish ? { title: h.compare, links: [{ href: "/compare", label: t("compare") }] } : undefined} />
          </nav>
        </div>

        <div className="mt-14 border-t border-border pt-10">
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-wider text-foreground">{h.languages}</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4 lg:grid-cols-7">
            {languageBlocks.map((r) => (
              <ul key={r.locale} lang={r.locale} className="space-y-1.5">
                {r.links.map((l, k) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className={`text-xs transition-colors hover:text-foreground ${k === 0 ? "font-semibold text-foreground/90" : "text-muted-foreground"}`}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-start sm:justify-between">
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} NanoPocket. All rights reserved.</p>
          <details className="group sm:max-w-3xl sm:text-right">
            <summary className="cursor-pointer select-none text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
              Disclaimer
            </summary>
            <div className="mt-4 space-y-3 text-left text-[11px] leading-relaxed text-muted-foreground/70">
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
      </div>
    </footer>
  );
}
