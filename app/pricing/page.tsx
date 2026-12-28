import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_BATCH_URL, FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LATEST_NAME, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_MAX_RESULTS, FACESWAP_PRO_PATH } from "@/lib/faceswap-pro";
import type { Metadata } from "next";
import Link from "next/link";

import { Navbar } from "@/app/components/navbar";
import { Footer } from "@/app/components/footer";
import { BusinessContact } from "@/app/components/business-contact";
import { CREDIT_PACKS, bonusPercent, packChargeCents, totalCredits } from "@/lib/credit-packs";
import { packPriceNote, productPriceNote } from "@/lib/price-notes";
import { PRODUCTS } from "@/lib/products";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  FACESTUDIO_MAX_FACES,
  FACESTUDIO_PRICE_PER_FACE,
  FREE_TOPUP_CREDITS,
} from "@/lib/facestudio";
import { IMAGE_EDIT_NAME, IMAGE_EDIT_PRICE_CREDITS } from "@/lib/image-edit-facts";
import { SPOTEDIT1_PATH, SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_NAME, SPOTEDIT2_PATH, SPOTEDIT2_PRICE_TEXT } from "@/lib/spotedit2";
import {
  DAILY_FREE_DEFAULT_CAP,
  DAILY_FREE_FACE_SWAPS,
  DAILY_FREE_RESET_LABEL,
  FREE_PHOTO_MAX_SIDE,
} from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_FAST_10S_CREDITS, FACESTUDIO_V_NAME, FACESTUDIO_V_VERSION } from "@/lib/facestudio-v";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_MAX_PEOPLE, HEADSWAP_PRO_MAX_VARIATIONS, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { PRESENTER_CREDITS_PER_MINUTE, PRESENTER_FREE_CHARS, PRESENTER_FREE_CHARS_CJK, PRESENTER_MAX_SECONDS, PRESENTER_MIN_CREDITS, PRESENTER_NAME, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";

/**
 * One page that states what NanoPocket costs. Every figure is read from the code
 * that charges it (credit packs, per-face prices, product licences), so this page
 * cannot disagree with the product. It exists because people and AI assistants
 * ask "how much does it cost" and /pricing used to redirect into the homepage.
 */

const UPDATED = "2026-12-28";

/** Re-rendered every 10 minutes, so a launch price stops being described as one soon after it ends. */
export const revalidate = 600;
const PAGE_URL = "https://nanopocket.ai/pricing";

const FACE = FACESTUDIO_PRICE_PER_FACE.face_swap;
const HEAD = FACESTUDIO_PRICE_PER_FACE.head_swap;

const TITLE = "Pricing: Free Apps, Pay-per-Use Credits";
const DESCRIPTION = `Face swap, head swap and video face swap online, paid per use in credits that never expire, with no subscription. Free desktop apps and one-time Pro licences. Face swap from ${FACE} credits a face.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pricing", languages: hreflangAlternates("https://nanopocket.ai", "/pricing", TRANSLATED_PAGES["/pricing"]) },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }], type: "website", url: PAGE_URL, title: TITLE, description: DESCRIPTION },
};

const money = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`);

/** The product page for a licence id (a few differ from the product id). */
const APP_PAGE: Record<string, string> = {
  "nano-facialedit": "/apps/nano-facialedit",
  "nano-faceswap": "/apps/nano-faceswap",
  "nano-image-tryon": "/apps/nano-imagetryon",
  "nano-imageedit": "/apps/nano-imageedit",
  "nano-videoenhance": "/apps/nano-videoenhance",
  nnanoimageenh: "/apps/nano-imageenh-pro",
  "nano-facestudio-pro": "/apps/nano-facestudio-pro",
  "nano-videogen": "/apps/nano-videogen",
  "nano-facestudio-v-pro": "/apps/nano-facestudio-v-pro",
};

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is there a subscription?",
    a: "No. The online tools are paid per use from a credit balance you top up when you want to, and the desktop apps are free or a one-time licence. Nothing renews automatically.",
  },
  {
    q: "Do credits expire?",
    a: "No. Credits never expire, and the price of each render is shown before you start. If a render fails or is cancelled, the credits are returned.",
  },
  {
    q: "What do the free credits cover?",
    a: `A new account starts with ${SIGNUP_GRANT_CREDITS} credits. An account that has bought credits is also topped up to ${FREE_TOPUP_CREDITS} credits whenever it runs low; one that has never bought gets no top-up. Free credits are limited to one account per person. Separately, every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap every day in Nano FaceStudio Online (one face, no credits needed). The day runs from ${DAILY_FREE_RESET_LABEL} to ${DAILY_FREE_RESET_LABEL}; an unused one does not carry over and cannot be spent on anything else; the same one-account-per-person rule applies; and the site gives out up to ${DAILY_FREE_DEFAULT_CAP} a day in all.`,
  },
  {
    q: "How do I remove the watermark?",
    a: `Renders from ${FACESTUDIO_V_NAME}, ${HEADSWAP_PRO_NAME}, ${SPOTEDIT2_NAME} and ${IMAGE_EDIT_NAME} made on an account that has never bought credits carry a NanoPocket.ai watermark. Buying credits once, with any pack, removes it for good from the renders you make afterwards. Nano FaceStudio Online photos from such an account, including the daily free swap, have no watermark: they come out at up to ${FREE_PHOTO_MAX_SIDE} px on the longer side with a small nanopocket.ai mark in one corner, and buying credits once gives full resolution without the mark. Free credits do not count as buying, and a render already made keeps the mark it was made with. The desktop apps have no watermark.`,
  },
  {
    q: "Do credits work in the desktop apps?",
    a: "No. Credits pay for the hosted online tools only. Desktop licences are separate: buying credits does not affect a licence, and holding a licence does not use credits.",
  },
  {
    q: "Which desktop apps are free?",
    a: `${PRODUCTS.filter((p) => p.priceInCents === 0)
      .map((p) => p.name)
      .join(", ")} come with a free licence. They run on your own NVIDIA GPU on Windows, so your photos and videos stay on your computer. The Pro apps are a one-time licence, and most include a 7-day free trial.`,
  },
];

const eyebrow = "mb-3 text-sm font-medium uppercase tracking-widest text-primary";
const h2 = "mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl";
const note = "mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground";
const th = "px-4 py-3 text-left font-semibold text-foreground";
const td = "px-4 py-3 text-muted-foreground";
const textLink = "font-medium text-primary underline-offset-4 hover:underline";

export default function PricingPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: TITLE,
      description: DESCRIPTION,
      dateModified: UPDATED,
      isPartOf: { "@type": "WebSite", name: "NanoPocket", url: "https://nanopocket.ai" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "NanoPocket", item: "https://nanopocket.ai" },
        { "@type": "ListItem", position: 2, name: "Pricing", item: PAGE_URL },
      ],
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
        <header className="mb-14">
          <p className={eyebrow}>Pricing</p>
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            What NanoPocket costs.
          </h1>
          <p className="max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Three ways to pay, and none of them is a subscription. The desktop apps for face swap, portrait editing and
            virtual try-on are free. The online tools are paid per use from a credit balance, where 100 credits is one
            US dollar and the price is shown before you start. The Pro desktop apps are a one-time licence. Prices below
            were last checked on {UPDATED}.
          </p>
          <p className="mt-3 max-w-3xl text-pretty text-sm leading-relaxed text-muted-foreground">
            What the credits pay for: face swap and head swap in photos (<Link href="/faceswap-pro" className={textLink}>FaceSwap Pro</Link>,{" "}
            <Link href="/headswap-pro" className={textLink}>HeadSwap Pro</Link>, FaceStudio Online), face swap and head swap in video (
            <Link href="/video-face-swap" className={textLink}>Video FaceSwap 2.5 Online</Link>),{" "}
            {PRESENTER_OPEN && (
              <>
                talking videos from a typed script (<Link href={PRESENTER_PATH} className={textLink}>{PRESENTER_NAME}</Link>),{" "}
              </>
            )}
            and photo editing and virtual try-on (SpotEdit 2.0).
            Credits never expire, and nothing is a subscription.
          </p>
        </header>

        <section className="mb-16" id="online">
          <h2 className={h2}>Online tools: pay per use, in credits</h2>
          <p className={note}>
            These run on NanoPocket&apos;s GPUs in your browser, so nothing is installed. A render that fails or is
            cancelled is refunded, and credits never expire.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className={th}>Tool</th>
                  <th className={th}>What you pay</th>
                  <th className={th}>Good to know</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className={td}>
                    <Link href={FACESWAP_PRO_PATH} className={textLink}>{FACESWAP_PRO_LATEST_NAME}</Link>{" "}
                    <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">New</span>
                  </td>
                  <td className={td}>{FACESWAP_PRO_CREDITS_PER_FACE} credits for each face in each result.</td>
                  <td className={td}>One person or several in one photo, each with their own new face, from 1 to {FACESWAP_PRO_MAX_REFS} photos. Up to {FACESWAP_PRO_MAX_RESULTS} results a run; a face that could not be swapped costs nothing. <a href={FACESWAP_PRO_BATCH_URL} className={textLink}>Batch</a>: one new face into up to {FACESWAP_PRO_BATCH_MAX} photos, for accounts that have bought credits. Watermarked until the account has bought credits once.</td>
                </tr>
                <tr className="border-b border-border">
                  <td className={td}><Link href="/face-studio" className={textLink}>Nano FaceStudio Online</Link></td>
                  <td className={td}>
                    Face swap {FACE} credits per face; head swap {HEAD} credits.
                  </td>
                  <td className={td}>Up to {FACESTUDIO_MAX_FACES} faces in one photo. Face detection is free. Priced per face replaced, so faces you leave alone cost nothing. {DAILY_FREE_FACE_SWAPS} free face swap (one face) every day for any signed-in account.</td>
                </tr>
                <tr className="border-b border-border">
                  <td className={td}><Link href="/headswap-pro" className={textLink}>{HEADSWAP_PRO_NAME} 2.0</Link></td>
                  <td className={td}>
                    {HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image delivered (per person in a group swap), the same for models 2.0 and 1.0.
                  </td>
                  <td className={td}>Swaps the whole head: face, hair and head shape. <Link href="/headswap-pro/group.html" className={textLink}>Group</Link>: a new head for each of up to {HEADSWAP_PRO_MAX_PEOPLE} people in one photo. Up to {HEADSWAP_PRO_MAX_VARIATIONS} variations a run; each costs the same, and a failed swap costs nothing. <Link href="/headswap-pro/batch.html" className={textLink}>Batch</Link>: one head into up to {HEADSWAP_PRO_BATCH_MAX} photos at a time, at the same price per photo, for accounts that have bought credits.</td>
                </tr>
                {PRESENTER_OPEN && (
                  <tr className="border-b border-border">
                    <td className={td}>
                      <Link href={PRESENTER_PATH} className={textLink}>{PRESENTER_NAME}</Link>{" "}
                      <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">New</span>
                    </td>
                    <td className={td}>From {PRESENTER_MIN_CREDITS} credits for a video up to about 20 seconds, then about {PRESENTER_CREDITS_PER_MINUTE} credits a minute. The price is shown before you start; you pay for the real length.</td>
                    <td className={td}>A real, filmed person reads your script, up to {PRESENTER_MAX_SECONDS} seconds, 1080p. A video that fails or does not pass the lip check costs nothing. Free accounts can try it with a short script (up to {PRESENTER_FREE_CHARS} characters, {PRESENTER_FREE_CHARS_CJK} in Chinese, Japanese or Korean), with a watermark.</td>
                  </tr>
                )}
                <tr className="border-b border-border">
                  <td className={td}><Link href="/facestudio-v" className={textLink}>{FACESTUDIO_V_NAME}</Link></td>
                  <td className={td}>Priced per video from the mode, output size, clip length and number of people, and shown before you start.</td>
                  <td className={td}>A 10-second 1080p clip in Fast mode is about {FACESTUDIO_V_FAST_10S_CREDITS} credits. Requests are queued.</td>
                </tr>
                <tr className="border-b border-border">
                  <td className={td}>
                    <Link href={SPOTEDIT2_PATH} className={textLink}>{SPOTEDIT2_NAME}</Link>{" "}
                    <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">New</span>
                  </td>
                  <td className={td}>Per finished edit, by photo size: {SPOTEDIT2_PRICE_TEXT}.</td>
                  <td className={td}>Edit photo, Generate again, Apply with this area and Save this expression each count as one edit; expression slider previews are free and a failed edit costs nothing. Full size, watermarked until the account has bought credits once.</td>
                </tr>
                <tr>
                  <td className={td}><Link href={SPOTEDIT1_PATH} className={textLink}>{IMAGE_EDIT_NAME}</Link></td>
                  <td className={td}>From {IMAGE_EDIT_PRICE_CREDITS} credits per edit, by photo size.</td>
                  <td className={td}>Lossless PNG, watermarked until the account has bought credits once. For the object tools every pixel outside the edit stays identical.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-16" id="credits">
          <h2 className={h2}>Credit packs</h2>
          <p className={note}>
            Buy credits when you need them. 1 credit = $0.01, and bigger packs add bonus credits. Credits are bought on
            the <Link href="/credits" className={textLink}>credits page</Link> by card through Stripe.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className={th}>Pack</th>
                  <th className={th}>Price</th>
                  <th className={th}>Credits you get</th>
                  <th className={th}>Roughly</th>
                </tr>
              </thead>
              <tbody>
                {CREDIT_PACKS.map((p) => {
                  const total = totalCredits(p);
                  return (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className={`${td} font-medium text-foreground`}>{p.name}</td>
                      <td className={td}>{money(packChargeCents(p))}{packPriceNote(p)}</td>
                      <td className={td}>
                        {total.toLocaleString("en-US")}
                        {p.bonusCredits > 0 && ` (includes ${p.bonusCredits.toLocaleString("en-US")} bonus, +${bonusPercent(p)}%)`}
                      </td>
                      <td className={td}>
                        {Math.floor(total / FACE).toLocaleString("en-US")} face swaps, or{" "}
                        {Math.floor(total / SPOTEDIT2_CREDITS_FROM).toLocaleString("en-US")} photo edits
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mb-16" id="free">
          <h2 className={h2}>Free credits, and the watermark</h2>
          <p className={note}>
            A new account starts with {SIGNUP_GRANT_CREDITS} credits. An account that has bought credits is also topped up to{" "}
            {FREE_TOPUP_CREDITS} credits whenever it runs low; one that has never bought gets no top-up. Free credits are limited to one account per person.
          </p>
          <p className={note}>
            <strong className="text-foreground">The daily free face swap:</strong> every signed-in account gets{" "}
            {DAILY_FREE_FACE_SWAPS} free photo face swap every day in Nano FaceStudio Online (one face, no credits needed). The day
            runs from {DAILY_FREE_RESET_LABEL} to {DAILY_FREE_RESET_LABEL}; an unused one does not carry over and cannot be spent on
            anything else; the same one-account-per-person rule applies; and the site gives out up to {DAILY_FREE_DEFAULT_CAP} a day
            in all.
          </p>
          <p className={note}>
            <strong className="text-foreground">The watermark:</strong> renders from {FACESTUDIO_V_NAME}, {HEADSWAP_PRO_NAME}, {SPOTEDIT2_NAME} and{" "}
            {IMAGE_EDIT_NAME} made on an account that has never bought credits carry a NanoPocket.ai watermark. Buy credits once, with
            any pack, and it is removed for good from the renders you make afterwards. Free credits do not count as buying. Nano
            FaceStudio Online photos from such an account have no watermark: they come out at up to {FREE_PHOTO_MAX_SIDE} px on the
            longer side with a small nanopocket.ai mark in one corner, and one purchase gives full resolution (up to 4080×4080)
            without the mark.
          </p>
        </section>

        <section className="mb-16" id="desktop">
          <h2 className={h2}>Desktop apps: free or a one-time licence</h2>
          <p className={note}>
            The desktop apps run on your own NVIDIA GPU on Windows, so your photos and videos stay on your computer. A licence is
            separate from credits.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className={th}>App</th>
                  <th className={th}>Price</th>
                  <th className={th}>Trial</th>
                </tr>
              </thead>
              <tbody>
                {PRODUCTS.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className={td}>
                      <Link href={APP_PAGE[p.id] ?? "/download"} className={textLink}>{p.name}</Link>
                    </td>
                    <td className={td}>
                      {p.priceInCents === 0 ? "Free licence" : `${money(p.priceInCents)}, one-time`}
                      {productPriceNote(p)}
                    </td>
                    <td className={td}>{(p.trialDays ?? 0) > 0 ? `${p.trialDays}-day free trial` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={note}>
            Download and licence keys are on the <Link href="/download" className={textLink}>download page</Link>; every installer&apos;s
            checksum and signature are on <Link href="/verify" className={textLink}>/verify</Link>.
          </p>
        </section>

        <BusinessContact className="mb-16" />

        <section id="faq">
          <h2 className={h2}>Questions</h2>
          <div className="mt-6 space-y-6">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="mb-1 text-base font-semibold text-foreground">{f.q}</h3>
                <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
