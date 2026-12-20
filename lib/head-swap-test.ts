/**
 * /head-swap-test data: five AI head swap tools on the same five photos.
 * Rules: say we make NanoPocket; show every result unedited; keep the tests another tool won; no links to rival sites (owner 12/20).
 */

export const HEAD_SWAP_TEST_READY = true;
export const HEAD_SWAP_TEST_READ_ON = "20 December 2026";
export const HEAD_SWAP_TEST_READ_ON_ISO = "2026-12-20";

export type Tool = "NanoPocket" | "Magic Hour" | "HeadSwap.app" | "Vidnoz" | "VidMage";
export const TOOLS: Tool[] = ["NanoPocket", "VidMage", "Magic Hour", "HeadSwap.app", "Vidnoz"];

export const TOOL_LINKS: Partial<Record<Tool, string>> = { NanoPocket: "/headswap-pro" };

export type Grade = "good" | "mid" | "bad" | "na";
export const GRADE_LABEL: Record<Grade, string> = { good: "Good", mid: "Mixed", bad: "Poor", na: "Not notable" };

export const SCORECARD: { row: string; cells: Record<Tool, [Grade, string]> }[] = [
  { row: "Group photo: swap one chosen person", cells: {
    NanoPocket: ["good", "Only one that changed just her"],
    VidMage: ["mid", "Weak likeness"],
    "Magic Hour": ["bad", "Also changed the man"],
    "HeadSwap.app": ["bad", "Changed both women"],
    Vidnoz: ["bad", "Failed"] } },
  { row: "Hand over the face", cells: {
    NanoPocket: ["good", "Hand kept, head changed"],
    VidMage: ["good", "Handled well"],
    "Magic Hour": ["na", "—"],
    "HeadSwap.app": ["bad", "Can't handle it"],
    Vidnoz: ["bad", "Removed the hand"] } },
  { row: "Output resolution", cells: {
    NanoPocket: ["good", "High (up to 4096 px)"],
    VidMage: ["good", "Good on large portraits"],
    "Magic Hour": ["bad", "Low (640 px)"],
    "HeadSwap.app": ["mid", "Low"],
    Vidnoz: ["mid", "Upscaled, still soft"] } },
  { row: "Looks like the reference", cells: {
    NanoPocket: ["good", "Good on single portraits"],
    VidMage: ["good", "Good, incl. side profiles"],
    "Magic Hour": ["bad", "Weak"],
    "HeadSwap.app": ["good", "Better than Magic Hour, Vidnoz"],
    Vidnoz: ["bad", "Weak"] } },
  { row: "Small face in the frame", cells: {
    NanoPocket: ["good", "Decent"],
    VidMage: ["mid", "Head too big for the body"],
    "Magic Hour": ["bad", "Poor"],
    "HeadSwap.app": ["good", "Decent"],
    Vidnoz: ["bad", "Pasted on as a rectangle"] } },
  { row: "Side profile, laughing", cells: {
    NanoPocket: ["mid", "Less natural than VidMage"],
    VidMage: ["good", "Best in the test"],
    "Magic Hour": ["na", "—"],
    "HeadSwap.app": ["bad", "Poor"],
    Vidnoz: ["bad", "Failed"] } },
  { row: "Speed", cells: {
    NanoPocket: ["mid", "Average"],
    VidMage: ["mid", "Moderate"],
    "Magic Hour": ["good", "Near-instant"],
    "HeadSwap.app": ["na", "—"],
    Vidnoz: ["bad", "Slow"] } },
  { row: "Free-account catch", cells: {
    NanoPocket: ["mid", "NanoPocket.ai watermark"],
    VidMage: ["na", "—"],
    "Magic Hour": ["na", "—"],
    "HeadSwap.app": ["bad", "Watermark"],
    Vidnoz: ["na", "—"] } },
];

export const VERDICTS: Record<Tool, { verdict: string; good: string[]; bad: string[] }> = {
  NanoPocket: {
    verdict: "Our tool. The pick for group photos, hands over the face and high resolution; VidMage did better on side profiles.",
    good: [
      "The only tool in the test that changed just the chosen person in the group photo; the others were left as they were.",
      "A hand over the face stays; the head behind it changes.",
      "High-resolution files (up to 4096 px in this test).",
      "Good likeness on single-person photos.",
    ],
    bad: [
      "Side profiles look less natural than VidMage's.",
      "Group photo: the new hair came out slicked back rather than the reference's curls.",
      "Average speed.",
      "Free results carry a NanoPocket.ai watermark until the first top-up.",
    ],
  },
  VidMage: {
    verdict: "The one to beat for single portraits and side profiles. Weaker on group photos and tiny faces.",
    good: ["Best likeness on single-person photos in this test.", "Side profiles still look like the reference.", "Handles a hand over the face."],
    bad: ["Group photo: the chosen person didn't look much like the reference.", "Small faces: the new head comes out too big for the body."],
  },
  "Magic Hour": {
    verdict: "The fastest by far, but its results were the weakest on quality in our five tests.",
    good: ["Results come back almost instantly."],
    bad: ["640 px files that look soft when zoomed.", "Group photo: it changed the man as well as the chosen woman.", "Weak likeness; small faces don't work well."],
  },
  "HeadSwap.app": {
    verdict: "Good likeness and small faces, held back by the watermark, low resolution and group photos.",
    good: ["Better likeness than Magic Hour and Vidnoz.", "Small faces look decent."],
    bad: ["Can't handle a hand over the face.", "Low resolution and a watermark on free results.", "Group photo: it swapped both women instead of only the chosen one."],
  },
  Vidnoz: {
    verdict: "Slow, and the results weren't worth the wait.",
    good: ["Large output files (it appears to upscale)."],
    bad: ["Upscaling doesn't add detail.", "The hand over the face disappeared.", "Two of five tests returned no usable result."],
  },
};

export type SceneResult = { tool: Tool; img?: string; w?: number; h?: number; failed?: boolean };
export type Scene = {
  id: string;
  title: string;
  why: string;
  takeaway: string;
  target: { img?: string; credit: string; creditUrl: string };
  reference: { img?: string };
  results: SceneResult[];
};

const P = "/head-swap-test";
const toolFile: Record<Tool, string> = {
  NanoPocket: "nanopocket",
  VidMage: "vidmage",
  "Magic Hour": "magic-hour",
  "HeadSwap.app": "headswap-app",
  Vidnoz: "vidnoz",
};

export const SCENES: Scene[] = [
  {
    id: "group",
    title: "Group photo: swap one chosen person",
    why: "Only the woman on the right should change. Everyone else must stay exactly as they were.",
    takeaway: "NanoPocket was the only tool that changed just her. Magic Hour also changed the man, HeadSwap.app changed both women, VidMage's swap looked little like the reference and Vidnoz returned nothing. Our weak spot here: the hair came out slicked back instead of curly.",
    target: { img: `${P}/group-target.jpg`, credit: "Enforce Nongtdu / Pexels", creditUrl: "https://www.pexels.com/" },
    reference: { img: `${P}/group-reference.jpg` },
    results: TOOLS.map((t) => ({
      tool: t,
      img: t === "Vidnoz" ? undefined : `${P}/group-${toolFile[t]}.jpg`,
      w: t === "Vidnoz" ? undefined : 762,
      h: t === "Vidnoz" ? undefined : 720,
      failed: t === "Vidnoz" || undefined,
    })),
  },
  {
    id: "hand",
    title: "Hand covering part of the face",
    why: "A real swap keeps the hand in front and changes the head behind it.",
    takeaway: "NanoPocket and VidMage kept the hand. Vidnoz removed it; HeadSwap.app could not handle it.",
    target: { img: `${P}/hand-target.jpg`, credit: "Nam Phong Bùi / Pexels", creditUrl: "https://www.pexels.com/" },
    reference: { img: `${P}/hand-reference.jpg` },
    results: TOOLS.map((t) => ({
      tool: t,
      img: `${P}/hand-${toolFile[t]}.jpg`,
      w: 630,
      h: 720,
    })),
  },
  {
    id: "smallface",
    title: "Full body, small face",
    why: "The head is a small part of the frame, so there are few pixels to work with.",
    takeaway: "NanoPocket and HeadSwap.app were decent. VidMage made the head too big for the body; Vidnoz pasted the reference on as a rectangle.",
    target: { img: `${P}/smallface-target.jpg`, credit: "Miriam Alonso / Pexels", creditUrl: "https://www.pexels.com/" },
    reference: { img: `${P}/smallface-reference.jpg` },
    results: TOOLS.map((t) => ({
      tool: t,
      img: `${P}/smallface-${toolFile[t]}.jpg`,
      w: 565,
      h: 720,
    })),
  },
  {
    id: "hair",
    title: "Long hair to a new hairstyle",
    why: "A real head swap changes the hair too, not only the face.",
    takeaway: "Check the hair line and the ends: a face swap would leave the original hair in place.",
    target: { img: `${P}/hair-target.jpg`, credit: "Katia Damyan / Pexels", creditUrl: "https://www.pexels.com/" },
    reference: { img: `${P}/hair-reference.jpg` },
    results: TOOLS.map((t) => ({
      tool: t,
      img: `${P}/hair-${toolFile[t]}.jpg`,
      w: 597,
      h: 720,
    })),
  },
  {
    id: "laugh",
    title: "Big laugh, side angle",
    why: "Expression, teeth and a turned head are where swaps usually break.",
    takeaway: "VidMage did best here; ours was less natural. Vidnoz failed.",
    target: { img: `${P}/laugh-target.jpg`, credit: "Mikhail Nilov / Pexels", creditUrl: "https://www.pexels.com/" },
    reference: { img: `${P}/laugh-reference.jpg` },
    results: TOOLS.map((t) => ({
      tool: t,
      img: t === "Vidnoz" ? undefined : `${P}/laugh-${toolFile[t]}.jpg`,
      w: t === "Vidnoz" ? undefined : 605,
      h: t === "Vidnoz" ? undefined : 720,
      failed: t === "Vidnoz" || undefined,
    })),
  },
];
