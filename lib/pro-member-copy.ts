import type { ProUseCase } from "@/lib/pro-member";

/**
 * The NanoPocket Pro card in /account (app/account/pro-member-card.tsx), in every site language.
 *
 * Only the product wording is here. The perks about credits, packs, prices, auto top-up and invoices are billing text and
 * stay in English on every locale, in the card itself.
 */
export interface ProMemberCopy {
  badge: string;
  title: string;
  intro: string;
  /** {purchases}, {credits} */
  activity: string;
  batchTitle: string;
  /** {n} */
  batchBody: string;
  batchLink: string;
  noLimitTitle: string;
  noLimitBody: string;
  earlyTitle: string;
  earlyBody: string;
  question: string;
  questionHint: string;
  useCases: Record<ProUseCase, string>;
  save: string;
  /** {choice} */
  saved: string;
  change: string;
  failed: string;
  rule: string;
}

const EN: ProMemberCopy = {
  badge: "NanoPocket Pro",
  title: "Thank you for being one of our most loyal customers",
  intro: "We noticed how much you rely on NanoPocket, so your account is now NanoPocket Pro. We want to do our very best for you: Pro members get more than regular accounts, and the perks below are already on. There is nothing to sign up for.",
  activity: "Last 30 days: {purchases} top-ups, {credits} credits used.",
  batchTitle: "Batch mode",
  batchBody: "Swap one head into up to {n} photos in one go, instead of one photo at a time.",
  batchLink: "Open Batch mode",
  noLimitTitle: "No hourly limit in HeadSwap Pro",
  noLimitBody: "Run as many head swaps as you need. Each one takes its place in line and starts by itself, and Pro accounts get the highest priority.",
  earlyTitle: "New tools first",
  earlyBody: "New tools open to Pro members before everyone else.",
  question: "What do you mostly use NanoPocket for?",
  questionHint: "One click. It helps us decide what to build next.",
  useCases: {
    client_retouching: "Photo editing for clients",
    events: "Wedding and event photos",
    ecommerce: "Product, e-commerce or marketing images",
    content: "Social media or video content",
    personal: "Personal projects",
    other: "Something else",
  },
  save: "Save",
  saved: "Thanks. Saved: {choice}.",
  change: "Change",
  failed: "That did not save. Please try again.",
  rule: "Pro comes from the last 30 days: 3 or more top-ups adding up to $40 or more, $50 or more in top-ups, or 3,000 or more credits used on any tool, photo or video. It stays on while you keep using NanoPocket.",
};

const COPY: Record<string, ProMemberCopy> = {
  en: EN,
  "zh-CN": {
    badge: "NanoPocket Pro",
    title: "感谢你成为我们最忠实的用户之一",
    intro: "我们注意到你非常依赖 NanoPocket，所以你的账户已升级为 NanoPocket Pro。我们希望竭尽全力为你服务：Pro 会员享有比普通账户更多的权益，下面这些已经为你开启，无需另外申请。",
    activity: "最近 30 天：充值 {purchases} 次，用掉 {credits} 积分。",
    batchTitle: "批量模式",
    batchBody: "一次把同一个头换进最多 {n} 张照片，不用一张一张做。",
    batchLink: "打开批量模式",
    noLimitTitle: "HeadSwap Pro 不限每小时次数",
    noLimitBody: "需要多少就换多少。每个任务会自动排队并开始，Pro 账户的优先级最高。",
    earlyTitle: "新工具优先用",
    earlyBody: "新工具会先向 Pro 会员开放。",
    question: "你主要用 NanoPocket 做什么？",
    questionHint: "点一下就好，这能帮我们决定接下来做什么。",
    useCases: {
      client_retouching: "帮客户修图",
      events: "婚礼和活动照片",
      ecommerce: "产品、电商或营销图片",
      content: "社交媒体或视频内容",
      personal: "个人用途",
      other: "其他",
    },
    save: "保存",
    saved: "谢谢，已保存：{choice}。",
    change: "修改",
    failed: "没有保存成功，请再试一次。",
    rule: "Pro 按最近 30 天计算：充值 3 次及以上且累计满 $40、充值满 $50，或在任意工具（照片或视频）上用掉 3,000 积分及以上。只要你继续使用，就一直有效。",
  },
  ja: {
    badge: "NanoPocket Pro",
    title: "いつも NanoPocket をご愛用いただき、ありがとうございます",
    intro: "NanoPocket をとても頼りにしていただいていることに気づき、あなたのアカウントを NanoPocket Pro にしました。全力でサポートしたいと考えています。Pro メンバーには一般アカウントより多くの特典があり、以下はすでに有効です。申し込みは不要です。",
    activity: "過去 30 日間：チャージ {purchases} 回、使用クレジット {credits}。",
    batchTitle: "バッチモード",
    batchBody: "1 枚ずつではなく、同じ頭を最大 {n} 枚の写真に一度に差し替えられます。",
    batchLink: "バッチモードを開く",
    noLimitTitle: "HeadSwap Pro の 1 時間あたりの制限なし",
    noLimitBody: "必要なだけ交換できます。各交換は自動的に列に並んで始まり、Pro アカウントは最も高い優先度で処理されます。",
    earlyTitle: "新しいツールを先行利用",
    earlyBody: "新しいツールは Pro メンバーに先行して公開されます。",
    question: "NanoPocket は主に何に使っていますか？",
    questionHint: "ワンクリックで回答できます。次に作るものを決める参考にします。",
    useCases: {
      client_retouching: "お客様向けの写真編集",
      events: "結婚式やイベントの写真",
      ecommerce: "商品・EC・マーケティング用の画像",
      content: "SNS や動画コンテンツ",
      personal: "個人的な用途",
      other: "その他",
    },
    save: "保存",
    saved: "ありがとうございます。保存しました：{choice}。",
    change: "変更",
    failed: "保存できませんでした。もう一度お試しください。",
    rule: "Pro は過去 30 日間で判定します：合計 $40 以上のチャージ 3 回以上、チャージ合計 $50 以上、または写真・動画を問わずいずれかのツールで 3,000 クレジット以上を使用。使い続けている間は有効です。",
  },
  ko: {
    badge: "NanoPocket Pro",
    title: "NanoPocket의 가장 충성스러운 고객 중 한 분이 되어 주셔서 감사합니다",
    intro: "NanoPocket을 많이 이용해 주시는 것을 알게 되어 계정을 NanoPocket Pro로 올려 드렸습니다. 최선을 다해 도와드리고 싶습니다. Pro 회원은 일반 계정보다 더 많은 혜택을 받으며, 아래 혜택은 이미 적용되어 있습니다. 따로 신청할 필요가 없습니다.",
    activity: "최근 30일: 충전 {purchases}회, 사용한 크레딧 {credits}.",
    batchTitle: "일괄 모드",
    batchBody: "한 장씩 하지 않고, 같은 머리를 최대 {n}장의 사진에 한 번에 바꿉니다.",
    batchLink: "일괄 모드 열기",
    noLimitTitle: "HeadSwap Pro 시간당 제한 없음",
    noLimitBody: "필요한 만큼 교체하세요. 각 작업은 자동으로 줄을 서서 시작되며, Pro 계정은 가장 높은 우선순위를 받습니다.",
    earlyTitle: "새 도구 먼저 사용",
    earlyBody: "새 도구는 Pro 회원에게 먼저 공개됩니다.",
    question: "NanoPocket을 주로 어디에 사용하시나요?",
    questionHint: "한 번만 누르면 됩니다. 다음에 만들 기능을 정하는 데 도움이 됩니다.",
    useCases: {
      client_retouching: "고객 사진 편집",
      events: "웨딩 및 행사 사진",
      ecommerce: "제품, 이커머스 또는 마케팅 이미지",
      content: "소셜 미디어 또는 영상 콘텐츠",
      personal: "개인 용도",
      other: "기타",
    },
    save: "저장",
    saved: "감사합니다. 저장됨: {choice}.",
    change: "변경",
    failed: "저장하지 못했습니다. 다시 시도해 주세요.",
    rule: "Pro는 최근 30일 기준입니다: 합계 $40 이상인 충전 3회 이상, 충전 합계 $50 이상, 또는 사진·영상 어떤 도구든 크레딧 3,000 이상 사용. 계속 이용하시는 동안 유지됩니다.",
  },
  es: {
    badge: "NanoPocket Pro",
    title: "Gracias por ser uno de nuestros clientes más fieles",
    intro: "Hemos visto lo mucho que confías en NanoPocket, así que tu cuenta ahora es NanoPocket Pro. Queremos darte el mejor servicio posible: los miembros Pro reciben más que las cuentas normales, y las ventajas de abajo ya están activas. No hace falta inscribirse.",
    activity: "Últimos 30 días: {purchases} recargas, {credits} créditos usados.",
    batchTitle: "Modo por lotes",
    batchBody: "Pon la misma cabeza en hasta {n} fotos de una vez, en lugar de una foto cada vez.",
    batchLink: "Abrir el modo por lotes",
    noLimitTitle: "Sin límite por hora en HeadSwap Pro",
    noLimitBody: "Haz todos los cambios de cabeza que necesites. Cada uno ocupa su lugar en la cola y empieza solo, y las cuentas Pro tienen la máxima prioridad.",
    earlyTitle: "Herramientas nuevas primero",
    earlyBody: "Las herramientas nuevas se abren antes a los miembros Pro.",
    question: "¿Para qué usas NanoPocket principalmente?",
    questionHint: "Un clic. Nos ayuda a decidir qué crear a continuación.",
    useCases: {
      client_retouching: "Edición de fotos para clientes",
      events: "Fotos de bodas y eventos",
      ecommerce: "Imágenes de producto, e-commerce o marketing",
      content: "Contenido para redes sociales o vídeo",
      personal: "Proyectos personales",
      other: "Otra cosa",
    },
    save: "Guardar",
    saved: "Gracias. Guardado: {choice}.",
    change: "Cambiar",
    failed: "No se pudo guardar. Inténtalo de nuevo.",
    rule: "Pro se basa en los últimos 30 días: 3 o más recargas que sumen $40 o más, $50 o más en recargas, o 3,000 o más créditos usados en cualquier herramienta, de foto o de vídeo. Sigue activo mientras sigas usando NanoPocket.",
  },
  "pt-BR": {
    badge: "NanoPocket Pro",
    title: "Obrigado por ser um dos nossos clientes mais fiéis",
    intro: "Percebemos o quanto você conta com o NanoPocket, então sua conta agora é NanoPocket Pro. Queremos fazer o máximo por você: membros Pro recebem mais do que contas comuns, e as vantagens abaixo já estão ativas. Não é preciso se inscrever.",
    activity: "Últimos 30 dias: {purchases} recargas, {credits} créditos usados.",
    batchTitle: "Modo em lote",
    batchBody: "Coloque a mesma cabeça em até {n} fotos de uma vez, em vez de uma foto por vez.",
    batchLink: "Abrir o modo em lote",
    noLimitTitle: "Sem limite por hora no HeadSwap Pro",
    noLimitBody: "Faça quantas trocas de cabeça precisar. Cada uma entra na fila e começa sozinha, e as contas Pro têm a maior prioridade.",
    earlyTitle: "Ferramentas novas primeiro",
    earlyBody: "Ferramentas novas abrem primeiro para membros Pro.",
    question: "Para que você mais usa o NanoPocket?",
    questionHint: "Um clique. Isso nos ajuda a decidir o que criar em seguida.",
    useCases: {
      client_retouching: "Edição de fotos para clientes",
      events: "Fotos de casamentos e eventos",
      ecommerce: "Imagens de produto, e-commerce ou marketing",
      content: "Conteúdo para redes sociais ou vídeo",
      personal: "Projetos pessoais",
      other: "Outra coisa",
    },
    save: "Salvar",
    saved: "Obrigado. Salvo: {choice}.",
    change: "Alterar",
    failed: "Não foi possível salvar. Tente novamente.",
    rule: "O Pro considera os últimos 30 dias: 3 ou mais recargas somando $40 ou mais, $50 ou mais em recargas, ou 3.000 ou mais créditos usados em qualquer ferramenta, de foto ou de vídeo. Continua ativo enquanto você usar o NanoPocket.",
  },
  de: {
    badge: "NanoPocket Pro",
    title: "Danke, dass du einer unserer treuesten Kunden bist",
    intro: "Wir haben gesehen, wie sehr du auf NanoPocket setzt, deshalb ist dein Konto jetzt NanoPocket Pro. Wir möchten alles für dich tun: Pro-Mitglieder bekommen mehr als normale Konten, und die Vorteile unten sind schon aktiv. Eine Anmeldung ist nicht nötig.",
    activity: "Letzte 30 Tage: {purchases} Aufladungen, {credits} Credits verbraucht.",
    batchTitle: "Stapelmodus",
    batchBody: "Setze denselben Kopf in bis zu {n} Fotos auf einmal ein, statt ein Foto nach dem anderen.",
    batchLink: "Stapelmodus öffnen",
    noLimitTitle: "Kein Stundenlimit in HeadSwap Pro",
    noLimitBody: "Tausche so viele Köpfe, wie du brauchst. Jeder Auftrag reiht sich ein und startet von selbst, und Pro-Konten haben die höchste Priorität.",
    earlyTitle: "Neue Tools zuerst",
    earlyBody: "Neue Tools stehen Pro-Mitgliedern zuerst offen.",
    question: "Wofür nutzt du NanoPocket hauptsächlich?",
    questionHint: "Ein Klick. Das hilft uns zu entscheiden, was wir als Nächstes bauen.",
    useCases: {
      client_retouching: "Bildbearbeitung für Kunden",
      events: "Hochzeits- und Eventfotos",
      ecommerce: "Produkt-, E-Commerce- oder Marketingbilder",
      content: "Social-Media- oder Videoinhalte",
      personal: "Private Projekte",
      other: "Etwas anderes",
    },
    save: "Speichern",
    saved: "Danke. Gespeichert: {choice}.",
    change: "Ändern",
    failed: "Speichern hat nicht geklappt. Bitte versuche es noch einmal.",
    rule: "Pro richtet sich nach den letzten 30 Tagen: 3 oder mehr Aufladungen von zusammen mindestens $40, $50 oder mehr an Aufladungen oder 3.000 oder mehr verbrauchte Credits in einem beliebigen Werkzeug, Foto oder Video. Es bleibt aktiv, solange du NanoPocket weiter nutzt.",
  },
  fr: {
    badge: "NanoPocket Pro",
    title: "Merci d'être l'un de nos clients les plus fidèles",
    intro: "Nous avons remarqué à quel point vous comptez sur NanoPocket : votre compte est désormais NanoPocket Pro. Nous voulons faire tout notre possible pour vous : les membres Pro reçoivent plus que les comptes ordinaires, et les avantages ci-dessous sont déjà actifs. Aucune inscription n'est nécessaire.",
    activity: "30 derniers jours : {purchases} recharges, {credits} crédits utilisés.",
    batchTitle: "Mode par lot",
    batchBody: "Placez la même tête dans jusqu'à {n} photos en une fois, au lieu d'une photo à la fois.",
    batchLink: "Ouvrir le mode par lot",
    noLimitTitle: "Aucune limite horaire dans HeadSwap Pro",
    noLimitBody: "Faites autant d'échanges de tête que nécessaire. Chacun prend sa place dans la file et démarre tout seul, et les comptes Pro ont la priorité la plus élevée.",
    earlyTitle: "Nouveaux outils en avant-première",
    earlyBody: "Les nouveaux outils s'ouvrent d'abord aux membres Pro.",
    question: "À quoi vous sert principalement NanoPocket ?",
    questionHint: "Un clic. Cela nous aide à choisir ce que nous construisons ensuite.",
    useCases: {
      client_retouching: "Retouche photo pour des clients",
      events: "Photos de mariages et d'événements",
      ecommerce: "Images produit, e-commerce ou marketing",
      content: "Contenu pour les réseaux sociaux ou la vidéo",
      personal: "Projets personnels",
      other: "Autre chose",
    },
    save: "Enregistrer",
    saved: "Merci. Enregistré : {choice}.",
    change: "Modifier",
    failed: "L'enregistrement a échoué. Veuillez réessayer.",
    rule: "Pro dépend des 30 derniers jours : 3 recharges ou plus totalisant $40 ou plus, $50 ou plus de recharges, ou 3 000 crédits ou plus utilisés sur n’importe quel outil, photo ou vidéo. Il reste actif tant que vous utilisez NanoPocket.",
  },
};

export function proMemberCopy(locale: string): ProMemberCopy {
  return COPY[locale] ?? EN;
}

export function fillCopy(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}
