"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Fetches a page the moment a visitor shows they are about to open it (the pointer rests
 * on its link, a finger touches it, or the keyboard focuses it), so the click itself
 * shows the page at once instead of waiting a few hundred milliseconds for the server.
 *
 * Pages here read request headers, so Next treats them as dynamic and its own viewport
 * prefetch fetches almost nothing; a click then waits for the whole page. This asks the
 * router for the full page ahead of the click, the same request a click would make,
 * with the visitor's own cookies.
 *
 * It lives only in the browser: it adds nothing to the HTML a crawler reads and changes
 * no link. Only public content pages are fetched (PREFETCH_* below): pages that sign in,
 * spend credits, show a balance or need a session are never fetched ahead. A page that
 * is missing from the lists simply opens as before. Any error is swallowed.
 */

// First path segments of public content pages, the same for every visitor (no cookies,
// no signed-in user, no writes). Checked page by page on 2026-12-30.
const PREFETCH_SECTIONS = new Set([
  "about", "ai-avatar", "apps", "batch-face-swap", "best-ai-head-swap", "best-face-swap-app-2026",
  "best-free-face-swap", "black-friday", "blog", "business", "christmas", "community", "compare",
  "contact", "data", "docs", "download", "edit-one-part-of-a-photo", "face-swap",
  "facefusion-alternative", "fix-lip-sync-after-face-swap", "free-ai-background-changer",
  "free-ai-hairstyle-changer", "free-video-head-swap", "free-virtual-try-on", "group-face-swap",
  "head-swap", "head-swap-test", "mac-face-swap-app", "magic-hour-head-swap-alternative", "neo",
  "offline-face-swap", "pricing", "privacy", "release-notes", "security", "spotedit-1", "terms",
  "trust", "use-cases", "verify", "video-face-swap", "video-face-swap-examples",
  "video-face-swap-test-results", "video-head-swap", "whats-new",
]);
// Public only as the bare page: their sub-paths need a session or are static files.
const PREFETCH_EXACT_ONLY = new Set(["face-studio", "faceswap-pro", "headswap-pro", "image-edit"]);
// Translated landing pages (app/[locale]) take the same rules after the locale.
const LOCALES = new Set(["zh-CN", "ja", "ko", "es", "pt-BR", "de", "fr"]);
// Never fetched ahead, even inside an allowed section.
const NEVER = ["internal-preview", "/launch", "/videos"];

// Between instant.page (65 ms) and Chrome speculation rules "moderate" (200 ms): most of the
// gain, fewer fetches for links the pointer only passes over.
const HOVER_DELAY_MS = 100;
const REFETCH_AFTER_MS = 4 * 60_000;
const MAX_PER_PAGE = 20;
// The full prefetch. Its enum lives on an internal Next path that may move in an upgrade, so
// the value is written out here ("full" in next/dist/.../router-reducer-types PrefetchKind).
const FULL_PREFETCH = { kind: "full" } as unknown as Parameters<ReturnType<typeof useRouter>["prefetch"]>[1];

export function canPrefetchPath(path: string): boolean {
  if (NEVER.some((x) => path.includes(x))) return false;
  const parts = path.split("/").filter(Boolean);
  if (parts.length && LOCALES.has(parts[0])) parts.shift();
  if (parts.length === 0) return true;
  if (parts.some((p) => p.includes("."))) return false;
  if (PREFETCH_EXACT_ONLY.has(parts[0])) return parts.length === 1;
  return PREFETCH_SECTIONS.has(parts[0]);
}

export function LinkIntentPrefetch() {
  const router = useRouter();

  useEffect(() => {
    try {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
        .connection;
      if (conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return;
    } catch {
      // No connection info: carry on.
    }

    const fetchedAt = new Map<string, number>();
    let count = 0;
    let hoverTimer = 0;
    let hoverAnchor: HTMLAnchorElement | null = null;

    const targetOf = (anchor: HTMLAnchorElement): string | null => {
      if (anchor.target && anchor.target !== "_self") return null;
      if (anchor.hasAttribute("download")) return null;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return null;
      if (url.pathname === window.location.pathname) return null;
      if (!canPrefetchPath(url.pathname)) return null;
      // ?ref= sets the referral cookie in middleware; only a real click may do that.
      if (url.searchParams.has("ref")) return null;
      return url.pathname + url.search;
    };

    const prefetch = (anchor: HTMLAnchorElement) => {
      try {
        const href = targetOf(anchor);
        if (!href) return;
        const now = Date.now();
        const last = fetchedAt.get(href);
        if (last !== undefined && now - last < REFETCH_AFTER_MS) return;
        if (count >= MAX_PER_PAGE) return;
        fetchedAt.set(href, now);
        count += 1;
        router.prefetch(href, FULL_PREFETCH);
      } catch {
        // A prefetch that fails only means the click works as it did before.
      }
    };

    const anchorOf = (e: Event): HTMLAnchorElement | null => {
      const el = e.target as Element | null;
      const a = el && typeof el.closest === "function" ? el.closest("a[href]") : null;
      return a instanceof HTMLAnchorElement ? a : null;
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const a = anchorOf(e);
      if (!a || a === hoverAnchor) return;
      window.clearTimeout(hoverTimer);
      hoverAnchor = a;
      hoverTimer = window.setTimeout(() => prefetch(a), HOVER_DELAY_MS);
    };
    const onPointerOut = (e: PointerEvent) => {
      if (!hoverAnchor) return;
      const to = e.relatedTarget as Node | null;
      if (to && hoverAnchor.contains(to)) return;
      window.clearTimeout(hoverTimer);
      hoverAnchor = null;
    };
    const onTouchOrFocus = (e: Event) => {
      const a = anchorOf(e);
      if (a) prefetch(a);
    };

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("touchstart", onTouchOrFocus, { passive: true });
    document.addEventListener("focusin", onTouchOrFocus);
    return () => {
      window.clearTimeout(hoverTimer);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("touchstart", onTouchOrFocus);
      document.removeEventListener("focusin", onTouchOrFocus);
    };
  }, [router]);

  return null;
}
