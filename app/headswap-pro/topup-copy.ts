import { CREDIT_PACKS, bonusPercent, totalCredits } from "@/lib/credit-packs";
import {
  HEADSWAP_PRO_BATCH_MAX as BATCH,
  HEADSWAP_PRO_CREDITS_PER_IMAGE as CREDITS,
  HEADSWAP_PRO_MAX_OPEN_FREE as OPEN_FREE,
  HEADSWAP_PRO_MAX_OPEN_PAID as OPEN_PAID,
} from "@/lib/headswap-pro";
import type { HsLocale } from "./copy";

/**
 * "What one top-up gets" on /headswap-pro, under the hero (2026-12-15). Visitors sent by search and ChatGPT mostly use the
 * free sign-up credits and leave without ever seeing what a purchase changes; this states it up front, as facts only (no
 * deadline, no discount). Each point is a rule the tool already enforces (public/headswap-pro/index.html OOC_HEADSWAP
 * firstPerks: watermark, Batch, open swaps, queue order); change them together.
 */
const STARTER = CREDIT_PACKS.find((p) => p.id === "starter")!;
const USD = `$${(STARTER.priceInCents / 100).toFixed(0)}`;
const PACK = totalCredits(STARTER);
const HEADS = Math.floor(PACK / CREDITS);
/** The bigger packs and their bonus, e.g. "$20 → 2,160 (+8%)", for the "bigger packs add more" line. */
const BONUS_PACKS = CREDIT_PACKS.filter((p) => p.bonusCredits > 0)
  .map((p) => `$${(p.priceInCents / 100).toFixed(0)} → ${totalCredits(p).toLocaleString("en-US")} (+${bonusPercent(p)}%)`)
  .join(", ");


export interface HsTopUp {
  heading: string;
  points: string[];
  link: string;
}

export const HS_TOPUP: Record<HsLocale, HsTopUp> = {
  en: {
    heading: `One top-up, from ${USD} (${PACK} credits, about ${HEADS} head swaps), changes:`,
    points: [
      "No watermark on your results from then on",
      `Batch: one new head into up to ${BATCH} photos at once`,
      `Up to ${OPEN_PAID} swaps at a time instead of ${OPEN_FREE}, first in line when the GPUs are busy`,
      "No subscription; credits never expire",
      `Bigger packs add bonus credits: ${BONUS_PACKS}`,
    ],
    link: "See credit packs",
  },
  "zh-CN": {
    heading: `充值一次（${USD} 起，${PACK} 积分，约 ${HEADS} 次换头）就能：`,
    points: [
      "之后的结果都没有水印",
      `批量：一个新头一次换进最多 ${BATCH} 张照片`,
      `同时进行 ${OPEN_PAID} 个换头（免费账号 ${OPEN_FREE} 个），GPU 忙时优先处理`,
      "不是订阅，积分永不过期",
      `充得越多送得越多：${BONUS_PACKS}`,
    ],
    link: "查看积分包",
  },
  ja: {
    heading: `一度チャージするだけ（${USD} から、${PACK} クレジット、約 ${HEADS} 回分）で：`,
    points: [
      "以降の結果に透かしが入りません",
      `バッチ：新しい頭を一度に最大 ${BATCH} 枚の写真へ`,
      `同時に ${OPEN_PAID} 件まで（無料は ${OPEN_FREE} 件）、GPU が混んでいても優先`,
      "サブスクなし、クレジットに期限なし",
      `大きいパックほどボーナス付き：${BONUS_PACKS}`,
    ],
    link: "クレジットパックを見る",
  },
  ko: {
    heading: `한 번만 충전하면(${USD}부터, ${PACK} 크레딧, 약 ${HEADS}회):`,
    points: [
      "이후 결과물에 워터마크가 없습니다",
      `일괄 처리: 새 머리 하나를 최대 ${BATCH}장의 사진에 한 번에`,
      `동시에 ${OPEN_PAID}건까지(무료는 ${OPEN_FREE}건), GPU가 바쁠 때 우선 처리`,
      "구독 없음, 크레딧 만료 없음",
      `큰 팩일수록 보너스 크레딧: ${BONUS_PACKS}`,
    ],
    link: "크레딧 팩 보기",
  },
  es: {
    heading: `Una sola recarga, desde ${USD} (${PACK} créditos, unos ${HEADS} cambios de cabeza), te da:`,
    points: [
      "Sin marca de agua en tus resultados a partir de entonces",
      `Lote: una cabeza nueva en hasta ${BATCH} fotos a la vez`,
      `Hasta ${OPEN_PAID} cambios a la vez en lugar de ${OPEN_FREE}, primero en la cola cuando las GPU están ocupadas`,
      "Sin suscripción; los créditos no caducan",
      `Los paquetes más grandes suman créditos extra: ${BONUS_PACKS}`,
    ],
    link: "Ver paquetes de créditos",
  },
  "pt-BR": {
    heading: `Uma recarga, a partir de ${USD} (${PACK} créditos, cerca de ${HEADS} trocas de cabeça), muda:`,
    points: [
      "Sem marca d'água nos resultados a partir daí",
      `Lote: uma cabeça nova em até ${BATCH} fotos de uma vez`,
      `Até ${OPEN_PAID} trocas ao mesmo tempo em vez de ${OPEN_FREE}, à frente na fila quando as GPUs estão ocupadas`,
      "Sem assinatura; os créditos não expiram",
      `Pacotes maiores dão créditos de bônus: ${BONUS_PACKS}`,
    ],
    link: "Ver pacotes de créditos",
  },
  de: {
    heading: `Eine Aufladung, ab ${USD} (${PACK} Credits, etwa ${HEADS} Kopftausche), bringt:`,
    points: [
      "Ab dann kein Wasserzeichen auf deinen Ergebnissen",
      `Stapel: ein neuer Kopf in bis zu ${BATCH} Fotos auf einmal`,
      `Bis zu ${OPEN_PAID} Tausche gleichzeitig statt ${OPEN_FREE}, zuerst in der Warteschlange, wenn die GPUs ausgelastet sind`,
      "Kein Abo; Credits verfallen nicht",
      `Größere Pakete bringen Bonus-Credits: ${BONUS_PACKS}`,
    ],
    link: "Credit-Pakete ansehen",
  },
  fr: {
    heading: `Une seule recharge, dès ${USD} (${PACK} crédits, environ ${HEADS} échanges de tête), apporte :`,
    points: [
      "Plus de filigrane sur vos résultats à partir de là",
      `Lot : une nouvelle tête dans jusqu'à ${BATCH} photos d'un coup`,
      `Jusqu'à ${OPEN_PAID} échanges à la fois au lieu de ${OPEN_FREE}, en tête de file quand les GPU sont occupés`,
      "Sans abonnement ; les crédits n'expirent pas",
      `Les packs plus grands ajoutent des crédits bonus : ${BONUS_PACKS}`,
    ],
    link: "Voir les packs de crédits",
  },
};
