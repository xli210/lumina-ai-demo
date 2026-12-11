import type { AppLocale } from "@/lib/i18n/locales";

/**
 * The way in for businesses (API, volume credits, invoices, team licences): the navbar, the footer and the home page
 * strip all lead to /business, which is in English only, so the other languages say that the page is in English.
 * Kept here rather than in messages/*.json so the three places stay worded alike.
 */
export const BUSINESS_HREF = "/business";

export const BUSINESS_LINK_LABEL: Record<AppLocale, string> = {
  en: "API & Business",
  "zh-CN": "企业合作 / API",
  ja: "法人・API",
  ko: "기업·API",
  es: "Empresas y API",
  "pt-BR": "Empresas e API",
  de: "Unternehmen & API",
  fr: "Entreprises & API",
};

export type BusinessStripCopy = {
  eyebrow: string;
  heading: string;
  body: string;
  button: string;
  /** Said on the non-English pages: /business opens in English. */
  note?: string;
};

export const BUSINESS_STRIP: Record<AppLocale, BusinessStripCopy> = {
  en: {
    eyebrow: "For business",
    heading: "Studios, agencies and developers",
    body: "API access, larger credit volumes, invoices with your company details, and team licences for the desktop apps that run offline. Tell us what you need and we reply by email.",
    button: "Talk to us about API & volume",
  },
  "zh-CN": {
    eyebrow: "企业合作",
    heading: "面向工作室、代理公司和开发者",
    body: "API 接入、大批量积分、带公司信息的发票，以及可离线运行的桌面版团队授权。告诉我们你的需求，我们会通过邮件回复。",
    button: "咨询 API 与批量合作",
    note: "页面为英文",
  },
  ja: {
    eyebrow: "法人のお客様",
    heading: "スタジオ・代理店・開発者の方へ",
    body: "API 連携、大口クレジット、会社情報入りの請求書、オフラインで動くデスクトップアプリのチームライセンスに対応します。ご要望をお知らせいただければ、メールでご返信します。",
    button: "API・大口利用について相談する",
    note: "英語のページが開きます",
  },
  ko: {
    eyebrow: "기업 고객",
    heading: "스튜디오, 에이전시, 개발자를 위해",
    body: "API 연동, 대량 크레딧, 회사 정보가 들어간 인보이스, 오프라인으로 실행되는 데스크톱 앱의 팀 라이선스를 제공합니다. 필요한 내용을 알려 주시면 이메일로 답변드립니다.",
    button: "API·대량 이용 문의하기",
    note: "영어 페이지로 이동합니다",
  },
  es: {
    eyebrow: "Para empresas",
    heading: "Estudios, agencias y desarrolladores",
    body: "Acceso por API, créditos en volumen, facturas con los datos de tu empresa y licencias de equipo para las apps de escritorio que funcionan sin conexión. Cuéntanos qué necesitas y te respondemos por correo.",
    button: "Consultar API y volumen",
    note: "La página está en inglés",
  },
  "pt-BR": {
    eyebrow: "Para empresas",
    heading: "Estúdios, agências e desenvolvedores",
    body: "Acesso por API, créditos em volume, faturas com os dados da sua empresa e licenças de equipe para os apps de desktop que funcionam offline. Conte o que você precisa e respondemos por e-mail.",
    button: "Falar sobre API e volume",
    note: "A página está em inglês",
  },
  de: {
    eyebrow: "Für Unternehmen",
    heading: "Für Studios, Agenturen und Entwickler",
    body: "API-Zugang, Credits in größeren Mengen, Rechnungen mit Ihren Firmendaten und Team-Lizenzen für die Desktop-Apps, die offline laufen. Sagen Sie uns, was Sie brauchen – wir antworten per E-Mail.",
    button: "API & Volumen anfragen",
    note: "Die Seite ist auf Englisch",
  },
  fr: {
    eyebrow: "Entreprises",
    heading: "Studios, agences et développeurs",
    body: "Accès API, crédits en volume, factures à vos coordonnées d'entreprise et licences d'équipe pour les applications de bureau qui fonctionnent hors ligne. Dites-nous ce dont vous avez besoin, nous répondons par e-mail.",
    button: "Parler API et volume",
    note: "Page en anglais",
  },
};
