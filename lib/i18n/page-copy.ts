import type { AppLocale } from "@/lib/i18n/locales";

/**
 * The words of the translated product pages, one file per language in messages/pages/. Kept out of messages/<locale>.json
 * so a page only loads what it shows. The English source the translators worked from is messages/pages/en.source.json;
 * the English pages themselves have their own copy.
 *
 * Deliberately absent: legal text. These pages link to the English terms and terms pages
 * instead, and each link says so.
 */

export type Faq = { q: string; a: string };
export type TitleBody = { title: string; body: string };

/** The shared shape of /<locale>/face-studio and /<locale>/image-edit (see ./tool-landing.tsx). */
export interface ToolPageCopy {
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  cta: string;
  note: string;
  promptNote?: string;
  examplesHeading: string;
  beforeLabel: string;
  afterLabel: string;
  examples: Record<string, string>;
  featuresHeading?: string;
  features?: TitleBody[];
  toolsHeading?: string;
  tools?: TitleBody[];
  stepsHeading: string;
  steps: TitleBody[];
  faqHeading: string;
  faq: Faq[];
  pricingLink: string;
  /** Link text to a page about the latest version (Nano FaceStudio Pro). */
  whatsNew?: string;
  english: string;
}

export interface VideoPageCopy {
  /** The automatic second try for head swaps (2026-12-18), first under the hero (./head-retry-section.tsx); the English page has its own, #headretry. */
  headretry: Record<string, string>;
  /** "Glitch fix", the paid option of Fast, first under the hero (./glitch-fix-section.tsx); the English page has its own, #glitchfix. */
  glitchfix: Record<string, string>;
  /** "Mouth fix", the lip-sync repair after a swap, first under the hero (./mouth-fix-section.tsx); the English page has its own, #mouthfix. */
  mouthfix: Record<string, string>;
  /** "Neo", the new model behind Best quality, first under the hero (./neo-section.tsx); the English page has its own, #neo. */
  neo: Record<string, string>;
  /** "Small faces, sharp results", right under the hero (./small-faces-section.tsx); the English page has its own, #small. */
  small: Record<string, string>;
  /** The 2.5 section; the English page's strings, public/facestudio-v/index.html. */
  v25: Record<string, string>;
  title: string;
  description: string;
  keywords: string[];
  kicker: string;
  h1: string;
  lead1: string;
  lead2: string;
  ctaOpen: string;
  ctaGuide: string;
  accountNote: string;
  newHeading: string;
  newBody: string;
  features: { tag: string; title: string; body: string }[];
  before: string;
  pairs: Record<string, string>;
  pairsNote: string;
  precisionHeading: string;
  precisionBody: string;
  beforeTwo: string;
  precision: Record<string, { title: string; look: string }>;
  clipsHeading: string;
  clipsBody: string;
  clipsAll: string;
  clips: Record<string, TitleBody>;
  watchAlone: string;
  stepsHeading: string;
  steps: TitleBody[];
  compareHeading: string;
  compareCols: string[];
  compareRows: { label: string; face: string; head: string }[];
  topupHeading: string;
  topupPoints: string[];
  topupPricing: string;
  ctaMake: string;
  faqHeading: string;
  faq: Faq[];
  english: string;
}

/** /<locale>/pricing: the figures come from the code that charges them, the words from here. */
export interface PricingPageCopy {
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  onlineHeading: string;
  onlineNote: string;
  thTool: string;
  thPay: string;
  thNote: string;
  faceStudioPay: string;
  faceStudioNote: string;
  headswapPay: string;
  headswapNote: string;
  videoPay: string;
  videoNote: string;
  /** SpotEdit 1.0 (/spotedit-1). */
  imageEditPay: string;
  imageEditNote: string;
  /** SpotEdit 2.0 (/image-edit): {tiers} is the spotEdit2Tier phrases ({c} credits, {mp} MP) joined. */
  spotEdit2Pay: string;
  spotEdit2Tier: string;
  spotEdit2Note: string;
  /** NanoPocket AI Avatar (/ai-avatar). */
  avatarPay: string;
  avatarNote: string;
  packsHeading: string;
  packsNote: string;
  packsLink: string;
  thPack: string;
  thPrice: string;
  thCredits: string;
  thRoughly: string;
  bonus: string;
  roughly: string;
  freeHeading: string;
  freeNote: string;
  watermarkNote: string;
  desktopHeading: string;
  desktopNote: string;
  thApp: string;
  thTrial: string;
  freeLicense: string;
  oneTime: string;
  trialDays: string;
  desktopLink: string;
  faqHeading: string;
  faq: Faq[];
  terms: string;
  termsLink: string;
  english: string;
  linkLabel: string;
}

export interface PageCopy {
  video?: VideoPageCopy;
  faceStudio: ToolPageCopy;
  imageEdit: ToolPageCopy;
  pro: ToolPageCopy;
  faceswap: ToolPageCopy;
  facialedit: ToolPageCopy;
  imagetryon: ToolPageCopy;
  pricing: PricingPageCopy;
}

export async function pageCopy(locale: AppLocale): Promise<PageCopy> {
  return (await import(`../../messages/pages/${locale}.json`)).default as PageCopy;
}

/** Puts values into "{name}" placeholders, through strings, arrays and objects alike. Unknown placeholders are left as they are. */
export function fillCopy<T>(value: T, values: Record<string, string | number>): T {
  if (typeof value === "string") {
    return value.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole)) as T;
  }
  if (Array.isArray(value)) return value.map((v) => fillCopy(v, values)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillCopy(v, values)])) as T;
  }
  return value;
}
