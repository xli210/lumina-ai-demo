import type { BlogPost } from "@/lib/blog-posts";
import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { CREDIT_PACKS } from "@/lib/credit-packs";
import { SIGNUP_FREE_SWAPS } from "@/lib/face-studio-facts";
import { DAILY_FREE_FACE_SWAPS, FREE_PHOTO_MAX_SIDE } from "@/lib/facestudio-daily-free-rules";
import { FREE_VIDEO_FACE_SWAP_SECONDS } from "@/lib/free-tier";

/**
 * Three guides that each answer one question people (and AI assistants) are asked about face swap:
 * which tools run on your own PC, whether a given graphics card is enough, and what is free without a
 * watermark. Written 2026-11-01.
 *
 * Every figure comes from a page that already states it, so a guide cannot disagree with the product:
 * the VRAM minimums are the table on /trust (#sysreqs), the "tested" series and the speed test cards
 * are on /apps/nano-faceswap, the credit numbers are the billing constants.
 *
 * Nano FaceSwap's output has no watermark, no usage limit and keeps the input resolution up to 4K
 * (owner, 2026-11-19); the free-no-watermark guide says so since 2026-11-22.
 *
 * Since 2026-11-25 Nano FaceStudio Online gives every signed-in account a free photo face swap a day, and its free
 * photos have no watermark (up to FREE_PHOTO_MAX_SIDE px with a small corner mark); video, Nano HeadSwap Pro and
 * SpotEdit results from a never-paid account still carry the watermark. The free-no-watermark and GPU guides say so.
 *
 * Deliberately not said, because nothing in the repo supports it: that a named competitor is slower, worse or unsafe, or that a specific card such as the
 * RTX 3070 has been benchmarked (the tested series is RTX 30/40/50; the speed numbers are from an RTX
 * 4060 and an RTX 4070). Competitors are described only by what they are: open-source projects you set
 * up yourself.
 */

const DATE = "2026-11-01";
const MEDIA = "/facestudio-v/media/xc";

const starter = CREDIT_PACKS.find((p) => p.id === "starter");
const starterPrice = starter ? `$${starter.priceInCents / 100}` : "$5";

export const FACE_SWAP_ANSWER_POSTS: BlogPost[] = [
  {
    slug: "face-swap-software-that-runs-offline-on-your-pc",
    title: "Face Swap Software That Runs Offline on Your Own PC (Windows, 2026)",
    description:
      "Which face swap tools run on your own computer instead of a website? The open-source options, the free NanoPocket desktop app, what each needs, and when the browser is the better choice.",
    date: DATE,
    updated: "2026-12-22",
    keywords: [
      "face swap software for pc",
      "offline face swap",
      "local face swap windows",
      "face swap that runs on my computer",
      "free face swap software no upload",
      "face swap without cloud",
    ],
    image: {
      src: `${MEDIA}/profile_back_poster.jpg`,
      alt: "A side view of a face in low light, from a face swap test",
      width: 1280,
      height: 676,
    },
    cta: {
      title: "Start free, pay once if you need more",
      body: "Nano FaceSwap is free and keeps your photos and videos on your computer. Nano FaceStudio V Pro adds Best quality, enhance-only and Fix a spot for video: {{vPro}}.",
      href: "/apps/nano-faceswap",
      label: "See Nano FaceSwap (free)",
      secondary: { href: "/apps/nano-facestudio-v-pro", label: "See Nano FaceStudio V Pro" },
    },
    content: `## The short answer

Yes, several face swap tools run on your own PC with no upload. They fall into two groups: **open-source projects** you set up yourself, and **installable apps** that behave like any other Windows program. All of them need a graphics card that is strong enough, and for the best-known ones that means an NVIDIA card.

## Which one to install

- **Free, photos and video:** [Nano FaceSwap](/apps/nano-faceswap). No watermark, no length limit, output up to 4K. Windows with an NVIDIA card.
- **Video that has to look its best:** [Nano FaceStudio V Pro](/apps/nano-facestudio-v-pro), {{vPro}}. Best quality also restores and upscales the whole picture, and it adds Fix a spot, an enhance-only mode, a queue of up to 50 videos and optional lip sync. Windows with an NVIDIA RTX 20 series card or newer.
- **Photos, whole-head swaps or a Mac:** [Nano FaceStudio Pro](/apps/nano-facestudio-pro), {{fsPro}}. Head swap with the hair, up to 16 faces per photo and batches across a folder, on Windows or an Apple Silicon Mac.
- **No suitable graphics card:** [the online tools](/face-studio), in any browser.
- **You would rather set it up yourself:** FaceFusion and the other open-source projects in the table below.

Both paid apps are one-time licences with no subscription.

## What "runs locally" means

The swap itself is computed on your graphics card, so your photos and videos never leave your computer. Some apps still make one network call to check a licence key. NanoPocket's desktop apps work that way: activating the licence is the only network handshake, and the swap itself runs offline. Nano FaceStudio V Pro also downloads its engine (about 14.6 GB) the first time it starts.

## The options

| | Open-source projects (FaceFusion, Roop, Rope, DeepFaceLab) | Nano FaceSwap | Nano FaceStudio Pro | Nano FaceStudio V Pro |
|---|---|---|---|---|
| Cost | Free | Free licence key | {{fsPro}} | {{vPro}} |
| System | Varies by project | Windows | Windows and Apple Silicon Mac | Windows |
| Setup | You install and configure it yourself, usually with Python | One Windows installer | One installer | One Windows installer |
| Media | Photos and video, depending on the project | Photos and video | Photos (image only) | Video and photos |
| Faces | Varies | Single and multi-face | Up to 16 per image | Replaces a person in the video |
| Minimum GPU memory | Varies by project and settings | 6 GB | 8 GB (Mac: 16 GB of memory) | 8 GB (6 GB runs Fast at 1080p only) |

- **Open-source projects** are a good fit if you are comfortable with a command line, want to change the code or the models, and do not mind keeping an environment working. You are on your own for support.
- **[Nano FaceSwap](/apps/nano-faceswap)** is the quick way to a local swap on Windows: a free licence key, no per-clip fees, and no Python to maintain.
- **[Nano FaceStudio Pro](/apps/nano-facestudio-pro)** is the larger toolkit for photos: face swap, mask edit, expression editing, Face Vivid, upscale, light adjust and crop in one app. One licence covers Windows and macOS on Apple Silicon.
- **[Nano FaceStudio V Pro](/apps/nano-facestudio-v-pro)** is the video app: it replaces a person in a video on your own NVIDIA card, in Fast or Best quality at 1080p or 4K. It has no head swap, and there is no Mac version.

## Free first: what the paid apps add

Start with free Nano FaceSwap. The two paid apps are one-time licences, no subscription, for when you need more than a straight swap.

For video: [Nano FaceStudio V Pro](/apps/nano-facestudio-v-pro), for Windows, {{vPro}}. It adds:

{{vProAdds}}

For photos: [Nano FaceStudio Pro](/apps/nano-facestudio-pro), for Windows and Apple Silicon Mac, {{fsPro}}. It adds whole-head swap with the hair, up to 16 faces per photo and batches across a folder, a mask brush, expression edit, skin restore, light and 4x upscale.

Bought a licence and have not activated it yet? You can ask for a full refund within 14 days ([Terms, section 5](/terms)).

## What it needs

- **On a PC: Windows and an NVIDIA graphics card.** Nano FaceSwap and Nano FaceStudio Pro run on Windows 10 or 11; Nano FaceStudio V Pro is tested on Windows 11. Nano FaceSwap lists a 6 GB minimum, with GTX 1660 and RTX 30, 40 and 50 series cards tested. Nano FaceStudio Pro lists 8 GB. Nano FaceStudio V Pro needs an RTX 20, 30, 40 or 50 series card with 8 GB, or 6 GB for Fast at 1080p only.
- **On a Mac: Apple Silicon.** Nano FaceStudio Pro runs on an M1 or newer with macOS 14 or newer and at least 16 GB of memory. Intel Macs are not supported, and neither Nano FaceSwap nor Nano FaceStudio V Pro has a Mac version.
- Integrated graphics (Intel UHD, AMD Radeon Graphics) are not supported by the NanoPocket desktop apps.

Not sure your card is enough? [Can my GPU run AI face swap?](/blog/can-my-gpu-run-face-swap-rtx-3070-8gb-vram) lists every minimum.

## When the browser is the better choice

Choose online when you have no suitable graphics card, when you only need a clip now and then, or when the job is a **video head swap**: that runs on [NanoPocket's online tools](/facestudio-v), not on a desktop app. Online tools are paid in credits, with the price shown before each job; new accounts start with ${SIGNUP_GRANT_CREDITS} free credits. [Local vs online face swap](/blog/local-vs-online-face-swap-privacy-cost-quality) compares privacy, cost and quality in detail.

## Before you swap anyone's face

Use a face only if you have the right to. NanoPocket asks you to confirm it on the online tools, and the same applies to any local tool you use.`,
  },
  {
    slug: "can-my-gpu-run-face-swap-rtx-3070-8gb-vram",
    title: "Can My GPU Run AI Face Swap? RTX 3070, 8 GB VRAM and Other Cards",
    description:
      "How much graphics memory face swap needs. The minimum for each NanoPocket desktop app, why an 8 GB card such as the RTX 3070 is enough for face swap, how to check your own card, and what to do if it is not.",
    date: DATE,
    updated: "2026-12-02",
    keywords: [
      "can my gpu run face swap",
      "face swap rtx 3070",
      "face swap 8gb vram",
      "face swap gpu requirements",
      "minimum vram face swap",
      "face swap gtx 1660",
    ],
    image: {
      src: `${MEDIA}/profile_turn_poster.jpg`,
      alt: "A man turning his head to profile in a video, before and after a face swap",
      width: 1280,
      height: 676,
    },
    cta: {
      title: "Check before you install",
      body: "The full requirements for every NanoPocket desktop app are on one page, dated and checkable.",
      href: "/trust#sysreqs",
      label: "See system requirements",
    },
    content: `## The short answer

**Yes: an 8 GB card such as the RTX 3070 is enough for face swap.** The NanoPocket desktop face swap apps ask for 6 GB (Nano FaceSwap) or 8 GB (Nano FaceStudio Pro, and Nano FaceStudio V Pro for video) of graphics memory, and the RTX 30 series is in the range they support. A 3070 has 8 GB, so it meets all three. What the apps need is the **memory on the card (VRAM)**, not a particular model name.

We have not published a benchmark for the RTX 3070 itself. The published speed measurements are from an RTX 4060 (8 GB) and an RTX 4070 (12 GB), both on Windows 11. If you run into trouble on a card that meets the minimum, tell us on the [contact page](/contact): we treat that as a bug and will help you debug it.

## Minimums for each NanoPocket desktop app

| App | Graphics memory | Notes |
|---|---|---|
| [Nano FaceSwap](/apps/nano-faceswap) | 6 GB minimum | GTX 1660 and RTX 30 / 40 / 50 series tested |
| [Nano FaceStudio Pro](/apps/nano-facestudio-pro) | 8 GB minimum | RTX 30 / 40 / 50 series tested; also on Apple Silicon Macs (M1 or newer, 16 GB of memory) |
| [Nano FaceStudio V Pro](/apps/nano-facestudio-v-pro) | 8 GB minimum | Video; RTX 20 / 30 / 40 / 50 series; a 6 GB card runs Fast at 1080p only; Windows only |
| Nano FacialEdit | 8 GB minimum | |
| Nano ImageTryon | 8 GB minimum | |
| Nano ImageEdit | 12 GB recommended | 8 GB through the streaming path |
| Nano VideoGen | 12 GB minimum | Not a face swap app |

The authoritative table, with the operating system for each, is on the [Trust page](/trust#sysreqs).

## How to check your own card

1. Press **Ctrl + Shift + Esc** to open Task Manager.
2. Open **Performance**, then **GPU**.
3. Read **Dedicated GPU memory**. That is the number to compare with the table above.

You can also run \`nvidia-smi\` in a terminal, which prints the card name and its total memory. A laptop with an RTX 3070 or a similar chip counts the same way: what matters is the dedicated memory it reports.

## What is not supported

- **AMD and Intel graphics**, including integrated graphics (Intel UHD, AMD Radeon Graphics): the desktop apps need an NVIDIA card.
- **Intel Macs**: no NanoPocket desktop face swap app runs on them. On Apple Silicon Macs Nano FaceStudio Pro runs (photos); Nano FaceSwap and Nano FaceStudio V Pro are Windows only.

## If your card is not enough

You do not need new hardware to swap a face. The [online tools](/face-studio) run on NanoPocket's own GPUs, in any modern browser: new accounts start with ${SIGNUP_GRANT_CREDITS} free credits, which pay for ${SIGNUP_FREE_SWAPS} photo face swaps, and every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day. Video is paid in credits too, with the price shown before each clip. See [face swap software that runs on your PC](/blog/face-swap-software-that-runs-offline-on-your-pc) for what each route involves.`,
  },
  {
    slug: "free-ai-face-swap-no-watermark-what-is-free",
    title: "Free AI Face Swap Without a Watermark: What Is Actually Free in 2026",
    description:
      "Most free online face swappers add a watermark or cap you after a few tries. The honest options: a free app that runs on your own PC with no limit and no watermark, and what NanoPocket's daily free photo swap and free credits do and do not include.",
    date: DATE,
    updated: "2026-11-25",
    keywords: [
      "free face swap no watermark",
      "free ai face swap",
      "face swap without watermark",
      "face swap free no sign up",
      "unlimited free face swap",
      "free face swap software",
    ],
    image: {
      src: `${MEDIA}/profile_turn_poster.jpg`,
      alt: "A man turning his head to profile in a video, before and after a face swap",
      width: 1280,
      height: 676,
    },
    cta: {
      title: "Try it free",
      body: `Every signed-in account gets ${DAILY_FREE_FACE_SWAPS} free photo face swap a day, and new accounts start with ${SIGNUP_GRANT_CREDITS} free credits (${SIGNUP_FREE_SWAPS} photo face swaps). Free photos have no watermark: up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark until you add credits once.`,
      href: "/face-studio",
      label: "Open Nano FaceStudio Online",
    },
    content: `## The short answer

A face swap that is **free, unlimited and watermark-free on someone else's servers** does not really exist: the servers cost money, so a hosted tool either marks the result, caps your use, or charges. The ways to get a swap with no hosted watermark are to **run software on your own PC**, to use a capped free allowance (NanoPocket's photo face swap gives one free swap a day with no watermark, at a reduced size), or to pay a small one-off amount online. Here is what each option involves.

## Option 1: run it on your own computer

Software that runs on your own graphics card has no server to bill you for, so there is no per-clip fee and nothing is uploaded.

- **Open-source projects** such as FaceFusion, Roop and Rope are free. You install and configure them yourself, usually with Python.
- **[Nano FaceSwap](/apps/nano-faceswap)** is NanoPocket's free desktop app for Windows: **no usage limit, no watermark** on photos or videos, output that keeps your file's resolution up to 4K, a free licence key, and the photos and videos stay on your disk. It needs an NVIDIA card with at least 6 GB of memory. See [which face swap software runs on your PC](/blog/face-swap-software-that-runs-offline-on-your-pc) and [whether your GPU is enough](/blog/can-my-gpu-run-face-swap-rtx-3070-8gb-vram).

## Option 2: a free swap a day and free credits online

NanoPocket's online tools need nothing installed. Every signed-in account gets **${DAILY_FREE_FACE_SWAPS} free photo face swap every day** in [Nano FaceStudio Online](/face-studio) (one face, no credits needed; the day runs midnight to midnight Pacific time and an unused one does not carry over). Every new account also starts with **${SIGNUP_GRANT_CREDITS} free credits**, enough for ${SIGNUP_FREE_SWAPS} photo face swaps, with no card and no subscription.

What that does and does not include:

- **Free photos have no watermark.** Photo face swaps from an account that has never bought credits, from the daily swap or the sign-up credits, come out at up to ${FREE_PHOTO_MAX_SIDE} px on the longer side with a small nanopocket.ai mark in one corner and metadata saying the image is AI-generated.
- **Adding credits once gives full resolution** (up to 4080×4080) without the mark, and removes the watermark from video, head swap and photo edit results. The smallest pack is ${starterPrice}. Credits never expire and there is no subscription.
- **Video** is included: the free credits cover one video face swap of up to ${FREE_VIDEO_FACE_SWAP_SECONDS} seconds in 1080p (4K costs twice the credits), with the watermark. After that, video is paid in credits, with the price shown before each clip. A video that fails is refunded.
- **Photo edits** in [SpotEdit](/image-edit) and head swaps in [Nano HeadSwap Pro](/headswap-pro) carry a watermark until the account has bought credits once.
- **No credit card is needed** to start.

## Which one should you pick?

| You | Best choice |
|---|---|
| Have an NVIDIA card (6 GB or more) and swap often | Run it locally: free, private, no per-clip cost |
| Have no suitable card, or want a quick one-off | Online: ${starterPrice} once gives full resolution and removes the watermark |
| Just want to see how it looks | The daily free photo swap: no watermark, up to ${FREE_PHOTO_MAX_SIDE} px with a small corner mark |
| Need a video head swap | Online, in [Video FaceSwap 2.5 Online](/facestudio-v) |

## A warning about "free" claims

Be careful with any website that promises unlimited free swaps with no watermark: its servers cost money, so either the result is degraded, your photos are the product, or it is a trial that ends. A local app can be free and unlimited for a plain reason: your own graphics card does the work. Read what it says about uploads and about how long files are kept, and use only faces you have the right to use. NanoPocket's [privacy policy](/privacy) states what we keep and for how long.`,
  },
];
