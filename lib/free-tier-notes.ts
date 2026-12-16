/**
 * The short "what is free here" notes on the pages about one capability. The whole free tier (every tool, the
 * comparison, the free desktop apps) is written out once, on /face-swap#free (lib/free-tier.ts, FreeTierBlock).
 * Until 2026-12-12 that block was pasted word for word on five pages, about half the text of /head-swap. A note
 * says only what a visitor of that page needs and what the page does not already say; do not turn it back into
 * a summary of all tools. Every figure comes from the constant the tool charges with.
 */
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS, SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_FACE_SWAPS, DAILY_FREE_RESET_LABEL } from "@/lib/facestudio-daily-free-rules";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { SPOTEDIT2_CREDITS_FROM as IMAGEEDIT_CREDITS_PER_EDIT, SPOTEDIT2_NAME as IMAGEEDIT_NAME } from "@/lib/spotedit2";  // counted in SpotEdit 2.0 edits
import { FREE_VIDEO_HEAD_SWAP_FAST_CREDITS, FREE_VIDEO_HEAD_SWAP_SECONDS } from "@/lib/free-tier";

export interface FreeTierNoteCopy {
  heading: string;
  points: string[];
  cta: string;
}

type Lang = "en" | "pt-BR";

const times = (price: number) => Math.floor(SIGNUP_GRANT_CREDITS / price);
const PRO_HEADS = times(HEADSWAP_PRO_CREDITS_PER_IMAGE);
/** Photo head swaps left after one free Headswap Fast clip. */
const HEADS_AFTER_CLIP = Math.floor((SIGNUP_GRANT_CREDITS - FREE_VIDEO_HEAD_SWAP_FAST_CREDITS) / HEADSWAP_PRO_CREDITS_PER_IMAGE);
/** Faces left after every face of a full group photo was swapped. */
const FACES_AFTER_GROUP = SIGNUP_FREE_SWAPS - FACESTUDIO_MAX_FACES;

export const HEAD_SWAP_FREE_NOTE: Record<Lang, FreeTierNoteCopy> = {
  en: {
    heading: "How to spend your free credits on head swaps",
    points: [
      `Photos only: each ${HEADSWAP_PRO_NAME} take is ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits, so you can try ${PRO_HEADS} reference photos and see which head fits best.`,
      `Or try a video too: a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second Headswap Fast clip in 1080p costs ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits, which leaves enough for ${HEADS_AFTER_CLIP} photo head swaps.`,
      `The free daily swap in ${FACE_STUDIO_NAME} changes a face, not a whole head; a head always costs credits.`,
    ],
    cta: "Create a free account",
  },
  "pt-BR": {
    heading: "Como usar seus créditos grátis em trocas de cabeça",
    points: [
      `Só fotos: cada tentativa no ${HEADSWAP_PRO_NAME} custa ${HEADSWAP_PRO_CREDITS_PER_IMAGE} créditos, então dá para testar ${PRO_HEADS} fotos de referência e ver qual cabeça combina melhor.`,
      `Ou teste também um vídeo: um clipe de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos no Headswap Fast em 1080p custa ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos e deixa o suficiente para ${HEADS_AFTER_CLIP} trocas de cabeça em foto.`,
      `A troca grátis diária do ${FACE_STUDIO_NAME} muda um rosto, não a cabeça inteira; a troca de cabeça sempre gasta créditos.`,
    ],
    cta: "Criar conta grátis",
  },
};

export const VIDEO_FREE_NOTE: Record<Lang, FreeTierNoteCopy> = {
  en: {
    heading: "Credits left after your video?",
    points: [
      `They work in the photo tools too: ${FACE_SWAP_CREDITS} credits change a face in a photo, ${HEADSWAP_PRO_CREDITS_PER_IMAGE} a whole head.`,
      `Not sure which reference photo to use? Try it on a still first: ${DAILY_FREE_FACE_SWAPS} photo face swap a day is free in ${FACE_STUDIO_NAME}.`,
    ],
    cta: "Create a free account",
  },
  "pt-BR": {
    heading: "Sobraram créditos depois do vídeo?",
    points: [
      `Eles também valem nas ferramentas de foto: ${FACE_SWAP_CREDITS} créditos trocam um rosto numa foto, ${HEADSWAP_PRO_CREDITS_PER_IMAGE} a cabeça inteira.`,
      `Não sabe qual foto de referência usar? Teste antes numa foto: ${DAILY_FREE_FACE_SWAPS} troca de rosto em foto por dia é grátis no ${FACE_STUDIO_NAME}.`,
    ],
    cta: "Criar conta grátis",
  },
};

export const GROUP_FREE_NOTE: FreeTierNoteCopy = {
  heading: "What a free account covers in a group photo",
  points: [
    `${DAILY_FREE_FACE_SWAPS === 1 ? "One person" : `${DAILY_FREE_FACE_SWAPS} people`} a day with the daily free swap. To use it, give a reference to one face only; with two or more faces the render is paid in credits.`,
    `All ${FACESTUDIO_MAX_FACES} people once: ${FACESTUDIO_MAX_FACES * FACE_SWAP_CREDITS} of the ${SIGNUP_GRANT_CREDITS} sign-up credits, with ${FACES_AFTER_GROUP} more faces left over.`,
    `Whole heads instead: ${PRO_HEADS} people in ${HEADSWAP_PRO_LATEST_NAME}, with a NanoPocket watermark until the first top-up.`,
  ],
  cta: "Create a free account",
};

export const BEST_FREE_NOTE: Record<Lang, FreeTierNoteCopy> = {
  en: {
    heading: "How the NanoPocket allowance works",
    points: [
      `The daily swap resets at ${DAILY_FREE_RESET_LABEL}; one you did not use does not carry over.`,
      `The sign-up credits are one balance for every online tool, so ${FACE_SWAP_CREDITS} spent on a photo are ${FACE_SWAP_CREDITS} less for a video. They also buy ${times(IMAGEEDIT_CREDITS_PER_EDIT)} photo edits in ${IMAGEEDIT_NAME}.`,
      "A job that fails costs nothing, and every price is shown before you start.",
    ],
    cta: "Create a free account",
  },
  "pt-BR": {
    heading: "Como funciona o grátis da NanoPocket",
    points: [
      "A troca diária é renovada à meia-noite no horário do Pacífico; a que você não usou não se acumula.",
      `Os créditos do cadastro são um saldo único para todas as ferramentas online: ${FACE_SWAP_CREDITS} gastos numa foto são ${FACE_SWAP_CREDITS} a menos para um vídeo. Eles também pagam ${times(IMAGEEDIT_CREDITS_PER_EDIT)} edições de foto no ${IMAGEEDIT_NAME}.`,
      "Um trabalho que falha não custa nada, e o preço aparece sempre antes de começar.",
    ],
    cta: "Criar conta grátis",
  },
};
