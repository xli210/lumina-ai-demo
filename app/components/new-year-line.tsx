"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { CREDIT_PACKS, formatPackListPrice, formatPackPrice, packPercentOff, topUpPath, totalCredits } from "@/lib/credit-packs";
import { NEW_YEAR_ENDS_LABEL, NEW_YEAR_OFFER_NAME, newYearOn } from "@/lib/new-year";

/**
 * One line at the top of the home page while the New Year pack runs (lib/new-year.ts), in the place the Christmas
 * line had. Shown after mount only, so the CDN-cached HTML, and what crawlers read, stay the same for everyone.
 * Price wording stays English on every locale, like the rest of the billing text.
 */
export function NewYearHomeLine() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(newYearOn()), []);
  const pack = CREDIT_PACKS.find((p) => p.id === "pro");
  if (!on || !pack || packPercentOff(pack) <= 0) return null;
  return (
    <p className="mx-auto -mt-1 max-w-6xl px-6 pb-3 text-center text-sm leading-6">
      <Link
        href={topUpPath(pack, "new-year-home")}
        onClick={() => trackEvent("new_year_home_line_click", {})}
        className="group inline-flex items-center gap-2 text-foreground/90 transition-colors hover:text-foreground"
      >
        <span aria-hidden="true">🎉</span>
        <span>
          {NEW_YEAR_OFFER_NAME}: {totalCredits(pack).toLocaleString("en-US")} credits for {formatPackPrice(pack)} instead of{" "}
          {formatPackListPrice(pack)}, until {NEW_YEAR_ENDS_LABEL}
        </span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </p>
  );
}
