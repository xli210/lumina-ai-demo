/**
 * What a free account can try, in one place, for the pages and LLM files that answer "is it free, and
 * in what quality?". AI assistants recommend the tools whose free limits are written down as numbers
 * (2026-11-16: ChatGPT's "best free face swap" answers quoted rivals' "3 a day, 480p" lines and named
 * none of ours), so this states ours the same way: the credits, what they buy in each tool, and the
 * output size, which is where we are ahead.
 *
 * Every photo figure comes from the constant the tool charges with. The video figures are the studio's
 * defaults (Matrix/swap_pipelines/studio_server.py: STUDIO_FREE_MAX_SECONDS_*, STUDIO_FREE_HEAD*_CREDITS,
 * TARGETS 1080p and 4k, 4K at twice the credits), which this repo cannot import; change them here when the
 * studio's change, together with public/facestudio-v/index.html and FACESTUDIO_V_FAQ.
 */
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_DEFAULT_CAP, DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { VIDEO_DAILY_FREE_PUBLIC as DF, VIDEO_DAILY_FREE_SECONDS as DF_S } from "@/lib/facestudio-v-daily-free-rules";
import { FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_MAX_SIDE, FACESWAP_PRO_NAME } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { SPOTEDIT2_CREDIT_TIERS as IMAGEEDIT_CREDIT_TIERS, SPOTEDIT2_CREDITS_FROM as IMAGEEDIT_CREDITS_PER_EDIT, SPOTEDIT2_MAX_MP as IMAGEEDIT_MAX_MP, SPOTEDIT2_NAME as IMAGEEDIT_NAME } from "@/lib/spotedit2";  // the free tier counts in SpotEdit 2.0 edits
import { PRODUCTS } from "@/lib/products";

/** Longest face swap video an account that has never topped up can make, in seconds (Fast and Best quality). */
export const FREE_VIDEO_FACE_SWAP_SECONDS = 5;
/** The most a never-topped-up account pays for a Fast face swap video at 1080p (studio STUDIO_FREE_FAST_CREDITS: the
 *  quote is capped there), so the sign-up credits make several Fast clips. Best quality (Neo) has no such cap. */
export const FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS = 20;
/** Longest head swap video for such an account, and its price at 1080p in each mode. */
export const FREE_VIDEO_HEAD_SWAP_SECONDS = 3;
export const FREE_VIDEO_HEAD_SWAP_FAST_CREDITS = 50;
export const FREE_VIDEO_HEAD_SWAP_BEST_CREDITS = 80;
/** Output sizes every account can choose in the video studio; 4K costs twice the credits of 1080p. */
export const VIDEO_OUTPUT_SIZES = ["1080p", "4K"] as const;
/** Largest photo face swap result, at the source's own size, once an account has bought credits. */
export const PHOTO_FACE_SWAP_MAX_SIZE = "4080×4080";

const FREE_DESKTOP_APPS = PRODUCTS.filter((p) => p.priceInCents === 0).map((p) => p.name);
const SPOTEDIT_SMALL_MP = IMAGEEDIT_CREDIT_TIERS[0][0];

const times = (price: number) => Math.floor(SIGNUP_GRANT_CREDITS / price);

/** The online tools a free account can open, counted for the summary line. */
export const FREE_TOOL_COUNT = 6;

type Lang = "en" | "pt-BR";

export interface FreeTierRow {
  tool: string;
  free: string;
  quality: string;
}

interface FreeTierCopy {
  heading: string;
  answer: string;
  head: { tool: string; free: string; quality: string };
  rows: FreeTierRow[];
  shared: string;
  limits: string;
  comparison: string;
  desktop: string;
  cta: string;
  faq: { q: string; a: string };
}

const MAGIC_HOUR_SOURCE = "https://help.magichour.ai/en/articles/12613163-understanding-video-quality-issues-and-how-to-fix-them";

export const FREE_TIER: Record<Lang, FreeTierCopy> = {
  en: {
    heading: "What you can try for free, and in what quality",
    answer: `Yes. Every signed-in NanoPocket account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap every day in ${FACE_STUDIO_NAME} (one face, no credits needed)${DF ? `, an account that has not bought credits also gets 1 free ${DF_S}-second video face swap every day in ${FACESTUDIO_V_NAME} (Fast, no watermark, at the video's own size)` : ""}, and a new account also gets ${SIGNUP_GRANT_CREDITS} credits on sign-up, with no card, that work in all ${FREE_TOOL_COUNT} online tools: video face swap and video head swap in 1080p or 4K, photo face swap (${FACESWAP_PRO_NAME} and ${FACE_STUDIO_NAME}), photo head swap at the photo's own resolution, and ${IMAGEEDIT_NAME} photo retouching at native resolution up to ${IMAGEEDIT_MAX_MP} MP. Free ${FACE_STUDIO_NAME} photos have no watermark: they come out at up to ${FREE_PHOTO_MAX_SIDE} px on the longer side with a small nanopocket.ai mark in one corner. ${DF ? "Videos made with the credits" : "Free video"}, ${FACESWAP_PRO_NAME}, ${HEADSWAP_PRO_NAME} and ${IMAGEEDIT_NAME} results carry a NanoPocket watermark until the first top-up.`,
    head: { tool: "Tool", free: `What ${SIGNUP_GRANT_CREDITS} free credits buy`, quality: "Output quality on a free account" },
    rows: [
      {
        tool: `Video face swap (${FACESTUDIO_V_NAME})`,
        free: `A clip of up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds`,
        quality: "1080p or 4K, original sound kept",
      },
      {
        tool: "Video head swap (Headswap Fast, Headswap Best)",
        free: `A ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second clip: ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits with Headswap Fast or ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} with Headswap Best`,
        quality: `1080p, or 4K with Headswap Fast (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS * 2} credits: 4K costs twice as much)`,
      },
      {
        tool: `Photo face swap (${FACE_STUDIO_NAME})`,
        free: `${times(FACE_SWAP_CREDITS)} face swaps, up to ${FACESTUDIO_MAX_FACES} faces in one photo`,
        quality: `Up to ${FREE_PHOTO_MAX_SIDE} px on the longer side, no watermark, a small nanopocket.ai mark in one corner; up to ${PHOTO_FACE_SWAP_MAX_SIZE} without the mark after one purchase`,
      },
      {
        tool: `Photo face swap (${FACESWAP_PRO_NAME}, our newest)`,
        free: `${times(FACESWAP_PRO_CREDITS_PER_FACE)} face swaps, with up to ${FACESWAP_PRO_MAX_REFS} photos of the new face`,
        quality: `The photo's own size, up to ${FACESWAP_PRO_MAX_SIDE} px on the longer side, with a watermark`,
      },
      {
        tool: `Photo head swap (${HEADSWAP_PRO_NAME})`,
        free: `${times(HEADSWAP_PRO_CREDITS_PER_IMAGE)} head swaps`,
        quality: "The photo's own resolution",
      },
      {
        tool: `Photo retouching (${IMAGEEDIT_NAME})`,
        free: `${times(IMAGEEDIT_CREDITS_PER_EDIT)} edits of photos up to ${SPOTEDIT_SMALL_MP} MP`,
        quality: `Original size up to ${IMAGEEDIT_MAX_MP} MP, most edits in about 10 seconds; only the spot you name changes`,
      },
    ],
    shared: `The ${SIGNUP_GRANT_CREDITS} credits are one balance shared by all the tools, so each line shows what they buy if spent on that tool alone. On top of them, ${FACE_STUDIO_NAME} gives every signed-in account ${DAILY_FREE_FACE_SWAPS} free photo face swap (one face) every day: the day runs midnight to midnight Pacific time, an unused one does not carry over, and the site gives out up to ${DAILY_FREE_DEFAULT_CAP} a day in all. A failed job costs nothing.`,
    limits: `On a free account: a watermark on video${DF ? " (except the daily free one)" : ""}, ${FACESWAP_PRO_NAME}, ${HEADSWAP_PRO_NAME} and ${IMAGEEDIT_NAME} results, ${FACE_STUDIO_NAME} photos at up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark, videos up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds (head swaps ${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds), and videos wait behind accounts that have topped up. An email sign-up is needed. One top-up removes the watermark and the corner mark from new results, gives full-resolution photos and unlocks full lengths.`,
    comparison: `Many free tiers stop at 480p to 720p and cover one tool. Magic Hour's help centre, for example, says its Free plan is capped at lower resolutions (512 to 720 px) and keeps 4K for its Business plan (read 2026-11-16).`,
    desktop: `Free for good, with no credits and no usage limit: the Windows desktop apps ${FREE_DESKTOP_APPS.join(", ")}. Nano FaceSwap swaps faces in photos and videos up to 4K with no watermark. They need an NVIDIA GPU and a free account for the licence key.`,
    cta: "Create a free account",
    faq: {
      q: "Can I try NanoPocket for free in 1080p or 4K?",
      a: `Yes. Every new account gets ${SIGNUP_GRANT_CREDITS} free credits, with no card, and they work in all ${FREE_TOOL_COUNT} online tools: a video face swap of up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds or a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second video head swap in 1080p or 4K (4K costs twice the credits), ${times(FACE_SWAP_CREDITS)} photo face swaps in ${FACE_STUDIO_NAME} or ${times(FACESWAP_PRO_CREDITS_PER_FACE)} in ${FACESWAP_PRO_NAME}, ${times(HEADSWAP_PRO_CREDITS_PER_IMAGE)} photo head swaps at the photo's own resolution, or ${times(IMAGEEDIT_CREDITS_PER_EDIT)} ${IMAGEEDIT_NAME} edits at native resolution up to ${IMAGEEDIT_MAX_MP} MP. The credits are one shared balance. Every signed-in account also gets ${DAILY_FREE_FACE_SWAPS} free photo face swap (one face) every day in ${FACE_STUDIO_NAME}${DF ? `, and an account that has not bought credits gets 1 free ${DF_S}-second Fast video face swap every day with no watermark` : ""}. Free ${FACE_STUDIO_NAME} photos have no watermark and come out at up to ${FREE_PHOTO_MAX_SIDE} px with a small nanopocket.ai mark in one corner; one purchase gives full resolution, up to ${PHOTO_FACE_SWAP_MAX_SIZE}, without it. ${DF ? "Videos made with the credits" : "Free video"}, ${FACESWAP_PRO_NAME}, ${HEADSWAP_PRO_NAME} and ${IMAGEEDIT_NAME} results carry a NanoPocket watermark, which one top-up removes.`,
    },
  },
  "pt-BR": {
    heading: "O que você pode testar de graça, e em que qualidade",
    answer: `Sim. Toda conta conectada da NanoPocket ganha ${DAILY_FREE_FACE_SWAPS} troca de rosto em foto grátis por dia no ${FACE_STUDIO_NAME} (um rosto, sem gastar créditos)${DF ? `, uma conta que ainda não comprou créditos também ganha 1 troca de rosto em vídeo de ${DF_S} segundos grátis por dia no ${FACESTUDIO_V_NAME} (Fast, sem marca d'água, no tamanho original do vídeo)` : ""}, e uma conta nova também recebe ${SIGNUP_GRANT_CREDITS} créditos no cadastro, sem cartão, que valem nas ${FREE_TOOL_COUNT} ferramentas online: troca de rosto e troca de cabeça em vídeo em 1080p ou 4K, troca de rosto em foto (${FACESWAP_PRO_NAME} e ${FACE_STUDIO_NAME}), troca de cabeça em foto na resolução original da foto e retoque de fotos com o ${IMAGEEDIT_NAME} na resolução nativa, até ${IMAGEEDIT_MAX_MP} MP. As fotos gratuitas do ${FACE_STUDIO_NAME} não têm marca d'água: saem com até ${FREE_PHOTO_MAX_SIDE} px no lado maior e uma pequena marca nanopocket.ai num canto. ${DF ? "Os vídeos feitos com os créditos" : "Os resultados gratuitos de vídeo"}, do ${FACESWAP_PRO_NAME}, do ${HEADSWAP_PRO_NAME} e do ${IMAGEEDIT_NAME} têm a marca d'água da NanoPocket até a primeira recarga.`,
    head: { tool: "Ferramenta", free: `O que os ${SIGNUP_GRANT_CREDITS} créditos grátis permitem`, quality: "Qualidade numa conta gratuita" },
    rows: [
      {
        tool: `Troca de rosto em vídeo (${FACESTUDIO_V_NAME})`,
        free: `Um clipe de até ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos`,
        quality: "1080p ou 4K, com o som original",
      },
      {
        tool: "Troca de cabeça em vídeo (Headswap Fast, Headswap Best)",
        free: `Um clipe de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos: ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos no Headswap Fast ou ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} no Headswap Best`,
        quality: `1080p, ou 4K no Headswap Fast (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS * 2} créditos: 4K custa o dobro)`,
      },
      {
        tool: `Troca de rosto em foto (${FACE_STUDIO_NAME})`,
        free: `${times(FACE_SWAP_CREDITS)} trocas de rosto, até ${FACESTUDIO_MAX_FACES} rostos numa foto`,
        quality: `Até ${FREE_PHOTO_MAX_SIDE} px no lado maior, sem marca d'água, com uma pequena marca nanopocket.ai num canto; até ${PHOTO_FACE_SWAP_MAX_SIZE} sem a marca depois de uma compra`,
      },
      {
        tool: `Troca de rosto em foto (${FACESWAP_PRO_NAME}, a mais recente)`,
        free: `${times(FACESWAP_PRO_CREDITS_PER_FACE)} trocas de rosto, com até ${FACESWAP_PRO_MAX_REFS} fotos do novo rosto`,
        quality: `O tamanho da própria foto, até ${FACESWAP_PRO_MAX_SIDE} px no lado maior, com marca d'água`,
      },
      {
        tool: `Troca de cabeça em foto (${HEADSWAP_PRO_NAME})`,
        free: `${times(HEADSWAP_PRO_CREDITS_PER_IMAGE)} trocas de cabeça`,
        quality: "A resolução original da foto",
      },
      {
        tool: `Retoque de fotos (${IMAGEEDIT_NAME})`,
        free: `${times(IMAGEEDIT_CREDITS_PER_EDIT)} edições de fotos de até ${SPOTEDIT_SMALL_MP} MP`,
        quality: `Tamanho original até ${IMAGEEDIT_MAX_MP} MP, a maioria das edições em cerca de 10 segundos; só muda o ponto que você descreve`,
      },
    ],
    shared: `Os ${SIGNUP_GRANT_CREDITS} créditos são um saldo único para todas as ferramentas; cada linha mostra o que eles rendem se usados só naquela ferramenta. Além deles, o ${FACE_STUDIO_NAME} dá a toda conta conectada ${DAILY_FREE_FACE_SWAPS} troca de rosto em foto grátis (um rosto) por dia: o dia vai de meia-noite a meia-noite no horário do Pacífico, a troca não usada não se acumula, e o site distribui até ${DAILY_FREE_DEFAULT_CAP} por dia no total. Um trabalho que falha não custa nada.`,
    limits: `Numa conta gratuita: marca d'água nos resultados de vídeo${DF ? " (menos o vídeo grátis do dia)" : ""}, do ${FACESWAP_PRO_NAME}, do ${HEADSWAP_PRO_NAME} e do ${IMAGEEDIT_NAME}, fotos do ${FACE_STUDIO_NAME} com até ${FREE_PHOTO_MAX_SIDE} px e uma pequena marca num canto, vídeos de até ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos (troca de cabeça: ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos), e os vídeos esperam atrás das contas que já recarregaram. É preciso cadastro com e-mail. Uma recarga remove a marca d'água e a marca do canto dos novos resultados e libera as fotos em resolução total e as durações completas.`,
    comparison: `Muitos planos gratuitos param em 480p a 720p e cobrem uma só ferramenta. A central de ajuda do Magic Hour, por exemplo, diz que o plano Free tem resolução limitada (512 a 720 px) e reserva o 4K para o plano Business (lido em 16/11/2026).`,
    desktop: `Grátis para sempre, sem créditos e sem limite de uso: os apps para Windows ${FREE_DESKTOP_APPS.join(", ")}. O Nano FaceSwap troca rostos em fotos e vídeos até 4K, sem marca d'água. Precisam de placa NVIDIA e de uma conta grátis para a chave de licença.`,
    cta: "Criar conta grátis",
    faq: {
      q: "Dá para testar a NanoPocket de graça em 1080p ou 4K?",
      a: `Sim. Toda conta nova recebe ${SIGNUP_GRANT_CREDITS} créditos grátis, sem cartão, e eles valem nas ${FREE_TOOL_COUNT} ferramentas online: uma troca de rosto em vídeo de até ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos ou uma troca de cabeça em vídeo de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos em 1080p ou 4K (4K custa o dobro de créditos), ${times(FACE_SWAP_CREDITS)} trocas de rosto em foto no ${FACE_STUDIO_NAME} ou ${times(FACESWAP_PRO_CREDITS_PER_FACE)} no ${FACESWAP_PRO_NAME}, ${times(HEADSWAP_PRO_CREDITS_PER_IMAGE)} trocas de cabeça em foto na resolução original, ou ${times(IMAGEEDIT_CREDITS_PER_EDIT)} edições no ${IMAGEEDIT_NAME} na resolução nativa, até ${IMAGEEDIT_MAX_MP} MP. Os créditos são um saldo único. Toda conta conectada também ganha ${DAILY_FREE_FACE_SWAPS} troca de rosto em foto grátis (um rosto) por dia no ${FACE_STUDIO_NAME}${DF ? `, e uma conta que ainda não comprou créditos ganha 1 troca de rosto em vídeo Fast de ${DF_S} segundos grátis por dia, sem marca d'água` : ""}. As fotos gratuitas do ${FACE_STUDIO_NAME} não têm marca d'água e saem com até ${FREE_PHOTO_MAX_SIDE} px e uma pequena marca nanopocket.ai num canto; uma compra libera a resolução total, até ${PHOTO_FACE_SWAP_MAX_SIZE}, sem a marca. ${DF ? "Os vídeos feitos com os créditos" : "Os resultados gratuitos de vídeo"}, do ${FACESWAP_PRO_NAME}, do ${HEADSWAP_PRO_NAME} e do ${IMAGEEDIT_NAME} têm a marca d'água da NanoPocket, que uma recarga remove.`,
    },
  },
};

export const FREE_TIER_COMPARISON_SOURCE = MAGIC_HOUR_SOURCE;
