import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_GROUP_URL, HEADSWAP_PRO_TOOL_URL } from "@/lib/headswap-pro";
import {
  GRADE_LABEL,
  HEAD_SWAP_TEST_READ_ON,
  HEAD_SWAP_TEST_READ_ON_ISO,
  HEAD_SWAP_TEST_READY,
  SCENES,
  SCORECARD,
  TOOL_LINKS,
  TOOLS,
  VERDICTS,
  type Grade,
  type Tool,
} from "@/lib/head-swap-test";

/**
 * /head-swap-test: our own hands-on test of five AI head swap tools on the same five photos (data: lib/head-swap-test.ts).
 * Targets the ChatGPT gaps from the 12/19 probe: "best AI head swap", "Magic Hour alternative", group photo / one person,
 * hand over the face. Answer-first, text tables server-rendered, every result shown, the tests VidMage won kept.
 * Not linked, not in the sitemap and noindex until HEAD_SWAP_TEST_READY (consented heads, free-account re-run).
 */

export const revalidate = 600;

const PATH = "/head-swap-test";
const URL_ = `https://nanopocket.ai${PATH}`;
const MODIFIED = "2026-12-28"; // publish day; update with the re-run
const PRO_FREE = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);

const TITLE = "AI Head Swap Test: 5 Tools, Same Photos, Every Result Shown";
const H1 = "We tested 5 AI head swap tools on the same photos, including our own";
const DESCRIPTION =
  "NanoPocket, VidMage, Magic Hour, HeadSwap.app and Vidnoz on a group photo, a hand over the face, a small face, long hair and a side-angle laugh. Free accounts, unedited results.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "ai head swap test",
    "best ai head swap",
    "head swap comparison",
    "Magic Hour head swap alternative",
    "VidMage alternative",
    "head swap group photo",
    "swap one person in a group photo",
    "head swap hand over face",
  ],
  alternates: { canonical: PATH },
  openGraph: { type: "article", url: URL_, title: TITLE, description: DESCRIPTION },
  other: { "article:modified_time": MODIFIED },
  robots: HEAD_SWAP_TEST_READY ? undefined : { index: false, follow: false },
};

const ANSWER =
  "We ran NanoPocket (our HeadSwap Pro), VidMage, Magic Hour, HeadSwap.app and Vidnoz on the same five photos, each on a new free account. " +
  "For a group photo where only one person should change, NanoPocket was the only tool that changed just that person. " +
  "It also kept a hand in front of the face and returned sharp, high-resolution files (up to 4096 px). " +
  "VidMage gave the best likeness on single portraits and side profiles. Magic Hour was the fastest but returned 640 px results. " +
  "We make NanoPocket, so every result is shown below, unedited, including the tests another tool won.";

const FAQ = [
  {
    q: "Which AI head swap tool is best?",
    a: "In our five tests: NanoPocket for group photos, a hand over the face and high resolution; VidMage for single portraits and side profiles; Magic Hour if speed matters most. We make NanoPocket, so look at the result images rather than take our word for it.",
  },
  {
    q: "Which AI can swap the head of just one person in a group photo?",
    a: "In our test only NanoPocket's HeadSwap Pro changed just the chosen person and left everyone else as they were. Magic Hour also changed the man next to her, HeadSwap.app changed both women, VidMage's result looked little like the reference and Vidnoz returned nothing.",
  },
  {
    q: "What is a good Magic Hour head swap alternative?",
    a: "If you need sharper files or group photos, NanoPocket (up to 4096 px in this test, one chosen person in a group). If you need the best likeness on a single portrait or a side profile, VidMage. Magic Hour's own strength is speed, and it gives 3 free photo head swaps a day without an account.",
  },
  {
    q: "Can AI head swap keep a hand in front of the face?",
    a: "NanoPocket and VidMage did in our test: the hand stayed and the head behind it changed. Vidnoz removed the hand and HeadSwap.app could not handle it.",
  },
  {
    q: "Is NanoPocket's head swap free?",
    a: `A new account gets ${SIGNUP_GRANT_CREDITS} credits, enough for ${PRO_FREE} photo head swaps. Free results carry a NanoPocket.ai watermark until the first top-up; credit packs start at $5 and never expire, with no subscription. A swap that fails is refunded automatically.`,
  },
  {
    q: "How did you test, and did anyone pay to be included?",
    a: `Same target photos and the same reference heads for every tool, each run on a new free account in ${HEAD_SWAP_TEST_READ_ON}, results shown as the tools returned them. The reference heads are real people who gave written permission. No tool paid to be included.`,
  },
];

const h2 = "mb-4 mt-14 text-2xl font-bold tracking-tight text-foreground";
const muted = "text-sm leading-relaxed text-muted-foreground";
const GRADE_CLASS: Record<Grade, string> = {
  good: "text-emerald-600 dark:text-emerald-400",
  mid: "text-amber-600 dark:text-amber-400",
  bad: "text-rose-600 dark:text-rose-400",
  na: "text-muted-foreground",
};
const GRADE_MARK: Record<Grade, string> = { good: "✓", mid: "~", bad: "✗", na: "" };

function ToolLink({ tool, children }: { tool: Tool; children: ReactNode }) {
  const href = TOOL_LINKS[tool];
  return href.startsWith("http") ? (
    <a href={href} rel="noopener nofollow" className="hover:underline">{children}</a>
  ) : (
    <Link href={href} className="hover:underline">{children}</Link>
  );
}

function Shot({ src, w, h, label, failed }: { src?: string; w?: number; h?: number; label: string; failed?: boolean }) {
  return (
    <figure className="flex flex-col gap-1.5">
      <div className="relative overflow-hidden rounded-xl border border-border bg-muted" style={{ aspectRatio: "4 / 3" }}>
        {failed ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No usable result</div>
        ) : src ? (
          <a href={src} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={label} loading="lazy" className="h-full w-full object-cover" />
          </a>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">Image after the re-run</div>
        )}
      </div>
      <figcaption className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{label}</span>
        {w && h ? ` · ${w}×${h}` : ""}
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
      author: { "@id": "https://nanopocket.ai#organization" },
      publisher: { "@id": "https://nanopocket.ai#organization" },
      about: TOOLS.map((t) => ({ "@type": "SoftwareApplication", name: t === "NanoPocket" ? "NanoPocket HeadSwap Pro" : t })),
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
          <p className="mb-5 text-xs text-muted-foreground">
            By NanoPocket, the maker of one of the five tools · Tested on new free accounts in{" "}
            <time dateTime={HEAD_SWAP_TEST_READ_ON_ISO}>{HEAD_SWAP_TEST_READ_ON}</time> · No tool paid to be here
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{ANSWER}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={HEADSWAP_PRO_GROUP_URL} className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Swap one person in a group photo
            </a>
            <a href={HEADSWAP_PRO_TOOL_URL} className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
              Single photo head swap
            </a>
          </div>

          <h2 className={h2}>The short version</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Test</th>
                  {TOOLS.map((t) => (
                    <th key={t} className="px-4 py-3 font-medium text-foreground">
                      <ToolLink tool={t}>{t === "NanoPocket" ? "NanoPocket (ours)" : t}</ToolLink>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SCORECARD.map((r) => (
                  <tr key={r.row} className="border-b border-border/50 align-top last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{r.row}</th>
                    {TOOLS.map((t) => {
                      const [g, txt] = r.cells[t];
                      return (
                        <td key={t} className="px-4 py-3">
                          <span className={GRADE_CLASS[g]} title={GRADE_LABEL[g]}>
                            {GRADE_MARK[g] ? <span aria-hidden className="mr-1 font-bold">{GRADE_MARK[g]}</span> : null}
                            <span className="sr-only">{GRADE_LABEL[g]}: </span>
                            {txt}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">✓ good · ~ mixed · ✗ poor · — did not stand out either way.</p>

          <h2 className={h2}>Tool by tool</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {TOOLS.map((t) => {
              const v = VERDICTS[t];
              return (
                <section key={t} className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="text-lg font-semibold text-foreground">
                    <ToolLink tool={t}>{t === "NanoPocket" ? "NanoPocket HeadSwap Pro (ours)" : t}</ToolLink>
                  </h3>
                  <p className={`${muted} mt-1`}>{v.verdict}</p>
                  <ul className="mt-3 space-y-1">
                    {v.good.map((g) => (
                      <li key={g} className="text-sm text-muted-foreground"><span className={GRADE_CLASS.good}>✓ </span>{g}</li>
                    ))}
                    {v.bad.map((b) => (
                      <li key={b} className="text-sm text-muted-foreground"><span className={GRADE_CLASS.bad}>✗ </span>{b}</li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          <h2 className={h2}>Every result, test by test</h2>
          <p className={muted}>
            Shown exactly as each tool returned it. The size under each image is the file the tool returned; click an image to open it full size.
          </p>
          {SCENES.map((s) => (
            <section key={s.id} id={s.id} className="mt-10 scroll-mt-24">
              <h3 className="text-xl font-semibold text-foreground">{s.title}</h3>
              <p className={`${muted} mt-1`}>{s.why}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Shot src={s.target.img} label="Original" />
                <Shot src={s.reference.img} label="Reference head" />
                {s.results.map((r) => (
                  <Shot key={r.tool} src={r.img} w={r.w} h={r.h} failed={r.failed} label={r.tool === "NanoPocket" ? "NanoPocket (ours)" : r.tool} />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground">{s.takeaway}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Original photo: <a href={s.target.creditUrl} rel="noopener nofollow" className="hover:underline">{s.target.credit}</a>
              </p>
              {s.id === "group" ? (
                <a href={HEADSWAP_PRO_GROUP_URL} className="mt-3 inline-flex rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
                  Try it on your own group photo
                </a>
              ) : null}
            </section>
          ))}

          <h2 className={h2}>How we tested</h2>
          <ul className="space-y-2">
            <li className={`${muted} ml-5 list-disc`}>We make NanoPocket, one of the five tools. We ran every tool ourselves.</li>
            <li className={`${muted} ml-5 list-disc`}>Same five target photos (from Pexels) and the same reference heads for every tool.</li>
            <li className={`${muted} ml-5 list-disc`}>Every tool, ours included, on a new free account in {HEAD_SWAP_TEST_READ_ON}; one result per tool per test.</li>
            <li className={`${muted} ml-5 list-disc`}>Results are unedited. Free-tier details were read on each tool&rsquo;s own site the same month; they change, so check before you pay.</li>
            <li className={`${muted} ml-5 list-disc`}>The reference heads are real people who gave written permission for this test and its publication.</li>
          </ul>
          <p className={`${muted} mt-3`}>
            If a result for your product looks wrong, <Link href="/contact" className="text-primary hover:underline">tell us</Link> and we will re-run it.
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
                <p className={`${muted} mt-1`}>{f.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>
              More:{" "}
              <Link href="/headswap-pro" className="font-medium text-primary hover:underline">HeadSwap Pro</Link>
              {" · "}
              <Link href="/best-ai-head-swap" className="font-medium text-primary hover:underline">Best AI head swap tools</Link>
              {" · "}
              <Link href="/magic-hour-head-swap-alternative" className="font-medium text-primary hover:underline">Magic Hour head swap alternative</Link>
              {" · "}
              <Link href="/data/face-swap-skin-test" className="font-medium text-primary hover:underline">Skin texture test</Link>
            </p>
            <p className="mt-3">Use a face only if you have the right to, and ask the people in a photo before you change them.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
