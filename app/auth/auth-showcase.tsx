"use client";

/**
 * The sign-in and sign-up pages: the form in a glass panel in the middle, and moving walls of real results from
 * across the site around it (head swap, image edit, SpotEdit, colorize, style, try-on, video face and head swap),
 * each labelled with what it does.
 * - Desktop (lg and up): columns drift up and down on both sides of the panel, two a side from 1280 px. Hover pauses a
 *   column; the pointer moves an example's divider.
 * - Phones and tablets: the form first, then two rows sliding sideways. A finger on a row pauses it and moves the divider.
 * About half the photos are shown as results only, without the wipe, so the wall is calmer.
 * Photos are small copies in public/auth-showcase/ (made from the site's own examples); videos play only while in view,
 * and only on desktop. Nothing moves under prefers-reduced-motion.
 * Kept on purpose to examples with no well-known faces.
 */
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Lock, Play } from "lucide-react";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { Wordmark } from "@/app/components/wordmark";

type Label =
  | "scLabelGroup" | "scLabelHead" | "scLabelLight" | "scLabelAngle" | "scLabelAdd" | "scLabelOutfit" | "scLabelColorize"
  | "scLabelDusk" | "scLabelRemove" | "scLabelSeason" | "scLabelHair" | "scLabelText" | "scLabelStyle" | "scLabelBraces"
  | "scLabelReplace" | "scLabelRestore" | "scLabelTryOn" | "scLabelVideoHead" | "scLabelVideoFace" | "scLabelVideoGroup";
type Photo = { kind: "photo"; k: string; w: number; h: number; label: Label; still?: boolean };
type Clip = { kind: "video"; src: string; poster: string; w: number; h: number; label: Label };
type Item = Photo | Clip;

const P = (k: string, w: number, h: number, label: Label): Photo => ({ kind: "photo", k, w, h, label });
/** A result shown on its own, without the before / after wipe: about half the wall, so it does not all move at once. */
const S = (k: string, w: number, h: number, label: Label): Photo => ({ kind: "photo", k, w, h, label, still: true });
const V = "/facestudio-v/media/";
const PHOTOS: Photo[] = [
  P("group", 520, 347, "scLabelGroup"), P("canoe", 520, 210, "scLabelAdd"), S("jacket", 427, 640, "scLabelOutfit"),
  P("colorize", 520, 433, "scLabelColorize"), S("dusk", 520, 292, "scLabelDusk"), S("head", 512, 640, "scLabelHead"),
  P("photobomber", 427, 640, "scLabelRemove"), S("winter", 520, 376, "scLabelSeason"), S("hair", 520, 520, "scLabelHair"),
  P("text", 520, 354, "scLabelText"), S("light", 512, 640, "scLabelLight"), S("style", 520, 520, "scLabelStyle"),
  P("braces", 441, 640, "scLabelBraces"), P("fruit", 520, 371, "scLabelReplace"), P("restore", 520, 375, "scLabelRestore"),
  S("angle", 512, 640, "scLabelAngle"), S("tryon", 417, 640, "scLabelTryOn"),
];
const CLIPS: Clip[] = [
  { kind: "video", src: V + "h3_park_swap.mp4", poster: V + "h3_park_poster.jpg", w: 16, h: 9, label: "scLabelVideoHead" },
  { kind: "video", src: V + "laugh_swap.mp4", poster: V + "laugh_poster.jpg", w: 16, h: 9, label: "scLabelVideoFace" },
  { kind: "video", src: V + "group_middle_swap.mp4", poster: V + "trio_mid_poster.jpg", w: 16, h: 9, label: "scLabelVideoGroup" },
];

/** Deal the items into n columns, a video near the top of the first three. */
function columns(n: number): Item[][] {
  const cols: Item[][] = Array.from({ length: n }, () => []);
  PHOTOS.forEach((p, i) => cols[i % n].push(p));
  CLIPS.forEach((c, i) => cols[i % n].splice(1 + i, 0, c));
  return cols;
}
const COLS = columns(4);

/** One photo: the result, the original over it; the divider wipes by itself until a pointer takes it. */
function BeforeAfter({ p, delay, labels }: { p: Photo; delay: number; labels: [string, string] }) {
  const [pos, setPos] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  function follow(e: PointerEvent<HTMLDivElement>) {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(Math.max(0, Math.min(100, (100 * (e.clientX - r.left)) / r.width)));
  }
  const manual = pos !== null;
  const auto = { animationDelay: `-${delay}s` };
  const src = `/auth-showcase/${p.k}_`;
  return (
    <div
      ref={box}
      className={`auth-ba relative h-full w-full touch-pan-y select-none overflow-hidden rounded-2xl bg-black ring-1 ring-white/10 ${manual ? "auth-manual" : ""}`}
      onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={() => setPos(null)}
      onPointerCancel={() => setPos(null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src + "a.webp"} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src + "b.webp"}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        className="auth-ba-before absolute inset-0 h-full w-full object-cover"
        style={manual ? { clipPath: `inset(0 0 0 ${pos}%)` } : auto}
      />
      <div className="auth-ba-line pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(255,255,255,.8)]" style={manual ? { left: `${pos}%` } : auto} />
      <span className="auth-ba-lb-b absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white" style={manual ? undefined : auto}>
        {labels[0]}
      </span>
      <span className="auth-ba-lb-a absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground" style={manual ? undefined : auto}>
        {labels[1]}
      </span>
    </div>
  );
}

/** A result on its own. */
function Still({ p }: { p: Photo }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/auth-showcase/${p.k}_a.webp`} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
    </div>
  );
}

/** One video result, muted and looping, playing only while it is on screen. */
function VideoCard({ c, label }: { c: Clip; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.src) v.src = c.src;
        v.play().catch(() => {});
      } else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [c.src]);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
      <video ref={ref} poster={c.poster} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" aria-label={label} />
      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
        <Play className="h-2.5 w-2.5 fill-current" />
        {label}
      </span>
    </div>
  );
}

function Tile({ item, delay, labels, t, fixedHeight }: { item: Item; delay: number; labels: [string, string]; t: (k: Label) => string; fixedHeight?: number }) {
  const ratio = `${item.w} / ${item.h}`;
  return (
    <figure className="flex-none" style={fixedHeight ? { height: fixedHeight + 34, width: Math.round((fixedHeight * item.w) / item.h) } : undefined}>
      <div style={fixedHeight ? { height: fixedHeight } : { aspectRatio: ratio }}>
        {item.kind === "video" ? <VideoCard c={item} label={t(item.label)} /> : item.still ? <Still p={item} /> : <BeforeAfter p={item} delay={delay} labels={labels} />}
      </div>
      {item.kind === "photo" && (
        <figcaption
          className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground ${fixedHeight ? "line-clamp-2 leading-tight" : "truncate text-right"}`}
        >
          {t(item.label)}
        </figcaption>
      )}
    </figure>
  );
}

export function AuthShowcase({ mode, children }: { next: string | null; mode: "login" | "signup"; children: ReactNode }) {
  const t = useTranslations("Ui.auth");
  const locale = useLocale() as AppLocale;
  const labels: [string, string] = [t("scBefore"), t("scAfter")];
  const facts = [t("scPointCredits", { credits: SIGNUP_GRANT_CREDITS }), t("scPointPrivate")];
  const tl = (k: Label) => t(k);
  const rowA = PHOTOS.filter((_, i) => i % 2 === 0);
  const rowB = PHOTOS.filter((_, i) => i % 2 === 1);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <style>{`
        .auth-ba-before { animation: auth-wipe 7s ease-in-out infinite; }
        .auth-ba-line { animation: auth-sweep 7s ease-in-out infinite; }
        .auth-ba-lb-b { animation: auth-lb-b 7s infinite; }
        .auth-ba-lb-a { animation: auth-lb-a 7s infinite; }
        .auth-manual .auth-ba-before, .auth-manual .auth-ba-line, .auth-manual .auth-ba-lb-b, .auth-manual .auth-ba-lb-a { animation: none; }
        .auth-manual .auth-ba-line, .auth-manual .auth-ba-lb-b, .auth-manual .auth-ba-lb-a { opacity: 1; }
        .auth-up { animation: auth-up var(--d, 80s) linear infinite; }
        .auth-down { animation: auth-up var(--d, 80s) linear infinite reverse; }
        .auth-left { animation: auth-left var(--d, 60s) linear infinite; }
        .auth-right { animation: auth-left var(--d, 60s) linear infinite reverse; }
        .auth-lane:hover .auth-up, .auth-lane:hover .auth-down, .auth-lane:active .auth-left, .auth-lane:active .auth-right { animation-play-state: paused; }
        @keyframes auth-up { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        @keyframes auth-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes auth-wipe { 0%,12% { clip-path: inset(0 0 0 0); } 45%,62% { clip-path: inset(0 0 0 100%); } 95%,100% { clip-path: inset(0 0 0 0); } }
        @keyframes auth-sweep { 0%,12% { left: 0; opacity: 0; } 15% { opacity: 1; } 45% { left: 100%; opacity: 1; } 48%,59% { left: 100%; opacity: 0; } 62% { opacity: 1; } 95% { left: 0; opacity: 1; } 100% { left: 0; opacity: 0; } }
        @keyframes auth-lb-b { 0%,20%,88%,100% { opacity: 1; } 36%,72% { opacity: 0; } }
        @keyframes auth-lb-a { 0%,20%,88%,100% { opacity: 0; } 36%,72% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .auth-ba *, .auth-up, .auth-down, .auth-left, .auth-right { animation: none !important; }
          .auth-ba:not(.auth-manual) .auth-ba-before, .auth-ba:not(.auth-manual) .auth-ba-line, .auth-ba:not(.auth-manual) .auth-ba-lb-b { opacity: 0; }
          .auth-ba:not(.auth-manual) .auth-ba-lb-a { opacity: 1; }
        }
      `}</style>

      {/* Backdrop: a soft glow and a dot grid */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[140px]" />
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />
      </div>

      {/* Desktop: drifting columns either side of the panel (the panel is 440 px; each side stops 40 px short of it) */}
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          aria-hidden="true"
          className={`absolute inset-y-0 hidden w-[calc(50%-260px)] gap-4 px-4 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] lg:flex ${side === "left" ? "left-0" : "right-0 flex-row-reverse"}`}
        >
          {(side === "left" ? [COLS[0], COLS[1]] : [COLS[3], COLS[2]]).map((col, j) => (
            <div key={j} className={`auth-lane relative h-screen min-w-0 flex-1 overflow-hidden ${j === 1 ? "hidden xl:block" : ""}`}>
              <div className={`flex flex-col gap-4 ${(side === "left") === (j === 0) ? "auth-up" : "auth-down"}`} style={{ ["--d" as string]: `${70 + j * 18 + (side === "right" ? 9 : 0)}s` }}>
                {[...col, ...col].map((item, k) => (
                  <Tile key={k} item={item} delay={(k * 1.7 + j) % 7} labels={labels} t={tl} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* The panel: the layer lets the pointer through to the columns outside the panel */}
      <div className="pointer-events-none relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="pointer-events-auto w-full max-w-[440px] rounded-3xl border border-white/10 bg-background/80 px-5 pb-6 pt-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl sm:px-8">
          <Link href={translatedOrEnglish("/", locale)} className="mx-auto mb-5 flex w-fit items-center" aria-label="NanoPocket">
            <Wordmark className="h-6 w-auto text-foreground" />
          </Link>
          {children}
        </div>

        <ul className="pointer-events-auto mt-5 flex w-full max-w-[440px] flex-col gap-2 px-1 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5">
          {(mode === "login" ? facts : facts.slice(1)).map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 flex-none text-emerald-400" />
              {f}
            </li>
          ))}
          <li className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 flex-none" />
            {t("scSecure")}
          </li>
        </ul>

        {/* Phones and tablets: two rows sliding opposite ways under the form */}
        <section aria-hidden="true" className="pointer-events-auto mt-10 flex w-screen flex-col gap-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] lg:hidden">
          {[rowA, rowB].map((row, j) => (
            <div key={j} className="auth-lane overflow-hidden">
              <div className={`flex w-max gap-3 ${j === 0 ? "auth-left" : "auth-right"}`} style={{ ["--d" as string]: `${55 + j * 12}s` }}>
                {[...row, ...row].map((item, k) => (
                  <Tile key={k} item={item} delay={(k * 1.7 + j * 3) % 7} labels={labels} t={tl} fixedHeight={150} />
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
