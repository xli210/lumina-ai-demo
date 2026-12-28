import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { RivalTable, type RivalRow } from "../components/rival-table";
import { SpotEditVideo } from "../components/spotedit-video";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SPOTEDIT2_LAUNCH_ENDS_LABEL, spotedit2LaunchCredits, spotedit2LaunchOn } from "@/lib/spotedit2";

/**
 * /free-ai-background-changer: second page of the "free page per feature" series (owner 12/16). SpotEdit 2.0's Photo editor,
 * Background (a place described in words or shown in a photo) and Relight (light, season, sky). Its own examples from
 * public/spotedit2/media with the prompts in public/spotedit2/data.js; no blocks copied from the other free pages.
 * Figures as published on /image-edit: ~9 s per edit, original size up to 60 MP / 40 MB, 10 credits up to 4 MP
 * (15/20/25 for 12/24/60 MP), failed edits free, watermark until the first purchase. Never name the models.
 */

const URL_ = "https://nanopocket.ai/free-ai-background-changer";
const MODIFIED = "2026-12-16";
const DATE_LABEL = "December 16, 2026";
const M = "/spotedit2/media";
const BACKGROUND = "/image-edit#edit-photo/background";
const RELIGHT = "/image-edit#edit-photo/relight";

const EDIT_CREDITS_4MP = 10;
const FREE_EDITS = Math.floor(SIGNUP_GRANT_CREDITS / EDIT_CREDITS_4MP);
const PLACE_PROMPT = "Replace the background with the place from image 2. Keep her exactly as she is: same pose, same size, same place in the picture.";

const TITLE = "Free AI Background Changer: Put Yourself Anywhere, From a Photo or Words";
const H1 = "Free AI background changer: put yourself in any place, shown in a photo or described in words";
const DESCRIPTION = `Change the background of a photo free: ${SIGNUP_GRANT_CREDITS} free credits at sign-up, no card, about ${FREE_EDITS} free edits. Show the new place in a second photo or describe it; you stay exactly as you are, at your photo's full size, in about 10 seconds.`;
const ANSWER = `Yes. Upload your photo to the Photo editor of NanoPocket SpotEdit 2.0, choose Background, and either add a photo of the place you want as image 2 or describe it, for example “a dark brick wall with a pink neon sign”. About 10 seconds later you are standing there, in the same pose, at the same size and in the same spot of the picture, at your photo's original size (up to 60 megapixels). The new place is drawn around you rather than pasted behind a cut-out of you. Relight changes the time of day, the season or a grey sky instead, without moving you anywhere. A new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, about ${FREE_EDITS} edits on photos up to 4 MP, and an edit that fails costs nothing. Results carry a NanoPocket watermark until your first credit purchase.`;

/** Re-rendered every 10 minutes, so the launch price line goes when the offer ends (lib/spotedit2.ts). */
export const revalidate = 600;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["free AI background changer", "change photo background", "put myself in a different place", "AI background replace", "change sky in photo"],
  alternates: { canonical: "/free-ai-background-changer" },
  openGraph: {
    images: [{ url: `${M}/lead_b_paris.webp`, alt: "The same woman, same pose, now in Paris from a reference photo" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const PLACES: ReadonlyArray<{ ref: string; after: string; title: string }> = [
  { ref: "ref_paris", after: "lead_b_paris", title: "Paris, from a photo" },
  { ref: "ref_kyoto", after: "lead_b_kyoto", title: "Kyoto, from a photo" },
];

const LIGHT: ReadonlyArray<{ before: string; after: string; title: string; prompt: string }> = [
  { before: "man", after: "man_gold", title: "Golden hour", prompt: "Relight the scene with warm golden sunset light coming from the left." },
  { before: "woman", after: "woman_snow", title: "Make it winter", prompt: "Change the season to winter with snow on the ground and buildings." },
  { before: "paris", after: "paris_blue", title: "Fix a grey sky", prompt: "Replace the gray sky with a clear blue sky." },
];

const RIVALS = [
  { name: "Adobe Express", url: "https://www.adobe.com/express/feature/ai/image/change-background" },
  { name: "Magic Hour", url: "https://magichour.ai/products/ai-background-changer" },
  { name: "Dreamina", url: "https://dreamina.capcut.com/tools/ai-background-changer" },
  { name: "Fotor", url: "https://www.fotor.com/images/red-background/" },
  { name: "Picsart", url: "https://picsart.com/background-changer/" },
];

const NS = "Not stated on its page";
const RIVAL_ROWS: RivalRow[] = [
  {
    label: "You in the new place",
    ours: "Same pose, same size, same spot in the picture, kept from your photo",
    rivals: [NS, "“Preserving the foreground subject”", NS, "Subject detected and cut out", NS],
  },
  {
    label: "Result size and shape",
    ours: "Your photo's own size and shape, up to 60 MP, never scaled down",
    rivals: ["Upload up to 40 MB; result size not stated", "Free results are square (1:1)", "“HD results”, no figure", "“HD results”, no figure", NS],
  },
  {
    label: "How you choose the place",
    ours: "Show it in your own photo or describe it in words",
    rivals: ["Templates or your own images", "Generated for you", "A reference picture", "Your own image", "Your image or a library"],
  },
  {
    label: "Light, season and sky",
    ours: "Relight in the same editor: golden hour, snow, rain, a clear sky",
    rivals: [NS, NS, NS, NS, NS],
  },
  {
    label: "Paying after the free part",
    ours: "Credits from a one-time pack, never expire, no subscription; failed edits are free",
    rivals: ["Paid plans", "Upgrade for more credits", "No subscription needed", "Pro plan", "Pro $10.50/mo or Ultra $60/mo, billed yearly"],
  },
];

const FREE_ITEMS: ReadonlyArray<{ big: string; small: string }> = [
  { big: `${SIGNUP_GRANT_CREDITS} free credits`, small: "At sign-up, no card needed" },
  { big: `About ${FREE_EDITS} free edits`, small: "On photos up to 4 MP" },
  { big: "Failed edits are free", small: "Only a finished result is charged" },
  { big: "Your photo's own size", small: "Up to 60 MP, never scaled down" },
];

const STEPS = [
  `Open the Photo editor and choose Background. Sign in with Google or email; the ${SIGNUP_GRANT_CREDITS} free credits are added once.`,
  "Add your photo. Up to 60 MP and 40 MB, never scaled down.",
  "Show the place as image 2 (a travel photo, a studio backdrop, your own shot) or describe it in words.",
  "Add “keep her exactly as she is: same pose, same size, same place in the picture”. About 10 seconds later, compare with the slider and zoom in on the edges of the hair.",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is the background changer really free?",
    a: `To start, yes. Every new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, and an edit on a photo up to 4 MP costs ${EDIT_CREDITS_4MP}, so about ${FREE_EDITS} edits. An edit that fails is not charged. Until you buy credits once, results carry a NanoPocket.ai watermark; after that, credits never expire and there is no subscription.`,
  },
  {
    q: "How is this different from removing the background?",
    a: "A background remover cuts you out and leaves you on a flat colour or pasted onto a picture, so the edges and the light often give it away. Here the new place is drawn around you from your words or your photo, and you keep your pose, size and position. Judge the light and the edges on your own result before you use it.",
  },
  {
    q: "Can I use my own photo of a place?",
    a: "Yes. Add it as image 2 and say “replace the background with the place from image 2”. It does not have to be the same size or angle; a clear shot of the place works best. Use photos you have the right to use.",
  },
  {
    q: "Will my face or clothes change?",
    a: "They should not: you are kept from the original photo. Fine hair against a busy background is the hardest part, so zoom in on the edges; if something is off, Generate again gives another version.",
  },
  {
    q: "Can I change the light without changing the place?",
    a: "Yes, with Relight: a golden-hour glow, winter snow, a rainy evening or a clear sky instead of a grey one. The people and the buildings stay where they are.",
  },
  {
    q: "Can I keep the background and only remove something from it?",
    a: "Yes, but that is a different edit: use Remove in the same Photo editor, for example “remove the traffic cone behind her”. Background replaces the whole place; Remove takes out one thing and fills in what was behind it.",
  },
  {
    q: "Are the photos I upload kept?",
    a: "Briefly. The GPU that makes the edit keeps your photo and the place photo for at most 30 minutes, nothing is used to train models, and your versions stay in your own browser for a day.",
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";

function Pic({ name, label, small }: { name: string; label: string; small?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${M}/${name}.webp`} alt={label} loading="lazy" className="block h-auto w-full" style={small ? { maxHeight: "14rem", objectFit: "cover" } : undefined} />
      <figcaption className="px-3 py-2 text-xs text-muted-foreground">{label}</figcaption>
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
      image: `https://nanopocket.ai${M}/lead_b_paris.webp`,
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
            By NanoPocket, the maker of SpotEdit · every picture below is an unretouched result · speeds measured on our GPUs, December 2026 ·{" "}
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
              Launch price until {SPOTEDIT2_LAUNCH_ENDS_LABEL}: an edit on a photo up to 4 MP costs {spotedit2LaunchCredits(EDIT_CREDITS_4MP)} credits instead of{" "}
              {EDIT_CREDITS_4MP}, so the {SIGNUP_GRANT_CREDITS} free credits cover about {Math.floor(SIGNUP_GRANT_CREDITS / spotedit2LaunchCredits(EDIT_CREDITS_4MP))} edits.
            </p>
          )}
          <div className="mb-6 flex flex-wrap gap-3">
            <a href={BACKGROUND} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Change a background free
            </a>
            <a href={RELIGHT} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Change the light or the sky
            </a>
          </div>

          <h2 className={h2}>A new place, shown in a photo</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {PLACES.map((p) => (
              <div key={p.after} className="rounded-2xl border border-border bg-card p-3">
                <div className="grid items-center gap-2" style={{ gridTemplateColumns: "1fr 4.5rem 1fr" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/lead.webp`} alt={`${p.title}: before, on a city street`} loading="lazy" className="h-auto w-full rounded-lg" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${p.ref}.webp`} alt={`${p.title}: image 2, the place`} loading="lazy" className="mx-auto h-auto w-full rounded-lg object-contain" style={{ maxHeight: "6rem" }} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${p.after}.webp`} alt={`${p.title}: after, same pose and size`} loading="lazy" className="h-auto w-full rounded-lg" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground">{p.title}</h3>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The words for both: &ldquo;{PLACE_PROMPT}&rdquo;</p>

          <p className="mt-4">
            <a href={BACKGROUND} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Move your own photo somewhere new
            </a>
          </p>

          <h2 className={h2}>Can I just describe the place in words?</h2>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <Pic name="lead" label="Before" />
            <Pic name="lead_n_base" label="“Replace the background with a dark brick wall with a big glowing pink neon sign that says “OPEN” above her head.”" />
          </div>

          <h2 className={h2}>Can I change the light or the sky instead?</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {LIGHT.map((l) => (
              <div key={l.after} className="rounded-2xl border border-border bg-card p-3">
                <div className="grid grid-cols-2 gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${l.before}.webp`} alt={`${l.title}: before`} loading="lazy" className="h-auto w-full rounded-lg" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${l.after}.webp`} alt={`${l.title}: after`} loading="lazy" className="h-auto w-full rounded-lg" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground">{l.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">&ldquo;{l.prompt}&rdquo;</p>
              </div>
            ))}
          </div>

          <h2 className={h2}>How does it compare with other free background changers?</h2>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            What matters when you move a person: that it is still them, in the same pose and at the full size of the photo, rather than a cut-out pasted onto a square picture.
          </p>
          <RivalTable
            rivals={RIVALS}
            rows={RIVAL_ROWS}
            readOn={DATE_LABEL}
            note="Some of these tools also let you try a few times without an account."
          />

          <h2 className={h2}>How do I change the background of my photo?</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className="ml-5 list-decimal text-sm leading-relaxed text-muted-foreground">
                {s}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            What works best in our own tries: a reference photo taken at a similar height and angle, the words &ldquo;same pose, same size, same place in the picture&rdquo;, and a second version when the first is not quite it.
          </p>
        </div>
      </article>

      <SpotEditVideo toolHref={BACKGROUND} />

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
            <p className="text-xl font-bold text-foreground">Put your own photo in a new place</p>
            <p className="mt-2 text-sm text-muted-foreground">Sign in with Google or email and the {SIGNUP_GRANT_CREDITS} free credits are added once; no card needed.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <a href={BACKGROUND} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Change a background free
              </a>
              <a href={RELIGHT} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
                Change the light or the sky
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
              <Link href="/edit-one-part-of-a-photo" className="font-medium text-primary hover:underline">Edit one part of a photo</Link>
              {" · "}
              <Link href="/free-ai-hairstyle-changer" className="font-medium text-primary hover:underline">Free hairstyle changer</Link>
              {" · "}
              <Link href="/pricing" className="font-medium text-primary hover:underline">Prices</Link>
              {" · "}
              <Link href="/credits" className="font-medium text-primary hover:underline">Credits</Link>
            </p>
            <p className="mt-3">The sample photos are stock photos and the place photos are AI-generated. Edit only photos you have the right to use, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
