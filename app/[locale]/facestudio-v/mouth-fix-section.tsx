import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FACESTUDIO_V_LAUNCH } from "@/lib/facestudio-v";

const MEDIA = "/facestudio-v/media/cmp";

/** SyncNet confidence per demo clip, the same check the product runs: original, Headswap only, Headswap + Mouth fix. */
export const MOUTH_FIX_SCORES = [
  ["9.4", "3.9", "8.8"],
  ["6.6", "4.0", "7.4"],
  ["5.7", "2.4", "6.8"],
  ["6.4", "3.7", "6.0"],
];
export const MOUTH_FIX_AVERAGE = ["7.0", "3.5", "7.3"];

/**
 * "Mouth fix", the paid lip-sync repair after a swap, first under the hero of the translated video pages (the English page has its own,
 * public/facestudio-v/index.html #mouthfix). Words from messages/pages/<locale>.json video.mouthfix. Each clip is Headswap only | Mouth fix
 * side by side, with sound, so the videos have controls and never autoplay.
 */
export function MouthFixSection({ c }: { c: Record<string, string> }) {
  const tall = [
    ["mf_city", c.cap1],
    ["mf_cereal", c.cap2],
  ];
  const wide = [
    ["mf_street", c.cap3],
    ["mf_sofa", c.cap4],
  ];
  const rowLabels = [c.row1, c.row2, c.row3, c.row4];
  const clip = ([name, cap]: string[]) => (
    <li key={name} className="min-w-0 overflow-hidden rounded-2xl bg-black">
      <div className="relative">
        <video src={`${MEDIA}/${name}.mp4`} poster={`${MEDIA}/${name}.jpg`} controls playsInline preload="none" className="block h-auto w-full" />
        <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">{c.before}</span>
        <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-black">{c.after}</span>
      </div>
      <p className="px-3 py-2 text-xs leading-snug text-white/75">{cap}</p>
    </li>
  );
  return (
    <section id="mouthfix" className="px-6 pb-14">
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
        <ul className="mb-2 grid grid-cols-1 gap-2 md:grid-cols-2">{tall.map(clip)}</ul>
        <ul className="mb-6 grid grid-cols-1 gap-2">{wide.map(clip)}</ul>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-border/60 bg-background/60 p-4">
            <h3 className="mb-2 text-base font-semibold text-foreground">{c.tableTitle}</h3>
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr>
                  <th />
                  <th scope="col" className="py-1 text-right font-normal text-muted-foreground">{c.colOriginal}</th>
                  <th scope="col" className="py-1 text-right font-normal text-muted-foreground">{c.before}</th>
                  <th scope="col" className="py-1 text-right font-semibold text-foreground">{c.after}</th>
                </tr>
              </thead>
              <tbody>
                {MOUTH_FIX_SCORES.map((r, i) => (
                  <tr key={i} className="border-t border-border/60">
                    <th scope="row" className="py-2 pr-2 text-left font-normal text-muted-foreground">{rowLabels[i]}</th>
                    <td className="py-2 text-right text-muted-foreground">{r[0]}</td>
                    <td className="py-2 text-right text-muted-foreground">{r[1]}</td>
                    <td className="py-2 text-right font-semibold text-foreground">{r[2]}</td>
                  </tr>
                ))}
                <tr className="border-t border-border/60">
                  <th scope="row" className="py-2 pr-2 text-left font-semibold text-foreground">{c.avg}</th>
                  {MOUTH_FIX_AVERAGE.map((v, i) => (
                    <td key={i} className="py-2 text-right font-semibold text-foreground">{v}</td>
                  ))}
                </tr>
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
