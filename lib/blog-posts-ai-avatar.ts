import type { BlogPost } from "@/lib/blog-posts";
import {
  PRESENTER_CREDITS_PER_MINUTE,
  PRESENTER_LANGUAGES,
  PRESENTER_MAX_CHARS,
  PRESENTER_MAX_SECONDS,
  PRESENTER_MIN_CREDITS,
  PRESENTER_NAME,
  PRESENTER_PATH,
  PRESENTER_VOICES,
} from "@/lib/presenter";

/**
 * Posts for the AI Avatar launch (2026-12-25; first named AI Presenter). What they may say, and must not:
 * - The avatars are stock footage of real people (Pexels, Mixkit, Coverr), not generated faces and not actors who signed anything for
 *   us: never write that they agreed, consented or were filmed for this.
 * - Speed as measured on the live service (2026-12-24/25): 20 s of video in about 1.5 to 3 minutes; 45 s in about 6 minutes on the slower GPU.
 * - Figures come from lib/presenter.ts. Other products are described by what they offer, without their prices (they change; we did not
 *   test them side by side).
 */

const PRICE = `from ${PRESENTER_MIN_CREDITS} credits for a video up to about 20 seconds, then about ${PRESENTER_CREDITS_PER_MINUTE} credits a minute`;
const CTA = {
  title: `Try ${PRESENTER_NAME}`,
  body: `Pick an avatar, type a script, and get a 1080p video in a few minutes. The price is shown before you start (${PRICE}); a video that fails costs nothing.`,
  href: PRESENTER_PATH,
  label: "Make an avatar video",
};

export const AI_AVATAR_POSTS: BlogPost[] = [
  {
    slug: "ai-avatar-video-generator-real-people",
    title: "An AI Avatar Video Generator Built on Real, Filmed People",
    metaTitle: "AI Avatar Video Generator With Real People: How It Works",
    description:
      "How NanoPocket AI Avatar turns a script into a talking video: real filmed people instead of generated faces, only the mouth redrawn, 9 voices, 10 languages, 1080p, pay per second.",
    date: "2026-12-25",
    keywords: [
      "AI avatar video generator",
      "text to video avatar",
      "talking avatar video",
      "AI spokesperson video",
      "realistic AI avatar",
      "AI presenter video",
      "lip sync avatar",
      "NanoPocket AI Avatar",
    ],
    image: { src: "/ai-presenter/examples/en_marcus.jpg", alt: "An avatar in a suit in front of a green screen, from a video made with NanoPocket AI Avatar", width: 1280, height: 720 },
    cta: CTA,
    content: `## The short answer

[${PRESENTER_NAME}](${PRESENTER_PATH}) turns a written script into a video of a real person saying it. You pick one of the avatars, type up to ${PRESENTER_MAX_CHARS.toLocaleString("en-US")} characters, choose one of ${PRESENTER_VOICES} voices, the language and the tone, and a few minutes later you download a 1080p MP4 with sound. Every video carries a small "AI-generated" mark in the corner.

The difference from most avatar tools is where the picture comes from. The avatars are recordings of real people filmed on camera, not faces drawn by a model. Only the mouth is redrawn to match the new words, so the eyes, hands, light and room are what the camera saw.

## How does it work?

1. **The voice.** The script is read aloud by a text-to-speech model in the voice and language you chose (calm, energetic, serious or plain).
2. **The picture.** The avatar's recording is played for as long as the speech lasts; a short clip is looped back and forth.
3. **The mouth.** A lip-sync model redraws the lower face, frame by frame, to follow the speech.
4. **The check.** Each video is scored for how well the lips follow the voice. One that does not pass is not delivered and its credits are returned.
5. **The finish.** The result is sharpened to 1080p and the "AI-generated" label is burned in.

## What can I bring of my own?

- **Your own recording** instead of a typed script: the avatar speaks with your voice.
- **Your own video** as the avatar: one person, talking to the camera, face in view.
- **Your photo on one of our avatars**: your face, their body, gestures and room. Hair, skin tone and glasses stay the avatar's, so choose one that looks like you.

You confirm that a face you upload is yours or that you have permission to use it. Voice cloning from a sample is not offered.

## How much does it cost and how long does it take?

| | |
|---|---|
| Price | ${PRICE} |
| Charged for | the real length of the video; a failed video costs nothing |
| Length | up to ${PRESENTER_MAX_SECONDS} seconds of speech per video |
| Speed | about 2 to 3 minutes for a 20-second video |
| Output | 1080p MP4 with sound, kept 7 days in My videos |
| Languages | ${PRESENTER_LANGUAGES} (Chinese, English, Japanese, Korean, German, French, Spanish, Italian, Portuguese, Russian) |
| Who can use it | accounts that have bought credits at least once |

You can close the page while a video is being made; it waits in My videos.

## What is it good for, and what not?

Good for: product explainers, shop and live-sale clips, course and training intros, announcements, FAQ and onboarding videos, and the same message in several languages.

Not for: long videos (make several and join them), two people talking to each other, or choosing gestures; the avatar moves the way it moved on camera. And it is not for impersonation: do not present an avatar as a real spokesperson, doctor, official or customer, and say the video was made with AI wherever the platform asks for it.

## Frequently asked

**Are the avatars real people?** Yes. Each one is a real person filmed on camera; we start from that recording and redraw only the mouth.

**Can I remove the AI-generated label?** No, and please don't crop or cover it.

**Can I use the videos commercially?** Yes, for your own products, courses and posts, within our terms.`,
  },
  {
    slug: "heygen-alternative-real-person-avatar",
    title: "A HeyGen Alternative for Short Avatar Videos, Paid by the Second",
    metaTitle: "HeyGen Alternative: Real-Person Avatar Videos, No Subscription",
    description:
      "Looking for a HeyGen or Synthesia alternative for short talking videos? What NanoPocket AI Avatar does differently: real filmed people, only the mouth redrawn, credits per second instead of a plan, and what it does not do.",
    date: "2026-12-25",
    keywords: [
      "HeyGen alternative",
      "Synthesia alternative",
      "D-ID alternative",
      "cheap AI avatar video",
      "AI avatar without subscription",
      "AI spokesperson generator",
      "realistic talking avatar",
    ],
    image: { src: "/ai-presenter/examples/ko_ivy.jpg", alt: "A red-haired avatar talking to the camera in an office, from a video made with NanoPocket AI Avatar", width: 1280, height: 720 },
    cta: CTA,
    content: `## The short answer

If you need short talking videos now and then (an explainer, an announcement, the same clip in four languages), [${PRESENTER_NAME}](${PRESENTER_PATH}) is a pay-as-you-go option: no plan, ${PRICE}, and a video that fails costs nothing. If you need your own custom avatar trained from hours of footage, a cloned voice, long videos or a team workspace, HeyGen and Synthesia do more.

## What is different?

**Real recordings, only the mouth redrawn.** Our avatars are real people filmed on camera. We do not generate the face or the body; we redraw the lower face to match your script. Eyes, hands and the room are what the camera recorded, which is why the result looks like a video rather than an animation.

**Credits per second, not a monthly plan.** You see the price before you start and pay for the real length you get. Credits are the same ones used by our face swap and photo tools.

**A lip check on every video.** Each result is scored for how well the lips follow the voice; one that does not pass is not delivered.

**Bring your own, without training.** Use your own recording as the voice, your own talking video as the avatar, or put your photo on one of ours. Nothing has to be trained first.

## What it does not do (yet)

- No voice cloning from a sample.
- No custom avatar trained from long footage; your own video is used as it is.
- Up to ${PRESENTER_MAX_SECONDS} seconds per video, one person per video.
- No gesture or scene control: the avatar moves the way it did on camera.
- No team workspace, templates or slide editor.

## Which should you choose?

| You need | A good fit |
|---|---|
| A few short clips a month, several languages, no subscription | ${PRESENTER_NAME} |
| Your own trained avatar and cloned voice | HeyGen, Synthesia |
| Long training videos with slides and scenes | Synthesia, HeyGen |

Check each provider's current pricing on its own site; plans change often.

## How fast is it?

About 2 to 3 minutes for a 20-second video, measured on the live service. You can close the page while it is being made; the video waits in My videos for 7 days.`,
  },
  {
    slug: "make-a-product-explainer-video-from-a-script",
    title: "How to Make a Product Explainer Video From a Script in Three Minutes",
    metaTitle: "Make a Product Explainer Video From a Script (AI Avatar)",
    description:
      "A step-by-step guide to turning a 20 to 60 second script into a talking product video with an AI avatar: how to write the script, choose a voice, make language versions and post it.",
    date: "2026-12-25",
    keywords: [
      "product explainer video",
      "script to video",
      "text to talking video",
      "AI video for ecommerce",
      "make a video without filming",
      "multilingual product video",
    ],
    image: { src: "/ai-presenter/examples/ja_mina.jpg", alt: "An avatar in a white coat at a desk, from a Japanese video made with NanoPocket AI Avatar", width: 1280, height: 720 },
    cta: CTA,
    content: `## The short answer

Write 50 to 150 words, open [${PRESENTER_NAME}](${PRESENTER_PATH}), pick an avatar and a voice, and press Create. A 20-second video is ready in about two to three minutes and costs ${PRESENTER_MIN_CREDITS} credits; longer ones about ${PRESENTER_CREDITS_PER_MINUTE} credits a minute.

## 1. Write for the ear

- **Length:** about 2.5 words a second in English. 20 seconds is 50 words; 60 seconds is 150.
- **Short sentences.** One idea each. The voice pauses at full stops and commas, so use them where a speaker would breathe.
- **Write numbers the way they are said** when it matters: "fifty dollars", "twenty-four seven".
- **Open with the benefit,** not the company name: "Every order over fifty dollars now ships free."
- **End with one action:** "Tap the link below", "Follow for Friday's video".

## 2. Choose the avatar and the voice

Pick an avatar whose setting fits the message: an office for a business update, a home setting for a social post. Then choose a voice; each has a "Listen" sample on the page. The tone (calm, energetic, serious) changes the delivery more than the words do.

## 3. Make the language versions

The same avatar can read the script in ${PRESENTER_LANGUAGES} languages. Translate the script, keep the sentences short, and make one video per language. Each is priced on its own length.

## 4. Use your own voice or face (optional)

Upload a recording to have the avatar speak with your voice, upload a video of yourself talking to the camera, or put your photo on one of the avatars.

## 5. Download and post

The video is 1080p with sound and stays in My videos for 7 days. It carries a small "AI-generated" label; keep it visible, and mark the post as AI-made where the platform asks.

## Common mistakes

- **Too long a script.** Over ${PRESENTER_MAX_SECONDS} seconds is refused before you pay; split it.
- **A voice that does not fit the avatar.** If the lips do not follow well, the video is not delivered and the credits come back; try another voice.
- **Claiming the avatar is a real customer or expert.** Don't; it breaks our rules and most platforms' rules.`,
  },
];
