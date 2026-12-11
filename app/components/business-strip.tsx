import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import type { AppLocale } from "@/lib/i18n/locales";
import { BUSINESS_HREF, BUSINESS_STRIP } from "@/lib/business-link";

/** Home page band above the FAQ that leads businesses to /business (API, volume credits, invoices, team licences). */
export function BusinessStrip({ locale }: { locale: AppLocale }) {
  const c = BUSINESS_STRIP[locale];
  return (
    <section id="business" aria-label={c.eyebrow} className="px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 rounded-2xl border border-border/60 bg-muted/30 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Building2 className="h-4 w-4" aria-hidden />
            {c.eyebrow}
          </div>
          <h2 className="mb-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{c.heading}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{c.body}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1.5 md:items-end">
          <Link
            href={BUSINESS_HREF}
            className="inline-flex items-center rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition hover:opacity-90"
          >
            {c.button} <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          {c.note && <span className="text-xs text-muted-foreground">{c.note}</span>}
        </div>
      </div>
    </section>
  );
}
