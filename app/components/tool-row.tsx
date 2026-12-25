import Link from "next/link";
import type { AppLocale } from "@/lib/i18n/locales";
import { TOOL_ICON, TOOL_LAUNCH, TOOL_ORDER, TOOL_ROW } from "@/lib/home-tools";
import { FACESWAP_PRO_CARD } from "@/lib/faceswap-pro-card-copy";
import { SPOTEDIT2_CARD } from "@/lib/spotedit2-card-copy";
import { SPOTEDIT2_LAUNCH_PERCENT_OFF, spotedit2LaunchOn } from "@/lib/spotedit2";

/**
 * Home page, in the first screen (desktop: under the free offer, above the hero; phone: right after the hero): the five online tools in one row (two columns on a phone), video first, each
 * straight into its tool with its price. So a visitor sees in one look everything the site does.
 */
export function ToolRow({ locale, id = "tools", className = "" }: { locale: AppLocale; id?: string; className?: string }) {
  const row = TOOL_ROW[locale];
  return (
    <section id={id} aria-label={row.heading} className={`relative z-10 px-4 py-6 sm:px-6 ${className}`}>
      <div className="mx-auto max-w-6xl">
        {/* Not a heading: the page H1 comes after this row on desktop, and the outline should stay as it was. */}
        <p className="mb-3 text-lg font-semibold tracking-tight text-foreground">{row.heading}</p>
        <ul className={`grid grid-cols-2 gap-3 md:grid-cols-3 ${TOOL_ORDER.length === 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
          {TOOL_ORDER.map((id, i) => {
            const wideLast = i === TOOL_ORDER.length - 1 && TOOL_ORDER.length % 2 === 1; // (an odd count: the last card fills the phone row)
            const c = row.cards[id];
            const Icon = TOOL_ICON[id];
            return (
              <li key={id} className={wideLast ? "col-span-2 md:col-span-1" : undefined}>
                <Link
                  href={TOOL_LAUNCH[id]}
                  className="flex h-full flex-col rounded-2xl border border-border/60 bg-muted/30 p-4 transition-colors hover:border-foreground/40 hover:bg-muted/50"
                >
                  <span className="mb-2.5 flex items-start justify-between gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/40 text-foreground/80">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    {/* FaceSwap Pro 1.0 went live 2026-12-22. */}
                    {id === "photoFace" && (
                      <span className="whitespace-nowrap rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-500">
                        {FACESWAP_PRO_CARD[locale].badge}
                      </span>
                    )}
                    {id === "presenter" && (
                      <span className="whitespace-nowrap rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-500">
                        {FACESWAP_PRO_CARD[locale].badge}
                      </span>
                    )}
                    {/* SpotEdit 2.0 went live 2026-12-16: its card says so in every language. */}
                    {id === "retouch" && (
                      <span className="whitespace-nowrap rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-500">
                        {SPOTEDIT2_CARD[locale].badge}
                        {spotedit2LaunchOn() ? ` · −${SPOTEDIT2_LAUNCH_PERCENT_OFF}%` : ""}
                      </span>
                    )}
                  </span>
                  <span className="text-base font-semibold leading-snug text-foreground">{c.title}</span>
                  {/* Phone: only the wide last card (photo edit) keeps its line; it needs it most. */}
                  <span
                    className={`mt-1 flex-1 text-sm leading-snug text-muted-foreground ${wideLast ? "block" : "hidden sm:block"}`}
                  >
                    {c.line}
                  </span>
                  {!wideLast && <span className="flex-1 sm:hidden" />}
                  <span className="mt-3 text-xs font-medium text-foreground/80">{c.price}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
