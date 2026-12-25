"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Film, Image as ImageIcon, Menu, Monitor } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LocaleSwitcher } from "./locale-switcher";
import { BUSINESS_HREF, BUSINESS_LINK_LABEL } from "@/lib/business-link";
import { navMenu } from "@/lib/nav-menu";

/**
 * The navigation below the md breakpoint, where the link row is hidden.
 *
 * Before this the bar simply had no menu on a phone: the links vanished and
 * "Sign In" plus "Get Started" pushed the page 40px wider than the screen.
 * Now "Sign In" lives here, the bar keeps only the logo, "Get Started" and
 * this button, and every link the desktop bar has is reachable.
 *
 * Styled to match the bar it opens from (white, black text), not the dark
 * page behind it.
 */

const SECONDARY = [
  { href: "/#showcase-features", key: "showcase", englishOnly: true },
  { href: "/#how-it-works", key: "howItWorks", englishOnly: true },
  { href: "/#faq", key: "faq", englishOnly: true },
  { href: "/download", key: "download" },
];

export function MobileNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const t = useTranslations("Ui.nav");
  const locale = useLocale() as AppLocale;
  const isEnglish = locale === "en";

  const row =
    "block whitespace-nowrap rounded-lg px-3 py-3 text-base transition-colors hover:bg-neutral-100";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-black transition-colors hover:bg-neutral-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[85%] max-w-xs border-neutral-200 bg-white p-0 text-black"
      >
        <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
        <SheetDescription className="sr-only">
          {t("siteNavigation")}
        </SheetDescription>

        <nav className="flex h-full flex-col overflow-y-auto px-4 pb-6 pt-16">
          {/* Same groups, rows and order as the desktop bar (lib/nav-menu.ts). Each group folds (closed by default) so the
              menu opens short; the group name is clearly bigger than a product, and each product row leads with its own name. */}
          {navMenu(locale).map((g) => {
            const GroupIcon = g.key === "photo" ? ImageIcon : g.key === "video" ? Film : Monitor;
            return (
              <details key={g.key} className="group border-b border-neutral-200">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-4 [&::-webkit-details-marker]:hidden">
                  <GroupIcon className="h-5 w-5 text-neutral-500" strokeWidth={1.75} aria-hidden="true" />
                  <span className="flex-1 text-lg font-bold text-black">{g.label}</span>
                  <ChevronDown className="h-5 w-5 text-neutral-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pb-3">
                  {g.sections.map((sec, i) => {
                    return (
                      <div key={sec.label || g.key} className={i > 0 ? "mt-2" : ""}>
                        {sec.label && (
                          <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{sec.label}</div>
                        )}
                        {sec.rows.map((r) => (
                          <Link key={r.key} href={r.href} onClick={close} className="block rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                            <span className="flex items-center gap-2 text-[15px] font-semibold text-black">
                              {r.title}
                              {r.isNew && (
                                <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white">
                                  {t("new")}
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block text-xs leading-snug text-neutral-500">
                              {r.task && <><span className="font-medium text-neutral-700">{r.task}</span> · </>}{r.line}
                            </span>
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                  {g.more && (
                    <Link href={g.more.href} onClick={close} className="block px-3 pt-2 text-sm font-semibold text-neutral-600 hover:text-black">
                      {g.more.label} →
                    </Link>
                  )}
                </div>
              </details>
            );
          })}

          <div className="my-2" />

          <div className="space-y-0.5">
            {SECONDARY.filter((l) => isEnglish || !l.englishOnly).map((l) => (
              <Link
                key={l.href}
                href={!isEnglish && l.href === "/apps" ? `${translatedOrEnglish("/", locale)}#apps-catalog` : l.href}
                onClick={close}
                className={`${row} text-neutral-600 hover:text-black`}
              >
                {t(l.key)}
              </Link>
            ))}
            <Link href={BUSINESS_HREF} onClick={close} className={`${row} text-neutral-600 hover:text-black`}>
              {BUSINESS_LINK_LABEL[locale]}
            </Link>
            <a
              href="https://discord.gg/bNfPjfUDAn"
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className={`${row} text-neutral-600 hover:text-black`}
            >
              Discord
            </a>
          </div>

          <div className="mt-auto space-y-4 pt-6">
            {!isLoggedIn && (
              <Link
                href="/auth/login"
                onClick={close}
                className="block rounded-full border border-neutral-300 py-3 text-center text-base font-medium text-black transition-colors hover:bg-neutral-100"
              >
                {t("signIn")}
              </Link>
            )}
            <LocaleSwitcher className="justify-center text-sm" />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
