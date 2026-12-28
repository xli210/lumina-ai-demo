import type { Metadata } from "next";

import { Navbar } from "@/app/components/navbar";
import { Footer } from "@/app/components/footer";
import { ProductHistory } from "@/app/components/product-history";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import {
  FACESWAP_PRO_BATCH_MAX,
  FACESWAP_PRO_BATCH_URL,
  FACESWAP_PRO_CREDITS_PER_FACE as PRICE,
  FACESWAP_PRO_LATEST_NAME,
  FACESWAP_PRO_LAUNCH_DATE,
  FACESWAP_PRO_MAX_REFS,
  FACESWAP_PRO_MAX_PEOPLE,
  FACESWAP_PRO_MAX_RESULTS,
  FACESWAP_PRO_MAX_SIDE,
  FACESWAP_PRO_MAX_UPLOAD_MB,
  FACESWAP_PRO_PATH,
  FACESWAP_PRO_TOOL_URL,
} from "@/lib/faceswap-pro";
import { AtAGlance } from "@/app/components/at-a-glance";
import { FaceSwapProBoot } from "./boot";
import { FACESWAP_PRO_ASSETS } from "./assets";

/**
 * /faceswap-pro: the introduction of Nano FaceSwap Pro 1.0. The tool itself is public/faceswap-pro/index.html, Batch is batch.html.
 *
 * The markup is here, the look in public/faceswap-pro/landing.css (built from the tool's own styles by
 * scripts/build-faceswap-pro.mjs, everything under .fsp so it cannot touch the site's navbar and footer), and the moving parts
 * (dividers, the click-a-face photos, the magnifier, the example wall) in demo.js and intro.js there. Every picture is a saved
 * result of the model, one run each, without retouching. English only for now.
 */

const FREE = Math.floor(SIGNUP_GRANT_CREDITS / PRICE);
// Last real change to the facts on this page; keep equal to the JSON-LD dateModified below.
const UPDATED = "2026-12-27";
const URL = `https://nanopocket.ai${FACESWAP_PRO_PATH}`;
const TITLE = "FaceSwap Pro 1.0: AI Face Swap That Keeps Your Photo";
const DESCRIPTION = `Put a new face in the same photo: hair, pose, light and whatever is in front of the face stay. One person or a whole group, from 1 to 4 photos of the new face. ${FREE} free face swaps when you sign up.`;
const OG = { url: "https://nanopocket.ai/faceswap-pro/og.jpg", width: 1200, height: 630, alt: `${FACESWAP_PRO_LATEST_NAME}: same photo, new face` };

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["AI face swap", "photo face swap", "face swap online", "group photo face swap", "multiple face swap", "realistic face swap", "face swap side view", "batch face swap", "FaceSwap Pro"],
  alternates: { canonical: FACESWAP_PRO_PATH, languages: { en: URL, "x-default": URL } },
  openGraph: { type: "website", url: URL, siteName: "NanoPocket", title: TITLE, description: DESCRIPTION, images: [OG] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG.url] },
};

const FAQ: { q: string; a: string; link?: { href: string; text: string } }[] = [
  { q: "How long does it take?", a: "Usually 10 to 15 seconds for each face in each result, once your photo is uploaded and your turn comes. The first swap after a quiet spell can take about a minute longer, while the model starts." },
  { q: "What does it cost?", a: `${PRICE} credits for each face in each result. Two faces with two results are ${PRICE * 4} credits. You pay nothing for a face that could not be swapped. New accounts get ${SIGNUP_GRANT_CREDITS} free credits, enough for ${FREE} face swaps.` },
  { q: "Can I change several people in one photo?", a: "Yes. Give each person their own new face and swap them all in one go. Anyone you leave out stays as they are." },
  // The next two came from /realistic-face-swap (2026-12-23, now a 308 to this page).
  { q: "Why do most photo face swaps look pasted on?", a: "Four things give a swap away: an edge along the hairline or the jaw, because the new face was cut out and laid on top; a hand, a cup or a strand of hair that got painted over; a face lit by a different light from the rest of the photo; and a face that drifts from the person, because one flat selfie leaves the model to guess the side of the nose and the line of the forehead. FaceSwap Pro draws the new face into the photo instead: the hair and the skin around it stay the photo\u2019s own, what was in front stays in front, and the new face takes the light of your photo, from hard studio light to coloured neon." },
  { q: "Can I use several photos of the face?", a: `Yes, up to ${FACESWAP_PRO_MAX_REFS} photos of the same person, with no training step. Photos from the front, half turned and from the side help most when the face in your photo is turned. In our test of four scenes, a face recognition model found the 4-photo results closer to the person in three of the four.` },
  { q: "How is it different from FaceStudio?", a: "FaceStudio is our earlier face swap. FaceSwap Pro is a new model: it takes up to 4 photos of the new face, keeps things that are in front of the face, and handles close-ups without a visible edge. FaceStudio is still there, with one free face swap a day.", link: { href: "/face-swap", text: "Open FaceStudio" } },
  { q: "Is this a desktop app?", a: "No. FaceSwap Pro runs online, in your browser, with nothing to install. Our desktop apps, Nano FaceStudio Pro and Nano FaceSwap, are separate products with other models.", link: { href: "/download", text: "See the desktop apps" } },
  { q: "Is there a watermark?", a: "Free results carry a light NanoPocket.ai watermark. Once you have bought credits, every new result comes without it." },
  { q: "Can I do many photos at once?", a: `Yes, with Batch: one new face into up to ${FACESWAP_PRO_BATCH_MAX} photos. It is open to accounts that have bought credits.`, link: { href: FACESWAP_PRO_BATCH_URL, text: "Open Batch" } },
  { q: "Does the new person\u2019s hair come along?", a: "No, the hair in your photo stays. To change the hair too, use HeadSwap Pro.", link: { href: "/headswap-pro", text: "See HeadSwap Pro" } },
  { q: "What happens to my photos?", a: "They are used to make your swap and stay in your account\u2019s My images for a day, then they are deleted from there. The privacy policy has the details.", link: { href: "/privacy", text: "Privacy policy" } },
  { q: "Whose photos may I use?", a: "Your own, or photos of adults who have agreed to it. You are responsible for how you use the result." },
];

const JSONLD = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: FACESWAP_PRO_LATEST_NAME,
    url: URL,
    description: DESCRIPTION,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (web browser)",
    datePublished: FACESWAP_PRO_LAUNCH_DATE,
    dateModified: UPDATED,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: `${FREE} free face swaps on sign-up, then ${PRICE} credits for each face in each result` },
    featureList: [
      `Keeps the photo's own size, up to ${FACESWAP_PRO_MAX_SIDE} px on the long side`,
      `Up to ${FACESWAP_PRO_MAX_PEOPLE} people in one photo`,
      "Swaps one face or every face in a photo, each with its own new person",
      "1 to 4 photos of the new face",
      `Up to ${FACESWAP_PRO_MAX_RESULTS} results to choose from`,
      `Batch: one new face into up to ${FACESWAP_PRO_BATCH_MAX} photos`,
    ],
    publisher: { "@type": "Organization", name: "NanoPocket", url: "https://nanopocket.ai" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
];

export default function FaceSwapProPage() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" />
      <link rel="stylesheet" href={`/faceswap-pro/landing.css?v=${FACESWAP_PRO_ASSETS}`} />
      {JSONLD.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      <Navbar />
      <main className="fsp intro" id="fsp">
        <header className="hero" id="top">
          <div className="hero-text">
            <h1>FaceSwap{" "}<br />Pro <span>1.0</span></h1>
            <p className="hero-line">Same photo. New face.</p>
            <p>Swap one person or everyone in the picture. The hair, the pose and the light stay as you shot them, and so does whatever is in front of the face.</p>
            <div className="hero-go"><a className="solid big" href={FACESWAP_PRO_TOOL_URL}>Swap a face</a><a className="link" href="#close">See it next to FaceStudio</a></div>
            <p className="hero-price">{PRICE} credits for each face. {FREE} free face swaps when you sign up. A face that cannot be swapped costs nothing.</p>
          </div>
          <div className="hero-pic"><div className="five-pic" id="five"><img src="/faceswap-pro/media/five_in.webp" alt="Five women standing close together" width={1300} height={1200} /></div>
            <div className="five-row"><ul id="fiveWho" aria-label="Who gets which new face"></ul><button className="link" id="fivePlay" type="button">Pause</button></div></div>
        </header>

        <nav className="jump" aria-label="On this page"><a href="#photos">Up to 4 photos of the new face</a><a href="#front">Things in front</a><a href="#group">Group photos</a><a href="#angles">Side views</a><a href="#close">Close-ups</a></nav>

        <section className="part" id="photos">
          <div className="part-text"><h2>One photo is enough. Four know them better.</h2><p>Add up to 4 photos of the same person: from the front, half turned, from the side. The model then uses their real nose and forehead line, where one photo leaves it to guess.</p>
            <div className="seg two" id="kSeg" role="group" aria-label="Photos of the new face"><button type="button">Original</button><button type="button">1 photo</button><button type="button">4 photos</button></div>
            <div className="k-refs" id="kRefs"></div>
            <p className="note">Same scene and settings, one run each. We ran four scenes four times with 1 photo and with 4. A face recognition model found the 4-photo results closer to the person in three of the four scenes.</p></div>
          <div className="part-pic"><div className="stack" id="kPic" style={{ aspectRatio: "1300/1222" }}></div></div>
        </section>

        <section className="wide" id="front">
          <div className="sec-head"><h2>What was in front stays in front</h2><p>Leaves, fingers, a camera strap, loose hair: the new face goes behind them.</p></div>
          <div className="tri" data-tri="front"></div>
          <div className="front-row" id="frontRow"></div>
        </section>

        <section className="wide" id="group">
          <div className="sec-head"><h2>Everyone in the picture, in one go</h2><p>Give each person their own new face. Click a face to try it. Anyone you leave out stays as they are.</p></div>
          <div className="live-pic" id="livePic"><img src="/faceswap-pro/media/beige4_in.webp" alt="Four people in beige clothes" width={1600} height={1067} loading="lazy" /><div id="hot"></div></div>
          <div className="live-cap"><p id="liveNote"></p><button className="ghost" id="liveAll" type="button">Swap all three</button></div>
          <div className="strip" id="strip" role="group" aria-label="Choose a photo to try"></div>
        </section>

        <section className="wide" id="angles">
          <div className="sec-head"><h2>Turned away, and still them</h2><p>From the front to a full profile. For side views, add a side photo of the new face and make 2 or more results.</p></div>
          <div className="front-row" id="angleRow"></div>
        </section>

        <section className="wide" id="close">
          <div className="sec-head"><h2>Big faces, no seams</h2><p>When a face fills the photo, every edge shows. This is where FaceSwap Pro moves furthest from FaceStudio, our earlier face swap.</p></div>
          <div className="tri" data-tri="close"></div>
          <p className="note tri-note">Same photo, same single photo of the new face, one run each with default settings, no retouching.</p>
        </section>

        <section className="wall" id="examples">
          <div className="sec-head"><h2>More swaps</h2><p>No retouching. Click a picture to compare it with the original.</p></div>
          <div className="chips" id="chips"></div>
          <div className="grid" id="grid"></div>
        </section>

        <section className="wide more" id="tool">
          <div className="sec-head"><h2>What else the tool does</h2></div>
          <dl><div><dt>Keeps your photo&rsquo;s size</dt><dd>Your photo comes back at its own size, up to 4096 px on the long side. Only the area around the face is worked on.</dd></div>
            <div><dt>Up to 4 results to choose from</dt><dd>Each one is a fresh take. Keep the one you like.</dd></div>
            <div><dt>Refine face edges</dt><dd>Brush the original back in softly, for example a strand of hair or an earring.</dd></div>
            <div><dt>One face into {FACESWAP_PRO_BATCH_MAX} photos</dt><dd><a href={FACESWAP_PRO_BATCH_URL}>Batch</a> puts the same new face into a whole set. It opens once you have bought credits.</dd></div></dl>
        </section>

        <section className="wide steps" id="how">
          <div className="sec-head"><h2>Three steps</h2></div>
          <ol><li><b>Add your photo</b><span>A portrait or a group photo. Every face is found for you.</span></li><li><b>Add the new face</b><span>One clear photo, or up to 4 of the same person. In a group, one person after the other.</span></li><li><b>Swap and compare</b><span>Drag the divider, zoom in, and download the result you like.</span></li></ol>
        </section>

        <section className="compare" id="compare">
          <div className="sec-head"><h2>Face swap or head swap?</h2><p>The same photo and the same new person, made with each tool.</p></div>
          <div className="vs">
            <figure className="vs-src"><img src="/faceswap-pro/media/vs_in.webp" alt="Original photo: a woman at a mirror" loading="lazy" /><figcaption><b>Your photo</b><span className="vs-ref"><img src="/faceswap-pro/media/ref_b.webp" alt="" loading="lazy" />The new person for both</span></figcaption></figure>
            <figure className="vs-face"><img src="/faceswap-pro/media/vs_face.webp" alt="Face swap result: new face, same curly hair" loading="lazy" /><figcaption><b>FaceSwap Pro</b><span>New face, same hair. Choose it to keep the style of the photo.</span><a href={FACESWAP_PRO_TOOL_URL}>Swap a face</a></figcaption></figure>
            <figure><img src="/faceswap-pro/media/vs_head.webp" alt="Head swap result: new face and long straight hair" loading="lazy" /><figcaption><b>HeadSwap Pro</b><span>New face and new hair, together. Choose it when the whole look should be that person.</span><a href="/headswap-pro/index.html?model=v2">Swap a head</a></figcaption></figure>
          </div>
        </section>

        <section className="tips" id="tips">
          <div className="sec-head"><h2>Get a better result</h2><p>What we saw in our own tests, so you can pick the right photo.</p></div>
          <div className="tips-cols">
            <div><h3 className="yes">Works well</h3><ul><li><b>Front and three-quarter views</b><span>Portraits, selfies, studio shots.</span></li><li><b>Things in front of the face</b><span>Hands, cups, microphones and loose hair stay in place.</span></li><li><b>Small faces in a group</b><span>Everyone you did not choose stays untouched.</span></li><li><b>Coloured or low light</b><span>The new face takes the light of your photo.</span></li></ul></div>
            <div><h3 className="care">Take more care</h3><ul><li><b>Full side views</b><span>Add side photos of the new face and make 2 or more results.</span></li><li><b>Glasses, masks, piercings, make-up</b><span>They can change or disappear. Check the result before you use it.</span></li><li><b>Big laughs</b><span>A wide open mouth may come back calmer.</span></li><li><b>Mostly hidden faces</b><span>If less than half is visible, the face may not be found.</span></li></ul></div>
          </div>
        </section>

        <section className="faq" id="faq">
          <div className="sec-head"><h2>Questions</h2></div>
          <div className="faq-list">
                      {FAQ.map((f, i) => (
                        <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}{f.link && <> <a href={f.link.href}>{f.link.text}</a></>}</p></details>
                      ))}
                    </div>
        </section>

        <section className="end"><h2>Same photo. New face.</h2><a className="solid big" href={FACESWAP_PRO_TOOL_URL}>Swap a face</a><p className="note end-note">Only use photos of people who have agreed to it. Follow the law and respect the rights of others.</p></section>
        <div className="modal" id="modal" hidden><div className="dialog" role="dialog" aria-modal="true" aria-labelledby="mTitle"><button className="x" id="mClose" type="button" aria-label="Close">×</button><div id="mPic"></div><div className="m-info"><h3 id="mTitle"></h3><p id="mText"></p><div className="m-ref"><img id="mRef" alt="" /><span id="mRefs"></span></div><a className="solid" href={FACESWAP_PRO_TOOL_URL} id="mGo">Swap a face</a></div></div></div>
      </main>
      {/* Outside .fsp on purpose: the landing styles there would restyle the table. */}
      <div className="bg-black text-white">
      <AtAGlance
        tone="dark"
        heading="FaceSwap Pro 1.0 at a glance"
        lead={`Nano FaceSwap Pro 1.0 is an online face swap for photos. It replaces the face of one person, or of up to ${FACESWAP_PRO_MAX_PEOPLE} people in a group photo, and keeps the hair, the pose, the light and anything in front of the face from your photo. You can give it 1 to ${FACESWAP_PRO_MAX_REFS} photos of the new face; each face costs ${PRICE} credits per result, and the ${SIGNUP_GRANT_CREDITS} free credits of a new account cover ${FREE} swaps.`}
        rows={[
          { label: "What changes", value: "Only the face of each person you pick. Hair, pose, light, background and everyone you leave out stay as they were." },
          { label: "Photos of the new face", value: `1 to ${FACESWAP_PRO_MAX_REFS} photos of the same person, with no training step. Front, half-turned and side photos help most when the face in your photo is turned.` },
          { label: "People in one photo", value: `Up to ${FACESWAP_PRO_MAX_PEOPLE}, each with their own new face, in one go.` },
          { label: "Output size", value: `Your photo's own size, up to ${FACESWAP_PRO_MAX_SIDE} px on the long side. Uploads up to ${FACESWAP_PRO_MAX_UPLOAD_MB} MB.` },
          { label: "Results per run", value: `Up to ${FACESWAP_PRO_MAX_RESULTS}, each a fresh take.` },
          { label: "Price", value: `${PRICE} credits for each face in each result. A face that could not be swapped costs nothing. Pay per use: no subscription, and credits do not expire.` },
          { label: "Time", value: "Usually 10 to 15 seconds for each face in each result, once your turn comes." },
          { label: "Many photos", value: `Batch puts one new face into up to ${FACESWAP_PRO_BATCH_MAX} photos, for accounts that have bought credits.` },
          { label: "Watermark", value: "Free results carry a light NanoPocket.ai mark; results made after buying credits have none." },
          { label: "Known limits", value: "Full side views need a side photo of the new face. Glasses, masks and piercings can change. A wide-open mouth may come back calmer. A face less than half visible may not be found." },
        ]}
        sources={`Limits and prices are the tool's own. Likeness: four scenes, each run four times with 1 photo and with ${FACESWAP_PRO_MAX_REFS}, scored by a face recognition model, which found the ${FACESWAP_PRO_MAX_REFS}-photo results closer to the person in three of the four. Photos are deleted from My images after a day.`}
        updated={UPDATED}
        links={[
          { href: "/group-face-swap", text: "Face swap in a group photo" },
          { href: "/batch-face-swap", text: "Batch face swap" },
          { href: "/data/face-swap-skin-test", text: "Face swap skin test" },
          { href: "/head-swap", text: "Head swap (face and hair)" },
          { href: "/pricing", text: "Pricing" },
        ]}
      />
      </div>
      <div className="bg-black py-20">
        <ProductHistory product="photo-face" name="FaceSwap Pro and photo face swap" dark />
      </div>
      <Footer />
      <FaceSwapProBoot />
    </>
  );
}
