import type { Metadata } from "next";
import { PAY_FAQ } from "@/lib/trust-faq";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_LATEST_NAME,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_TOOL_URL,
} from "@/lib/headswap-pro";
import {
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
} from "@/lib/free-tier";
import { FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { OTHER_PHONE_APPS, OTHER_APPS_READ_ON } from "@/lib/head-swap-competitors";

/**
 * /head-swap-app: the answer page for "is there a head swap app for iPhone or Android?".
 * Logged-out ChatGPT probe 2026-12-12: "Is there a good head swap app for iPhone or Android?" named Magic Hour first
 * ("works in your phone browser", dedicated Head Swap mode), then Reface, Copy Replace Face and Face Swap Booth,
 * citing ExpertPhotography; NanoPocket was not named, although our head swap also runs in a phone browser.
 * GSC (28 days to 12/11): "head swap app" 43 and "headswap app" 40 impressions, no page of ours about it.
 *
 * Honest limits stated on the page: there is no App Store / Google Play app; the photos go to our servers;
 * Batch is easier on a computer. Layout of /headswap-pro and /facestudio-v checked at 375 px on 2026-12-12.
 * Figures come from the tools' constants, so they follow price changes. English only for now.
 */

export const revalidate = 600;

const PATH = "/head-swap-app";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-17";
const VIDEO_HEAD_SWAP_MAX_SECONDS = 12; // same figure as lib/head-swap-copy.ts and /video-head-swap
const PRO_FREE = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);

const TITLE = "Head Swap App for iPhone and Android, Free in the Browser";
const H1 = "A head swap app for iPhone and Android, with nothing to install";
const DESCRIPTION = `Swap a whole head, hair included, on your phone in Safari or Chrome, with no app to install. ${SIGNUP_GRANT_CREDITS} free credits make ${PRO_FREE} photo head swaps or a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second video.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "head swap app",
    "headswap app",
    "head swap app iPhone",
    "head swap app Android",
    "head swap on phone",
    "free head swap app",
    "ai head swap app",
  ],
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: URL_, title: TITLE, description: DESCRIPTION },
  other: { "article:modified_time": MODIFIED },
};

const ANSWER = `Yes, and you do not need to install one. NanoPocket's head swap runs in your phone's browser (Safari on iPhone, Chrome on Android), so there is no App Store or Google Play download. It replaces the whole head, the face, hair and head shape, and keeps the body, clothes and background. For photos, ${HEADSWAP_PRO_LATEST_NAME} swaps one person or each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in a group photo, at the photo's own resolution. For video, ${FACESTUDIO_V_NAME} swaps the whole head in a clip of up to ${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds on a free account and ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds after a top-up. A new account gets ${SIGNUP_GRANT_CREDITS} free credits with an email address and no card: enough for ${PRO_FREE} photo head swaps or one ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second video head swap. Free results carry a NanoPocket watermark until the first top-up.`;

const STEPS = [
  "Open nanopocket.ai/headswap-pro in Safari or Chrome and sign in with Google or your email address.",
  "Tap Photo and pick the picture whose head you want to change, from your camera roll or the camera.",
  "Tap New head and pick a clear, front-facing photo of the new head. The hair comes along with the face.",
  "In a group photo, tap the person to change. Everyone else stays as they were.",
  `Tap Swap. Each image costs ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits, and a failed swap costs nothing. Tap Download to save the result; it is also kept in My images.`,
];

const ON_PHONE: { what: string; how: string }[] = [
  { what: "Photo head swap, one person", how: `Yes: ${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image, up to 4 variations per run.` },
  { what: "Group photo", how: `Yes: tap one person, or give each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people a new head (${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per person).` },
  {
    what: "Video head swap",
    how: `Yes, from a clip in your camera roll: ${FREE_VIDEO_HEAD_SWAP_SECONDS} seconds on a free account (${FREE_VIDEO_HEAD_SWAP_FAST_CREDITS} credits with Headswap Fast, ${FREE_VIDEO_HEAD_SWAP_BEST_CREDITS} with Headswap Best), up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds after a top-up, in 1080p or 4K with the original sound.`,
  },
  {
    what: "Batch",
    how: `It works, but it is easier on a computer: one head goes into up to ${HEADSWAP_PRO_BATCH_MAX} photos one after another, and the page has to stay open until it finishes. Batch is for accounts that have bought credits.`,
  },
];

const HOME_SCREEN = [
  "iPhone or iPad: in Safari, tap Share, then Add to Home Screen.",
  "Android: in Chrome, tap the ⋮ menu, then Add to Home screen.",
];

const LIMITS = [
  "There is no NanoPocket app in the App Store or Google Play; the head swap is the web page itself.",
  "It needs a connection: the swap runs on our servers, not on the phone, so your photos and clips are uploaded for processing.",
  "Video uploads over mobile data can be large; Wi-Fi is quicker.",
  "If you would rather keep photos on your own computer, our desktop apps run offline after setup (see the offline face swap page).",
];

const FAQ = [
  {
    q: "Is there a head swap app for iPhone?",
    a: `NanoPocket's head swap runs in Safari on the iPhone, with nothing to install. Open nanopocket.ai/headswap-pro, sign in and upload two photos. You can add it to the home screen so it opens like an app. A new account gets ${SIGNUP_GRANT_CREDITS} free credits, enough for ${PRO_FREE} photo head swaps.`,
  },
  {
    q: "Is there a head swap app for Android?",
    a: "The same page works in Chrome on Android. Add it to the home screen from the ⋮ menu if you want an icon.",
  },
  {
    q: "Does it swap the hair too, or only the face?",
    a: "The whole head: face, hair and head shape come from the new photo, and the body, clothes and background stay. If you want to keep the original hair and change only the face, use a face swap instead.",
  },
  {
    q: "Can I swap a head in a video on my phone?",
    a: `Yes. Upload the clip from your camera roll in ${FACESTUDIO_V_NAME} and choose Headswap Fast or Headswap Best. A free account can make a ${FREE_VIDEO_HEAD_SWAP_SECONDS}-second clip; after a top-up, clips up to ${VIDEO_HEAD_SWAP_MAX_SECONDS} seconds. The finished video is in My videos, ready to download.`,
  },
  {
    q: "Is it free?",
    a: `The first swaps are. A new account gets ${SIGNUP_GRANT_CREDITS} credits with no card. After that, credit packs start at $5 for 500 credits, with no subscription, and credits do not expire. The price of each job is shown before you start.`,
  },
  {
    q: "Can I save a head and use it again on my phone?",
    a: "Yes. In Nano HeadSwap Pro, a head you upload can be kept in My faces (it asks first, up to 20 faces). On any phone or computer signed in to the same account, pick it with one click instead of finding the photo again. If a small detail of the result is off, Fix a detail opens it in SpotEdit 2.0 to change only that spot.",
  },
  PAY_FAQ,
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      dateModified: MODIFIED,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <main className="relative min-h-screen">
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <Navbar />
      <article className="px-6 pb-8 pt-28">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-5 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={HEADSWAP_PRO_TOOL_URL} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Open the photo head swap
            </a>
            <Link href="/video-head-swap" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Video head swap
            </Link>
          </div>

          <h2 className={h2}>On your phone, step by step</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>

          <h2 className={h2}>What you can do from a phone</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {ON_PHONE.map((r) => (
                  <tr key={r.what} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-1/3 px-4 py-3 text-left font-medium text-foreground">{r.what}</th>
                    <td className="px-4 py-3 text-muted-foreground">{r.how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Put it on your home screen</h2>
          <ul className="space-y-2">
            {HOME_SCREEN.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">It then opens from its own icon, like an app.</p>

          <h2 className={h2}>What to know first</h2>
          <ul className="space-y-2">
            {LIMITS.map((s) => (
              <li key={s} className={`${listItem} list-disc`}>{s}</li>
            ))}
          </ul>

          {OTHER_PHONE_APPS.length > 0 && (
            <>
              <h2 className={h2}>Other head swap apps for phones</h2>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                We make NanoPocket, so read this as a vendor&rsquo;s summary. Each line comes from the app&rsquo;s own site or store
                listing, read on {OTHER_APPS_READ_ON}; prices and limits change, so check before you pay.
              </p>
              <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="px-4 py-3 font-medium">App</th>
                      <th className="px-4 py-3 font-medium">On a phone</th>
                      <th className="px-4 py-3 font-medium">Whole head with hair?</th>
                      <th className="px-4 py-3 font-medium">Free to try</th>
                    </tr>
                  </thead>
                  <tbody>
                    {OTHER_PHONE_APPS.map((a) => (
                      <tr key={a.name} className="border-b border-border/50 align-top last:border-0">
                        <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                          <a href={a.source} rel="noopener nofollow" className="hover:underline">{a.name}</a>
                        </th>
                        <td className="px-4 py-3 text-muted-foreground">{a.phone}</td>
                        <td className="px-4 py-3 text-muted-foreground">{a.wholeHead}</td>
                        <td className="px-4 py-3 text-muted-foreground">{a.free}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The full comparison, with video and prices, is on{" "}
                <Link href="/best-ai-head-swap" className="text-primary hover:underline">the best AI head swap tools page</Link>.
              </p>
            </>
          )}
        </div>
      </article>

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-4xl">
          <h2 className={h2}>Questions</h2>
          <div className="space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Head swap</Link>
              {" · "}
              <Link href="/video-head-swap" className="font-medium text-primary hover:underline">Video head swap</Link>
              {" · "}
              <Link href="/best-ai-head-swap" className="font-medium text-primary hover:underline">Best AI head swap tools</Link>
              {" · "}
              <Link href="/offline-face-swap" className="font-medium text-primary hover:underline">Offline face swap</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
