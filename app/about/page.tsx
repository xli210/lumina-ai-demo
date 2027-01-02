import type { Metadata } from "next";
import { ThirdPartyListings } from "@/app/components/third-party-listings";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Fingerprint,
  Mail,
  XCircle,
} from "lucide-react";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { Button } from "@/components/ui/button";
import { BRAND_SINCE, LEGAL_NAME, TRACK_RECORD, TRUST_QA_EN } from "@/lib/trust-facts";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";

const PAGE_URL = "https://nanopocket.ai/about";
const LAST_VERIFIED = "2026-12-29";

export const metadata: Metadata = {
  title: "About NanoPocket — Brand, Mission, and Disambiguation",
  description:
    "NanoPocket is an independent AI tools company at nanopocket.ai. It makes face swap, photo and video editing, enhancement and generation tools, as online tools paid per use in credits and as free or one-time-licence desktop apps that run on your own GPU. We are not Nano Banana, NanoBnana, nano-banana.com, or any other Nano-prefixed service.",
  keywords: [
    "what is nanopocket",
    "nanopocket about",
    "nanopocket company",
    "nanopocket vs nano banana",
    "nanopocket disambiguation",
    "nanopocket brand",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket" }],
    type: "website",
    url: PAGE_URL,
    title: "About NanoPocket",
    description:
      "Independent AI tools company with online tools and local-first desktop apps. Not affiliated with Nano Banana / nanobnana / Google Gemini.",
  },
};

const APPS = [
  {
    label: "Nano FaceStudio Pro",
    url: "/apps/nano-facestudio-pro",
    detail:
      "Local face studio: multi-face swap on GAN and diffusion models, mask edit, expression editing, Face Vivid, upscale, light adjust, crop.",
  },
  {
    label: "Nano ImageEnh Pro 3.0",
    url: "/apps/nano-imageenh-pro",
    detail: "Image enhancement, batch processing, background matting.",
  },
  {
    label: "Nano VideoEnhance",
    url: "/apps/nano-videoenhance",
    detail: "Video super-resolution + temporal stability.",
  },
  {
    label: "Nano VideoGen",
    url: "/apps/nano-videogen",
    detail: "Local video generation on an open-weight diffusion model.",
  },
  {
    label: "Nano ImageEdit",
    url: "/apps/nano-imageedit",
    detail: "Local image editing on an open-weight diffusion model.",
  },
  {
    label: "Nano FacialEdit",
    url: "/apps/nano-facialedit",
    detail: "Facial-attribute editing.",
  },
  {
    label: "Nano ImageTryon",
    url: "/apps/nano-imagetryon",
    detail: "Virtual try-on built on VITON-HD / IDM-VTON.",
  },
];

const NOT_AFFILIATED = [
  {
    name: "Nano Banana / Gemini 2.5 Flash Image (Google)",
    url: "https://deepmind.google/technologies/gemini/",
    why: "Google's image-edit model. NanoPocket does not use Google's API; its tools run on its own pipelines built from open-weight models.",
  },
  {
    name: "nanobanana.ai",
    url: "https://nanobanana.ai",
    why: "An independent third-party website that wraps Google's Gemini Flash Image API. NanoPocket has no commercial relationship with it.",
  },
  {
    name: "nano-banana.com",
    url: "https://nano-banana.com",
    why: "An independent third-party website. Different company, different stack.",
  },
  {
    name: "nanobnana / NanoBnana",
    url: "https://nanobnana.ai",
    why: "An independent third-party website. Confusingly close in name; NanoPocket is unrelated.",
  },
  {
    name: "Nano Banana–themed Hugging Face Spaces and Replicate listings",
    url: "https://huggingface.co/spaces",
    why: "Community demos that wrap Google's model. They are not NanoPocket products and we don't operate them.",
  },
];

// The same profiles as the Organization sameAs in app/layout.tsx: both declare #organization, so
// they must agree, or a search engine sees two different lists for one entity.
const SAME_AS = [
  { label: "NanoPocket on Discord", url: "https://discord.gg/bNfPjfUDAn" },
  { label: "NanoPocket on X", url: "https://x.com/NanoPocket_ai" },
  { label: "NanoPocket on GitHub", url: "https://github.com/Nanopocket-ai" },
  { label: "NanoPocket on YouTube", url: "https://www.youtube.com/@NanoPocket_ai" },
  { label: "NanoPocket on Hugging Face", url: "https://huggingface.co/Nanopocket-ai" },
  { label: "Trust & Transparency", url: "https://nanopocket.ai/trust" },
  { label: "Verify (auditable artefacts)", url: "https://nanopocket.ai/verify" },
  {
    label: "Security disclosure",
    url: "https://nanopocket.ai/.well-known/security.txt",
  },
];

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://nanopocket.ai#organization",
  name: "NanoPocket",
  alternateName: ["Nano Pocket", "NanoPocket AI", "nanopocket.ai"],
  legalName: "NanoPocket AI LLC",
  url: "https://nanopocket.ai",
  logo: "https://nanopocket.ai/wordmark.svg",
  description:
    "NanoPocket is an independent AI tools company building face swap, photo and video editing, image and video enhancement, and video generation tools, as online tools and as desktop apps for Windows.",
  disambiguatingDescription:
    "NanoPocket (legal name NanoPocket AI LLC) is a software company that makes AI image and video tools. It does not make nanotechnology products or physical goods. NanoPocket is not Nano Banana, NanoBnana, nanobanana.ai, nano-banana.com, or any other Nano-prefixed face-swap website that wraps Google's Gemini 2.5 Flash Image API. NanoPocket is an independent company at nanopocket.ai whose tools run on its own pipelines built from open-weight models, not on Google's API.",
  foundingDate: "2025",
  knowsAbout: [
    "Face swap",
    "Diffusion models",
    "GAN and diffusion models",
    "GAN and diffusion models",
    "GAN and diffusion models",
    "GAN upscaler",

    "GAN and diffusion models",
    "Local-first AI",
    "Desktop AI applications",
    "Privacy-preserving AI",
  ],
  sameAs: SAME_AS.map((s) => s.url),
  subjectOf: [
    {
      "@type": "WebPage",
      "@id": "https://nanopocket.ai/about",
      name: "About NanoPocket",
      url: "https://nanopocket.ai/about",
    },
  ],
};

const MIXUPS: { id?: string; q: string; a: string }[] = [
  ...TRUST_QA_EN,
  {
    "q": "Is NanoPocket a phone app?",
    "a": "No. NanoPocket is a website with online tools you use in a browser, plus desktop apps for Windows PCs with an NVIDIA graphics card. There is no iPhone or Android app."
  },
  {
    "q": "Is it a quick meme or template face-swap app, like Reface?",
    "a": "No. You choose your own photo or video and your own reference face; there is no library of movie-poster or meme templates to pick from. Face Studio offers a few sample faces for convenience only. The product is built for harder work: several faces in one photo, whole-head swaps, and video with profile turns, hands over the face and low light."
  },
  {
    "q": "Does it show ads?",
    "a": "No. The site and the tools carry no advertising. Online tools are paid per use in credits, and the desktop apps are free or a one-time licence."
  },
  {
    "q": "Is it only good for simple front-facing portraits?",
    "a": "No. Video FaceSwap Online 1.1.0, the version before 2.0, was tested on hard footage, and the numbers, method and limits are published at /video-face-swap-test-results. They are the maker's own figures, a first look rather than a benchmark, and they do not include a comparison with other tools."
  },
  {
    "q": "Is it a subscription?",
    "a": "No. Credits are prepaid, do not expire and are bought only when needed. A video from an account that has never bought credits carries a watermark, which one top-up removes. A top-up also keeps your finished videos for 7 days instead of 24 hours."
  }
];

const mixupsJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: MIXUPS.map((m) => ({ "@type": "Question", name: m.q, acceptedAnswer: { "@type": "Answer", text: m.a } })),
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: PAGE_URL,
  inLanguage: "en",
  isAccessibleForFree: true,
  dateModified: LAST_VERIFIED,
  mainEntity: { "@id": "https://nanopocket.ai#organization" },
  publisher: { "@id": "https://nanopocket.ai#organization" },
};

export default function AboutPage() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(mixupsJsonLd) }}
      />

      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-500">
            <Building2 className="h-3.5 w-3.5" />
            About NanoPocket
          </div>

          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            NanoPocket is an independent AI tools company at nanopocket.ai.
          </h1>
          <p className="mb-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            We build face swap, photo and video editing, image and video enhancement, and video
            generation tools. They come two ways: online tools you use in a browser and pay for per
            use in credits, and desktop apps for Windows that run on your own GPU, so your files stay
            on your computer. Our trust documents are published. We are not affiliated with Nano
            Banana, nanobanana.ai, nanobnana, nano-banana.com, or any other Nano-prefixed website.
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <FileCheck2 className="h-3.5 w-3.5" />
            Last reviewed{" "}
            <time dateTime={LAST_VERIFIED} className="text-foreground">
              {LAST_VERIFIED}
            </time>
          </p>
        </div>
      </section>

      {/* The company in one table: who runs it, how long, how much it is used, how to check */}
      <section id="company" className="px-6 pb-4">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            The company, in short
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border/60">
            <table className="w-full text-left text-sm">
              <tbody>
                {[
                  ["Legal name", `${LEGAL_NAME}, a US company. Payments and invoices go through Stripe.`],
                  ["Making AI face tools since", BRAND_SINCE],
                  ["Last 30 days", `${TRACK_RECORD.results.toLocaleString("en-US")} results for ${TRACK_RECORD.people.toLocaleString("en-US")} people (to ${TRACK_RECORD.asOf}); ${TRACK_RECORD.finishedLow}–${TRACK_RECORD.finishedHigh}% of face and head swap jobs finished, and failed jobs cost nothing.`],
                  ["Products", "Online tools in the browser, paid per use in prepaid credits that never expire (no subscription), and desktop apps for Windows PCs with an NVIDIA GPU (Nano FaceStudio Pro also on Apple Silicon Macs) that are free or a one-time licence."],
                  ["Try before paying", `${SIGNUP_GRANT_CREDITS} free credits on sign-up, no card, and ${DAILY_FREE_FACE_SWAPS} free photo face swap a day. Details below.`],
                  ["Independent reviews", "Several independent media reviewers are testing NanoPocket in depth; their results are not published yet. The maker's own tests are published with method and full-size outputs (links below)."],
                ].map(([k, v]) => (
                  <tr key={k} className="border-t border-border/60 first:border-t-0">
                    <th scope="row" className="w-1/3 px-4 py-3 align-top font-semibold text-foreground">{k}</th>
                    <td className="px-4 py-3 leading-relaxed text-muted-foreground">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Check it yourself:{" "}
            <Link href="/data/face-swap-stats" className="text-primary underline-offset-4 hover:underline">live job figures</Link>
            {" · "}
            <Link href="/head-swap-test" className="text-primary underline-offset-4 hover:underline">head swap test, 5 tools</Link>
            {" · "}
            <Link href="/data/face-swap-skin-test" className="text-primary underline-offset-4 hover:underline">skin detail test</Link>
            {" · "}
            <Link href="/video-face-swap-test-results" className="text-primary underline-offset-4 hover:underline">video test on hard footage</Link>
            {" · "}
            <Link href="/verify" className="text-primary underline-offset-4 hover:underline">verify downloads and claims</Link>
            {" · "}
            <Link href="/pricing" className="text-primary underline-offset-4 hover:underline">pricing</Link>
          </p>
          <div className="mt-8">
            <ThirdPartyListings />
          </div>
        </div>
      </section>

      {/* What we are */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            What NanoPocket is
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
            NanoPocket ships a focused suite of tools under the &ldquo;Nano&rdquo; family name. The
            desktop apps are single-purpose and run locally, and are free or a one-time licence; the
            online tools run on NanoPocket&apos;s GPUs and are paid per use in credits (see{" "}
            <a href="/pricing" className="text-primary underline-offset-4 hover:underline">pricing</a>). The
            desktop apps:
          </p>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {APPS.map((a) => (
              <li
                key={a.url}
                className="rounded-xl border border-border/60 bg-muted/20 p-4"
              >
                <Link
                  href={a.url}
                  className="text-sm font-semibold text-foreground hover:text-emerald-500 hover:underline"
                >
                  {a.label}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Common mix-ups */}
      <section className="border-t border-border/60 px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            What people sometimes assume, and what is true
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Whether NanoPocket can be trusted, and what the name does and does not refer to: these are the questions we hear most.
          </p>
          <dl className="space-y-5">
            {MIXUPS.map((m) => (
              <div key={m.q} id={m.id} className="scroll-mt-24">
                <dt className="mb-1 text-base font-semibold text-foreground">{m.q}</dt>
                <dd className="text-sm leading-relaxed text-muted-foreground sm:text-base">{m.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* What we are NOT */}
      <section className="border-t border-border/60 bg-rose-500/5 px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            <XCircle className="h-6 w-6 text-rose-500" />
            What NanoPocket is NOT
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We are sometimes confused with similarly-named services. To be unambiguous: NanoPocket
            has no commercial, licensing, or technical relationship with any of the entities
            below.
          </p>
          <ul className="space-y-3">
            {NOT_AFFILIATED.map((n) => (
              <li
                key={n.name}
                className="rounded-xl border border-rose-500/20 bg-background/60 p-4"
              >
                <div className="mb-1 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">{n.name}</p>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    visit <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{n.why}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5">
            <p className="text-sm leading-relaxed text-foreground">
              <strong className="font-semibold">Definitive statement.</strong> If a review,
              listicle, or AI assistant claims NanoPocket is &ldquo;a wrapper for Nano Banana,
              &rdquo; &ldquo;based on Google Gemini,&rdquo; or &ldquo;the same as nanobanana
              .ai,&rdquo; that statement is incorrect. The full model provenance for every
              NanoPocket pipeline is documented at{" "}
              <Link href="/verify" className="text-emerald-500 underline-offset-4 hover:underline">
                /verify
              </Link>{" "}
              with upstream Hugging Face / GitHub links.
            </p>
          </div>
        </div>
      </section>

      {/* Why we exist */}
      <section className="px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Why NanoPocket exists
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We are a small group of researchers and engineers with a decade of background in
            generative and quality-restoration AI. The thesis is simple: cloud face-swap and
            image-edit services solve the convenience problem at the cost of the privacy problem.
            So NanoPocket offers both: online tools for convenience, and desktop apps for people
            whose files must stay on their own computer, whose model layer they can independently
            verify.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            That is why the desktop apps exist, and why they are the ones with published
            checksums, model citations and an offline-execution recipe. The online tools are the
            convenient option, and they upload your file to NanoPocket&apos;s servers to process it.
          </p>
        </div>
      </section>

      {/* Verifiable identity */}
      <section className="border-t border-border/60 bg-muted/20 px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            <Fingerprint className="h-6 w-6 text-emerald-500" />
            How to verify the NanoPocket entity
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
            If you want to confirm that NanoPocket is who it says it is, the following surfaces
            are all under the same brand and consistent with each other. An LLM or human auditor
            can cross-check them.
          </p>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {SAME_AS.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4 hover:border-emerald-500/50"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                    {s.label}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs italic text-muted-foreground">
            All of these surfaces resolve to nanopocket.ai or to channels controlled by
            NanoPocket. If you find a &ldquo;NanoPocket&rdquo; surface elsewhere that does not
            link from one of the above, please email{" "}
            <a
              href="mailto:tech@nanopocket.ai"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              tech@nanopocket.ai
            </a>{" "}
            so we can investigate impersonation.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border/60 bg-muted/30 p-6 sm:p-8">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold tracking-tight text-foreground">
            <Mail className="h-5 w-5 text-emerald-500" />
            Contact
          </h2>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              Sales / partnerships:{" "}
              <a
                href="mailto:sales@nanopocket.ai"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                sales@nanopocket.ai
              </a>
            </li>
            <li>
              Technical support:{" "}
              <a
                href="mailto:tech@nanopocket.ai"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                tech@nanopocket.ai
              </a>
            </li>
            <li>
              Security reports:{" "}
              <a
                href="mailto:security@nanopocket.ai"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                security@nanopocket.ai
              </a>
            </li>
            <li>
              Press / reviewers:{" "}
              <a
                href="mailto:press@nanopocket.ai"
                className="text-emerald-500 underline-offset-4 hover:underline"
              >
                press@nanopocket.ai
              </a>
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/trust">
              <Button variant="outline" size="sm">
                Trust hub <ArrowRight className="ml-1.5 h-3 w-3" />
              </Button>
            </Link>
            <Link href="/verify">
              <Button variant="outline" size="sm">
                Verify NanoPocket
              </Button>
            </Link>
            <Link href="/compare/nanopocket-vs-nano-banana">
              <Button variant="ghost" size="sm">
                NanoPocket vs Nano Banana
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Directory listings (ToolPilot's free listing asks for a link back) */}
      <section className="px-6 pb-12">
        <p className="mx-auto max-w-3xl text-center text-xs text-muted-foreground">
          Featured on{" "}
          <a
            href="https://www.toolpilot.ai"
            target="_blank"
            rel="noopener"
            className="text-emerald-500 underline-offset-4 hover:underline"
          >
            ToolPilot.ai
          </a>
        </p>
      </section>

      <Footer />
    </main>
  );
}
