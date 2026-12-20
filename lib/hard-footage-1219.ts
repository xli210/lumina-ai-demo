/**
 * Hard-footage re-test on the live studio, 2026-12-19 (promo-out/hardcase-results/scores-1219.md): ten stock clips of the cases people
 * say break face swaps, one AI-generated new face per clip, one run per clip and mode, judged by a face-recognition model we do not use
 * to make swaps (SFace). Value = share of frames where the face is closer to the new photo than to the person filmed.
 * Glitch fix is left out on purpose: it scored lower than plain Fast on three clips, so never publish it as a likeness gain.
 */
export const HARD_TESTED = "December 19, 2026";
export const HARD_ROWS: ReadonlyArray<{ clip: string; fast: number; neo: number }> = [
  { clip: "Turning to a full profile", fast: 100, neo: 100 },
  { clip: "Dim light, profile turning back", fast: 100, neo: 100 },
  { clip: "An arm sweeping across the face", fast: 100, neo: 100 },
  { clip: "Hand over the face, with glasses", fast: 37, neo: 100 },
  { clip: "Head tipped back", fast: 100, neo: 90 },
  { clip: "Smoke and purple light", fast: 100, neo: 96 },
  { clip: "A whole dance", fast: 88, neo: 82 },
  { clip: "Group dance, sleeves across faces", fast: 52, neo: 87 },
  { clip: "Laughing, hands in the hair", fast: 99, neo: 45 },
  { clip: "Orange light, both hands at the face", fast: 61, neo: 0 },
];
/** Clips where the better of the two modes reached at least 87% of frames. */
export const HARD_BEST_OF_TWO_87 = HARD_ROWS.filter((r) => Math.max(r.fast, r.neo) >= 87).length;
