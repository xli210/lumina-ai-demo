"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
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
import { NAV_GROUP_LABEL } from "@/lib/home-tools";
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
  { href: "/apps", key: "apps" },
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
          {/* Same groups, rows and order as the desktop bar (lib/nav-menu.ts): online tools, then desktop apps, every row the same shape. */}
          {navMenu(locale).map((g) => (
            <div key={g.key} className="mb-3">
              <div className="px-3 pb-1 pt-2 text-sm font-semibold text-black">{NAV_GROUP_LABEL[locale][g.key]}</div>
              {g.sections.map((sec) => (
                <div key={sec.label}>
                  <div className="px-3 pb-0.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{sec.label}</div>
                  {sec.rows.map((r) => (
                    <Link key={r.key} href={r.href} onClick={close} className="block rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                      <span className="flex flex-wrap items-center gap-x-1.5 text-[15px] font-semibold text-black">
                        {r.title}
                        <span className="text-xs font-normal text-neutral-400">{r.product}</span>
                        {r.isNew && (
                          <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white">
                            {t("new")}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-neutral-500">{r.line}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          ))}

          <div className="my-3 border-t border-neutral-200" />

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
