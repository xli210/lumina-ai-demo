import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { CREDITS_PER_USD, SIGNUP_GRANT_CREDITS } from "@/lib/credits";

/**
 * One product's specifications, written like a help-center reference: plain "label: value" rows,
 * grouped under short headings, with the date the figures were checked. Values come from the
 * constants the tools charge and check with wherever one exists; the page that uses this says
 * where the rest come from.
 */
export interface SpecRow {
  label: string;
  value: ReactNode;
}

export interface SpecSection {
  id: string;
  title: string;
  rows?: SpecRow[];
  bullets?: ReactNode[];
  note?: ReactNode;
}

export interface SpecPageProps {
  path: string;
  product: string;
  title: string;
  intro: ReactNode;
  checked: string; // ISO date the figures were last checked
  appliesTo: string;
  tryHref: string;
  tryLabel: string;
  sections: SpecSection[];
  related: { href: string; label: string }[];
}

function longDate(iso: string): string {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function SpecPage(p: SpecPageProps) {
  const url = `https://nanopocket.ai${p.path}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: p.title,
    url,
    dateModified: p.checked,
    author: { "@type": "Organization", name: "NanoPocket AI LLC", url: "https://nanopocket.ai" },
    publisher: { "@type": "Organization", name: "NanoPocket AI LLC", url: "https://nanopocket.ai" },
    about: { "@type": "SoftwareApplication", name: p.product },
    isPartOf: { "@type": "WebPage", url: "https://nanopocket.ai/docs" },
  };
  return (
    <main className="relative min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <style>{`.spec-row{display:flex;flex-direction:column;gap:.25rem}@media (min-width:640px){.spec-row{flex-direction:row;gap:1.5rem}.spec-row>dt{width:14rem;flex-shrink:0}.spec-row>dd{flex:1}}`}</style>
      <Navbar />
      <article className="px-6 pt-28 pb-20 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
            <Link href="/docs" className="hover:text-foreground">Docs</Link>
            <span className="mx-2">/</span>
            <span>{p.product}</span>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{p.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last checked {longDate(p.checked)} · Applies to {p.appliesTo}
          </p>
          <div className="mt-6 text-base leading-relaxed text-muted-foreground">{p.intro}</div>
          <p className="mt-4 text-sm">
            <Link href={p.tryHref} className="font-medium text-primary hover:underline">{p.tryLabel} →</Link>
          </p>

          <nav aria-label="On this page" className="mt-10 border-t border-border/60 pt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">On this page</p>
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              {p.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted-foreground hover:text-foreground">{s.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          {p.sections.map((s) => (
            <section key={s.id} id={s.id} className="mt-10 scroll-mt-24 border-t border-border/60 pt-6">
              <h2 className="text-xl font-semibold text-foreground">{s.title}</h2>
              {s.rows && (
                <dl className="mt-4 divide-y divide-border/40">
                  {s.rows.map((r) => (
                    <div key={r.label} className="spec-row py-2.5">
                      <dt className="text-sm font-medium text-foreground">{r.label}</dt>
                      <dd className="text-sm leading-relaxed text-muted-foreground">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.bullets && (
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {s.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              )}
              {s.note && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{s.note}</p>}
            </section>
          ))}

          <section className="mt-12 border-t border-border/60 pt-6">
            <h2 className="text-base font-semibold text-foreground">Related</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {p.related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="text-primary hover:underline">{r.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>
      <Footer />
    </main>
  );
}

export const CREDIT_LINE = `1 credit = US$${(1 / CREDITS_PER_USD).toFixed(2)}. Credits are bought in packs; a new account gets ${SIGNUP_GRANT_CREDITS} free credits once.`;
