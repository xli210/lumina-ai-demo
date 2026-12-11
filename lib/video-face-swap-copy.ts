/**
 * /video-face-swap and /pt-BR/video-face-swap: one page that answers "what is the best free AI face swap website for
 * videos?". On 2026-12-04 that question (in English and in Portuguese) was put to ChatGPT, Gemini, Google AI Mode and
 * Bing Copilot Search, logged out, and none of the 8 answers named NanoPocket, although video is most of what buyers
 * pay for. The answers picked tools that write their free limits as numbers ("5 a day, 10 seconds, 480p") and say
 * whether a sign-up is needed, so this page states ours the same way, first, and honestly (an email sign-up is needed).
 *
 * Every figure comes from the constants the studio and the other pages use (lib/free-tier.ts, lib/facestudio-v.ts).
 * The skin figures are the two video clips of /data/face-swap-skin-test (2026-11-25); re-run that test before changing them.
 */
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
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

export const VIDEO_FACE_SWAP_PATH = "/video-face-swap";
export const VIDEO_FACE_SWAP_MODIFIED = "2026-12-11";

/** The languages this page exists in: English at /video-face-swap, Portuguese at /pt-BR/video-face-swap (TRANSLATED_PAGES). */
export const VIDEO_FACE_SWAP_LANGS = ["en", "pt-BR"] as const;
export type VideoFaceSwapLang = (typeof VIDEO_FACE_SWAP_LANGS)[number];

const FULL = FACESTUDIO_V_MAX_SECONDS.full;
const HEAD_FULL = FACESTUDIO_V_MAX_SECONDS.head;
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
  firstClip: { heading: string; body: string };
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
    answer: `NanoPocket's ${FACESTUDIO_V_NAME} replaces one person's face in a video with the face from a photo, in the browser, and keeps everyone else, the background and the original sound as filmed. Free: a new account gets ${SIGNUP_GRANT_CREDITS} credits on sign-up (email, no card), which make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K, in Fast or in Best quality (${FACESTUDIO_V_NEO_NAME}, our diffusion video model). Free videos carry a moving NanoPocket watermark and wait behind paid ones; one top-up removes the watermark from new videos and allows clips up to ${FULL} seconds. A 10-second 1080p clip in Fast is about ${FACESTUDIO_V_FAST_10S_CREDITS} credits, and every price is shown before the video starts.`,
    cta: "Try a free video face swap",
    firstClip: {
      heading: "Your free credits: start with Fast",
      body: `On a free account a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second Fast clip in 1080p costs at most ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} credits, so the ${SIGNUP_GRANT_CREDITS} sign-up credits make about ${FREE_FAST_CLIPS} Fast clips: enough to try a few videos and photos and keep the best. Best quality (${FACESTUDIO_V_NEO_NAME}) costs more, and a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second whole-head swap is ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits with Headswap Fast or ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} with Headswap Best, most of the free credits in one clip. The price is shown before every video starts, and a video that fails costs nothing.`,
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
      { item: "Watermark", free: "A moving, semi-transparent NanoPocket mark", paid: "None on new videos" },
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
        note: `The quickest, up to ${FULL} seconds; can change one chosen person in a clip with several people`,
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
    qualityHeading: "Quality: what free tools usually give you",
    quality: `Many free video face swaps return 480p to 720p. In our skin-detail test of 2026-11-25, the same two clips went through ${FACESTUDIO_V_NEO_NAME} (1080p) and through Magic Hour's free video face swap (640×360, no account): ${FACESTUDIO_V_NEO_NAME} kept about ${(SKIN.clip1.neo / SKIN.clip1.other).toFixed(0)} times the skin detail on the first clip and about ${(SKIN.clip2.neo / SKIN.clip2.other).toFixed(0)} times on the second, measured on the face at the same size. Magic Hour's free tool needs no sign-up; ours needs an email. The clips, the method and every number are on the test page.`,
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
        a: `It depends on what you need from the free tier. NanoPocket's ${FACESTUDIO_V_NAME} gives a new account ${SIGNUP_GRANT_CREDITS} credits (email, no card) for a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K with the original sound, in Fast or in ${FACESTUDIO_V_NEO_NAME}, a diffusion model that draws the face again in every frame. Free results carry a moving watermark. If you need no sign-up at all, other sites offer that at lower resolution.`,
      },
      {
        q: "Is it really free, and do I need a card?",
        a: `The ${SIGNUP_GRANT_CREDITS} sign-up credits are free and need only an email, no card. They make about ${FREE_FAST_CLIPS} ${FREE_VIDEO_FACE_SWAP_SECONDS}-second clips in Fast (at most ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} credits each at 1080p), fewer in Best quality, or one ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second whole-head swap, and the same balance also works in the photo tools. There is no subscription: after that you buy credits, which never expire.`,
      },
      {
        q: "Does the free video have a watermark?",
        a: "Yes: a slowly moving, semi-transparent NanoPocket mark. Topping up credits once removes it from every video you make afterwards. Sign-up credits do not count as a top-up.",
      },
      {
        q: "Can I swap a face in a 4K video?",
        a: "Yes. Every account, free ones included, can choose 1080p or 4K output. 4K costs twice the credits of 1080p.",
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
        q: "Face swap or head swap?",
        a: `A face swap changes the face and keeps the original hair and head shape; it runs up to ${FULL} seconds. A head swap (Headswap Fast or Headswap Best) changes the face, hair and head shape, up to ${HEAD_FULL} seconds.`,
      },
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
    answer: `O ${FACESTUDIO_V_NAME} da NanoPocket troca o rosto de uma pessoa num vídeo pelo rosto de uma foto, no navegador, e mantém as outras pessoas, o fundo e o som original como foram filmados. Grátis: uma conta nova recebe ${SIGNUP_GRANT_CREDITS} créditos no cadastro (e-mail, sem cartão), que fazem um clipe de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K, no modo Fast ou em Melhor qualidade (${FACESTUDIO_V_NEO_NAME}, nosso modelo de difusão para vídeo). Os vídeos gratuitos têm uma marca d'água da NanoPocket em movimento e esperam atrás dos pagos; uma recarga remove a marca dos novos vídeos e libera clipes de até ${FULL} segundos. Um clipe de 10 segundos em 1080p no Fast custa cerca de ${FACESTUDIO_V_FAST_10S_CREDITS} créditos, e o preço aparece antes de o vídeo começar.`,
    cta: "Testar face swap em vídeo grátis",
    firstClip: {
      heading: "Seus créditos grátis: comece pelo Fast",
      body: `Numa conta grátis, um clipe Fast de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p custa no máximo ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} créditos, então os ${SIGNUP_GRANT_CREDITS} créditos do cadastro fazem cerca de ${FREE_FAST_CLIPS} clipes no Fast: dá para testar alguns vídeos e fotos e ficar com o melhor. A Melhor qualidade (${FACESTUDIO_V_NEO_NAME}) custa mais, e uma troca da cabeça inteira de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos custa ${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} créditos no Headswap Fast ou ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} no Headswap Best, a maior parte dos créditos grátis num só clipe. O preço aparece antes de cada vídeo começar, e um vídeo que falha não custa nada.`,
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
      { item: "Marca d'água", free: "Uma marca NanoPocket semitransparente em movimento", paid: "Nenhuma nos novos vídeos" },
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
        note: `O mais rápido, até ${FULL} segundos; troca uma pessoa escolhida num clipe com várias`,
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
    qualityHeading: "Qualidade: o que as ferramentas grátis costumam entregar",
    quality: `Muitos face swaps de vídeo gratuitos entregam 480p a 720p. No nosso teste de detalhe de pele de 25/11/2026, os mesmos dois clipes passaram pelo ${FACESTUDIO_V_NEO_NAME} (1080p) e pelo face swap de vídeo grátis do Magic Hour (640×360, sem conta): o ${FACESTUDIO_V_NEO_NAME} manteve cerca de ${(SKIN.clip1.neo / SKIN.clip1.other).toFixed(0)} vezes mais detalhe de pele no primeiro clipe e cerca de ${(SKIN.clip2.neo / SKIN.clip2.other).toFixed(0)} vezes no segundo, medido no rosto no mesmo tamanho. A ferramenta grátis do Magic Hour não pede cadastro; a nossa pede um e-mail. Os clipes, o método e todos os números estão na página do teste.`,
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
        a: `Depende do que você precisa do plano grátis. O ${FACESTUDIO_V_NAME} da NanoPocket dá a uma conta nova ${SIGNUP_GRANT_CREDITS} créditos (e-mail, sem cartão) para um clipe de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K com o som original, no Fast ou no ${FACESTUDIO_V_NEO_NAME}, um modelo de difusão que desenha o rosto de novo em cada quadro. Os resultados gratuitos têm marca d'água em movimento. Se você não quer cadastro nenhum, outros sites oferecem isso em resolução menor.`,
      },
      {
        q: "É grátis mesmo? Preciso de cartão?",
        a: `Os ${SIGNUP_GRANT_CREDITS} créditos do cadastro são grátis e pedem só um e-mail, sem cartão. Eles fazem cerca de ${FREE_FAST_CLIPS} clipes de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos no Fast (no máximo ${FREE_VIDEO_FACE_SWAP_FAST_MAX_CREDITS} créditos cada em 1080p), menos na Melhor qualidade, ou uma troca de cabeça de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos, e o mesmo saldo vale nas ferramentas de foto. Não há assinatura: depois você compra créditos, que não expiram.`,
      },
      {
        q: "O vídeo grátis tem marca d'água?",
        a: "Sim: uma marca NanoPocket semitransparente que se move devagar. Uma recarga remove a marca de todos os vídeos feitos depois. Os créditos do cadastro não contam como recarga.",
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
        q: "Troca de rosto ou troca de cabeça?",
        a: `A troca de rosto muda o rosto e mantém o cabelo e o formato da cabeça originais; vai até ${FULL} segundos. A troca de cabeça (Headswap Fast ou Headswap Best) muda o rosto, o cabelo e o formato da cabeça, até ${HEAD_FULL} segundos.`,
      },
    ],
    consent: "Use um rosto só se você tiver o direito. O estúdio pede essa confirmação antes de o vídeo começar.",
    more: "Mais:",
  },
};
