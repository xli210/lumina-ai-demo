"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE, FACESTUDIO_V_LAUNCH, FACESTUDIO_V_VERSION } from "@/lib/facestudio-v";
import { FACESWAP_PRO_MAX_PEOPLE, FACESWAP_PRO_NAME, FACESWAP_PRO_PATH, FACESWAP_PRO_TOOL_URL, FACESWAP_PRO_VERSION } from "@/lib/faceswap-pro";
import { HEADSWAP_PRO_COMPARE_URL, HEADSWAP_PRO_LATEST_NAME, HEADSWAP_PRO_NAME, HEADSWAP_PRO_TAGLINE, HEADSWAP_PRO_TOOL_URL } from "@/lib/headswap-pro";
import { SPOTEDIT2_LAUNCH, SPOTEDIT2_NAME, SPOTEDIT2_PATH } from "@/lib/spotedit2";
import { NEO_SALE_END } from "./neo-sale-badge";
import { WhatsNewLine } from "./whats-new-line";
import { ChristmasHomeLine } from "./christmas-draw-link";
import { NewYearHomeLine } from "./new-year-line";
import {
  ArrowRight,
  Download,
  Play,
  Sparkles,
  UserRoundCog,
  Video,
  Wand2,
} from "lucide-react";
import { FreeOfferStrip } from "./free-offer-strip";
import { ToolRow } from "./tool-row";

interface HeroSlide {
  src: string;
  /** A lighter file for phones and narrow windows. Slides that have one get their `src` set after the page loads. */
  srcSmall?: string;
  type: "image" | "video";
  alt: string;
  prompt: string;
  model: string;
  tag: string;
  poster?: string;
  /** Slide with its own left-aligned copy instead of the shared headline. */
  feature?: "neo" | "facestudio-v" | "faceswap-pro" | "headswap-pro" | "spotedit";
}

const demoSlides: HeroSlide[] = [
  {
    src: "/videos/hero-neo.mp4",
    srcSmall: "/videos/hero-neo-sm.mp4",
    poster: "/videos/hero-neo-poster.jpg",
    type: "video",
    alt: "Neo, NanoPocket's new video model: a cyan line sweeps across five clips and leaves behind the face of the person in the reference photo, a bar, rain, neon, a studio close-up and a face to camera",
    prompt: "Neo: the face drawn again from your photo in every frame. Stock footage and photos",
    model: "Neo",
    tag: "Video Face Swap",
    feature: "neo",
  },
  // Second, while Nano FaceSwap Pro 1.0 is new (2026-12-22): the five women from the top of /faceswap-pro with their five new faces, then four examples, each beside the photo of its new face. The first slide stays a video face swap.
  {
    src: "/videos/hero-faceswap-pro.mp4",
    srcSmall: "/videos/hero-faceswap-pro-sm.mp4",
    poster: "/videos/hero-faceswap-pro-poster.webp",
    type: "video",
    alt: "Nano FaceSwap Pro 1.0 film: a line sweeps across five women in one photo and each gets the new face shown beside them; then a line sweeps across four portraits, a strand of hair over the mouth, hair blown across the face, a close-up and a hand on the chin, and each takes the face in the photo beside it. Captions: multi-face, in front of the face, hair across the face, close-up, hands and pose",
    prompt: "FaceSwap Pro: the new face from the photo on the right, hair and light as shot. Examples from the FaceSwap Pro page",
    model: FACESWAP_PRO_NAME,
    tag: "Photo Face Swap",
    feature: "faceswap-pro",
  },
  // Then HeadSwap Pro, new 2026-12-04; the first slide stays a video face swap, which is what buyers pay for.
  {
    src: "/headswap-pro/hero-posters.mp4",
    srcSmall: "/headswap-pro/hero-posters-sm.mp4",
    poster: "/headswap-pro/hero-posters-poster.webp",
    type: "video",
    alt: "Nano HeadSwap Pro launch film: one face is placed into film posters, one person and then several faces in the same poster",
    prompt: "HeadSwap Pro: one face, any poster. From the launch film",
    model: HEADSWAP_PRO_NAME,
    tag: "Photo Head Swap",
    feature: "headswap-pro",
  },
  {
    src: "/videos/hero-headswap-2-5.mp4?v=2",
    srcSmall: "/videos/hero-headswap-2-5-sm.mp4?v=2",
    poster: "/videos/hero-headswap-2-5-poster.jpg?v=2",
    type: "video",
    alt: "Video FaceSwap 2.5 Online: a line sweeps across three stage performers and each one's whole head, hair included, is replaced with the one in the reference photo, everything else as filmed",
    prompt: "Video head swap: the whole head replaced, the rest as filmed. AI-generated test render on stock footage",
    model: FACESTUDIO_V_NAME,
    tag: "Video Face Swap",
    feature: "facestudio-v",
  },
  {
    src: "/videos/hero-spotedit.mp4",
    srcSmall: "/videos/hero-spotedit-sm.mp4",
    poster: "/videos/hero-spotedit-poster.jpg",
    type: "video",
    alt: "SpotEdit reel: a line of light sweeps across real photos and each named edit appears behind it, blurry guests cleared from a wedding, a man removed from a group, a T-shirt turned into a suit, braces removed",
    prompt: `${SPOTEDIT2_NAME}: only the spot you name changes, now in seconds`,
    model: SPOTEDIT2_NAME,
    tag: "Photo Retouching",
    feature: "spotedit",
  },
  {
    src: "/videos/hero-faceswap.mp4",
    type: "video",
    alt: "Nano FaceStudio Pro — diffusion face swap demo (3600×1800)",
    prompt:
      "GAN and diffusion models — running locally on your GPU",
    model: "Nano FaceStudio Pro",
    tag: "AI Face Swap",
  },
  {
    src: "/videos/hero-1.mp4",
    type: "video",
    alt: "AI-generated cinematic video — ultra-realistic 4K",
    prompt: "Ultra-realistic cinematic scene, dramatic depth of field, 4k",
    model: "Nano VideoGen",
    tag: "AI Video",
  },
  {
    src: "/images/showcase/hero-2.jpg",
    type: "image",
    alt: "AI-enhanced portrait with vivid detail and clarity",
    prompt: "High-fidelity portrait with AI sharpening and color enhancement, 4k",
    model: "Nano ImageEnh",
    tag: "AI Enhancement",
  },
  {
    src: "/videos/hero-2.mp4",
    type: "video",
    alt: "AI-generated creative video — cinematic motion",
    prompt: "Creative cinematic motion with fluid camera work, atmospheric lighting",
    model: "Nano VideoGen",
    tag: "AI Video",
  },
  {
    src: "/images/showcase/hero-4.jpg",
    type: "image",
    alt: "AI-generated creative artwork",
    prompt: "Creative digital artwork with rich detail and vibrant composition, 4k",
    model: "Nano ImageEdit",
    tag: "AI Generation",
  },
];

const IMAGE_DURATION = 5000;

export function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const feature = demoSlides[activeSlide].feature;
  // Neo's launch offer line, checked in the browser so it goes away by itself when the offer ends.
  const [saleOn, setSaleOn] = useState(false);
  useEffect(() => setSaleOn(Date.now() < NEO_SALE_END), []);

  // Pick the file for this screen before the first play: phones get the lighter one.
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 899px)").matches;
    demoSlides.forEach((slide, i) => {
      const v = videoRefs.current[i];
      if (!v || !slide.srcSmall) return;
      v.src = narrow ? slide.srcSmall : slide.src;
      v.load();
    });
  }, []);


  const advance = useCallback(() => {
    setActiveSlide((s) => (s + 1) % demoSlides.length);
    setProgress(0);
  }, []);

  useEffect(() => {
    const slide = demoSlides[activeSlide];
    // Only the playing slide and the one after it load; the rest show their poster until
    // then. Browsers were buffering every slide's video on arrival, several megabytes for
    // visitors who never see them.
    const next = videoRefs.current[(activeSlide + 1) % demoSlides.length];
    const warmNext = () => {
      if (next && next.preload !== "auto") {
        next.preload = "auto";
        if (next.readyState === 0) next.load();
      }
    };
    // A clip left playing after a click on another dot would end later and move the carousel on by itself.
    videoRefs.current.forEach((v, j) => {
      if (v && j !== activeSlide && !v.paused) v.pause();
    });
    if (slide.type === "video") {
      const vid = videoRefs.current[activeSlide];
      if (!vid) {
        warmNext();
        return;
      }
      vid.currentTime = 0;
      vid.play().catch(() => {});
      // The next clip starts loading once this one is a third of the way in (or cannot play),
      // so on a phone the clip on screen gets the whole connection first.
      const onTime = () => {
        if (!vid.duration || vid.currentTime >= vid.duration / 3) warmNext();
      };
      vid.addEventListener("timeupdate", onTime);
      vid.addEventListener("error", warmNext);
      const fallback = setTimeout(warmNext, 8000);
      return () => {
        vid.removeEventListener("timeupdate", onTime);
        vid.removeEventListener("error", warmNext);
        clearTimeout(fallback);
      };
    }
    warmNext();

    const tick = 50;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          advance();
          return 0;
        }
        return prev + (tick / IMAGE_DURATION) * 100;
      });
    }, tick);
    return () => clearInterval(timer);
  }, [activeSlide, advance]);

  const handleVideoEnd = useCallback(() => {
    advance();
  }, [advance]);

  const goToSlide = useCallback((i: number) => {
    setActiveSlide(i);
    setProgress(0);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex flex-col items-center overflow-hidden pt-16 sm:pt-20"
    >
      {/* The newest update, one line (replaces the fixed What's new bar, 2026-12-18). */}
      <div className="w-full pt-3">
        <WhatsNewLine />
        <ChristmasHomeLine />
        <NewYearHomeLine />
      </div>
      {/* The free offer, first thing under the navbar (owner, 2026-11-25): the hero below fills a desktop screen. */}
      <div className="w-full pb-4">
        <FreeOfferStrip locale="en" />
      </div>
      {/* The five tools, in the first desktop screen (phones get the same row right after the hero, in app/page.tsx). */}
      <ToolRow locale="en" id="tools" className="hidden w-full pt-0 md:block" />
      <div
        className="relative z-10 w-full opacity-0 animate-fade-in"
        style={{ animationDelay: "0.1s" }}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          {demoSlides.map((slide, i) => (
            <div
              key={slide.src}
              className="absolute inset-0 transition-opacity duration-1000"
              style={{ opacity: activeSlide === i ? 1 : 0 }}
            >
              {slide.type === "video" ? (
                <video
                  ref={(el) => { videoRefs.current[i] = el; }}
                  src={slide.srcSmall ? undefined : slide.src}
                  poster={slide.poster}
                  preload={i === 0 ? "auto" : "none"}
                  muted
                  playsInline
                  onEnded={() => { if (i === activeSlide) handleVideoEnd(); }}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full overflow-hidden">
                  <div
                    className="relative h-full w-full"
                    style={{
                      transform: activeSlide === i ? "scale(1.12)" : "scale(1)",
                      transition: activeSlide === i
                        ? "transform 6s cubic-bezier(0.25, 0, 0.25, 1)"
                        : "none",
                    }}
                  >
                    <Image
                      src={slide.src}
                      alt={slide.alt}
                      fill
                      className="object-cover"
                      priority={i === 0}
                      // Only the slide showing and the one after it load, as with the videos, so it is never blank when it fades in.
                      loading={i === 0 ? undefined : activeSlide === i || (activeSlide + 1) % demoSlides.length === i ? "eager" : "lazy"}
                      sizes="100vw"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}

          <div
            className="absolute inset-0 bg-black/40 transition-opacity duration-1000"
            style={{ opacity: feature ? 0.1 : 1 }}
          />

          {/* Neo, the model behind Best quality: the first slide, left-aligned copy over the clip's darkened left side. On phones the badge, the line and the button. */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center px-6 transition-opacity duration-1000 sm:px-10 lg:px-16"
            style={{ opacity: feature === "neo" ? 1 : 0 }}
            aria-hidden={feature !== "neo"}
          >
            <div className="pointer-events-auto max-w-[52%] sm:max-w-[38%]">
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/50 bg-cyan-300/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-cyan-200 sm:mb-4 sm:text-xs">
                <Sparkles className="h-3 w-3" />
                New video model · Neo
              </p>
              <p className="text-balance text-base font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                Neo. Not swapped. Regenerated.
              </p>
              <p className="mt-3 hidden max-w-md text-sm text-white/80 sm:block md:text-base">
                Our first in-house diffusion video model redraws the face from your photo, frame by frame. Now behind every Best quality video.
              </p>
              {saleOn && (
                <p className="mt-3 hidden text-sm font-semibold text-amber-300 sm:block">Neo launch offer extended: videos cost 30% fewer credits until Dec 4</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                <Link href={`${FACESTUDIO_V_LAUNCH}?m=quality`} tabIndex={feature === "neo" ? 0 : -1}>
                  <Button size="sm" className="gap-1.5 rounded-full bg-white px-4 text-black hover:bg-neutral-100 sm:px-6">
                    Try Neo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  href="/neo"
                  tabIndex={feature === "neo" ? 0 : -1}
                  className="text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:text-sm"
                >
                  Meet Neo
                </Link>
              </div>
            </div>
          </div>

          {/* Left-aligned copy for the Video FaceSwap 2.5 Online clip, the second slide: its left quarter is left empty for this. On phones it keeps only the badge, the first line and the button. */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center px-6 transition-opacity duration-1000 sm:px-10 lg:px-16"
            style={{ opacity: feature === "facestudio-v" ? 1 : 0 }}
            aria-hidden={feature !== "facestudio-v"}
          >
            <div className="pointer-events-auto max-w-[52%] sm:max-w-[30%]">
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-sky-300/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-sky-200 sm:mb-4 sm:text-xs">
                <Video className="h-3 w-3" />
                New
                <span className="hidden sm:inline">{`· Version ${FACESTUDIO_V_VERSION}`}</span>
              </p>
              <p className="text-balance text-base font-bold leading-tight tracking-tight text-white sm:text-2xl md:text-3xl lg:text-4xl">
                Swap a face or the whole head.
                <span className="hidden text-sky-200 sm:block">Leave the rest as filmed.</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                {(
                  <Link href={FACESTUDIO_V_LAUNCH} tabIndex={feature === "facestudio-v" ? 0 : -1}>
                    <Button size="sm" className="gap-1.5 rounded-full bg-white px-4 text-black hover:bg-neutral-100 sm:px-6">
                      <span className="sm:hidden">Try it now</span>
                      <span className="hidden sm:inline">Try Video FaceSwap 2.5 Online</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                <Link
                  href={FACESTUDIO_V_PAGE}
                  tabIndex={feature === "facestudio-v" ? 0 : -1}
                  className="text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:text-sm"
                >
                  See examples
                </Link>
              </div>
            </div>
          </div>

          {/* HeadSwap Pro: the launch film plays full width, so the call to action is a small card in the top-left corner, where it is on screen whatever the window height. On phones the card would cover most of the film, so they get the button below instead. */}
          {/* Nano FaceSwap Pro 1.0: left-aligned copy over the clip's dark left side, like Neo. On phones the badge, the line and the button. */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center px-6 transition-opacity duration-1000 sm:px-10 lg:px-16"
            style={{ opacity: feature === "faceswap-pro" ? 1 : 0 }}
            aria-hidden={feature !== "faceswap-pro"}
          >
            <div className="pointer-events-auto max-w-[34%] sm:max-w-[33%]">
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/50 bg-cyan-300/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-cyan-200 sm:mb-4 sm:text-xs sm:whitespace-nowrap">
                <Sparkles className="h-3 w-3" />
                New model · FaceSwap Pro {FACESWAP_PRO_VERSION}
              </p>
              <p className="text-balance text-base font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                Same photo. New face.
              </p>
              <p className="mt-3 hidden max-w-md text-sm text-white/80 sm:block md:text-base">
                One face or a group of up to {FACESWAP_PRO_MAX_PEOPLE}. Hair, hands and anything in front of the face stay in front, and the light stays as you shot it.
              </p>
              <div className="mt-3 flex items-center gap-4 sm:mt-6">
                <a href={FACESWAP_PRO_TOOL_URL} tabIndex={feature === "faceswap-pro" ? 0 : -1}>
                  <Button size="sm" className="gap-1.5 rounded-full bg-white px-4 text-black hover:bg-neutral-100 sm:px-5">
                    Swap a face
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <Link
                  href={FACESWAP_PRO_PATH}
                  tabIndex={feature === "faceswap-pro" ? 0 : -1}
                  className="hidden text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:inline sm:text-sm"
                >
                  See what it can do
                </Link>
              </div>
            </div>
          </div>

          <div
            className="pointer-events-none absolute left-8 top-8 hidden max-w-[calc(100%-4rem)] transition-opacity duration-1000 sm:flex"
            style={{ opacity: feature === "headswap-pro" ? 1 : 0 }}
            aria-hidden={feature !== "headswap-pro"}
          >
            <div className="pointer-events-auto flex max-w-full flex-col items-start gap-2.5 rounded-2xl border border-white/20 bg-black/55 px-4 py-3 backdrop-blur-md sm:px-5 sm:py-4">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-white sm:text-base">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide">
                  <UserRoundCog className="h-3 w-3" />
                  New model
                </span>
                {HEADSWAP_PRO_LATEST_NAME}
                <span className="font-normal text-white/75">· {HEADSWAP_PRO_TAGLINE}</span>
              </p>
              <p className="max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
                A truer likeness, no seams in group photos, the light of your scene. Same price.
              </p>
              <div className="flex items-center gap-4">
                <a href={HEADSWAP_PRO_TOOL_URL} tabIndex={feature === "headswap-pro" ? 0 : -1}>
                  <Button size="sm" className="gap-1.5 rounded-full bg-white px-4 text-black hover:bg-neutral-100 sm:px-5">
                    Try 2.0 now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <Link
                  href={HEADSWAP_PRO_COMPARE_URL}
                  tabIndex={feature === "headswap-pro" ? 0 : -1}
                  className="text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:text-sm"
                >
                  See 1.0 vs 2.0
                </Link>
              </div>
            </div>
          </div>

          <div
            className="pointer-events-none absolute left-8 top-8 hidden max-w-[calc(100%-4rem)] transition-opacity duration-1000 sm:flex"
            style={{ opacity: feature === "spotedit" ? 1 : 0 }}
            aria-hidden={feature !== "spotedit"}
          >
            <div className="pointer-events-auto flex max-w-md flex-col items-start gap-2.5 rounded-2xl border border-white/20 bg-black/55 px-4 py-3 backdrop-blur-md sm:px-5 sm:py-4">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-white sm:text-base">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide">
                  <Wand2 className="h-3 w-3" />
                  New
                </span>
                {SPOTEDIT2_NAME}
              </p>
              <p className="text-balance text-lg font-bold leading-tight text-white md:text-2xl">
                Edit photos, clothes and faces in seconds. Only the spot you name changes.
              </p>
              <div className="flex items-center gap-4">
                <Link href={SPOTEDIT2_LAUNCH} tabIndex={feature === "spotedit" ? 0 : -1}>
                  <Button size="sm" className="gap-1.5 rounded-full bg-white px-4 text-black hover:bg-neutral-100 sm:px-5">
                    Edit your photo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  href={`${SPOTEDIT2_PATH}#recipes`}
                  tabIndex={feature === "spotedit" ? 0 : -1}
                  className="text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:text-sm"
                >
                  See examples
                </Link>
              </div>
            </div>
          </div>

          <div
            className="absolute left-3 top-3 transition-opacity duration-1000 sm:hidden"
            style={{ opacity: feature === "spotedit" ? 1 : 0, pointerEvents: feature === "spotedit" ? "auto" : "none" }}
            aria-hidden={feature !== "spotedit"}
          >
            <Link
              href={SPOTEDIT2_PATH}
              tabIndex={feature === "spotedit" ? 0 : -1}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-black shadow-lg"
            >
              <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-white">
                New
              </span>
              Try {SPOTEDIT2_NAME}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Phones: one small button in the bottom-left corner, above the slide dots. */}
          <div
            className="absolute bottom-7 left-3 transition-opacity duration-1000 sm:hidden"
            style={{ opacity: feature === "headswap-pro" ? 1 : 0, pointerEvents: feature === "headswap-pro" ? "auto" : "none" }}
            aria-hidden={feature !== "headswap-pro"}
          >
            <a
              href={HEADSWAP_PRO_TOOL_URL}
              tabIndex={feature === "headswap-pro" ? 0 : -1}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-black shadow-lg"
            >
              <span className="rounded-full bg-sky-500 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-white">
                New
              </span>
              Try {HEADSWAP_PRO_LATEST_NAME}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div
            className="absolute inset-0 flex flex-col items-center justify-center px-6 transition-opacity duration-1000"
            style={{ opacity: feature ? 0 : 1, pointerEvents: feature ? "none" : "auto" }}
          >
            <h1 className="mb-4 text-balance sm:mb-6 text-center text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              AI face swap for photos and video
            </h1>
            <p className="mb-7 hidden max-w-2xl text-balance text-center text-sm text-white/85 sm:block sm:text-base md:text-lg">
              Face swap and full-resolution photo retouching in your browser. Free to start: {SIGNUP_GRANT_CREDITS} credits on
              sign-up (email, no card) and {DAILY_FREE_FACE_SWAPS} free photo face swap a day. Or download the desktop apps and run
              everything offline on your own GPU.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Link href="/faceswap-pro">
                <Button
                  size="lg"
                  className="group gap-2 rounded-full bg-white px-8 text-black shadow-lg hover:bg-neutral-100 hover:shadow-xl transition-all"
                >
                  <Play className="h-4 w-4" />
                  Try Face Swap Free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              {/* Phones keep one button: the video is about 211 px tall there, and a second one sat on the slide dots. */}
              <Link href="/image-edit" className="hidden sm:inline-flex">
                <Button
                  variant="outline"
                  size="lg"
                  className="group gap-2 rounded-full px-8 border-white/30 text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all"
                >
                  Edit a Photo with AI
                </Button>
              </Link>
              <Link
                href="/download"
                className="hidden items-center gap-2 text-sm font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:inline-flex"
              >
                <Download className="h-4 w-4" />
                Download desktop apps
              </Link>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <div className="flex items-center justify-center gap-2">
              {demoSlides.map((slide, i) => (
                <button
                  key={`dot-${slide.src}`}
                  type="button"
                  onClick={() => goToSlide(i)}
                  className="group relative h-1 overflow-hidden rounded-full bg-white/20 transition-all"
                  style={{ width: activeSlide === i ? 48 : 12 }}
                  aria-label={`Go to slide ${i + 1}`}
                >
                  {activeSlide === i && (
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-white transition-none"
                      style={{ width: `${demoSlides[activeSlide].type === "video" ? 100 : progress}%` }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
