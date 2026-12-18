"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/lib/i18n/locales";
import { trackEvent } from "@/lib/analytics";

/**
 * The SpotEdit 2.0 Short ("One photo, 82 edits", youtube.com/shorts/qR90ma4a0yE) on the homepages (app/page.tsx and app/[locale]/page.tsx).
 * Click to play: the page only loads the poster; the YouTube player (youtube-nocookie) is loaded when the visitor presses play,
 * so the homepage stays as fast as before and sets no YouTube cookies for people who do not watch.
 * Plays and button clicks go to GA4 as spotedit_video_play / spotedit_video_cta (with the locale).
 * The comparison line says only what we measured: SpotEdit leaves every pixel outside the edit as it was, while general AI editors
 * such as Nano Banana redraw the whole picture (lib/blog-posts: Nano Banana Pro follows instructions well, so no "better at everything").
 */
export const SPOTEDIT_SHORT_ID = "qR90ma4a0yE";
export const SPOTEDIT_SHORT_URL = `https://www.youtube.com/shorts/${SPOTEDIT_SHORT_ID}`;
const POSTER = `https://i.ytimg.com/vi/${SPOTEDIT_SHORT_ID}/oar2.jpg`;

type Copy = { kicker: string; title: string; body: string; compare: string; cta: string; watch: string; play: string; tm: string };

const COPY: Record<AppLocale, Copy> = {
  en: {
    kicker: "SpotEdit 2.0 in 46 seconds",
    title: "One photo, 82 edits",
    body: "Every frame is a real SpotEdit 2.0 edit of the same photo: new hair, outfits from a product photo, new places, new text on her t-shirt.",
    compare: "General AI editors such as Nano Banana redraw the whole picture. SpotEdit changes only what you ask for, at the photo's own resolution, and every other pixel stays exactly as it was.",
    cta: "Try SpotEdit 2.0",
    watch: "Watch on YouTube",
    play: "Play the SpotEdit 2.0 video",
    tm: "Nano Banana is a Google product. NanoPocket is not affiliated with Google.",
  },
  "zh-CN": {
    kicker: "46 秒看懂 SpotEdit 2.0",
    title: "一张照片，82 次修改",
    body: "每一帧都是 SpotEdit 2.0 对同一张照片的真实修改：换发型、换上商品图里的衣服、换地点、改 T 恤上的字。",
    compare: "Nano Banana 这类通用 AI 编辑器会把整张图重画一遍。SpotEdit 只改你要改的地方，保持照片原分辨率，其余每个像素都和原图一模一样。",
    cta: "试用 SpotEdit 2.0",
    watch: "在 YouTube 观看",
    play: "播放 SpotEdit 2.0 视频",
    tm: "Nano Banana 是 Google 的产品，NanoPocket 与 Google 无关联。",
  },
  ja: {
    kicker: "46秒でわかる SpotEdit 2.0",
    title: "1枚の写真、82通りの編集",
    body: "すべてのカットが同じ写真への SpotEdit 2.0 の実際の編集です。髪型、商品写真の服、場所、Tシャツの文字まで。",
    compare: "Nano Banana などの汎用 AI 編集は画像全体を描き直します。SpotEdit は指示した部分だけを元の解像度のまま変え、それ以外のピクセルは元のままです。",
    cta: "SpotEdit 2.0 を試す",
    watch: "YouTube で見る",
    play: "SpotEdit 2.0 の動画を再生",
    tm: "Nano Banana は Google の製品です。NanoPocket は Google と提携していません。",
  },
  ko: {
    kicker: "46초로 보는 SpotEdit 2.0",
    title: "사진 한 장, 82가지 편집",
    body: "모든 장면은 같은 사진을 SpotEdit 2.0으로 실제 편집한 결과입니다. 새 헤어, 상품 사진 속 옷, 새 장소, 티셔츠 문구까지.",
    compare: "Nano Banana 같은 범용 AI 편집기는 이미지 전체를 다시 그립니다. SpotEdit은 요청한 부분만 원본 해상도로 바꾸고, 나머지 픽셀은 그대로 둡니다.",
    cta: "SpotEdit 2.0 사용해 보기",
    watch: "YouTube에서 보기",
    play: "SpotEdit 2.0 영상 재생",
    tm: "Nano Banana는 Google 제품이며, NanoPocket은 Google과 제휴 관계가 없습니다.",
  },
  de: {
    kicker: "SpotEdit 2.0 in 46 Sekunden",
    title: "Ein Foto, 82 Bearbeitungen",
    body: "Jedes Bild ist eine echte SpotEdit-2.0-Bearbeitung desselben Fotos: neue Haare, Outfits aus einem Produktfoto, neue Orte, neuer Text auf dem T-Shirt.",
    compare: "Allgemeine KI-Editoren wie Nano Banana zeichnen das ganze Bild neu. SpotEdit ändert nur, was Sie verlangen, in der Originalauflösung, und jedes andere Pixel bleibt genau wie vorher.",
    cta: "SpotEdit 2.0 testen",
    watch: "Auf YouTube ansehen",
    play: "SpotEdit-2.0-Video abspielen",
    tm: "Nano Banana ist ein Produkt von Google. NanoPocket ist nicht mit Google verbunden.",
  },
  fr: {
    kicker: "SpotEdit 2.0 en 46 secondes",
    title: "Une photo, 82 retouches",
    body: "Chaque image est une vraie retouche SpotEdit 2.0 de la même photo : nouvelle coiffure, tenues tirées d'une photo produit, nouveaux lieux, nouveau texte sur son t-shirt.",
    compare: "Les éditeurs IA généralistes comme Nano Banana redessinent toute l'image. SpotEdit ne change que ce que vous demandez, à la résolution d'origine, et tous les autres pixels restent identiques.",
    cta: "Essayer SpotEdit 2.0",
    watch: "Voir sur YouTube",
    play: "Lire la vidéo SpotEdit 2.0",
    tm: "Nano Banana est un produit Google. NanoPocket n'est pas affilié à Google.",
  },
  es: {
    kicker: "SpotEdit 2.0 en 46 segundos",
    title: "Una foto, 82 ediciones",
    body: "Cada imagen es una edición real de SpotEdit 2.0 sobre la misma foto: pelo nuevo, ropa de una foto de producto, lugares nuevos, texto nuevo en su camiseta.",
    compare: "Los editores de IA generales como Nano Banana vuelven a dibujar toda la imagen. SpotEdit cambia solo lo que pides, a la resolución original, y todos los demás píxeles quedan exactamente igual.",
    cta: "Probar SpotEdit 2.0",
    watch: "Ver en YouTube",
    play: "Reproducir el vídeo de SpotEdit 2.0",
    tm: "Nano Banana es un producto de Google. NanoPocket no está afiliado a Google.",
  },
  "pt-BR": {
    kicker: "SpotEdit 2.0 em 46 segundos",
    title: "Uma foto, 82 edições",
    body: "Cada quadro é uma edição real do SpotEdit 2.0 na mesma foto: cabelo novo, roupas de uma foto de produto, novos lugares, texto novo na camiseta.",
    compare: "Editores de IA gerais como o Nano Banana redesenham a imagem inteira. O SpotEdit muda só o que você pede, na resolução original, e todos os outros pixels ficam exatamente iguais.",
    cta: "Experimentar o SpotEdit 2.0",
    watch: "Ver no YouTube",
    play: "Reproduzir o vídeo do SpotEdit 2.0",
    tm: "Nano Banana é um produto do Google. A NanoPocket não tem afiliação com o Google.",
  },
};

export function SpotEditVideo({
  locale = "en",
  toolHref = "/image-edit",
  wide = false,
}: {
  locale?: AppLocale;
  toolHref?: string;
  /** Home pages: the 6xl container and spacing every home section uses (2026-12-18). */
  wide?: boolean;
}) {
  const maxW = wide ? "max-w-6xl" : "max-w-5xl";
  const c = COPY[locale] ?? COPY.en;
  const [playing, setPlaying] = useState(false);
  return (
    <section id="spotedit-video" className={wide ? "px-6 py-16 sm:py-24" : "px-4 py-10 sm:px-6 sm:py-14"}>
      <div className={`mx-auto flex ${maxW} flex-col items-center gap-8 rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-8 md:flex-row`}>
        <div className="min-w-0 flex-1">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">VIDEO</span>
            {c.kicker}
          </p>
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl" style={{ textWrap: "balance" }}>
            {c.title}
          </h2>
          <p className="mb-3 max-w-prose text-sm leading-relaxed text-foreground/85 sm:text-base">{c.body}</p>
          <p className="mb-6 max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">{c.compare}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild className="rounded-full bg-foreground text-background">
              <Link href={toolHref} onClick={() => trackEvent("spotedit_video_cta", { locale, to: "tool" })}>
                {c.cta} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <a href={SPOTEDIT_SHORT_URL} target="_blank" rel="noopener" onClick={() => trackEvent("spotedit_video_cta", { locale, to: "youtube" })}>
                {c.watch}
              </a>
            </Button>
          </div>
        </div>
        <div className="w-full shrink-0" style={{ maxWidth: "18rem" }}>
          <div className="relative w-full overflow-hidden rounded-2xl bg-black shadow-lg" style={{ aspectRatio: "9 / 16" }}>
            {playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${SPOTEDIT_SHORT_ID}?autoplay=1&playsinline=1&rel=0`}
                title={c.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            ) : (
              <button type="button" onClick={() => {
                  setPlaying(true);
                  trackEvent("spotedit_video_play", { locale });
                }} aria-label={c.play} className="group absolute inset-0 h-full w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={POSTER} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-black/10 transition group-hover:bg-black/0" />
                <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-xl transition group-hover:scale-105">
                  <Play className="ml-1 h-7 w-7 fill-black text-black" aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      <p className={`mx-auto mt-2 ${maxW} px-2 text-xs text-muted-foreground/70`}>{c.tm}</p>
    </section>
  );
}
