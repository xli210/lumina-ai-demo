"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BeforeAfterSlider } from "./before-after-slider";
import { FaceSwapDemo } from "./demos/face-swap-demo";
import { FacialEditDemo } from "./demos/facial-edit-demo";
import { UpscaleDemo } from "./demos/upscale-demo";
import { EditDemo } from "./demos/edit-demo";
import { StyleTransferDemo } from "./demos/style-transfer-demo";
import { TryonDemo } from "./demos/tryon-demo";
import { VideoGenDemo } from "./demos/videogen-demo";
import { VideoEnhanceDemo } from "./demos/video-enhance-demo";

type FeatureType = "video" | "videoenhance" | "equation" | "carousel" | "magnifier" | "slider" | "grid" | "triplet" | "tryon";

interface Feature {
  id: string;
  title: string;
  subtitle: string;
  type: FeatureType;
  hint: string;
  downloadId: string;
  ctaLabel: string;
}

const features: Feature[] = [
  {
    id: "videogen",
    title: "Video Generation",
    subtitle: "Create cinematic videos with GAN and diffusion models — locally on your GPU",
    type: "video",
    hint: "AI-generated video playing",
    downloadId: "nano-videogen",
    ctaLabel: "Get Nano VideoGen",
  },
  {
    id: "videoenhance",
    title: "Video Enhance",
    subtitle: "Upscale and enhance video quality with AI",
    type: "videoenhance",
    hint: "Click to play before & after",
    downloadId: "nano-videoenhance",
    ctaLabel: "Get Nano VideoEnhance",
  },
  {
    id: "faceswap",
    title: "Face Swap",
    subtitle: "Realistic AI face replacement in photos & videos",
    type: "equation",
    hint: "Hover to see swap result",
    downloadId: "nano-faceswap",
    ctaLabel: "Get Nano FaceSwap",
  },
  {
    id: "facialedit",
    title: "Facial Edit",
    subtitle: "AI-powered retouching & expression editing",
    type: "carousel",
    hint: "Hover each variation",
    downloadId: "nano-facialedit",
    ctaLabel: "Get Nano FacialEdit",
  },
  {
    id: "upscale",
    title: "Image Upscale",
    subtitle: "Enhance resolution & restore old photos with AI",
    type: "magnifier",
    hint: "Move cursor to inspect details",
    downloadId: "nnanoimageenh",
    ctaLabel: "Get Nano ImageEnh",
  },
  {
    id: "colorize",
    title: "Colorize",
    subtitle: "Bring black & white photos to life with AI color",
    type: "slider",
    hint: "Drag the slider to compare",
    downloadId: "nano-imageedit",
    ctaLabel: "Get Nano ImageEdit",
  },
  {
    id: "edit",
    title: "Image Edit",
    subtitle: "Generate images with GAN and diffusion models — local Midjourney alternative",
    type: "grid",
    hint: "Hover to see prompt variations",
    downloadId: "nano-imageedit",
    ctaLabel: "Get Nano ImageEdit",
  },
  {
    id: "style",
    title: "Style Transfer",
    subtitle: "Apply artistic styles to any photo instantly",
    type: "triplet",
    hint: "Hover to apply the style",
    downloadId: "nano-imageedit",
    ctaLabel: "Get Nano ImageEdit",
  },
  {
    id: "tryon",
    title: "Virtual Try-On",
    subtitle: "See how clothes look on you before you buy",
    type: "tryon",
    hint: "Hover the clothing to try it on",
    downloadId: "nano-image-tryon",
    ctaLabel: "Get Nano ImageTryon",
  },
];

function renderDemo(feature: Feature) {
  switch (feature.type) {
    case "video":
      return <VideoGenDemo />;
    case "videoenhance":
      return <VideoEnhanceDemo />;
    case "equation":
      return <FaceSwapDemo />;
    case "carousel":
      return <FacialEditDemo />;
    case "magnifier":
      return <UpscaleDemo />;
    case "slider":
      return (
        <div className="w-full rounded-2xl border border-white/10 shadow-2xl shadow-black/50 overflow-hidden transition-all duration-500 hover:border-white/20 hover:shadow-[0_0_40px_rgba(255,255,255,0.06)]">
          <BeforeAfterSlider
            before="/images/demos/colorize-before.jpg"
            after="/images/demos/colorize-after.jpg"
            alt="Colorize"
            width={1200}
            height={1000}
          />
        </div>
      );
    case "grid":
      return <EditDemo />;
    case "triplet":
      return <StyleTransferDemo />;
    case "tryon":
      return <TryonDemo />;
  }
}

function hintIcon(type: FeatureType) {
  if (type === "slider") {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white/30">
        <path d="M1 7H13M7 1L13 7L7 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "magnifier") {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white/30">
        <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2" />
        <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white/30">
      <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function FeatureShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  // The side dots belong to this section: shown only while it is on screen (they used to sit over the hero and the
  // tool row at the top of the page, labelled with a desktop-app category).
  const showcaseRef = useRef<HTMLElement>(null);
  const [dotsShown, setDotsShown] = useState(false);
  useEffect(() => {
    const el = showcaseRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setDotsShown(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [visibleSet, setVisibleSet] = useState<Set<number>>(new Set());
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sectionRefs.current.forEach((el, i) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveIndex(i); },
        { threshold: 0.5 },
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sectionRefs.current.forEach((el, i) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleSet((prev) => {
              if (prev.has(i)) return prev;
              const next = new Set(prev);
              next.add(i);
              return next;
            });
          }
        },
        { threshold: 0.25 },
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // The background glow drifts with the scroll. It is written straight to the DOM once per
  // frame: keeping it in state re-rendered all eight demos on every scroll event.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const viewH = window.innerHeight;
      sectionRefs.current.forEach((el, i) => {
        const glow = glowRefs.current[i];
        if (!el || !glow) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > viewH) return;
        const progress = (viewH - rect.top) / (viewH + rect.height);
        glow.style.transform = `translateY(${(progress - 0.5) * 60}px)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="showcase-features" ref={showcaseRef} className="relative">
      {/* Sticky nav dots */}
      <div
        className={`fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-300 lg:flex ${
          dotsShown ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!dotsShown}
      >
        {features.map((f, i) => (
          <button
            key={f.id}
            type="button"
            onClick={() => sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth" })}
            className="group relative flex items-center"
            aria-label={`Go to ${f.title}`}
          >
            <span
              className={`absolute right-6 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all duration-500 ${
                activeIndex === i
                  ? "opacity-100 translate-x-0 bg-white/15 backdrop-blur-sm text-white"
                  : "opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 bg-white/10 backdrop-blur-sm text-white/70"
              }`}
            >
              {f.title}
            </span>
            <div
              className={`rounded-full transition-all duration-500 ${
                activeIndex === i
                  ? "h-2.5 w-2.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)] animate-[pulse-dot_3s_ease-in-out_infinite]"
                  : "h-2 w-2 bg-white/30 group-hover:bg-white/60"
              }`}
            />
          </button>
        ))}
      </div>

      {/* Feature sections */}
      {features.map((feature, i) => {
        const isVisible = visibleSet.has(i);
        const fromRight = i % 2 === 0;

        return (
          <div
            key={feature.id}
            ref={(el) => { sectionRefs.current[i] = el; }}
            className="relative flex items-center justify-center overflow-hidden bg-black px-4 py-14 sm:px-6 md:py-20"
          >

            <div className="pointer-events-none absolute inset-0">
              <div
                ref={(el) => { glowRefs.current[i] = el; }}
                className="absolute inset-0 opacity-20 transition-transform duration-100 ease-out will-change-transform"
                style={{
                  background: `radial-gradient(ellipse at ${
                    i % 2 === 0 ? "30% 50%" : "70% 50%"
                  }, hsl(${210 + i * 18}, 60%, 25%) 0%, transparent 70%)`,
                }}
              />
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center gap-6 lg:flex-row lg:gap-12">
              {/* Text side — compact */}
              <div
                className={`flex flex-col items-center text-center lg:w-[28%] lg:items-start lg:text-left ${
                  fromRight ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <span
                  className="mb-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50 transition-all duration-700 ease-out"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(12px)",
                    transitionDelay: "0s",
                  }}
                >
                  {String(i + 1).padStart(2, "0")} / {String(features.length).padStart(2, "0")}
                </span>

                <h2
                  className="mb-3 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl transition-all duration-700 ease-out"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(30px)",
                    transitionDelay: "0.1s",
                  }}
                >
                  {feature.title}
                </h2>

                <p
                  className="max-w-xs text-sm text-white/60 transition-all duration-700 ease-out"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(20px)",
                    transitionDelay: "0.2s",
                  }}
                >
                  {feature.subtitle}
                </p>

                <div
                  className="mt-4 flex items-center gap-2 text-[11px] text-white/30 transition-all duration-700 ease-out"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(12px)",
                    transitionDelay: "0.3s",
                  }}
                >
                  {hintIcon(feature.type)}
                  {feature.hint}
                </div>

                <Link
                  href={`/download#${feature.downloadId}`}
                  scroll={false}
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-medium text-white/80 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/25 hover:text-white"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(12px)",
                    transitionDelay: "0.4s",
                  }}
                >
                  {feature.ctaLabel}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7h8M8 3l3 4-3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </div>

              {/* Demo side — dominant */}
              <div
                className={`flex w-full items-center justify-center lg:w-[72%] transition-all duration-800 ease-out ${
                  fromRight ? "lg:order-2" : "lg:order-1"
                }`}
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible
                    ? "translateX(0) scale(1)"
                    : `translateX(${fromRight ? "40px" : "-40px"}) scale(0.96)`,
                  transitionDelay: "0.15s",
                }}
              >
                {renderDemo(feature)}
              </div>
            </div>

          </div>
        );
      })}
    </section>
  );
}
