import type { Metadata } from "next";
import { hreflangAlternates, TRANSLATED_PAGES } from "@/lib/i18n/locales";
import { blackFridayCopy } from "@/lib/black-friday-copy";
import { BlackFridayPage } from "./black-friday-page";
import { BLACK_FRIDAY_ENDS_AT } from "@/lib/black-friday";
import { googleNoindexAfter } from "@/lib/google-noindex";

const BASE = "https://nanopocket.ai";
const c = blackFridayCopy("en");

/** Re-rendered every 10 minutes, so each offer leaves the page soon after it ends. */
export const revalidate = 600;

// After the sale the page only says the offers ended: Google drops it then (the URL is kept for next year).
export function generateMetadata(): Metadata {
  return {
  ...googleNoindexAfter(BLACK_FRIDAY_ENDS_AT),
  title: { absolute: `${c.pageTitle} | NanoPocket` },
  description: c.pageDescription,
  alternates: { canonical: "/black-friday", languages: hreflangAlternates(BASE, "/black-friday", TRANSLATED_PAGES["/black-friday"]) },
  openGraph: { type: "website", url: `${BASE}/black-friday`, title: c.pageTitle, description: c.pageDescription },
  };
}

export default function BlackFriday() {
  return <BlackFridayPage c={c} href={(path) => path} />;
}
