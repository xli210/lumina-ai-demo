import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SPOTEDIT2_LAUNCH_ENDS_LABEL, spotedit2LaunchCredits, spotedit2LaunchOn } from "@/lib/spotedit2";

/**
 * /free-virtual-try-on (2026-12-16). Logged-out ChatGPT, 12/16: "best free AI virtual try-on where I upload my photo and a
 * clothing photo" named Magic Hour (3 a day), WaveSpeed (local), Kolors and Tryette, not us. Owner 12/16: lead with quality
 * and with what SpotEdit 2.0 does beyond a single garment (the Clothes, Face and Photo editors, real-time expression
 * sliders); keep the sign-up grant at 100 credits; use our own published results, no new competitor tests.
 *
 * Every figure here is already published on /image-edit (public/spotedit2): ~9 s per edit (7-17 s on an RTX 4090), original
 * size up to 60 MP / 40 MB, 58 MP in ~31 s, 10 credits up to 4 MP (15/20/25 for 12/24/60 MP), failed edits free, slider
 * previews free in ~0.15 s, 14 expression sliders, watermark until the first purchase, the sweater result 81% from the
 * original (woman_map.webp), honest limits (patterns close not exact, tiny print made up). Nano ImageTryon facts from
 * app/apps/nano-imagetryon: free, no usage limit, local, Windows + NVIDIA, 1024 x 1024 output. Magic Hour read 12/16 on
 * magichour.ai/products/ai-clothes-changer: "3 images left today", no sign-up, no watermark, entire outfit / upper / lower.
 * The example pictures are the stock photos and AI-made reference pictures SpotEdit 2.0 shows. Never name the models.
 */

const URL_ = "https://nanopocket.ai/free-virtual-try-on";
const MODIFIED = "2026-12-16";
const READ_ON = "December 16, 2026";
const M = "/spotedit2/media";
const TRYON = "/image-edit#edit-clothes/tryon";
const EXPRESSION = "/image-edit#edit-face/expression";

/** SpotEdit 2.0 price for a photo up to 4 MP, as /image-edit states it. */
const EDIT_CREDITS_4MP = 10;
const FREE_TRYONS = Math.floor(SIGNUP_GRANT_CREDITS / EDIT_CREDITS_4MP);

const TITLE = "Free Virtual Try-On: Clothes From a Product Photo, Nothing Else Changed";
const H1 = "Free virtual try-on: put clothes from any product photo on your own photo";
const DESCRIPTION = `Try clothes on free: ${SIGNUP_GRANT_CREDITS} free credits at sign-up, no card, about ${FREE_TRYONS} free try-ons. Upload your photo and a product photo; in about 10 seconds you wear it at your photo's full size (up to 60 MP), with your face, pose and background kept from the original.`;
const ANSWER = `Yes, you can try clothes on for free. Upload a photo of yourself and a photo of the clothes, from any shop page, to the Clothes editor of NanoPocket SpotEdit 2.0, and say what it replaces. About 10 seconds later you are wearing it, at your photo's original size (up to 60 megapixels, never scaled down), and everything you did not ask to change comes from your original photo: your face, your pose, your hands and the background. A new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, enough for about ${FREE_TRYONS} try-ons on photos up to 4 MP, and a try-on that fails costs nothing. Unlike a try-on-only tool, you can keep going on the same photo: add a bag or a scarf, print a logo, change one person's coat in a group photo, try a new hair colour, or move 14 expression sliders that preview live in about 0.15 seconds, free. Results carry a NanoPocket watermark until your first credit purchase. On a Windows PC with an NVIDIA GPU, the free Nano ImageTryon app does try-ons on your own computer with no usage limit and no upload.`;

/** Re-rendered every 10 minutes, so the launch price line goes when the offer ends (lib/spotedit2.ts). */
export const revalidate = 600;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "free virtual try on",
    "AI virtual try on",
    "try on clothes online with my photo",
    "virtual fitting room",
    "AI clothes changer",
    "try on clothes from product photo",
  ],
  alternates: { canonical: "/free-virtual-try-on" },
  openGraph: {
    images: [{ url: `${M}/lead_o_leather.webp`, alt: "A woman's white t-shirt replaced with a black leather jacket from a product photo" }],
    type: "article",
    url: URL_,
    title: TITLE,
    description: DESCRIPTION,
  },
};

const ROWS: ReadonlyArray<{ label: string; online: string; app: string }> = [
  { label: "Where it runs", online: "In any modern browser, phones included; nothing to install", app: "On your Windows 10/11 PC with an NVIDIA GPU" },
  { label: "What you upload", online: "Your photo + a product photo (JPEG, PNG or WebP)", app: "Nothing: photos stay on your disk" },
  { label: "Result size", online: "Your photo's own size, up to 60 MP, never scaled down", app: "1024 x 1024" },
  { label: "Speed", online: "About 9 seconds per edit on our GPUs (7 to 17 s)", app: "Depends on your GPU" },
  { label: "What else stays", online: "Everything outside the clothes comes from your original; Show what changed marks the edited area", app: "Body shape, pose and lighting kept" },
  { label: "After the try-on", online: "Bags, scarves, logos, colour and fabric, one person in a group, hair colour, hairstyle, 14 live expression sliders, backgrounds", app: "Try-on only" },
  { label: "Free", online: `${SIGNUP_GRANT_CREDITS} credits at sign-up, about ${FREE_TRYONS} try-ons up to 4 MP; watermark until the first purchase`, app: "Free, no usage limit, no watermark" },
  { label: "After that", online: `${EDIT_CREDITS_4MP} credits up to 4 MP, 15 up to 12 MP, 20 up to 24 MP, 25 up to 60 MP; credits never expire; no subscription`, app: "Still free" },
];

const BEYOND: ReadonlyArray<{ before: string; after: string; ref?: string; title: string; prompt: string }> = [
  { before: "group", after: "group_orange", ref: "ref_orange", title: "One person in a group", prompt: "Replace the brown coat of the man on the left with the orange puffer jacket from image 2." },
  { before: "lead", after: "lead_a_scarf", title: "Accessories", prompt: "Tie a silk scarf with a colorful pattern around her neck. Keep her face, pose and everything else exactly as it is." },
  { before: "coffee", after: "coffee_logo", ref: "ref_logo", title: "Your logo on the clothes", prompt: "Print the logo from image 2, exactly as it looks, on the chest of the white jacket." },
  { before: "lead", after: "lead_h_pink", title: "Then the hair", prompt: "Change her hair color to pastel pink. Keep her face, pose and everything else exactly as it is." },
];

/** What costs nothing, shown as the first thing after the answer (owner 12/16: the free offer must be up front). */
const FREE_ITEMS: ReadonlyArray<{ big: string; small: string }> = [
  { big: `${SIGNUP_GRANT_CREDITS} free credits`, small: "At sign-up, no card needed" },
  { big: `About ${FREE_TRYONS} free try-ons`, small: "On photos up to 4 MP" },
  { big: "Failed try-ons are free", small: "Only a finished result is charged" },
  { big: "Free live previews", small: "14 expression sliders, about 0.15 s each" },
  { big: "Free Windows app", small: "Nano ImageTryon, no usage limit" },
];

const STEPS = [
  `Open the Clothes editor and choose Try on. Sign in with Google or email; the ${SIGNUP_GRANT_CREDITS} free credits are added once.`,
  "Add your photo: a clear, well-lit photo where the clothes you want to replace are visible. Up to 60 MP and 40 MB, never scaled down.",
  "Add the product photo as image 2: a front-facing shot of the garment, from a shop page or your own camera.",
  "Say what it replaces, for example “Dress her in the black leather jacket from image 2, replacing her white t-shirt”. About 10 seconds later, drag the before and after slider and zoom in. If a spot was missed, paint it with Adjust the area and only that part runs again.",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Is the virtual try-on really free?",
    a: `To start, yes. Every new account gets ${SIGNUP_GRANT_CREDITS} free credits with no card, and a try-on on a photo up to 4 MP costs ${EDIT_CREDITS_4MP}, so about ${FREE_TRYONS} try-ons. A try-on that fails is not charged. Until you buy credits once, results carry a NanoPocket.ai watermark. The desktop app Nano ImageTryon is free for good, with no usage limit, on a Windows PC with an NVIDIA GPU.`,
  },
  {
    q: "Can I use a picture of clothes from an online shop?",
    a: "Yes. Add the product photo as image 2 and say what it replaces. A front-facing shot of the garment on its own or on a model works best. Use photos you have the right to use.",
  },
  {
    q: "Does the try-on change my face or body?",
    a: "No. Only the area the clothes need is redrawn; everything outside it comes from your original photo. In our sweater example 81% of the photo is pixel for pixel the original. Show what changed marks the edited area on your own result, and Adjust the area lets you redraw it yourself.",
  },
  {
    q: "What resolution is the result?",
    a: "Your photo's own size, never scaled down: up to 60 megapixels and 40 MB, returned as a high-quality JPEG with its colour profile. In our test a 58 MP photo came back at full size in about 31 seconds.",
  },
  {
    q: "Will the pattern and the label be exact?",
    a: "Close, not exact. Stripes and prints come out similar, so count them before you publish a product shot, and tiny print such as label text can be made up. Simple shapes and solid colours come out best. If the first result is not right, Generate again gives another version.",
  },
  {
    q: "Can I change the expression or the pose after the try-on?",
    a: "Yes, in the Face editor. Fourteen sliders move the mouth, the eyes and the head, with a live preview in about 0.15 seconds that is free; Save makes the full-quality result as one edit. The same photo can also get a new hair colour, a hairstyle, glasses, a hat or makeup.",
  },
  {
    q: "Can I try clothes on one person in a group photo?",
    a: "Yes. Describe the person by where they are and what they wear, for example “the man on the left in the brown coat”, or paint the area. The other people stay as they are.",
  },
  {
    q: "Are my photos kept or used for training?",
    a: "No. Uploads and results are never used to train models. Our GPU server keeps the files for at most 30 minutes and your versions stay in your own browser for 24 hours. With Nano ImageTryon nothing is uploaded at all.",
  },
  {
    q: "What else is free for a quick try?",
    a: `Magic Hour's AI clothes changer gives 3 images a day without sign-up or watermark, with entire outfit, upper body or lower body (read on its page on ${READ_ON}). Pick it for a quick look; pick NanoPocket when you want the full-size photo, your face and background kept, and more edits on the same picture.`,
  },
];

const h2 = "mb-4 mt-12 text-2xl font-bold tracking-tight text-foreground";
const listItem = "ml-5 text-sm leading-relaxed text-muted-foreground";
const td = "px-4 py-3 text-muted-foreground";

function Pic({ name, label }: { name: string; label: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${M}/${name}.webp`} alt={label} loading="lazy" className="block h-auto w-full" />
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
      image: `https://nanopocket.ai${M}/lead_o_leather.webp`,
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
            By NanoPocket, the maker of SpotEdit and Nano ImageTryon · every picture below is an unretouched result · speeds measured on our GPUs, December 2026 ·{" "}
            <time dateTime={MODIFIED}>{READ_ON}</time>
          </p>
          <ul className="mb-6 flex flex-wrap gap-3" aria-label="What is free">
            {FREE_ITEMS.map((f) => (
              <li
                key={f.big}
                className="rounded-xl border px-4 py-2.5"
                style={{
                  background: "hsl(var(--primary) / 0.16)",
                  borderColor: "hsl(var(--primary) / 0.6)",
                }}
              >
                <span className="block text-sm font-semibold text-foreground">{f.big}</span>
                <span className="block text-xs text-muted-foreground">{f.small}</span>
              </li>
            ))}
          </ul>
          {spotedit2LaunchOn() && (
            <p className="mb-6 text-sm font-medium text-foreground">
              Launch price until {SPOTEDIT2_LAUNCH_ENDS_LABEL}: a try-on on a photo up to 4 MP costs {spotedit2LaunchCredits(EDIT_CREDITS_4MP)} credits
              instead of {EDIT_CREDITS_4MP}, so the {SIGNUP_GRANT_CREDITS} free credits cover about{" "}
              {Math.floor(SIGNUP_GRANT_CREDITS / spotedit2LaunchCredits(EDIT_CREDITS_4MP))} try-ons.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={TRYON} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Try clothes on free
            </a>
            <Link href="/apps/nano-imagetryon" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Free Windows app: Nano ImageTryon
            </Link>
          </div>

          <h2 className={h2}>A try-on from a product photo</h2>
          <div className="grid grid-cols-3 items-center gap-3">
            <Pic name="lead" label="Your photo" />
            <Pic name="ref_leather" label="Image 2: the product photo" />
            <Pic name="lead_o_leather" label="About 10 seconds later" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The words: &ldquo;Dress her in the black leather jacket from image 2, replacing her white t-shirt. Keep her face, pose and everything else exactly as it is.&rdquo;
          </p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Pic name="lead_o_rain" label="The yellow raincoat" />
            <Pic name="lead_o_tweed" label="The pink tweed jacket" />
            <Pic name="man_denim" label="A denim jacket, worn open" />
          </div>

          <h2 className={h2}>Only the clothes change</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Pic name="woman" label="The original" />
            <Pic name="woman_sweater" label="The sweater from a product photo" />
            <Pic name="woman_map" label="In colour, what the edit redrew. The grey, 81% of the photo, is the original" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            When a whole picture is redrawn, faces, hands and backgrounds can drift. SpotEdit works out the area your request needs and keeps everything outside it from your original, at the size you uploaded. In the editor, Show what changed marks that area on your own result.
          </p>

          <h2 className={h2}>Then keep editing the same photo</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {BEYOND.map((b) => (
              <div key={b.title} className="rounded-2xl border border-border bg-card p-3">
                <div className="grid items-center gap-2" style={{ gridTemplateColumns: b.ref ? "1fr 4rem 1fr" : "1fr 1fr" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${b.before}.webp`} alt={`${b.title}: before`} loading="lazy" className="h-auto w-full rounded-lg" />
                  {b.ref ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={`${M}/${b.ref}.webp`} alt={`${b.title}: image 2`} loading="lazy" className="mx-auto h-auto w-full rounded-lg object-contain" style={{ maxHeight: "6rem" }} />
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${M}/${b.after}.webp`} alt={`${b.title}: after`} loading="lazy" className="h-auto w-full rounded-lg" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground">{b.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">&ldquo;{b.prompt}&rdquo;</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid items-center gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
            <Pic name="woman_turn" label="Head turned with the expression sliders" />
            <div>
              <h3 className="text-base font-semibold text-foreground">Real-time expression sliders</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                In the Face editor, 14 sliders move the smile, the eyes and the head. Each move previews in about 0.15 seconds, and previews are free; Save makes the full-quality result. Every position is a real edit of your one photo, so the outfit you just tried on stays.
              </p>
              <a href={EXPRESSION} className="mt-3 inline-flex text-sm font-medium text-primary hover:underline">Open the expression sliders</a>
            </div>
          </div>

          <h2 className={h2}>Online or on your own PC</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium">
                    <a href={TRYON} className="hover:underline">SpotEdit 2.0 Clothes (online)</a>
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <Link href="/apps/nano-imagetryon" className="hover:underline">Nano ImageTryon (free Windows app)</Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="w-36 px-4 py-3 text-left font-medium text-foreground">{r.label}</th>
                    <td className={td}>{r.online}</td>
                    <td className={td}>{r.app}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>Four steps, about a minute</h2>
          <ol className="space-y-2">
            {STEPS.map((s) => (
              <li key={s} className={`${listItem} list-decimal`}>{s}</li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            What we have learned from our own failed attempts: name what the new piece replaces, add &ldquo;keep her face, pose and everything else exactly as it is&rdquo;, use one garment per edit, and try another version if the first is not right.
          </p>
        </div>
      </article>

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
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/image-edit" className="font-medium text-primary hover:underline">SpotEdit 2.0 AI photo editor</Link>
              {" · "}
              <Link href="/apps/nano-imagetryon" className="font-medium text-primary hover:underline">Nano ImageTryon</Link>
              {" · "}
              <Link href="/edit-one-part-of-a-photo" className="font-medium text-primary hover:underline">Edit one part of a photo</Link>
              {" · "}
              <Link href="/free-ai-hairstyle-changer" className="font-medium text-primary hover:underline">Free hairstyle changer</Link>
              {" · "}
              <Link href="/free-ai-background-changer" className="font-medium text-primary hover:underline">Free background changer</Link>
              {" · "}
              <Link href="/pricing" className="font-medium text-primary hover:underline">Prices</Link>
              {" · "}
              <Link href="/credits" className="font-medium text-primary hover:underline">Credits</Link>
            </p>
            <p className="mt-3">
              Sample photos are stock photos and the product pictures are AI-generated; the logo is invented. Edit only photos you have the right to use, and ask the people in a photo before you change them.
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
