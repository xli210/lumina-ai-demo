import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LATEST_NAME, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_PATH } from "@/lib/faceswap-pro";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  FACE_STUDIO_NAME,
  FACE_STUDIO_URL,
  FACE_SWAP_CREDITS,
  FREE_RENDERS_PER_TOPUP,
  HEAD_SWAP_CREDITS,
  SIGNUP_FREE_SWAPS,
} from "@/lib/face-studio-facts";
import { FREE_TOPUP_CREDITS } from "@/lib/facestudio";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { HEADSWAP_PRO_BATCH_MAX, HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_MAX_PEOPLE, HEADSWAP_PRO_NAME } from "@/lib/headswap-pro";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE } from "@/lib/facestudio-v";
import { SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_NAME, SPOTEDIT2_PATH } from "@/lib/spotedit2";

/**
 * A short, plain-text summary of what NanoPocket is and what each online tool costs, near the top of
 * the homepage. AI assistants send most of their visitors to "/", and quote whatever states the facts
 * most plainly, so every number here comes from the same constants the product pages and billing use.
 */

// Prices are given in credits only, by the owner's choice.

const TOOLS = [
  {
    name: FACESWAP_PRO_LATEST_NAME,
    href: FACESWAP_PRO_PATH,
    what: `Photo face swap. Puts a new face on one person or on everyone in a photo; hair, pose, light and whatever is in front of the face stay. Give it 1 to ${FACESWAP_PRO_MAX_REFS} photos of the new face. Batch: one face into up to ${FACESWAP_PRO_BATCH_MAX} photos, for accounts that have bought credits.`,
    price: `${FACESWAP_PRO_CREDITS_PER_FACE} credits per face per result`,
  },
  {
    name: FACE_STUDIO_NAME,
    href: FACE_STUDIO_URL,
    what: "The earlier photo face swap. Swaps up to six faces in one photo; you choose who gets which face.",
    price: `${FACE_SWAP_CREDITS} credits per face; head swap ${HEAD_SWAP_CREDITS} credits; ${DAILY_FREE_FACE_SWAPS} free face swap (one face) every day`,
  },
  {
    name: HEADSWAP_PRO_LATEST_NAME,
    href: "/headswap-pro",
    what: `Photo head swap. Puts a whole new head, face and hair, into a photo; works at steep angles. Version 2.0 (since 4 Dec 2026, 1.0 can still be chosen) keeps a truer likeness, blends into group photos without seams and relights the head to match the photo. Group swap: a new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo, or pick just one. Batch: one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos at a time, for accounts that have bought credits.`,
    price: `${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image, per person in a group swap`,
  },
  {
    name: FACESTUDIO_V_NAME,
    href: FACESTUDIO_V_PAGE,
    what: "Video face swap. Replaces one person's face or whole head in a video; everyone else and the original sound stay as filmed.",
    price: "Priced per video; the price is shown before you start",
  },
  {
    name: SPOTEDIT2_NAME,
    href: SPOTEDIT2_PATH,
    what: "Photo editing by text or by a reference picture: photos, clothes (try-on from a product photo) and faces (expression, hair, glasses). Most edits take about 10 seconds; SpotEdit 1.0 is still available.",
    price: `From ${SPOTEDIT2_CREDITS_FROM} credits per edit, by photo size`,
  },
] as const;

const FACTS = [
  `Free every day: every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day in ${FACE_STUDIO_NAME} (one face, no credits needed, no watermark). The day runs midnight to midnight Pacific time and an unused one does not carry over.`,
  `Free to start: new accounts get ${SIGNUP_GRANT_CREDITS} free credits, enough for ${SIGNUP_FREE_SWAPS} photo face swaps. One grant per person; no card needed.`,
  `Free top-ups after a first purchase: an account that has bought credits is topped back up to ${FREE_TOPUP_CREDITS} free credits (${FREE_RENDERS_PER_TOPUP} photo swaps) whenever it runs low.`,
  "Free desktop apps: Nano FaceSwap, Nano FacialEdit and Nano ImageTryon are free for good; the paid apps have a 7-day free trial.",
  "No subscription. Credits are prepaid and never expire. A job that fails is refunded in full.",
  `${HEADSWAP_PRO_NAME} and FaceSwap Pro images, videos and photo edits from an account that has never bought credits carry a NanoPocket watermark; one purchase removes it. ${FACE_STUDIO_NAME} photos from such an account have no watermark: they come out at up to ${FREE_PHOTO_MAX_SIDE} px with a small nanopocket.ai mark in one corner, and one purchase gives full resolution without it.`,
  "The online tools run in any modern browser. Nothing to install and no GPU needed.",
  "The desktop apps run offline on your own NVIDIA GPU (Windows) and are sold as one-time licences.",
];

export const AT_A_GLANCE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "NanoPocket online tools",
  itemListElement: TOOLS.map((t, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "WebApplication",
      name: t.name,
      url: `https://nanopocket.ai${t.href}`,
      description: `${t.what} ${t.price}.`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any modern web browser",
      publisher: { "@id": "https://nanopocket.ai#organization" },
    },
  })),
};

export function AtAGlanceSection() {
  return (
    <section id="at-a-glance" aria-labelledby="at-a-glance-title" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">At a glance</p>
        <h2 id="at-a-glance-title" className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          NanoPocket in one minute
        </h2>
        <p className="mb-8 max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          NanoPocket (nanopocket.ai) makes AI face swap and photo tools, free to start. Four of them run in your browser
          with a free account, {SIGNUP_GRANT_CREDITS} free credits and {DAILY_FREE_FACE_SWAPS} free photo face swap a day; the rest are desktop apps that run on your own
          GPU, three of them free.
        </p>

        <div className="overflow-hidden rounded-2xl border border-border/60">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">NanoPocket online tools, what each does and what it costs</caption>
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Tool</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">What it does</th>
                <th scope="col" className="px-4 py-3 font-semibold">Price</th>
              </tr>
            </thead>
            <tbody>
              {TOOLS.map((t) => (
                <tr key={t.name} className="border-t border-border/40 align-top">
                  <th scope="row" className="px-4 py-4 font-semibold text-foreground">
                    <Link href={t.href} className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                      {t.name}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    </Link>
                    <span className="mt-1 block text-xs font-normal leading-relaxed text-muted-foreground sm:hidden">{t.what}</span>
                  </th>
                  <td className="hidden px-4 py-4 leading-relaxed text-muted-foreground sm:table-cell">{t.what}</td>
                  <td className="px-4 py-4 leading-relaxed text-muted-foreground">{t.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-6 grid gap-2 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">
          {FACTS.map((f) => (
            <li key={f} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
