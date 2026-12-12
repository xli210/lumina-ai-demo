import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FreeTierNoteCopy } from "@/lib/free-tier-notes";

/** A page's own few lines about what is free there (lib/free-tier-notes.ts), with a link to the full table on /face-swap#free. */
export function FreeTierNote({ copy, lang, signUpHref }: { copy: FreeTierNoteCopy; lang: "en" | "pt-BR"; signUpHref: string }) {
  return (
    <section id="free" className="px-6 pb-12">
      <div className="mx-auto max-w-5xl rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">{copy.heading}</h2>
        <ul className="space-y-2">
          {copy.points.map((p) => (
            <li key={p} className="ml-5 list-disc text-sm leading-relaxed text-muted-foreground">{p}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={signUpHref}
            className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {copy.cta} <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link href={lang === "en" ? "/face-swap#free" : "/pt-BR/face-swap#free"} className="text-sm font-medium text-primary hover:underline">
            {lang === "en" ? "Free limits of every tool" : "Limites grátis de todas as ferramentas"}
          </Link>
        </div>
      </div>
    </section>
  );
}
