"use client";

import { trackEvent } from "@/lib/analytics";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";
import { tr, type Strings } from "@/lib/i18n/strings";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Download,
  CheckCircle2,
  ImagePlus,
  Video,
  ScanFace,
  ArrowLeftRight,
  Monitor,
  Apple,
  ShoppingCart,
  Key,
  Copy,
  Check,
  Loader2,
  Clock,
  AlertTriangle,
  Wand2,
  Shirt,
  Sparkles,
  ArrowRight,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import { BLACK_FRIDAY_ENDS_LABEL, BLACK_FRIDAY_LAST_DAY } from "@/lib/black-friday";
import { HELD_DOWNLOADS } from "@/lib/download-holds";

interface PlatformDownload {
  platform: string;
  icon: LucideIcon;
  fileName: string;
  downloadUrl: string;
  size: string;
}

interface AppInfo {
  id: string;
  productId: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  version: string;
  gradient: string;
  shadowColor: string;
  badge?: string;
  /** Optional link to a dedicated marketing/Pro page for this app */
  proPageHref?: string;
  /** Short call-to-action label for the Pro page link, e.g. "What's new in 3.0" */
  proPageLabel?: string;
  /** A second link, to the paid video app, on the free app that also does video. */
  videoPageHref?: string;
  videoPageLabel?: string;
  /** What the latest version changed, told on the card itself; each line goes through the page's translations. */
  whatsNew?: { title: string; paragraphs: string[] };
  platforms: PlatformDownload[];
}

interface LicenseInfo {
  license_key: string;
  is_trial: boolean;
  trial_ends_at: string | null;
}

const apps: AppInfo[] = [
  {
    id: "nano-facestudio-pro",
    productId: "nano-facestudio-pro",
    name: "Nano FaceStudio Pro",
    tagline: "AI Face Studio — 7 tools in one desktop app, now with batch swap and a Mac version",
    description:
      "Face swap, mask edit, expression editing, face vivid restoration, 2×/3×/4× upscale, light adjust, and crop — one unified desktop studio, every model running on your GPU. Multi-face swap up to 16 faces per image using GAN and diffusion models. Version 1.2 adds batch face swap and a native Apple Silicon Mac app. On a photo with one person, Head Swap replaces the whole head, hair included.",
    icon: Palette,
    version: "1.2.0",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "New",
    proPageHref: "/apps/nano-facestudio-pro-1-2",
    proPageLabel: "What's new in 1.2",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoFaceStudio-Pro-Setup-1.2.0.exe",
        downloadUrl: "/api/downloads/NanoFaceStudio-Pro-Setup-1.2.0.exe",
        size: "100.6 MB",
      },
      {
        platform: "macOS (Apple Silicon)",
        icon: Apple,
        fileName: "NanoFaceStudio-Pro-1.2.0-arm64.dmg",
        downloadUrl: "/api/downloads/NanoFaceStudio-Pro-1.2.0-arm64.dmg",
        size: "116.3 MB",
      },
    ],
  },
  {
    id: "nano-facestudio-v-pro",
    productId: "nano-facestudio-v-pro",
    name: "Nano FaceStudio V Pro",
    tagline: "Video face swap on your own GPU",
    description:
      "Swap a person's face in a video, enhance it, or lip-sync it, in Fast or Best quality with 1080p or 4K MP4 output and the original sound kept. Everything runs locally on Windows with an NVIDIA RTX GPU; the first start downloads about 14.6 GB.",
    icon: Video,
    version: "1.0.3",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "New",
    proPageHref: "/apps/nano-facestudio-v-pro",
    proPageLabel: "See what it does",
    whatsNew: {
      title: "What's new in 1.0.3",
      paragraphs: [
        "Face swaps look more like your photo. In earlier versions the swapped face kept too much of the original person's eyes, face shape and skin, so results could look like the person in the video rather than the person in your photo.",
        "1.0.3 keeps the identity from your photo and only blends the skin tone at the edge of the face, so the swap matches the video's lighting. Eyes stay sharp and the mouth still follows speech.",
        "How to update: download 1.0.3 from this page and install it over your current version. Your license, settings and videos are kept, and the first start downloads only a small update (about 3 MB). The app does not update itself yet, so you need to install 1.0.3 yourself to get the change.",
      ],
    },
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoFaceStudio-V-Pro-Setup-1.0.3.exe",
        downloadUrl: "/api/downloads/NanoFaceStudio-V-Pro-Setup-1.0.3.exe",
        size: "189.0 MB",
      },
    ],
  },
  {
    id: "nano-facialedit",
    productId: "nano-facialedit",
    name: "Nano FacialEdit",
    tagline: "AI Facial Editing & Enhancement",
    description:
      "Retouch, enhance, and transform facial features with AI. Supports face swap, expression editing, and portrait retouching — all running 100% locally on your GPU.",
    icon: ScanFace,
    version: "1.0.3",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Free",
    proPageHref: "/apps/nano-facestudio-pro",
    proPageLabel: "Want diffusion quality and 7 tools? See Nano FaceStudio Pro",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoFacialEdit-1.0.3-release.exe",
        downloadUrl: "/api/downloads/NanoFacialEdit-1.0.3-release.exe",
        size: "2.8 MB",
      },
    ],
  },
  {
    id: "nano-faceswap",
    productId: "nano-faceswap",
    name: "Nano FaceSwap",
    tagline: "AI Face Swap",
    description:
      "Swap faces in photos and videos with realistic AI-powered results. Fast, private, and running 100% locally on your GPU.",
    icon: ArrowLeftRight,
    version: "1.0.6",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Free",
    proPageHref: "/apps/nano-facestudio-pro",
    proPageLabel: "Want diffusion quality and 7 tools? See Nano FaceStudio Pro",
    videoPageHref: "/apps/nano-facestudio-v-pro",
    videoPageLabel: "For video: Best quality, lip sync and a 50-video queue in Nano FaceStudio V Pro",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoFaceSwap-1.0.6-release.exe",
        downloadUrl: "/api/downloads/NanoFaceSwap-1.0.6-release.exe",
        size: "7.3 MB",
      },
    ],
  },
  {
    id: "nano-image-tryon",
    productId: "nano-image-tryon",
    name: "Nano ImageTryon",
    tagline: "AI Virtual Try-On",
    description:
      "See how clothes look on you before you buy. AI-powered virtual try-on with photo-realistic results — running 100% locally on your GPU.",
    icon: Shirt,
    version: "1.0.1",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Free",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoImageTryon-1.0.1-release.exe",
        downloadUrl: "/api/downloads/NanoImageTryon-1.0.1-release.exe",
        size: "3.2 MB",
      },
    ],
  },
  {
    id: "nano-imageedit",
    productId: "nano-imageedit",
    name: "Nano ImageEdit",
    tagline: "AI Image Generation & Editing",
    description:
      "Generate and edit stunning images from text prompts with Nano ImageEdit. Supports text-to-image and image-to-image, running 100% locally on your GPU.",
    icon: ImagePlus,
    version: "1.0.6",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Pro",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoImageEdit-1.0.6-release.exe",
        downloadUrl: "/api/downloads/NanoImageEdit-1.0.6-release.exe",
        size: "3.1 MB",
      },
    ],
  },
  {
    id: "nano-videoenhance",
    productId: "nano-videoenhance",
    name: "Nano VideoEnhance",
    tagline: "AI Video Enhancement",
    description:
      "Upscale, stabilize, and enhance video quality with AI. Improve resolution, reduce noise, and sharpen details — all running 100% locally on your GPU.",
    icon: Wand2,
    version: "1.0.5",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Pro",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoVideoEnhance-1.0.5-release.zip",
        downloadUrl: "/api/downloads/NanoVideoEnhance-1.0.5-release.zip",
        size: "9.1 MB",
      },
    ],
  },
  {
    id: "nnanoimageenh",
    productId: "nnanoimageenh",
    name: "Nano ImageEnh Pro",
    tagline: "AI Image Enhancement — Pro",
    description:
      "Upscale, denoise, and restore images with AI. Now featuring a smooth Electron desktop app, native Apple Silicon support (M2–M5), batch processing, and crop + background matting — all running 100% locally on your GPU.",
    icon: Sparkles,
    version: "3.0.0",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Pro",
    proPageHref: "/apps/nano-imageenh-pro",
    proPageLabel: "What's new in 3.0",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoImageEnh-3.0.0-windows.zip",
        downloadUrl: "/api/downloads/NanoImageEnh-3.0.0-windows.zip",
        size: "89.2 MB",
      },
      {
        platform: "macOS (Apple Silicon)",
        icon: Apple,
        fileName: "NanoImageEnh-3.0.0-macos.zip",
        downloadUrl: "/api/downloads/NanoImageEnh-3.0.0-macos.zip",
        size: "113.8 MB",
      },
    ],
  },
  {
    id: "nano-videogen",
    productId: "nano-videogen",
    name: "Nano VideoGen",
    tagline: "AI Video Generation",
    description:
      "Create stunning videos from text prompts or images with Nano VideoGen. Supports text-to-video, image-to-video, keyframe interpolation, and camera control LoRAs — all running 100% locally on your GPU.",
    icon: Video,
    version: "1.1.2",
    gradient: "from-primary to-blue-400",
    shadowColor: "shadow-primary/25",
    badge: "Pro",
    platforms: [
      {
        platform: "Windows",
        icon: Monitor,
        fileName: "NanoVideoGen-1.1.2-release.zip",
        downloadUrl: "/api/downloads/NanoVideoGen-1.1.2-release.zip",
        size: "2.2 MB",
      },
    ],
  },
];

function getDaysRemaining(trialEndsAt: string): number {
  const now = new Date();
  const end = new Date(trialEndsAt);
  const diff = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function AppCards({ strings, locale }: { strings: Strings; locale: AppLocale }) {
  const t = (text: string, values?: Record<string, string | number>) => tr(strings, text, values);
  const [claimingApp, setClaimingApp] = useState<string | null>(null);
  const [licenseData, setLicenseData] = useState<Record<string, LicenseInfo>>(
    {}
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingLicenses, setLoadingLicenses] = useState(true);
  // The page is public; a signed-out visitor is asked to sign in when they go to get or buy an app.
  const [signedOut, setSignedOut] = useState(false);

  // Load existing licenses on mount so they survive page refreshes
  const loadExistingLicenses = useCallback(async () => {
    try {
      const res = await fetch("/api/license/my-licenses");
      setSignedOut(res.status === 401);
      if (res.ok) {
        const data = await res.json();
        if (data.licenses) {
          setLicenseData(data.licenses);
        }
      }
    } catch {
      // Silently fail — user can still claim manually
    } finally {
      setLoadingLicenses(false);
    }
  }, []);

  useEffect(() => {
    loadExistingLicenses();
  }, [loadExistingLicenses]);

  useEffect(() => {
    if (loadingLicenses) return;
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const timeout = setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(timeout);
  }, [loadingLicenses]);

  function sendToSignIn(next: string) {
    window.location.href = `/auth/login?next=${encodeURIComponent(next)}`;
  }

  function handleBuy(productId: string) {
    const checkout = `/checkout?product=${productId}`;
    if (signedOut) sendToSignIn(checkout);
    else window.location.href = checkout;
  }

  async function handleGetLicense(appId: string) {
    setClaimingApp(appId);
    setErrors((prev) => ({ ...prev, [appId]: "" }));

    try {
      const res = await fetch("/api/license/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: appId }),
      });

      if (res.status === 401) {
        sendToSignIn(`/download#${appId}`);
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setErrors((prev) => ({
          ...prev,
          [appId]: data.error || t("Failed to claim license"),
        }));
        return;
      }

      trackEvent("generate_lead", {
        lead_source: "license_claim",
        product_id: appId,
        is_trial: data.is_trial ?? false,
        currency: "USD",
        value: 0,
      });
      setLicenseData((prev) => ({
        ...prev,
        [appId]: {
          license_key: data.license_key,
          is_trial: data.is_trial ?? false,
          trial_ends_at: data.trial_ends_at ?? null,
        },
      }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        [appId]: t("Network error. Please try again."),
      }));
    } finally {
      setClaimingApp(null);
    }
  }

  async function handleCopyKey(appId: string) {
    const key = licenseData[appId]?.license_key;
    if (!key) return;
    await navigator.clipboard.writeText(key);
    setCopiedKey(appId);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  function handleDownload(appId: string, platform: PlatformDownload) {
    const key = `${appId}-${platform.platform}`;
    setDownloading(key);
    window.location.href = platform.downloadUrl;
    setTimeout(() => setDownloading(null), 3000);
  }

  function getProduct(productId: string) {
    return PRODUCTS.find((p) => p.id === productId);
  }

  function formatPrice(priceInCents: number) {
    if (priceInCents === 0) return t("Free");
    return `$${(priceInCents / 100).toFixed(2)}`;
  }

  return (
    <section className="relative px-6 pb-16">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-8">
          {apps.map((app) => {
            const Icon = app.icon;
            const product = getProduct(app.productId);
            const price = product?.priceInCents ?? 0;
            const trialDays = product?.trialDays ?? 0;
            const licInfo = licenseData[app.id];
            const hasLicense = !!licInfo;
            const isTrial = licInfo?.is_trial ?? false;
            const trialEndsAt = licInfo?.trial_ends_at;
            const daysRemaining = trialEndsAt
              ? getDaysRemaining(trialEndsAt)
              : 0;
            const trialExpired = isTrial && daysRemaining <= 0;
            const isClaiming = claimingApp === app.id;
            const error = errors[app.id];
            // A "paid" product that supports trial
            const isPaidWithTrial = price > 0 && trialDays > 0;

            return (
              <div
                id={app.id}
                key={app.id}
                className="glass-strong rounded-3xl p-8 md:p-10 border border-border/50 transition-all duration-300 hover:border-primary/20 scroll-mt-24"
              >
                {/* App Header */}
                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between mb-6">
                  <div className="flex items-start gap-5">
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${app.gradient} text-white shadow-lg ${app.shadowColor}`}
                    >
                      <Icon className="h-8 w-8" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-1">
                        <h3 className="text-2xl font-bold text-foreground">
                          {app.name}
                        </h3>
                        {app.badge && (
                          <span
                            className={`rounded-full px-3 py-0.5 text-xs font-medium ${
                              app.badge === "Pro"
                                ? "bg-amber-500/10 text-amber-500"
                                : "bg-primary/10 text-primary"
                            }`}
                          >
                            {t(app.badge)}
                          </span>
                        )}
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                          v{app.version}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-primary mb-1">
                        {t(app.tagline)}
                      </p>
                      <p className="text-muted-foreground max-w-xl">
                        {t(app.description)}
                      </p>
                      {app.whatsNew && (
                        <div className="mt-3 max-w-xl rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-sm leading-relaxed text-muted-foreground">
                          <p className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                            <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                            {t(app.whatsNew.title)}
                          </p>
                          {app.whatsNew.paragraphs.map((p) => (
                            <p key={p} className="mt-1.5">{t(p)}</p>
                          ))}
                        </div>
                      )}
                      {app.proPageHref && (
                        <Link
                          href={translatedOrEnglish(app.proPageHref, locale)}
                          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2 transition-all"
                        >
                          {t(app.proPageLabel ?? "Learn more")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      {app.videoPageHref && app.videoPageLabel && (
                        <Link
                          href={translatedOrEnglish(app.videoPageHref, locale)}
                          className="mt-2 flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2 transition-all"
                        >
                          {t(app.videoPageLabel)}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                  {/* Price Badge */}
                  <div className="shrink-0 text-right">
                    <div
                      className={`inline-block rounded-2xl px-5 py-2 ${
                        price === 0
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {product?.originalPriceInCents &&
                        product.originalPriceInCents > price && (
                          <span className="mr-2 text-base font-medium line-through opacity-60">
                            {formatPrice(product.originalPriceInCents)}
                          </span>
                        )}
                      <span className="text-2xl font-bold">
                        {formatPrice(price)}
                      </span>
                      {price > 0 && (
                        <span className="block text-xs opacity-75">
                          {t("one-time")}
                        </span>
                      )}
                    </div>
                    {isPaidWithTrial && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t("{days}-day free trial", { days: trialDays })}
                      </p>
                    )}
                    {product?.originalPriceInCents &&
                      product.originalPriceInCents > price &&
                      product.promoValidUntil && (
                        <p className="mt-1 text-xs font-medium text-amber-500">
                          {product.promoKind === "sale"
                            ? t("Black Friday price through {date} · regular {price}", { date: product.promoValidUntil === BLACK_FRIDAY_LAST_DAY ? BLACK_FRIDAY_ENDS_LABEL : product.promoValidUntil, price: formatPrice(product.originalPriceInCents) })
                            : t("Launch price through {date} · then {price}", { date: product.promoValidUntil === BLACK_FRIDAY_LAST_DAY ? BLACK_FRIDAY_ENDS_LABEL : product.promoValidUntil, price: formatPrice(product.originalPriceInCents) })}
                        </p>
                      )}
                  </div>
                </div>

                {/* Licences still loading: the card itself is already on the page for visitors and search engines */}
                {loadingLicenses && (
                  <div className="flex justify-center border-t border-border/50 py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}

                {/* License Key Section — no license yet */}
                {!loadingLicenses && !hasLicense && (
                  <div className="border-t border-border/50 pt-6 mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex-1">
                        {isPaidWithTrial ? (
                          <>
                            <p className="text-sm font-medium text-foreground mb-1">
                              {t("Start your {days}-day free trial", { days: trialDays })}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("Try the full app for free. No payment required upfront. Purchase anytime to keep using after the trial.")}
                            </p>
                          </>
                        ) : price === 0 ? (
                          <>
                            <p className="text-sm font-medium text-foreground mb-1">
                              {t("Get your free activation license")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("Each license activates on 1 machine. You'll receive a license key to activate the app.")}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-foreground mb-1">
                              {t("Purchase to get your activation license")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("Each license activates on 1 machine. You'll receive a license key to activate the app.")}
                            </p>
                          </>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        {isPaidWithTrial ? (
                          <>
                            <Button
                              className={`gap-2 rounded-full px-8 bg-gradient-to-r ${app.gradient} text-white border-0 hover:opacity-90 shadow-md ${app.shadowColor}`}
                              onClick={() => handleGetLicense(app.id)}
                              disabled={isClaiming}
                            >
                              {isClaiming ? (
                                <>
                                  <Key className="h-4 w-4 animate-spin" />
                                  {t("Starting...")}
                                </>
                              ) : (
                                <>
                                  <Clock className="h-4 w-4" />
                                  {t("Start Free Trial")}
                                </>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              className="gap-2 rounded-full px-6"
                              onClick={() => handleBuy(app.productId)}
                            >
                              <ShoppingCart className="h-4 w-4" />
                              {t("Buy — {price}", { price: formatPrice(price) })}
                            </Button>
                          </>
                        ) : price === 0 ? (
                          <Button
                            className={`gap-2 rounded-full px-8 bg-gradient-to-r ${app.gradient} text-white border-0 hover:opacity-90 shadow-md ${app.shadowColor}`}
                            onClick={() => handleGetLicense(app.id)}
                            disabled={isClaiming}
                          >
                            {isClaiming ? (
                              <>
                                <Key className="h-4 w-4 animate-spin" />
                                {t("Generating...")}
                              </>
                            ) : (
                              <>
                                <Key className="h-4 w-4" />
                                {t("Get Free License")}
                              </>
                            )}
                          </Button>
                        ) : (
                          <Button
                            className={`gap-2 rounded-full px-8 bg-gradient-to-r ${app.gradient} text-white border-0 hover:opacity-90 shadow-md ${app.shadowColor}`}
                            onClick={() => handleBuy(app.productId)}
                          >
                            <ShoppingCart className="h-4 w-4" />
                            {t("Purchase — {price}", { price: formatPrice(price) })}
                          </Button>
                        )}
                      </div>
                    </div>
                    {error && (
                      <p className="mt-3 text-sm text-red-500">{error}</p>
                    )}
                  </div>
                )}

                {/* License active — trial (not expired) */}
                {hasLicense && isTrial && !trialExpired && (
                  <div className="border-t border-border/50 pt-6 mb-6">
                    <div className="rounded-2xl bg-amber-500/5 border border-amber-500/20 p-5">
                      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Clock className="h-5 w-5 text-amber-500" />
                          <span className="text-sm font-semibold text-amber-500">
                            {daysRemaining === 1 ? t("Free Trial — 1 day remaining") : t("Free Trial — {n} days remaining", { n: daysRemaining })}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          className="gap-1.5 rounded-full px-5 bg-gradient-to-r from-primary to-blue-400 text-white border-0 hover:opacity-90"
                          onClick={() => handleBuy(app.productId)}
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {t("Upgrade — {price}", { price: formatPrice(price) })}
                        </Button>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground mb-1">
                            {t("Your Trial License Key (save this!)")}
                          </p>
                          <code className="text-lg font-mono font-bold tracking-wider text-foreground">
                            {licInfo.license_key}
                          </code>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5 rounded-full shrink-0"
                          onClick={() => handleCopyKey(app.id)}
                        >
                          {copiedKey === app.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              {t("Copied!")}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              {t("Copy Key")}
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        {t("Enter this key in the app after installation. Purchase anytime to keep using after the trial ends.")}
                      </p>
                    </div>
                  </div>
                )}

                {/* License — trial expired */}
                {hasLicense && trialExpired && (
                  <div className="border-t border-border/50 pt-6 mb-6">
                    <div className="rounded-2xl bg-red-500/5 border border-red-500/20 p-5">
                      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                          <span className="text-sm font-semibold text-red-500">
                            {t("Trial Expired")}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          className="gap-1.5 rounded-full px-6 bg-gradient-to-r from-primary to-blue-400 text-white border-0 hover:opacity-90 shadow-md"
                          onClick={() => handleBuy(app.productId)}
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {t("Purchase — {price}", { price: formatPrice(price) })}
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {t("Your {days}-day free trial has ended. Purchase a full license to continue using {name}. Your existing license key will be upgraded automatically.", { days: trialDays, name: app.name })}
                      </p>
                    </div>
                  </div>
                )}

                {/* License active — permanent (free or purchased) */}
                {hasLicense && !isTrial && (
                  <div className="border-t border-border/50 pt-6 mb-6">
                    <div className="rounded-2xl bg-emerald-500/5 border border-emerald-500/20 p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        <span className="text-sm font-semibold text-emerald-500">
                          {price > 0
                            ? t("Licensed — Full Version")
                            : t("License Activated")}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground mb-1">
                            {t("Your License Key (save this!)")}
                          </p>
                          <code className="text-lg font-mono font-bold tracking-wider text-foreground">
                            {licInfo.license_key}
                          </code>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5 rounded-full shrink-0"
                          onClick={() => handleCopyKey(app.id)}
                        >
                          {copiedKey === app.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              {t("Copied!")}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              {t("Copy Key")}
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        {t("Enter this key in the app after installation to activate it on your machine.")}
                      </p>
                    </div>
                  </div>
                )}

                {/* Platform Downloads — visible if license exists and not trial-expired */}
                {hasLicense && !trialExpired && (
                  <div className="border-t border-border/50 pt-6">
                    <p className="mb-4 text-sm font-medium text-muted-foreground">
                      {t("Download for your platform")}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {app.platforms.map((platform) => {
                        const PlatformIcon = platform.icon;
                        const downloadKey = `${app.id}-${platform.platform}`;
                        const isDownloading = downloading === downloadKey;
                        const heldReason = Object.prototype.hasOwnProperty.call(HELD_DOWNLOADS, platform.fileName)
                          ? HELD_DOWNLOADS[platform.fileName]
                          : null;

                        return (
                          <div
                            key={platform.platform}
                            className="group flex items-center justify-between gap-4 rounded-2xl glass px-5 py-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground">
                                <PlatformIcon className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-foreground">
                                  {platform.platform}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {platform.size} · {platform.fileName}
                                </p>
                              </div>
                            </div>
                            {heldReason ? (
                              <div className="max-w-[16rem] text-right">
                                <p className="text-sm font-semibold text-amber-600">{t("Temporarily unavailable")}</p>
                                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{heldReason}</p>
                              </div>
                            ) : (
                            <Button
                              size="sm"
                              className={`gap-1.5 rounded-full px-5 shrink-0 transition-all bg-gradient-to-r ${app.gradient} text-white border-0 hover:opacity-90 shadow-md ${app.shadowColor}`}
                              onClick={() => handleDownload(app.id, platform)}
                              disabled={isDownloading}
                            >
                              {isDownloading ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 animate-pulse" />
                                  {t("Done")}
                                </>
                              ) : (
                                <>
                                  <Download className="h-4 w-4" />
                                  {t("Download")}
                                </>
                              )}
                            </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
