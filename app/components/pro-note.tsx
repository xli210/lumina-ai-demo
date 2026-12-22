"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ProNoteData {
  active: boolean;
  signed_in?: boolean;
  note?: string;
  headswap_note?: string;
}

/**
 * NanoPocket Pro on the video pages (/video-face-swap, /video-head-swap) and the HeadSwap Pro launch page: the sentence
 * /api/pro gives (lib/pro-member.ts proVideoNote, or proHeadSwapNote for kind="headswap"), so a member sees that the
 * account is Pro and anyone else sees how their use counts toward it, with their own last 30 days when signed in. Read
 * after the page loads, so the page itself stays cacheable. Billing wording, so English on every locale. Shows nothing if
 * the call fails. tone="dark" is for the black HeadSwap Pro page.
 */
export function ProNote({
  className = "",
  kind = "video",
  tone = "default",
}: {
  className?: string;
  kind?: "video" | "headswap";
  tone?: "default" | "dark";
}) {
  const [data, setData] = useState<ProNoteData | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/pro", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ProNoteData | null) => {
        if (live && d) setData(d);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const note = kind === "headswap" ? data?.headswap_note : data?.note;
  if (!data || !note) return null;
  const dark = tone === "dark";
  return (
    <aside
      className={
        dark
          ? `rounded-2xl border border-white/15 bg-black/40 px-5 py-4 text-left text-sm leading-relaxed backdrop-blur ${className}`
          : `rounded-xl border border-border bg-card p-4 text-sm leading-relaxed sm:p-5 ${className}`
      }
    >
      <span className={dark ? "font-semibold text-white/90" : "font-semibold text-foreground"}>NanoPocket Pro </span>
      <span className={dark ? "text-white/65" : "text-muted-foreground"}>{note} </span>
      <Link
        href={data.signed_in ? "/account#pro" : "/credits"}
        className={dark ? "font-medium text-white underline-offset-4 hover:underline" : "font-medium text-primary underline-offset-4 hover:underline"}
      >
        {data.active ? "See your perks" : data.signed_in ? "Where you stand" : "Credit packs"}
      </Link>
    </aside>
  );
}
