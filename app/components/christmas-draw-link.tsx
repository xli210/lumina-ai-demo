"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { christmasOn } from "@/lib/christmas";
import { DRAW_RANGE as RANGE, type DrawState } from "@/lib/christmas-draw";

/**
 * Ways into the Christmas daily draw (lib/christmas-draw.ts): the navbar link with a dot while today's gift is
 * unopened, and one line at the top of the home page. Both read /api/christmas/draw once per page view (shared),
 * after mount, so the CDN-cached HTML is the same for everyone. ChristmasDraw announces a finished draw with
 * the "np:draw" event, which clears the dot without a reload.
 */
export const DRAW_EVENT = "np:draw";

// One request serves every link on the page (navbar and home line mount together); it is reused for 20 s, so a
// later page of the visit (after a sign-in, say) asks again. A finished draw replaces it at once (DRAW_EVENT).
let shared: { at: number; p: Promise<DrawState | null> } | null = null;
const REUSE_MS = 20_000;
function loadDrawState(): Promise<DrawState | null> {
  if (!shared || Date.now() - shared.at > REUSE_MS) {
    const p = fetch("/api/christmas/draw", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<DrawState>) : null))
      .catch(() => null)
      .then((d) => {
        if (!d) shared = null; // a failed check is tried again by the next link, not kept
        return d;
      });
    shared = { at: Date.now(), p };
  }
  return shared.p;
}

function useDrawState(): { on: boolean; state: DrawState | null } {
  const [on, setOn] = useState(false);
  const [state, setState] = useState<DrawState | null>(null);
  useEffect(() => {
    if (!christmasOn()) return;
    setOn(true);
    let live = true;
    loadDrawState().then((d) => live && d && setState(d));
    const onDraw = (e: Event) => {
      const d = (e as CustomEvent<DrawState>).detail;
      if (!d) return;
      // Remember it for links mounted later in this visit (the navbar mounts again on every page).
      shared = { at: Date.now(), p: Promise.resolve(d) };
      setState(d);
    };
    window.addEventListener(DRAW_EVENT, onDraw);
    return () => {
      live = false;
      window.removeEventListener(DRAW_EVENT, onDraw);
    };
  }, []);
  return { on, state };
}


function Dot() {
  return (
    <span className="relative flex h-2 w-2" aria-hidden="true">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
    </span>
  );
}

/** Navbar: replaces the Black Friday link for the Christmas window. Dot = signed in and today's gift unopened. */
export function ChristmasNavLink() {
  const { on, state } = useDrawState();
  if (!on) return null;
  const waiting = !!state?.available;
  return (
    <Link
      href="/christmas#draw"
      onClick={() => trackEvent("christmas_nav_click", { waiting: waiting ? 1 : 0 })}
      aria-label={waiting ? "Christmas gift: today's gift is waiting" : "Christmas gift"}
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#8c1a2b] px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-white ring-1 ring-[#e2b04a]/70 transition hover:bg-[#a3202f] sm:px-3 sm:text-xs"
    >
      <span aria-hidden="true">🎁</span>
      <span className="hidden sm:inline">Christmas gift</span>
      {waiting && <Dot />}
    </Link>
  );
}

/** Home page: one line under the What's new line, to the draw in the Christmas band below. */
export function ChristmasHomeLine() {
  const { on, state } = useDrawState();
  if (!on) return null;
  let text: string;
  if (state?.reason === "drawn" && state.today)
    text = `Today's Christmas gift: +${state.today.toLocaleString("en-US")} credits. The next one opens at 00:00 PT`;
  else if (state?.available) text = `Your Christmas gift for today is waiting: ${RANGE}`;
  else if (state && !state.signed_in) text = `Christmas: sign in and open a free gift every day, ${RANGE}`;
  else text = `Christmas: open a free gift every day, ${RANGE}`;
  return (
    <p className="mx-auto -mt-1 max-w-6xl px-6 pb-3 text-center text-sm leading-6">
      <a
        href="#christmas-draw"
        onClick={() => trackEvent("christmas_home_line_click", { waiting: state?.available ? 1 : 0 })}
        className="group inline-flex items-center gap-2 text-foreground/90 transition-colors hover:text-foreground"
      >
        <span aria-hidden="true">🎁</span>
        {state?.available && <Dot />}
        <span>{text}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
    </p>
  );
}
