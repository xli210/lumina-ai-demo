import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { RivalTable, type RivalRow } from "../components/rival-table";
import { SpotEditVideo } from "../components/spotedit-video";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SPOTEDIT2_LAUNCH_ENDS_LABEL, spotedit2LaunchCredits, spotedit2LaunchOn } from "@/lib/spotedit2";

/**
 * /free-ai-hairstyle-changer: the first page of the "free page per feature" series (owner 12/16: a free page for each
 * product or new feature that has none, only new pages, nothing that reads as spam). This one is SpotEdit 2.0's Face editor,
 * Hair colour and Hairstyle. One page per real feature, each with its own unretouched results from public/spotedit2/media
 * (the prompts are the ones in public/spotedit2/data.js), its own steps and limits; no copied blocks from other free pages.
 *
 * Figures are the ones /image-edit and /free-virtual-try-on already publish: ~9 s per edit on our GPUs, original size up
 * to 60 MP / 40 MB, 10 credits up to 4 MP (15/20/25 for 12/24/60 MP), failed edits free, watermark until the first purchase,
 * files kept at most 30 minutes, never used for training. Never name the models.
 */

const URL_ = "https://nanopocket.ai/free-ai-hairstyle-changer";
const MODIFIED = "2026-12-16";
const DATE_LABEL = "December 16, 2026";
const M = "/spotedit2/media";
const HAIRSTYLE = "/image-edit#edit-face/hairstyle";
const HAIRCOLOR = "/image-edit#edit-face/haircolor";

const EDIT_CREDITS_4MP = 10;
const FREE_EDITS = Math.floor(SIGNUP_GRANT_CREDITS / EDIT_CREDITS_4MP);
const KEEP = "Keep her face, pose and everything else exactly as it is.";

const TITLE = "Free AI Hairstyle Changer: Try a Haircut or Hair Colour on Your Photo";
const H1 = "Free AI hairstyle changer: see a new haircut or hair colour on your own photo";
const DESCRIPTION = `Try hairstyles and hair colours on your own photo free: ${SIGNUP_GRANT_CREDITS} free credits at sign-up, no card, about ${FREE_EDITS} free edits. Curls, a bob, braids, a pixie cut or pastel pink in about 10 seconds, with your face and background kept from the original.`;
const ANSWER = `Yes. Upload a photo of yourself to the Face editor of NanoPocket SpotEdit 2.0, pick Hairstyle or Hair colour, and say what you want, for example “a sleek chin-length bob” or “pastel pink”. About 10 seconds later you see it on your own photo, at its original size (up to 60 megapixels), and only the hair is redrawn: your face, your expression, your clothes and the background come from the photo you uploaded. A new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, enough for about ${FREE_EDITS} hair edits on photos up to 4 MP, and an edit that fails costs nothing. Each result is a new version, so you can try a cut, then a colour on top of it, and go back to any earlier one. Results carry a NanoPocket watermark until your first credit purchase.`;

/** Re-rendered every 10 minutes, so the launch price line goes when the offer ends (lib/spotedit2.ts). */
export const revalidate = 600;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["free AI hairstyle changer", "try hairstyles on my photo", "hair colour changer", "virtual haircut", "AI hair color changer free"],
  alternates: { canonical: "/free-ai-hairstyle-changer" },
  openGraph: {
    images: [{ url: `${M}/lead_hs_bob.webp`, alt: "The same woman with a sleek chin-length bob, face and background unchanged" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const STYLES: ReadonlyArray<{ name: string; title: string; prompt: string }> = [
  { name: "lead_hs_bob", title: "Sleek bob", prompt: `Give her a sleek chin-length black bob haircut with straight bangs. ${KEEP}` },
  { name: "lead_hs_curls", title: "Big curls", prompt: `Give her big voluminous natural curly hair. ${KEEP}` },
  { name: "lead_hs_braids", title: "Box braids", prompt: `Give her long box braids. ${KEEP}` },
  { name: "lead_hs_pixie", title: "Pixie cut", prompt: `Give her a short platinum pixie cut. ${KEEP}` },
];

const COLOURS: ReadonlyArray<{ name: string; title: string; prompt: string }> = [
  { name: "lead_h_pink", title: "Pastel pink", prompt: `Change her hair color to pastel pink. ${KEEP}` },
  { name: "lead_h_blue", title: "Electric blue", prompt: `Change her hair color to electric blue. ${KEEP}` },
  { name: "lead_h_platinum", title: "Platinum blonde", prompt: `Change her hair color to platinum blonde. ${KEEP}` },
];

const RIVALS = [
  { name: "Adobe Firefly", url: "https://www.adobe.com/products/firefly/features/ai-art-generator/free-hairstyle-app.html" },
  { name: "CapCut", url: "https://www.capcut.com/tools/ai-hairstyle-changer" },
  { name: "Dreamina", url: "https://dreamina.capcut.com/create/ai-hairstyle-online-free" },
  { name: "Fotor", url: "https://www.fotor.com/features/hairstyle-changer/" },
];

const NS = "Not stated on its page";
const RIVAL_ROWS: RivalRow[] = [
  {
    label: "Everything except the hair",
    ours: "Kept pixel for pixel from your photo; Show what changed marks the redrawn area",
    rivals: [NS, "“Blends seamlessly”; not stated", "“Keeping your unique features intact”; the rest not stated", "“Woven into your photo”; not stated"],
  },
  {
    label: "Result size",
    ours: "Your photo's own size, up to 60 MP, never scaled down",
    rivals: ["Upload up to 100 MB; result size not stated", "“High resolution”, no figure", "“Pick your preferred resolution”, no figure", "“HD resolution”, no figure"],
  },
  {
    label: "Show a haircut in a photo",
    ours: "Yes: add a photo of the cut you like as image 2",
    rivals: ["Described in words", "Described in words", "Described in words", "Templates or words"],
  },
  {
    label: "One person in a group photo",
    ours: "Yes: say who, the others stay as they are",
    rivals: [NS, NS, NS, NS],
  },
  {
    label: "Same photo, more edits",
    ours: "Colour, glasses, hats, makeup, 14 live expression sliders, clothes and background on the same photo",
    rivals: [NS, NS, NS, NS],
  },
  {
    label: "Paying after the free part",
    ours: "Credits from a one-time pack, never expire, no subscription; failed edits are free",
    rivals: ["Subscription for more", NS, "Unlimited plan offered", NS],
  },
];

const FREE_ITEMS: ReadonlyArray<{ big: string; small: string }> = [
  { big: `${SIGNUP_GRANT_CREDITS} free credits`, small: "At sign-up, no card needed" },
  { big: `About ${FREE_EDITS} free hair edits`, small: "On photos up to 4 MP" },
  { big: "Failed edits are free", small: "Only a finished result is charged" },
  { big: "Your photo's own size", small: "Up to 60 MP, never scaled down" },
];

const STEPS = [
  `Open the Face editor and choose Hairstyle (or Hair colour). Sign in with Google or email; the ${SIGNUP_GRANT_CREDITS} free credits are added once.`,
  "Add a photo where your hair and face are clearly visible, ideally facing the camera in even light. Up to 60 MP and 40 MB.",
  "Pick a style from the list or write your own: the cut, the length, the texture and the colour together, for example “a sleek chin-length black bob with straight bangs”. For Hairstyle you can also add a photo of a haircut you like as image 2.",
  "About 10 seconds later, drag the before and after slider and zoom in. Try another style on the same photo, or put a colour on top of the new cut; every version stays in the list.",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is the hairstyle changer really free?",
    a: `To start, yes. Every new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, and a hair edit on a photo up to 4 MP costs ${EDIT_CREDITS_4MP}, so about ${FREE_EDITS} edits. An edit that fails is not charged. Until you buy credits once, results carry a NanoPocket.ai watermark. After that, credits never expire and there is no subscription.`,
  },
  {
    q: "Will it change my face?",
    a: "It should not. SpotEdit redraws the area the new hair needs and keeps everything outside it from your original photo, so your face, skin, expression and clothes stay. A much shorter cut has to show more of your neck, ears or background, and that part is drawn new. Show what changed marks the redrawn area on your own result.",
  },
  {
    q: "Can I try a haircut and a hair colour together?",
    a: "Yes. Either say both at once, for example “a short pixie cut in platinum blonde”, or do the cut first and then a colour on the new version. Doing them one at a time gives you more control.",
  },
  {
    q: "Does it work for men, or for one person in a group photo?",
    a: "Yes. Describe the person and the hair you want, for example “the man on the left, a short buzz cut”. In a group photo, say who it is by where they stand and what they wear; the other people stay as they are. Our example below changes only the woman in the middle of a group of three.",
  },
  {
    q: "How close is it to a real haircut?",
    a: "It is a picture of how the style could look on you, not a promise of what your hair can do. Texture, thickness and how a colour takes on your hair in real life can differ. Use it to choose and to show your hairdresser; if the first result is not right, Generate again gives another version.",
  },
  {
    q: "Can I show a photo of the haircut I want?",
    a: "Yes, in Hairstyle. Add a photo of the cut as image 2, from a salon page, a magazine or a friend, and say “give her the haircut from image 2”. If the first result is not close enough, Generate again gives another version. Use pictures you have the right to use.",
  },
  {
    q: "Is my selfie stored anywhere?",
    a: "Only briefly. The GPU that makes the edit keeps the file for at most 30 minutes, nothing is used to train models, and your versions stay in your own browser for a day so you can go back to them.",
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";

function Card({ name, title, prompt }: { name: string; title: string; prompt: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${M}/${name}.webp`} alt={`${title}: the same photo with only the hair changed`} loading="lazy" className="block h-auto w-full" />
      <figcaption className="px-3 py-2">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">&ldquo;{prompt}&rdquo;</span>
      </figcaption>
    </figure>
  );
}

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: H1,
      description: DESCRIPTION,
      url: URL_,
      inLanguage: "en",
      datePublished: MODIFIED,
      dateModified: MODIFIED,
      image: `https://nanopocket.ai${M}/lead_hs_bob.webp`,
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: {
        "@type": "SoftwareApplication",
        name: "NanoPocket SpotEdit 2.0",
        url: "https://nanopocket.ai/image-edit",
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any modern web browser",
      },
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
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl">{H1}</h1>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <p className="mb-5 mt-3 text-xs text-muted-foreground">
            By NanoPocket, the maker of SpotEdit · every picture below is an unretouched result from one stock photo · speeds measured on our GPUs, December 2026 ·{" "}
            <time dateTime={MODIFIED}>{DATE_LABEL}</time>
          </p>
          <ul className="mb-6 flex flex-wrap gap-3" aria-label="What is free">
            {FREE_ITEMS.map((f) => (
              <li key={f.big} className="rounded-xl border px-4 py-2.5" style={{ background: "hsl(var(--primary) / 0.16)", borderColor: "hsl(var(--primary) / 0.6)" }}>
                <span className="block text-sm font-semibold text-foreground">{f.big}</span>
                <span className="block text-xs text-muted-foreground">{f.small}</span>
              </li>
            ))}
          </ul>
          {spotedit2LaunchOn() && (
            <p className="mb-6 text-sm font-medium text-foreground">
              Launch price until {SPOTEDIT2_LAUNCH_ENDS_LABEL}: a hair edit on a photo up to 4 MP costs {spotedit2LaunchCredits(EDIT_CREDITS_4MP)} credits instead of{" "}
              {EDIT_CREDITS_4MP}, so the {SIGNUP_GRANT_CREDITS} free credits cover about {Math.floor(SIGNUP_GRANT_CREDITS / spotedit2LaunchCredits(EDIT_CREDITS_4MP))} edits.
            </p>
          )}
          <div className="mb-6 flex flex-wrap gap-3">
            <a href={HAIRSTYLE} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try a hairstyle free
            </a>
            <a href={HAIRCOLOR} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Try a hair colour
            </a>
          </div>

          <h2 className={h2}>Four haircuts, one photo</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <figure className="overflow-hidden rounded-xl border border-primary/50 bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${M}/lead.webp`} alt="The original photo: a woman with long dark hair on a city street" loading="lazy" className="block h-auto w-full" />
              <figcaption className="px-3 py-2 text-sm font-semibold text-foreground">The original</figcaption>
            </figure>
            {STYLES.map((s) => (
              <Card key={s.name} {...s} />
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Each result took about 10 seconds. Her face, her smile, the t-shirt and the street are the original pixels; only the hair, and the bits of neck and background a shorter cut shows, are new.
          </p>

          <p className="mt-4">
            <a href={HAIRSTYLE} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try a cut on your own photo
            </a>
          </p>

          <h2 className={h2}>Can I change only the hair colour?</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {COLOURS.map((c) => (
              <Card key={c.name} {...c} />
            ))}
          </div>

          <h2 className={h2}>Can I change one person&rsquo;s hair in a group photo?</h2>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${M}/group.webp`} alt="A group of three friends, before" loading="lazy" className="block h-auto w-full" />
              <figcaption className="px-3 py-2 text-xs text-muted-foreground">Before</figcaption>
            </figure>
            <figure className="overflow-hidden rounded-xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${M}/group_hair.webp`} alt="The woman in the middle now has copper red hair; the two men are unchanged" loading="lazy" className="block h-auto w-full" />
              <figcaption className="px-3 py-2 text-xs text-muted-foreground">
                &ldquo;Change only the hair colour of the woman in the middle, the one in the cream sweater and long black coat, to copper red. Keep the two men, her face and everything else exactly as it is.&rdquo;
              </figcaption>
            </figure>
          </div>

          <h2 className={h2}>How does it compare with other free hairstyle changers?</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            The difference that matters for a haircut preview: everything that is not hair stays your real photo, at its full size, so what you show your hairdresser is your own face, not a redrawn one.
          </p>
          <RivalTable
            rivals={RIVALS}
            rows={RIVAL_ROWS}
            readOn={DATE_LABEL}
            note="Some of these tools also give a few free tries a day."
          />

          <h2 className={h2}>How do I try a hairstyle on my photo?</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className="ml-5 list-decimal text-sm leading-relaxed text-muted-foreground">
                {s}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            What works best in our own tries: a photo with the whole head in view, one change per edit, the length and the colour named plainly, and a second version when the first is not quite it.
          </p>
        </div>
      </article>

      <SpotEditVideo toolHref={HAIRSTYLE} />

      <section className="px-6 pb-20">
        <div className="mx-auto max-w-6xl">
          <h2 className={h2}>Questions</h2>
          <div className="space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-base font-semibold text-foreground">{f.q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border p-6 text-center" style={{ background: "hsl(var(--primary) / 0.1)", borderColor: "hsl(var(--primary) / 0.5)" }}>
            <p className="text-xl font-bold text-foreground">Try a new haircut on your own photo</p>
            <p className="mt-2 text-sm text-muted-foreground">Sign in with Google or email and the {SIGNUP_GRANT_CREDITS} free credits are added once; no card needed.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <a href={HAIRSTYLE} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Try a hairstyle free
              </a>
              <a href={HAIRCOLOR} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
                Try a hair colour
              </a>
            </div>
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/image-edit" className="font-medium text-primary hover:underline">SpotEdit 2.0 AI photo editor</Link>
              {" · "}
              <Link href="/free-virtual-try-on" className="font-medium text-primary hover:underline">Free virtual try-on</Link>
              {" · "}
              <Link href="/head-swap" className="font-medium text-primary hover:underline">Head swap (a whole new head)</Link>
              {" · "}
              <Link href="/free-ai-background-changer" className="font-medium text-primary hover:underline">Free background changer</Link>
              {" · "}
              <Link href="/pricing" className="font-medium text-primary hover:underline">Prices</Link>
              {" · "}
              <Link href="/credits" className="font-medium text-primary hover:underline">Credits</Link>
            </p>
            <p className="mt-3">The sample photos are stock photos. Edit only photos you have the right to use, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
