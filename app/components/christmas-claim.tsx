"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChristmasDraw } from "@/app/components/christmas-draw";
import { DRAW_RANGE } from "@/lib/christmas-draw";
import {
  CHRISTMAS_BUYS,
  CHRISTMAS_CREDITS,
  CHRISTMAS_ENDS_LABEL,
  CHRISTMAS_HEADLINE,
  CHRISTMAS_LINE,
  CHRISTMAS_NOT_ELIGIBLE,
  CHRISTMAS_PATH,
  CHRISTMAS_SOLD_OUT,
  type ChristmasState,
} from "@/lib/christmas";

/**
 * The Christmas gift (lib/christmas.ts) with its claim button. Reads /api/christmas after mount, so a
 * CDN-cached page shows each visitor their own state. Billing wording: English on every locale.
 *
 * variant "band": the homepage section (big figure, one line, footnote).
 * variant "card": a box on /credits, /account and the Christmas page.
 */
export function ChristmasClaim({
  variant = "card",
  className = "",
  showRulesLink = true,
  showDrawLink = true,
}: {
  variant?: "band" | "card";
  className?: string;
  showRulesLink?: boolean;
  /** Card only: a line pointing to the daily draw (off where the draw sits right below). */
  showDrawLink?: boolean;
}) {
  const [state, setState] = useState<ChristmasState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/christmas", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ChristmasState | null) => live && d && setState(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!state || !state.on) return null;

  const claim = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/christmas", { method: "POST" });
      const d = (await r.json().catch(() => null)) as (ChristmasState & { credits?: number }) | null;
      if (!r.ok || !d) throw new Error("claim failed");
      setState(d);
      if (d.claimed && d.credits) {
        setGranted(true);
        const w = window as unknown as { gtag?: (...a: unknown[]) => void };
        w.gtag?.("event", "christmas_claim", { credits: d.credits });
      }
    } catch {
      setError("Something went wrong. Please try again in a minute.");
    } finally {
      setBusy(false);
    }
  };

  const band = variant === "band";
  const btn = band ? "bg-white text-[#8c1a2b]" : "bg-primary text-primary-foreground";
  const muted = band ? "text-white/80" : "text-muted-foreground";
  const strong = band ? "text-white" : "text-foreground";
  const here = typeof window !== "undefined" ? window.location.pathname : CHRISTMAS_PATH;
  let action: React.ReactNode;
  if (!state.signed_in) {
    action = (
      <Link
        href={`/auth/login?next=${encodeURIComponent(here)}`}
        className={`inline-flex items-center rounded-full ${btn} px-5 py-2.5 text-sm font-semibold hover:opacity-90`}
      >
        Sign in to claim
      </Link>
    );
  } else if (state.claimed) {
    action = (
      <p className={`text-sm font-medium ${strong}`}>
        {granted ? `${CHRISTMAS_CREDITS} credits added to your account.` : "You have claimed your Christmas credits."} Use them by{" "}
        {CHRISTMAS_ENDS_LABEL}.
      </p>
    );
  } else if (state.available) {
    action = (
      <button
        type="button"
        onClick={claim}
        disabled={busy}
        className={`inline-flex items-center rounded-full ${btn} px-5 py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-60`}
      >
        {busy ? "Adding…" : `Claim ${CHRISTMAS_CREDITS} credits`}
      </button>
    );
  } else if (state.reason === "sold_out") {
    action = <p className={`text-sm ${muted}`}>{CHRISTMAS_SOLD_OUT}</p>;
  } else if (state.reason === "not_eligible") {
    action = <p className={`max-w-2xl text-sm ${muted}`}>{CHRISTMAS_NOT_ELIGIBLE}</p>;
  } else {
    action = <p className={`text-sm ${muted}`}>The Christmas credits can't be checked right now. Please try again later.</p>;
  }

  const rules = showRulesLink && (
    <Link href={CHRISTMAS_PATH} className={band ? "text-white underline underline-offset-4" : "text-primary underline-offset-4 hover:underline"}>
      Rules
    </Link>
  );

  if (band) {
    return (
      <section id="christmas" aria-label="Christmas gift" className={`scroll-mt-24 px-4 py-10 sm:px-6 ${className}`}>
        <div
          className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-[#8c1a2b] text-white"
          style={{ backgroundImage: "url(/christmas/snow.svg)", backgroundSize: "300px 300px" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/christmas/garland.svg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full select-none" />
          <div className="relative px-6 pb-8 pt-[19%] sm:px-10 md:pt-[16%]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3d9a4]">Merry Christmas from NanoPocket</p>
            <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
                <span className="text-6xl font-bold leading-none tracking-tight text-[#f3d9a4] sm:text-7xl">{CHRISTMAS_CREDITS}</span>
                <div className="min-w-0">
                  <h2 className="font-serif text-2xl italic text-white sm:text-3xl">Free credits for Christmas</h2>
                  <p className="mt-1 max-w-xl text-sm text-white/85">
                    {CHRISTMAS_LINE} That is {CHRISTMAS_BUYS}.
                  </p>
                </div>
              </div>
              <div className="shrink-0">{action}</div>
            </div>
            {error && <p className="mt-3 text-sm text-white">{error}</p>}
            <ChristmasDraw variant="band" className="mt-6" />
            <p className="mt-6 text-xs text-white/70">
              One claim per account; accounts our free-credit checks refuse can&apos;t claim. Unspent Christmas credits are taken back after{" "}
              {CHRISTMAS_ENDS_LABEL}. {rules}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      className={`rounded-xl border border-[#8c1a2b]/70 bg-[#8c1a2b]/15 p-4 text-sm ${className}`}
      style={{ backgroundImage: "url(/christmas/snow.svg)", backgroundSize: "300px 300px" }}
    >
      <p className="font-medium text-foreground">
        <span aria-hidden="true" className="mr-1.5 text-[#e2b04a]">&#10052;</span>
        {CHRISTMAS_HEADLINE}
      </p>
      <p className="mt-0.5 text-muted-foreground">
        {CHRISTMAS_LINE} That is {CHRISTMAS_BUYS}. {rules}
      </p>
      <div className="mt-3">{action}</div>
      {error && <p className="mt-2 text-destructive">{error}</p>}
      {showDrawLink && (
        <p className="mt-3 border-t border-[#8c1a2b]/40 pt-3 text-muted-foreground">
          <span aria-hidden="true" className="mr-1.5">🎁</span>
          Also: open a free gift every day until {CHRISTMAS_ENDS_LABEL}, {DRAW_RANGE}.{" "}
          <Link href="/christmas#draw" className="font-medium text-primary underline-offset-4 hover:underline">
            Open today&apos;s gift
          </Link>
        </p>
      )}
    </div>
  );
}
