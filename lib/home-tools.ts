import type { AppLocale } from "@/lib/i18n/locales";
import { FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE } from "@/lib/headswap-pro";
import { FACESTUDIO_V_FAST_10S_CREDITS } from "@/lib/facestudio-v";
import { IMAGEEDIT_CREDITS_PER_EDIT } from "@/lib/imageedit";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";

/**
 * The online tools as one set: photo or video, face or head, plus photo retouching (SpotEdit). The navbar groups
 * them under "Photo" and "Video", the mobile menu and the home page tool row use the same set and order, so a
 * visitor sees all five the same way everywhere (2026-12-11: the bar had no video head swap at all).
 * Prices come from the tools' own constants. Labels live here, not in messages/*.json, like lib/business-link.ts.
 */

export type ToolId = "videoFace" | "videoHead" | "photoHead" | "photoFace" | "retouch";

export const NAV_GROUP_LABEL: Record<AppLocale, { photo: string; video: string }> = {
  en: { photo: "Photo", video: "Video" },
  "zh-CN": { photo: "照片", video: "视频" },
  ja: { photo: "写真", video: "動画" },
  ko: { photo: "사진", video: "동영상" },
  es: { photo: "Fotos", video: "Vídeo" },
  "pt-BR": { photo: "Fotos", video: "Vídeo" },
  de: { photo: "Fotos", video: "Video" },
  fr: { photo: "Photo", video: "Vidéo" },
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
  photoHead: "/headswap-pro",
  photoFace: "/face-swap",
  retouch: "/image-edit",
};

/** Straight into the tool (home page tool row). Signed-out visitors meet sign-up first and come back here. */
export const TOOL_LAUNCH: Record<ToolId, string> = {
  videoFace: "/facestudio-v/launch?m=fast",
  videoHead: "/facestudio-v/launch?m=head_fast",
  photoHead: "/headswap-pro/index.html?model=v2",
  photoFace: "/face-studio",
  retouch: "/image-edit/launch",
};

/** Video first: buyers spend most on video. */
export const TOOL_ORDER: ToolId[] = ["videoFace", "videoHead", "photoHead", "photoFace", "retouch"];

type Card = { title: string; line: string; price: string };
type Row = { heading: string; cards: Record<ToolId, Card> };

const V = FACESTUDIO_V_FAST_10S_CREDITS;
const H = HEADSWAP_PRO_CREDITS_PER_IMAGE;
const F = FACE_SWAP_CREDITS;
const E = IMAGEEDIT_CREDITS_PER_EDIT;
const D = DAILY_FREE_FACE_SWAPS;

export const TOOL_ROW: Record<AppLocale, Row> = {
  en: {
    heading: "What do you want to change?",
    cards: {
      videoFace: { title: "Video face swap", line: "One face in a clip changes; the sound stays.", price: `About ${V} credits per 10 s` },
      videoHead: { title: "Video head swap", line: "Face, hair and head shape change; body and background stay.", price: "Price shown before it starts" },
      photoHead: { title: "Photo head swap", line: "A whole new head, in the light of your photo.", price: `${H} credits an image` },
      photoFace: { title: "Photo face swap", line: "Up to 6 faces in one photo.", price: `${F} credits a face · ${D} free a day` },
      retouch: { title: "AI photo edit", line: "Type any change, anywhere in the photo. Only that spot changes; every other pixel stays as it was.", price: `From ${E} credits` },
    },
  },
  "zh-CN": {
    heading: "你想换什么？",
    cards: {
      videoFace: { title: "视频换脸", line: "替换视频里一个人的脸，原声保留。", price: `每 10 秒约 ${V} 积分` },
      videoHead: { title: "视频换头", line: "脸、发型和头型都换，身体和背景不变。", price: "开始前显示价格" },
      photoHead: { title: "照片换头", line: "整个头换成新的，光线贴合原照片。", price: `每张 ${H} 积分` },
      photoFace: { title: "照片换脸", line: "一张照片里最多换 6 张脸。", price: `每张脸 ${F} 积分 · 每天免费 ${D} 次` },
      retouch: { title: "AI 修图", line: "一句话改照片里任何地方，只改那一处，其余像素原样不动。", price: `${E} 积分起` },
    },
  },
  ja: {
    heading: "何を変えますか？",
    cards: {
      videoFace: { title: "動画の顔入れ替え", line: "動画の中の一人の顔を入れ替え、音声はそのまま。", price: `10 秒あたり約 ${V} クレジット` },
      videoHead: { title: "動画ヘッドスワップ", line: "顔・髪・頭の形が変わり、体と背景はそのまま。", price: "開始前に価格を表示" },
      photoHead: { title: "写真のヘッドスワップ", line: "頭ごと新しく、写真の光に合わせて。", price: `1 枚 ${H} クレジット` },
      photoFace: { title: "写真の顔入れ替え", line: "1 枚の写真で最大 6 人の顔。", price: `顔 1 つ ${F} クレジット · 毎日 ${D} 回無料` },
      retouch: { title: "AI 写真編集", line: "写真のどこでも、言葉で指示して修正。変わるのはそこだけで、ほかのピクセルはそのまま。", price: `${E} クレジットから` },
    },
  },
  ko: {
    heading: "무엇을 바꾸고 싶으세요?",
    cards: {
      videoFace: { title: "동영상 페이스 스왑", line: "영상 속 한 사람의 얼굴을 바꾸고, 소리는 그대로.", price: `10초당 약 ${V} 크레딧` },
      videoHead: { title: "동영상 헤드 스왑", line: "얼굴, 머리카락, 머리 모양이 바뀌고 몸과 배경은 그대로.", price: "시작 전에 가격 표시" },
      photoHead: { title: "사진 헤드 스왑", line: "머리 전체를 새로, 사진의 조명에 맞춰.", price: `이미지당 ${H} 크레딧` },
      photoFace: { title: "사진 페이스 스왑", line: "사진 한 장에서 최대 6명의 얼굴.", price: `얼굴당 ${F} 크레딧 · 매일 ${D}회 무료` },
      retouch: { title: "AI 사진 편집", line: "사진 어디든 말로 고치세요. 그 부분만 바뀌고 나머지 픽셀은 그대로입니다.", price: `${E} 크레딧부터` },
    },
  },
  es: {
    heading: "¿Qué quieres cambiar?",
    cards: {
      videoFace: { title: "Face swap en vídeo", line: "Cambia una cara del clip; el sonido se queda.", price: `Unos ${V} créditos por 10 s` },
      videoHead: { title: "Cambio de cabeza en vídeo", line: "Cambian cara, pelo y forma de la cabeza; cuerpo y fondo se quedan.", price: "Precio visible antes de empezar" },
      photoHead: { title: "Cambio de cabeza en fotos", line: "Una cabeza nueva, con la luz de tu foto.", price: `${H} créditos por imagen` },
      photoFace: { title: "Cambio de cara en fotos", line: "Hasta 6 caras en una foto.", price: `${F} créditos por cara · ${D} gratis al día` },
      retouch: { title: "Edición de fotos con IA", line: "Escribe cualquier cambio, en cualquier zona. Solo cambia esa zona; el resto de píxeles queda igual.", price: `Desde ${E} créditos` },
    },
  },
  "pt-BR": {
    heading: "O que você quer trocar?",
    cards: {
      videoFace: { title: "Face swap em vídeo", line: "Troca um rosto do vídeo; o som continua.", price: `Cerca de ${V} créditos a cada 10 s` },
      videoHead: { title: "Troca de cabeça em vídeo", line: "Mudam rosto, cabelo e formato da cabeça; corpo e fundo ficam.", price: "Preço mostrado antes de começar" },
      photoHead: { title: "Troca de cabeça em fotos", line: "Uma cabeça nova, com a luz da sua foto.", price: `${H} créditos por imagem` },
      photoFace: { title: "Troca de rosto em fotos", line: "Até 6 rostos em uma foto.", price: `${F} créditos por rosto · ${D} grátis por dia` },
      retouch: { title: "Edição de fotos com IA", line: "Escreva qualquer mudança, em qualquer ponto. Só aquele ponto muda; o resto dos pixels fica igual.", price: `A partir de ${E} créditos` },
    },
  },
  de: {
    heading: "Was möchten Sie ändern?",
    cards: {
      videoFace: { title: "Face Swap im Video", line: "Ein Gesicht im Clip wird getauscht, der Ton bleibt.", price: `Etwa ${V} Credits pro 10 s` },
      videoHead: { title: "Kopftausch im Video", line: "Gesicht, Haare und Kopfform ändern sich; Körper und Hintergrund bleiben.", price: "Preis wird vor dem Start angezeigt" },
      photoHead: { title: "Kopftausch im Foto", line: "Ein ganz neuer Kopf, im Licht Ihres Fotos.", price: `${H} Credits pro Bild` },
      photoFace: { title: "Face Swap im Foto", line: "Bis zu 6 Gesichter in einem Foto.", price: `${F} Credits pro Gesicht · ${D} gratis pro Tag` },
      retouch: { title: "KI-Fotobearbeitung", line: "Beliebige Änderung an beliebiger Stelle per Text. Nur diese Stelle ändert sich, alle anderen Pixel bleiben gleich.", price: `Ab ${E} Credits` },
    },
  },
  fr: {
    heading: "Que voulez-vous changer ?",
    cards: {
      videoFace: { title: "Face swap vidéo", line: "Un visage du clip change ; le son reste.", price: `Environ ${V} crédits par 10 s` },
      videoHead: { title: "Échange de tête en vidéo", line: "Visage, cheveux et forme de la tête changent ; corps et décor restent.", price: "Prix affiché avant le départ" },
      photoHead: { title: "Échange de tête photo", line: "Une tête entière, dans la lumière de votre photo.", price: `${H} crédits par image` },
      photoFace: { title: "Face swap photo", line: "Jusqu'à 6 visages sur une photo.", price: `${F} crédits par visage · ${D} gratuit par jour` },
      retouch: { title: "Retouche photo IA", line: "Décrivez n'importe quel changement, n'importe où. Seule cette zone change ; les autres pixels restent identiques.", price: `Dès ${E} crédits` },
    },
  },
};
