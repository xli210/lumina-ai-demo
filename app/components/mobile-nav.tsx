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
import { NAV_GROUP_LABEL, SPOTEDIT_MENU_TITLE, TOOL_ROW, toolHref, type ToolId } from "@/lib/home-tools";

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

// Same groups, tools and order as the desktop bar (lib/home-tools.ts).
const GROUPS: { key: "photo" | "video"; items: ToolId[] }[] = [
  { key: "photo", items: ["photoHead", "photoFace", "retouch", "retouchV1"] },
  { key: "video", items: ["videoFace", "videoHead"] },
];
const NEW_TOOLS = new Set<ToolId>(["photoHead", "videoFace", "videoHead", "retouch"]);  // retouch = SpotEdit 2.0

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
          {GROUPS.map((g) => (
            <div key={g.key} className="mb-2">
              <div className="px-3 pb-1 pt-2 text-sm font-medium text-neutral-400">
                {NAV_GROUP_LABEL[locale][g.key]}
              </div>
              <div className="space-y-0.5">
                {g.items.map((id) => (
                  <div key={id}>
                    {/* The two SpotEdit versions under one small heading: "AI photo edit". */}
                    {id === "retouch" && (
                      <div className="px-3 pb-0.5 pt-2 text-xs font-medium text-neutral-400">{TOOL_ROW[locale].cards.retouch.title}</div>
                    )}
                    <Link
                      href={toolHref(id, locale)}
                      onClick={close}
                      className={`${row} font-semibold text-black`}
                    >
                      <span className="flex items-center gap-2">
                        {SPOTEDIT_MENU_TITLE[id] ?? TOOL_ROW[locale].cards[id].title}
                        {NEW_TOOLS.has(id) && (
                          <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white">
                            {t("new")}
                          </span>
                        )}
                      </span>
                      {id === "retouch" && (
                        <span className="mt-0.5 block whitespace-normal text-xs font-normal leading-snug text-neutral-500">
                          {TOOL_ROW[locale].cards.retouch.line}
                        </span>
                      )}
                    </Link>
                  </div>
                ))}
              </div>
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
