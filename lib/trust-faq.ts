/**
 * Two answers to what people most often hold against face and head swap sites (research 2026-12-19, promo-out/keyword-research-1219.md):
 * credits taken by renders that fail, subscriptions that renew on their own, and "head swaps" that only change the face.
 * Facts behind them: failed or cancelled jobs are refunded automatically (lib/credits-server.ts holds); no subscription and credits do
 * not expire while the account exists (/pricing, Terms section 5); auto top-up is opt-in (/credits). Never promise a refund for a
 * result someone dislikes: likeness refunds are by hand, on request.
 */
export const PAY_FAQ = {
  q: "Do I pay for a swap that fails, and is there a subscription?",
  a: "No, and no. If a video or image fails or is cancelled, its credits go back to your balance automatically. There is no subscription: credits are bought in one-off packs, each job shows its price before it starts, credits do not expire while your account exists, and automatic top-up stays off unless you turn it on.",
} as const;

export const HAIR_FAQ = {
  q: "My head swap kept the original hair. Is it a real head swap?",
  a: "A head swap changes the face, the hair and the head shape; a face swap changes only the face and keeps the video's hair. In the video studio, Fast and Best quality are face swaps; choose Headswap Fast or Headswap Best for the whole head. Use a photo where the hair is fully visible. If the result still shows the original person, the head swap tries again on its own (since December 18, 2026) at no extra credits.",
} as const;
