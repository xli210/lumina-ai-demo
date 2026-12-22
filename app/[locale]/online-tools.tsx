import Link from "next/link";
import { ArrowRight, CheckCircle2, Clapperboard, ImageIcon, ScanFace, UserRoundCog, Wand2 } from "lucide-react";
import { FACESWAP_PRO_LATEST_NAME, FACESWAP_PRO_PATH } from "@/lib/faceswap-pro";
import { FACESWAP_PRO_CARD } from "@/lib/faceswap-pro-card-copy";
import { TOOL_ROW } from "@/lib/home-tools";
import { getTranslations } from "next-intl/server";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { HEADSWAP_PRO_CREDITS_PER_IMAGE, HEADSWAP_PRO_LATEST_NAME } from "@/lib/headswap-pro";
import { CUT_COPY } from "@/app/headswap-pro/cut-copy";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_PAGE } from "@/lib/facestudio-v";
import { IMAGEEDIT_PRICE_RANGE } from "@/lib/imageedit";
import { SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_CREDITS_MAX, SPOTEDIT2_NAME, SPOTEDIT2_PATH, spotedit2CreditsRangeNow, spotedit2LaunchOn } from "@/lib/spotedit2";
import { SPOTEDIT2_CARD } from "@/lib/spotedit2-card-copy";
import { translatedOrEnglish, type AppLocale } from "@/lib/i18n/locales";

/**
 * The five online tools, as cards, for the translated pages (/<locale>/face-swap and /zh-CN). Words come from
 * the OnlineTools namespace in messages/<locale>.json; names, prices and links come from the same constants the
 * tools bill with. Prices are shown in credits only.
 */

type ToolKey = "faceSwap" | "faceStudio" | "headSwap" | "video" | "imageEdit";

export const PRICE_PARAMS = {
  grant: SIGNUP_GRANT_CREDITS,
  face: FACE_SWAP_CREDITS,
  head: HEAD_SWAP_CREDITS,
  hsp: HEADSWAP_PRO_CREDITS_PER_IMAGE,
  edit: IMAGEEDIT_PRICE_RANGE,
  /** Nano FaceStudio Online's daily free face swaps and the longer side of a free photo, for the watermark note. */
  daily: DAILY_FREE_FACE_SWAPS,
  side: FREE_PHOTO_MAX_SIDE,
};

const accents = {
  faceSwap: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  faceStudio: "border-violet-500/30 bg-violet-500/10 text-violet-500",
  headSwap: "border-sky-500/30 bg-sky-500/10 text-sky-500",
  video: "border-rose-500/30 bg-rose-500/10 text-rose-500",
  imageEdit: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
} as const;

export async function OnlineToolCards({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: "OnlineTools" });
  // Nano HeadSwap Pro 2.0 (2026-12-04): its card takes the "New" word and the description from the launch page's own
  // translations, so the 2.0 words are the same here as on /<locale>/headswap-pro.
  const hs2 = CUT_COPY[locale];
  const tools: { key: ToolKey; name: string; href: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    // FaceSwap Pro 1.0 (2026-12-22): its pages are English only too.
    { key: "faceSwap", name: FACESWAP_PRO_LATEST_NAME, href: FACESWAP_PRO_PATH, Icon: ScanFace },
    { key: "faceStudio", name: FACE_STUDIO_NAME, href: translatedOrEnglish("/face-studio", locale), Icon: ImageIcon },
    { key: "headSwap", name: HEADSWAP_PRO_LATEST_NAME, href: translatedOrEnglish("/headswap-pro", locale), Icon: UserRoundCog },
    { key: "video", name: FACESTUDIO_V_NAME, href: translatedOrEnglish(FACESTUDIO_V_PAGE, locale), Icon: Clapperboard },
    // SpotEdit 2.0 (2026-12-16) took the photo edit card from 1.0; its page is English only, so every language links there.
    { key: "imageEdit", name: SPOTEDIT2_NAME, href: SPOTEDIT2_PATH, Icon: Wand2 },
  ];
  const fsp = FACESWAP_PRO_CARD[locale];
  const fspRow = TOOL_ROW[locale].cards.photoFace;
  const se2 = SPOTEDIT2_CARD[locale];
  const se2Now = spotedit2CreditsRangeNow();
  const se2Price = spotedit2LaunchOn()
    ? se2.launchPrice
        .replace("{from}", String(se2Now.from))
        .replace("{max}", String(se2Now.max))
        .replace("{rfrom}", String(SPOTEDIT2_CREDITS_FROM))
        .replace("{rmax}", String(SPOTEDIT2_CREDITS_MAX))
    : se2.price.replace("{from}", String(SPOTEDIT2_CREDITS_FROM)).replace("{max}", String(SPOTEDIT2_CREDITS_MAX));

  return (
    <div>
      <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t("heading")}</h2>
      <p className="mb-8 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t("intro", PRICE_PARAMS)}</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {tools.map(({ key, name, href, Icon }) => (
          <div key={key} className={`flex flex-col rounded-2xl border border-border/60 bg-background/60 p-6 ${key === "faceSwap" ? "md:col-span-2" : ""}`}>
            <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${accents[key]}`}>
              <Icon className="h-5 w-5" />
            </div>
            {(key === "faceSwap" || key === "headSwap" || key === "imageEdit") && (
              <p className="mb-2 inline-flex w-fit self-start items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-500">
                {key === "faceSwap" ? fsp.badge : key === "headSwap" ? hs2.eyebrow.split(" · ")[0] : se2.badge}
              </p>
            )}
            <h3 className="mb-2 text-lg font-bold text-foreground">{name}</h3>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{key === "faceSwap" ? fspRow.line : key === "headSwap" ? hs2.heroLine : key === "imageEdit" ? se2.blurb : t(`${key}.blurb`)}</p>
            <ul className="mb-4 space-y-2 text-sm text-muted-foreground">
              {([1, 2, 3] as const).map((n) => (
                <li key={n} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{key === "faceSwap" ? fsp.bullets[n - 1] : key === "imageEdit" ? se2.bullets[n - 1] : t(`${key}.bullet${n}`)}</span>
                </li>
              ))}
            </ul>
            <p className="mb-5 text-sm font-medium text-foreground">{key === "faceSwap" ? fspRow.price : key === "imageEdit" ? se2Price : t(`${key}.price`, PRICE_PARAMS)}</p>
            {key === "faceSwap" && fsp.englishOnly && <p className="-mt-3 mb-5 text-xs text-muted-foreground">{fsp.englishOnly}</p>}
            {key === "imageEdit" && se2.englishOnly && <p className="-mt-3 mb-5 text-xs text-muted-foreground">{se2.englishOnly}</p>}
            <Link href={href} className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline">
              {t("openCta")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">{se2.watermarkNote} {t("englishNote")}</p>
    </div>
  );
}
