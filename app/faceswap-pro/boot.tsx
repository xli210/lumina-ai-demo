"use client";

import { useEffect } from "react";

import { FACESWAP_PRO_ASSETS } from "./assets";

/** Starts the introduction's two plain scripts (public/faceswap-pro/demo.js, intro.js) on the page's markup, each time it is shown. */
export function FaceSwapProBoot() {
  useEffect(() => {
    const root = document.getElementById("fsp");
    if (!root || root.dataset.started) return;
    root.dataset.started = "1";
    for (const src of ["demo.js", "intro.js"]) {
      const s = document.createElement("script");
      s.src = `/faceswap-pro/${src}?v=${FACESWAP_PRO_ASSETS}`;
      s.async = false;
      document.body.appendChild(s);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return null;
}
