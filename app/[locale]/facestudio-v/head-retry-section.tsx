import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FACESTUDIO_V_LAUNCH } from "@/lib/facestudio-v";

/**
 * Old vs new second try on 28 earlier head swaps our likeness check had marked as not taken (Matrix memory h3-preswap-retry,
 * full production flow re-run): 3 -> 12 now pass the check; where the original person had come back, likeness to the photo
 * 0.25 -> 0.50 on average. Keep these in step with /video-head-swap (HEAD_RETRY there), llms.txt and facts.json.
 */
export const HEAD_RETRY_SCORES = [
  ["3 / 28", "12 / 28"],
  ["0.25", "0.50"],
];

/**
 * The automatic second try for head swaps (live on every worker 2026-12-18 07:17 UTC), first under the hero of the translated
 * video pages (the English page has its own, public/facestudio-v/index.html #headretry). Words from messages/pages/<locale>.json
 * video.headretry. No clip: the rescued jobs are customers' videos, and there is no stock before/after pair yet.
 */
export function HeadRetrySection({ c }: { c: Record<string, string> }) {
  const rows = [c.rowFixed, c.rowLike];
  return (
    <section id="headretry" className="px-6 pb-14">
      <div className="mx-auto max-w-5xl rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-8">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-primary">
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">NEW</span>
          {c.navNew}
        </p>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl" style={{ textWrap: "balance" }}>
          {c.h2} <span className="block text-muted-foreground">{c.h2sub}</span>
        </h2>
        <p className="mb-2 max-w-3xl text-sm leading-relaxed text-foreground/90 sm:text-base">{c.lead}</p>
        <p className="mb-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">{c.quality}</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-border/60 bg-background/60 p-4">
            <h3 className="mb-2 text-base font-semibold text-foreground">{c.tableTitle}</h3>
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr>
                  <th />
                  <th scope="col" className="py-1 text-right font-normal text-muted-foreground">{c.before}</th>
                  <th scope="col" className="py-1 text-right font-semibold text-foreground">{c.after}</th>
                </tr>
              </thead>
              <tbody>
                {HEAD_RETRY_SCORES.map((r, i) => (
                  <tr key={i} className="border-t border-border/60">
                    <th scope="row" className="py-2 pr-2 text-left font-normal text-muted-foreground">{rows[i]}</th>
                    <td className="py-2 text-right text-muted-foreground">{r[0]}</td>
                    <td className="py-2 text-right font-semibold text-foreground">{r[1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.note}</p>
          </div>
          <div className="min-w-0 rounded-2xl border border-border/60 bg-background/60 p-4">
            <h3 className="mb-2 text-base font-semibold text-foreground">{c.howTitle}</h3>
            <ul className="grid list-disc gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>{c.how1}</li>
              <li>{c.how2}</li>
              <li>{c.how3}</li>
              <li>{c.how4}</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{c.source}</p>
        <div className="mt-6">
          <Button asChild className="rounded-full bg-foreground text-background">
            <Link href={FACESTUDIO_V_LAUNCH}>
              {c.cta} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
