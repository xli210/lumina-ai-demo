"use client";

/**
 * The sign-in and sign-up pages: the form on the right; on the left, real before / after results from HeadSwap Pro
 * under a title for the tool the visitor was heading to (the `next` address), so the page shows what the account is for.
 * Desktop: two columns. Phones: a short strip with one example above the form.
 * Every picture is an example already on the site; nothing is loaded from elsewhere.
 */
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Lock } from "lucide-react";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { Wordmark } from "@/app/components/wordmark";

type Example = { before: string; after: string; w: number; h: number };
type Topic = "head" | "face" | "all";

// Our own HeadSwap Pro 2.0 examples. Kept to these on purpose: the sign-in page shows no well-known faces.
const HS = "/headswap-pro/";
const EXAMPLES: Example[] = [
  { before: HS + "pro2/likeness_in.webp", after: HS + "pro2/likeness_v2.webp", w: 896, h: 1120 },
  { before: HS + "compare/grp1_body.webp", after: HS + "compare/grp1_pro.webp", w: 1600, h: 1068 },
  { before: HS + "pro2/light2_in.webp", after: HS + "pro2/light2_v2.webp", w: 1200, h: 1500 },
  { before: HS + "pro2/angle_in.webp", after: HS + "pro2/angle_v2.webp", w: 1200, h: 1500 },
];

/** Which tool the visitor came from, by the address they are going back to. */
function topicOf(next: string | null): Topic {
  if (!next) return "all";
  if (/^\/(headswap-pro|head-swap|video-head-swap)/.test(next) || /\/head-swap/.test(next)) return "head";
  if (/^\/(face-studio|facestudio|face-swap|video-face-swap)/.test(next) || /\/face-swap/.test(next)) return "face";
  return "all";
}

/** One example: the result, with the original wiping across it and back. */
function BeforeAfter({ ex, labels, className = "" }: { ex: Example; labels: [string, string]; className?: string }) {
  return (
    <div className={`auth-ba relative overflow-hidden rounded-2xl bg-black ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ex.after} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ex.before} alt="" className="auth-ba-before absolute inset-0 h-full w-full object-cover" />
      <div className="auth-ba-line absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(255,255,255,.8)]" />
      <span className="auth-ba-lb-b absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
        {labels[0]}
      </span>
      <span className="auth-ba-lb-a absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
        {labels[1]}
      </span>
    </div>
  );
}

export function AuthShowcase({ next, mode, children }: { next: string | null; mode: "login" | "signup"; children: ReactNode }) {
  const t = useTranslations("Ui.auth");
  const locale = useLocale() as AppLocale;
  const topic = topicOf(next);
  const set = EXAMPLES;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  // A new example every 6 s (one wipe there and back), unless the pointer is on it or motion is reduced.
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (paused) return;
    const id = window.setInterval(() => setI((k) => (k + 1) % set.length), 6000);
    return () => window.clearInterval(id);
  }, [paused, set.length]);

  const ex = set[i];
  const labels: [string, string] = [t("scBefore"), t("scAfter")];
  const kicker = topic === "head" ? t("scKickerHead") : topic === "face" ? t("scKickerFace") : t("scKickerAll");
  const title = topic === "head" ? t("scTitleHead") : topic === "face" ? t("scTitleFace") : t("scTitleAll");
  const points = [t("scPointCredits", { credits: SIGNUP_GRANT_CREDITS }), t("scPointPrivate"), t("scPointApps")];

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      <style>{`
        .auth-ba-before { animation: auth-wipe 6s ease-in-out infinite; }
        .auth-ba-line { animation: auth-sweep 6s ease-in-out infinite; }
        .auth-ba-lb-b { animation: auth-lb-b 6s infinite; }
        .auth-ba-lb-a { animation: auth-lb-a 6s infinite; }
        .auth-ba:hover * { animation-play-state: paused; }
        @keyframes auth-wipe { 0%,12% { clip-path: inset(0 0 0 0); } 45%,62% { clip-path: inset(0 0 0 100%); } 95%,100% { clip-path: inset(0 0 0 0); } }
        @keyframes auth-sweep { 0%,12% { left: 0; opacity: 0; } 15% { opacity: 1; } 45% { left: 100%; opacity: 1; } 48%,59% { left: 100%; opacity: 0; } 62% { opacity: 1; } 95% { left: 0; opacity: 1; } 100% { left: 0; opacity: 0; } }
        @keyframes auth-lb-b { 0%,20%,88%,100% { opacity: 1; } 36%,72% { opacity: 0; } }
        @keyframes auth-lb-a { 0%,20%,88%,100% { opacity: 0; } 36%,72% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .auth-ba * { animation: none !important; }
          .auth-ba-before, .auth-ba-line, .auth-ba-lb-b { opacity: 0; }
          .auth-ba-lb-a { opacity: 1; }
        }
      `}</style>

      {/* The examples: a column on desktop, a strip above the form on phones */}
      <aside
        className="relative overflow-hidden border-b border-border/60 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(99,102,241,.18)_0%,transparent_55%)] px-6 pb-6 pt-6 lg:flex lg:w-[52%] lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-12 lg:py-10 xl:px-16"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <Link href={translatedOrEnglish("/", locale)} className="flex items-center" aria-label="NanoPocket">
          <Wordmark className="h-6 w-auto text-foreground" />
        </Link>

        <div className="mt-5 flex items-center gap-4 lg:mt-10 lg:block">
          <BeforeAfter
            key={ex.after}
            ex={ex}
            labels={labels}
            className="h-28 w-28 flex-none sm:h-32 sm:w-40 lg:aspect-[4/3] lg:h-auto lg:max-h-[52vh] lg:w-full"
          />
          <div className="min-w-0 lg:mt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{kicker}</p>
            <h2 className="mt-1 text-lg font-bold leading-snug text-foreground sm:text-xl lg:mt-2 lg:text-3xl">{title}</h2>
            <ul className="mt-5 hidden flex-col gap-3 lg:flex">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            {mode === "login" && <p className="mt-2 text-sm text-emerald-400 lg:hidden">{points[0]}</p>}
          </div>
        </div>

        <div className="mt-8 hidden items-center gap-3 lg:flex">
          {set.map((x, k) => (
            <button
              key={x.after}
              type="button"
              onClick={() => setI(k)}
              aria-label={`${k + 1}`}
              className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition ${k === i ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.after} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            {t("scSecure")}
          </span>
        </div>
      </aside>

      {/* The form */}
      <main className="relative flex flex-1 items-center justify-center px-6 py-10 lg:py-12">{children}</main>
    </div>
  );
}
