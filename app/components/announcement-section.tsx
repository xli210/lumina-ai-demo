"use client";

import NextImage from "next/image";
import { SPOTEDIT_PROOF } from "@/lib/image-edit-examples";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ThumbsUp,
  ThumbsDown,
  ScanFace,
  Wand2,
  Video,
  UserRoundCog,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  DEMOS as REGISTRY,
  demoRedirectPath,
  isUnderMaintenance,
} from "@/lib/demos";
import { FACESTUDIO_MAX_FACES } from "@/lib/facestudio";
import { facestudioProPrice } from "@/lib/facestudio-pro-price";
import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LATEST_NAME, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_MAX_RESULTS, FACESWAP_PRO_PATH, FACESWAP_PRO_TOOL_URL } from "@/lib/faceswap-pro";
import { FACE_SWAP_CREDITS } from "@/lib/face-studio-facts";
import {
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_COMPARE_URL,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_LATEST_NAME,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_TOOL_URL,
} from "@/lib/headswap-pro";
import {
  SPOTEDIT1_NAME,
  SPOTEDIT2_CREDITS_FROM,
  SPOTEDIT2_LAUNCH,
  SPOTEDIT2_MAX_MP,
  SPOTEDIT2_NAME,
  SPOTEDIT2_PATH,
} from "@/lib/spotedit2";
import {
  FACESTUDIO_V_DEMO,
  FACESTUDIO_V_LAUNCH,
  FACESTUDIO_V_NAME,
  FACESTUDIO_V_POINTS,
  FACESTUDIO_V_TAG,
  FACESTUDIO_V_TAGLINE,
  FACESTUDIO_V_VERSION,
} from "@/lib/facestudio-v";

/*
 * The homepage "try it" section.
 *
 * Design rules, so it stays consistent with the rest of the page:
 *   - semantic tokens only (foreground, muted-foreground, primary, border);
 *     one accent colour, the site's blue, and no gradients of its own;
 *   - cards use the same `glass-strong rounded-3xl` surface as the pricing
 *     section, with the same eyebrow / heading / lede rhythm above them;
 *   - products that work today get the space; demos that are offline get a
 *     single quiet line each, so the page never advertises what cannot be used.
 *
 * Which demos are offline comes from lib/demos.ts, not from this file.
 */

type Vote = "like" | "dislike";

const FACESTUDIO_ID = "image-faceswap-pro"; // feedback id; keep stable for vote history

const FACESWAP_PRO_POINTS = [
  "Hair, hands, leaves and straps in front of the face stay",
  `Several people in one photo, each with their own new face`,
  `1 to ${FACESWAP_PRO_MAX_REFS} photos of the new face, up to ${FACESWAP_PRO_MAX_RESULTS} results to choose from`,
  "Refine face edges: brush your own hair or glasses back in",
  `Batch: one face into up to ${FACESWAP_PRO_BATCH_MAX} photos (accounts that have bought credits)`,
];

const FACESTUDIO_POINTS = [
  `Up to ${FACESTUDIO_MAX_FACES} faces in one photo`,
  "Whole-head swap",
  "Keep hair, hands and glasses",
  "Full resolution; one top-up removes the watermark",
];

const HEADSWAP_PRO_POINTS = [
  "New in 2.0: a truer likeness, no seams in group photos, relit to match your photo",
  "The whole head: face, hair and head shape, even at steep angles",
  `Group swap: a new head for each of up to ${HEADSWAP_PRO_MAX_PEOPLE} people in one photo, or click just one`,
  `Up to ${HEADSWAP_PRO_MAX_VARIATIONS} variations in one run`,
  `Batch: one head into up to ${HEADSWAP_PRO_BATCH_MAX} photos (accounts that have bought credits)`,
  "Full resolution; one top-up removes the watermark",
];

const SPOTEDIT2_POINTS = [
  "Photo, Clothes and Face editors",
  "Try on clothes from a product photo",
  "Expression sliders, hair colour and hairstyle",
  "Most edits in about 10 seconds, at full size",
];

const PRO_POINTS = [
  "Multi-face and batch face swap",
  "Mask & expression edit",
  "Face Vivid & upscale",
  "Light adjust & crop",
];

/** Demos that are not online yet, shown as one compact line each. */
const SOON = [
  {
    registryId: "video" as const,
    title: "Video FaceSwap Pro",
    description: "Face swap on video clips with temporal consistency.",
    icon: Video,
  },
  {
    registryId: "vivid" as const,
    title: "NanoFace Vivid",
    description: "Restores natural skin detail on over-smoothed AI portraits.",
    icon: Wand2,
  },
].map((d) => ({
  ...d,
  offline: isUnderMaintenance(REGISTRY.find((r) => r.id === d.registryId)!),
  href: demoRedirectPath(d.registryId),
}));

/** The pill above a card title. Same shape as the pricing section's. */
function Pill({
  children,
  live = false,
}: {
  children: React.ReactNode;
  live?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
      {live && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
        </span>
      )}
      {children}
    </span>
  );
}

function PointList({ points }: { points: string[] }) {
  return (
    <ul className="space-y-2.5">
      {points.map((point) => (
        <li key={point} className="flex items-start gap-3 text-sm text-foreground">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Check className="h-3 w-3 text-primary" />
          </span>
          {point}
        </li>
      ))}
    </ul>
  );
}

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:opacity-90 hover:shadow-xl hover:shadow-primary/30";
const textLink =
  "inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-opacity hover:opacity-80";

/** A product that works today. Both online products use this one layout. */
function ProductCard({
  icon: Icon,
  pill,
  live,
  title,
  lede,
  points,
  priceLine,
  cta,
  closedLabel,
  learnMore,
  highlight,
  children,
}: {
  icon: typeof Wand2;
  pill: string;
  live?: boolean;
  title: string;
  lede: string;
  points: string[];
  priceLine: string;
  cta: { href: string; label: string };
  /** When set, the button is replaced by this text (a time-limited product that has closed). */
  closedLabel?: string;
  /** `plain` renders an <a>, for a path that is a static file rather than a page. */
  learnMore: { href: string; label: string; plain?: boolean };
  /** A glowing line across the card and a line of text above the title. */
  highlight?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="glass-strong relative flex h-full flex-col rounded-3xl border border-primary/10 p-6 sm:p-8">
      {highlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_14px_2px] shadow-primary/60"
        />
      )}
      {highlight && (
        <p className="mb-4 text-xs font-semibold tracking-wide text-primary">{highlight}</p>
      )}
      <div className="mb-6 flex items-center justify-between">
        <Pill live={live}>{pill}</Pill>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <h3 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {lede}
      </p>

      <PointList points={points} />

      <div className="mt-auto pt-8">
        <p className="mb-4 text-xs text-muted-foreground">{priceLine}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {closedLabel ? (
            <span className="inline-flex items-center justify-center rounded-full border border-border px-6 py-3 text-sm font-medium text-muted-foreground">
              {closedLabel}
            </span>
          ) : (
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryButton}
            >
              {cta.label}
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
          {learnMore.plain ? (
            <a href={learnMore.href} className={textLink}>
              {learnMore.label}
              <span aria-hidden>→</span>
            </a>
          ) : (
            <Link href={learnMore.href} className={textLink}>
              {learnMore.label}
              <span aria-hidden>→</span>
            </Link>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * One of the launch page's 1.0 vs 2.0 takes (The Director's Cut, public/headswap-pro/pro2/, take 06): the same photo and
 * the same new head (a daylight headshot), one run on each model, no retouching. Chosen because the difference shows at
 * thumbnail size.
 */
function HeadSwapProComparePair() {
  const pics = [
    { src: "/headswap-pro/pro2/light2_v1.webp", label: "Pro 1.0", note: "the teal light washes out on the new face" },
    { src: "/headswap-pro/pro2/light2_v2.webp", label: "Pro 2.0", note: "the face takes the teal light, like the hand" },
  ];
  return (
    <Link href={HEADSWAP_PRO_COMPARE_URL} className="group mt-5 block" aria-label="See Nano HeadSwap Pro 1.0 vs 2.0 on the same photos">
      <div className="grid grid-cols-2 gap-2">
        {pics.map((p) => (
          <figure key={p.label} className="overflow-hidden rounded-xl border border-border/60 bg-muted/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.src}
              alt={`Studio portrait under teal and red lights with a new head made by Nano HeadSwap ${p.label}: ${p.note}`}
              width={1200}
              height={1500}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-auto w-full object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <figcaption className="px-2.5 py-2 text-[11px] leading-snug text-muted-foreground">
              <span className="font-semibold text-foreground">{p.label}</span> · {p.note}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Same photo, same new head from a daylight headshot, one run each, no retouching.</p>
    </Link>
  );
}

/** One saved FaceSwap Pro run on a group photo, before and after. */
function FaceSwapProPair() {
  return (
    <Link href={FACESWAP_PRO_PATH} className="group mt-5 block" aria-label="See more FaceSwap Pro examples">
      <div className="grid grid-cols-2 gap-2">
        {[
          { src: "/faceswap-pro/media/beige4_in.webp", label: "Your photo", alt: "Four people in beige clothes" },
          { src: "/faceswap-pro/media/beige4_out.webp", label: "FaceSwap Pro 1.0", alt: "The same photo with new faces made by FaceSwap Pro" },
        ].map((p) => (
          <figure key={p.src} className="overflow-hidden rounded-xl border border-border/60 bg-muted/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} width={1600} height={1067} loading="lazy" decoding="async" className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
            <figcaption className="px-2.5 py-2 text-[11px] font-semibold leading-snug text-foreground">{p.label}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">One run, no retouching.</p>
    </Link>
  );
}

/** The paid desktop bundle: one wide card under the two online products. */
function ProSpotlight() {
  const pr = facestudioProPrice();
  return (
    <div className="glass-strong rounded-3xl border border-primary/10 p-6 sm:p-8 md:p-10">
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center md:gap-12">
        <div>
          <div className="mb-5">
            <Pill>Desktop · Windows and Mac</Pill>
          </div>
          <h3 className="mb-2 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Nano FaceStudio Pro 1.2
          </h3>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            The full local bundle: seven face-editing tools on the same
            diffusion identity stack, every model running on your own GPU.
            Buy once, keep it for good. New in 1.2: batch face swap and a
            native Apple Silicon Mac version.{" "}
            <Link href="/apps/nano-facestudio-pro-1-2" className="text-primary underline-offset-4 hover:underline">
              What&apos;s new in 1.2
            </Link>
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PRO_POINTS.map((point) => (
              <div key={point} className="flex items-start gap-3 text-sm text-foreground">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Check className="h-3 w-3 text-primary" />
                </span>
                {point}
              </div>
            ))}
          </div>
        </div>

        <div className="md:border-l md:border-border md:pl-12">
          <div className="mb-1 flex items-baseline gap-2">
            <span className="text-5xl font-bold tracking-tight text-foreground">
              ${pr.price}
            </span>
            {pr.sale && (
              <span className="text-lg text-muted-foreground line-through">
                ${pr.regular}
              </span>
            )}
          </div>
          <p className="mb-6 text-xs text-muted-foreground">
            {pr.sale ? (
              <>
                Black Friday price until {pr.endsLabel} · one-time · Windows and Mac ·{" "}
                <Link href="/black-friday" className="text-primary underline-offset-4 hover:underline">
                  All offers
                </Link>
              </>
            ) : (
              "One-time · Windows and Mac"
            )}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/download#nano-facestudio-pro" className={primaryButton}>
              Buy for Windows or Mac
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/apps/nano-facestudio-pro" className={textLink}>
              See the feature tour
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Demos that are not online: one quiet line each, nothing to click. */
function ComingSoon() {
  return (
    <div className="mt-8">
      <p className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
        Also in the works
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {SOON.map(({ title, description, icon: Icon, offline, href }) => {
          const body = (
            <>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{title}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {offline ? "Coming soon" : "Live"}
                  </span>
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {description}
                </span>
              </span>
            </>
          );
          const cls =
            "flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card/40 px-4 py-3";
          return offline ? (
            <div key={title} className={cls}>
              {body}
            </div>
          ) : (
            <a
              key={title}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${cls} transition-colors hover:border-primary/30`}
            >
              {body}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function FeedbackBlock({
  isLoggedIn,
  existingVote,
  onSubmit,
}: {
  isLoggedIn: boolean;
  existingVote: Vote | null;
  onSubmit: (vote: Vote) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState<Vote | null>(null);

  async function handle(vote: Vote) {
    if (existingVote || submitting) return;
    setSubmitting(vote);
    try {
      await onSubmit(vote);
    } finally {
      setSubmitting(null);
    }
  }

  if (!isLoggedIn) return null;

  if (existingVote) {
    return (
      <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
        {existingVote === "like" ? (
          <ThumbsUp className="h-3.5 w-3.5 text-primary" />
        ) : (
          <ThumbsDown className="h-3.5 w-3.5" />
        )}
        {existingVote === "like"
          ? "Thanks for the thumbs up. We'll keep building."
          : "Thanks for the honest feedback. We're working on it."}
      </p>
    );
  }

  const vote =
    "flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="mt-5 flex items-center gap-3">
      <p className="shrink-0 text-xs text-muted-foreground">Tried it?</p>
      <button
        type="button"
        onClick={() => handle("like")}
        disabled={!!submitting}
        aria-label="Like this demo"
        className={vote}
      >
        <ThumbsUp className="h-3.5 w-3.5" />
        {submitting === "like" ? "Saving..." : "Like"}
      </button>
      <button
        type="button"
        onClick={() => handle("dislike")}
        disabled={!!submitting}
        aria-label="Dislike this demo"
        className={vote}
      >
        <ThumbsDown className="h-3.5 w-3.5" />
        {submitting === "dislike" ? "Saving..." : "Dislike"}
      </button>
    </div>
  );
}

/** SpotEdit is for a different reader from the swaps above: someone who has to be able to trust the rest of the photo. */
function SpotEditSpotlight() {
  return (
    <div className="glass-strong grid gap-8 overflow-hidden rounded-3xl border border-primary/10 p-6 sm:p-10 md:grid-cols-2 md:items-center">
      <div>
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">For retouchers and designers</p>
        <h3 className="mb-3 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Only the spot you name changes.
        </h3>
        <p className="mb-6 text-pretty text-muted-foreground">
          Everything outside the edit is kept from your original, and {SPOTEDIT2_NAME} shows you the area it changed. Your
          photo comes back at its original size, up to {SPOTEDIT2_MAX_MP} MP. {SPOTEDIT1_NAME}, which keeps every other pixel
          identical in a lossless PNG, is still there.
        </p>
        <Link href={SPOTEDIT2_PATH} className={textLink}>
          See {SPOTEDIT2_NAME}
          <span aria-hidden>→</span>
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { src: SPOTEDIT_PROOF.before, label: "Original" },
          { src: SPOTEDIT_PROOF.after, label: "Result" },
          { src: SPOTEDIT_PROOF.diff, label: "Changed pixels" },
        ].map((p) => (
          <figure key={p.label}>
            <NextImage
              src={p.src}
              alt={`${p.label}: ${SPOTEDIT_PROOF.prompt}`}
              width={SPOTEDIT_PROOF.width}
              height={SPOTEDIT_PROOF.height}
              unoptimized
              className="h-auto w-full rounded-xl"
            />
            <figcaption className="mt-2 text-center text-xs text-muted-foreground">{p.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function AnnouncementSection() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [votes, setVotes] = useState<Record<string, Vote>>({});

  const refreshVotes = useCallback(async () => {
    try {
      const res = await fetch("/api/feedback", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { votes?: Record<string, Vote> };
      setVotes(data.votes ?? {});
    } catch {
      // best-effort: ignore network errors
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    // getSession() reads the stored session (and refreshes it only when it has expired); getUser() would
    // send a request to the Auth server on every homepage view of every signed-in visitor. This flag only
    // decides which buttons to show: every API route re-checks who the caller is on the server.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session?.user);
      if (session?.user) void refreshVotes();
    });
  }, [refreshVotes]);

  const submitVote = useCallback(
    async (demoId: string, vote: Vote) => {
      try {
        const res = await fetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ demo_id: demoId, vote }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          status?: string;
        };

        if (res.ok) {
          setVotes((prev) => ({ ...prev, [demoId]: vote }));
          toast.success(
            vote === "like" ? "Thanks for the thumbs up!" : "Thanks for the feedback."
          );
          return;
        }

        if (res.status === 409) {
          toast.error(data.error ?? "You've already voted for this demo.");
          await refreshVotes();
          return;
        }
        if (res.status === 401) {
          toast.error("Please sign in to submit feedback.");
          return;
        }
        toast.error(data.error ?? "Could not save feedback. Please try again.");
      } catch {
        toast.error("Network error. Please try again.");
      }
    },
    [refreshVotes]
  );

  return (
    <section id="announcement" className="relative scroll-mt-24 px-6 py-24">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <div className="absolute -bottom-1/4 left-1/4 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 max-w-3xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">
            Try it now
          </p>
          <h2 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Start creating in your browser.
          </h2>
          <p className="max-w-2xl text-pretty text-lg text-muted-foreground">
            Face swap, head swap, video and photo editing on NanoPocket&apos;s GPUs.
            No install, no subscription, and free credits to get you started.
          </p>
          <Link href="/docs" className={`mt-4 ${textLink}`}>
            Specifications for every tool
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ProductCard
            icon={UserRoundCog}
            pill="New"
            live
            highlight="New model: version 2.0"
            title={HEADSWAP_PRO_LATEST_NAME}
            lede="Put any head in any photo, portrait or group shot. Version 2.0 keeps more of the face you cast and takes on the light of your scene."
            points={HEADSWAP_PRO_POINTS}
            priceLine={`${HEADSWAP_PRO_CREDITS_PER_IMAGE} credits per image (per person in a group swap), the same as 1.0 · new accounts start with free credits · a failed swap costs nothing`}
            cta={{ href: HEADSWAP_PRO_TOOL_URL, label: "Try Nano HeadSwap Pro 2.0" }}
            learnMore={{ href: HEADSWAP_PRO_COMPARE_URL, label: "See 1.0 vs 2.0" }}
          >
            <HeadSwapProComparePair />
          </ProductCard>

          <ProductCard
            icon={ScanFace}
            pill="New"
            live
            highlight="New model: version 1.0"
            title={FACESWAP_PRO_LATEST_NAME}
            lede="A new face in the same photo. The hair, the pose, the light and whatever is in front of the face stay as they were."
            points={FACESWAP_PRO_POINTS}
            priceLine={`${FACESWAP_PRO_CREDITS_PER_FACE} credits for each face in each result · new accounts start with free credits · a face that could not be swapped costs nothing`}
            cta={{ href: FACESWAP_PRO_TOOL_URL, label: "Try FaceSwap Pro 1.0" }}
            learnMore={{ href: FACESWAP_PRO_PATH, label: "See examples" }}
          >
            <FaceSwapProPair />
          </ProductCard>

          <ProductCard
            icon={Wand2}
            pill="New"
            live
            highlight="Full-resolution retouching"
            title={SPOTEDIT2_NAME}
            lede="Describe the change, or show it with a reference picture, and most edits come back in about 10 seconds at your photo's full size: face edits, try-on and reference-based edits."
            points={SPOTEDIT2_POINTS}
            priceLine={`From ${SPOTEDIT2_CREDITS_FROM} credits per edit, by photo size · a failed edit costs nothing`}
            cta={{ href: SPOTEDIT2_LAUNCH, label: "Open the editor" }}
            learnMore={{ href: SPOTEDIT2_PATH, label: "Learn more" }}
          />

          <ProductCard
            icon={Video}
            pill={FACESTUDIO_V_TAG}
            live
            highlight={`Version ${FACESTUDIO_V_VERSION}`}
            title={FACESTUDIO_V_NAME}
            lede={FACESTUDIO_V_TAGLINE}
            points={FACESTUDIO_V_POINTS}
            priceLine="Paid in credits, priced before you start · new accounts start with free credits · top up once to remove the watermark"
            cta={{ href: FACESTUDIO_V_LAUNCH, label: "Try Video FaceSwap 2.5 Online" }}
            learnMore={{ href: FACESTUDIO_V_DEMO, label: "Learn more", plain: true }}
          />

          <div className="md:col-span-2">
          <ProductCard
            icon={ScanFace}
            pill="Live"
            live
            title="Nano FaceStudio Online"
            lede="Our earlier face swap, with one free swap every day. Swap faces, or a whole head, at the full resolution you upload."
            points={FACESTUDIO_POINTS}
            priceLine={`${FACE_SWAP_CREDITS} credits per face`}
            cta={{ href: demoRedirectPath("image"), label: "Try Nano FaceStudio Online" }}
            learnMore={{ href: "/face-studio", label: "Learn more" }}
          >
            <FeedbackBlock
              isLoggedIn={isLoggedIn}
              existingVote={votes[FACESTUDIO_ID] ?? null}
              onSubmit={(vote) => submitVote(FACESTUDIO_ID, vote)}
            />
          </ProductCard>
          </div>
        </div>

        <div className="mt-6">
          <SpotEditSpotlight />
        </div>

        <div className="mt-6">
          <ProSpotlight />
        </div>

        <ComingSoon />
      </div>
    </section>
  );
}
