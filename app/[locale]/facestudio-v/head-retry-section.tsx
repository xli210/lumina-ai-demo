import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FACESTUDIO_V_LAUNCH } from "@/lib/facestudio-v";

/**
 * The automatic second try for head swaps (live on every worker 2026-12-18 07:17 UTC; Matrix memory h3-preswap-retry). Figures: the full
 * production flow re-run on 28 earlier head swaps our likeness check had marked as failed, 3 pass with the old retry (a new random seed)
 * and 12 with the new one (shown as 12/28, not as a multiplier: the sample is small); where the original person came back, likeness to the photo 0.25 -> 0.50 (2x); no extra credits. The
 * limits (more than half still fail, hair unchanged, slower when it runs) sit in the footnotes. Same figures on /video-head-swap,
 * public/facestudio-v/index.html #headretry, llms.txt and facts.json.
 *
 * One claim, three figures, footnotes, in the card the page's other new-feature sections use; first under the hero of the translated
 * video pages; words from messages/pages/<locale>.json video.headretry.
 */
export const HEAD_RETRY_FIGURES = ["12/28", "2×", "0"] as const;

export function HeadRetrySection({ c }: { c: Record<string, string> }) {
  const figures: Array<[string, string, string]> = [
    [HEAD_RETRY_FIGURES[0], c.s1Label, "1"],
    [HEAD_RETRY_FIGURES[1], c.s2Label, "2"],
    [HEAD_RETRY_FIGURES[2], c.s3Label, ""],
  ];
  // The same card, badge, heading and text sizes as the other new-feature sections on this page (glitch-fix-section.tsx).
  return (
    <section id="headretry" className="px-6 pb-14">
      <div className="mx-auto max-w-5xl rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-8">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-primary">
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">NEW</span>
          {c.badge} · {c.date}
        </p>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl" style={{ textWrap: "balance" }}>
          {c.h2}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-foreground/90 sm:text-base">{c.sub}</p>
        <div className="mt-6 grid max-w-2xl grid-cols-3 gap-4">
          {figures.map(([n, label, fn]) => (
            <div key={label}>
              <p className="text-3xl font-bold tabular-nums tracking-tight text-foreground sm:text-4xl">{n}</p>
              <p className="mt-1.5 text-xs leading-snug text-muted-foreground sm:text-sm">
                {label}
                {fn && <sup className="ml-0.5">{fn}</sup>}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Button asChild className="rounded-full bg-foreground text-background">
            <Link href={FACESTUDIO_V_LAUNCH}>
              {c.cta} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <ol className="mt-5 max-w-3xl space-y-1 text-xs leading-relaxed text-muted-foreground">
          <li>1. {c.fn1}</li>
          <li>2. {c.fn2}</li>
          <li>{c.fn3}</li>
        </ol>
      </div>
    </section>
  );
}
