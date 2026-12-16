"use client";

import { useEffect } from "react";

import { SPOTEDIT2_PATH } from "@/lib/spotedit2";

/**
 * Starts the SpotEdit 2.0 app (public/spotedit2/: config.js, data.js, app.js) on the page's markup.
 *
 * The app is plain scripts that keep global state, listeners and timers, so they run once per page load: arriving here
 * by a client-side navigation after they already ran in this tab reloads the page, and leaving by one loads the next
 * page afresh, so nothing of the app is left running on another page.
 */
export function SpotEdit2Boot({ version }: { version: string }) {
  useEffect(() => {
    const root = document.getElementById("site");
    if (!root || root.dataset.sfMount) return;
    root.dataset.sfMount = "1";
    const w = window as unknown as { __SF_APP?: boolean };
    if (w.__SF_APP) {
      window.location.reload();
      return;
    }
    w.__SF_APP = true;
    // np-handoff.js: photos handed over by the site's other tools ("Fix a detail" in Face Studio and HeadSwap Pro).
    for (const src of ["/np-handoff.js", `/spotedit2/config.js?v=${version}`, `/spotedit2/data.js?v=${version}`, `/spotedit2/app.js?v=${version}`]) {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      document.body.appendChild(s);
    }
    return () => {
      setTimeout(() => {
        if (window.location.pathname !== SPOTEDIT2_PATH) window.location.reload();
      }, 0);
    };
  }, [version]);
  return null;
}
