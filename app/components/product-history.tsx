import Link from "next/link";
import { productHistory, whatsNewLongDate, type ProductLine } from "@/lib/whats-new";
import { HISTORY_I18N, HISTORY_UI } from "@/lib/whats-new-i18n";
import type { AppLocale } from "@/lib/i18n/locales";

/**
 * "Updates and fixes" (id version-history, also #updates) on a product page: every update, fix and improvement of that product line from lib/whats-new.ts, newest first, with what
 * changed and, where we measured it, the figure. The same entries are on /whats-new, so a change is written once.
 * In other languages (`locale`), the entries come from lib/whats-new-i18n.ts; an entry not translated there yet is left out
 * rather than shown in English. `dark` is for the black launch pages (text-white on black),
 * otherwise it follows the site theme.
 */
/** Entries shown before "Show earlier updates"; the rest stay in the page (in a <details>), so crawlers read them all. */
const SHOWN = 5;

export function ProductHistory({
  product,
  name,
  dark = false,
  className = "",
  only,
  locale = "en",
}: {
  product: ProductLine;
  /** Show only these entry ids (e.g. the Neo page shows Neo's entries, not the whole video face swap line). */
  only?: readonly string[];
  /** The product's name, for the heading. */
  name: string;
  dark?: boolean;
  className?: string;
  locale?: AppLocale;
}) {
  const ui = locale === "en" ? null : HISTORY_UI[locale];
  const entries = productHistory(product)
    .filter((e) => !only || only.includes(e.id))
    .flatMap((e) => {
      if (!ui || locale === "en") return [e];
      const tr = HISTORY_I18N[e.id]?.[locale];
      return tr ? [{ ...e, title: tr.title, text: tr.text, details: tr.details }] : [];
    });
  const dateOf = (iso: string) => {
    if (locale === "en") return whatsNewLongDate(iso);
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" });
  };
  if (entries.length === 0) return null;
  const t = dark
    ? { h: "text-white", sub: "text-neutral-500", date: "text-neutral-500", title: "text-white", body: "text-neutral-400", rule: "border-white/10", link: "text-white" }
    : { h: "text-foreground", sub: "text-muted-foreground", date: "text-muted-foreground", title: "text-foreground", body: "text-muted-foreground", rule: "border-border", link: "text-primary" };
  const badge = (k: "fixed" | "improved") =>
    k === "fixed"
      ? { label: ui?.fixed ?? "Fix", cls: dark ? "bg-white/10 text-neutral-300" : "bg-muted text-muted-foreground" }
      : { label: ui?.improved ?? "Improvement", cls: dark ? "bg-white/10 text-neutral-300" : "bg-muted text-muted-foreground" };
  const item = (e: (typeof entries)[number]) => (
    <li key={e.id} className={`grid gap-1 border-t py-6 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6 ${t.rule}`}>
      <time dateTime={e.date} className={`pt-0.5 text-sm ${t.date}`}>{dateOf(e.date)}</time>
      <div className="max-w-2xl">
        {e.kind && (
          <span className={`mb-1.5 inline-block rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${badge(e.kind).cls}`}>
            {badge(e.kind).label}
          </span>
        )}
        <h3 className={`text-base font-semibold ${t.title}`}>{e.title}</h3>
        <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{e.text}</p>
        {e.details && e.details.length > 0 && (
          <ul className={`mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed ${t.body}`}>
            {e.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
  return (
    <section id="version-history" aria-labelledby="version-history-h" className={`scroll-mt-28 px-6 ${className}`}>
      <div id="updates" className="mx-auto max-w-5xl scroll-mt-28">
        <h2 id="version-history-h" className={`text-2xl font-semibold tracking-tight sm:text-3xl ${t.h}`}>
          {ui ? ui.heading.replace("{name}", name) : `${name}: updates and fixes`}
        </h2>
        {ui ? (
          <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${t.sub}`}>
            {ui.intro}{" "}
            <Link href="/whats-new" className={`font-medium underline-offset-4 hover:underline ${t.link}`}>{ui.link}</Link>
            {locale === "zh-CN" || locale === "ja" ? "。" : "."}
          </p>
        ) : (
          <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${t.sub}`}>
            New features, improvements and bug fixes, newest first, with the day each went live. Figures are from our own
            tests on the live service; how each was measured is written next to it. Every update across NanoPocket is on{" "}
            <Link href="/whats-new" className={`font-medium underline-offset-4 hover:underline ${t.link}`}>What&apos;s new</Link>.
          </p>
        )}
        <ol className="mt-8">{entries.slice(0, SHOWN).map(item)}</ol>
        {entries.length > SHOWN && (
          <details className="group">
            <summary className={`cursor-pointer list-none border-t py-4 text-sm font-medium ${t.rule} ${t.link}`}>
              <span className="group-open:hidden">{ui?.more ? ui.more.replace("{n}", String(entries.length - SHOWN)) : `Show ${entries.length - SHOWN} earlier updates`}</span>
              <span className="hidden group-open:inline">{ui?.less ?? "Show fewer"}</span>
            </summary>
            <ol>{entries.slice(SHOWN).map(item)}</ol>
          </details>
        )}
      </div>
    </section>
  );
}
