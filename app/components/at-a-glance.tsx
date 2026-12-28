import Link from "next/link";

/**
 * A short, citable fact block for a product or hub page: two or three sentences that answer the question first,
 * then one table of this product's own facts, then where the figures come from and when the page last changed.
 *
 * Use it once per page, with that page's own facts only. Do not copy the same rows onto several pages: shared facts
 * (credits never expire, no subscription) go in one sentence with a link to /pricing. Change `updated` only when
 * the facts on the page actually change, and keep it equal to the page's JSON-LD dateModified.
 */
export type GlanceRow = { label: string; value: string };
export type GlanceLink = { href: string; text: string };

export function AtAGlance({
  id = "at-a-glance",
  heading,
  lead,
  rows,
  sources,
  updated,
  links = [],
  tone = "light",
  className = "",
  locale = "en",
  labels,
}: {
  id?: string;
  heading: string;
  lead: string;
  rows: GlanceRow[];
  sources: string;
  updated: string;
  links?: GlanceLink[];
  tone?: "light" | "dark";
  className?: string;
  /** For a translated page: the date format, and the words for "Last updated" and "Related". */
  locale?: string;
  labels?: { updated: string; related: string };
}) {
  const dark = tone === "dark";
  const muted = dark ? "text-white/65" : "text-neutral-600";
  const line = dark ? "border-white/15" : "border-neutral-200";
  const strong = dark ? "text-white" : "text-neutral-900";
  const date = new Date(`${updated}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-US" : locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <section id={id} className={`px-6 py-16 ${className}`}>
      <div className="mx-auto max-w-4xl">
        <h2 className={`text-2xl font-bold tracking-tight sm:text-3xl ${strong}`}>{heading}</h2>
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? "text-white/85" : "text-neutral-800"}`}>{lead}</p>
        <div className={`mt-8 overflow-x-auto rounded-xl border ${line}`}>
          <table className="w-full text-left text-sm">
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className={`border-t first:border-t-0 ${line}`}>
                  <th scope="row" className={`w-1/3 px-4 py-3 align-top font-semibold ${strong}`}>{r.label}</th>
                  <td className={`px-4 py-3 leading-relaxed ${muted}`}>{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mt-4 text-xs leading-relaxed ${muted}`}>
          {labels?.updated ?? "Last updated"} <time dateTime={updated}>{date}</time>{locale === "zh-CN" || locale === "ja" ? "。" : ". "}{sources}
        </p>
        {links.length > 0 && (
          <p className={`mt-3 text-sm leading-relaxed ${muted}`}>
            {labels?.related ?? "Related:"}{" "}
            {links.map((l, i) => (
              <span key={l.href}>
                {i > 0 && " · "}
                <Link href={l.href} className={`font-medium underline underline-offset-4 ${strong}`}>{l.text}</Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
