import Link from "next/link";
import {
  PRO_MIN_PAID_CENTS,
  PRO_MIN_CREDITS_USED,
  PRO_WINDOW_DAYS,
  proHowToJoinSentence,
  proPerkPhrase,
} from "@/lib/pro-member";

/**
 * NanoPocket Pro for accounts that are not Pro yet (lib/pro-member.ts): how it is earned, what it gives, and where this
 * account stands in the last 30 days. Members see ProMemberCard instead. Billing wording, so English on every locale.
 */
export function ProJoinNote({ paidCents, purchases, creditsUsed }: { paidCents: number; purchases: number; creditsUsed: number }) {
  const paid = `$${(paidCents / 100).toFixed(paidCents % 100 === 0 ? 0 : 2)}`;
  return (
    <section id="pro" className="mb-6 scroll-mt-28 rounded-2xl border border-border bg-card/40 p-6">
      <span className="inline-block rounded-full border border-primary/40 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
        NanoPocket Pro
      </span>
      <h2 className="mt-3 text-lg font-semibold text-foreground">How to become NanoPocket Pro</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {proHowToJoinSentence()} As a Pro member, {proPerkPhrase()}, at checkout and on automatic top-ups, and your HeadSwap
        Pro jobs get the highest priority in the queue.
      </p>
      <p className="mt-3 text-sm text-foreground">
        Your last {PRO_WINDOW_DAYS} days: {paid} in top-ups ({purchases} {purchases === 1 ? "top-up" : "top-ups"}),{" "}
        {creditsUsed.toLocaleString("en-US")} credits used on any tool.
        <span className="text-muted-foreground">
          {" "}
          Pro starts at ${PRO_MIN_PAID_CENTS / 100} paid or {PRO_MIN_CREDITS_USED.toLocaleString("en-US")} credits used.
        </span>
      </p>
      <p className="mt-2 text-sm">
        <Link href="/credits" className="font-medium text-primary underline-offset-4 hover:underline">
          Buy credits
        </Link>
      </p>
    </section>
  );
}
