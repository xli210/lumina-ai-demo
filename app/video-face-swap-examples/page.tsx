import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { Button } from "@/components/ui/button";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FREE_VIDEO_FACE_SWAP_SECONDS } from "@/lib/free-tier";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE, FACESTUDIO_V_MEASURED_VERSION, FACESTUDIO_V_MEASURED } from "@/lib/facestudio-v";
import { VIDEO_EXAMPLES, VIDEO_EXAMPLES_PATH, isoDuration } from "@/lib/video-examples";
import { ExampleClip } from "./example-clip";

const BASE = "https://nanopocket.ai";
const PAGE_URL = `${BASE}${VIDEO_EXAMPLES_PATH}`;
const TITLE = `Video Face Swap Examples: ${VIDEO_EXAMPLES.length} Real Results`;
const DESCRIPTION = `${VIDEO_EXAMPLES.length} real video face swap and head swap results from ${FACESTUDIO_V_NAME}: profile turns, hands over the face, low light, group selfies. Free to start with ${SIGNUP_GRANT_CREDITS} sign-up credits.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: VIDEO_EXAMPLES_PATH },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${BASE}${VIDEO_EXAMPLES[0].thumbnailUrl}` }],
  },
};

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": PAGE_URL,
  url: PAGE_URL,
  name: TITLE,
  description: DESCRIPTION,
  inLanguage: "en",
  isPartOf: { "@id": `${BASE}#website` },
  publisher: { "@id": `${BASE}#organization` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: VIDEO_EXAMPLES.length,
    itemListElement: VIDEO_EXAMPLES.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${PAGE_URL}#${v.slug}`,
      item: {
        "@type": "VideoObject",
        "@id": `${PAGE_URL}#${v.slug}`,
        name: `${v.title}: ${FACESTUDIO_V_NAME}`,
        description: v.summary,
        thumbnailUrl: [`${BASE}${v.thumbnailUrl}`],
        uploadDate: v.uploadDate,
        duration: isoDuration(v.durationSeconds),
        contentUrl: `${BASE}${v.contentUrl}`,
        isFamilyFriendly: true,
        inLanguage: "en",
      },
    })),
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${BASE}/` },
    { "@type": "ListItem", position: 2, name: FACESTUDIO_V_NAME, item: `${BASE}${FACESTUDIO_V_PAGE}` },
    { "@type": "ListItem", position: 3, name: "Examples", item: PAGE_URL },
  ],
};

export default function VideoExamplesPage() {
  return (
    <main className="relative min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Navbar />

      <section className="px-6 pt-28 pb-10 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">
            {FACESTUDIO_V_MEASURED}
          </p>
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Video face swap examples
          </h1>
          <p className="mb-6 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Every clip below is a real render from {FACESTUDIO_V_NAME}: one person&apos;s face, or their whole head,
            replaced with a reference photo while everyone else and the original sound stay as filmed. The first five
            are the hard cases: a full profile turn, a hand over the face, an arm sweeping past, low light, a laughing
            head tilt. Footage and faces come from free stock libraries (Pexels, Mixkit) and were used only to test the
            product; only swap a face you have permission to use.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-foreground text-background">
              <Link href={FACESTUDIO_V_PAGE}>
                Try it free to start <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <p className="self-center text-sm text-muted-foreground">
              New accounts get {SIGNUP_GRANT_CREDITS} free credits (email, no card): a {FREE_VIDEO_FACE_SWAP_SECONDS}-second clip in 1080p or 4K.
            </p>
          </div>
        </div>
      </section>

      <nav aria-label="Examples on this page" className="px-6 pb-10">
        <ul className="mx-auto flex max-w-6xl flex-wrap gap-2">
          {VIDEO_EXAMPLES.map((v) => (
            <li key={v.slug}>
              <a
                href={`#${v.slug}`}
                className="inline-block rounded-full border border-border/60 px-3 py-1 text-xs text-muted-foreground transition hover:border-border hover:text-foreground"
              >
                {v.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section className="px-6 pb-20">
        <ol className="mx-auto grid max-w-6xl grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {VIDEO_EXAMPLES.map((v) => (
            <li key={v.slug} id={v.slug} className="scroll-mt-28">
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                {v.headSwap ? "Head swap" : "Face swap"} · {Math.round(v.durationSeconds)} s
              </p>
              <h2 className="mb-3 text-xl font-semibold text-foreground">
                <a href={`#${v.slug}`} className="hover:underline">{v.title}</a>
              </h2>
              <ExampleClip
                src={v.contentUrl}
                poster={v.thumbnailUrl}
                alt={`${v.title}: ${v.headSwap ? "head swap" : "face swap"} result`}
              />
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">{v.summary}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Replaced</dt>
                  <dd className="font-medium text-foreground">{v.headSwap ? "Face, hair and head shape" : "The face"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Kept as filmed</dt>
                  <dd className="font-medium text-foreground">Everyone else, the sound</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-16 max-w-6xl rounded-2xl border border-border/60 bg-muted/30 p-6">
          <h2 className="mb-2 text-xl font-bold text-foreground">Make one like these</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {SIGNUP_GRANT_CREDITS} free credits at sign-up, enough for a short clip like the ones above.
          </p>
          <Button asChild className="rounded-full bg-foreground text-background">
            <Link href={FACESTUDIO_V_PAGE}>
              Try {FACESTUDIO_V_NAME} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
