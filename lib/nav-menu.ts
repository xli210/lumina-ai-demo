/**
 * The "AI Photo" and "AI Video" menus: the navbar (desktop), the mobile menu and /site-nav.js all draw from this.
 *
 * Owner 12/25: "ai photo 下面应该涵盖所有 photo 相关的应用 video 类似", and every row the same shape. So each group lists
 * everything that works on photos (or videos): first what runs in the browser, then the desktop apps. Every row is
 * the same three parts: the product's name (the title, unique per row), what it does, and one short line on how it differs.
 * Owner 12/25 (second pass): several rows were all titled "Face swap" and could not be told apart at a glance.
 * Owner 12/25 (third pass): the desktop apps moved out of AI Photo / AI Video into a "Desktop Apps" group of their own.
 *
 * "New" is date-driven: a row carries it for NEW_DAYS after its launch day, then it drops by itself, so the badge
 * never ends up on everything.
 */

import type { AppLocale } from "@/lib/i18n/locales";
import { PRESENTER_LAUNCH_DATE, PRESENTER_OPEN } from "@/lib/presenter";
import { NAV_GROUP_LABEL, toolHref, TOOL_ICON, type ToolId } from "@/lib/home-tools";
import { translatedOrEnglish } from "@/lib/i18n/locales";
import { Monitor, type LucideIcon } from "lucide-react";
import { FACESWAP_PRO_MAX_PEOPLE } from "@/lib/faceswap-pro";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";

// Figures and names come from the same constants as the product pages, so the menu (on every page) cannot drift from them.
const FSP_FACES = FACESWAP_PRO_MAX_PEOPLE;
const FS_FACES = FACESTUDIO_MAX_FACES;
const FREE_A_DAY = DAILY_FREE_FACE_SWAPS;
const VIDEO_PRODUCT = FACESTUDIO_V_NAME.replace(/ Online$/, "");

export const NEW_DAYS = 21;

type AppId =
  | "appFaceStudioPro"
  | "appFaceSwap"
  | "appFacialEdit"
  | "appImageTryon"
  | "appImageEdit"
  | "appImageEnh"
  | "appVPro"
  | "appVideoEnhance"
  | "appVideoGen";
export type MenuKey = ToolId | AppId;

type Def = { key: MenuKey; product: string; since?: string; href: (l: AppLocale) => string; icon: LucideIcon };

const tool = (key: ToolId, product: string, since?: string): Def => ({ key, product, since, href: (l) => toolHref(key, l), icon: TOOL_ICON[key] });
const app = (key: AppId, product: string, path: string): Def => ({ key, product, href: (l) => translatedOrEnglish(path, l), icon: Monitor });

const GROUPS: { key: "photo" | "video"; online: Def[]; apps: Def[] }[] = [
  {
    key: "photo",
    online: [
      tool("photoHead", "HeadSwap Pro 2.0"),
      tool("photoFace", "FaceSwap Pro 1.0", "2026-12-22"),
      tool("photoFaceV1", "FaceStudio"),
      tool("retouch", "SpotEdit 2.0", "2026-12-16"),
      tool("retouchV1", "SpotEdit 1.0"),
    ],
    apps: [
      app("appFaceStudioPro", "FaceStudio Pro", "/apps/nano-facestudio-pro"),
      app("appFaceSwap", "FaceSwap", "/apps/nano-faceswap"),
      app("appFacialEdit", "FacialEdit", "/apps/nano-facialedit"),
      app("appImageTryon", "ImageTryon", "/apps/nano-imagetryon"),
      app("appImageEdit", "ImageEdit", "/apps/nano-imageedit"),
      app("appImageEnh", "ImageEnh Pro", "/apps/nano-imageenh-pro"),
    ],
  },
  {
    key: "video",
    online: [
      tool("videoFace", VIDEO_PRODUCT),
      tool("videoHead", "Video Head Swap"),
      ...(PRESENTER_OPEN ? [tool("presenter", "AI Avatar 1.0", PRESENTER_LAUNCH_DATE)] : []),
    ],
    apps: [
      app("appVPro", "FaceStudio V Pro", "/apps/nano-facestudio-v-pro"),
      app("appVideoEnhance", "VideoEnhance", "/apps/nano-videoenhance"),
      app("appVideoGen", "VideoGen", "/apps/nano-videogen"),
    ],
  },
];

type Words = { online: string; apps: string; appsGroup: string; forPhotos: string; forVideo: string; allApps: string; items: Record<MenuKey, [title: string, line: string]> };

const WORDS: Record<AppLocale, Words> = {
  en: {
    online: "Online, in your browser",
    apps: "Desktop apps, on your PC",
    appsGroup: "Desktop Apps",
    forPhotos: "For photos",
    forVideo: "For video",
    allApps: "All desktop apps",
    items: {
      photoHead: ["Head swap", "A whole new head, lit like your photo"],
      photoFace: ["Face swap", `Up to ${FSP_FACES} faces; hair, pose and light stay`],
      photoFaceV1: ["Face swap", `Up to ${FS_FACES} faces · ${FREE_A_DAY} free swap a day`],
      retouch: ["Edit and try-on", "Face edit, try-on, edit from a reference"],
      retouchV1: ["Spot edit", "Change one spot, every other pixel stays"],
      videoFace: ["Face swap", "Frame by frame; the sound stays"],
      videoHead: ["Head swap", "Face, hair and head shape redrawn"],
      presenter: ["AI avatar", "Type a script; a filmed person says it"],
      appFaceStudioPro: ["Face swap", "Batch photo face swap, one-time licence"],
      appFaceSwap: ["Face swap", "Free, photos and video"],
      appFacialEdit: ["Portrait editor", "Free face retouching"],
      appImageTryon: ["Virtual try-on", "Free, try clothes on a photo"],
      appImageEdit: ["Image generator", "Make and edit images"],
      appImageEnh: ["Image upscaler", "Sharpen and enlarge photos"],
      appVPro: ["Face swap", "Video face swap, one-time licence"],
      appVideoEnhance: ["Video upscaler", "Sharpen and enlarge video"],
      appVideoGen: ["Video generator", "Make video from text or a photo"],
    },
  },
  "zh-CN": {
    online: "在线使用（浏览器里）",
    apps: "电脑端应用（在你的电脑上运行）",
    appsGroup: "电脑端应用",
    forPhotos: "照片",
    forVideo: "视频",
    allApps: "全部电脑端应用",
    items: {
      photoHead: ["照片换头", "画出整个新头，光线贴合原照片"],
      photoFace: ["照片换脸", `最多 ${FSP_FACES} 张脸，发型、姿势、光线不变`],
      photoFaceV1: ["照片换脸", `最多 ${FS_FACES} 张脸 · 每天免费 ${FREE_A_DAY} 次`],
      retouch: ["修图和试穿", "人脸编辑、虚拟试穿、参考图编辑"],
      retouchV1: ["局部修改", "只改一处，其余像素原样不动"],
      videoFace: ["视频换脸", "逐帧替换，原声保留"],
      videoHead: ["视频换头", "重绘脸、发型和头型"],
      presenter: ["AI 数字人", "输入文案，实拍真人替你说"],
      appFaceStudioPro: ["照片换脸", "批量换脸，一次买断"],
      appFaceSwap: ["换脸", "免费，照片和视频"],
      appFacialEdit: ["人像编辑", "免费人脸修饰"],
      appImageTryon: ["虚拟试穿", "免费，在照片上试衣服"],
      appImageEdit: ["图片生成", "生成和编辑图片"],
      appImageEnh: ["图片放大", "照片变清晰、变大"],
      appVPro: ["视频换脸", "电脑上做视频换脸，一次买断"],
      appVideoEnhance: ["视频放大", "视频变清晰、变大"],
      appVideoGen: ["视频生成", "用文字或照片生成视频"],
    },
  },
  ja: {
    online: "オンライン（ブラウザで）",
    apps: "デスクトップアプリ（PC で実行）",
    appsGroup: "デスクトップアプリ",
    forPhotos: "写真",
    forVideo: "動画",
    allApps: "すべてのアプリ",
    items: {
      photoHead: ["ヘッドスワップ", "写真の光に合わせて頭ごと描き直し"],
      photoFace: ["顔の入れ替え", `最大 ${FSP_FACES} 人。髪・ポーズ・光はそのまま`],
      photoFaceV1: ["顔の入れ替え", `最大 ${FS_FACES} 人 · 毎日 ${FREE_A_DAY} 回無料`],
      retouch: ["写真編集と試着", "顔の編集、試着、参考画像で編集"],
      retouchV1: ["部分編集", "1 か所だけ変え、ほかはそのまま"],
      videoFace: ["顔の入れ替え", "1 フレームずつ、音声はそのまま"],
      videoHead: ["ヘッドスワップ", "顔・髪・頭の形を描き直し"],
      presenter: ["AI アバター", "台本を入力、実在の人物が話す"],
      appFaceStudioPro: ["顔の入れ替え", "写真を一括で、買い切り"],
      appFaceSwap: ["顔の入れ替え", "無料、写真と動画"],
      appFacialEdit: ["ポートレート編集", "無料の顔レタッチ"],
      appImageTryon: ["バーチャル試着", "無料、写真で服を試す"],
      appImageEdit: ["画像生成", "画像の生成と編集"],
      appImageEnh: ["画像の高画質化", "写真を鮮明に、大きく"],
      appVPro: ["顔の入れ替え", "PC で動画の顔入れ替え、買い切り"],
      appVideoEnhance: ["動画の高画質化", "動画を鮮明に、大きく"],
      appVideoGen: ["動画生成", "テキストや写真から動画を作成"],
    },
  },
  ko: {
    online: "온라인 (브라우저에서)",
    apps: "데스크톱 앱 (내 PC에서 실행)",
    appsGroup: "데스크톱 앱",
    forPhotos: "사진",
    forVideo: "영상",
    allApps: "모든 앱",
    items: {
      photoHead: ["헤드 스왑", "사진의 빛에 맞춰 머리 전체를 새로"],
      photoFace: ["페이스 스왑", `최대 ${FSP_FACES}명, 머리·포즈·빛은 그대로`],
      photoFaceV1: ["페이스 스왑", `최대 ${FS_FACES}명 · 매일 ${FREE_A_DAY}회 무료`],
      retouch: ["사진 편집과 가상 착용", "얼굴 편집, 착용, 참고 이미지 편집"],
      retouchV1: ["부분 편집", "한 곳만 바꾸고 나머지는 그대로"],
      videoFace: ["페이스 스왑", "프레임마다 교체, 소리는 그대로"],
      videoHead: ["헤드 스왑", "얼굴·머리카락·머리 모양을 새로"],
      presenter: ["AI 아바타", "대본 입력, 실제 인물이 말함"],
      appFaceStudioPro: ["페이스 스왑", "사진 일괄 교체, 1회 구매"],
      appFaceSwap: ["페이스 스왑", "무료, 사진과 동영상"],
      appFacialEdit: ["인물 편집", "무료 얼굴 보정"],
      appImageTryon: ["가상 착용", "무료, 사진으로 옷 입어 보기"],
      appImageEdit: ["이미지 생성", "이미지 생성과 편집"],
      appImageEnh: ["이미지 업스케일", "사진을 선명하고 크게"],
      appVPro: ["페이스 스왑", "PC에서 동영상 얼굴 교체, 1회 구매"],
      appVideoEnhance: ["동영상 업스케일", "동영상을 선명하고 크게"],
      appVideoGen: ["동영상 생성", "텍스트나 사진으로 동영상 만들기"],
    },
  },
  es: {
    online: "En línea, en tu navegador",
    apps: "Apps de escritorio, en tu PC",
    appsGroup: "Apps de escritorio",
    forPhotos: "Para fotos",
    forVideo: "Para vídeo",
    allApps: "Todas las apps",
    items: {
      photoHead: ["Cambio de cabeza", "Una cabeza nueva con la luz de tu foto"],
      photoFace: ["Cambio de cara", `Hasta ${FSP_FACES} caras; pelo, pose y luz se quedan`],
      photoFaceV1: ["Cambio de cara", `Hasta ${FS_FACES} caras · ${FREE_A_DAY} gratis al día`],
      retouch: ["Edición y prueba de ropa", "Editar caras, probar ropa, editar con referencia"],
      retouchV1: ["Edición puntual", "Cambia un punto, el resto queda igual"],
      videoFace: ["Cambio de cara", "Fotograma a fotograma; el sonido se queda"],
      videoHead: ["Cambio de cabeza", "Cara, pelo y forma de la cabeza, nuevos"],
      presenter: ["Avatar IA", "Escribe un guion; una persona real lo dice"],
      appFaceStudioPro: ["Cambio de cara", "Fotos por lotes, licencia única"],
      appFaceSwap: ["Cambio de cara", "Gratis, fotos y vídeo"],
      appFacialEdit: ["Editor de retratos", "Retoque facial gratis"],
      appImageTryon: ["Prueba virtual", "Gratis, prueba ropa en una foto"],
      appImageEdit: ["Generador de imágenes", "Crea y edita imágenes"],
      appImageEnh: ["Ampliar imágenes", "Fotos más nítidas y grandes"],
      appVPro: ["Cambio de cara", "Vídeo en tu PC, licencia única"],
      appVideoEnhance: ["Ampliar vídeo", "Vídeo más nítido y grande"],
      appVideoGen: ["Generador de vídeo", "Vídeo a partir de texto o una foto"],
    },
  },
  "pt-BR": {
    online: "Online, no navegador",
    apps: "Apps para computador, no seu PC",
    appsGroup: "Apps para PC",
    forPhotos: "Para fotos",
    forVideo: "Para vídeo",
    allApps: "Todos os apps",
    items: {
      photoHead: ["Troca de cabeça", "Uma cabeça nova com a luz da sua foto"],
      photoFace: ["Troca de rosto", `Até ${FSP_FACES} rostos; cabelo, pose e luz ficam`],
      photoFaceV1: ["Troca de rosto", `Até ${FS_FACES} rostos · ${FREE_A_DAY} grátis por dia`],
      retouch: ["Edição e provador", "Editar rosto, provar roupa, editar por referência"],
      retouchV1: ["Edição pontual", "Muda um ponto, o resto fica igual"],
      videoFace: ["Troca de rosto", "Quadro a quadro; o som fica"],
      videoHead: ["Troca de cabeça", "Rosto, cabelo e formato da cabeça, novos"],
      presenter: ["Avatar IA", "Digite um roteiro; uma pessoa real fala"],
      appFaceStudioPro: ["Troca de rosto", "Fotos em lote, licença única"],
      appFaceSwap: ["Troca de rosto", "Grátis, fotos e vídeo"],
      appFacialEdit: ["Editor de retratos", "Retoque facial grátis"],
      appImageTryon: ["Provador virtual", "Grátis, prove roupas numa foto"],
      appImageEdit: ["Gerador de imagens", "Crie e edite imagens"],
      appImageEnh: ["Ampliar imagens", "Fotos mais nítidas e maiores"],
      appVPro: ["Troca de rosto", "Vídeo no seu PC, licença única"],
      appVideoEnhance: ["Ampliar vídeo", "Vídeo mais nítido e maior"],
      appVideoGen: ["Gerador de vídeo", "Vídeo a partir de texto ou foto"],
    },
  },
  de: {
    online: "Online, im Browser",
    apps: "Desktop-Apps, auf deinem PC",
    appsGroup: "Desktop-Apps",
    forPhotos: "Für Fotos",
    forVideo: "Für Videos",
    allApps: "Alle Apps",
    items: {
      photoHead: ["Kopftausch", "Ein neuer Kopf im Licht deines Fotos"],
      photoFace: ["Gesichtstausch", `Bis zu ${FSP_FACES} Gesichter; Haare, Pose, Licht bleiben`],
      photoFaceV1: ["Gesichtstausch", `Bis zu ${FS_FACES} Gesichter · ${FREE_A_DAY} gratis pro Tag`],
      retouch: ["Bearbeiten und Anprobe", "Gesicht bearbeiten, anprobieren, nach Vorlage"],
      retouchV1: ["Punktuell bearbeiten", "Eine Stelle ändern, der Rest bleibt"],
      videoFace: ["Gesichtstausch", "Bild für Bild; der Ton bleibt"],
      videoHead: ["Kopftausch", "Gesicht, Haare und Kopfform neu"],
      presenter: ["KI-Avatar", "Skript eingeben; ein echter Mensch spricht"],
      appFaceStudioPro: ["Gesichtstausch", "Fotos im Stapel, einmalige Lizenz"],
      appFaceSwap: ["Gesichtstausch", "Kostenlos, Fotos und Video"],
      appFacialEdit: ["Porträt-Editor", "Kostenlose Gesichtsretusche"],
      appImageTryon: ["Virtuelle Anprobe", "Kostenlos, Kleidung am Foto testen"],
      appImageEdit: ["Bildgenerator", "Bilder erstellen und bearbeiten"],
      appImageEnh: ["Bild-Upscaler", "Fotos schärfer und größer"],
      appVPro: ["Gesichtstausch", "Video auf deinem PC, einmalige Lizenz"],
      appVideoEnhance: ["Video-Upscaler", "Video schärfer und größer"],
      appVideoGen: ["Videogenerator", "Video aus Text oder Foto"],
    },
  },
  fr: {
    online: "En ligne, dans le navigateur",
    apps: "Applis de bureau, sur votre PC",
    appsGroup: "Applis de bureau",
    forPhotos: "Pour les photos",
    forVideo: "Pour la vidéo",
    allApps: "Toutes les applis",
    items: {
      photoHead: ["Échange de tête", "Une nouvelle tête, à la lumière de la photo"],
      photoFace: ["Échange de visage", `Jusqu'à ${FSP_FACES} visages ; cheveux, pose, lumière restent`],
      photoFaceV1: ["Échange de visage", `Jusqu'à ${FS_FACES} visages · ${FREE_A_DAY} gratuit par jour`],
      retouch: ["Retouche et essayage", "Retouche du visage, essayage, retouche d'après modèle"],
      retouchV1: ["Retouche ciblée", "Un seul endroit change, le reste reste"],
      videoFace: ["Échange de visage", "Image par image ; le son reste"],
      videoHead: ["Échange de tête", "Visage, cheveux et forme de la tête redessinés"],
      presenter: ["Avatar IA", "Tapez un texte ; une vraie personne le dit"],
      appFaceStudioPro: ["Échange de visage", "Photos par lots, licence unique"],
      appFaceSwap: ["Échange de visage", "Gratuit, photos et vidéo"],
      appFacialEdit: ["Éditeur de portraits", "Retouche du visage gratuite"],
      appImageTryon: ["Essayage virtuel", "Gratuit, essayez des vêtements sur une photo"],
      appImageEdit: ["Générateur d'images", "Créer et retoucher des images"],
      appImageEnh: ["Agrandir les images", "Photos plus nettes et plus grandes"],
      appVPro: ["Échange de visage", "Vidéo sur votre PC, licence unique"],
      appVideoEnhance: ["Agrandir la vidéo", "Vidéo plus nette et plus grande"],
      appVideoGen: ["Générateur de vidéo", "Vidéo à partir d'un texte ou d'une photo"],
    },
  },
};

/** title = the product's own name (unique per row, so two face swaps tell apart at a glance); task = what it does; line = how it differs. */
export type MenuRow = { key: MenuKey; href: string; title: string; task: string; line: string; isNew: boolean; icon: LucideIcon };
export type MenuSection = { label: string; rows: MenuRow[] };
/** AI Photo and AI Video hold the online tools only; the desktop apps are a group of their own (owner 12/25: "local app
 * 可以单独放到另外的地方不用一起呈现"). A section with an empty label draws no heading. */
export type MenuGroup = { key: "photo" | "video" | "apps"; label: string; sections: MenuSection[]; more?: { label: string; href: string } };

function isNew(since: string | undefined, now: number): boolean {
  if (!since) return false;
  const start = Date.parse(`${since}T08:00:00Z`); // midnight PT, winter
  return now >= start && now < start + NEW_DAYS * 86_400_000;
}

/** Both menus, in order, in one language. */
export function navMenu(locale: AppLocale, now: number = Date.now()): MenuGroup[] {
  const w = WORDS[locale];
  const row = (d: Def): MenuRow => ({
    key: d.key,
    href: d.href(locale),
    title: d.product,
    // "Video Head Swap · Head swap" says it twice: drop the task when the name already says it.
    task: d.product.toLowerCase().includes(w.items[d.key][0].toLowerCase()) ? "" : w.items[d.key][0],
    line: w.items[d.key][1],
    isNew: isNew(d.since, now),
    icon: d.icon,
  });
  const [photo, video] = GROUPS;
  return [
    { key: "photo", label: NAV_GROUP_LABEL[locale].photo, sections: [{ label: "", rows: photo.online.map(row) }] },
    { key: "video", label: NAV_GROUP_LABEL[locale].video, sections: [{ label: "", rows: video.online.map(row) }] },
    {
      key: "apps",
      label: w.appsGroup,
      sections: [
        { label: w.forPhotos, rows: photo.apps.map(row) },
        { label: w.forVideo, rows: video.apps.map(row) },
      ],
      more: { label: w.allApps, href: locale === "en" ? "/apps" : `${translatedOrEnglish("/", locale)}#apps-catalog` },
    },
  ];
}
