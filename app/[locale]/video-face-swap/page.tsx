import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { VideoFaceSwapPage, videoFaceSwapMetadata } from "../../components/video-face-swap-page";
import { VIDEO_FACE_SWAP_LANGS, type VideoFaceSwapLang } from "@/lib/video-face-swap-copy";

/** Only the languages in TRANSLATED_PAGES["/video-face-swap"] have this page; other locales 404 rather than show English. */

interface PageProps {
  params: Promise<{ locale: string }>;
}

function videoFaceSwapLang(locale: string): Exclude<VideoFaceSwapLang, "en"> | null {
  return locale !== "en" && (VIDEO_FACE_SWAP_LANGS as readonly string[]).includes(locale) ? (locale as Exclude<VideoFaceSwapLang, "en">) : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const lang = videoFaceSwapLang(locale);
  return lang ? videoFaceSwapMetadata(lang) : {};
}

export default async function LocalizedVideoFaceSwapPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = videoFaceSwapLang(locale);
  if (!lang) notFound();
  setRequestLocale(locale);
  return <VideoFaceSwapPage lang={lang} />;
}
