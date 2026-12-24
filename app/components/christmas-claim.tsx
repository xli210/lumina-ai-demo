"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
}: {
  variant?: "band" | "card";
  className?: string;
  showRulesLink?: boolean;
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

  const here = typeof window !== "undefined" ? window.location.pathname : CHRISTMAS_PATH;
  let action: React.ReactNode;
  if (!state.signed_in) {
    action = (
      <Link
        href={`/auth/login?next=${encodeURIComponent(here)}`}
        className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        Sign in to claim
      </Link>
    );
  } else if (state.claimed) {
    action = (
      <p className="text-sm font-medium text-foreground">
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
        className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
      >
        {busy ? "Adding…" : `Claim ${CHRISTMAS_CREDITS} credits`}
      </button>
    );
  } else if (state.reason === "sold_out") {
    action = <p className="text-sm text-muted-foreground">{CHRISTMAS_SOLD_OUT}</p>;
  } else if (state.reason === "not_eligible") {
    action = <p className="max-w-2xl text-sm text-muted-foreground">{CHRISTMAS_NOT_ELIGIBLE}</p>;
  } else {
    action = <p className="text-sm text-muted-foreground">The Christmas credits can't be checked right now. Please try again later.</p>;
  }

  const rules = showRulesLink && (
    <Link href={CHRISTMAS_PATH} className="text-primary underline-offset-4 hover:underline">
      Rules
    </Link>
  );

  if (variant === "band") {
    return (
      <section aria-label="Christmas gift" className={`px-4 py-10 sm:px-6 ${className}`}>
        <div className="mx-auto max-w-6xl border-y border-border py-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-baseline gap-5">
              <span className="text-6xl font-bold leading-none tracking-tight text-foreground sm:text-7xl">{CHRISTMAS_CREDITS}</span>
              <div>
                <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Free credits for Christmas</h2>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                  {CHRISTMAS_LINE} That is {CHRISTMAS_BUYS}.
                </p>
              </div>
            </div>
            <div className="shrink-0">{action}</div>
          </div>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <p className="mt-5 text-xs text-muted-foreground">
            One claim per account; accounts our free-credit checks refuse can&apos;t claim. Unspent Christmas credits are taken back after{" "}
            {CHRISTMAS_ENDS_LABEL}. {rules}
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className={`rounded-xl border border-border bg-card/40 p-4 text-sm ${className}`}>
      <p className="font-medium text-foreground">{CHRISTMAS_HEADLINE}</p>
      <p className="mt-0.5 text-muted-foreground">
        {CHRISTMAS_LINE} That is {CHRISTMAS_BUYS}. {rules}
      </p>
      <div className="mt-3">{action}</div>
      {error && <p className="mt-2 text-destructive">{error}</p>}
    </div>
  );
}
