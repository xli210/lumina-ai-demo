"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useLocale } from "next-intl";
import { ChevronDown, Globe } from "lucide-react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, localeSwitchHref, usesLocaleCookie, type AppLocale } from "@/lib/i18n/locales";

function rememberLocale(locale: string) {
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Inline locale switcher. Reads the current pathname, strips any leading
 * locale prefix, and links each language to this page's translation, or to
 * that language's landing page when this page has none (localeSwitchHref).
 *
 * Conventions:
 *  - English (default locale) lives at unprefixed paths (e.g. `/face-swap`).
 *  - Other locales live under a prefix (e.g. `/zh-CN/face-swap`).
 *  - We use plain anchor tags with `hrefLang` so crawlers see clear
 *    cross-language signals on every page that includes the switcher.
 *
 * `layout="menu"` is the desktop navbar: the current language with a small list that opens on hover or focus. The
 * links stay in the HTML (hidden with CSS, not added on click), so crawlers still see every language from every page;
 * it leaves room in the bar for the product links and "API & Business" (2026-12-11).
 * `layout="rows"` stacks the languages in two short rows of four. `layout="wrap"`
 * (the default) flows them on one line and wraps, for the phone menu.
 */
export function LocaleSwitcher({
  className = "",
  layout = "wrap",
}: {
  className?: string;
  layout?: "menu" | "rows" | "wrap";
}) {
  const pathname = usePathname() ?? "/";

  const pathWithoutLocale = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length > 0 && (LOCALES as readonly string[]).includes(segments[0])) {
      const rest = segments.slice(1).join("/");
      return rest ? `/${rest}` : "/";
    }
    return pathname;
  }, [pathname]);

  // Sign-in and credits keep one address in every language: choosing a language there reloads the same page in it.
  const sameAddress = usesLocaleCookie(pathWithoutLocale);
  const activeLocale = useLocale() as AppLocale;

  const prefix = useMemo(() => {
    const first = pathname.split("/").filter(Boolean)[0];
    return (LOCALES as readonly string[]).includes(first) ? (first as AppLocale) : null;
  }, [pathname]);
  const currentLocale: AppLocale = sameAddress ? activeLocale : prefix ?? "en";

  // Browsing a translated page carries its language on to sign-in, credits and the tools. Set here, not in middleware,
  // because a cached page must not send a cookie.
  useEffect(() => {
    if (prefix) rememberLocale(prefix);
  }, [prefix]);

  const hrefFor = (loc: AppLocale) => (sameAddress ? pathWithoutLocale : localeSwitchHref(loc, pathWithoutLocale, currentLocale));
  const choose = (loc: AppLocale) => (e: React.MouseEvent) => {
    rememberLocale(loc);
    if (sameAddress) {
      e.preventDefault();
      window.location.reload();
    }
  };

  const linkClass = (isCurrent: boolean) =>
    isCurrent ? "font-semibold text-black" : "text-neutral-500 transition-colors hover:text-black";

  if (layout === "menu") {
    return (
      <div className={`group relative ${className}`}>
        <button
          type="button"
          aria-haspopup="true"
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-neutral-600 transition-colors hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
        >
          <Globe className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
          {LOCALE_LABELS[currentLocale]}
          <ChevronDown className="h-3 w-3 text-neutral-400" aria-hidden="true" />
        </button>
        <div className="invisible absolute right-0 top-full z-50 pt-1 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
          <div className="grid min-w-[9rem] gap-0.5 rounded-xl border border-neutral-200 bg-white p-1.5 text-xs shadow-lg">
            {LOCALES.map((loc) => {
              const isCurrent = loc === currentLocale;
              return (
                <a
                  key={loc}
                  href={hrefFor(loc)}
                  hrefLang={loc}
                  onClick={choose(loc)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`rounded-lg px-2.5 py-1.5 hover:bg-neutral-100 ${linkClass(isCurrent)}`}
                >
                  {LOCALE_LABELS[loc]}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (layout === "rows") {
    return (
      <div className={`items-center gap-1.5 ${className}`}>
        <Globe className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
        <div className="grid grid-cols-4 gap-x-2 text-[11px] leading-4">
          {LOCALES.map((loc) => {
            const isCurrent = loc === currentLocale;
            return (
              <a
                key={loc}
                href={hrefFor(loc)}
                hrefLang={loc}
                onClick={choose(loc)}
                aria-current={isCurrent ? "true" : undefined}
                className={linkClass(isCurrent)}
              >
                {LOCALE_LABELS[loc]}
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-1 text-xs ${className}`}>
      <Globe className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
      {LOCALES.map((loc, i) => {
        const href = hrefFor(loc);
        const isCurrent = loc === currentLocale;
        return (
          <span key={loc} className="flex items-center gap-1">
            <a
              href={href}
              hrefLang={loc}
              onClick={choose(loc)}
              aria-current={isCurrent ? "true" : undefined}
              className={linkClass(isCurrent)}
            >
              {LOCALE_LABELS[loc]}
            </a>
            {i < LOCALES.length - 1 ? (
              <span className="text-neutral-300" aria-hidden="true">
                ·
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
