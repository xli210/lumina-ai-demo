import "server-only";

import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  FIRST_TOUCH_COOKIE,
  encodeFirstTouch,
  firstTouchSource,
  parseFirstTouch,
  type FirstTouch,
} from "@/lib/first-touch";

/**
 * Key in the account's user_metadata that carries the first touch of the browser the account was
 * opened in. The confirmation email is often opened in another browser (a mail app's own browser,
 * a phone), which has no np_ft cookie or a new one whose landing page is /auth/login: on 12/17 two
 * of three app buyers came out as "direct /auth/login" that way. The sign-up form runs in the
 * browser that saw the landing page, so it writes the touch onto the account itself.
 */
export const FIRST_TOUCH_META_KEY = "np_ft";

/** This browser's first touch, if it has one. */
export async function readFirstTouch(): Promise<FirstTouch | null> {
  try {
    return parseFirstTouch((await cookies()).get(FIRST_TOUCH_COOKIE)?.value);
  } catch {
    return null;
  }
}

/**
 * The first touch to pass as user_metadata to signUp / signInWithOtp, from this browser's cookie.
 * Empty when the browser has none.
 */
export async function firstTouchSignUpData(): Promise<Record<string, string>> {
  const touch = await readFirstTouch();
  return touch ? { [FIRST_TOUCH_META_KEY]: encodeFirstTouch(touch) } : {};
}

/**
 * Copy the account's first touch onto it, once: the first row for an account stays
 * (scripts/025). Called when a new account is first given credits, right after a new account's
 * first sign-in (app/auth/callback) and at every checkout, so an account that only ever buys a
 * licence is covered too.
 *
 * The touch saved on the account at sign-up wins over this browser's cookie: the browser the
 * account was opened in saw the real landing page, and this one may only have seen the sign-in
 * page (see FIRST_TOUCH_META_KEY).
 *
 * An account opened before the cookie existed picks up a first touch dated after it was opened.
 * That row is kept but says nothing about how the person found us; reads compare `first_seen_at`
 * with the account's `created_at` (see the query in scripts/025).
 *
 * Never throws: a missing table or a failed write must not stop a grant or a checkout.
 */
export async function recordFirstTouch(userId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const { data: existing, error: readError } = await admin
      .from("first_touches")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (readError?.code === "42P01") return;
    if (existing) return;

    let touch: FirstTouch | null = null;
    try {
      const { data } = await admin.auth.admin.getUserById(userId);
      const saved = data.user?.user_metadata?.[FIRST_TOUCH_META_KEY];
      touch = typeof saved === "string" ? parseFirstTouch(saved) : null;
    } catch {
      /* fall back to the cookie */
    }
    touch ??= await readFirstTouch();
    if (!touch) return;

    const { error } = await admin
      .from("first_touches")
      .upsert(
        {
          user_id: userId,
          source: firstTouchSource(touch),
          referrer_host: touch.ref || null,
          landing_path: touch.landing,
          utm_source: touch.utmSource || null,
          utm_medium: touch.utmMedium || null,
          utm_campaign: touch.utmCampaign || null,
          click_id: touch.click || null,
          first_seen_at: new Date(touch.at * 1000).toISOString(),
        },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
    if (error && error.code !== "42P01") console.error("[first-touch] record failed:", error.message);
  } catch (err: unknown) {
    console.error("[first-touch] record failed:", err instanceof Error ? err.message : err);
  }
}

/**
 * The first touch as Stripe checkout metadata, so a purchase carries its source on its own.
 * The account's recorded first touch when there is one (it may come from the browser the account
 * was opened in), else this browser's cookie.
 */
export async function firstTouchMetadata(userId?: string): Promise<Record<string, string>> {
  if (userId) {
    try {
      const { data } = await createAdminClient()
        .from("first_touches")
        .select("source, landing_path, first_seen_at")
        .eq("user_id", userId)
        .maybeSingle();
      if (data) {
        return {
          ft_source: String(data.source ?? ""),
          ft_landing: String(data.landing_path ?? ""),
          ft_at: String(data.first_seen_at ?? ""),
        };
      }
    } catch {
      /* fall back to the cookie */
    }
  }
  const touch = await readFirstTouch();
  if (!touch) return {};
  return {
    ft_source: firstTouchSource(touch),
    ft_landing: touch.landing,
    ft_at: new Date(touch.at * 1000).toISOString(),
  };
}
