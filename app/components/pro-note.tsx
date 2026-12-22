"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ProNoteData {
  active: boolean;
  signed_in?: boolean;
  note?: string;
}

/**
 * NanoPocket Pro on the video pages (/video-face-swap, /video-head-swap): the sentence /api/pro gives
 * (lib/pro-member.ts proVideoNote), so a member sees that the account is Pro and anyone else sees that video counts toward
 * it, with their own last 30 days when signed in. Read after the page loads, so the page itself stays cacheable.
 * Billing wording, so English on every locale. Shows nothing if the call fails.
 */
export function ProNote({ className = "" }: { className?: string }) {
  const [data, setData] = useState<ProNoteData | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/pro", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ProNoteData | null) => {
        if (live && d?.note) setData(d);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!data?.note) return null;
  return (
    <aside className={`rounded-xl border border-border bg-card p-4 text-sm leading-relaxed sm:p-5 ${className}`}>
      <span className="font-semibold text-foreground">NanoPocket Pro </span>
      <span className="text-muted-foreground">{data.note} </span>
      <Link
        href={data.signed_in ? "/account#pro" : "/credits"}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {data.active ? "See your perks" : data.signed_in ? "Where you stand" : "Credit packs"}
      </Link>
    </aside>
  );
}
