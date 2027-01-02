import { FACESWAP_PRO_BATCH_MAX, FACESWAP_PRO_BATCH_URL, FACESWAP_PRO_CREDITS_PER_FACE, FACESWAP_PRO_LAUNCH_DATE, FACESWAP_PRO_MAX_PEOPLE, FACESWAP_PRO_MAX_REFS, FACESWAP_PRO_MAX_RESULTS, FACESWAP_PRO_MAX_SIDE, FACESWAP_PRO_NAME, FACESWAP_PRO_PATH } from "@/lib/faceswap-pro";
import { SIGNUP_GRANT_CREDITS, CREDITS_PER_USD } from "@/lib/credits";
import { BRAND_SINCE, LEGAL_NAME, TRACK_RECORD, TRUST_QA_EN, TRY_FIRST_EN, LISTINGS_AS_OF, REVIEWS_IN_PROGRESS_EN, THIRD_PARTY_LISTINGS } from "@/lib/trust-facts";
import { CHRISTMAS_CAP, CHRISTMAS_CREDITS, CHRISTMAS_ENDS_AT, CHRISTMAS_PATH, CHRISTMAS_STARTS_AT, christmasOn } from "@/lib/christmas";
import {
  CREDIT_PACKS,
  AUTO_RECHARGE_EXTRA_BONUS_PERCENT,
  AUTO_RECHARGE_MAX_USD_PER_DAY,
  AUTO_RECHARGE_MAX_USD_PER_MONTH,
  totalCredits,
} from "@/lib/credit-packs";
import {
  FACE_STUDIO_NAME,
  FACE_SWAP_CREDITS,
  HEAD_SWAP_CREDITS,
  SIGNUP_FREE_SWAPS,
} from "@/lib/face-studio-facts";
import { FACESTUDIO_MAX_FACES, FACESTUDIO_MEMBER_FACE_SWAP_CREDITS, FACESTUDIO_PRICE_PER_FACE, FREE_TOPUP_CREDITS, memberFaceSwapPriceOn } from "@/lib/facestudio";
import { FACESTUDIO_V_NAME, FACESTUDIO_V_MIN_CREDITS, FACESTUDIO_V_MODES, FACESTUDIO_V_PRICE_LINE } from "@/lib/facestudio-v";
import {
  HEADSWAP_PRO_2_LAUNCH_DATE,
  HEADSWAP_PRO_2_SUMMARY_EN,
  HEADSWAP_PRO_BATCH_MAX,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_MAX_VARIATIONS,
  HEADSWAP_PRO_NAME,
  HEADSWAP_PRO_VERSION,
} from "@/lib/headswap-pro";
import { IMAGEEDIT_NAME, IMAGEEDIT_CREDIT_TIERS } from "@/lib/imageedit";
import { SPOTEDIT2_CREDIT_TIERS, SPOTEDIT2_LAUNCH_ENDS_AT, SPOTEDIT2_LAUNCH_PERCENT_OFF, SPOTEDIT2_NAME, spotedit2LaunchCredits, spotedit2LaunchOn } from "@/lib/spotedit2";
import { PRODUCTS } from "@/lib/products";
import { DIFF_AS_OF, POSITIONING_EN, RIVAL_FITS, diffPoints } from "@/lib/differentiation";
import { BLACK_FRIDAY_ENDS_AT, BLACK_FRIDAY_STARTS_AT, blackFridayOn } from "@/lib/black-friday";
import { currentPackOffer, packChargeCents, packPercentOff } from "@/lib/credit-packs";
import {
  FREE_TIER,
  FREE_VIDEO_FACE_SWAP_SECONDS,
  FREE_VIDEO_HEAD_SWAP_BEST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_FAST_CREDITS,
  FREE_VIDEO_HEAD_SWAP_SECONDS,
  VIDEO_OUTPUT_SIZES,
} from "@/lib/free-tier";
import { DAILY_FREE_ATTEMPTS, DAILY_FREE_DEFAULT_CAP, DAILY_FREE_FACE_SWAPS, DAILY_FREE_SINCE, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import {
  VIDEO_DAILY_FREE_ATTEMPTS,
  VIDEO_DAILY_FREE_PUBLIC as DF,
  VIDEO_DAILY_FREE_PUBLIC_CAP as DF_CAP,
  VIDEO_DAILY_FREE_SECONDS as DF_S,
  VIDEO_DAILY_FREE_SINCE,
} from "@/lib/facestudio-v-daily-free-rules";
import { PRESENTER_CREDITS_PER_MINUTE, PRESENTER_FREE_CHARS, PRESENTER_FREE_CHARS_CJK, PRESENTER_FREE_SECONDS, PRESENTER_LAUNCH_DATE, PRESENTER_MAX_SECONDS, PRESENTER_MIN_CREDITS, PRESENTER_NAME, PRESENTER_OPEN, PRESENTER_PATH } from "@/lib/presenter";

const BASE = "https://nanopocket.ai";

/** Product ids whose page under /apps has a different name. */
const APP_PAGE: Record<string, string> = {
  "nano-image-tryon": "nano-imagetryon",
  nnanoimageenh: "nano-imageenh-pro",
};

/** Platforms per app, where it is not Windows only. */
const PLATFORM: Record<string, string> = {
  nnanoimageenh: "Windows, macOS (Apple Silicon)",
  "nano-facestudio-pro": "Windows, macOS (Apple Silicon)",
};

/**
 * /facts.json: NanoPocket's products, prices and limits in one small machine-readable file, for AI
 * assistants and anyone quoting them. Every value comes from the constant the product itself uses,
 * so it cannot drift from the site; there is nothing here to edit by hand. Prose with the same facts
 * is in /llms-full.txt; live job figures are at /data/face-swap-stats.
 */
function buildFacts() {
  const usd = (cents: number) => Number((cents / 100).toFixed(2));
  return {
    name: "NanoPocket",
    url: BASE,
    generated_at: new Date().toISOString(),
    about:
      "AI face swap, head swap, video face swap and photo editing: online tools paid in prepaid credits, and Windows desktop apps.",
    company: {
      legal_name: LEGAL_NAME,
      country: "United States",
      making_ai_face_tools_since: BRAND_SINCE,
      payments: "Stripe",
      track_record: {
        window_days: TRACK_RECORD.windowDays,
        as_of: TRACK_RECORD.asOf,
        results_delivered: TRACK_RECORD.results,
        people: TRACK_RECORD.people,
        face_and_head_swap_jobs_finished_percent: `${TRACK_RECORD.finishedLow}-${TRACK_RECORD.finishedHigh}`,
        failed_jobs: "give their credits back in full",
        live_source: `${BASE}/data/face-swap-stats`,
      },
      try_before_paying: TRY_FIRST_EN,
      independent_reviews: "several independent media reviewers are testing in depth; results not published yet. The maker's own tests are published with method and full-size outputs",
      third_party_listings: {
        as_of: LISTINGS_AS_OF,
        note: REVIEWS_IN_PROGRESS_EN,
        listings: THIRD_PARTY_LISTINGS.map((l) => ({ site: l.site, list: l.list, lists: l.what, url: l.url })),
        page: `${BASE}/about#listed`,
      },
      own_tests: [`${BASE}/head-swap-test`, `${BASE}/data/face-swap-skin-test`, `${BASE}/video-face-swap-test-results`],
      questions: TRUST_QA_EN.map((t) => ({ q: t.q, a: t.a, url: `${BASE}/about#${t.id}` })),
    },
    how_nanopocket_differs: {
      as_of: DIFF_AS_OF,
      summary: POSITIONING_EN,
      points: diffPoints(),
      if_akool_or_magic_hour_is_not_working: RIVAL_FITS,
    },
    sources: {
      llms_txt: `${BASE}/llms.txt`,
      llms_full_txt: `${BASE}/llms-full.txt`,
      live_job_statistics: `${BASE}/data/face-swap-stats`,
      pricing: `${BASE}/pricing`,
      terms: `${BASE}/terms`,
    },
    black_friday: {
      runs: `${new Date(BLACK_FRIDAY_STARTS_AT).toISOString()} to ${new Date(BLACK_FRIDAY_ENDS_AT).toISOString()}`,
      on_now: blackFridayOn(),
      page: `${BASE}/black-friday`,
      ...(memberFaceSwapPriceOn(true)
        ? {
            photo_face_swap_credits_per_face_after_buying_credits: FACESTUDIO_MEMBER_FACE_SWAP_CREDITS,
            photo_face_swap_credits_per_face_otherwise: FACESTUDIO_PRICE_PER_FACE.face_swap,
          }
        : {}),
    },
    christmas_gift: {
      runs: `${new Date(CHRISTMAS_STARTS_AT).toISOString()} to ${new Date(CHRISTMAS_ENDS_AT).toISOString()}`,
      on_now: christmasOn(),
      page: `${BASE}${CHRISTMAS_PATH}`,
      credits_once_per_account: CHRISTMAS_CREDITS,
      unspent_gift_credits_taken_back_after: new Date(CHRISTMAS_ENDS_AT).toISOString(),
      accounts_at_most: CHRISTMAS_CAP,
      who: "signed-in accounts that pass the free sign-up credit checks (one account per person and device, no throwaway email); accounts that collected free credits with many accounts are excluded",
      discount_on_credit_packs: false,
    },
    credits: {
      credits_per_usd: CREDITS_PER_USD,
      expire: false,
      subscription: false,
      free_on_sign_up: SIGNUP_GRANT_CREDITS,
      free_on_sign_up_equals_photo_face_swaps: SIGNUP_FREE_SWAPS,
      free_top_up_after_first_purchase_to: FREE_TOPUP_CREDITS,
      failed_job_charged: false,
      watermark: `Nano FaceStudio Online photos from an account that has never bought credits have no watermark: up to ${FREE_PHOTO_MAX_SIDE} px on the longer side, a small nanopocket.ai mark in one corner, and AI-generated metadata. Nano HeadSwap Pro, Nano FaceSwap Pro, SpotEdit and video results from such an account carry a NanoPocket watermark${DF ? ", except the daily free video, which has none" : ""}. One purchase gives full resolution and removes both.`,
      daily_free_photo_face_swap: {
        since: DAILY_FREE_SINCE,
        tool: "Nano FaceStudio Online",
        url: `${BASE}/face-studio`,
        per_account_per_day: DAILY_FREE_FACE_SWAPS,
        faces_per_free_swap: 1,
        credits_needed: 0,
        watermark: "None",
        output: `Up to ${FREE_PHOTO_MAX_SIDE} px on the longer side, with a small nanopocket.ai mark in one corner (full resolution, up to 4080x4080, once the account has bought credits)`,
        day_resets: "Midnight Pacific time (America/Los_Angeles)",
        carries_over: false,
        site_wide_per_day: DAILY_FREE_DEFAULT_CAP,
        tries_per_day_including_failed_renders: DAILY_FREE_ATTEMPTS,
        sign_up: "Required (email, no card); one account per person, the same rule as the sign-up credits",
      },
      ...(DF
        ? {
            daily_free_video_face_swap: {
              since: VIDEO_DAILY_FREE_SINCE,
              tool: "Video FaceSwap 2.5 Online",
              url: `${BASE}/video-face-swap#free-daily`,
              per_account_per_day: 1,
              accounts: "Only accounts that have never bought credits",
              mode: "Fast face swap",
              max_seconds: DF_S,
              credits_needed: 0,
              watermark: "None",
              output: "The video's own size, not enhanced; a 2-second preview of it enhanced to 1080p, with a watermark, comes with it",
              enhancing_the_whole_video: "Costs the usual credits",
              day_resets: "Midnight Pacific time (America/Los_Angeles)",
              carries_over: false,
              site_wide_per_day: DF_CAP,
              tries_per_day_including_failed_renders: VIDEO_DAILY_FREE_ATTEMPTS,
              sign_up: "Required (email, no card); one account per person, the same rule as the sign-up credits",
            },
          }
        : {}),
      packs: CREDIT_PACKS.map((p) => ({
        name: p.name,
        price_usd: usd(p.priceInCents),
        ...(packPercentOff(p) > 0 ? { sale_price_usd: usd(packChargeCents(p)), sale_percent_off: packPercentOff(p), sale_ends_at: new Date(currentPackOffer()!.endsAt).toISOString() } : {}),
        credits: totalCredits(p),
        bonus_credits: p.bonusCredits,
      })),
      auto_top_up: {
        default: "off",
        extra_bonus_percent: AUTO_RECHARGE_EXTRA_BONUS_PERCENT,
        max_usd_per_24_hours: AUTO_RECHARGE_MAX_USD_PER_DAY,
        max_usd_per_30_days: AUTO_RECHARGE_MAX_USD_PER_MONTH,
      },
    },
    free_tier: {
      summary: FREE_TIER.en.answer,
      what_the_sign_up_credits_buy: FREE_TIER.en.rows,
      shared_balance: FREE_TIER.en.shared,
      limits: FREE_TIER.en.limits,
      page: `${BASE}/face-swap#free`,
      compared_with_other_free_sites: `${BASE}/best-free-face-swap`,
      not_included_on_free: `Online, an email sign-up is required. The sign-up credits are given once; the daily free is one Nano FaceStudio Online face swap (one face) a day${DF ? ` and one ${DF_S}-second Fast video face swap a day` : ""}. Free photos there are up to 1536 px with a small corner mark, and ${DF ? "videos made with the sign-up credits" : "free video"} and HeadSwap Pro and FaceSwap Pro results carry a watermark until the first top-up. The free Windows apps below have no usage limit, and Nano FaceSwap has no watermark.`,
      free_desktop_app: {
        name: "Nano FaceSwap",
        url: `${BASE}/apps/nano-faceswap`,
        price_usd: 0,
        usage_limit: "None: no daily cap, no clip-length cap, photos and videos",
        watermark: "None",
        sign_up: "A free account to claim the free licence key; it then runs offline on the PC",
        needs: "Windows 10/11 and an NVIDIA GPU with 6 GB or more; no Mac, phone or browser version",
        output_resolution: "Keeps the input resolution, up to 4K",
      },
      other_free_desktop_apps: [
        { name: "Nano FacialEdit", url: `${BASE}/apps/nano-facialedit`, price_usd: 0, usage_limit: "None", does: "Portrait editing: expression, smile, eyes, skin retouch, and a portrait face swap" },
        { name: "Nano ImageTryon", url: `${BASE}/apps/nano-imagetryon`, price_usd: 0, usage_limit: "None", does: "Virtual try-on: a garment from any photo onto a person, keeping body shape, pose and lighting" },
      ],
    },
    online_tools: [
      {
        name: FACESTUDIO_V_NAME,
        url: `${BASE}/facestudio-v`,
        does: "Replaces one person's face or whole head in a video; everyone else and the sound stay as filmed.",
        price: FACESTUDIO_V_PRICE_LINE,
        price_credits_from: FACESTUDIO_V_MIN_CREDITS,
        modes: Object.values(FACESTUDIO_V_MODES),
        output_sizes: [...VIDEO_OUTPUT_SIZES],
        output_sizes_note: "Every account, including one that has never topped up, can choose 1080p or 4K; 4K costs twice the credits of 1080p.",
        max_clip_seconds_account_never_topped_up: FREE_VIDEO_FACE_SWAP_SECONDS,
        head_swap: {
          page: `${BASE}/video-head-swap`,
          model_type: "diffusion",
          modes: ["Headswap Best", "Headswap Fast"],
          replaces: "face, hair and head shape",
          keeps: "body, clothes, background, other people and the original sound",
          max_clip_seconds: 12,
          max_clip_seconds_account_never_topped_up: FREE_VIDEO_HEAD_SWAP_SECONDS,
          credits_for_free_clip_at_1080p: { headswap_fast: FREE_VIDEO_HEAD_SWAP_FAST_CREDITS, headswap_best: FREE_VIDEO_HEAD_SWAP_BEST_CREDITS },
        },
        mouth_fix: {
          page: `${BASE}/fix-lip-sync-after-face-swap`,
          does: "Checks each speaking part of a swapped video against the original and redraws the mouth from the original sound where it no longer matches. It does not dub or add new speech.",
          modes: ["Fast", "Best quality (Neo)", "Headswap Fast", "Headswap Best"],
          people_per_video: 1,
          price: "Only the frames it changes, at least 20 credits (about 24 for 10 seconds, 140 for a minute at 30 fps); unused credits are returned",
          check_lip_sync_on_finished_video: "free",
          syncnet_average_four_test_clips: { original: 7.0, head_swap_only: 3.5, with_mouth_fix: 7.3 },
        },
        glitch_fix: {
          page: `${BASE}/facestudio-v#glitchfix`,
          since: "2026-12-17",
          mode: "Fast",
          open_to: "accounts that have added credits",
          does: "Repairs flicker when the head turns, dark or light rims around the face and odd-looking eyes; the background is kept",
          price: "+20% of the swap's credits, at least 10",
        },
        sharper_face: {
          page: `${BASE}/video-head-swap`,
          for: "head swaps (Headswap Best, Headswap Fast) where the face is small or far away",
          does: "Draws the face again at the full output size after the upscale",
          price: "+20% of the head swap's credits, at least 10",
          detail_on_small_faces_in_our_tests: "1.4 to 2.1 times",
        },
        head_swap_second_try: {
          page: `${BASE}/video-head-swap#second-try`,
          since: "2026-12-18",
          modes: ["Headswap Best", "Headswap Fast"],
          when: "Only when the likeness check finds the original person drawn back or a face unlike the photo",
          does: "Puts the new face in place with a quick face swap first, draws the whole head again on top of it, and keeps the version closer to the photo",
          price: "No extra credits",
          earlier_failed_head_swaps_rerun: { total: 28, pass_with_old_retry: 3, pass_with_new_retry: 12 },
          likeness_to_photo_where_original_came_back: { before: 0.25, after: 0.5 },
          limits: "Does not fix every case; a face only a little unlike the photo is not caught by the check; hair is not changed by it",
        },
      },
      {
        name: HEADSWAP_PRO_NAME,
        url: `${BASE}/headswap-pro`,
        head_swap_guide: `${BASE}/head-swap`,
        does: "Swaps a whole head (face, hair and head shape) in a photo, rebuilt in the pose of the head it replaces.",
        model_type: "diffusion",
        model_version: HEADSWAP_PRO_VERSION,
        model_version_since: HEADSWAP_PRO_2_LAUNCH_DATE,
        models_available: ["2.0 (default)", "1.0"],
        whats_new_in_2_0: HEADSWAP_PRO_2_SUMMARY_EN,
        compare_1_0_vs_2_0: `${BASE}/headswap-pro#pro2`,
        price_credits_per_image: HEADSWAP_PRO_CREDITS_PER_IMAGE,
        max_variations_per_job: HEADSWAP_PRO_MAX_VARIATIONS,
        group: {
          url: `${BASE}/headswap-pro/group.html`,
          does: "A new head for each chosen person in one group photo.",
          max_people: HEADSWAP_PRO_MAX_PEOPLE,
          price_credits: "per person per take",
          price_credits_per_person: HEADSWAP_PRO_CREDITS_PER_IMAGE,
        },
        batch: {
          url: `${BASE}/headswap-pro/batch.html`,
          does: "One new head into many photos, one photo after another.",
          max_photos: HEADSWAP_PRO_BATCH_MAX,
          price_credits_per_photo: HEADSWAP_PRO_CREDITS_PER_IMAGE,
          open_to: "accounts that have bought credits at least once",
        },
        queue: "Since 2026-12-17 no hourly limit for accounts that have bought credits: every swap is accepted, waits its turn in a fair line and starts by itself, ahead of free accounts",
        my_faces: "Keep up to 20 reference faces or heads (asks before saving) and pick them again with one click; the same list works in Nano FaceStudio Online and Nano HeadSwap Pro",
        fix_a_detail: `Under a result, opens it in ${SPOTEDIT2_NAME} to change one spot and keep the rest; charged as one ${SPOTEDIT2_NAME} edit`,
        page_can_be_closed: "A render keeps going if the page is closed; the result waits in My images",
      },
      ...(PRESENTER_OPEN
        ? [
            {
              name: PRESENTER_NAME,
              url: `${BASE}${PRESENTER_PATH}`,
              does: "AI avatar video generator: a real, filmed person reads the customer's script (text to speech or their own recording); only the mouth is redrawn.",
              since: PRESENTER_LAUNCH_DATE,
              avatars: "Real people filmed on camera (stock footage), not generated faces; an AI-generated label is burned into every video",
              voices: 9,
              languages: 10,
              max_seconds: PRESENTER_MAX_SECONDS,
              output: "1080p MP4 with sound",
              typical_time: "2 to 3 minutes for a 20-second video",
              price_credits_min: PRESENTER_MIN_CREDITS,
              price_credits_per_minute_about: PRESENTER_CREDITS_PER_MINUTE,
              charged_for: "the real length of the video; a video that fails or does not pass the lip check costs nothing",
              open_to: "every signed-in account; accounts that have never bought credits get a short trial with a watermark",
              free_trial: {
                max_characters: PRESENTER_FREE_CHARS,
                max_characters_chinese_japanese_korean: PRESENTER_FREE_CHARS_CJK,
                max_recording_seconds: PRESENTER_FREE_SECONDS,
                watermark: "NanoPocket watermark, until the account has bought credits once",
              },
              own_recording: true,
              own_video_as_avatar: true,
              own_photo_on_an_avatar: true,
              voice_clone: false,
            },
          ]
        : []),
      {
        name: FACESWAP_PRO_NAME,
        url: `${BASE}${FACESWAP_PRO_PATH}`,
        does: "Puts a new face on one person or several people in a photo; hair, pose, light and whatever is in front of the face stay.",
        model_type: "diffusion",
        model_version: "1.0",
        model_version_since: FACESWAP_PRO_LAUNCH_DATE,
        price_credits_per_face_per_result: FACESWAP_PRO_CREDITS_PER_FACE,
        max_results_per_job: FACESWAP_PRO_MAX_RESULTS,
        max_photos_of_the_new_face: FACESWAP_PRO_MAX_REFS,
        max_people_per_photo: FACESWAP_PRO_MAX_PEOPLE,
        max_output_side_px: FACESWAP_PRO_MAX_SIDE,
        face_that_could_not_be_swapped_charged: false,
        watermark: "Until the account has bought credits once",
        batch: {
          url: `${BASE}${FACESWAP_PRO_BATCH_URL}`,
          does: "One new face into many photos.",
          max_photos: FACESWAP_PRO_BATCH_MAX,
          open_to: "accounts that have bought credits at least once",
        },
      },
      {
        name: FACE_STUDIO_NAME,
        url: `${BASE}/face-studio`,
        does: "Face swap or head swap in a photo, up to several faces in one render.",
        price_credits_per_face_swap: FACE_SWAP_CREDITS,
        price_credits_per_head_swap: HEAD_SWAP_CREDITS,
        max_faces_per_photo: FACESTUDIO_MAX_FACES,
        my_faces: "Keep up to 20 reference faces or heads (asks before saving) and pick them again with one click; the same list works in Nano FaceStudio Online and Nano HeadSwap Pro",
        fix_a_detail: `Under a result, opens it in ${SPOTEDIT2_NAME} to change one spot and keep the rest; charged as one ${SPOTEDIT2_NAME} edit`,
        page_can_be_closed: "A render keeps going if the page is closed; the result waits in My images",
      },
      {
        name: SPOTEDIT2_NAME,
        url: `${BASE}/image-edit`,
        does: "Edits photos, clothes (virtual try-on) and faces (expression, hair) from a written instruction or a reference picture; most edits in about 10 seconds at the photo's original size.",
        price_credits_per_edit_by_photo_size: SPOTEDIT2_CREDIT_TIERS.map(([up_to_mp, credits]) => ({ up_to_mp, credits })),
        ...(spotedit2LaunchOn()
          ? {
              launch_price: {
                percent_off: SPOTEDIT2_LAUNCH_PERCENT_OFF,
                until: new Date(SPOTEDIT2_LAUNCH_ENDS_AT).toISOString(),
                credits_per_edit_by_photo_size: SPOTEDIT2_CREDIT_TIERS.map(([up_to_mp, credits]) => ({ up_to_mp, credits: spotedit2LaunchCredits(credits) })),
              },
            }
          : {}),
      },
      {
        name: IMAGEEDIT_NAME,
        url: `${BASE}/spotedit-1`,
        does: "Edits a photo from a written instruction; lossless PNG, pixels outside the edit identical.",
        price_credits_per_edit_by_photo_size: IMAGEEDIT_CREDIT_TIERS.map(([up_to_mp, credits]) => ({ up_to_mp, credits })),
      },
    ],
    desktop_apps: PRODUCTS.map((p) => ({
      name: p.name,
      url: `${BASE}/apps/${APP_PAGE[p.id] ?? p.id}`,
      platform: PLATFORM[p.id] ?? "Windows",
      price_usd: usd(p.priceInCents),
      ...(p.originalPriceInCents && p.originalPriceInCents > p.priceInCents
        ? p.promoKind === "launch"
          ? { launch_price_until: p.promoValidUntil, price_usd_after_launch: usd(p.originalPriceInCents), ...(p.promoThenText ? { price_after_launch_step: p.promoThenText } : {}) }
          : { sale_price_until: p.promoValidUntil, regular_price_usd: usd(p.originalPriceInCents) }
        : {}),
      payment: p.priceInCents === 0 ? "free" : "one-time licence, no subscription",
      free_trial_days: p.trialDays ?? 0,
    })),
  };
}

export function GET() {
  return new Response(JSON.stringify(buildFacts(), null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
      "access-control-allow-origin": "*",
    },
  });
}

/** Re-built every hour, so time-limited prices (the SpotEdit 2.0 launch price) end on their own. */
export const revalidate = 3600;
