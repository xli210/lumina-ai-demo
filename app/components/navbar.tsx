"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { Wordmark } from "./wordmark";
import { NavbarAuth } from "./navbar-auth";
import { ChristmasNavLink } from "./christmas-draw-link";
import { BUSINESS_HREF, BUSINESS_LINK_LABEL } from "@/lib/business-link";
import { ChevronDown } from "lucide-react";
import { navMenu, type MenuGroup } from "@/lib/nav-menu";


/** A navbar group: opens on hover or keyboard focus (CSS only). AI Photo / AI Video: one column of online tools; Desktop Apps: photo and video columns. */
function ToolMenu({ group, newLabel }: { group: MenuGroup; newLabel: string }) {
  const two = group.sections.length > 1;
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
      >
        {group.label}
        <ChevronDown className="h-3.5 w-3.5 text-neutral-500 transition-transform group-hover:rotate-180" aria-hidden="true" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className={`grid gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl ${two ? "w-[42rem] grid-cols-2" : "w-[22rem] grid-cols-1"}`}>
          {group.sections.map((sec) => (
            <div key={sec.label || group.key}>
              {sec.label && <p className="mx-3 mb-1 mt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{sec.label}</p>}
              {sec.rows.map((r) => {
                const Icon = r.icon;
                return (
                  <Link key={r.key} href={r.href} className="flex items-start gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-neutral-100">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-black">
                        {r.title}
                        {r.isNew && (
                          <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white">
                            {newLabel}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-neutral-500">
                        {r.task && <><span className="font-medium text-neutral-700">{r.task}</span> · </>}{r.line}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
          {group.more && (
            <Link href={group.more.href} className={`${two ? "col-span-2" : ""} mx-3 mb-1 border-t border-neutral-100 pt-2 text-xs font-semibold text-neutral-600 hover:text-black`}>
              {group.more.label} →
            </Link>
          )}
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-neutral-200">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href={home} className="flex shrink-0 items-center">
          <Wordmark className="h-5 w-auto text-black sm:h-6" />
        </Link>

        {/* The tools, grouped the way they are made: AI Photo and AI Video, each with its online tools and its desktop apps
            (lib/nav-menu.ts). Outside the clipped row below so the menus can open; the links are in the HTML for crawlers. */}
        <div className="hidden shrink-0 items-center gap-1 pl-6 lg:flex xl:pl-10">
          {navMenu(locale).map((g) => (
            <ToolMenu key={g.key} group={g} newLabel={t("new")} />
          ))}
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
          {/* Christmas gift (Dec 24 to Jan 1 PT), in the place of the Black Friday link, which ended on Dec 24. */}
          <ChristmasNavLink />
          <NavbarAuth />
        </div>
      </div>
    </nav>
  );
}
