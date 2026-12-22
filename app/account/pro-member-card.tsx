"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Check, Loader2 } from "lucide-react";
import { saveProUseCase } from "@/app/actions/pro-member";
import { Button } from "@/components/ui/button";
import { PRO_USE_CASES, type ProUseCase } from "@/lib/pro-member";
import { BLACK_FRIDAY_ENDS_LABEL } from "@/lib/black-friday";
import { fillCopy, proMemberCopy } from "@/lib/pro-member-copy";

export interface ProPackLine {
  name: string;
  /** "$50 Pro pack (now $37.50)" during a sale. */
  label: string;
  onSale: boolean;
  /** Everything it adds for a Pro member: credits, the pack's bonus and the Pro extra. */
  credits: number;
  /** Credits per dollar charged. */
  perDollar: number;
}

/**
 * NanoPocket Pro in /account (lib/pro-member.ts): the perks that are on for this account, and one question about what it
 * is used for. Shown only to Pro members; the HeadSwap Pro pages link here (#pro).
 *
 * Product wording comes from lib/pro-member-copy.ts in the site's language. Everything about credits, packs, prices,
 * auto top-up and invoices is billing text and stays in English.
 */
export function ProMemberCard({
  purchases,
  creditsUsed,
  bonusPercent,
  bonusRise,
  packs,
  autoBonusPercent,
  batchMax,
  initialUseCase,
}: {
  purchases: number;
  creditsUsed: number;
  bonusPercent: number;
  /** "From Dec 25, ... goes up to 20%." while the sale lasts, else "". */
  bonusRise: string;
  packs: ProPackLine[];
  autoBonusPercent: number;
  batchMax: number;
  initialUseCase: ProUseCase | null;
}) {
  const c = proMemberCopy(useLocale());
  const [saved, setSaved] = useState<ProUseCase | null>(initialUseCase);
  const [editing, setEditing] = useState(initialUseCase === null);
  const [choice, setChoice] = useState<ProUseCase | null>(initialUseCase);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save() {
    if (!choice) return;
    setBusy(true);
    setFailed(false);
    const r = await saveProUseCase(choice).catch(() => ({ ok: false }));
    setBusy(false);
    if (r.ok) {
      setSaved(choice);
      setEditing(false);
    } else {
      setFailed(true);
    }
  }

  return (
    <section id="pro" className="mb-6 scroll-mt-28 rounded-2xl border border-primary/40 bg-primary/5 p-6">
      <span className="inline-block rounded-full bg-primary px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground">
        {c.badge}
      </span>
      <h2 className="mt-3 text-xl font-semibold text-foreground">{c.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{c.intro}</p>
      <p className="mt-1 text-xs text-muted-foreground">{fillCopy(c.activity, { purchases, credits: creditsUsed.toLocaleString("en-US") })}</p>

      <ul className="mt-5 space-y-4 text-sm">
        <li>
          <p className="font-medium text-foreground">{bonusPercent}% more credits on every pack than regular accounts</p>
          <p className="mt-0.5 text-muted-foreground">
            Added automatically at checkout and on automatic top-ups, on top of each pack&apos;s own bonus.{" "}
            {bonusRise && <span className="font-medium text-foreground">{bonusRise} </span>}
            <Link href="/credits" className="font-medium text-primary underline-offset-4 hover:underline">
              Buy credits
            </Link>
          </p>
        </li>
        <li>
          <p className="font-medium text-foreground">Small or big packs: the bigger, the more you get</p>
          <p className="mt-0.5 text-muted-foreground">
            Buy the size that suits you. With your Pro {bonusPercent}%, each pack adds:
          </p>
          <ul className="mt-1.5 space-y-0.5 text-muted-foreground">
            {packs.map((p) => (
              <li key={p.name}>
                <span className="text-foreground">{p.label}</span>
                : {p.credits.toLocaleString("en-US")} credits ({p.perDollar} per dollar)
              </li>
            ))}
          </ul>
          {packs.some((p) => p.onSale) && (
            <p className="mt-1 text-xs text-muted-foreground">Sale prices until {BLACK_FRIDAY_ENDS_LABEL}.</p>
          )}
        </li>
        <li>
          <p className="font-medium text-foreground">{c.batchTitle}</p>
          <p className="mt-0.5 text-muted-foreground">
            {fillCopy(c.batchBody, { n: batchMax })}{" "}
            <a href="/headswap-pro/batch.html" className="font-medium text-primary underline-offset-4 hover:underline">
              {c.batchLink}
            </a>
          </p>
        </li>
        <li>
          <p className="font-medium text-foreground">Auto top-up and invoices</p>
          <p className="mt-0.5 text-muted-foreground">
            Turn on auto top-up at checkout and your pack is added when you run low, so a job never stops halfway, with{" "}
            {autoBonusPercent}% more on each automatic top-up (and your Pro {bonusPercent}%). Tick &quot;I need an invoice&quot;
            at checkout and Stripe emails a numbered invoice with your business details.
          </p>
        </li>
        <li>
          <p className="font-medium text-foreground">{c.noLimitTitle}</p>
          <p className="mt-0.5 text-muted-foreground">{c.noLimitBody}</p>
        </li>
        <li>
          <p className="font-medium text-foreground">{c.earlyTitle}</p>
          <p className="mt-0.5 text-muted-foreground">{c.earlyBody}</p>
        </li>
      </ul>

      <div className="mt-6 rounded-xl border border-border bg-card/40 p-4">
        <p className="text-sm font-medium text-foreground">{c.question}</p>
        {editing ? (
          <>
            <p className="mt-0.5 text-xs text-muted-foreground">{c.questionHint}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={c.question}>
              {PRO_USE_CASES.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  role="radio"
                  aria-checked={choice === u.id}
                  onClick={() => setChoice(u.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    choice === u.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {c.useCases[u.id]}
                </button>
              ))}
            </div>
            <Button type="button" size="sm" className="mt-3 rounded-full" disabled={!choice || busy} onClick={save}>
              {busy && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
              {c.save}
            </Button>
            {failed && <p className="mt-2 text-xs text-destructive">{c.failed}</p>}
          </>
        ) : (
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-primary" />
            {fillCopy(c.saved, { choice: saved ? c.useCases[saved] : "" })}
            <button type="button" onClick={() => setEditing(true)} className="text-primary underline-offset-4 hover:underline">
              {c.change}
            </button>
          </p>
        )}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">{c.rule}</p>
    </section>
  );
}
