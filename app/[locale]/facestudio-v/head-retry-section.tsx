import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FACESTUDIO_V_LAUNCH } from "@/lib/facestudio-v";

/**
 * The automatic second try for head swaps (live on every worker 2026-12-18 07:17 UTC; Matrix memory h3-preswap-retry). Figures: the full
 * production flow re-run on 28 earlier head swaps our likeness check had marked as failed, 3 pass with the old retry (a new random seed)
 * and 12 with the new one (shown as 12/28, not as a multiplier: the sample is small); where the original person came back, likeness to the photo 0.25 -> 0.50 (2x); no extra credits. The
 * limits (more than half still fail, hair unchanged, slower when it runs) sit in the footnotes. Same figures on /video-head-swap,
 * public/facestudio-v/index.html #headretry, llms.txt and facts.json.
 *
 * Laid out like a changelog entry (date on the left, one claim, three figures, footnotes), first under the hero of the translated video
 * pages; words from messages/pages/<locale>.json video.headretry.
 */
export const HEAD_RETRY_FIGURES = ["12/28", "2×", "0"] as const;

export function HeadRetrySection({ c }: { c: Record<string, string> }) {
  const figures: Array<[string, string, string]> = [
    [HEAD_RETRY_FIGURES[0], c.s1Label, "1"],
    [HEAD_RETRY_FIGURES[1], c.s2Label, "2"],
    [HEAD_RETRY_FIGURES[2], c.s3Label, ""],
  ];
  return (
    <section id="headretry" className="px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl border-t border-border pt-10 sm:grid sm:grid-cols-4 sm:gap-10 sm:pt-14">
        <div className="mb-6 text-sm sm:mb-0">
          <p className="font-medium text-foreground">{c.date}</p>
          <p className="mt-1 text-muted-foreground">{c.badge}</p>
        </div>
        <div className="sm:col-span-3">
          <h2
            className="text-4xl font-semibold text-foreground sm:text-5xl"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.05, textWrap: "balance" }}
          >
            {c.h2}
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{c.sub}</p>

          <div className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {figures.map(([n, label, fn]) => (
              <div key={label}>
                <p className="text-4xl font-semibold tabular-nums text-foreground sm:text-6xl" style={{ letterSpacing: "-0.04em", lineHeight: 1 }}>
                  {n}
                </p>
                <p className="mt-3 text-sm leading-snug text-muted-foreground">
                  {label}
                  {fn && <sup className="ml-0.5">{fn}</sup>}
                </p>
              </div>
            ))}
          </div>

          <Link href={FACESTUDIO_V_LAUNCH} className="mt-10 inline-flex items-center text-base font-medium text-primary hover:underline">
            {c.cta} <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>

          <ol className="mt-12 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
            <li>1. {c.fn1}</li>
            <li>2. {c.fn2}</li>
            <li>{c.fn3}</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
