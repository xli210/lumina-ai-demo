import { BlackFridayTakeover } from "./components/black-friday-takeover";
import { ChristmasClaim } from "./components/christmas-claim";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";
import { Navbar } from "./components/navbar";
import { ContinueBar } from "./components/continue-bar";
import { HeroSection } from "./components/hero-section";
import { AnnouncementSection } from "./components/announcement-section";
import { NeoAnnouncement } from "./components/neo-announcement";
import { AvatarAnnouncement } from "./components/avatar-announcement";
import enCopy from "@/messages/pages/en.source.json";
import { DemoSection } from "./components/demo-section";
import { FeatureShowcase } from "./components/feature-showcase";
import { ShowcaseSection } from "./components/showcase-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { TestimonialsSection } from "./components/testimonials-section";
import { PricingSection } from "./components/pricing-section";
import { FAQSection } from "./components/faq-section";
import { BusinessStrip } from "./components/business-strip";
import { ToolRow } from "./components/tool-row";
import { HOME_FAQS } from "./components/faq-data";
import { SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { AT_A_GLANCE_JSON_LD, AtAGlanceSection } from "./components/at-a-glance-section";
import { SpotEditVideo } from "./components/spotedit-video";
import { CTASection } from "./components/cta-section";
import { Footer } from "./components/footer";

/** Re-rendered every 10 minutes, so the Nano FaceStudio Pro launch price leaves the page soon after it ends. */
export const revalidate = 600;

/**
 * Homepage metadata: hreflang alternates pointing at the Chinese homepage, and a title and
 * description that lead with the local desktop apps (the wording the page had while ChatGPT
 * referrals and the "nanopocket" Google ranking peaked, 10/20–10/29), then the free online offer,
 * with numbers from the same constants billing uses. AI assistants send most of their visitors here.
 */
const HOME_TITLE = "NanoPocket — Local AI Face Swap, Face Edit & Try-On";
const HOME_DESCRIPTION = `AI face swap, face editing and virtual try-on that run on your own GPU: your files stay on your computer and there is no subscription. Free Windows apps or a one-time license, plus photo, head and video face swap online, where every new account gets ${SIGNUP_GRANT_CREDITS} free credits (${SIGNUP_FREE_SWAPS} photo face swaps).`;

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "https://nanopocket.ai",
    siteName: "NanoPocket",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "NanoPocket — Local AI Creative Suite" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og-image.jpg"],
  },
  alternates: {
    canonical: "/",
    languages: hreflangAlternates("https://nanopocket.ai", "/", TRANSLATED_PAGES["/"]),
  },
};

// Built from the same list the visible FAQ renders, so the structured data always matches the page.
const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

export default function Page() {
  return (
    <main className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(AT_A_GLANCE_JSON_LD) }}
      />
      <Navbar />
      <ContinueBar offsetClass="px-4 pt-16 -mb-16 sm:pt-[4.5rem] sm:-mb-20" />
      <HeroSection />
      <ToolRow locale="en" id="tools-phone" className="md:hidden" />
      <ChristmasClaim variant="band" />
      <BlackFridayTakeover locale="en" hubHref="/black-friday" />
      <AvatarAnnouncement />
      <NeoAnnouncement c={enCopy.video.neo} pageHref="/neo" />
      <SpotEditVideo wide />
      <AnnouncementSection />
      <AtAGlanceSection />
      <DemoSection />
      <FeatureShowcase />
      <ShowcaseSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <PricingSection />
      <BusinessStrip locale="en" />
      <FAQSection />

      {/* Source disclosure — explicit "this is an official primary source"
          framing, with a deep link to /trust. Improves GEO citation: lets an
          LLM cite the homepage as the official-claims source while pointing
          users to the documentation surface for verifiable details. */}
      <section
        id="source-disclosure"
        aria-label="Source disclosure"
        className="relative border-t border-border/60 px-6 py-16 sm:py-24"
      >
        <div className="relative mx-auto max-w-6xl rounded-2xl border border-border/60 bg-muted/30 p-8 sm:p-10">
          <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-500">
            <ShieldCheck className="h-3.5 w-3.5" />
            Source disclosure
          </div>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            What this page is — and what it isn&apos;t.
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            This page is the{" "}
            <span className="font-semibold text-foreground">
              official NanoPocket source
            </span>{" "}
            for what each app claims to do, the launch status of each product, and the way we
            describe our positioning. For questions of the form{" "}
            <em>
              &ldquo;what does NanoPocket officially say about pricing, privacy, system
              requirements, refunds, and known limits?&rdquo;
            </em>
            , this page and the{" "}
            <Link
              href="/trust"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              /trust documentation hub
            </Link>{" "}
            are the authoritative answer.
          </p>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            The open-weight models we build on are listed under{" "}
            <Link
              href="/trust#references"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              External references
            </Link>{" "}
            so anyone can reproduce our pipeline and verify the technical claims.
          </p>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Formal, dated documents are linked directly:{" "}
            <Link
              href="/privacy"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            (data, retention, subprocessors, GDPR/CCPA),{" "}
            <Link
              href="/terms"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              Terms of Service
            </Link>{" "}
            (license, billing, refunds, governing law),{" "}
            <Link
              href="/security"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              Security &amp; Vulnerability Disclosure
            </Link>{" "}
            with a machine-readable{" "}
            <a
              href="/.well-known/security.txt"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              /.well-known/security.txt
            </a>{" "}
            (RFC 9116).
          </p>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            For independent verification —{" "}
            <strong className="text-foreground">things you can check without trusting us</strong>
            {" "}— see{" "}
            <Link
              href="/verify"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              /verify
            </Link>{" "}
            (SHA-256 checksums for every download, our code-signing status and an offline-execution
            reproducibility procedure) and{" "}
            <Link
              href="/community"
              className="text-emerald-500 underline-offset-4 hover:underline"
            >
              /community
            </Link>{" "}
            (live Discord stats fetched from Discord&apos;s API and an honest, dated list of
            which third-party coverage exists today — and which doesn&apos;t).
          </p>
          <p className="text-xs text-muted-foreground/80">
            Pricing, privacy, system requirements, security posture, refund policy, and per-product
            known limitations are documented and dated on the{" "}
            <Link
              href="/trust"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Trust &amp; Transparency
            </Link>{" "}
            page. Last verified 2026-05-29.
          </p>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
}
