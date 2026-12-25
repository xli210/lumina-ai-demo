import type { AppLocale } from "@/lib/i18n/locales";
import { FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_PATH, FACESWAP_PRO_TOOL_URL } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE } from "@/lib/headswap-pro";
import { FACESTUDIO_V_FAST_10S_CREDITS } from "@/lib/facestudio-v";
import { IMAGEEDIT_CREDITS_PER_EDIT } from "@/lib/imageedit";
import { SPOTEDIT1_PATH, SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_LAUNCH, SPOTEDIT2_PATH } from "@/lib/spotedit2";
import { translatedOrEnglish } from "@/lib/i18n/locales";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import { PRESENTER_MIN_CREDITS, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";
import { Clapperboard, Film, Presentation, ScanFace, Smile, UserRound, Wand2, WandSparkles, type LucideIcon } from "lucide-react";

/**
 * The online tools as one set: photo or video, face or head, plus photo retouching (SpotEdit 2.0, and 1.0 beside it in the menus). Photo face swap is
 * FaceSwap Pro 1.0; FaceStudio, the earlier one, is beside it in the menus. The navbar groups
 * them under "AI Photo" and "AI Video", the mobile menu and the home page tool row use the same set and order, so a
 * visitor sees all five the same way everywhere (2026-12-11: the bar had no video head swap at all).
 * Prices come from the tools' own constants. Labels live here, not in messages/*.json, like lib/business-link.ts.
 */

/**
 * retouch is SpotEdit 2.0 (/image-edit); retouchV1 is SpotEdit 1.0, listed in the menus only.
 * photoFace is FaceSwap Pro 1.0 (/faceswap-pro); photoFaceV1 is FaceStudio (/face-swap), listed in the menus only.
 */
/** presenter is AI Presenter (/ai-presenter): listed unless NEXT_PUBLIC_PRESENTER_SITE=0 (lib/presenter.ts). */
export type ToolId = "videoFace" | "videoHead" | "presenter" | "photoHead" | "photoFace" | "photoFaceV1" | "retouch" | "retouchV1";

export const NAV_GROUP_LABEL: Record<AppLocale, { photo: string; video: string }> = {
  en: { photo: "AI Photo", video: "AI Video" },
  "zh-CN": { photo: "AI 照片", video: "AI 视频" },
  ja: { photo: "AI 写真", video: "AI 動画" },
  ko: { photo: "AI 사진", video: "AI 동영상" },
  es: { photo: "Fotos con IA", video: "Vídeo con IA" },
  "pt-BR": { photo: "Fotos com IA", video: "Vídeo com IA" },
  de: { photo: "KI-Foto", video: "KI-Video" },
  fr: { photo: "Photo IA", video: "Vidéo IA" },
};

/** Video head swap had no navbar label; the others use the existing Ui.nav strings. Matches the footer wording. */
export const VIDEO_HEAD_SWAP_LABEL: Record<AppLocale, string> = {
  en: "Video Head Swap",
  "zh-CN": "视频换头",
  ja: "動画ヘッドスワップ",
  ko: "동영상 헤드 스왑",
  es: "Cambio de cabeza en vídeo",
  "pt-BR": "Troca de cabeça em vídeo",
  de: "Kopftausch im Video",
  fr: "Échange de tête en vidéo",
};

/** Product pages (navbar, mobile menu). Video head swap's page is English only. */
export const TOOL_PAGE: Record<ToolId, string> = {
  videoFace: "/facestudio-v",
  videoHead: "/video-head-swap",
  presenter: PRESENTER_PATH,
  photoHead: "/headswap-pro",
  photoFace: FACESWAP_PRO_PATH,
  photoFaceV1: "/face-swap",
  retouch: SPOTEDIT2_PATH,
  retouchV1: SPOTEDIT1_PATH,
};

/**
 * A tool's page in a language. FaceSwap Pro and SpotEdit 2.0 are English only for now, so every language links to
 * /faceswap-pro and /image-edit; SpotEdit 1.0
 * has its pages in every language at /<locale>/image-edit, and in English at /spotedit-1.
 */
export function toolHref(id: ToolId, locale: AppLocale): string {
  if (id === "retouch") return SPOTEDIT2_PATH;
  if (id === "retouchV1") return locale === "en" ? SPOTEDIT1_PATH : translatedOrEnglish("/image-edit", locale);
  return translatedOrEnglish(TOOL_PAGE[id], locale);
}

/** Straight into the tool (home page tool row). Signed-out visitors meet sign-up first and come back here. */
export const TOOL_LAUNCH: Record<ToolId, string> = {
  videoFace: "/facestudio-v/launch?m=fast",
  videoHead: "/facestudio-v/launch?m=head_fast",
  presenter: `${PRESENTER_PATH}#make`,
  photoHead: "/headswap-pro/index.html?model=v2",
  photoFace: FACESWAP_PRO_TOOL_URL,
  photoFaceV1: "/face-studio",
  retouch: SPOTEDIT2_LAUNCH,
  retouchV1: "/image-edit/launch",
};

/** One icon per tool, for the navbar menus and the home page cards. */
export const TOOL_ICON: Record<ToolId, LucideIcon> = {
  videoFace: Film,
  videoHead: Clapperboard,
  presenter: Presentation,
  photoHead: UserRound,
  photoFace: ScanFace,
  photoFaceV1: Smile,
  retouch: WandSparkles,
  retouchV1: Wand2,
};

/** Video first: buyers spend most on video. */
export const TOOL_ORDER: ToolId[] = ["videoFace", "videoHead", ...(PRESENTER_OPEN ? (["presenter"] as ToolId[]) : []), "photoHead", "photoFace", "retouch"];

type Card = { title: string; line: string; price: string };
type Row = { heading: string; cards: Record<ToolId, Card> };

/**
 * In the menus two versions of one tool sit under one small heading (the newer card's title, e.g. "Photo face swap"), each by its own name.
 * MENU_HEADING says before which tool that heading comes.
 */
export const VERSION_MENU_TITLE: Partial<Record<ToolId, string>> = {
  photoFace: "FaceSwap Pro 1.0",
  photoFaceV1: "FaceStudio",
  retouch: "SpotEdit 2.0",
  retouchV1: "SpotEdit 1.0",
};
export const MENU_HEADING: ReadonlySet<ToolId> = new Set<ToolId>(["photoFace", "retouch"]);

/** The menus' groups, in order, and the tools that carry the "New" badge: the navbar, the mobile menu and /site-nav.js use the same. */
export const MENU_GROUPS: { key: "photo" | "video"; items: ToolId[] }[] = [
  { key: "photo", items: ["photoHead", "photoFace", "photoFaceV1", "retouch", "retouchV1"] },
  { key: "video", items: ["videoFace", "videoHead", ...(PRESENTER_OPEN ? (["presenter"] as ToolId[]) : [])] },
];
export const NEW_IN_MENU: ReadonlySet<ToolId> = new Set<ToolId>(["photoHead", "photoFace", "videoFace", "videoHead", "presenter", "retouch"]);

const V = FACESTUDIO_V_FAST_10S_CREDITS;
const H = HEADSWAP_PRO_CREDITS_PER_IMAGE;
const F = FACE_SWAP_CREDITS;
const P = FACESWAP_PRO_CREDITS_PER_FACE;
const E = SPOTEDIT2_CREDITS_FROM;
const E1 = IMAGEEDIT_CREDITS_PER_EDIT;
const D = DAILY_FREE_FACE_SWAPS;
const R = PRESENTER_MIN_CREDITS;

export const TOOL_ROW: Record<AppLocale, Row> = {
  en: {
    heading: "What should the AI change?",
    cards: {
      videoFace: { title: "Video face swap", line: "An AI model swaps one face, frame by frame; the sound stays.", price: `About ${V} credits per 10 s` },
      videoHead: { title: "Video head swap", line: "A diffusion model redraws face, hair and head shape; body and background stay.", price: "Price shown before it starts" },
      presenter: { title: "AI presenter", line: "Type a script; a real, filmed presenter says it, lips matched. 1080p in minutes.", price: `From ${R} credits` },
      photoHead: { title: "Photo head swap", line: "A diffusion model draws a whole new head in the light of your photo.", price: `${H} credits an image` },
      photoFace: { title: "Photo face swap", line: "A new face in the same photo: hair, pose and light stay. One person or everyone in the picture.", price: `${P} credits a face` },
      photoFaceV1: { title: "Photo face swap", line: "An AI model swaps up to 6 faces in one photo.", price: `${F} credits a face · ${D} free a day` },
      retouch: { title: "AI photo edit", line: "Face edit, try-on and reference-based edit. Describe the change; most edits take about 10 seconds.", price: `From ${E} credits` },
      retouchV1: { title: "AI photo edit", line: "Type any change, anywhere. The AI edits only that spot; every other pixel stays as it was.", price: `From ${E1} credits` },
    },
  },
  "zh-CN": {
    heading: "你想让 AI 换什么？",
    cards: {
      videoFace: { title: "视频换脸", line: "AI 模型逐帧替换一张脸，原声保留。", price: `每 10 秒约 ${V} 积分` },
      videoHead: { title: "视频换头", line: "扩散模型重绘脸、发型和头型，身体和背景不变。", price: "开始前显示价格" },
      presenter: { title: "AI 主播", line: "输入文案，实拍真人主播替你说，口型对上。几分钟出 1080p。", price: `${R} 积分起` },
      photoHead: { title: "照片换头", line: "扩散模型画出整个新头，光线贴合原照片。", price: `每张 ${H} 积分` },
      photoFace: { title: "照片换脸", line: "同一张照片换上新的脸，发型、姿势和光线不变。可换一个人，也可换画面里的每个人。", price: `每张脸 ${P} 积分` },
      photoFaceV1: { title: "照片换脸", line: "AI 模型一次换掉照片里最多 6 张脸。", price: `每张脸 ${F} 积分 · 每天免费 ${D} 次` },
      retouch: { title: "AI 修图", line: "人脸编辑、虚拟试穿、参考图编辑。一句话描述修改，大多约 10 秒完成。", price: `${E} 积分起` },
      retouchV1: { title: "AI 修图", line: "一句话改任何地方，AI 只改那一处，其余像素原样不动。", price: `${E1} 积分起` },
    },
  },
  ja: {
    heading: "AI に何を変えてもらいますか？",
    cards: {
      videoFace: { title: "動画の顔入れ替え", line: "AI モデルが 1 フレームずつ顔を入れ替え、音声はそのまま。", price: `10 秒あたり約 ${V} クレジット` },
      videoHead: { title: "動画ヘッドスワップ", line: "拡散モデルが顔・髪・頭の形を描き直し、体と背景はそのまま。", price: "開始前に価格を表示" },
      presenter: { title: "AI プレゼンター", line: "台本を入力すると、撮影した実在のプレゼンターが口の動きを合わせて話します。数分で 1080p。", price: `${R} クレジットから` },
      photoHead: { title: "写真のヘッドスワップ", line: "拡散モデルが写真の光に合わせて頭ごと新しく描きます。", price: `1 枚 ${H} クレジット` },
      photoFace: { title: "写真の顔入れ替え", line: "同じ写真のまま顔だけを新しく。髪、ポーズ、光はそのまま。1 人でも全員でも。", price: `顔 1 つ ${P} クレジット` },
      photoFaceV1: { title: "写真の顔入れ替え", line: "AI モデルが 1 枚の写真で最大 6 人の顔を入れ替え。", price: `顔 1 つ ${F} クレジット · 毎日 ${D} 回無料` },
      retouch: { title: "AI 写真編集", line: "顔の編集、試着、参考画像での編集。変えたいことを書くだけで、多くは約 10 秒。", price: `${E} クレジットから` },
      retouchV1: { title: "AI 写真編集", line: "どこでも言葉で指示。AI が変えるのはそこだけで、ほかのピクセルはそのまま。", price: `${E1} クレジットから` },
    },
  },
  ko: {
    heading: "AI로 무엇을 바꿀까요?",
    cards: {
      videoFace: { title: "동영상 페이스 스왑", line: "AI 모델이 프레임마다 얼굴을 바꾸고, 소리는 그대로.", price: `10초당 약 ${V} 크레딧` },
      videoHead: { title: "동영상 헤드 스왑", line: "확산 모델이 얼굴, 머리카락, 머리 모양을 다시 그리고 몸과 배경은 그대로.", price: "시작 전에 가격 표시" },
      presenter: { title: "AI 프레젠터", line: "대본을 입력하면 촬영한 실제 프레젠터가 입 모양을 맞춰 말합니다. 몇 분 만에 1080p.", price: `${R} 크레딧부터` },
      photoHead: { title: "사진 헤드 스왑", line: "확산 모델이 사진의 조명에 맞춰 머리 전체를 새로 그립니다.", price: `이미지당 ${H} 크레딧` },
      photoFace: { title: "사진 페이스 스왑", line: "같은 사진에 새 얼굴. 머리카락, 포즈, 조명은 그대로. 한 명도, 사진 속 모두도 가능합니다.", price: `얼굴당 ${P} 크레딧` },
      photoFaceV1: { title: "사진 페이스 스왑", line: "AI 모델이 사진 한 장에서 최대 6명의 얼굴을 바꿉니다.", price: `얼굴당 ${F} 크레딧 · 매일 ${D}회 무료` },
      retouch: { title: "AI 사진 편집", line: "얼굴 편집, 가상 피팅, 참고 이미지 편집. 바꿀 내용을 쓰면 대부분 약 10초.", price: `${E} 크레딧부터` },
      retouchV1: { title: "AI 사진 편집", line: "어디든 말로 고치세요. AI가 그 부분만 바꾸고 나머지 픽셀은 그대로입니다.", price: `${E1} 크레딧부터` },
    },
  },
  es: {
    heading: "¿Qué quieres que cambie la IA?",
    cards: {
      videoFace: { title: "Face swap en vídeo", line: "Un modelo de IA cambia una cara, fotograma a fotograma; el sonido se queda.", price: `Unos ${V} créditos por 10 s` },
      videoHead: { title: "Cambio de cabeza en vídeo", line: "Un modelo de difusión redibuja cara, pelo y forma de la cabeza; cuerpo y fondo se quedan.", price: "Precio visible antes de empezar" },
      presenter: { title: "Presentador IA", line: "Escribe un guion; un presentador real, grabado en cámara, lo dice con los labios ajustados. 1080p en minutos.", price: `Desde ${R} créditos` },
      photoHead: { title: "Cambio de cabeza en fotos", line: "Un modelo de difusión dibuja una cabeza nueva con la luz de tu foto.", price: `${H} créditos por imagen` },
      photoFace: { title: "Cambio de cara en fotos", line: "Una cara nueva en la misma foto: pelo, pose y luz se quedan. Una persona o todas las de la imagen.", price: `${P} créditos por cara` },
      photoFaceV1: { title: "Cambio de cara en fotos", line: "Un modelo de IA cambia hasta 6 caras en una foto.", price: `${F} créditos por cara · ${D} gratis al día` },
      retouch: { title: "Edición de fotos con IA", line: "Edición de caras, prueba de ropa y edición con imagen de referencia. Describe el cambio; la mayoría tarda unos 10 s.", price: `Desde ${E} créditos` },
      retouchV1: { title: "Edición de fotos con IA", line: "Escribe cualquier cambio, en cualquier zona. La IA cambia solo esa zona; el resto de píxeles queda igual.", price: `Desde ${E1} créditos` },
    },
  },
  "pt-BR": {
    heading: "O que a IA deve trocar?",
    cards: {
      videoFace: { title: "Face swap em vídeo", line: "Um modelo de IA troca um rosto, quadro a quadro; o som continua.", price: `Cerca de ${V} créditos a cada 10 s` },
      videoHead: { title: "Troca de cabeça em vídeo", line: "Um modelo de difusão redesenha rosto, cabelo e formato da cabeça; corpo e fundo ficam.", price: "Preço mostrado antes de começar" },
      presenter: { title: "Apresentador IA", line: "Digite um roteiro; um apresentador real, filmado em câmera, fala com os lábios sincronizados. 1080p em minutos.", price: `A partir de ${R} créditos` },
      photoHead: { title: "Troca de cabeça em fotos", line: "Um modelo de difusão desenha uma cabeça nova com a luz da sua foto.", price: `${H} créditos por imagem` },
      photoFace: { title: "Troca de rosto em fotos", line: "Um rosto novo na mesma foto: cabelo, pose e luz ficam. Uma pessoa ou todas na imagem.", price: `${P} créditos por rosto` },
      photoFaceV1: { title: "Troca de rosto em fotos", line: "Um modelo de IA troca até 6 rostos em uma foto.", price: `${F} créditos por rosto · ${D} grátis por dia` },
      retouch: { title: "Edição de fotos com IA", line: "Edição de rosto, provador virtual e edição com imagem de referência. Descreva a mudança; a maioria leva cerca de 10 s.", price: `A partir de ${E} créditos` },
      retouchV1: { title: "Edição de fotos com IA", line: "Escreva qualquer mudança, em qualquer ponto. A IA muda só aquele ponto; o resto dos pixels fica igual.", price: `A partir de ${E1} créditos` },
    },
  },
  de: {
    heading: "Was soll die KI ändern?",
    cards: {
      videoFace: { title: "Face Swap im Video", line: "Ein KI-Modell tauscht ein Gesicht Bild für Bild, der Ton bleibt.", price: `Etwa ${V} Credits pro 10 s` },
      videoHead: { title: "Kopftausch im Video", line: "Ein Diffusionsmodell zeichnet Gesicht, Haare und Kopfform neu; Körper und Hintergrund bleiben.", price: "Preis wird vor dem Start angezeigt" },
      presenter: { title: "KI-Moderator", line: "Skript eingeben; ein echter, gefilmter Moderator spricht es lippensynchron. 1080p in Minuten.", price: `Ab ${R} Credits` },
      photoHead: { title: "Kopftausch im Foto", line: "Ein Diffusionsmodell zeichnet einen neuen Kopf im Licht Ihres Fotos.", price: `${H} Credits pro Bild` },
      photoFace: { title: "Face Swap im Foto", line: "Ein neues Gesicht im selben Foto: Haare, Pose und Licht bleiben. Eine Person oder alle im Bild.", price: `${P} Credits pro Gesicht` },
      photoFaceV1: { title: "Face Swap im Foto", line: "Ein KI-Modell tauscht bis zu 6 Gesichter in einem Foto.", price: `${F} Credits pro Gesicht · ${D} gratis pro Tag` },
      retouch: { title: "KI-Fotobearbeitung", line: "Gesichter bearbeiten, Kleidung anprobieren, mit Referenzbild bearbeiten. Änderung beschreiben; meist in etwa 10 s.", price: `Ab ${E} Credits` },
      retouchV1: { title: "KI-Fotobearbeitung", line: "Beliebige Änderung an beliebiger Stelle per Text. Die KI ändert nur diese Stelle, alle anderen Pixel bleiben gleich.", price: `Ab ${E1} Credits` },
    },
  },
  fr: {
    heading: "Que doit changer l'IA ?",
    cards: {
      videoFace: { title: "Face swap vidéo", line: "Un modèle d'IA change un visage, image par image ; le son reste.", price: `Environ ${V} crédits par 10 s` },
      videoHead: { title: "Échange de tête en vidéo", line: "Un modèle de diffusion redessine visage, cheveux et forme de la tête ; corps et décor restent.", price: "Prix affiché avant le départ" },
      presenter: { title: "Présentateur IA", line: "Tapez un script ; un vrai présentateur filmé le dit, lèvres synchronisées. 1080p en quelques minutes.", price: `Dès ${R} crédits` },
      photoHead: { title: "Échange de tête photo", line: "Un modèle de diffusion dessine une nouvelle tête dans la lumière de votre photo.", price: `${H} crédits par image` },
      photoFace: { title: "Face swap photo", line: "Un nouveau visage sur la même photo : cheveux, pose et lumière restent. Une personne ou toutes celles de l'image.", price: `${P} crédits par visage` },
      photoFaceV1: { title: "Face swap photo", line: "Un modèle d'IA change jusqu'à 6 visages sur une photo.", price: `${F} crédits par visage · ${D} gratuit par jour` },
      retouch: { title: "Retouche photo IA", line: "Retouche du visage, essayage virtuel et retouche d'après une image de référence. Décrivez le changement ; la plupart en 10 s environ.", price: `Dès ${E} crédits` },
      retouchV1: { title: "Retouche photo IA", line: "Décrivez n'importe quel changement, n'importe où. L'IA ne change que cette zone ; les autres pixels restent identiques.", price: `Dès ${E1} crédits` },
    },
  },
};
