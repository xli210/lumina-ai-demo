import { ArrowRight } from "lucide-react";
import { FACESWAP_PRO_PILL } from "@/lib/faceswap-pro-card-copy";
import { FACESWAP_PRO_PATH, FACESWAP_PRO_VERSION } from "@/lib/faceswap-pro";
import type { AppLocale } from "@/lib/i18n/locales";

/** The way from the earlier face swap's pages (/face-swap, /face-studio and their translations) to FaceSwap Pro's page. */
export function FaceSwapProPill({ locale = "en", dark = false }: { locale?: AppLocale; dark?: boolean }) {
  const c = FACESWAP_PRO_PILL[locale] ?? FACESWAP_PRO_PILL.en;
  return (
    <a
      href={FACESWAP_PRO_PATH}
      className={`group mb-6 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border px-4 py-2.5 text-sm transition-colors ${
        dark ? "border-white/25 bg-white/10 text-white hover:bg-white/20" : "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/20"
      }`}
    >
      <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{c.badge}</span>
      <strong className="font-semibold">FaceSwap Pro {FACESWAP_PRO_VERSION}</strong>
      <span className={dark ? "text-white/75" : "text-muted-foreground"}>{c.line}</span>
      <span className="inline-flex items-center gap-1 font-semibold">
        {c.go} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </a>
  );
}
