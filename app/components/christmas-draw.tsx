"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHRISTMAS_ENDS_LABEL } from "@/lib/christmas";
import { DRAW_EVENT } from "@/app/components/christmas-draw-link";
import {
  DRAW_EMPTY,
  DRAW_HEADLINE,
  DRAW_LINE,
  DRAW_NOT_ELIGIBLE,
  DRAW_POOLS,
  type DrawPoolId,
  type DrawState,
} from "@/lib/christmas-draw";

/**
 * The Christmas daily draw (lib/christmas-draw.ts): a gift box that opens once a day. Reads
 * /api/christmas/draw after mount, so a CDN-cached page shows each visitor their own state. The prize is
 * drawn on the server; this only shows it. Billing wording: English on every locale.
 *
 * variant "card": a box on /christmas, /credits and /account.
 * variant "band": inside the red homepage Christmas band (white text).
 */
const MIN_SHAKE_MS = 1400;

function GiftBox({ phase, prize, onDark }: { phase: "idle" | "shaking" | "open"; prize: number | null; onDark: boolean }) {
  return (
    <div className="relative mx-auto h-44 w-36 select-none" aria-hidden="true">
      {phase === "open" && prize !== null && (
        <div className="np-draw-pop absolute inset-x-0 top-0 z-20 text-center">
          <span className={`text-4xl font-bold tracking-tight ${onDark ? "text-[#f3d9a4]" : "text-[#b8862b]"}`}>+{prize.toLocaleString("en-US")}</span>
          <span className={`block text-xs font-semibold uppercase tracking-[0.18em] ${onDark ? "text-white/85" : "text-muted-foreground"}`}>credits</span>
        </div>
      )}
      <div className={`absolute inset-x-0 bottom-0 h-24 ${phase === "shaking" ? "np-draw-shake" : ""}`}>
        {/* lid */}
        <div
          className={`absolute -left-1.5 -right-1.5 top-0 z-10 h-7 rounded-md bg-[#a3202f] shadow-md transition-all duration-500 ${
            phase === "open" ? "np-draw-lid" : ""
          }`}
        >
          <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#e2b04a]" />
          <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 gap-0.5">
            <span className="block h-5 w-6 rotate-[-20deg] rounded-full border-4 border-[#e2b04a]" />
            <span className="block h-5 w-6 rotate-[20deg] rounded-full border-4 border-[#e2b04a]" />
          </div>
        </div>
        {/* box */}
        <div className="absolute inset-x-0 bottom-0 top-6 rounded-b-md bg-[#8c1a2b] shadow-lg">
          <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#e2b04a]" />
        </div>
      </div>
      <style>{`
        @keyframes np-draw-shake { 0%,100% { transform: rotate(0) } 15% { transform: rotate(-7deg) } 30% { transform: rotate(6deg) } 45% { transform: rotate(-5deg) } 60% { transform: rotate(4deg) } 75% { transform: rotate(-2deg) } }
        .np-draw-shake { animation: np-draw-shake .7s ease-in-out infinite; transform-origin: 50% 100%; }
        .np-draw-lid { transform: translate(-46px, -34px) rotate(-38deg); opacity: 0; }
        @keyframes np-draw-pop { from { opacity: 0; transform: translateY(18px) scale(.7) } to { opacity: 1; transform: none } }
        .np-draw-pop { animation: np-draw-pop .45s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .np-draw-shake, .np-draw-pop { animation: none } .np-draw-lid { transform: none; opacity: 0 } }
      `}</style>
    </div>
  );
}

function Odds({ pool, onDark }: { pool: DrawPoolId; onDark: boolean }) {
  const p = DRAW_POOLS[pool];
  return (
    <p className={`text-xs ${onDark ? "text-white/75" : "text-muted-foreground"}`}>
      Your chances: {p.prizes.map((x) => `${x.credits.toLocaleString("en-US")} credits ${x.percent}%`).join(" · ")}
    </p>
  );
}

export function ChristmasDraw({ variant = "card", className = "" }: { variant?: "card" | "band"; className?: string }) {
  const [state, setState] = useState<DrawState | null>(null);
  const [phase, setPhase] = useState<"idle" | "shaking" | "open">("idle");
  const [won, setWon] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let live = true;
    fetch("/api/christmas/draw", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: DrawState | null) => {
        if (!live || !d) return;
        setState(d);
        if (d.reason === "drawn" && d.today) {
          setWon(d.today);
          setPhase("open");
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!state || !state.on) return null;

  const draw = async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setPhase("shaking");
    const started = Date.now();
    try {
      const r = await fetch("/api/christmas/draw", { method: "POST" });
      const d = (await r.json().catch(() => null)) as (DrawState & { balance?: number }) | null;
      const wait = MIN_SHAKE_MS - (Date.now() - started);
      if (wait > 0) await new Promise((res) => setTimeout(res, wait));
      if (!r.ok || !d) throw new Error("draw failed");
      setState(d);
      if (d.reason === "drawn" && d.today) {
        setWon(d.today);
        setPhase("open");
        const w = window as unknown as { gtag?: (...a: unknown[]) => void };
        w.gtag?.("event", "christmas_draw", { credits: d.today, pool: d.pool ?? "" });
        window.dispatchEvent(new CustomEvent(DRAW_EVENT, { detail: d }));
      } else {
        setPhase("idle");
      }
    } catch {
      setPhase("idle");
      setError("Something went wrong. Nothing was used up; please try again in a minute.");
    } finally {
      busy.current = false;
    }
  };

  const onDark = variant === "band";
  const btn = onDark ? "bg-white text-[#8c1a2b]" : "bg-primary text-primary-foreground";
  const muted = onDark ? "text-white/80" : "text-muted-foreground";
  const strong = onDark ? "text-white" : "text-foreground";
  const here = typeof window !== "undefined" ? window.location.pathname : "/christmas";

  let action: React.ReactNode;
  if (!state.signed_in) {
    action = (
      <Link
        href={`/auth/login?next=${encodeURIComponent(here)}`}
        className={`inline-flex items-center rounded-full ${btn} px-5 py-2.5 text-sm font-semibold hover:opacity-90`}
      >
        Sign in to open today&apos;s gift
      </Link>
    );
  } else if (state.reason === "drawn") {
    action = (
      <p className={`text-sm font-medium ${strong}`}>
        {won ? `${won.toLocaleString("en-US")} credits added to your account.` : "You have opened today's gift."} Come back tomorrow for
        the next one (it opens at 00:00 PT, until {CHRISTMAS_ENDS_LABEL}).
      </p>
    );
  } else if (state.available) {
    action = (
      <button
        type="button"
        onClick={draw}
        disabled={phase === "shaking"}
        className={`inline-flex items-center rounded-full ${btn} px-5 py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-60`}
      >
        {phase === "shaking" ? "Opening…" : "Open today's gift"}
      </button>
    );
  } else if (state.reason === "empty") {
    action = <p className={`text-sm ${muted}`}>{DRAW_EMPTY}</p>;
  } else if (state.reason === "not_eligible") {
    action = <p className={`max-w-xl text-sm ${muted}`}>{DRAW_NOT_ELIGIBLE}</p>;
  } else {
    action = <p className={`text-sm ${muted}`}>The daily draw can&apos;t be checked right now. Please try again later.</p>;
  }

  const showBox = state.signed_in && (state.available || state.reason === "drawn");
  const pool: DrawPoolId | null = state.pool;

  const body = (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
      {showBox && (
        <div className="w-36 shrink-0">
          <GiftBox phase={phase} prize={won} onDark={onDark} />
        </div>
      )}
      <div className="min-w-0 flex-1 text-center sm:text-left">
        <p className={`font-medium ${strong}`}>
          <span aria-hidden="true" className="mr-1.5 text-[#e2b04a]">
            &#10052;
          </span>
          {DRAW_HEADLINE}
        </p>
        <p className={`mt-0.5 text-sm ${muted}`}>{DRAW_LINE}</p>
        <div className="mt-3">{action}</div>
        {error && <p className={`mt-2 text-sm ${onDark ? "text-white" : "text-destructive"}`}>{error}</p>}
        <div className="mt-3 space-y-1">
          {pool ? <Odds pool={pool} onDark={onDark} /> : null}
          <p className={`text-xs ${onDark ? "text-white/70" : "text-muted-foreground"}`}>
            One draw per account a day; accounts our free-credit checks refuse can&apos;t draw. Prize credits are Christmas credits, taken back
            if unspent after {CHRISTMAS_ENDS_LABEL}.{" "}
            <Link href="/christmas#draw" className={onDark ? "text-white underline underline-offset-4" : "text-primary underline-offset-4 hover:underline"}>
              Rules and chances
            </Link>
          </p>
        </div>
      </div>
    </div>
  );

  if (onDark) {
    return (
      <div id="christmas-draw" className={`scroll-mt-28 rounded-xl border border-white/25 bg-white/5 p-5 ${className}`}>
        {body}
      </div>
    );
  }
  return (
    <div
      id="draw"
      className={`scroll-mt-28 rounded-xl border border-[#8c1a2b]/70 bg-[#8c1a2b]/15 p-5 text-sm ${className}`}
      style={{ backgroundImage: "url(/christmas/snow.svg)", backgroundSize: "300px 300px" }}
    >
      {body}
    </div>
  );
}
