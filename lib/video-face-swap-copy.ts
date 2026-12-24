/**
 * /video-face-swap, /pt-BR/video-face-swap and /zh-CN/video-face-swap (2026-12-11): one page that answers "what is the best free AI face swap website for
 * videos?". On 2026-12-04 that question (in English and in Portuguese) was put to ChatGPT, Gemini, Google AI Mode and
 * Bing Copilot Search, logged out, and none of the 8 answers named NanoPocket, although video is most of what buyers
 * pay for. The answers picked tools that write their free limits as numbers ("5 a day, 10 seconds, 480p") and say
 * whether a sign-up is needed, so this page states ours the same way, first, and honestly (an email sign-up is needed).
 *
 * Every figure comes from the constants the studio and the other pages use (lib/free-tier.ts, lib/facestudio-v.ts).
 * The skin figures are the two video clips of /data/face-swap-skin-test (2026-11-25); re-run that test before changing them.
 */
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { PRIVACY_FAQ, VIDEO_FACE_LIKENESS_FAQ } from "@/lib/trust-faq";
import { HARD_BEST_OF_TWO_87 } from "@/lib/hard-footage-1219";
import { CREDIT_PACKS, bonusPercent, totalCredits } from "@/lib/credit-packs";
import {
  FACESTUDIO_V_FAST_10S_CREDITS,
  FACESTUDIO_V_MAX_SECONDS,
  FACESTUDIO_V_NAME,
  FACESTUDIO_V_NEO_LIKENESS,
  FACESTUDIO_V_NEO_NAME,
  FACESTUDIO_V_NEO_TIME_10S,
} from "@/lib/facestudio-v";
import {
  FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS,
  FREE_VIDEO_FACE_SWAP_SECONDS,
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
} from "@/lib/free-tier";
import {
  VIDEO_DAILY_FREE_PUBLIC as DF,
  VIDEO_DAILY_FREE_PUBLIC_CAP as DF_CAP,
  VIDEO_DAILY_FREE_SECONDS as DF_S,
} from "@/lib/facestudio-v-daily-free-rules";

export const VIDEO_FACE_SWAP_PATH = "/video-face-swap";
/** The daily free video (owner 2026-12-18) changes the page the day it opens to everyone: see DF below. */
export const VIDEO_FACE_SWAP_MODIFIED = "2026-12-21";

/** The languages this page exists in: English at /video-face-swap, Portuguese at /pt-BR/video-face-swap (TRANSLATED_PAGES). */
export const VIDEO_FACE_SWAP_LANGS = ["en", "pt-BR", "zh-CN"] as const;
export type VideoFaceSwapLang = (typeof VIDEO_FACE_SWAP_LANGS)[number];

const FULL = FACESTUDIO_V_MAX_SECONDS.full;
const HEAD_FULL = FACESTUDIO_V_MAX_SECONDS.head;
/** The smallest pack, for "what one top-up gets" near the top of the page (2026-12-15: ChatGPT sign-ups landing here
 *  almost never paid; most made one free clip and left with credits unspent, never reaching a reason to top up). */
const STARTER = CREDIT_PACKS.find((p) => p.id === "starter")!;
const STARTER_USD = `$${(STARTER.priceInCents / 100).toFixed(0)}`;
const STARTER_CREDITS = totalCredits(STARTER);
/** 5-second Headswap Fast clip at 1080p, as on /video-head-swap. */
const HEAD_FAST_5S = 102;
const STARTER_HEAD_CLIPS = Math.floor(STARTER_CREDITS / HEAD_FAST_5S);
/** The bigger packs and their bonus, e.g. "$20 → 2,160 (+8%)", for the "bigger packs add more" line. */
const BONUS_PACKS = CREDIT_PACKS.filter((p) => p.bonusCredits > 0)
  .map((p) => `$${(p.priceInCents / 100).toFixed(0)} → ${totalCredits(p).toLocaleString("en-US")} (+${bonusPercent(p)}%)`)
  .join(", ");

const FAST_PER_MIN = FACESTUDIO_V_FAST_10S_CREDITS * 6;

/** Skin-detail score of Neo vs Magic Hour's free video output, per clip of the 2026-11-25 test (mean of three crops). */
const SKIN = { clip1: { neo: 5.1, other: 1.3 }, clip2: { neo: 2.7, other: 1.4 } } as const;

/** The demo clip: the same clip as /data/face-swap-skin-test, clip 1. */
export const VIDEO_FACE_SWAP_DEMO = {
  before: { src: "/quality-test/2026-11/v1_original.mp4", poster: "/quality-test/2026-11/v1_original_poster.jpg" },
  after: { src: "/quality-test/2026-11/v1_neo.mp4", poster: "/quality-test/2026-11/v1_neo_poster.jpg" },
  reference: "/quality-test/2026-11/v1_reference.webp",
} as const;

export interface VideoFaceSwapCopy {
  title: string;
  keywords: string[];
  description: string;
  h1: string;
  answer: string;
  cta: string;
  /** Under the button: what the sign-up credits make, so a first visitor does not spend them all on one costly clip. */
  /** The daily free video (#free-daily), shown only while it is open to everyone (DF). */
  daily: { heading: string; figures: { value: string; label: string }[]; notes: string; cta: string };
  firstClip: { heading: string; body: string };
  /** Next to firstClip: what the smallest pack adds, as facts (no deadline, no discount). */
  topUp: { heading: string; points: string[]; link: string };
  demoHeading: string;
  demoBefore: string;
  demoAfter: string;
  demoReference: string;
  demoCaption: string;
  freeHeading: string;
  freeHead: { item: string; free: string; paid: string };
  freeRows: { item: string; free: string; paid: string }[];
  modesHeading: string;
  modesHead: { mode: string; changes: string; credits: string; note: string };
  modes: { name: string; href: string; changes: string; credits: string; note: string }[];
  qualityHeading: string;
  quality: string;
  howHeading: string;
  steps: string[];
  tipsHeading: string;
  tips: string[];
  faqHeading: string;
  faq: { q: string; a: string }[];
  consent: string;
  more: string;
}

/** Fast clips the sign-up credits make on a free account (1080p, at the capped price). */
const FREE_FAST_CLIPS = Math.floor(SIGNUP_GRANT_CREDITS / FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS);

export const VIDEO_FACE_SWAP_COPY: Record<VideoFaceSwapLang, VideoFaceSwapCopy> = {
  en: {
    title: "Free AI Video Face Swap Online: 1080p or 4K, Sound Kept",
    keywords: [
      "free video face swap",
      "ai video face swap",
      "video face swap online",
      "face swap video free",
      "best free face swap website for videos",
      "4k video face swap",
    ],
    description: `Swap one person's face in a video, in your browser. Free: ${SIGNUP_GRANT_CREDITS} credits on sign-up (email, no card) make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K with the sound kept. Up to ${FULL} seconds after one top-up.`,
    h1: "Free AI video face swap online, in 1080p or 4K",
    answer: `NanoPocket's ${FACESTUDIO_V_NAME} replaces one person's face in a video with the face from a photo, in the browser, and keeps everyone else, the background and the original sound as filmed. Free: ${DF ? `every account that has not bought credits gets one ${DF_S}-second Fast video face swap a day with no watermark, at the video's own size, and ` : ""}a new account ${DF ? "also " : ""}gets ${SIGNUP_GRANT_CREDITS} credits on sign-up (email, no card), which make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K, in Fast or in Best quality (${FACESTUDIO_V_NEO_NAME}, our diffusion video model). ${DF ? "Videos made with those credits carry" : "Free videos carry"} a moving NanoPocket watermark and wait behind paid ones; one top-up removes the watermark from new videos and allows clips up to ${FULL} seconds. A 10-second 1080p clip in Fast is about ${FACESTUDIO_V_FAST_10S_CREDITS} credits, and every price is shown before the video starts.`,
    cta: "Try a free video face swap",
    daily: {
      heading: "Free every day",
      figures: [
        { value: "1", label: "video a day" },
        { value: `${DF_S} s`, label: "Fast face swap" },
        { value: "No", label: "watermark" },
      ],
      notes: `For accounts that have not bought credits, on top of the sign-up credits. Fast face swap only, up to ${DF_S} seconds, at the video's own size: it is not enhanced. With it you see 2 seconds of the same video enhanced to 1080p, with a watermark; enhancing the whole video costs the usual credits. The day runs midnight to midnight Pacific time, an unused one does not carry over, and the site gives out up to ${DF_CAP} a day in all. A video that fails does not use it up.`,
      cta: "Make today's free video",
    },
    firstClip: {
      heading: "Your free credits: start with Fast",
      body: `On a free account a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second Fast clip in 1080p costs at most ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} credits, so the ${SIGNUP_GRANT_CREDITS} sign-up credits make about ${FREE_FAST_CLIPS} Fast clips: enough to try a few videos and photos and keep the best. Best quality (${FACESTUDIO_V_NEO_NAME}) costs more, and a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second whole-head swap is ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits with Headswap Fast or ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} with Headswap Best, most of the free credits in one clip. The price is shown before every video starts, and a video that fails costs nothing.`,
    },
    topUp: {
      heading: `One top-up, from ${STARTER_USD} (${STARTER_CREDITS} credits), changes:`,
      points: [
        "No watermark on new videos",
        `Face swaps up to ${FULL} seconds, whole-head swaps up to ${HEAD_FULL} seconds`,
        `Enough for about ${STARTER_HEAD_CLIPS} five-second head swaps (Headswap Fast), or Neo, our highest quality`,
        "Your videos go first in the line and are kept 7 days",
        "No subscription; credits never expire",
        `Bigger packs add bonus credits: ${BONUS_PACKS}`,
      ],
      link: "See credit packs",
    },
    demoHeading: "One clip, before and after",
    demoBefore: "Original clip (1280×720)",
    demoAfter: `${FACESTUDIO_V_NEO_NAME} result (1080p)`,
    demoReference: "Reference photo (AI-generated)",
    demoCaption: `The face is drawn again from the reference photo in every frame; the smile, the head movement, the light and the room come from the original clip. This is clip 1 of our skin-detail test, made with the same settings as a normal ${FACESTUDIO_V_NEO_NAME} video.`,
    freeHeading: "What is free, and what one top-up changes",
    freeHead: { item: "", free: `Free account (${SIGNUP_GRANT_CREDITS} sign-up credits)`, paid: "After one top-up" },
    freeRows: [
      { item: "Sign-up", free: "Email, no card", paid: "Credit packs, no subscription; credits never expire" },
      { item: "Face swap length", free: `Up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds (Fast or Best quality)`, paid: `Up to ${FULL} seconds` },
      {
        item: "Whole-head swap length",
        free: `${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits with Headswap Fast, ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} with Headswap Best)`,
        paid: `Up to ${HEAD_FULL} seconds`,
      },
      { item: "Output size", free: "1080p or 4K (4K costs twice the credits)", paid: "1080p or 4K" },
      { item: "Sound", free: "Original sound kept", paid: "Original sound kept" },
      ...(DF ? [{ item: "Every day", free: `1 Fast video up to ${DF_S} seconds, no watermark, at its own size`, paid: "Not included: videos are paid in credits" }] : []),
      { item: "Watermark", free: DF ? "None on the daily free video; a moving, semi-transparent NanoPocket mark on videos made with credits" : "A moving, semi-transparent NanoPocket mark", paid: "None on new videos" },
      { item: "Queue", free: "Waits behind paid accounts", paid: "First in line" },
      { item: "Finished video kept", free: "24 hours", paid: "7 days" },
    ],
    modesHeading: "Which mode for which video",
    modesHead: { mode: "Mode", changes: "What changes", credits: "Credits (1080p, one person)", note: "Good to know" },
    modes: [
      {
        name: "Fast",
        href: "/facestudio-v",
        changes: "The face; hair and head shape stay",
        credits: `About ${FACESTUDIO_V_FAST_10S_CREDITS} for 10 seconds, about ${FAST_PER_MIN} a minute`,
        note: `The quickest, about 3 times faster since 22 December 2026; up to ${FULL} seconds; can change one chosen person in a clip with several people`,
      },
      {
        name: `Best quality (${FACESTUDIO_V_NEO_NAME})`,
        href: "/neo",
        changes: "The face, drawn again in every frame",
        credits: "More than Fast; the price is shown before you start",
        note: `Closest likeness to the photo (${FACESTUDIO_V_NEO_LIKENESS.neo} against ${FACESTUDIO_V_NEO_LIKENESS.before} before, on our test clips); one person per video; about ${FACESTUDIO_V_NEO_TIME_10S} for a 10-second clip`,
      },
      {
        name: "Headswap Fast / Headswap Best",
        href: "/video-head-swap",
        changes: "The whole head: face, hair and head shape",
        credits: `${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} / ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} for a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second clip`,
        note: `Up to ${HEAD_FULL} seconds; compared on /video-head-swap`,
      },
    ],
    qualityHeading: "Is the free video 1080p, or only 480p or 720p?",
    quality: `1080p or 4K, on the free account too: the free clip is not cut down to 480p or 720p, as many free video face swaps are. In our skin-detail test of 2026-11-25, the same two clips went through ${FACESTUDIO_V_NEO_NAME} (1080p) and through Magic Hour's free video face swap (640×360, no account): ${FACESTUDIO_V_NEO_NAME} kept about ${(SKIN.clip1.neo / SKIN.clip1.other).toFixed(0)} times the skin detail on the first clip and about ${(SKIN.clip2.neo / SKIN.clip2.other).toFixed(0)} times on the second, measured on the face at the same size. Magic Hour's free tool needs no sign-up; ours needs an email. The clips, the method and every number are on the test page.`,
    howHeading: "How to face swap a video for free",
    steps: [
      "Create a free NanoPocket account with your email (no card). The sign-up credits arrive at once.",
      `Open ${FACESTUDIO_V_NAME} and upload the video, then a sharp, front-facing photo of the new face.`,
      "If several people are in the clip, click the one to change. Choose Fast or Best quality, and 1080p or 4K.",
      `The price is shown before you start. On a free account the studio uses the first ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds, or the part you pick. A video that fails costs nothing.`,
      "Download the result when it is ready; it keeps the original sound.",
    ],
    tipsHeading: "Tips for a natural result",
    tips: [
      "Use a sharp, evenly lit photo of a face turned to the camera, without sunglasses or heavy make-up.",
      "A face that is large in the frame and not covered by hands for long gives the cleanest result.",
      "Frames where the head turns past the usable angle stay as filmed.",
      "To change the hair and head shape too, use Headswap instead of a face swap.",
    ],
    faqHeading: "Questions",
    faq: [
      {
        q: "What is the best free AI face swap website for videos?",
        a: `It depends on what you need from the free tier. NanoPocket's ${FACESTUDIO_V_NAME} gives a new account ${SIGNUP_GRANT_CREDITS} credits (email, no card) for a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K with the original sound, in Fast or in ${FACESTUDIO_V_NEO_NAME}, a diffusion model that draws the face again in every frame. ${DF ? `Every account that has not bought credits also gets one ${DF_S}-second Fast video a day with no watermark; results made with the credits carry a moving watermark.` : "Free results carry a moving watermark."} If you need no sign-up at all, other sites offer that at lower resolution.`,
      },
      ...(DF
        ? [
            {
              q: "Can I make a free video face swap every day?",
              a: `Yes. Every account that has not bought credits gets one Fast video face swap a day, up to ${DF_S} seconds, with no watermark and at the video's own size (it is not enhanced), on top of the sign-up credits. With it you see 2 seconds of the same video enhanced to 1080p; enhancing the whole video costs the usual credits. The day resets at midnight Pacific time, and the site gives out up to ${DF_CAP} free videos a day in all.`,
            },
          ]
        : []),
      {
        q: "Is it really free, and do I need a card?",
        a: `The ${SIGNUP_GRANT_CREDITS} sign-up credits are free and need only an email, no card. They make about ${FREE_FAST_CLIPS} ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clips in Fast (at most ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} credits each at 1080p), fewer in Best quality, or one ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second whole-head swap, and the same balance also works in the photo tools. There is no subscription: after that you buy credits, which never expire.`,
      },
      {
        q: "Does the free video have a watermark?",
        a: DF
          ? `Not the daily free one: every account that has not bought credits gets one ${DF_S}-second Fast video a day with no watermark, at the video's own size. Videos made with the sign-up credits carry a slowly moving, semi-transparent NanoPocket mark; topping up credits once removes it from every video you make afterwards. Sign-up credits do not count as a top-up.`
          : "Yes: a slowly moving, semi-transparent NanoPocket mark. Topping up credits once removes it from every video you make afterwards. Sign-up credits do not count as a top-up.",
      },
      {
        q: "Can I swap a face in a 4K video?",
        a: "Yes. Every account, free ones included, can choose 1080p or 4K output, with the original sound kept. 4K is not an enlarged 1080p: every video is finished by our own enhancement model, which rebuilds skin pores, fine hair and edges at the output size, so how much real detail you get still depends on how sharp your clip and photo are. Choose 4K for a TV, a monitor or a projector; 1080p is enough for phones and social feeds. 4K costs twice the credits of 1080p.",
      },
      {
        q: "How long can the video be?",
        a: `Up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds on a free account and up to ${FULL} seconds after one top-up (whole-head swaps: ${FREE_VIDEO_HEAD_SWAP_SECONDS} and ${HEAD_FULL} seconds). A longer upload is not refused: the studio uses the first part, or the part you choose, and tells you which before you pay.`,
      },
      {
        q: "Can I change just one person in a video with several people?",
        a: "Yes. In Fast you click the person to change and everyone else stays as filmed. Best quality and Headswap change one person per video.",
      },
      {
        q: "What if the mouth no longer matches the words after the swap?",
        a: "Tick Mouth fix. A swap can blur the mouth or move it a beat late; Mouth fix checks each speaking part against the original video and redraws the mouth from the original sound where it no longer matches (SyncNet 3.5 after a head swap, 7.3 after the fix, 7.0 for the originals, on four test clips). It costs only the frames it changes, at least 20 credits, and checking a finished video is free. Details and clips: /fix-lip-sync-after-face-swap.",
      },
      {
        q: "What if the face flickers when the head turns, or the glasses look broken?",
        a: "Tick Glitch fix, an option of Fast for accounts that have added credits. It repairs flicker when the head turns, dark or light rims around the face, odd-looking eyes and broken lines of glasses, and keeps the background around the face as filmed. It adds 20% of the swap's credits, at least 10: 10 more for a 10-second 1080p clip, 30 more for a minute. If it cannot be used on your video, those credits come back. The face can look slightly less like your photo, so turn it on when you see glitches. Examples: /facestudio-v#glitchfix.",
      },
      {
        q: "Is there a free video face swap with no watermark and no time limit?",
        a: `${DF ? `Online, one a day: every account that has not bought credits gets one ${DF_S}-second Fast video a day with no watermark, at its own size; longer videos with no watermark, up to ${FULL} seconds, need one top-up.` : `Online, no: free clips here are ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds with a moving watermark, and one top-up removes the mark and allows up to ${FULL} seconds.`} With no limit at all, on a Windows PC with an NVIDIA graphics card, yes: our free desktop app Nano FaceSwap swaps faces in videos of any length with no watermark, in up to 4K, on your own computer, so nothing is uploaded. It needs a free NanoPocket account for the licence key. It uses an older, GAN-type model, so the online Best quality looks more like the photo. Download and details: /apps/nano-faceswap.`,
      },
      {
        q: "Face swap or head swap?",
        a: `A face swap changes the face and keeps the original hair and head shape; it runs up to ${FULL} seconds. A head swap (Headswap Fast or Headswap Best) changes the face, hair and head shape, up to ${HEAD_FULL} seconds.`,
      },
      {
        q: "Do I pay for a video that fails, and is there a subscription?",
        a: "No, and no. If a video fails or is cancelled, its credits go back to your balance automatically. Credits come in one-off packs with no subscription, each video shows its price before it starts, credits do not expire while your account exists, and automatic top-up stays off unless you turn it on.",
      },
      {
        q: "Does it work on side profiles, glasses and hands over the face?",
        a: `Mostly. On December 19, 2026 we re-tested ten hard stock clips on the live studio: full profiles, glasses with a hand in front, arms and sleeves across faces, smoke and coloured light. With the better of Fast and Best quality, ${HARD_BEST_OF_TWO_87} of the 10 became the new person in 87% of frames or more. Strong orange light with both hands at the face was the hardest. If one mode misses, try the other; the per-clip table is on the video face swap test results page.`,
      },
      VIDEO_FACE_LIKENESS_FAQ.en,
      PRIVACY_FAQ.en,
    ],
    consent: "Use a face only if you have the right to. The studio asks you to confirm it before a video starts.",
    more: "More:",
  },
  "pt-BR": {
    title: "Face Swap em Vídeo Grátis com IA: 1080p ou 4K, com Som",
    keywords: [
      "trocar rosto em vídeo grátis",
      "face swap vídeo grátis",
      "troca de rosto em vídeo online",
      "face swap em vídeo com ia",
      "melhor site para trocar rosto em vídeo",
      "face swap 4k",
    ],
    description: `Troque o rosto de uma pessoa num vídeo, no navegador. Grátis: ${SIGNUP_GRANT_CREDITS} créditos no cadastro (e-mail, sem cartão) fazem um clipe de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K, com o som original. Até ${FULL} segundos depois de uma recarga.`,
    h1: "Face swap em vídeo grátis com IA, em 1080p ou 4K",
    answer: `O ${FACESTUDIO_V_NAME} da NanoPocket troca o rosto de uma pessoa num vídeo pelo rosto de uma foto, no navegador, e mantém as outras pessoas, o fundo e o som original como foram filmados. Grátis: ${DF ? `toda conta que ainda não comprou créditos ganha uma troca de rosto em vídeo de ${DF_S} segundos por dia no Fast, sem marca d'água, no tamanho original do vídeo, e ` : ""}uma conta nova ${DF ? "também " : ""}recebe ${SIGNUP_GRANT_CREDITS} créditos no cadastro (e-mail, sem cartão), que fazem um clipe de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K, no modo Fast ou em Melhor qualidade (${FACESTUDIO_V_NEO_NAME}, nosso modelo de difusão para vídeo). ${DF ? "Os vídeos feitos com esses créditos têm" : "Os vídeos gratuitos têm"} uma marca d'água da NanoPocket em movimento e esperam atrás dos pagos; uma recarga remove a marca dos novos vídeos e libera clipes de até ${FULL} segundos. Um clipe de 10 segundos em 1080p no Fast custa cerca de ${FACESTUDIO_V_FAST_10S_CREDITS} créditos, e o preço aparece antes de o vídeo começar.`,
    cta: "Testar face swap em vídeo grátis",
    daily: {
      heading: "Grátis todo dia",
      figures: [
        { value: "1", label: "vídeo por dia" },
        { value: `${DF_S} s`, label: "troca de rosto Fast" },
        { value: "Sem", label: "marca d'água" },
      ],
      notes: `Para contas que ainda não compraram créditos, além dos créditos do cadastro. Só troca de rosto Fast, até ${DF_S} segundos, no tamanho original do vídeo: ele não é melhorado. Junto você vê 2 segundos do mesmo vídeo melhorado em 1080p, com marca d'água; melhorar o vídeo inteiro custa os créditos de sempre. O dia vai de meia-noite a meia-noite no horário do Pacífico, o vídeo não usado não se acumula, e o site dá até ${DF_CAP} por dia no total. Um vídeo que falha não gasta o do dia.`,
      cta: "Fazer o vídeo grátis de hoje",
    },
    firstClip: {
      heading: "Seus créditos grátis: comece pelo Fast",
      body: `Numa conta grátis, um clipe Fast de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p custa no máximo ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} créditos, então os ${SIGNUP_GRANT_CREDITS} créditos do cadastro fazem cerca de ${FREE_FAST_CLIPS} clipes no Fast: dá para testar alguns vídeos e fotos e ficar com o melhor. A Melhor qualidade (${FACESTUDIO_V_NEO_NAME}) custa mais, e uma troca da cabeça inteira de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos custa ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos no Headswap Fast ou ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} no Headswap Best, a maior parte dos créditos grátis num só clipe. O preço aparece antes de cada vídeo começar, e um vídeo que falha não custa nada.`,
    },
    topUp: {
      heading: `Uma recarga, a partir de ${STARTER_USD} (${STARTER_CREDITS} créditos), muda:`,
      points: [
        "Sem marca d'água nos vídeos novos",
        `Troca de rosto de até ${FULL} segundos, troca da cabeça inteira de até ${HEAD_FULL} segundos`,
        `Dá para cerca de ${STARTER_HEAD_CLIPS} trocas de cabeça de cinco segundos (Headswap Fast), ou o Neo, nossa qualidade mais alta`,
        "Seus vídeos passam à frente na fila e ficam guardados por 7 dias",
        "Sem assinatura; os créditos não expiram",
        `Pacotes maiores dão créditos de bônus: ${BONUS_PACKS}`,
      ],
      link: "Ver pacotes de créditos",
    },
    demoHeading: "Um clipe, antes e depois",
    demoBefore: "Clipe original (1280×720)",
    demoAfter: `Resultado do ${FACESTUDIO_V_NEO_NAME} (1080p)`,
    demoReference: "Foto de referência (gerada por IA)",
    demoCaption: `O rosto é desenhado de novo a partir da foto de referência em cada quadro; o sorriso, o movimento da cabeça, a luz e o ambiente vêm do clipe original. Este é o clipe 1 do nosso teste de detalhe de pele, feito com as mesmas configurações de um vídeo ${FACESTUDIO_V_NEO_NAME} normal.`,
    freeHeading: "O que é grátis, e o que muda com uma recarga",
    freeHead: { item: "", free: `Conta gratuita (${SIGNUP_GRANT_CREDITS} créditos do cadastro)`, paid: "Depois de uma recarga" },
    freeRows: [
      { item: "Cadastro", free: "E-mail, sem cartão", paid: "Pacotes de créditos, sem assinatura; os créditos não expiram" },
      { item: "Duração da troca de rosto", free: `Até ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos (Fast ou Melhor qualidade)`, paid: `Até ${FULL} segundos` },
      {
        item: "Duração da troca de cabeça",
        free: `${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos no Headswap Fast, ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} no Headswap Best)`,
        paid: `Até ${HEAD_FULL} segundos`,
      },
      { item: "Resolução", free: "1080p ou 4K (4K custa o dobro de créditos)", paid: "1080p ou 4K" },
      { item: "Som", free: "Som original mantido", paid: "Som original mantido" },
      ...(DF ? [{ item: "Todo dia", free: `1 vídeo Fast de até ${DF_S} segundos, sem marca d'água, no tamanho original`, paid: "Não incluído: os vídeos são pagos em créditos" }] : []),
      { item: "Marca d'água", free: DF ? "Nenhuma no vídeo grátis do dia; uma marca NanoPocket semitransparente em movimento nos vídeos feitos com créditos" : "Uma marca NanoPocket semitransparente em movimento", paid: "Nenhuma nos novos vídeos" },
      { item: "Fila", free: "Espera atrás das contas pagas", paid: "Primeiro da fila" },
      { item: "Vídeo pronto guardado por", free: "24 horas", paid: "7 dias" },
    ],
    modesHeading: "Qual modo para qual vídeo",
    modesHead: { mode: "Modo", changes: "O que muda", credits: "Créditos (1080p, uma pessoa)", note: "Bom saber" },
    modes: [
      {
        name: "Fast",
        href: "/facestudio-v",
        changes: "O rosto; o cabelo e o formato da cabeça ficam",
        credits: `Cerca de ${FACESTUDIO_V_FAST_10S_CREDITS} por 10 segundos, cerca de ${FAST_PER_MIN} por minuto`,
        note: `O mais rápido, cerca de 3 vezes mais rápido desde 22/12/2026; até ${FULL} segundos; troca uma pessoa escolhida num clipe com várias`,
      },
      {
        name: `Melhor qualidade (${FACESTUDIO_V_NEO_NAME})`,
        href: "/neo",
        changes: "O rosto, desenhado de novo em cada quadro",
        credits: "Mais que o Fast; o preço aparece antes de começar",
        note: `Mais parecido com a foto (${FACESTUDIO_V_NEO_LIKENESS.neo} contra ${FACESTUDIO_V_NEO_LIKENESS.before} antes, nos nossos clipes de teste); uma pessoa por vídeo; cerca de ${FACESTUDIO_V_NEO_TIME_10S} para um clipe de 10 segundos`,
      },
      {
        name: "Headswap Fast / Headswap Best",
        href: "/video-head-swap",
        changes: "A cabeça inteira: rosto, cabelo e formato da cabeça",
        credits: `${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} / ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} por um clipe de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos`,
        note: `Até ${HEAD_FULL} segundos; comparados em /video-head-swap`,
      },
    ],
    qualityHeading: "O vídeo grátis sai em 1080p ou só em 480p/720p?",
    quality: `Em 1080p ou 4K, também na conta grátis: o clipe grátis não é reduzido para 480p ou 720p, como em muitos face swaps de vídeo gratuitos. No nosso teste de detalhe de pele de 25/11/2026, os mesmos dois clipes passaram pelo ${FACESTUDIO_V_NEO_NAME} (1080p) e pelo face swap de vídeo grátis do Magic Hour (640×360, sem conta): o ${FACESTUDIO_V_NEO_NAME} manteve cerca de ${(SKIN.clip1.neo / SKIN.clip1.other).toFixed(0)} vezes mais detalhe de pele no primeiro clipe e cerca de ${(SKIN.clip2.neo / SKIN.clip2.other).toFixed(0)} vezes no segundo, medido no rosto no mesmo tamanho. A ferramenta grátis do Magic Hour não pede cadastro; a nossa pede um e-mail. Os clipes, o método e todos os números estão na página do teste.`,
    howHeading: "Como trocar o rosto num vídeo de graça",
    steps: [
      "Crie uma conta grátis na NanoPocket com seu e-mail (sem cartão). Os créditos do cadastro chegam na hora.",
      `Abra o ${FACESTUDIO_V_NAME} e envie o vídeo, depois uma foto nítida e de frente do novo rosto.`,
      "Se houver várias pessoas no clipe, clique na que vai mudar. Escolha Fast ou Melhor qualidade, e 1080p ou 4K.",
      `O preço aparece antes de começar. Numa conta gratuita o estúdio usa os primeiros ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos, ou o trecho que você escolher. Um vídeo que falha não custa nada.`,
      "Baixe o resultado quando ficar pronto; ele mantém o som original.",
    ],
    tipsHeading: "Dicas para um resultado natural",
    tips: [
      "Use uma foto nítida e bem iluminada, com o rosto virado para a câmera, sem óculos escuros nem maquiagem pesada.",
      "Um rosto grande no quadro e pouco coberto pelas mãos dá o resultado mais limpo.",
      "Os quadros em que a cabeça vira além do ângulo utilizável ficam como foram filmados.",
      "Para mudar também o cabelo e o formato da cabeça, use o Headswap em vez da troca de rosto.",
    ],
    faqHeading: "Perguntas",
    faq: [
      {
        q: "Qual é o melhor site para trocar rosto em vídeo grátis online?",
        a: `Depende do que você precisa do plano grátis. O ${FACESTUDIO_V_NAME} da NanoPocket dá a uma conta nova ${SIGNUP_GRANT_CREDITS} créditos (e-mail, sem cartão) para um clipe de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K com o som original, no Fast ou no ${FACESTUDIO_V_NEO_NAME}, um modelo de difusão que desenha o rosto de novo em cada quadro. ${DF ? `Toda conta que ainda não comprou créditos também ganha um vídeo Fast de ${DF_S} segundos por dia sem marca d'água; os resultados feitos com os créditos têm marca d'água em movimento.` : "Os resultados gratuitos têm marca d'água em movimento."} Se você não quer cadastro nenhum, outros sites oferecem isso em resolução menor.`,
      },
      ...(DF
        ? [
            {
              q: "Dá para fazer uma troca de rosto em vídeo grátis todo dia?",
              a: `Sim. Toda conta que ainda não comprou créditos ganha uma troca de rosto em vídeo Fast por dia, de até ${DF_S} segundos, sem marca d'água e no tamanho original do vídeo (sem melhoria), além dos créditos do cadastro. Junto você vê 2 segundos do mesmo vídeo melhorado em 1080p; melhorar o vídeo inteiro custa os créditos de sempre. O dia recomeça à meia-noite no horário do Pacífico, e o site dá até ${DF_CAP} vídeos grátis por dia no total.`,
            },
          ]
        : []),
      {
        q: "É grátis mesmo? Preciso de cartão?",
        a: `Os ${SIGNUP_GRANT_CREDITS} créditos do cadastro são grátis e pedem só um e-mail, sem cartão. Eles fazem cerca de ${FREE_FAST_CLIPS} clipes de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos no Fast (no máximo ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} créditos cada em 1080p), menos na Melhor qualidade, ou uma troca de cabeça de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos, e o mesmo saldo vale nas ferramentas de foto. Não há assinatura: depois você compra créditos, que não expiram.`,
      },
      {
        q: "O vídeo grátis tem marca d'água?",
        a: DF
          ? `O vídeo grátis do dia não: toda conta que ainda não comprou créditos ganha um vídeo Fast de ${DF_S} segundos por dia sem marca d'água, no tamanho original. Os vídeos feitos com os créditos do cadastro têm uma marca NanoPocket semitransparente que se move devagar; uma recarga remove a marca de todos os vídeos feitos depois. Os créditos do cadastro não contam como recarga.`
          : "Sim: uma marca NanoPocket semitransparente que se move devagar. Uma recarga remove a marca de todos os vídeos feitos depois. Os créditos do cadastro não contam como recarga.",
      },
      {
        q: "Dá para trocar o rosto num vídeo em 4K?",
        a: "Sim. Toda conta, inclusive a gratuita, pode escolher 1080p ou 4K. O 4K custa o dobro de créditos do 1080p.",
      },
      {
        q: "Qual a duração máxima do vídeo?",
        a: `Até ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos numa conta gratuita e até ${FULL} segundos depois de uma recarga (troca de cabeça: ${FREE_VIDEO_HEAD_SWAP_SECONDS} e ${HEAD_FULL} segundos). Um vídeo mais longo não é recusado: o estúdio usa o começo, ou o trecho que você escolher, e mostra qual antes de você pagar.`,
      },
      {
        q: "Dá para trocar só uma pessoa num vídeo com várias?",
        a: "Sim. No Fast você clica na pessoa que vai mudar e as outras ficam como foram filmadas. A Melhor qualidade e o Headswap trocam uma pessoa por vídeo.",
      },
      {
        q: "E se a boca deixar de acompanhar a fala depois da troca?",
        a: "Marque o Mouth fix. A troca pode borrar a boca ou atrasá-la em relação à fala; o Mouth fix compara cada trecho em que a pessoa fala com o vídeo original e redesenha a boca a partir do som original onde ela não bate mais (SyncNet 3,5 depois de uma troca de cabeça, 7,3 depois da correção, 7,0 nos originais, em quatro clipes de teste). Você paga só os quadros que ele muda, no mínimo 20 créditos, e verificar um vídeo pronto é grátis. Detalhes e clipes (em inglês): /fix-lip-sync-after-face-swap.",
      },
      {
        q: "E se o rosto piscar quando a cabeça vira, ou os óculos saírem quebrados?",
        a: "Marque a Correção de falhas (Glitch fix), uma opção do Fast para contas que já recarregaram créditos. Ela corrige a cintilação quando a cabeça vira, as bordas escuras ou claras em volta do rosto, olhos estranhos e as linhas quebradas dos óculos, e mantém o fundo em volta do rosto como foi filmado. Ela soma 20% aos créditos da troca, no mínimo 10: 10 a mais num clipe de 10 segundos em 1080p, 30 a mais num minuto. Se não puder ser usada no seu vídeo, esses créditos voltam. O rosto pode ficar um pouco menos parecido com a foto, então ligue quando vir falhas. Exemplo: /pt-BR/facestudio-v#glitchfix.",
      },
      {
        q: "Existe troca de rosto em vídeo grátis, sem marca d'água e sem limite de tempo?",
        a: `${DF ? `Online, um por dia: toda conta que ainda não comprou créditos ganha um vídeo Fast de ${DF_S} segundos por dia sem marca d'água, no tamanho original; vídeos mais longos sem marca, até ${FULL} segundos, pedem uma recarga.` : `Online, não: aqui o clipe grátis tem ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos com uma marca d'água em movimento, e uma recarga tira a marca e libera até ${FULL} segundos.`} Sem limite nenhum, num PC com Windows e placa de vídeo NVIDIA, sim: nosso app gratuito Nano FaceSwap troca rostos em vídeos de qualquer duração, sem marca d'água, em até 4K, no seu próprio computador, sem enviar nada. Ele pede uma conta NanoPocket grátis para a chave de licença. Usa um modelo mais antigo, do tipo GAN, então a qualidade Best online fica mais parecida com a foto. Download e detalhes: /pt-BR/apps/nano-faceswap.`,
      },
      {
        q: "Troca de rosto ou troca de cabeça?",
        a: `A troca de rosto muda o rosto e mantém o cabelo e o formato da cabeça originais; vai até ${FULL} segundos. A troca de cabeça (Headswap Fast ou Headswap Best) muda o rosto, o cabelo e o formato da cabeça, até ${HEAD_FULL} segundos.`,
      },
      {
        q: "Pago por um vídeo que falha? Tem assinatura?",
        a: "Não e não. Se um vídeo falha ou é cancelado, os créditos voltam ao seu saldo automaticamente. Os créditos vêm em pacotes avulsos, sem assinatura; cada vídeo mostra o preço antes de começar, os créditos não expiram enquanto a conta existir e a recarga automática fica desligada, a menos que você a ligue.",
      },
      {
        q: "Funciona com rosto de perfil, óculos e mãos na frente do rosto?",
        a: `Na maioria dos casos, sim. Em 19/12/2026 testamos de novo dez clipes difíceis no estúdio ao vivo: perfil completo, óculos com a mão na frente, braços e mangas cruzando o rosto, fumaça e luz colorida. Com o melhor entre Fast e Best quality, ${HARD_BEST_OF_TWO_87} dos 10 viraram a nova pessoa em 87% dos quadros ou mais. Luz laranja forte com as duas mãos no rosto foi o caso mais difícil. Se um modo errar, tente o outro.`,
      },
      VIDEO_FACE_LIKENESS_FAQ["pt-BR"],
      PRIVACY_FAQ["pt-BR"],
    ],
    consent: "Use um rosto só se você tiver o direito. O estúdio pede essa confirmação antes de o vídeo começar.",
    more: "Mais:",
  },
  "zh-CN": {
    title: `免费 AI 视频换脸网站：注册送 ${SIGNUP_GRANT_CREDITS} 积分，${FREE_VIDEO_FACE_SWAP_SECONDS} 秒视频 1080p/4K，保留原声`,
    keywords: ["AI视频换脸", "视频换脸免费", "在线视频换脸", "免费换脸网站", "AI换脸", "4K视频换脸"],
    description: `在浏览器里给视频换脸。免费：注册（邮箱即可，无需绑卡）送 ${SIGNUP_GRANT_CREDITS} 积分，可做 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒 1080p 或 4K 视频，保留原声；购买一次积分后最长 ${FULL} 秒。`,
    h1: "免费 AI 视频换脸，1080p 或 4K，在线直接用",
    answer: `NanoPocket 的 ${FACESTUDIO_V_NAME} 在浏览器里把视频中一个人的脸换成照片里的脸，其他人、背景和原声都保持原样。免费：${DF ? `每个还没买过积分的账号每天可免费做 1 段 ${DF_S} 秒的极速换脸视频，无水印，保持原视频尺寸；` : ""}新账号注册（邮箱即可，无需绑卡）${DF ? "另" : ""}送 ${SIGNUP_GRANT_CREDITS} 积分，可做 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒的 1080p 或 4K 视频，可选极速（Fast）或最佳画质（${FACESTUDIO_V_NEO_NAME}，我们自研的扩散视频模型）。${DF ? "用这些积分做的视频" : "免费视频"}带一个移动的 NanoPocket 水印，并排在付费任务之后；购买一次积分后，新视频不再有水印，最长 ${FULL} 秒。1080p 极速 10 秒约 ${FACESTUDIO_V_FAST_10S_CREDITS} 积分，开始前会先显示价格。`,
    cta: "免费试试视频换脸",
    daily: {
      heading: "每天免费",
      figures: [
        { value: "1", label: "每天一段" },
        { value: `${DF_S} 秒`, label: "极速换脸" },
        { value: "无", label: "水印" },
      ],
      notes: `只给还没买过积分的账号，和注册积分分开算。仅限极速换脸，最长 ${DF_S} 秒，保持原视频尺寸，不做增强。同时可以看到同一段视频增强到 1080p 后的 2 秒效果（带水印）；增强整段视频按平常的积分收费。按太平洋时间每天 0 点重置，当天没用不累积，全站每天最多 ${DF_CAP} 段。视频失败不占用当天的次数。`,
      cta: "做今天的免费视频",
    },
    firstClip: {
      heading: "免费积分怎么用：先用极速（Fast）",
      body: `免费账号做一段 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒的 1080p 极速视频，最多扣 ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} 积分，所以注册送的 ${SIGNUP_GRANT_CREDITS} 积分大约能做 ${FREE_FAST_CLIPS} 段：可以多试几个视频和照片，留下效果最好的。最佳画质（${FACESTUDIO_V_NEO_NAME}）更贵；${FREE_VIDEO_HEAD_SWAP_SECONDS} 秒的整头替换，Headswap Fast 要 ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} 积分，Headswap Best 要 ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} 积分，一段就用掉大半免费积分。每个视频开始前都会显示价格，失败不扣积分。`,
    },
    topUp: {
      heading: `充值一次（${STARTER_USD} 起，${STARTER_CREDITS} 积分）就能：`,
      points: [
        "新视频不再有水印",
        `视频换脸最长 ${FULL} 秒，整头替换最长 ${HEAD_FULL} 秒`,
        `够做大约 ${STARTER_HEAD_CLIPS} 段 5 秒的换头视频（Headswap Fast），或用最高画质的 Neo`,
        "你的视频优先排队，成品保留 7 天",
        "不是订阅，积分永不过期",
        `充得越多送得越多：${BONUS_PACKS}`,
      ],
      link: "查看积分包",
    },
    demoHeading: "同一段视频，换脸前后",
    demoBefore: "原视频（1280×720）",
    demoAfter: `${FACESTUDIO_V_NEO_NAME} 结果（1080p）`,
    demoReference: "参考照片（AI 生成）",
    demoCaption: `每一帧的脸都按参考照片重新画出；笑容、头部动作、光线和房间都来自原视频。这是我们皮肤细节测试的第 1 段，设置和普通的 ${FACESTUDIO_V_NEO_NAME} 视频相同。`,
    freeHeading: "免费能做什么，购买一次积分后有什么不同",
    freeHead: { item: "", free: `免费账号（注册送 ${SIGNUP_GRANT_CREDITS} 积分）`, paid: "购买一次积分后" },
    freeRows: [
      { item: "注册", free: "邮箱即可，无需绑卡", paid: "按包购买积分，不是订阅；积分不过期" },
      { item: "换脸视频长度", free: `最长 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒（极速或最佳画质）`, paid: `最长 ${FULL} 秒` },
      {
        item: "整头替换视频长度",
        free: `${FREE_VIDEO_HEAD_SWAP_SECONDS} 秒（Headswap Fast ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} 积分，Headswap Best ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} 积分）`,
        paid: `最长 ${HEAD_FULL} 秒`,
      },
      { item: "输出尺寸", free: "1080p 或 4K（4K 积分翻倍）", paid: "1080p 或 4K" },
      { item: "声音", free: "保留原声", paid: "保留原声" },
      ...(DF ? [{ item: "每天", free: `1 段最长 ${DF_S} 秒的极速视频，无水印，原尺寸`, paid: "不含：视频按积分付费" }] : []),
      { item: "水印", free: DF ? "每天的免费视频没有；用积分做的视频带一个移动的半透明 NanoPocket 标记" : "一个移动的半透明 NanoPocket 标记", paid: "新视频无水印" },
      { item: "排队", free: "排在付费账号之后", paid: "优先处理" },
      { item: "成片保存", free: "24 小时", paid: "7 天" },
    ],
    modesHeading: "什么视频用什么模式",
    modesHead: { mode: "模式", changes: "换什么", credits: "积分（1080p，一个人）", note: "说明" },
    modes: [
      {
        name: "极速（Fast）",
        href: "/facestudio-v",
        changes: "只换脸，头发和头型不变",
        credits: `10 秒约 ${FACESTUDIO_V_FAST_10S_CREDITS}，每分钟约 ${FAST_PER_MIN}`,
        note: `最快，2026 年 12 月 22 日起提速约 3 倍；最长 ${FULL} 秒；多人视频里可以只换选中的一个人`,
      },
      {
        name: `最佳画质（${FACESTUDIO_V_NEO_NAME}）`,
        href: "/neo",
        changes: "脸在每一帧重新画出",
        credits: "比极速贵，开始前显示价格",
        note: `和照片最像（测试视频上 ${FACESTUDIO_V_NEO_LIKENESS.neo}，换脸前 ${FACESTUDIO_V_NEO_LIKENESS.before}）；每个视频换一个人；10 秒视频约 ${FACESTUDIO_V_NEO_TIME_10S}`,
      },
      {
        name: "Headswap Fast / Headswap Best",
        href: "/video-head-swap",
        changes: "整个头：脸、头发和头型",
        credits: `${FREE_VIDEO_HEAD_SWAP_SECONDS} 秒视频 ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} / ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS}`,
        note: `最长 ${HEAD_FULL} 秒；两种模式的对比见 /video-head-swap`,
      },
    ],
    qualityHeading: "免费视频是 1080p，还是只有 480p/720p？",
    quality: `1080p 或 4K，免费账号也一样：免费视频不会被压到 480p 或 720p（很多免费视频换脸只给这个画质）。在 2026-11-25 的皮肤细节测试里，同样两段视频分别用 ${FACESTUDIO_V_NEO_NAME}（1080p）和 Magic Hour 的免费视频换脸（640×360，无需账号）处理，在相同大小的脸部区域测量：${FACESTUDIO_V_NEO_NAME} 保留的皮肤细节，第一段约是对方的 ${(SKIN.clip1.neo / SKIN.clip1.other).toFixed(0)} 倍，第二段约 ${(SKIN.clip2.neo / SKIN.clip2.other).toFixed(0)} 倍。Magic Hour 的免费工具不用注册，我们的需要邮箱注册。视频、方法和全部数字都在测试页上。`,
    howHeading: "怎么免费给视频换脸",
    steps: [
      "用邮箱注册一个免费 NanoPocket 账号（无需绑卡），注册积分立即到账。",
      `打开 ${FACESTUDIO_V_NAME}，上传视频，再上传一张清晰的正脸照片。`,
      "视频里有多个人时，点选要换的那个人。选择极速或最佳画质，以及 1080p 或 4K。",
      `开始前会显示价格。免费账号会用视频的前 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒，或你选的那一段。失败的视频不扣积分。`,
      "完成后下载，保留原声。",
    ],
    tipsHeading: "让结果更自然的小技巧",
    tips: [
      "用清晰、光线均匀、正对镜头的脸部照片，不戴墨镜，不要浓妆。",
      "视频里脸大一些、不长时间被手挡住，效果最干净。",
      "头转到侧面超过可用角度的画面会保持原样。",
      "想连头发和头型一起换，请用 Headswap，而不是换脸。",
    ],
    faqHeading: "常见问题",
    faq: [
      {
        q: "免费的 AI 视频换脸网站哪个好？",
        a: `要看你需要免费版给什么。NanoPocket 的 ${FACESTUDIO_V_NAME} 给新账号 ${SIGNUP_GRANT_CREDITS} 积分（邮箱注册，无需绑卡），可做 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒 1080p 或 4K 视频并保留原声，可选极速或 ${FACESTUDIO_V_NEO_NAME}（一个逐帧重画人脸的扩散模型）。${DF ? `每个还没买过积分的账号每天还能免费做 1 段 ${DF_S} 秒的极速视频，无水印；用积分做的结果带移动水印。` : "免费结果带移动水印。"}如果你完全不想注册，有些网站可以，但分辨率更低。`,
      },
      ...(DF
        ? [
            {
              q: "每天都能免费做一次视频换脸吗？",
              a: `能。每个还没买过积分的账号每天可免费做 1 段极速换脸视频，最长 ${DF_S} 秒，无水印，保持原视频尺寸（不做增强），和注册积分分开算。同时可以看到同一段视频增强到 1080p 后的 2 秒效果；增强整段视频按平常的积分收费。按太平洋时间每天 0 点重置，全站每天最多 ${DF_CAP} 段免费视频。`,
            },
          ]
        : []),
      {
        q: "真的免费吗？要绑卡吗？",
        a: `注册送的 ${SIGNUP_GRANT_CREDITS} 积分免费，只要邮箱，不用绑卡。它们大约能做 ${FREE_FAST_CLIPS} 段 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒的极速视频（1080p 每段最多 ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} 积分），最佳画质能做的少一些，或做一段 ${FREE_VIDEO_HEAD_SWAP_SECONDS} 秒的整头替换；同一份余额也能用在照片工具里。没有订阅：之后按包购买积分，积分不过期。`,
      },
      {
        q: "免费视频有水印吗？",
        a: DF
          ? `每天的免费视频没有：每个还没买过积分的账号每天可做 1 段 ${DF_S} 秒的极速视频，无水印，保持原尺寸。用注册积分做的视频带一个缓慢移动的半透明 NanoPocket 标记；购买一次积分后，之后做的所有视频都不再有水印。注册送的积分不算购买。`
          : "有：一个缓慢移动的半透明 NanoPocket 标记。购买一次积分后，之后做的所有视频都不再有水印。注册送的积分不算购买。",
      },
      {
        q: "能给 4K 视频换脸吗？",
        a: "能。所有账号，包括免费账号，都可以选 1080p 或 4K 输出。4K 的积分是 1080p 的两倍。",
      },
      {
        q: "视频最长多长？",
        a: `免费账号最长 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒，购买一次积分后最长 ${FULL} 秒（整头替换：${FREE_VIDEO_HEAD_SWAP_SECONDS} 秒和 ${HEAD_FULL} 秒）。上传更长的视频不会被拒绝：工作室会用开头一段或你选的一段，付费前会告诉你用哪一段。`,
      },
      {
        q: "多人视频里能只换一个人吗？",
        a: "能。在极速模式里点选要换的人，其他人保持原样。最佳画质和 Headswap 每个视频换一个人。",
      },
      {
        q: "换脸后嘴型和说话对不上怎么办？",
        a: "勾选 Mouth fix（嘴型修复）。换脸可能让嘴部模糊或慢半拍；Mouth fix 会逐段对照原视频，在嘴型和声音对不上的地方按原声重画嘴部（四段测试视频上，换头后 SyncNet 3.5，修复后 7.3，原视频 7.0）。只按它改动的帧收费，最少 20 积分，检查一个已完成的视频免费。详情和视频（英文）：/fix-lip-sync-after-face-swap。",
      },
      {
        q: "转头时脸闪烁、眼镜断线怎么办？",
        a: "勾选“瑕疵修复”（Glitch fix），这是 Fast 模式的选项，充值过积分的账户可用。它修复转头时的闪烁、脸部边缘的暗边或白边、不自然的眼睛和断开的眼镜线，并让脸周围的背景保持原样。费用是这次换脸积分的 20%，最少 10 积分：1080p 的 10 秒视频多 10 积分，1 分钟多 30 积分。如果你的视频用不上，这部分积分会退回。脸可能会稍微不那么像照片，所以看到瑕疵时再打开。示例：/zh-CN/facestudio-v#glitchfix。",
      },
      {
        q: "有没有免费、无水印、不限时长的视频换脸？",
        a: `${DF ? `在线版每天一段：每个还没买过积分的账号每天可免费做 1 段 ${DF_S} 秒的极速视频，无水印，保持原尺寸；更长的无水印视频（最长 ${FULL} 秒）需要充值一次。` : `在线版没有：这里免费视频是 ${FREE_VIDEO_FACE_SWAP_SECONDS} 秒、带移动水印，充值一次后去掉水印、最长 ${FULL} 秒。`}完全不限的话，如果你用的是装了 NVIDIA 显卡的 Windows 电脑，有：我们的免费桌面软件 Nano FaceSwap 能给任意时长的视频换脸，无水印，最高 4K，在你自己的电脑上运行，不上传任何文件。需要一个免费 NanoPocket 账号来拿授权码。它用的是较早的 GAN 类模型，所以和照片的相似度不如在线版的 Best 画质。下载和说明：/zh-CN/apps/nano-faceswap。`,
      },
      {
        q: "换脸还是换头？",
        a: `换脸只换脸，保留原来的头发和头型，最长 ${FULL} 秒。换头（Headswap Fast 或 Headswap Best）连脸、头发和头型一起换，最长 ${HEAD_FULL} 秒。`,
      },
      {
        q: "视频生成失败要扣额度吗？需要订阅吗？",
        a: "都不用。视频生成失败或被取消，额度会自动退回账户。额度按包一次性购买，没有订阅；每段视频开始前都会显示价格；账户存在期间额度不会过期；自动充值默认关闭，除非你自己打开。",
      },
      {
        q: "侧脸、戴眼镜、手挡脸也能换吗？",
        a: `大多数可以。2026 年 12 月 19 日我们在正式工作室重测了 10 段难拍的素材：完全侧脸、戴眼镜加手挡脸、手臂和袖子扫过脸、烟雾和彩色灯光。Fast 和 Best quality 两种模式取较好的那个，10 段里有 ${HARD_BEST_OF_TWO_87} 段在 87% 以上的画面里换成了新的人。最难的是橙色强光下双手捧脸。一种模式没换好时，换另一种试试。`,
      },
      VIDEO_FACE_LIKENESS_FAQ["zh-CN"],
      PRIVACY_FAQ["zh-CN"],
    ],
    consent: "只在你有权使用这张脸时使用。视频开始前，工作室会要求你确认。",
    more: "更多：",
  },
};
