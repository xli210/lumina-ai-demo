import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FACESWAP_PRO_CREDITS_PER_FACE,
  FACESWAP_PRO_LATEST_NAME,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_REFS,
  FACESWAP_PRO_MAX_SIDE,
  FACESWAP_PRO_TOOL_URL,
} from "@/lib/faceswap-pro";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACESWAP_PRO_CARD } from "@/lib/faceswap-pro-card-copy";
import { fillCopy } from "@/lib/i18n/page-copy";
import type { AppLocale } from "@/lib/i18n/locales";

/**
 * "New: Nano FaceSwap Pro 1.0" on /<locale>/face-swap: the same section as the English /face-swap (app/face-swap/page.tsx,
 * 2026-12-22), translated 2026-12-28. Below the hero, so the page's title, H1 and first paragraph stay as they are. The
 * FaceSwap Pro pages are English only, so the links say so. Figures come from lib/faceswap-pro.
 * {name} product, {people} max people, {refs} max photos of the face, {side} longest side in px, {c} credits a face,
 * {grant} sign-up credits, {free} face swaps the sign-up credits buy.
 */
type Copy = {
  title: string;
  lead: string;
  stats: [string, string, string, string];
  perFace: string;
  before: { alt: string; cap: string };
  after: { alt: string; cap: string };
  cta: string;
  whyLink: string;
  groupLink: string;
  note: string;
};

const COPY: Record<Exclude<AppLocale, "en">, Copy> = {
  "zh-CN": {
    title: "新上线：{name}",
    lead: "{name} 是 NanoPocket 最新的照片换脸，2026 年 12 月 22 日发布。它把新脸放进照片里，而不是盖在照片上，所以头发、姿势和光线都保持你拍摄时的样子。一张照片里可以换一个人，也可以最多换 {people} 个人；新脸可以从 1 到 {refs} 张照片里学习；结果按照片原本的尺寸输出，长边最大 {side} 像素。",
    stats: ["一张照片最多换的人数", "新脸的参考照片", "长边像素", "每张脸用时"],
    perFace: "10–15 秒",
    before: { alt: "四位穿米色衣服的人，原始照片", cap: "换脸前：原始照片。" },
    after: { alt: "同一张照片，由 FaceSwap Pro 换上了新脸", cap: "换脸后：{name} 换上的新脸，其他部分不变。" },
    cta: "用 FaceSwap Pro 换脸",
    whyLink: "为什么看起来不像贴上去的（英文）",
    groupLink: "合照换脸（英文）",
    note: "每个结果里每张脸 {c} 积分；没能换成的脸不收费。新账号注册送 {grant} 积分，够换 {free} 张脸；免费结果带有浅色的 NanoPocket.ai 水印。每天一次的免费换脸仍然在下面的 Nano FaceStudio Online 里。",
  },
  ja: {
    title: "新登場：{name}",
    lead: "{name} は、2026年12月22日に公開した NanoPocket の最新の写真の顔入れ替えです。新しい顔を写真の上に重ねるのではなく写真の中に入れるので、髪、ポーズ、光は撮影したままです。1 枚の写真で 1 人、または最大 {people} 人まで入れ替えられ、新しい顔は 1〜{refs} 枚の写真から学習し、結果は写真そのままのサイズ（長辺は最大 {side} px）で返します。",
    stats: ["1 枚の写真で入れ替えられる人数", "新しい顔の写真", "長辺のピクセル数", "顔 1 つあたり"],
    perFace: "10〜15 秒",
    before: { alt: "ベージュの服を着た 4 人、元の写真", cap: "入れ替え前：撮影したままの写真。" },
    after: { alt: "同じ写真を FaceSwap Pro で新しい顔にしたもの", cap: "入れ替え後：{name} による新しい顔。ほかは変わりません。" },
    cta: "FaceSwap Pro で顔を入れ替える",
    whyLink: "貼り付けたように見えない理由（英語）",
    groupLink: "集合写真の顔入れ替え（英語）",
    note: "結果 1 枚につき顔 1 つあたり {c} クレジットです。入れ替えできなかった顔は無料です。新しいアカウントには {grant} クレジットが付き、顔 {free} 回分になります。無料の結果には薄い NanoPocket.ai の透かしが入ります。毎日 1 回の無料の顔入れ替えは、下の Nano FaceStudio Online で引き続き使えます。",
  },
  ko: {
    title: "신규: {name}",
    lead: "{name}는 2026년 12월 22일에 공개한 NanoPocket의 최신 사진 얼굴 바꾸기입니다. 새 얼굴을 사진 위에 덮지 않고 사진 안에 넣기 때문에 머리카락, 자세, 조명이 찍은 그대로 남습니다. 사진 한 장에서 한 사람 또는 최대 {people}명까지 바꿀 수 있고, 새 얼굴은 사진 1~{refs}장으로 학습하며, 결과는 사진 원래 크기(긴 변 최대 {side}px)로 나옵니다.",
    stats: ["사진 한 장에서 바꿀 수 있는 인원", "새 얼굴 사진", "긴 변 픽셀", "얼굴 하나당"],
    perFace: "10~15초",
    before: { alt: "베이지색 옷을 입은 네 사람, 원본 사진", cap: "바꾸기 전: 찍은 그대로의 사진." },
    after: { alt: "같은 사진에 FaceSwap Pro로 새 얼굴을 넣은 결과", cap: "바꾼 후: {name}가 만든 새 얼굴, 나머지는 그대로." },
    cta: "FaceSwap Pro로 얼굴 바꾸기",
    whyLink: "붙여 넣은 것처럼 보이지 않는 이유(영어)",
    groupLink: "단체 사진 얼굴 바꾸기(영어)",
    note: "결과마다 얼굴 하나에 {c} 크레딧이며, 바꾸지 못한 얼굴은 무료입니다. 새 계정은 {grant} 크레딧을 받아 얼굴 {free}번을 바꿀 수 있고, 무료 결과에는 옅은 NanoPocket.ai 워터마크가 들어갑니다. 매일 한 번의 무료 얼굴 바꾸기는 아래 Nano FaceStudio Online에서 계속 쓸 수 있습니다.",
  },
  es: {
    title: "Nuevo: {name}",
    lead: "{name} es el cambio de cara en fotos más nuevo de NanoPocket, lanzado el 22 de diciembre de 2026. Pone la cara nueva dentro de la foto en lugar de encima, así que el pelo, la pose y la luz quedan como los fotografiaste. Cambia a una persona o hasta {people} personas en una foto, aprende la cara nueva de 1 a {refs} fotos y devuelve el resultado al tamaño de la propia foto, hasta {side} px en el lado largo.",
    stats: ["personas en una foto", "fotos de la cara nueva", "px en el lado largo", "por cada cara"],
    perFace: "10–15 s",
    before: { alt: "Cuatro personas con ropa beige, la foto original", cap: "Antes: la foto tal como se hizo." },
    after: { alt: "La misma foto con caras nuevas hechas por FaceSwap Pro", cap: "Después: caras nuevas de {name}, el resto sin cambios." },
    cta: "Cambia una cara con FaceSwap Pro",
    whyLink: "Por qué no parece pegada (en inglés)",
    groupLink: "Cambio de cara en una foto de grupo (en inglés)",
    note: "{c} créditos por cara en cada resultado; una cara que no se puede cambiar no cuesta nada. Las cuentas nuevas reciben {grant} créditos gratis, suficientes para {free} cambios de cara, y los resultados gratis llevan una marca de agua ligera de NanoPocket.ai. El cambio de cara gratis de cada día sigue en Nano FaceStudio Online, más abajo.",
  },
  "pt-BR": {
    title: "Novo: {name}",
    lead: "{name} é a troca de rosto em fotos mais recente da NanoPocket, lançada em 22 de dezembro de 2026. Ela coloca o rosto novo dentro da foto em vez de por cima, então o cabelo, a pose e a luz ficam como você fotografou. Troca uma pessoa ou até {people} pessoas numa foto, aprende o rosto novo a partir de 1 a {refs} fotos dele e devolve o resultado no tamanho da própria foto, até {side} px no lado maior.",
    stats: ["pessoas numa foto", "fotos do rosto novo", "px no lado maior", "por rosto"],
    perFace: "10–15 s",
    before: { alt: "Quatro pessoas com roupas bege, a foto original", cap: "Antes: a foto como foi tirada." },
    after: { alt: "A mesma foto com rostos novos feitos pelo FaceSwap Pro", cap: "Depois: rostos novos do {name}, o resto sem mudanças." },
    cta: "Troque um rosto com o FaceSwap Pro",
    whyLink: "Por que não parece colado (em inglês)",
    groupLink: "Troca de rosto em foto de grupo (em inglês)",
    note: "{c} créditos por rosto em cada resultado; um rosto que não pôde ser trocado não custa nada. Contas novas ganham {grant} créditos grátis, o bastante para {free} trocas de rosto, e os resultados grátis têm uma marca d'água leve da NanoPocket.ai. A troca de rosto grátis de todo dia continua no Nano FaceStudio Online, mais abaixo.",
  },
  de: {
    title: "Neu: {name}",
    lead: "{name} ist der neueste Foto-Face-Swap von NanoPocket, veröffentlicht am 22. Dezember 2026. Er setzt das neue Gesicht in das Foto hinein statt darüber, sodass Haare, Pose und Licht so bleiben, wie du sie fotografiert hast. Er tauscht eine Person oder bis zu {people} Personen in einem Foto, lernt das neue Gesicht aus 1 bis {refs} Fotos davon und gibt das Ergebnis in der Größe des Fotos zurück, bis {side} px an der langen Seite.",
    stats: ["Personen in einem Foto", "Fotos des neuen Gesichts", "px an der langen Seite", "pro Gesicht"],
    perFace: "10–15 s",
    before: { alt: "Vier Personen in beiger Kleidung, das Originalfoto", cap: "Vorher: das Foto, wie es aufgenommen wurde." },
    after: { alt: "Dasselbe Foto mit neuen Gesichtern von FaceSwap Pro", cap: "Nachher: neue Gesichter von {name}, der Rest unverändert." },
    cta: "Gesicht mit FaceSwap Pro tauschen",
    whyLink: "Warum es nicht aufgeklebt wirkt (auf Englisch)",
    groupLink: "Face-Swap im Gruppenfoto (auf Englisch)",
    note: "{c} Credits pro Gesicht in jedem Ergebnis; ein Gesicht, das nicht getauscht werden kann, kostet nichts. Neue Konten bekommen {grant} kostenlose Credits, genug für {free} Gesichtstausche, und kostenlose Ergebnisse tragen ein dezentes NanoPocket.ai-Wasserzeichen. Der tägliche kostenlose Face-Swap bleibt in Nano FaceStudio Online, weiter unten.",
  },
  fr: {
    title: "Nouveau : {name}",
    lead: "{name} est le nouvel échange de visage photo de NanoPocket, sorti le 22 décembre 2026. Il place le nouveau visage dans la photo plutôt que par-dessus : les cheveux, la pose et la lumière restent tels que vous les avez photographiés. Il change une personne ou jusqu'à {people} personnes sur une même photo, apprend le nouveau visage à partir de 1 à {refs} photos, et rend le résultat à la taille de la photo, jusqu'à {side} px sur le grand côté.",
    stats: ["personnes sur une photo", "photos du nouveau visage", "px sur le grand côté", "par visage"],
    perFace: "10–15 s",
    before: { alt: "Quatre personnes en vêtements beiges, la photo d'origine", cap: "Avant : la photo telle qu'elle a été prise." },
    after: { alt: "La même photo avec de nouveaux visages créés par FaceSwap Pro", cap: "Après : nouveaux visages par {name}, le reste inchangé." },
    cta: "Changer un visage avec FaceSwap Pro",
    whyLink: "Pourquoi le visage n'a pas l'air collé (en anglais)",
    groupLink: "Échange de visage sur une photo de groupe (en anglais)",
    note: "{c} crédits par visage dans chaque résultat ; un visage qui ne peut pas être changé ne coûte rien. Les nouveaux comptes reçoivent {grant} crédits gratuits, de quoi faire {free} échanges de visage, et les résultats gratuits portent un léger filigrane NanoPocket.ai. L'échange de visage gratuit quotidien reste dans Nano FaceStudio Online, plus bas.",
  },
};

export function FaceSwapProSection({ locale }: { locale: Exclude<AppLocale, "en"> }) {
  const c = COPY[locale];
  const side = FACESWAP_PRO_MAX_SIDE.toLocaleString(locale);
  const values = {
    name: FACESWAP_PRO_LATEST_NAME,
    people: FACESWAP_PRO_MAX_PEOPLE,
    refs: FACESWAP_PRO_MAX_REFS,
    side,
    c: FACESWAP_PRO_CREDITS_PER_FACE,
    grant: SIGNUP_GRANT_CREDITS,
    free: Math.floor(SIGNUP_GRANT_CREDITS / FACESWAP_PRO_CREDITS_PER_FACE),
  };
  const f = (t: string) => fillCopy(t, values);
  const stats = [String(FACESWAP_PRO_MAX_PEOPLE), `1–${FACESWAP_PRO_MAX_REFS}`, side, c.perFace];
  return (
    <section id="faceswap-pro" className="px-6 pb-14">
      <div className="mx-auto max-w-5xl border-t border-border/60 pt-12">
        <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{f(c.title)}</h2>
        <p className="mb-8 max-w-3xl text-base leading-relaxed text-muted-foreground">{f(c.lead)}</p>
        <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          {stats.map((n, i) => (
            <div key={c.stats[i]} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-muted-foreground">{c.stats[i]}</dt>
              <dd className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{n}</dd>
            </div>
          ))}
        </dl>
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { src: "beige4_in", ...c.before },
            { src: "beige4_out", ...c.after },
          ].map((im) => (
            <figure key={im.src}>
              <img
                src={`/faceswap-pro/media/${im.src}.webp`}
                alt={im.alt}
                width={1600}
                height={1067}
                loading="lazy"
                className="h-auto w-full rounded-xl border border-border/60"
              />
              <figcaption className="mt-2 text-xs text-muted-foreground">{f(im.cap)}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild size="lg" className="rounded-full bg-foreground text-background">
            <a href={`${FACESWAP_PRO_TOOL_URL}?from=face_swap_page`}>
              {c.cta} <ArrowRight className="ml-2 h-4 w-4" />
            </a>
          </Button>
          <Link href="/faceswap-pro#faq" className="text-sm font-medium text-primary hover:underline">
            {c.whyLink}
          </Link>
          <Link href="/group-face-swap" className="text-sm font-medium text-primary hover:underline">
            {c.groupLink}
          </Link>
        </div>
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {f(c.note)} {FACESWAP_PRO_CARD[locale].englishOnly}
        </p>
      </div>
    </section>
  );
}
