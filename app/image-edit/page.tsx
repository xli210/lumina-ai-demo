import type { Metadata } from "next";

import { Navbar } from "@/app/components/navbar";
import { Footer } from "@/app/components/footer";
import Link from "next/link";
import {
  SPOTEDIT1_NAME,
  SPOTEDIT1_PATH,
  SPOTEDIT2_CREDIT_TIERS,
  SPOTEDIT2_LAUNCH_ENDS_LABEL,
  SPOTEDIT2_LAUNCH_PERCENT_OFF,
  SPOTEDIT2_NAME,
  SPOTEDIT2_PATH,
  spotedit2LaunchCredits,
  spotedit2LaunchOn,
} from "@/lib/spotedit2";
import { blackFridayOn } from "@/lib/black-friday";
import { SPOTEDIT2_ASSET_VERSION, SPOTEDIT2_BODY, SPOTEDIT2_JSONLD } from "./spotedit2-html";
import { SpotEdit2Boot } from "./spotedit2-boot";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";

/** Last real change to this page's content (the "More on SpotEdit" block below, 2026-12-28); also its WebPage and
 *  SoftwareApplication dateModified, which otherwise come from the static page's build. */
const UPDATED = "2026-12-28";
const UPDATED_LABEL = "December 28, 2026";
const jsonLd = (j: string) => j.replace(/"dateModified": "\d{4}-\d{2}-\d{2}"/, `"dateModified": "${UPDATED}"`);

/**
 * /image-edit: SpotEdit 2.0, the landing page and the editor in one (the editor opens from the #edit-photo/... hash).
 *
 * The page is the static app in public/spotedit2/ (as handed over: index.html, app.css, data.js, app.js). Its body is
 * built into ./spotedit2-html.ts by scripts/build-spotedit2-page.mjs and shown here under the site's own navbar and
 * footer, in place of the page's own top bar and its copy of the footer. config.js (app/spotedit2/config.js) connects
 * it to the gateway and to the site's sign-in and credits. SpotEdit 1.0's page is /spotedit-1; its editor is still
 * /image-edit/launch.
 *
 * The URL, canonical link and structured data are those 1.0 had here, so the page keeps its search ranking. The other
 * languages' /<locale>/image-edit pages were rewritten for 2.0 on 2026-12-28 and are listed as its translations.
 */

const TITLE = `${SPOTEDIT2_NAME}: Full-Resolution AI Photo Retouching in Seconds`;
const DESCRIPTION =
  "Edit photos, clothes and faces by describing the change. SpotEdit 2.0 returns most edits in about 10 seconds at your photo's original size, and everything outside the edit stays as it was. Try-on, hair colour, backgrounds, text and more.";
const SOCIAL_TITLE = `${SPOTEDIT2_NAME}: only the spot you name changes, now in seconds`;
const OG_IMAGE = { url: "https://nanopocket.ai/images/spotedit/wedding_after.jpg", width: 1500, height: 1000, alt: `${SPOTEDIT2_NAME}: Clear the view at a wedding` };

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "full resolution AI photo editing",
    "AI retouching for professionals",
    "edit part of a photo with AI",
    "generative fill alternative",
    "remove objects from high resolution photos",
    "SpotEdit",
    "SpotEdit 2.0",
    "AI virtual try-on",
    "change hair color with AI",
    "AI facial expression editor",
    "change photo background with AI",
    "change text in a photo with AI",
  ],
  alternates: {
    canonical: SPOTEDIT2_PATH,
    // Since 2026-12-28 the /<locale>/image-edit pages describe 2.0 too, so they are listed as its translations.
    languages: hreflangAlternates("https://nanopocket.ai", SPOTEDIT2_PATH, TRANSLATED_PAGES[SPOTEDIT2_PATH]),
  },
  openGraph: {
    type: "website",
    url: `https://nanopocket.ai${SPOTEDIT2_PATH}`,
    siteName: "NanoPocket",
    title: SOCIAL_TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: SOCIAL_TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
  icons: { icon: "/spotedit2/media/logo.png" },
};

/** Re-rendered every 10 minutes, so the launch price line goes when the offer ends (lib/spotedit2.ts). */
export const revalidate = 600;

/** The launch price, above the page while it lasts: each size's price now and after. */
function LaunchPrice() {
  if (!spotedit2LaunchOn()) return null;
  const tiers = SPOTEDIT2_CREDIT_TIERS.map(([mp, c]) => `${spotedit2LaunchCredits(c)} credits up to ${mp} MP (then ${c})`).join(", ");
  return (
    <div className="se2-launch" role="note">
      <p>
        <strong>Launch price: every {SPOTEDIT2_NAME} edit costs {SPOTEDIT2_LAUNCH_PERCENT_OFF}% fewer credits until {SPOTEDIT2_LAUNCH_ENDS_LABEL}.</strong>{" "}
        {tiers}. Failed edits stay free
        {blackFridayOn() ? (
          <>
            , and it stacks with the <Link href="/black-friday#credits">Black Friday credit packs</Link>.
          </>
        ) : (
          "."
        )}
      </p>
    </div>
  );
}

export default function SpotEdit2Page() {
  return (
    <>
      {/* site.css first: it puts back the browser defaults app.css was written for (the site's Tailwind base resets them)
          and fits the page under the site's navbar; app.css after it wins wherever it says otherwise. */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Gabarito:wght@600;700;800&display=swap"
      />
      <link rel="stylesheet" href={`/spotedit2/site.css?v=${SPOTEDIT2_ASSET_VERSION}`} />
      <link rel="stylesheet" href={`/spotedit2/app.css?v=${SPOTEDIT2_ASSET_VERSION}`} />
      {SPOTEDIT2_JSONLD.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(j) }} />
      ))}
      <Navbar />
      <LaunchPrice />
      <div className="se2-root" dangerouslySetInnerHTML={{ __html: SPOTEDIT2_BODY }} />
      <div className="se2-foot">
        <section aria-label="About this page" className="se2-note" style={{ paddingTop: 0 }}>
          <p>
            Last updated <time dateTime={UPDATED}>{UPDATED_LABEL}</time>. Prices, sizes and limits above are the editor&rsquo;s live
            settings, the same ones that set the price you see before an edit. Full specifications are in the{" "}
            <Link href="/docs/image-edit" style={{ color: "inherit", textDecoration: "underline" }}>{SPOTEDIT2_NAME} docs</Link>. {SPOTEDIT2_NAME} replaced{" "}
            {SPOTEDIT1_NAME} here on December 16, 2026; every change since is on{" "}
            <Link href="/whats-new" style={{ color: "inherit", textDecoration: "underline" }}>What&rsquo;s new</Link>.
          </p>
          <p style={{ marginTop: 8 }}>
            More on SpotEdit: <Link href="/free-ai-hairstyle-changer" style={{ color: "inherit", textDecoration: "underline" }}>free hairstyle changer</Link>
            {" · "}
            <Link href="/free-ai-background-changer" style={{ color: "inherit", textDecoration: "underline" }}>free background changer</Link>
            {" · "}
            <Link href="/free-virtual-try-on" style={{ color: "inherit", textDecoration: "underline" }}>free virtual try-on</Link>
            {" · "}
            <Link href="/edit-one-part-of-a-photo" style={{ color: "inherit", textDecoration: "underline" }}>edit only one part of a photo</Link>
            {" · "}
            <Link href="/blog/change-text-in-photos-with-ai" style={{ color: "inherit", textDecoration: "underline" }}>change the text on a sign</Link>
            {" · "}
            <Link href="/blog/remove-objects-from-photos-with-ai" style={{ color: "inherit", textDecoration: "underline" }}>remove an object</Link>
            {" · "}
            <Link href="/blog/ai-retouching-vs-photoshop" style={{ color: "inherit", textDecoration: "underline" }}>pixel-exact retouching vs Photoshop</Link>
            {" · "}
            <Link href={SPOTEDIT1_PATH} style={{ color: "inherit", textDecoration: "underline" }}>{SPOTEDIT1_NAME} (lossless PNG)</Link>
          </p>
        </section>
        <Footer />
      </div>
      <SpotEdit2Boot version={SPOTEDIT2_ASSET_VERSION} />
    </>
  );
}
