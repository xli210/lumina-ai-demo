import type { AppLocale } from "@/lib/i18n/locales";

/**
 * FaceSwap Pro 1.0 on the translated pages: its card among the online tools (/<locale> home, /<locale>/face-swap) and its row on
 * /<locale>/pricing. The one-line description and the price are the home tool row's (lib/home-tools.ts). The tool's own pages are
 * English only for now, so other languages say so.
 */
export type FaceSwapProCard = { badge: string; bullets: [string, string, string]; englishOnly: string };

export const FACESWAP_PRO_CARD: Record<AppLocale, FaceSwapProCard> = {
  en: {
    badge: "New · 1.0",
    bullets: ["Give each person in a group photo their own new face", "Add up to 4 photos of the new face", "A face that could not be swapped costs nothing"],
    englishOnly: "",
  },
  "zh-CN": {
    badge: "新上线 · 1.0",
    bullets: ["合照里每个人都可以换上各自的新脸", "同一张新脸最多可上传 4 张参考照", "没换成功的脸不收积分"],
    englishOnly: "FaceSwap Pro 页面目前为英文。",
  },
  ja: {
    badge: "新登場 · 1.0",
    bullets: ["集合写真の一人ひとりに別々の新しい顔を指定", "新しい顔の写真は 1 人につき最大 4 枚", "入れ替えできなかった顔は無料"],
    englishOnly: "FaceSwap Pro のページは現在英語のみです。",
  },
  ko: {
    badge: "신규 · 1.0",
    bullets: ["단체 사진 속 사람마다 각자 다른 새 얼굴 지정", "새 얼굴 사진은 한 사람당 최대 4장", "바꾸지 못한 얼굴은 크레딧이 들지 않음"],
    englishOnly: "FaceSwap Pro 페이지는 현재 영어로만 제공됩니다.",
  },
  es: {
    badge: "Nuevo · 1.0",
    bullets: ["En una foto de grupo, una cara nueva para cada persona", "Hasta 4 fotos de la cara nueva", "Una cara que no se pudo cambiar no cuesta nada"],
    englishOnly: "Las páginas de FaceSwap Pro están por ahora en inglés.",
  },
  "pt-BR": {
    badge: "Novo · 1.0",
    bullets: ["Numa foto em grupo, um rosto novo para cada pessoa", "Até 4 fotos do rosto novo", "Um rosto que não pôde ser trocado não custa nada"],
    englishOnly: "As páginas do FaceSwap Pro estão em inglês por enquanto.",
  },
  de: {
    badge: "Neu · 1.0",
    bullets: ["Im Gruppenfoto ein eigenes neues Gesicht für jede Person", "Bis zu 4 Fotos des neuen Gesichts", "Ein Gesicht, das nicht getauscht werden konnte, kostet nichts"],
    englishOnly: "Die Seiten von FaceSwap Pro gibt es vorerst nur auf Englisch.",
  },
  fr: {
    badge: "Nouveau · 1.0",
    bullets: ["Sur une photo de groupe, un nouveau visage pour chaque personne", "Jusqu'à 4 photos du nouveau visage", "Un visage qui n'a pas pu être changé ne coûte rien"],
    englishOnly: "Les pages de FaceSwap Pro sont en anglais pour l'instant.",
  },
};

/** On the earlier face swap's pages, the way to the new one (app/components/faceswap-pro-pill.tsx). */
export const FACESWAP_PRO_PILL: Record<AppLocale, { badge: string; line: string; go: string }> = {
  en: { badge: "New", line: "Our newest photo face swap, a new model.", go: "See it" },
  "zh-CN": { badge: "新", line: "我们最新的照片换脸，全新模型。", go: "去看看" },
  ja: { badge: "新", line: "写真の顔入れ替えの最新版、新しいモデルです。", go: "見てみる" },
  ko: { badge: "신규", line: "새 모델을 쓰는 최신 사진 얼굴 바꾸기.", go: "보러 가기" },
  es: { badge: "Nuevo", line: "Nuestro cambio de cara en fotos más nuevo, con un modelo nuevo.", go: "Ver" },
  "pt-BR": { badge: "Novo", line: "Nossa troca de rosto em fotos mais recente, com um modelo novo.", go: "Ver" },
  de: { badge: "Neu", line: "Unser neuester Gesichtstausch für Fotos, mit neuem Modell.", go: "Ansehen" },
  fr: { badge: "Nouveau", line: "Notre échange de visage photo le plus récent, avec un nouveau modèle.", go: "Découvrir" },
};
