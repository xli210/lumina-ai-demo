import { FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LATEST_NAME } from "@/lib/faceswap-pro";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CreditCard, Laptop, RefreshCw, Mail, Receipt, KeyRound, ShieldCheck } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SALES_EMAIL } from "../components/business-contact";
import { CREDIT_PACKS, formatPackListPrice, totalCredits, AUTO_RECHARGE_MAX_USD_PER_DAY } from "@/lib/credit-packs";
import { CREDITS_PER_USD } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_MAX_PEOPLE } from "@/lib/headswap-pro";
import { FACESTUDIO_V_FAST_10S_CREDITS, FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { SPOTEDIT2_CREDIT_TIERS, SPOTEDIT2_NAME } from "@/lib/spotedit2";
import { BusinessForm } from "./business-form";

export const metadata: Metadata = {
  title: "NanoPocket for Business — Face Swap API, Volume Credits, Invoices and Team Licences",
  description:
    "Face swap, head swap and video face swap for studios, agencies and developers: API access by arrangement, prepaid volume credits, invoices with your company details and desktop licences that run offline.",
  alternates: { canonical: "/business" },
};

const LARGEST_PACK = CREDIT_PACKS[CREDIT_PACKS.length - 1];
const usdPerCredit = (cents: number, credits: number) => `$${(cents / CREDITS_PER_USD / credits).toFixed(4)}`;

/** Volume prepay starts here; the bonus over the largest website pack is agreed with sales, up to about this much. */
const VOLUME_FROM_USD = 500;
const VOLUME_MAX_BONUS = "about 20%";
const DEDICATED_FROM_USD = 5000;

/**
 * /business: what a team can buy today, API access (keys are issued by sales after a review), prices and the rules.
 * The per-job credits come from the same constants as the tools, so they cannot drift from what the tools charge.
 * English only, like /pricing.
 */
export default function BusinessPage() {
  const today = [
    {
      icon: CreditCard,
      title: "Credit packs up to " + formatPackListPrice(LARGEST_PACK),
      body: `The ${LARGEST_PACK.name} pack adds ${totalCredits(LARGEST_PACK).toLocaleString("en-US")} credits, the best website rate. Credits never expire and work in every online tool.`,
      href: "/credits",
      cta: "See credit packs",
    },
    {
      icon: Receipt,
      title: "Invoices with your company details",
      body: "Tick “I need an invoice” at checkout: Stripe takes your company name, billing address and VAT or tax number and emails a numbered invoice.",
      href: "/credits",
      cta: "Buy with an invoice",
    },
    {
      icon: RefreshCw,
      title: "Auto top-up",
      body: `The same pack is bought again when your balance runs low, up to $${AUTO_RECHARGE_MAX_USD_PER_DAY} a day, so a long batch does not stop halfway.`,
      href: "/credits",
      cta: "How it works",
    },
    {
      icon: Laptop,
      title: "Desktop licences, offline",
      body: "Windows apps that run on your own GPU, for footage that must not be uploaded anywhere. One-time licences; ask us for several seats.",
      href: "/download",
      cta: "See the apps",
    },
  ];

  const jobs = [
    { tool: `${FACESWAP_PRO_LATEST_NAME} — photo face swap`, price: `${FACESWAP_PRO_CREDITS_PER_FACE} credits per face per result` },
    { tool: `${FACE_STUDIO_NAME} — photo face swap`, price: `${FACE_SWAP_CREDITS} credits per face` },
    {
      tool: `${HEADSWAP_PRO_LATEST_NAME} — photo head swap`,
      price: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image (per person in a group photo, up to ${HEADSWAP_PRO_MAX_PEOPLE})`,
    },
    {
      tool: `${FACESTUDIO_V_NAME} — video face swap, Fast`,
      price: `About ${FACESTUDIO_V_FAST_10S_CREDITS} credits per 10 seconds at 1080p; 4K costs twice that`,
    },
    {
      tool: `${FACESTUDIO_V_NAME} — Neo (Best quality), Headswap Fast, Headswap Best`,
      price: "Priced per clip from its length and frame rate; the price is shown before the job starts",
    },
    {
      tool: `${SPOTEDIT2_NAME} — photo, clothes and face editing`,
      price: SPOTEDIT2_CREDIT_TIERS.map(([mp, c]) => `${c} credits up to ${mp} MP`).join(", "),
    },
  ];

  const steps = [
    { title: "Write to sales", body: `Email ${SALES_EMAIL} or use the form below: your company, website, what you want to make and how much a month.` },
    { title: "Short review", body: "We check the business and the use case, and reply within 2 business days with the integration details for the tools you need." },
    { title: "Test key", body: "A key with enough test credits to try every tool you need on your own material. Outputs carry a watermark until the first purchase." },
    { title: "Go live", body: "Buy credits on the website or prepay a volume amount by invoice. The same key then runs without a watermark." },
  ];

  const rules = [
    "Only photos and videos of people who have agreed to it. Nothing sexual involving minors, and no impersonation for fraud, harassment or political deception.",
    "Where the law asks for it (for example the EU AI Act), you tell your viewers the content is AI-made.",
    "A job that fails costs nothing; the credits come back automatically.",
    "Keys belong to a verified business and are not resold or shared. We can pause a key that is used against these rules.",
    "Credits are prepaid and never expire. Prices are in credits per job, the same as on the website.",
  ];

  const data = [
    "Uploads and results are never used to train models.",
    `${FACESTUDIO_V_NAME}: uploads are deleted within 24 hours; a finished video 24 hours after it is made, or 7 days after on accounts that have added credits. Videos are up to ${FACESTUDIO_V_MAX_SECONDS.full} seconds (head swaps ${FACESTUDIO_V_MAX_SECONDS.head}).`,
    "For misuse review and quality checks, a private copy of uploads and results is kept for up to 30 days and then deleted automatically.",
    "Need different terms, or footage that cannot leave your building? Ask about different terms in your agreement, or use the desktop apps offline.",
  ];

  return (
    <main className="relative min-h-screen">
      <Navbar />
      <div className="px-4 pt-28 pb-24 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <h1 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            NanoPocket for business
          </h1>
          <p className="mb-6 max-w-2xl text-muted-foreground">
            Photo face swap, photo head swap, video face and head swap and photo retouching for studios,
            agencies, shops and developers: through our API, with prepaid volume credits, or offline on
            your own computers.
          </p>
          <div className="mb-12 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SALES_EMAIL}?subject=API%20access`}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition hover:opacity-90"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email sales: {SALES_EMAIL}
            </a>
            <a href="#contact" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              Or use the form
            </a>
          </div>

          {/* API */}
          <section id="api" className="mb-14">
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              API access
            </div>
            <h2 className="mb-3 text-2xl font-bold text-foreground">API keys come from our sales team</h2>
            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              We open the API to businesses one by one, so that every key belongs to a company we know.
              There is no self-serve sign-up for keys.
            </p>
            <ol className="grid gap-4 sm:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s.title} className="rounded-2xl glass p-5">
                  <div className="mb-1 text-xs font-semibold text-muted-foreground">Step {i + 1}</div>
                  <h3 className="mb-1.5 font-semibold text-foreground">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Prices */}
          <section id="pricing" className="mb-14">
            <h2 className="mb-3 text-2xl font-bold text-foreground">Prices</h2>
            <p className="mb-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              A job costs the same credits through the API as on the website. Credits are bought in packs; bigger
              packs and volume prepay give more credits per dollar.
            </p>

            <h3 className="mb-2 font-semibold text-foreground">Credits per job</h3>
            <div className="mb-8 overflow-x-auto rounded-2xl border border-border/60">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Tool</th>
                    <th className="px-4 py-2.5 font-medium">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((j) => (
                    <tr key={j.tool} className="border-t border-border/60 align-top">
                      <td className="px-4 py-2.5 text-foreground">{j.tool}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{j.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="mb-2 font-semibold text-foreground">Website packs</h3>
            <div className="mb-8 overflow-x-auto rounded-2xl border border-border/60">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Pack</th>
                    <th className="px-4 py-2.5 font-medium">Price</th>
                    <th className="px-4 py-2.5 font-medium">Credits</th>
                    <th className="px-4 py-2.5 font-medium">Per credit</th>
                  </tr>
                </thead>
                <tbody>
                  {CREDIT_PACKS.map((p) => (
                    <tr key={p.id} className="border-t border-border/60">
                      <td className="px-4 py-2.5 text-foreground">{p.name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{formatPackListPrice(p)}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{totalCredits(p).toLocaleString("en-US")}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{usdPerCredit(p.priceInCents, totalCredits(p))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="mb-2 font-semibold text-foreground">Volume and API terms</h3>
            <div className="rounded-2xl glass p-5 text-sm leading-relaxed text-muted-foreground">
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="font-medium text-foreground">Volume discount from ${VOLUME_FROM_USD} prepaid:</span>{" "}
                  up to {VOLUME_MAX_BONUS} more credits per dollar than the largest website pack, bought through sales by
                  invoice.
                </li>
                <li>
                  <span className="font-medium text-foreground">Over ${DEDICATED_FROM_USD.toLocaleString("en-US")} a month:</span>{" "}
                  a dedicated GPU is possible; price, limits and data terms are agreed in writing.
                </li>
                <li>
                  <span className="font-medium text-foreground">Jobs at once:</span> 2 during the test; more for volume
                  customers, agreed case by case.
                </li>
                <li>Credits from every purchase never expire.</li>
              </ul>
              <a
                href={`mailto:${SALES_EMAIL}?subject=Volume%20pricing`}
                className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Ask {SALES_EMAIL} for a volume quote
              </a>
            </div>
          </section>

          {/* Rules and data */}
          <section id="rules" className="mb-14 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl glass p-6">
              <div className="mb-3 inline-flex items-center gap-2 font-semibold text-foreground">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
                Rules for API use
              </div>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                {rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl glass p-6">
              <div className="mb-3 font-semibold text-foreground">Your files</div>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                {data.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                The full rules are in the{" "}
                <Link href="/privacy" className="underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="underline-offset-4 hover:underline">
                  Terms
                </Link>
                .
              </p>
            </div>
          </section>

          <h2 className="mb-4 text-xl font-bold text-foreground">What you can use today, without a key</h2>
          <div className="mb-14 grid gap-4 sm:grid-cols-2">
            {today.map((item) => (
              <div key={item.title} className="flex flex-col rounded-2xl glass p-6">
                <item.icon className="mb-3 h-5 w-5 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                <Link href={item.href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                  {item.cta}
                </Link>
              </div>
            ))}
          </div>

          <div id="contact">
            <BusinessForm />
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Prefer email? Write to{" "}
            <a href={`mailto:${SALES_EMAIL}`} className="font-medium text-primary underline-offset-4 hover:underline">
              {SALES_EMAIL}
            </a>
          </p>
        </div>
      </div>
      <Footer />
    </main>
  );
}
