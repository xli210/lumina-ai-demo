/**
 * /best-free-face-swap and /pt-BR/best-free-face-swap: "which site swaps faces online for free?", with the
 * free terms of the sites ChatGPT named for that question on 2026-11-19 (Magic Hour, Remaker, PixNova,
 * Vidnoz) next to ours. ChatGPT sign-ups landing on /pt-BR and /face-swap fell from ~30 to under 10 a day
 * from 2026-11-13, and its Portuguese answer that day ranked those four on "free swaps a day", "no sign-up"
 * and "no watermark".
 *
 * Rivals' figures are only what their own pages said when read on RIVALS_READ (sources in RIVALS[].sources);
 * a figure their pages did not state is left out, not guessed. Where they beat us (no sign-up, no watermark
 * on free photos, a daily allowance) the page says so. Re-read their pages before changing a figure.
 * Our figures come from the constants the tools charge with (lib/free-tier.ts).
 * Re-read 2026-11-28: every figure the same except Magic Hour's free video or GIF swaps, now 3 a day (were 3 in total).
 * Re-read 2026-12-31: Magic Hour's guest video previews are now up to 640 px on the longer side and the first 10 seconds
 * (was 480p), its credit packs never expire, and its head swap shares 3 free edits a day with other image tools;
 * Remaker sells credit packs only, valid indefinitely; Vidnoz's free plan downloads 720p (1080p paid) and its credits
 * do not carry over. PixNova unchanged. Group photos: FaceSwap Pro (launched 2026-12-22) takes up to 20 people.
 */
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { DAILY_FREE_DEFAULT_CAP, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_MAX_PEOPLE, FACESWAP_PRO_NAME } from "@/lib/faceswap-pro";
import { VIDEO_DAILY_FREE_PUBLIC as DF, VIDEO_DAILY_FREE_SECONDS as DF_S } from "@/lib/facestudio-v-daily-free-rules";
import {
  FREE_VIDEO_FACE_SWAP_SECONDS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
  PHOTO_FACE_SWAP_MAX_SIZE,
} from "@/lib/free-tier";

export const BEST_FREE_PATH = "/best-free-face-swap";
export const BEST_FREE_MODIFIED = "2026-12-31";
/** The day the rivals' own pages were read for the figures below. */
export const RIVALS_READ = "2026-12-31";

const PHOTO_SWAPS = Math.floor(SIGNUP_GRANT_CREDITS / FACE_SWAP_CREDITS);
const HEAD_SWAPS = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);
const FSP_FACES = Math.floor(SIGNUP_GRANT_CREDITS / FACESWAP_PRO_CREDITS_PER_FACE);

type Lang = "en" | "pt-BR";

export interface SiteRow {
  name: string;
  url: string;
  /** Pages the figures were read from. */
  sources: string[];
  free: Record<Lang, string>;
  signUp: Record<Lang, string>;
  watermark: Record<Lang, string>;
  quality: Record<Lang, string>;
  faces: Record<Lang, string>;
  paid: Record<Lang, string>;
}

const NS: Record<Lang, string> = { en: "Not stated on its pages", "pt-BR": "Não informado nas páginas" };

export const RIVALS: SiteRow[] = [
  {
    name: "Magic Hour",
    url: "https://magichour.ai/products/face-swap",
    sources: ["https://magichour.ai/products/face-swap", "https://magichour.ai/products/face-swap/video", "https://magichour.ai/products/head-swap", "https://magichour.ai/pricing"],
    free: {
      en: "5 photo swaps a day; 3 video or GIF swaps a day",
      "pt-BR": "5 trocas de foto por dia; 3 trocas de vídeo ou GIF por dia",
    },
    signUp: { en: "Not needed to try", "pt-BR": "Não precisa para testar" },
    watermark: { en: "None on photos; yes on free videos", "pt-BR": "Nenhuma nas fotos; sim nos vídeos grátis" },
    quality: { en: "Guest video previews up to 640 px on the longer side, first 10 seconds", "pt-BR": "Prévias de vídeo sem conta até 640 px no lado maior, primeiros 10 segundos" },
    faces: { en: "Up to 3 faces free", "pt-BR": "Até 3 rostos grátis" },
    paid: { en: "Subscription plans, plus credit packs that never expire", "pt-BR": "Planos por assinatura e pacotes de créditos que não expiram" },
  },
  {
    name: "Remaker AI",
    url: "https://remaker.ai/face-swap-free/",
    sources: ["https://remaker.ai/face-swap-free/", "https://remaker.ai/"],
    free: { en: "Free credits; the amount is not stated", "pt-BR": "Créditos grátis; a quantidade não é informada" },
    signUp: { en: "Not needed for photo swaps", "pt-BR": "Não precisa para trocar fotos" },
    watermark: { en: "None on photos", "pt-BR": "Nenhuma nas fotos" },
    quality: NS,
    faces: { en: "A separate multi-face tool", "pt-BR": "Ferramenta separada para vários rostos" },
    paid: { en: "Credit packs, no subscription, credits never expire", "pt-BR": "Pacotes de créditos, sem assinatura, créditos não expiram" },
  },
  {
    name: "PixNova",
    url: "https://pixnova.ai/ai-face-swap/",
    sources: ["https://pixnova.ai/ai-face-swap/", "https://pixnova.ai/pricing"],
    free: { en: "Daily free credits that do not carry over; the amount is not stated", "pt-BR": "Créditos grátis diários que não acumulam; a quantidade não é informada" },
    signUp: { en: "Not needed to try", "pt-BR": "Não precisa para testar" },
    watermark: { en: "None, per its page", "pt-BR": "Nenhuma, segundo a página" },
    quality: { en: "2K is a premium feature", "pt-BR": "2K é recurso premium" },
    faces: { en: "Up to 5 faces", "pt-BR": "Até 5 rostos" },
    paid: { en: "Credit packs, no subscription, credits never expire", "pt-BR": "Pacotes de créditos, sem assinatura, créditos não expiram" },
  },
  {
    name: "Vidnoz",
    url: "https://www.vidnoz.com/face-swap.html",
    sources: ["https://www.vidnoz.com/face-swap.html", "https://www.vidnoz.com/pricing.html"],
    free: { en: "\"Daily free usage\"; no number given", "pt-BR": "\"Uso grátis diário\"; sem número informado" },
    signUp: NS,
    watermark: { en: "\"No watermarks\" is listed as a paid benefit", "pt-BR": "\"Sem marca d'água\" aparece como vantagem paga" },
    quality: { en: "Free plan downloads in 720p; 1080p is paid", "pt-BR": "Plano grátis baixa em 720p; 1080p é pago" },
    faces: { en: "A multiple-face mode", "pt-BR": "Modo para vários rostos" },
    paid: { en: "Subscription plans; unused credits do not carry over", "pt-BR": "Planos por assinatura; créditos não usados não passam para o mês seguinte" },
  },
];

export const NANOPOCKET_ROW: SiteRow = {
  name: "NanoPocket",
  url: "/face-swap",
  sources: [],
  free: {
    en: `1 photo face swap every day (one face)${DF ? ` and 1 Fast video face swap of up to ${DF_S} seconds every day, with no watermark` : ""}, plus ${SIGNUP_GRANT_CREDITS} credits once on sign-up: ${PHOTO_SWAPS} more photo face swaps, or ${HEAD_SWAPS} photo head swaps, or a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second video face swap`,
    "pt-BR": `1 troca de rosto em foto todo dia (um rosto)${DF ? ` e 1 troca de rosto em vídeo Fast de até ${DF_S} segundos todo dia, sem marca d'água` : ""}, mais ${SIGNUP_GRANT_CREDITS} créditos uma vez no cadastro: mais ${PHOTO_SWAPS} trocas de rosto em foto, ou ${HEAD_SWAPS} trocas de cabeça em foto, ou uma troca de rosto em vídeo de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos`,
  },
  signUp: { en: "Needed (email, no card)", "pt-BR": "Precisa (e-mail, sem cartão)" },
  watermark: {
    en: DF
      ? "None on FaceStudio photo face swaps (a small nanopocket.ai mark in one corner) or on the daily free video; yes on videos made with the sign-up credits, on FaceSwap Pro and on HeadSwap Pro, until the first top-up"
      : "No watermark across FaceStudio photo face swaps, only a small nanopocket.ai mark in one corner; a watermark on free videos, FaceSwap Pro and HeadSwap Pro, until the first top-up",
    "pt-BR": DF
      ? "Nenhuma nas trocas de rosto em foto do FaceStudio (uma pequena marca nanopocket.ai num canto) nem no vídeo grátis do dia; sim nos vídeos feitos com os créditos do cadastro, no FaceSwap Pro e no HeadSwap Pro, até a primeira recarga"
      : "Sem marca d'água sobre as trocas de rosto em foto do FaceStudio, só uma pequena marca nanopocket.ai num canto; marca d'água nos vídeos grátis, no FaceSwap Pro e no HeadSwap Pro, até a primeira recarga",
  },
  quality: {
    en: `Free photo face swaps up to ${FREE_PHOTO_MAX_SIDE} px (full resolution up to ${PHOTO_FACE_SWAP_MAX_SIZE} after a first top-up); free videos in 1080p or 4K`,
    "pt-BR": `Trocas de rosto grátis em foto até ${FREE_PHOTO_MAX_SIDE} px (resolução total até ${PHOTO_FACE_SWAP_MAX_SIZE} depois da primeira recarga); vídeos grátis em 1080p ou 4K`,
  },
  faces: { en: `Up to ${FACESTUDIO_MAX_FACES} faces in one photo with FaceStudio; up to ${FACESWAP_PRO_MAX_PEOPLE} people with FaceSwap Pro (${FACESWAP_PRO_CREDITS_PER_FACE} credits a face)`, "pt-BR": `Até ${FACESTUDIO_MAX_FACES} rostos numa foto com o FaceStudio; até ${FACESWAP_PRO_MAX_PEOPLE} pessoas com o FaceSwap Pro (${FACESWAP_PRO_CREDITS_PER_FACE} créditos por rosto)` },
  paid: { en: "Credit packs, no subscription, credits never expire", "pt-BR": "Pacotes de créditos, sem assinatura, créditos não expiram" },
};

/**
 * The free Windows app (lib/products.ts nano-faceswap, priceInCents 0): no allowance, no clip cap, no watermark,
 * but a free account is needed to claim its licence key (app/api/license/claim), and it needs an NVIDIA GPU with
 * 6 GB or more. Output keeps the input resolution, up to 4K (owner, 2026-11-19: it is not a 128-pixel model).
 */
export const DESKTOP_ROW: SiteRow = {
  name: "Nano FaceSwap (free Windows app, by NanoPocket)",
  url: "/apps/nano-faceswap",
  sources: [],
  free: {
    en: "Free app: unlimited photo and video swaps, no daily cap, no clip-length cap",
    "pt-BR": "App grátis: trocas ilimitadas de foto e vídeo, sem limite por dia nem de duração",
  },
  signUp: {
    en: "A free account to get the free licence key, then it runs offline",
    "pt-BR": "Uma conta grátis para pegar a chave de licença grátis; depois funciona offline",
  },
  watermark: { en: "None", "pt-BR": "Nenhuma" },
  quality: {
    en: "HD: keeps your photo's or video's resolution, up to 4K",
    "pt-BR": "HD: mantém a resolução da foto ou do vídeo, até 4K",
  },
  faces: { en: "Up to 6 faces in one photo or video", "pt-BR": "Até 6 rostos numa foto ou vídeo" },
  paid: {
    en: "Nothing to pay; needs Windows 10/11 and an NVIDIA GPU with 6 GB or more",
    "pt-BR": "Nada a pagar; precisa de Windows 10/11 e placa NVIDIA com 6 GB ou mais",
  },
};

export interface BestFreeCopy {
  title: string;
  description: string;
  h1: string;
  answer: string;
  cta: string;
  tableHeading: string;
  head: { site: string; free: string; signUp: string; watermark: string; quality: string; faces: string; paid: string };
  tableNote: string;
  pickHeading: string;
  picks: { term: string; text: string }[];
  honestHeading: string;
  honest: string[];
  faqHeading: string;
  faq: { q: string; a: string }[];
  sourcesHeading: string;
  sourcesNote: string;
  consent: string;
}

export const BEST_FREE_COPY: Record<Lang, BestFreeCopy> = {
  en: {
    title: "Best Free Face Swap Sites and Apps: Free Limits Compared",
    description: `Magic Hour, Remaker, PixNova, Vidnoz, NanoPocket and its free unlimited Windows app side by side: free swaps, sign-up, watermark, resolution and how many faces, from each site's own pages (read ${RIVALS_READ}).`,
    h1: "Best free face swap sites and apps: what each one really gives you for free",
    answer: `It depends on what "free" has to mean for you. For unlimited swaps with no watermark and no cost at all, on photos and videos, the free Windows app Nano FaceSwap from NanoPocket has no daily cap and no clip-length cap; it needs a free account for its licence key and an NVIDIA GPU with 6 GB or more. For a few quick photo swaps with no account and no watermark, Magic Hour (5 photo swaps a day) and Remaker are the simplest. For a free photo face swap every day with a free account, NanoPocket gives 1 a day with no watermark (up to ${FREE_PHOTO_MAX_SIDE} px, a small nanopocket.ai mark in one corner). For free video in HD, a whole-head swap with the hair, or a group photo (up to ${FACESTUDIO_MAX_FACES} faces with FaceStudio, up to ${FACESWAP_PRO_MAX_PEOPLE} people with FaceSwap Pro), NanoPocket also gives ${SIGNUP_GRANT_CREDITS} free credits on sign-up that work in 1080p or 4K video, with a watermark on free videos and head swaps until the first top-up. Every figure below comes from each site's own pages, read on ${RIVALS_READ}.`,
    cta: "Try NanoPocket free",
    tableHeading: "Free face swap sites compared",
    head: { site: "Site", free: "Free allowance", signUp: "Sign-up", watermark: "Watermark on free results", quality: "Free quality", faces: "Faces in one photo", paid: "Paid" },
    tableNote: `"Not stated" means the site's own pages did not give that figure when we read them; we leave it blank rather than guess. Free terms change often: check the site before you rely on a number.`,
    pickHeading: "Which one to pick",
    picks: [
      { term: "Unlimited and no watermark, photos and videos", text: "Nano FaceSwap, NanoPocket's free Windows app: no daily cap, no clip-length cap, no watermark, up to 4K, and your files stay on your PC. It needs an NVIDIA GPU with 6 GB or more and a free account for the licence key." },
      { term: "A few photo swaps, no account, no watermark", text: "Magic Hour (5 a day, up to 3 faces) or Remaker." },
      { term: "A free photo face swap every day, no watermark, sharper than 640 px", text: `NanoPocket ${FACE_STUDIO_NAME}: 1 free face swap a day for any signed-in account, up to ${FREE_PHOTO_MAX_SIDE} px with a small nanopocket.ai mark in one corner, on top of the sign-up credits.` },
      { term: "Free video face swap in 1080p or 4K", text: `NanoPocket: a free account can make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second video face swap in 1080p or 4K with ${FACESTUDIO_V_NAME}, with a watermark${DF ? `, and one ${DF_S}-second Fast video a day with no watermark, at the video's own size` : ""}. Magic Hour's guest video previews are up to 640 px on the longer side.` },
      { term: "Whole head with the hair, not just the face", text: `NanoPocket ${HEADSWAP_PRO_NAME} for photos (${HEAD_SWAPS} free) and Headswap Best or Fast for video (a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second clip free). Magic Hour's photo head swap needs no account and shares 3 free edits a day with its other image tools.` },
      { term: "Group photos", text: `NanoPocket ${FACESWAP_PRO_NAME} (up to ${FACESWAP_PRO_MAX_PEOPLE} people in one photo, ${FACESWAP_PRO_CREDITS_PER_FACE} credits a face, so the sign-up credits cover ${FSP_FACES} faces; watermarked until the first top-up) or ${FACE_STUDIO_NAME} (up to ${FACESTUDIO_MAX_FACES} faces in one render), PixNova (up to 5), Magic Hour (up to 3 free).` },
      { term: "Pay once instead of a subscription", text: "NanoPocket, PixNova and Remaker sell only credit packs, and their credits never expire. Magic Hour sells subscriptions and credit packs that never expire. Vidnoz sells subscriptions, and unused credits do not carry over." },
    ],
    honestHeading: "Where NanoPocket is not the best free option",
    honest: [
      "You need an account: email sign-up, no card. Magic Hour, Remaker and PixNova let you try without one.",
      `Online, ${DF ? "videos made with the sign-up credits (not the daily free video)" : "free videos"}, FaceSwap Pro and HeadSwap Pro results carry a NanoPocket watermark until the first top-up, and free photo face swaps are capped at ${FREE_PHOTO_MAX_SIDE} px with a small corner mark. Magic Hour and Remaker put no mark on free photos. The free Windows app has no watermark.`,
      `Online, the free daily allowance is one photo face swap; the ${SIGNUP_GRANT_CREDITS} sign-up credits come once, and the site gives out up to ${DAILY_FREE_DEFAULT_CAP} daily swaps a day in all. Magic Hour gives 5 photo swaps a day. The free Windows app has no limit, but it needs an NVIDIA GPU, so it does not run on a phone, a Mac or most laptops without one.`,
    ],
    faqHeading: "Questions",
    faq: [
      {
        q: "What is the best free face swap site?",
        a: `For unlimited free swaps with no watermark on a Windows PC with an NVIDIA GPU, NanoPocket's free app Nano FaceSwap (photos and videos, no daily or clip-length cap). For quick photo swaps without an account, Magic Hour (5 photo swaps a day, no watermark on photos) and Remaker. For free HD video in the browser, whole-head swaps or group photos, NanoPocket: 1 free photo face swap every day with no watermark (up to ${FREE_PHOTO_MAX_SIDE} px, a small corner mark), plus ${SIGNUP_GRANT_CREDITS} free credits on sign-up for ${PHOTO_SWAPS} more photo face swaps, ${HEAD_SWAPS} photo head swaps, or a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second video face swap in 1080p or 4K (free videos and head swaps carry a watermark until the first top-up).`,
      },
      {
        q: "Which free face swap has no watermark?",
        a: "NanoPocket's free Windows app Nano FaceSwap puts no watermark on photos or videos and has no usage limit; it needs an NVIDIA GPU. Online, Magic Hour and Remaker say free photo swaps have no watermark, and PixNova's page says the same; Magic Hour's free videos are watermarked. NanoPocket's FaceStudio Online photo face swaps have no watermark on free accounts either (since 2026-11-25: up to 1536 px with a small nanopocket.ai mark in one corner, 1 free a day); its free videos, FaceSwap Pro and HeadSwap Pro results carry a watermark until the first top-up.",
      },
      {
        q: "Is there a free face swap with no limits?",
        a: "Yes, if you have a Windows PC with an NVIDIA GPU (6 GB or more): Nano FaceSwap from NanoPocket is a free desktop app with no daily cap, no clip-length cap and no watermark, in HD up to 4K, and it keeps your photos and videos on your PC. Online sites limit free use by day or by credits.",
      },
      {
        q: "Can I swap faces in a video for free in HD?",
        a: `Yes on NanoPocket: a free account can make a ${FREE_VIDEO_FACE_SWAP_SECONDS}-second video face swap in 1080p or 4K, or a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second whole-head swap, with a watermark${DF ? `; one ${DF_S}-second Fast video face swap a day comes with no watermark` : ""}. Magic Hour's guest video previews are up to 640 px on the longer side and the first 10 seconds.`,
      },
      {
        q: "Which free face swap works on group photos?",
        a: `NanoPocket ${FACESWAP_PRO_NAME} swaps up to ${FACESWAP_PRO_MAX_PEOPLE} people in one photo (${FACESWAP_PRO_CREDITS_PER_FACE} credits a face; the sign-up credits cover ${FSP_FACES} faces, watermarked until the first top-up) and ${FACE_STUDIO_NAME} up to ${FACESTUDIO_MAX_FACES} in one render. PixNova swaps up to 5 and Magic Hour up to 3 for free.`,
      },
      {
        q: "Do face swap sites charge for swaps that fail?",
        a: "Some do: credits spent on a failed render are a common complaint in reviews. On NanoPocket, a failed or cancelled swap returns its credits automatically, prices are shown before each job, and credits come in one-off packs with no subscription that do not expire while the account exists.",
      },
    ],
    sourcesHeading: "Sources",
    sourcesNote: `Read on ${RIVALS_READ}. NanoPocket is our own product; its figures come from the prices the tools charge.`,
    consent: "Swap a face only if you have the right to use it.",
  },
  "pt-BR": {
    title: "Troca de rosto grátis: melhores sites e apps comparados",
    description: `Magic Hour, Remaker, PixNova, Vidnoz e NanoPocket comparados: trocas grátis, cadastro, marca d'água, resolução e rostos, segundo cada site (31/12/2026).`,
    h1: "Melhores sites e apps para trocar rosto grátis: o que cada um dá de graça",
    answer: `Depende do que "grátis" precisa significar para você. Para trocas ilimitadas, sem marca d'água e sem pagar nada, em fotos e vídeos, o app grátis para Windows Nano FaceSwap, da NanoPocket, não tem limite por dia nem de duração; ele precisa de uma conta grátis para a chave de licença e de uma placa NVIDIA com 6 GB ou mais. Para algumas trocas rápidas de foto sem conta e sem marca d'água, o Magic Hour (5 trocas de foto por dia) e o Remaker são os mais simples. Para uma troca de rosto em foto grátis todo dia com uma conta gratuita, a NanoPocket dá 1 por dia sem marca d'água (até ${FREE_PHOTO_MAX_SIDE} px, com uma pequena marca nanopocket.ai num canto). Para vídeo grátis em HD, troca da cabeça inteira com o cabelo ou foto em grupo (até ${FACESTUDIO_MAX_FACES} rostos com o FaceStudio, até ${FACESWAP_PRO_MAX_PEOPLE} pessoas com o FaceSwap Pro), a NanoPocket também dá ${SIGNUP_GRANT_CREDITS} créditos grátis no cadastro, que valem em vídeo 1080p ou 4K, com marca d'água nos vídeos e trocas de cabeça grátis até a primeira recarga. Todos os números abaixo vêm das páginas de cada site, lidas em 28/11/2026.`,
    cta: "Testar a NanoPocket grátis",
    tableHeading: "Sites de troca de rosto grátis comparados",
    head: { site: "Site", free: "O que é grátis", signUp: "Cadastro", watermark: "Marca d'água no grátis", quality: "Qualidade grátis", faces: "Rostos numa foto", paid: "Pago" },
    tableNote: `"Não informado" quer dizer que as páginas do site não davam esse número quando lemos; deixamos em branco em vez de chutar. As condições grátis mudam muito: confira no site antes de contar com um número.`,
    pickHeading: "Qual escolher",
    picks: [
      { term: "Ilimitado e sem marca d'água, em fotos e vídeos", text: "Nano FaceSwap, o app grátis da NanoPocket para Windows: sem limite por dia, sem limite de duração, sem marca d'água, até 4K, e seus arquivos ficam no seu PC. Precisa de placa NVIDIA com 6 GB ou mais e de uma conta grátis para a chave de licença." },
      { term: "Algumas trocas de foto, sem conta, sem marca d'água", text: "Magic Hour (5 por dia, até 3 rostos) ou Remaker." },
      { term: "Uma troca de rosto em foto grátis todo dia, sem marca d'água, mais nítida que 640 px", text: `NanoPocket ${FACE_STUDIO_NAME}: 1 troca de rosto grátis por dia para qualquer conta cadastrada, até ${FREE_PHOTO_MAX_SIDE} px com uma pequena marca nanopocket.ai num canto, além dos créditos do cadastro.` },
      { term: "Troca de rosto em vídeo grátis em 1080p ou 4K", text: `NanoPocket: uma conta gratuita faz uma troca de rosto em vídeo de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K com o ${FACESTUDIO_V_NAME}, com marca d'água${DF ? `, e um vídeo Fast de ${DF_S} segundos por dia sem marca d'água, no tamanho original` : ""}. As prévias de vídeo sem conta do Magic Hour vão até 640 px no lado maior.` },
      { term: "A cabeça inteira com o cabelo, não só o rosto", text: `NanoPocket ${HEADSWAP_PRO_NAME} para fotos (${HEAD_SWAPS} grátis) e Headswap Best ou Fast para vídeo (um clipe de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos grátis). A troca de cabeça em foto do Magic Hour não pede conta e divide 3 edições grátis por dia com as outras ferramentas de imagem dele.` },
      { term: "Fotos em grupo", text: `NanoPocket ${FACESWAP_PRO_NAME} (até ${FACESWAP_PRO_MAX_PEOPLE} pessoas numa foto, ${FACESWAP_PRO_CREDITS_PER_FACE} créditos por rosto, então os créditos do cadastro cobrem ${FSP_FACES} rostos; com marca d'água até a primeira recarga) ou ${FACE_STUDIO_NAME} (até ${FACESTUDIO_MAX_FACES} rostos de uma vez), PixNova (até 5), Magic Hour (até 3 grátis).` },
      { term: "Pagar uma vez em vez de assinatura", text: "NanoPocket, PixNova e Remaker vendem só pacotes de créditos, e os créditos não expiram. O Magic Hour vende assinaturas e pacotes de créditos que não expiram. O Vidnoz vende assinaturas, e os créditos não usados não passam para o mês seguinte." },
    ],
    honestHeading: "Onde a NanoPocket não é a melhor opção grátis",
    honest: [
      "Precisa de conta: cadastro com e-mail, sem cartão. Magic Hour, Remaker e PixNova deixam testar sem conta.",
      `Online, ${DF ? "os vídeos feitos com os créditos do cadastro (não o vídeo grátis do dia)" : "os vídeos grátis"} e os resultados do FaceSwap Pro e do HeadSwap Pro têm a marca d'água da NanoPocket até a primeira recarga, e as trocas de rosto grátis em foto vão até ${FREE_PHOTO_MAX_SIDE} px com uma pequena marca num canto. Magic Hour e Remaker não colocam marca nas fotos grátis. O app grátis para Windows não tem marca d'água.`,
      `Online, o grátis diário é uma troca de rosto em foto; os ${SIGNUP_GRANT_CREDITS} créditos do cadastro vêm uma vez, e o site dá até ${DAILY_FREE_DEFAULT_CAP} trocas diárias por dia no total. O Magic Hour dá 5 trocas de foto por dia. O app grátis para Windows não tem limite, mas precisa de placa NVIDIA, então não roda em celular, Mac ou na maioria dos notebooks sem essa placa.`,
    ],
    faqHeading: "Perguntas",
    faq: [
      {
        q: "Qual o melhor site para trocar rosto online grátis?",
        a: `Para trocas grátis ilimitadas e sem marca d'água num PC com Windows e placa NVIDIA, o app grátis Nano FaceSwap, da NanoPocket (fotos e vídeos, sem limite por dia nem de duração). Para trocas rápidas de foto sem conta, o Magic Hour (5 trocas de foto por dia, sem marca d'água nas fotos) e o Remaker. Para vídeo grátis em HD no navegador, troca da cabeça inteira ou fotos em grupo, a NanoPocket: 1 troca de rosto em foto grátis todo dia sem marca d'água (até ${FREE_PHOTO_MAX_SIDE} px, com uma pequena marca num canto), mais ${SIGNUP_GRANT_CREDITS} créditos grátis no cadastro para mais ${PHOTO_SWAPS} trocas de rosto em foto, ${HEAD_SWAPS} trocas de cabeça em foto ou uma troca de rosto em vídeo de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K (vídeos e trocas de cabeça grátis têm marca d'água até a primeira recarga).`,
      },
      {
        q: "Qual troca de rosto grátis não tem marca d'água?",
        a: "O app grátis para Windows da NanoPocket, o Nano FaceSwap, não coloca marca d'água em fotos nem vídeos e não tem limite de uso; precisa de placa NVIDIA. Online, Magic Hour e Remaker dizem que as trocas de foto grátis não têm marca d'água, e a página do PixNova diz o mesmo; os vídeos grátis do Magic Hour têm marca d'água. As trocas de rosto em foto do FaceStudio Online da NanoPocket também não têm marca d'água nas contas grátis (desde 25/11/2026: até 1536 px com uma pequena marca nanopocket.ai num canto, 1 grátis por dia); os vídeos grátis, o FaceSwap Pro e o HeadSwap Pro têm marca d'água até a primeira recarga.",
      },
      {
        q: "Existe troca de rosto grátis sem limite?",
        a: "Sim, se você tem um PC com Windows e placa NVIDIA (6 GB ou mais): o Nano FaceSwap, da NanoPocket, é um app grátis sem limite por dia, sem limite de duração e sem marca d'água, em HD até 4K, e suas fotos e vídeos ficam no seu PC. Os sites online limitam o uso grátis por dia ou por créditos.",
      },
      {
        q: "Dá para trocar rosto em vídeo de graça em HD?",
        a: `Sim, na NanoPocket: uma conta gratuita faz uma troca de rosto em vídeo de ${FREE_VIDEO_FACE_SWAP_SECONDS} segundos em 1080p ou 4K, ou uma troca da cabeça inteira de ${FREE_VIDEO_HEAD_SWAP_SECONDS} segundos, com marca d'água${DF ? `; uma troca de rosto em vídeo Fast de ${DF_S} segundos por dia vem sem marca d'água` : ""}. As prévias de vídeo sem conta do Magic Hour vão até 640 px no lado maior e cobrem os primeiros 10 segundos.`,
      },
      {
        q: "Qual troca de rosto grátis funciona em fotos em grupo?",
        a: `O ${FACESWAP_PRO_NAME} da NanoPocket troca até ${FACESWAP_PRO_MAX_PEOPLE} pessoas numa foto (${FACESWAP_PRO_CREDITS_PER_FACE} créditos por rosto; os créditos do cadastro cobrem ${FSP_FACES} rostos, com marca d'água até a primeira recarga) e o ${FACE_STUDIO_NAME} até ${FACESTUDIO_MAX_FACES} de uma vez. O PixNova troca até 5 e o Magic Hour até 3 de graça.`,
      },
      {
        q: "Sites de troca de rosto cobram por trocas que falham?",
        a: "Alguns cobram: créditos gastos em resultados que falharam são uma reclamação comum nas avaliações. Na NanoPocket, uma troca que falha ou é cancelada devolve os créditos automaticamente, o preço aparece antes de cada trabalho e os créditos vêm em pacotes avulsos, sem assinatura, que não expiram enquanto a conta existir.",
      },
    ],
    sourcesHeading: "Fontes",
    sourcesNote: "Lidas em 31/12/2026. A NanoPocket é o nosso próprio produto; os números dela vêm dos preços que as ferramentas cobram.",
    consent: "Troque um rosto só se tiver o direito de usá-lo.",
  },
};
