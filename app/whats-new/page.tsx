import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { VERSION_HISTORY_PAGE, WHATS_NEW, whatsNewLongDate } from "@/lib/whats-new";

/**
 * Every product update, newest first, from lib/whats-new.ts (the same list the home page's one
 * "New" line reads). Dated, one line each, and a link to the page with details, so people and
 * chatbots can both see what changed and when. Added 2026-12-18 in place of the home page's
 * scrolling What's new bar. Since 2026-12-24 the details and figures are written only in each
 * product page's Version history (VERSION_HISTORY_PAGE); this page links there instead of
 * repeating them. Products without such a page still show their details here.
 */

const URL_ = "https://nanopocket.ai/whats-new";
const TITLE = "What's new at NanoPocket: product updates";
const DESCRIPTION =
  "Every NanoPocket update, newest first, with its date: video and photo face swap, head swap, SpotEdit photo editing and the desktop apps.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/whats-new" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL_, siteName: "NanoPocket", type: "website" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "What's new at NanoPocket",
  url: URL_,
  description: DESCRIPTION,
  dateModified: WHATS_NEW[0]?.date,
  publisher: { "@type": "Organization", name: "NanoPocket", url: "https://nanopocket.ai" },
  mainEntity: {
    "@type": "ItemList",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: WHATS_NEW.length,
    itemListElement: WHATS_NEW.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Article",
        headline: e.title,
        description: e.text,
        datePublished: e.date,
        url: `https://nanopocket.ai${e.href}`,
      },
    })),
  },
};

export default function WhatsNewPage() {
  return (
    <main className="relative min-h-screen bg-black">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <article className="pb-24 pt-24 lg:pt-32">
        <header className="mx-auto max-w-6xl px-6">
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-6xl">
            What&apos;s new
            <span className="block text-neutral-500">Newest first.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-7 text-neutral-400">
            Every change to NanoPocket that you can see or use, with the day it went live. What changed in detail, the
            figures and how we measured them are in each product&apos;s version history, linked from every entry.
          </p>
        </header>

        <ol className="mx-auto mt-20 max-w-6xl px-6">
          {WHATS_NEW.map((e) => {
            const history = VERSION_HISTORY_PAGE[e.product];
            const historyHref = history ? `${history}#version-history` : undefined;
            const showDetails = !history && e.details && e.details.length > 0;
            const detailsHref = history && e.href === history ? historyHref! : e.href;
            return (
              <li
                key={e.id}
                id={e.id}
                className="grid scroll-mt-28 gap-2 border-t border-white/10 py-10 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-8"
              >
                <time dateTime={e.date} className="pt-1.5 text-sm text-neutral-500">
                  {whatsNewLongDate(e.date)}
                </time>
                <div className="max-w-2xl">
                  <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">{e.title}</h2>
                  <p className="mt-3 text-[17px] leading-7 text-neutral-400">{e.text}</p>
                  {showDetails && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-neutral-400">
                      {e.details!.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                    <Link
                      href={detailsHref}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-white underline-offset-4 hover:underline"
                    >
                      Details <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                    {historyHref && detailsHref !== historyHref && (
                      <Link
                        href={historyHref}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 underline-offset-4 hover:text-white hover:underline"
                      >
                        Version history <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </article>
      <Footer />
    </main>
  );
}
