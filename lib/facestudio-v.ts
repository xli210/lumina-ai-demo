/**
 * Video FaceSwap 2.5 Online (Video FaceSwap Online until 1.1.0): NanoPocket's queued video face swap, officially
 * released as version 1.1.0 (it ran as a three-day preview and a one-week trial
 * first), now at 2.0.0. One source for the name, the wording and the on/off switch, so the
 * homepage card, the What's new bar, the landing page, llms.txt and the
 * middleware gate cannot disagree.
 *
 * Each video is paid for in NanoPocket credits (the studio prices it, our server
 * holds and settles it: app/api/facestudio-v/*):
 *  - the studio runs on a GPU behind a tunnel and people queue for it;
 *  - the page at /facestudio-v (public/facestudio-v/index.html) is static results
 *    only, public and indexable: it is what brings people in;
 *  - the door to the studio (/facestudio-v/launch) is shut by middleware only
 *    before FACESTUDIO_V_STARTS_AT, or if the studio is not reachable.
 *
 * To close the studio again, add an end time and make facestudioVIsOpen() check
 * it. The studio's own address (it carries an access key) is never in this repo:
 * it is read from the FACESTUDIO_V_STUDIO_URL environment variable on the server,
 * in app/facestudio-v/launch/page.tsx.
 *
 * Safe to import from middleware, server and client code: plain data only.
 */

export const FACESTUDIO_V_NAME = "Video FaceSwap 2.5 Online";
/** What it was called through 1.1.0, for old queries and for what was made on that version. */
export const FACESTUDIO_V_FORMER_NAME = "Video FaceSwap Online";
/** 2.0.0 (Fast and Best quality modes; the head swap unchanged): a new face-swap engine (glasses kept sharp, nothing showing through a hand, eyes that follow the clip, steadier close-ups, about twice as fast). 1.1.0 was the official release: hard footage and the watermark policy. */
/** 2.5.0: Headswap Fast, the head swap at 4 steps, faster and cheaper; the old head swap mode is now called Headswap Best. */
export const FACESTUDIO_V_VERSION = "2.5.0";
/** The version of the face-swap engine: what the before/after pairs and the engine's claims speak of. */
export const FACESTUDIO_V_ENGINE_VERSION = "2.0.0";
/** The version the published examples and the measured figures were made with: they keep this label until they are re-made. */
export const FACESTUDIO_V_MEASURED_VERSION = "1.1.0";
/** How the examples and the measured figures are labelled: the name and version they were made under. */
export const FACESTUDIO_V_MEASURED = `${FACESTUDIO_V_FORMER_NAME} ${FACESTUDIO_V_MEASURED_VERSION}`;
export const FACESTUDIO_V_URL = "https://nanopocket.ai/facestudio-v";
/** The public page: the demo, with its fourteen cases. No sign-in. */
export const FACESTUDIO_V_PAGE = "/facestudio-v";
/** The sign-in-gated front door to the studio. */
export const FACESTUDIO_V_LAUNCH = "/facestudio-v/launch";
/** "Learn more": the public page (static results, no backend, no sign-in). */
export const FACESTUDIO_V_DEMO = FACESTUDIO_V_PAGE;

/** The credit service name: holds for this product are recorded under it. */
export const FACESTUDIO_V_SERVICE = "facestudio-v";
/** A Fast clip has cost at least this much (holds since 10/26). A real price depends on the clip and is shown before it starts. */
export const FACESTUDIO_V_MIN_CREDITS = 25;
/**
 * A 10-second 1080p Fast video at its regular price (the studio's formula in Matrix
 * swap_pipelines/credits.py: 25 credits at 24-25 fps, about 27 at 30 fps). Used to say what a pack makes.
 */
export const FACESTUDIO_V_FAST_10S_CREDITS = 25;
/** Video lengths the studio allows, in seconds: after a top-up, and before one (STUDIO_FREE_MAX_SECONDS*). */
export const FACESTUDIO_V_MAX_SECONDS = { full: 60, free: 5, head: 12, headFree: 3 } as const;

/** The modes the studio page can send with a reservation, and what each is called to people. */
export const FACESTUDIO_V_MODES: Record<string, string> = {
  fast: "Fast",
  quality: "Neo (Best quality)",
  head: "Headswap Best",
  head_fast: "Headswap Fast",
  enhance_fast: "Fast enhance",
  enhance_best: "Best-quality enhance",
  presenter: "AI Presenter",
};

/** The studio opened to the public on this day, UTC (preview 2026-10-10 to 13, one-week trial 2026-10-13 to 20). */
export const FACESTUDIO_V_STARTS_AT = "2026-10-13T05:00:00Z";
/** The official release (version 1.1.0) went live on this day, UTC. */
export const FACESTUDIO_V_RELEASED_AT = "2026-10-20T06:00:00Z";

/** Open from the first day, with no end date. */
export function facestudioVIsOpen(now: number = Date.now()): boolean {
  return now >= Date.parse(FACESTUDIO_V_STARTS_AT);
}

/** The label used everywhere. */
export const FACESTUDIO_V_TAG = "New model";

/** What it costs, in one sentence. The studio prices each video; the price is shown before you start. */
export const FACESTUDIO_V_PRICE_LINE =
  "Paid in credits: the price of each video is shown before you start, and a video that fails is refunded. New accounts start with free credits. Videos from an account that has never topped up carry a moving NanoPocket watermark; one top-up removes it.";

export const FACESTUDIO_V_TAGLINE =
  "Replace one person's face, or their whole head, in a video. Everyone else and the original sound stay as filmed.";

/**
 * Neo: the engine behind Best quality, NanoPocket's first diffusion video model (fine-tuned in-house from Wan2.1 1.3B, with our own
 * distillation and acceleration; say "trained and tuned in-house", not "built from scratch"). It draws the face again from the photo in
 * every frame. One person per video. The likeness figures: SFace cosine to the reference photo, mean over 100-frame cuts of four of our
 * test clips, the same photo for both engines, with the shipped settings (Matrix swap_pipelines/docs/RELEASE_NEO.md).
 */
export const FACESTUDIO_V_NEO_NAME = "Neo";
export const FACESTUDIO_V_NEO_LIKENESS = { before: "0.37", neo: "0.54" } as const;
export const FACESTUDIO_V_NEO_LIKENESS_ROWS: readonly { clip: string; before: string; neo: string }[] = [
  { clip: "Talking to camera, glasses", before: "0.39", neo: "0.61" },
  { clip: "Pulling faces", before: "0.42", neo: "0.65" },
  { clip: "Hands over the mouth", before: "0.41", neo: "0.50" },
  { clip: "Laughing close-up", before: "0.27", neo: "0.39" },
];
/** Once it starts, a 10-second 1080p clip, on our GPU (the swap about 1 s a frame, then the enhancement). */
export const FACESTUDIO_V_NEO_TIME_10S = "6–7 min";

export const FACESTUDIO_V_POINTS = [
  "New model: Neo now powers Best quality: the face is drawn again from your photo in every frame, so the result looks like that person (likeness 0.54 against 0.37 before, on our test clips)",
  "New in 2.5: Headswap Fast, about 40% faster and about 35% fewer credits than Headswap Best; quality may be slightly lower",
  "Face swap or whole-head swap on video",
  "Pick which person changes in a multi-person clip",
  "The original sound is kept, and detail is restored after the swap",
  "Paid in credits: the price is shown before you start, and a failed video is refunded",
  "Top up credits once to remove the watermark",
];

export const FACESTUDIO_V_FAQ: readonly { q: string; a: string }[] = [
  {
    q: "What is Video FaceSwap 2.5 Online?",
    a: `${FACESTUDIO_V_NAME} is a video face swap from NanoPocket. You give it a video and a photo of the face you want; it replaces one person in every frame and leaves everyone and everything else as it was filmed. Version ${FACESTUDIO_V_VERSION} is the current release: it is available to registered NanoPocket users and paid for in credits.`,
  },
  {
    q: "What is Neo?",
    a: "Neo is the model behind Best quality: NanoPocket's first diffusion video model, trained and tuned in-house. Rather than pasting a face onto each frame, it draws the face again from your photo in every frame, so the result looks more like the person in the photo; on four of our own test clips its likeness to the photo averaged 0.54, against 0.37 for the engine Best quality used before (scored 0 to 1 by an independent face-recognition model). The expressions, light and movement come from your video. It changes the face, not the hair or the head shape (Headswap does those), swaps one person per video, costs the same as Best quality did, and takes longer: about 6–7 minutes for a 10-second 1080p clip once it starts. For the closest likeness, use a sharp, evenly lit photo of a face turned to the camera, without sunglasses, face tattoos, face jewellery or heavy make-up.",
  },
  {
    q: "How do I get in?",
    a: "You need a free NanoPocket account: sign in, then open the studio from the card on the NanoPocket homepage or from the page at nanopocket.ai/facestudio-v. The page itself, with its examples, needs no sign-in. Requests are queued, so a clip may wait for its turn on the GPU.",
  },
  {
    q: "How much does it cost?",
    a: `Each video is paid for in NanoPocket credits. The studio works out the price from the mode, the output size, the length of the clip and how many people are swapped, and shows it before you start. For example, a 10-second 1080p clip in Fast mode is about ${FACESTUDIO_V_FAST_10S_CREDITS} credits; Best quality and Headswap cost more, and 4K costs twice what 1080p does. If a video fails, or you cancel it while it is still waiting, the credits are returned; once it has started being made it can no longer be cancelled, and a Headswap video cannot be cancelled once you press Create. New accounts start with free credits.`,
  },
  {
    q: "How long can my clip be?",
    a: "Up to 60 seconds in Fast and Best quality, and up to 12 seconds in Headswap Best and Headswap Fast. Our GPU capacity is limited, so an account that has never topped up credits makes videos of up to 5 seconds in Fast and Best quality, and a 3-second Headswap clip for 80 credits, and its videos wait behind those of accounts that have. Topping up credits once gives the full lengths, a place at the front of the line, and keeps your finished videos for 7 days instead of 24 hours. Limits count a clip by its frames, at 30 frames per second at most: a 60 fps clip counts as twice as long as it plays. A longer video is not refused: the studio uses the first part of it, or the part you choose, exactly as you uploaded it (nothing is re-encoded), and tells you which part before you pay.",
  },
  {
    q: "Why is there a watermark on my video, and how do I remove it?",
    a: "Since October 18, 2026, a video made on an account that has never topped up credits carries a slowly moving, semi-transparent NanoPocket mark. Topping up credits once removes it from the videos you make afterwards. Free sign-up credits and trials do not count as a top-up, and a video that was already made keeps the mark it was made with.",
  },
  {
    q: "Can I swap any face I like?",
    a: "Only a face you have the right to use. The studio asks you to confirm that before it starts, and the examples on the page use stock-footage models and are labelled as AI-generated test renders. Do not publish swaps of real people without their permission.",
  },
  {
    q: "What happens to my uploads?",
    a: "The studio states that uploads are deleted within 24 hours and that a finished video is kept 24 hours, or 7 days for an account that has added credits. Read the NanoPocket privacy policy for how NanoPocket handles account data.",
  },
  {
    q: "What does it not do?",
    a: "It will not start without confirming you have the right to use the reference face, and when two people are equally prominent it asks you to choose instead of guessing. Frames where a head turns beyond the usable angle stay as filmed. The published figures are a first look measured on public talking-head clips, not a benchmark: no crowds, sports, masks or night footage beyond the clips shown.",
  },
];
