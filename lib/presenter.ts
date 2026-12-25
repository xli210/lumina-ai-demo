/**
 * AI Presenter: a real, filmed presenter reads the customer's script (text -> voice -> the template's mouth redrawn -> 1080p).
 *
 * The video is made by the video studio (swap_pipelines studio_server, pipeline "presenter") and billed like every studio video:
 * /api/facestudio-v/{me,hold,job,settle} with a studio token. The difference is the page: it is on this site (/ai-avatar),
 * and its calls to the studio go through /api/presenter/studio/*, which adds the studio's access key on the server.
 *
 * Live since 2026-12-25. NEXT_PUBLIC_PRESENTER_SITE=0 hides it all again (the page 404s, no menu entry, no homepage card, no sitemap line).
 */

export const PRESENTER_PATH = "/ai-avatar";
/** Its first address (2026-12-25, as "AI Presenter"); next.config.mjs sends it to PRESENTER_PATH. */
export const PRESENTER_OLD_PATH = "/ai-presenter";
/** The day it goes live, Pacific time (What's new, sitemap, facts.json). Set on launch day. */
export const PRESENTER_LAUNCH_DATE = "2026-12-25";
export const PRESENTER_NAME = "NanoPocket AI Avatar";
/** Its short name per site language (footer, menus). The page's own words are in app/ai-avatar/copy.ts. */
export const PRESENTER_SHORT_NAME: Record<string, string> = {
  en: "AI Avatar",
  "zh-CN": "AI 数字人",
  ja: "AIアバター",
  ko: "AI 아바타",
  es: "Avatar IA",
  "pt-BR": "Avatar IA",
  de: "KI-Avatar",
  fr: "Avatar IA",
};

/**
 * The product is on the site: on unless NEXT_PUBLIC_PRESENTER_SITE=0. NEXT_PUBLIC_ because the menus are client components: the value is
 * baked in at build time, so turning it on or off is a redeploy (Vercel env + rebuild), not just an env change.
 */
export const PRESENTER_OPEN = process.env.NEXT_PUBLIC_PRESENTER_SITE !== "0";
export function presenterIsOpen(): boolean {
  return PRESENTER_OPEN;
}

/**
 * Display figures. They must match the studio (swap_pipelines/presenter_studio.py: credits_for, STUDIO_PRESENTER_MAX_S) and
 * are checked against it by deploy/presenter_release/smoke_live.py. The price the person pays is always the studio's own quote.
 */
export const PRESENTER_MIN_CREDITS = 40; // a video up to about 20 seconds
export const PRESENTER_CREDITS_PER_MINUTE = 112;
export const PRESENTER_MAX_SECONDS = 120; // STUDIO_PRESENTER_MAX_S on the studio at launch
export const PRESENTER_MAX_CHARS = 3000;
// What a free account may send (studio: presenter_studio.free_limits, STUDIO_PRESENTER_FREE_*; free trial since 2026-12-25, with the watermark)
export const PRESENTER_FREE_CHARS = 200;
export const PRESENTER_FREE_CHARS_CJK = 60;
export const PRESENTER_FREE_SECONDS = 15;
export const PRESENTER_LANGUAGES = 10;
export const PRESENTER_VOICES = 9;

/** The voices the studio offers (swap_pipelines/presenter.py VOICES), with the names people see. */
export const PRESENTER_VOICE_NAMES: Record<string, string> = {
  serena: "Serena",
  vivian: "Vivian",
  uncle_fu: "Uncle Fu",
  eric: "Eric",
  dylan: "Dylan",
  ryan: "Ryan",
  aiden: "Aiden",
  ono_anna: "Ono Anna",
  sohee: "Sohee",
};

/** The studio's paths the page may reach through /api/presenter/studio/*, and with which method. Anything else is refused. */
export function allowedStudioCall(method: string, path: string): boolean {
  if (method === "GET" && path === "presenter") return true;
  if (method === "POST" && (path === "quote" || path === "run")) return true;
  if (method === "GET" && /^jobs\/[0-9a-f]{12}$/.test(path)) return true;
  if (method === "POST" && /^jobs\/[0-9a-f]{12}\/cancel$/.test(path)) return true;
  return false;
}

/** A quote or run body may only ask for the presenter: the other studio modes need an uploaded video, which this page never has. */
export function presenterBodyOk(body: unknown): boolean {
  return !!body && typeof body === "object" && !Array.isArray(body) && (body as Record<string, unknown>).pipeline === "presenter";
}

/* ------------------------------------------------------------------ */
/* What the person brings: a recording, a photo, their own video       */
/* ------------------------------------------------------------------ */

export type PresenterUploadKind = "video" | "image" | "audio";

/** The files the page may put in storage for the studio (it checks them again), by kind: the largest size and the types taken, with the file ending used. */
export const PRESENTER_UPLOAD: Record<PresenterUploadKind, { maxBytes: number; types: Record<string, string> }> = {
  video: { maxBytes: 200 * 1024 * 1024, types: { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/x-m4v": "m4v" } },
  image: {
    maxBytes: 25 * 1024 * 1024,
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif" },
  },
  audio: {
    maxBytes: 25 * 1024 * 1024,
    types: {
      "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/m4a": "m4a", "audio/aac": "aac",
      "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav", "audio/webm": "webm", "audio/ogg": "ogg", "video/mp4": "mp4", "video/quicktime": "mov",
    },
  },
};

export function isUploadKind(k: unknown): k is PresenterUploadKind {
  return k === "video" || k === "image" || k === "audio";
}

