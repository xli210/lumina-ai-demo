"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { whatsNewHomeEntry, whatsNewShortDate } from "@/lib/whats-new";

/**
 * One line at the top of the home page: the newest update only, with its date, and a link to the
 * full list at /whats-new. Replaces the scrolling What's new bar (owner 2026-12-18: five items at
 * once, nobody could tell what was new). Clicks go to GA4 as whats_new_click.
 */
export function WhatsNewLine() {
  const latest = whatsNewHomeEntry();
  if (!latest) return null;
  return (
    <p className="mx-auto max-w-6xl px-6 pb-3 text-center text-sm leading-6">
      <Link
        href={latest.href}
        onClick={() => trackEvent("whats_new_click", { id: latest.id, where: "home_line" })}
        className="group text-foreground/90 transition-colors hover:text-foreground"
      >
        <span className="mr-2 font-semibold text-primary">New</span>
        <span className="mr-2 whitespace-nowrap text-muted-foreground/70">{whatsNewShortDate(latest.date)}</span>
        {latest.short ?? latest.title}
        <ArrowRight className="ml-1.5 inline h-3.5 w-3.5 align-[-2px] transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
      <Link
        href="/whats-new"
        onClick={() => trackEvent("whats_new_click", { id: "all", where: "home_line" })}
        className="ml-4 whitespace-nowrap text-muted-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        All updates
      </Link>
    </p>
  );
}
