"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { Wordmark } from "./wordmark";
import { NavbarAuth } from "./navbar-auth";
import { blackFridayOn, blackFridayUpcoming } from "@/lib/black-friday";
import { BUSINESS_HREF, BUSINESS_LINK_LABEL } from "@/lib/business-link";
import { ChevronDown } from "lucide-react";
import { NAV_GROUP_LABEL, SPOTEDIT_MENU_TITLE, TOOL_ICON, TOOL_ROW, toolHref, type ToolId } from "@/lib/home-tools";

/** Tools with a NEW badge in the menus. */
const NEW_TOOLS = new Set<ToolId>(["photoHead", "videoFace", "videoHead", "retouch"]);  // retouch = SpotEdit 2.0

/** A navbar group: opens on hover or keyboard focus (CSS only), each item with a one-line description. */
function ToolMenu({ label, items, locale, newLabel }: { label: string; items: ToolId[]; locale: AppLocale; newLabel: string }) {
  const cards = TOOL_ROW[locale].cards;
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
      >
        {label}
        <ChevronDown className="h-3.5 w-3.5 text-neutral-500 transition-transform group-hover:rotate-180" aria-hidden="true" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="w-[22rem] rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
          {items.map((id) => {
            const Icon = TOOL_ICON[id];
            return (
              <div key={id}>
              {/* The two SpotEdit versions under one small heading: "AI photo edit". */}
              {id === "retouch" && (
                <p className="mx-3 mt-1 border-t border-neutral-100 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                  {cards.retouch.title}
                </p>
              )}
              <Link
                href={toolHref(id, locale)}
                className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-neutral-100"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-semibold text-black">
                    {SPOTEDIT_MENU_TITLE[id] ?? cards[id].title}
                    {NEW_TOOLS.has(id) && (
                      <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white">
                        {newLabel}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-neutral-500">{cards[id].line}</span>
                </span>
              </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Static markup only: the signed-in state is resolved in the browser
// (navbar-auth.tsx) so the page HTML is the same for every visitor.
export function Navbar() {
  const t = useTranslations("Ui.nav");
  const locale = useLocale() as AppLocale;
  const isEnglish = locale === "en";
  const home = translatedOrEnglish("/", locale);
  // The Black Friday link (24 Nov to 24 Dec 2026, and the day before it starts).
  const blackFriday = blackFridayOn() || blackFridayUpcoming();
  const groups = NAV_GROUP_LABEL[locale];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-neutral-200">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href={home} className="flex shrink-0 items-center">
          <Wordmark className="h-5 w-auto text-black sm:h-6" />
        </Link>

        {/* The tools, grouped the way they are made: Photo (face swap, head swap, retouch: SpotEdit 2.0 and 1.0) and Video (face swap, head
            swap). Outside the clipped row below so the menus can open; the links are in the HTML for crawlers. */}
        <div className="hidden shrink-0 items-center gap-1 pl-6 lg:flex xl:pl-10">
          <ToolMenu label={groups.photo} items={["photoHead", "photoFace", "retouch", "retouchV1"]} locale={locale} newLabel={t("new")} />
          <ToolMenu label={groups.video} items={["videoFace", "videoHead"]} locale={locale} newLabel={t("new")} />
        </div>

        {/* The middle links take whatever room is left and wrap onto a second line that is clipped, so on a
            narrow window (or a wide font, or zoom) the last links drop out instead of pushing the sign-in
            buttons off the screen. The logo and the right-hand group never shrink. */}
        <div className="hidden h-6 min-w-0 flex-1 flex-wrap items-center justify-center gap-x-5 gap-y-8 overflow-hidden px-6 lg:flex xl:gap-x-7" style={{ justifyContent: "flex-start" }}>
          {isEnglish && (
            <Link href="/#showcase-features" className="hidden whitespace-nowrap text-sm text-neutral-500 transition-colors hover:text-black min-[1700px]:inline">
              {t("showcase")}
            </Link>
          )}
          {isEnglish && (
            <Link href="/#how-it-works" className="hidden whitespace-nowrap text-sm text-neutral-500 transition-colors hover:text-black min-[1700px]:inline">
              {t("howItWorks")}
            </Link>
          )}
          <Link
            href={isEnglish ? "/apps" : `${home}#apps-catalog`}
            className="hidden whitespace-nowrap text-sm text-neutral-500 transition-colors hover:text-black min-[1360px]:inline"
          >
            {t("apps")}
          </Link>
          {isEnglish && (
            <Link href="/#faq" className="hidden whitespace-nowrap text-sm text-neutral-500 transition-colors hover:text-black min-[1360px]:inline">
              {t("faq")}
            </Link>
          )}
          <Link
            href="/download"
            className="hidden whitespace-nowrap text-sm text-neutral-500 transition-colors hover:text-black min-[1200px]:inline"
          >
            {t("download")}
          </Link>
          <a
            href="https://discord.gg/bNfPjfUDAn"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-neutral-400 transition-colors hover:text-[#5865F2] min-[1100px]:block"
            title="Join our Discord"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Top right, next to Sign in, where businesses look for it; this group never shrinks, so it shows on every desktop width. */}
          <Link
            href={BUSINESS_HREF}
            className="hidden whitespace-nowrap text-sm font-medium text-neutral-700 transition-colors hover:text-black lg:inline"
          >
            {BUSINESS_LINK_LABEL[locale]}
          </Link>
          {blackFriday && (
            <Link
              href={translatedOrEnglish("/black-friday", locale)}
              className="hidden items-center gap-1 whitespace-nowrap rounded-full bg-neutral-950 px-2.5 py-1 text-[11px] sm:inline-flex font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/60 transition hover:bg-neutral-800 sm:px-3 sm:text-xs"
            >
              <span aria-hidden>✦</span> Black Friday
            </Link>
          )}
          <NavbarAuth />
        </div>
      </div>
    </nav>
  );
}
