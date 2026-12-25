"use client";

import type { ReactNode } from "react";

/** What a button on the page can set in the generator (./generator.tsx listens for PREFILL_EVENT on window). */
export type Prefill = {
  source?: "ours" | "photo" | "own";
  byRecording?: boolean;
  text?: string;
  voice?: string;
  lang?: string;
  style?: string;
  tpl?: string;
};
export const PREFILL_EVENT = "ai-avatar-prefill";

/** A button that sets the generator up (a way of using it, or an example's script) and scrolls to it. */
export function PrefillButton({ prefill, className, children }: { prefill: Prefill; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent<Prefill>(PREFILL_EVENT, { detail: prefill }));
        document.getElementById("make")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {children}
    </button>
  );
}
