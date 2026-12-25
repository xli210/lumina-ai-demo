import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PresenterLaunchPage, presenterMetadata } from "../../ai-avatar/launch-page";
import { PR_TRANSLATED, type PrLocale } from "../../ai-avatar/copy";

// The AI Avatar page in the languages it has been translated into (app/ai-avatar/copy.ts). Any other locale 404s.

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ locale: string }>;
}

const isTranslated = (l: string): l is PrLocale => (PR_TRANSLATED as readonly string[]).includes(l);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return isTranslated(locale) ? presenterMetadata(locale) : {};
}

export default async function LocalizedAiPresenterPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isTranslated(locale)) notFound();
  return <PresenterLaunchPage locale={locale} />;
}
