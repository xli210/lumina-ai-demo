import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { AFTER_SIGN_IN, NEXT_COOKIE, safeNext } from "@/lib/auth-next";
import { recordFirstTouch } from "@/lib/first-touch-server";

/**
 * Map raw Supabase/PKCE errors to user-friendly messages.
 */
function friendlyCallbackError(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("pkce") || lower.includes("code verifier"))
    return "Your sign-in link is no longer valid. This can happen if you opened it in a different browser. Please try signing in again.";
  if (lower.includes("expired"))
    return "Your link has expired. Please try again.";
  if (lower.includes("already been used") || lower.includes("already used"))
    return "This link has already been used. Please sign in or request a new link.";
  if (lower.includes("rate limit") || lower.includes("too many"))
    return "Too many attempts. Please wait a few minutes and try again.";
  return raw;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Query string first, then the cookie set before the provider / email trip.
  const jar = await cookies();
  const safeDest =
    safeNext(searchParams.get("next")) ?? safeNext(jar.get(NEXT_COOKIE)?.value) ?? AFTER_SIGN_IN;
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  // If Supabase sent an error directly (e.g. access_denied)
  if (errorParam) {
    const msg = friendlyCallbackError(errorDescription || errorParam);
    return NextResponse.redirect(
      `${origin}/auth/login?error=${encodeURIComponent(msg)}`
    );
  }

  // Prevent open-redirect attacks: only allow relative paths on this origin

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      jar.delete(NEXT_COOKIE);
      // A new account: note where it came from now, while this is still the browser that signed up
      // (Google) or with the touch saved on the account at sign-up (email).
      const user = data?.user;
      if (user && Date.now() - Date.parse(user.created_at) < 60 * 60 * 1000) {
        await recordFirstTouch(user.id);
      }
      return NextResponse.redirect(`${origin}${safeDest}`);
    }
    const msg = friendlyCallbackError(error.message);
    return NextResponse.redirect(
      `${origin}/auth/login?error=${encodeURIComponent(msg)}`
    );
  }

  // No code and no error — shouldn't happen, redirect to login
  return NextResponse.redirect(
    `${origin}/auth/login?error=${encodeURIComponent(
      "Invalid authentication link. Please try signing in again."
    )}`
  );
}
