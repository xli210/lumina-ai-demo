import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { ChristmasClaim } from "../components/christmas-claim";
import { ChristmasDraw } from "../components/christmas-draw";
import { DRAW_DAILY_TOTAL, DRAW_POOLS, drawRules } from "@/lib/christmas-draw";
import {
  CHRISTMAS_BUYS,
  CHRISTMAS_CAP,
  CHRISTMAS_CREDITS,
  CHRISTMAS_ENDS_LABEL,
  CHRISTMAS_PATH,
  CHRISTMAS_STARTS_LABEL,
  christmasOn,
  christmasProParagraphs,
  christmasRules,
} from "@/lib/christmas";

/**
 * The Christmas 2026 gift (lib/christmas.ts): rules, NanoPocket Pro, the claim button. Billing wording,
 * English only. Re-rendered every 10 minutes so it says the gift has ended soon after it does.
 */
export const revalidate = 600;

const BASE = "https://nanopocket.ai";
const TITLE = `${CHRISTMAS_CREDITS} free credits for Christmas`;
const DESCRIPTION = `Claim ${CHRISTMAS_CREDITS} credits once, ${CHRISTMAS_STARTS_LABEL} to ${CHRISTMAS_ENDS_LABEL}, for HeadSwap Pro, face swap and video face swap. Rules, and how NanoPocket Pro members get 20% more credits.`;

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | NanoPocket` },
  description: DESCRIPTION,
  alternates: { canonical: CHRISTMAS_PATH },
  openGraph: { type: "website", url: `${BASE}${CHRISTMAS_PATH}`, title: TITLE, description: DESCRIPTION },
};

const TOOLS: { href: string; label: string; cost: string }[] = [
  { href: "/headswap-pro", label: "HeadSwap Pro", cost: "20 credits per image" },
  { href: "/face-studio", label: "Face Studio Online face swap", cost: "10 credits per face" },
  { href: "/video-face-swap", label: "Video face swap", cost: "priced per second; Fast is the lowest" },
];

function faqs() {
  return [
    { q: "Who can claim the Christmas credits?", a: christmasRules().slice(0, 3).join(" ") },
    { q: "Do the Christmas credits expire?", a: christmasRules()[1] },
    { q: "How does the Christmas daily draw work?", a: drawRules().slice(0, 4).join(" ") },
    { q: "Is there a discount on credit packs?", a: christmasRules()[5] },
    { q: "What is NanoPocket Pro?", a: christmasProParagraphs().join(" ") },
  ];
}

export default function ChristmasPage() {
  const on = christmasOn();
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs().map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/christmas/xmas-header.svg"
          alt="Merry Christmas from NanoPocket"
          width={1200}
          height={440}
          className="mb-8 h-auto w-full rounded-2xl"
        />
        <p className="text-sm font-medium text-muted-foreground">
          Christmas and New Year · {CHRISTMAS_STARTS_LABEL} to {CHRISTMAS_ENDS_LABEL}
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">{TITLE}</h1>
        {on ? (
          <p className="mt-4 text-lg text-muted-foreground">
            Claim {CHRISTMAS_CREDITS} credits once and spend them on any tool by {CHRISTMAS_ENDS_LABEL}. That is {CHRISTMAS_BUYS}.
          </p>
        ) : (
          <p className="mt-4 text-lg text-muted-foreground">
            {Date.now() < Date.parse("2026-12-24T08:00:00Z")
              ? `The Christmas credits can be claimed from ${CHRISTMAS_STARTS_LABEL}.`
              : `The Christmas gift ended on ${CHRISTMAS_ENDS_LABEL}.`}
          </p>
        )}

        <ChristmasClaim className="mt-8" showRulesLink={false} showDrawLink={false} />
        <ChristmasDraw className="mt-4" />

        <h2 className="mt-12 text-2xl font-semibold text-foreground">Where to spend them</h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {TOOLS.map((t) => (
            <li key={t.href} className="flex items-baseline justify-between gap-4 py-3">
              <Link href={t.href} className="font-medium text-primary underline-offset-4 hover:underline">
                {t.label}
              </Link>
              <span className="text-sm text-muted-foreground">{t.cost}</span>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 text-2xl font-semibold text-foreground">Rules</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground">
          {christmasRules().map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>

        <h2 className="mt-12 text-2xl font-semibold text-foreground">The daily draw</h2>
        <p className="mt-4 text-muted-foreground">
          Up to {DRAW_DAILY_TOTAL.toLocaleString("en-US")} credits are given out each day. The chances in each pool:
        </p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {(["paid", "free"] as const).map((id) => (
            <div key={id}>
              <p className="font-medium text-foreground">{DRAW_POOLS[id].label}</p>
              <ul className="mt-2 divide-y divide-border border-y border-border">
                {DRAW_POOLS[id].prizes.map((x) => (
                  <li key={x.credits} className="flex items-baseline justify-between py-2 text-sm">
                    <span className="text-foreground">{x.credits.toLocaleString("en-US")} credits</span>
                    <span className="text-muted-foreground">{x.percent}%</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ol className="mt-6 list-decimal space-y-2 pl-5 text-muted-foreground">
          {drawRules().map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>

        <h2 id="pro" className="mt-12 scroll-mt-28 text-2xl font-semibold text-foreground">
          NanoPocket Pro: 20% more credits from Dec 25
        </h2>
        <div className="mt-4 space-y-3 text-muted-foreground">
          {christmasProParagraphs().map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            <Link href="/account#pro" className="font-medium text-primary underline-offset-4 hover:underline">
              See where you stand
            </Link>
            <span> · </span>
            <Link href="/credits" className="font-medium text-primary underline-offset-4 hover:underline">
              Credit packs
            </Link>
          </p>
        </div>

        <h2 className="mt-12 text-2xl font-semibold text-foreground">Questions</h2>
        <dl className="mt-4 space-y-5">
          {faqs().map((f) => (
            <div key={f.q}>
              <dt className="font-medium text-foreground">{f.q}</dt>
              <dd className="mt-1 text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-12 text-xs text-muted-foreground">
          At most {CHRISTMAS_CAP.toLocaleString("en-US")} accounts get the gift. NanoPocket AI LLC may withhold or take back Christmas
          credits obtained by breaking these rules.
        </p>
      </div>
      <Footer />
    </main>
  );
}
