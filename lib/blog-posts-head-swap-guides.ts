import type { BlogPost } from "@/lib/blog-posts";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { FACE_STUDIO_NAME, FACE_SWAP_CREDITS, HEAD_SWAP_CREDITS } from "@/lib/face-studio-facts";
import { DAILY_FREE_FACE_SWAPS } from "@/lib/facestudio-daily-free-rules";
import { FACESTUDIO_V_MAX_SECONDS, FACESTUDIO_V_NAME } from "@/lib/facestudio-v";
import { FREE_VIDEO_HEAD_SWAP_SECONDS } from "@/lib/free-tier";
import {
  HEADSWAP_PRO_2_LAUNCH_DATE,
  HEADSWAP_PRO_CREDITS_PER_IMAGE,
  HEADSWAP_PRO_MAX_PEOPLE,
  HEADSWAP_PRO_NAME,
} from "@/lib/headswap-pro";

/**
 * How-to guides for head swap, written 2026-11-28 when /head-swap had become ChatGPT's second landing page
 * for new sign-ups. On 2026-12-23 the photo and the video guide were merged into /head-swap and /video-head-swap
 * (they repeated those pages; next.config.mjs sends their addresses there), so only "head swap or face swap?" is left.
 *
 * Every product fact comes from a page or constant that already states it, so a guide cannot disagree with
 * the product:
 *  - HeadSwap Pro (find people, click one, rebuilt in the pose, up to 4 variations, full size, about 40 s for a
 *    portrait, JPG/PNG/WebP up to 25 MB, upload kept 3 h, result downloadable 24 h, watermark until the first
 *    purchase): app/headswap-pro/copy.ts and lib/headswap-pro.ts;
 *  - model 2.0, the default since 2026-12-04 (truer likeness, background rebuilt behind the old hair in group
 *    photos, skin in the photo's own light, pose kept at steep angles; 1.0 still selectable) and the group page
 *    (up to HEADSWAP_PRO_MAX_PEOPLE people, credits per person per take): lib/headswap-pro.ts, updated 2026-12-04;
 *  - video head swap (Best and Fast credits for 5 s and 10 s, times per 100 frames, 12 s / 3 s, 30 fps counting,
 *    queue, no cancel after Create, refund on failure, moving watermark until a top-up): app/video-head-swap/page.tsx
 *    and FACESTUDIO_V_FAQ; the 5 s and 10 s prices are copied from there, so change them together;
 *  - Face Studio's head mode, faces per photo and the free photo output: lib/facestudio.ts, lib/face-studio-facts.ts,
 *    lib/facestudio-daily-free-rules.ts;
 *  - every head swap model is a diffusion model: owner, 2026-11-08.
 *
 * Deliberately not said: which diffusion model runs, success rates, any comparison with a named rival.
 */

const DATE = "2026-11-28";
const PRO_FREE = Math.floor(SIGNUP_GRANT_CREDITS / HEADSWAP_PRO_CREDITS_PER_IMAGE);
const HEAD_MAX = FACESTUDIO_V_MAX_SECONDS.head;
const FACE_VIDEO_MAX = FACESTUDIO_V_MAX_SECONDS.full;
const FACE_VIDEO_FREE = FACESTUDIO_V_MAX_SECONDS.free;

export const HEAD_SWAP_GUIDE_POSTS: BlogPost[] = [
  {
    slug: "head-swap-vs-face-swap-which-to-use",
    updated: HEADSWAP_PRO_2_LAUNCH_DATE,
    title: "Head Swap vs Face Swap: Which One Should You Use?",
    description:
      "A face swap changes the face and keeps the hair; a head swap changes the face, hair and head shape. How to choose between them for photos and video, with the limits and credits of each.",
    date: DATE,
    keywords: [
      "head swap vs face swap",
      "difference between head swap and face swap",
      "face swap or head swap",
      "head swap with hair",
      "face swap keeps hair",
      "whole head swap",
    ],
    cta: {
      title: "Try both",
      body: `New accounts get ${SIGNUP_GRANT_CREDITS} free credits, and every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day. Every tool shows its price before it starts.`,
      href: "/head-swap",
      label: "See every head swap tool",
    },
    content: `## The short answer

- A **face swap** replaces the face and keeps everything around it: the original hair, hairline, ears and head shape.
- A **head swap** replaces all of it: the face, the hair and the head shape come from the new photo.

Choose a head swap when the hair or the outline of the head matters, or when the two people look very different. Choose a face swap when the hair can stay, when you want the quickest and cheapest result, or when the video is longer than ${HEAD_MAX} seconds.

## Side by side

| | Face swap | Head swap |
| --- | --- | --- |
| What changes | The face | Face, hair and head shape |
| Photo tool | [${FACE_STUDIO_NAME}](/face-studio) | [${HEADSWAP_PRO_NAME}](/headswap-pro), or ${FACE_STUDIO_NAME}'s head mode |
| Photo credits | ${FACE_SWAP_CREDITS} per face | ${HEADSWAP_PRO_CREDITS_PER_IMAGE} per image (${HEADSWAP_PRO_NAME}), ${HEAD_SWAP_CREDITS} per head (head mode) |
| Free photo allowance | ${DAILY_FREE_FACE_SWAPS} free photo face swap a day, plus the sign-up credits | The sign-up credits: ${PRO_FREE} head swaps |
| Video tool | ${FACESTUDIO_V_NAME}: Fast or Best quality | ${FACESTUDIO_V_NAME}: Headswap Fast or Headswap Best |
| Longest video | ${FACE_VIDEO_MAX} seconds (${FACE_VIDEO_FREE} before a first top-up) | ${HEAD_MAX} seconds (${FREE_VIDEO_HEAD_SWAP_SECONDS} before a first top-up) |

## When a face swap is the better choice

- **The hair should stay.** Costume photos, a character look, a team photo where everyone keeps their own haircut.
- **The faces are already similar** in shape and hairline, so only the features need to change.
- **The video is long.** A video face swap runs up to ${FACE_VIDEO_MAX} seconds.
- **You want the lowest cost.** A photo face swap is ${FACE_SWAP_CREDITS} credits, and one a day is free.

## When a head swap is the better choice

- **The hair is part of the look:** a different hairstyle, colour or length.
- **The head shapes differ a lot.** A face swap can look like a mask when a new face sits inside the wrong outline; a head swap redraws the outline too.
- **You want the whole person to look like the photo,** not just the inner face.
- **One person, or several, in a group photo.** ${HEADSWAP_PRO_NAME} finds everyone in the picture and changes only the person you click, or up to ${HEADSWAP_PRO_MAX_PEOPLE} people at once on its [group page](/headswap-pro/group.html).

## Why a head swap can change the hair

Most face swappers are GANs that paste a new inner face onto the original head. Every NanoPocket head swap, for photos and for video, is a diffusion model that redraws the whole head in the pose and light of the original. That is what lets it change the hair and head shape. [Diffusion Head Swap vs GAN Face Swap](/blog/diffusion-head-swap-vs-gan-face-swap) explains the difference in more detail.

## Step-by-step guides

- [How to swap a whole head in a photo](/head-swap)
- [How to do a video head swap](/video-head-swap)
- [How to swap a face in a video](/blog/how-to-swap-a-face-in-a-video)

Whichever you choose, use a face only if you have the right to use it.`,
  },
];
