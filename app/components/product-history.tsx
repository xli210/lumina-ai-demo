import Link from "next/link";
import { productHistory, whatsNewLongDate, type ProductLine } from "@/lib/whats-new";

/**
 * "Version history" on a product page: every update of that product line from lib/whats-new.ts, newest first, with what
 * changed and, where we measured it, the figure. The same entries are on /whats-new, so a change is written once.
 * English only; pages in other languages leave it out. `dark` is for the black launch pages (text-white on black),
 * otherwise it follows the site theme.
 */
export function ProductHistory({
  product,
  name,
  dark = false,
  className = "",
  only,
}: {
  product: ProductLine;
  /** Show only these entry ids (e.g. the Neo page shows Neo's entries, not the whole video face swap line). */
  only?: readonly string[];
  /** The product's name, for the heading. */
  name: string;
  dark?: boolean;
  className?: string;
}) {
  const entries = productHistory(product).filter((e) => !only || only.includes(e.id));
  if (entries.length === 0) return null;
  const t = dark
    ? { h: "text-white", sub: "text-neutral-500", date: "text-neutral-500", title: "text-white", body: "text-neutral-400", rule: "border-white/10", link: "text-white" }
    : { h: "text-foreground", sub: "text-muted-foreground", date: "text-muted-foreground", title: "text-foreground", body: "text-muted-foreground", rule: "border-border", link: "text-primary" };
  return (
    <section id="version-history" aria-labelledby="version-history-h" className={`scroll-mt-28 px-6 ${className}`}>
      <div className="mx-auto max-w-5xl">
        <h2 id="version-history-h" className={`text-2xl font-semibold tracking-tight sm:text-3xl ${t.h}`}>
          {name}: version history
        </h2>
        <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${t.sub}`}>
          What changed and when, newest first. Figures are from our own tests on the live service; how each was measured is
          written next to it. Every update across NanoPocket is on{" "}
          <Link href="/whats-new" className={`font-medium underline-offset-4 hover:underline ${t.link}`}>What&apos;s new</Link>.
        </p>
        <ol className="mt-8">
          {entries.map((e) => (
            <li key={e.id} className={`grid gap-1 border-t py-6 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6 ${t.rule}`}>
              <time dateTime={e.date} className={`pt-0.5 text-sm ${t.date}`}>{whatsNewLongDate(e.date)}</time>
              <div className="max-w-2xl">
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
          ))}
        </ol>
      </div>
    </section>
  );
}
