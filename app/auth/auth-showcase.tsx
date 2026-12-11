"use client";

/**
 * The sign-in and sign-up pages: the form in a glass panel in the middle, real before / after results from
 * HeadSwap Pro around it, each with a short label.
 * - Desktop (lg and up): the examples float in the four corners, behind and clear of the panel.
 * - Phones and tablets: the form comes first; the examples follow in a two-column grid.
 * Each example wipes from the original to the result on its own; moving the pointer (or a finger) across it moves the
 * divider by hand. Everything stays still under prefers-reduced-motion.
 * The pictures are our own HeadSwap Pro 2.0 examples, kept to these on purpose: the sign-in page shows no well-known faces.
 */
import Link from "next/link";
import { useRef, useState, type ReactNode, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Lock } from "lucide-react";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { Wordmark } from "@/app/components/wordmark";

type Example = { before: string; after: string; ratio: string; label: "scLabelHead" | "scLabelGroup" | "scLabelLight" | "scLabelAngle" };

const HS = "/headswap-pro/";
const EXAMPLES: Example[] = [
  { before: HS + "compare/grp1_body.webp", after: HS + "compare/grp1_pro.webp", ratio: "3 / 2", label: "scLabelGroup" },
  { before: HS + "pro2/likeness_in.webp", after: HS + "pro2/likeness_v2.webp", ratio: "4 / 5", label: "scLabelHead" },
  { before: HS + "pro2/light2_in.webp", after: HS + "pro2/light2_v2.webp", ratio: "4 / 5", label: "scLabelLight" },
  { before: HS + "pro2/angle_in.webp", after: HS + "pro2/angle_v2.webp", ratio: "4 / 5", label: "scLabelAngle" },
];
// Where each example sits on desktop, in the same order: clear of the 440 px panel from 1024 px wide up.
const SPOTS = [
  "left-[3vw] top-[7vh] w-[min(22vw,420px)]",
  "right-[7vw] top-[6vh] w-[min(16vw,270px)]",
  "left-[8vw] bottom-[6vh] w-[min(16vw,270px)]",
  "right-[3vw] bottom-[8vh] w-[min(18vw,300px)]",
];

/** One example: the result, the original over it; the divider wipes by itself until the pointer takes it. */
function BeforeAfter({ ex, delay, labels }: { ex: Example; delay: number; labels: [string, string] }) {
  const [pos, setPos] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  function follow(e: PointerEvent<HTMLDivElement>) {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, (100 * (e.clientX - r.left)) / r.width)));
  }
  const manual = pos !== null;
  const style = { animationDelay: `-${delay}s` };
  return (
    <div
      ref={box}
      className={`auth-ba relative w-full touch-pan-y select-none overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10 ${manual ? "auth-manual" : ""}`}
      style={{ aspectRatio: ex.ratio }}
      onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={() => setPos(null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ex.after} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ex.before}
        alt=""
        draggable={false}
        className="auth-ba-before absolute inset-0 h-full w-full object-cover"
        style={manual ? { clipPath: `inset(0 0 0 ${pos}%)` } : style}
      />
      <div
        className="auth-ba-line pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(255,255,255,.8)]"
        style={manual ? { left: `${pos}%` } : style}
      />
      <span className="auth-ba-lb-b absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white" style={manual ? undefined : style}>
        {labels[0]}
      </span>
      <span className="auth-ba-lb-a absolute right-2.5 top-2.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground" style={manual ? undefined : style}>
        {labels[1]}
      </span>
    </div>
  );
}

function Card({ ex, delay, labels, label }: { ex: Example; delay: number; labels: [string, string]; label: string }) {
  return (
    <figure>
      <BeforeAfter ex={ex} delay={delay} labels={labels} />
      <figcaption className="mt-2 text-right text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</figcaption>
    </figure>
  );
}

export function AuthShowcase({ mode, children }: { next: string | null; mode: "login" | "signup"; children: ReactNode }) {
  const t = useTranslations("Ui.auth");
  const locale = useLocale() as AppLocale;
  const labels: [string, string] = [t("scBefore"), t("scAfter")];
  const facts = [t("scPointCredits", { credits: SIGNUP_GRANT_CREDITS }), t("scPointPrivate")];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <style>{`
        .auth-ba-before { animation: auth-wipe 7s ease-in-out infinite; }
        .auth-ba-line { animation: auth-sweep 7s ease-in-out infinite; }
        .auth-ba-lb-b { animation: auth-lb-b 7s infinite; }
        .auth-ba-lb-a { animation: auth-lb-a 7s infinite; }
        .auth-manual .auth-ba-before, .auth-manual .auth-ba-line, .auth-manual .auth-ba-lb-b, .auth-manual .auth-ba-lb-a { animation: none; }
        .auth-manual .auth-ba-line, .auth-manual .auth-ba-lb-b, .auth-manual .auth-ba-lb-a { opacity: 1; }
        .auth-float { animation: auth-float 9s ease-in-out infinite alternate; }
        @keyframes auth-wipe { 0%,12% { clip-path: inset(0 0 0 0); } 45%,62% { clip-path: inset(0 0 0 100%); } 95%,100% { clip-path: inset(0 0 0 0); } }
        @keyframes auth-sweep { 0%,12% { left: 0; opacity: 0; } 15% { opacity: 1; } 45% { left: 100%; opacity: 1; } 48%,59% { left: 100%; opacity: 0; } 62% { opacity: 1; } 95% { left: 0; opacity: 1; } 100% { left: 0; opacity: 0; } }
        @keyframes auth-lb-b { 0%,20%,88%,100% { opacity: 1; } 36%,72% { opacity: 0; } }
        @keyframes auth-lb-a { 0%,20%,88%,100% { opacity: 0; } 36%,72% { opacity: 1; } }
        @keyframes auth-float { from { transform: translateY(-6px); } to { transform: translateY(6px); } }
        @media (prefers-reduced-motion: reduce) {
          .auth-ba *, .auth-float { animation: none !important; }
          .auth-ba:not(.auth-manual) .auth-ba-before, .auth-ba:not(.auth-manual) .auth-ba-line, .auth-ba:not(.auth-manual) .auth-ba-lb-b { opacity: 0; }
          .auth-ba:not(.auth-manual) .auth-ba-lb-a { opacity: 1; }
        }
      `}</style>

      {/* Backdrop: a soft glow and a dot grid */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[140px]" />
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />
      </div>

      {/* Desktop: the examples in the corners (under the panel layer, which lets the pointer through outside the panel) */}
      <div aria-hidden="true" className="absolute inset-0 hidden lg:block">
        {EXAMPLES.map((ex, k) => (
          <div key={ex.after} className={`auth-float absolute ${SPOTS[k]}`} style={{ animationDelay: `-${k * 2.3}s` }}>
            <Card ex={ex} delay={k * 1.8} labels={labels} label={t(ex.label)} />
          </div>
        ))}
      </div>

      {/* The panel */}
      <div className="pointer-events-none relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="pointer-events-auto w-full max-w-[440px] rounded-3xl border border-white/10 bg-background/75 px-5 pb-6 pt-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl sm:px-8">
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

        {/* Phones and tablets: the examples under the form */}
        <section className="pointer-events-auto mt-10 grid w-full max-w-[560px] grid-cols-2 items-start gap-3 lg:hidden">
          {EXAMPLES.map((ex, k) => (
            <Card key={ex.after} ex={ex} delay={k * 1.8} labels={labels} label={t(ex.label)} />
          ))}
        </section>
      </div>
    </div>
  );
}
