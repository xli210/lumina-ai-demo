import Link from "next/link";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { faceswapCredits } from "@/lib/faceswap-pro";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { VIDEO_DAILY_FREE_PUBLIC, VIDEO_DAILY_FREE_SECONDS } from "@/lib/facestudio-v-daily-free-rules";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";

/**
 * The free offer, said once near the top of the homepage (owner, 2026-11-25: "我感觉主页没有提到"):
 * the daily free photo face swap and the sign-up credits, with their numbers. A server component with no
 * per-user state, so the CDN-cached homepage stays cacheable; the link goes to the Face Studio page,
 * which signs a visitor up or opens the tool.
 *
 * Once the daily free video is open to everyone (VIDEO_DAILY_FREE_PUBLIC, owner 2026-12-18), the same strip
 * says it too, in its own words (`video`), with a second link to the video page's #free-daily: one free
 * notice on the homepage, not two.
 */
/** The free photo a day and its "no watermark" are FaceStudio's; FaceSwap Pro marks free results and costs more per face, so the strip names the tool. */
const PRO_SWAPS = Math.floor(SIGNUP_GRANT_CREDITS / faceswapCredits(1));

type StripText = { label: string; daily: string; signup: string; note: string; cta: string };

const TEXT: Record<AppLocale, StripText & { video: { daily: string; note: string; cta: string } }> = {
  en: {
    label: "Free",
    daily: `${DAILY_FREE_FACE_SWAPS} free photo face swap every day`,
    signup: `+ ${SIGNUP_GRANT_CREDITS} free credits for new accounts (${SIGNUP_FREE_SWAPS} more swaps, or ${PRO_SWAPS} in FaceSwap Pro)`,
    note: `No watermark on free FaceStudio photos: up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark. Email sign-up, no card.`,
    cta: "Swap a face free",
    video: {
      daily: `${DAILY_FREE_FACE_SWAPS} free photo face swap and ${DAILY_FREE_FACE_SWAPS} free ${VIDEO_DAILY_FREE_SECONDS}-second video face swap every day`,
      note: `No watermark on free FaceStudio photos (up to ${FREE_PHOTO_MAX_SIDE} px, a small corner mark) or on the free video (its own size, until your first credit purchase). Email sign-up, no card.`,
      cta: "Or swap a face in a video",
    },
  },
  "zh-CN": {
    label: "免费",
    daily: `每天 ${DAILY_FREE_FACE_SWAPS} 次免费照片换脸`,
    signup: `+ 新账号送 ${SIGNUP_GRANT_CREDITS} 积分（再换 ${SIGNUP_FREE_SWAPS} 次，或用 FaceSwap Pro 换 ${PRO_SWAPS} 次）`,
    note: `FaceStudio 的免费照片没有水印：最高 ${FREE_PHOTO_MAX_SIDE} 像素，角落一个小标志。邮箱注册，无需绑卡。`,
    cta: "免费换一张脸",
    video: {
      daily: `每天 ${DAILY_FREE_FACE_SWAPS} 次免费照片换脸 + ${DAILY_FREE_FACE_SWAPS} 段免费 ${VIDEO_DAILY_FREE_SECONDS} 秒视频换脸`,
      note: `FaceStudio 的免费照片没有水印（最高 ${FREE_PHOTO_MAX_SIDE} 像素，角落一个小标志），免费视频也没有水印（原视频尺寸，首次购买积分前可用）。邮箱注册，无需绑卡。`,
      cta: "或者换视频里的脸",
    },
  },
  ja: {
    label: "無料",
    daily: `毎日 ${DAILY_FREE_FACE_SWAPS} 回、写真の顔交換が無料`,
    signup: `+ 新規アカウントに ${SIGNUP_GRANT_CREDITS} クレジット（さらに ${SIGNUP_FREE_SWAPS} 回、FaceSwap Pro なら ${PRO_SWAPS} 回）`,
    note: `FaceStudio の無料写真に透かしなし：最大 ${FREE_PHOTO_MAX_SIDE} px、隅に小さなマーク。メールで登録、カード不要。`,
    cta: "無料で顔交換",
    video: {
      daily: `毎日、写真の顔交換 ${DAILY_FREE_FACE_SWAPS} 回と ${VIDEO_DAILY_FREE_SECONDS} 秒の動画の顔交換 ${DAILY_FREE_FACE_SWAPS} 本が無料`,
      note: `FaceStudio の無料写真に透かしなし（最大 ${FREE_PHOTO_MAX_SIDE} px、隅に小さなマーク）、無料の動画にも透かしなし（元のサイズ、初めてクレジットを購入するまで）。メールで登録、カード不要。`,
      cta: "動画で顔交換する",
    },
  },
  ko: {
    label: "무료",
    daily: `매일 ${DAILY_FREE_FACE_SWAPS}회 무료 사진 얼굴 교체`,
    signup: `+ 새 계정에 ${SIGNUP_GRANT_CREDITS} 크레딧 (${SIGNUP_FREE_SWAPS}회 더, FaceSwap Pro는 ${PRO_SWAPS}회)`,
    note: `FaceStudio 무료 사진에 워터마크 없음: 최대 ${FREE_PHOTO_MAX_SIDE}px, 모서리에 작은 표시. 이메일 가입, 카드 불필요.`,
    cta: "무료로 얼굴 바꾸기",
    video: {
      daily: `매일 무료: 사진 얼굴 교체 ${DAILY_FREE_FACE_SWAPS}회 + ${VIDEO_DAILY_FREE_SECONDS}초 동영상 얼굴 교체 ${DAILY_FREE_FACE_SWAPS}회`,
      note: `FaceStudio 무료 사진에 워터마크 없음(최대 ${FREE_PHOTO_MAX_SIDE}px, 모서리에 작은 표시), 무료 동영상도 워터마크 없음(원본 크기, 첫 크레딧 구매 전까지). 이메일 가입, 카드 불필요.`,
      cta: "동영상 얼굴 바꾸기",
    },
  },
  es: {
    label: "Gratis",
    daily: `${DAILY_FREE_FACE_SWAPS} cambio de cara en foto gratis cada día`,
    signup: `+ ${SIGNUP_GRANT_CREDITS} créditos gratis para cuentas nuevas (${SIGNUP_FREE_SWAPS} cambios más, o ${PRO_SWAPS} en FaceSwap Pro)`,
    note: `Sin marca de agua en las fotos gratis de FaceStudio: hasta ${FREE_PHOTO_MAX_SIDE} px con una pequeña marca en la esquina. Registro con email, sin tarjeta.`,
    cta: "Cambia una cara gratis",
    video: {
      daily: `Gratis cada día: ${DAILY_FREE_FACE_SWAPS} cambio de cara en foto + ${DAILY_FREE_FACE_SWAPS} en vídeo de ${VIDEO_DAILY_FREE_SECONDS} s`,
      note: `Sin marca de agua en las fotos gratis de FaceStudio (hasta ${FREE_PHOTO_MAX_SIDE} px, una pequeña marca en la esquina) ni en el vídeo gratis (a su tamaño original, hasta tu primera compra de créditos). Registro con email, sin tarjeta.`,
      cta: "O cambia una cara en un vídeo",
    },
  },
  "pt-BR": {
    label: "Grátis",
    daily: `${DAILY_FREE_FACE_SWAPS} troca de rosto em foto grátis todo dia`,
    signup: `+ ${SIGNUP_GRANT_CREDITS} créditos grátis para contas novas (mais ${SIGNUP_FREE_SWAPS} trocas, ou ${PRO_SWAPS} no FaceSwap Pro)`,
    note: `Sem marca d'água nas fotos grátis do FaceStudio: até ${FREE_PHOTO_MAX_SIDE} px com uma pequena marca no canto. Cadastro com e-mail, sem cartão.`,
    cta: "Trocar um rosto grátis",
    video: {
      daily: `Grátis todo dia: ${DAILY_FREE_FACE_SWAPS} troca de rosto em foto + ${DAILY_FREE_FACE_SWAPS} em vídeo de ${VIDEO_DAILY_FREE_SECONDS} s`,
      note: `Sem marca d'água nas fotos grátis do FaceStudio (até ${FREE_PHOTO_MAX_SIDE} px, uma pequena marca no canto) nem no vídeo grátis (no tamanho original, até a primeira compra de créditos). Cadastro com e-mail, sem cartão.`,
      cta: "Ou troque um rosto num vídeo",
    },
  },
  de: {
    label: "Gratis",
    daily: `Jeden Tag ${DAILY_FREE_FACE_SWAPS} Gesichtstausch im Foto gratis`,
    signup: `+ ${SIGNUP_GRANT_CREDITS} Gratis-Credits für neue Konten (${SIGNUP_FREE_SWAPS} weitere Tausche, oder ${PRO_SWAPS} in FaceSwap Pro)`,
    note: `Kein Wasserzeichen auf Gratis-Fotos von FaceStudio: bis zu ${FREE_PHOTO_MAX_SIDE} px mit einem kleinen Zeichen in der Ecke. Anmeldung per E-Mail, keine Karte.`,
    cta: "Gratis ein Gesicht tauschen",
    video: {
      daily: `Jeden Tag gratis: ${DAILY_FREE_FACE_SWAPS} Gesichtstausch im Foto + ${DAILY_FREE_FACE_SWAPS} im Video (${VIDEO_DAILY_FREE_SECONDS} s)`,
      note: `Kein Wasserzeichen auf Gratis-Fotos von FaceStudio (bis zu ${FREE_PHOTO_MAX_SIDE} px, ein kleines Zeichen in der Ecke) und auf dem Gratis-Video (in Originalgröße, bis zum ersten Kauf von Credits). Anmeldung per E-Mail, keine Karte.`,
      cta: "Oder ein Gesicht im Video tauschen",
    },
  },
  fr: {
    label: "Gratuit",
    daily: `${DAILY_FREE_FACE_SWAPS} échange de visage photo gratuit chaque jour`,
    signup: `+ ${SIGNUP_GRANT_CREDITS} crédits gratuits pour les nouveaux comptes (${SIGNUP_FREE_SWAPS} échanges de plus, ou ${PRO_SWAPS} dans FaceSwap Pro)`,
    note: `Pas de filigrane sur les photos gratuites de FaceStudio : jusqu’à ${FREE_PHOTO_MAX_SIDE} px avec une petite marque dans un coin. Inscription par e-mail, sans carte.`,
    cta: "Échanger un visage gratuitement",
    video: {
      daily: `Gratuit chaque jour : ${DAILY_FREE_FACE_SWAPS} échange de visage photo + ${DAILY_FREE_FACE_SWAPS} en vidéo de ${VIDEO_DAILY_FREE_SECONDS} s`,
      note: `Pas de filigrane sur les photos gratuites de FaceStudio (jusqu’à ${FREE_PHOTO_MAX_SIDE} px, une petite marque dans un coin) ni sur la vidéo gratuite (à sa taille d’origine, jusqu’à votre premier achat de crédits). Inscription par e-mail, sans carte.`,
      cta: "Ou échanger un visage dans une vidéo",
    },
  },
};

export function FreeOfferStrip({ locale }: { locale: AppLocale }) {
  const t = TEXT[locale] ?? TEXT.en;
  const c: StripText = VIDEO_DAILY_FREE_PUBLIC ? { ...t, daily: t.video.daily, note: t.video.note } : t;
  return (
    <section aria-label={c.label} className="relative z-10 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              {c.label}
            </span>
            <span className="text-base font-bold text-foreground sm:text-lg">{c.daily}</span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {c.signup}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">{c.note}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-center">
          <Link
            href={translatedOrEnglish("/face-studio", locale)}
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            {c.cta} <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
          {VIDEO_DAILY_FREE_PUBLIC && (
            <Link
              href={`${translatedOrEnglish("/video-face-swap", locale)}#free-daily`}
              className="text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-300"
            >
              {t.video.cta}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
