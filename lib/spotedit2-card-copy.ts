import type { AppLocale } from "@/lib/i18n/locales";

/**
 * SpotEdit 2.0 (live 2026-12-16) on the home pages in every language: the "New" badge on the home tool row's photo edit
 * card, and the photo edit card of the online tool cards (/<locale> home, /<locale>/face-swap, /zh-CN), which named
 * SpotEdit 1.0 until then. Kept here, not in messages/*.json, like lib/home-tools.ts. The facts are the ones the
 * /image-edit and /free-virtual-try-on pages state: try-on from a product photo, the photo's own size up to 60 MP,
 * 14 expression sliders with free live previews, failed edits free, priced by photo size.
 * The 2.0 page is English only for now, so other languages say so.
 */
export type SpotEdit2Card = {
  badge: string;
  blurb: string;
  bullets: [string, string, string];
  /** {from} and {max} are the cheapest and dearest prices in credits. */
  price: string;
  /** While the launch price is on (lib/spotedit2.ts): {from}–{max} now, {rfrom}–{rmax} after. */
  launchPrice: string;
  /** Empty in English. */
  englishOnly: string;
  /**
   * The note under the cards. The OnlineTools.watermarkNote it replaces said text edits carry no watermark, true of
   * SpotEdit 1.0; SpotEdit 2.0 marks its results until the account's first purchase, like the other tools.
   */
  watermarkNote: string;
};

export const SPOTEDIT2_CARD: Record<AppLocale, SpotEdit2Card> = {
  en: {
    badge: "New · 2.0",
    blurb: "Describe a change, or use a product photo or a reference picture; the rest of the photo is kept from your original. Most edits take about 10 seconds.",
    bullets: [
      "Try on clothes from a product photo, change hair colour, or just one person in a group photo",
      "Your photo comes back at its own size, up to 60 MP",
      "14 expression sliders with free live previews; failed edits cost nothing",
    ],
    price: "{from}–{max} credits an edit, by photo size",
    launchPrice: "Launch price until Dec 24: {from}–{max} credits an edit (then {rfrom}–{rmax}), by photo size",
    englishOnly: "",
    watermarkNote: "Accounts that have never bought credits get face, head, video and photo edit results with a NanoPocket watermark; one credit purchase removes it. Credits never expire and there is no subscription.",
  },
  "zh-CN": {
    badge: "新上线 · 2.0",
    blurb: "一句话描述修改，或者上传商品图、参考图；照片其余部分保留原图。大多约 10 秒完成。",
    bullets: [
      "用商品图试穿衣服、换发色，或只改合照里的一个人",
      "按原图尺寸返回，最高 6000 万像素",
      "14 个表情滑块免费实时预览；编辑失败不扣积分",
    ],
    price: "每次编辑 {from}–{max} 积分，按照片大小",
    launchPrice: "上市价至 12 月 24 日：每次编辑 {from}–{max} 积分（之后 {rfrom}–{rmax}），按照片大小",
    englishOnly: "SpotEdit 2.0 页面目前为英文。",
    watermarkNote: "从未购买过积分的账号，换脸、换头、视频和 AI 修图的结果会带 NanoPocket 水印，购买一次积分即可去除。积分永不过期，没有订阅。",
  },
  ja: {
    badge: "新登場 · 2.0",
    blurb: "変えたいことを書くか、商品写真や参考画像を使うだけ。写真のほかの部分は元のまま残ります。多くは約 10 秒。",
    bullets: [
      "商品写真から服を試着、髪色の変更、集合写真の 1 人だけを変更",
      "元の写真のサイズのまま返します（最大 60 MP）",
      "14 個の表情スライダーは無料でライブプレビュー。失敗した編集は無料",
    ],
    price: "1 回 {from}〜{max} クレジット（写真のサイズによる）",
    launchPrice: "12月24日まで発売記念価格：1 回 {from}〜{max} クレジット（以降 {rfrom}〜{rmax}、写真のサイズによる）",
    englishOnly: "SpotEdit 2.0 のページは現在英語のみです。",
    watermarkNote: "一度もクレジットを購入していないアカウントでは、顔入れ替え・ヘッドスワップ・動画・AI 写真編集の結果に NanoPocket の透かしが入ります。一度購入すれば消えます。クレジットに有効期限はなく、サブスクリプションもありません。",
  },
  ko: {
    badge: "신규 · 2.0",
    blurb: "바꿀 내용을 쓰거나 상품 사진·참고 이미지를 올리세요. 사진의 나머지는 원본 그대로 남고, 대부분 약 10초면 끝납니다.",
    bullets: [
      "상품 사진으로 옷 입어 보기, 머리색 바꾸기, 단체 사진에서 한 사람만 바꾸기",
      "원본 크기 그대로, 최대 60MP",
      "표정 슬라이더 14개 무료 실시간 미리보기, 실패한 편집은 무료",
    ],
    price: "편집당 {from}~{max} 크레딧(사진 크기별)",
    launchPrice: "12월 24일까지 출시 기념가: 편집당 {from}~{max} 크레딧(이후 {rfrom}~{rmax}, 사진 크기별)",
    englishOnly: "SpotEdit 2.0 페이지는 현재 영어로만 제공됩니다.",
    watermarkNote: "크레딧을 한 번도 구매하지 않은 계정은 얼굴 바꾸기, 헤드 스왑, 동영상, AI 사진 편집 결과에 NanoPocket 워터마크가 들어가며, 한 번 구매하면 사라집니다. 크레딧은 만료되지 않으며 구독도 없습니다.",
  },
  es: {
    badge: "Nuevo · 2.0",
    blurb: "Describe el cambio o usa una foto de producto o de referencia; el resto de la foto se queda como en tu original. La mayoría tarda unos 10 segundos.",
    bullets: [
      "Pruébate ropa desde una foto de producto, cambia el color de pelo o solo a una persona en una foto de grupo",
      "Tu foto vuelve a su propio tamaño, hasta 60 MP",
      "14 controles de expresión con vista previa gratis; las ediciones fallidas no cuestan nada",
    ],
    price: "De {from} a {max} créditos por edición, según el tamaño de la foto",
    launchPrice: "Precio de lanzamiento hasta el 24 de diciembre: de {from} a {max} créditos por edición (después, de {rfrom} a {rmax}), según el tamaño de la foto",
    englishOnly: "La página de SpotEdit 2.0 está en inglés por ahora.",
    watermarkNote: "Las cuentas que nunca han comprado créditos reciben los resultados de cara, cabeza, vídeo y edición de fotos con la marca de agua de NanoPocket; una sola compra de créditos la quita. Los créditos no caducan y no hay suscripción.",
  },
  "pt-BR": {
    badge: "Novo · 2.0",
    blurb: "Descreva a mudança ou use uma foto de produto ou de referência; o resto da foto fica como no seu original. A maioria leva cerca de 10 segundos.",
    bullets: [
      "Experimente roupas a partir de uma foto de produto, mude a cor do cabelo ou só uma pessoa numa foto de grupo",
      "Sua foto volta no tamanho original, até 60 MP",
      "14 controles de expressão com prévia grátis; edições que falham não custam nada",
    ],
    price: "De {from} a {max} créditos por edição, conforme o tamanho da foto",
    launchPrice: "Preço de lançamento até 24 de dezembro: de {from} a {max} créditos por edição (depois, de {rfrom} a {rmax}), conforme o tamanho da foto",
    englishOnly: "A página do SpotEdit 2.0 está em inglês por enquanto.",
    watermarkNote: "Contas que nunca compraram créditos recebem os resultados de rosto, cabeça, vídeo e edição de fotos com a marca d'água da NanoPocket; uma única compra de créditos remove. Os créditos não expiram e não há assinatura.",
  },
  de: {
    badge: "Neu · 2.0",
    blurb: "Beschreibe die Änderung oder nutze ein Produkt- oder Referenzfoto; der Rest des Fotos bleibt wie im Original. Meist in etwa 10 Sekunden.",
    bullets: [
      "Kleidung von einem Produktfoto anprobieren, Haarfarbe ändern oder nur eine Person im Gruppenfoto",
      "Dein Foto kommt in seiner eigenen Größe zurück, bis 60 MP",
      "14 Mimik-Regler mit kostenloser Live-Vorschau; fehlgeschlagene Bearbeitungen kosten nichts",
    ],
    price: "{from}–{max} Credits pro Bearbeitung, je nach Fotogröße",
    launchPrice: "Einführungspreis bis 24. Dezember: {from}–{max} Credits pro Bearbeitung (danach {rfrom}–{rmax}), je nach Fotogröße",
    englishOnly: "Die Seite zu SpotEdit 2.0 ist vorerst auf Englisch.",
    watermarkNote: "Konten, die noch nie Credits gekauft haben, erhalten Gesichts-, Kopf-, Video- und Fotobearbeitungs-Ergebnisse mit NanoPocket-Wasserzeichen; ein einziger Credit-Kauf entfernt es. Credits verfallen nicht, und es gibt kein Abo.",
  },
  fr: {
    badge: "Nouveau · 2.0",
    blurb: "Décrivez la modification ou utilisez une photo produit ou de référence ; le reste de la photo reste celui de votre original. La plupart prennent environ 10 secondes.",
    bullets: [
      "Essayez un vêtement à partir d'une photo produit, changez la couleur des cheveux ou une seule personne sur une photo de groupe",
      "Votre photo revient à sa propre taille, jusqu'à 60 Mpx",
      "14 curseurs d'expression avec aperçu gratuit ; une modification ratée ne coûte rien",
    ],
    price: "De {from} à {max} crédits par modification, selon la taille de la photo",
    launchPrice: "Prix de lancement jusqu'au 24 décembre : de {from} à {max} crédits par modification (ensuite de {rfrom} à {rmax}), selon la taille de la photo",
    englishOnly: "La page de SpotEdit 2.0 est en anglais pour l'instant.",
    watermarkNote: "Les comptes qui n'ont jamais acheté de crédits reçoivent les résultats visage, tête, vidéo et retouche photo avec le filigrane NanoPocket ; un seul achat de crédits le supprime. Les crédits n'expirent pas et il n'y a pas d'abonnement.",
  },
};
