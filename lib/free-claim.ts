import "server-only";
import { createHmac } from "node:crypto";
import { cookies, headers } from "next/headers";

import { DEVICE_COOKIE, isDeviceId } from "@/lib/device-cookie";
import { emailDomain, isDisposableEmail } from "@/lib/disposable-email";
import { isAllowlistedDomain } from "@/lib/email-allowlist";
import { MAJOR_MAIL_PROVIDERS, TEMP_MAIL_PROVIDERS, mailProviderOf } from "@/lib/mail-provider";
import { aliasOfClaimedMailbox } from "@/lib/free-claim-alias";
import { numberedNameOfClaimedAccount } from "@/lib/free-claim-name";
import {
  EMAIL_SIGNUP_WINDOW_HOURS,
  SMALL_DOMAIN_WINDOW_DAYS,
  WATCH_WINDOW_HOURS,
  familyFarmed,
  farmVerdict,
  oddGmailName,
  plusTagged,
  watchFamily,
} from "@/lib/farm-rules";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Who may receive free credits.
 *
 * New accounts get a welcome grant and every account gets a small daily
 * top-up. Both are free, so both can be farmed by opening many accounts.
 * `free_credit_claim` (scripts/015) lets one account per device and one per
 * network (IP, for IP_WINDOW_DAYS) claim; this module works out those two
 * keys from the request and asks it.
 *
 * What this does and does not stop, honestly:
 *
 *   - It stops the common case: several accounts made from one browser, or
 *     from one connection, to collect the free credits again.
 *   - It refuses addresses on throwaway-inbox domains (lib/disposable-email.ts),
 *     the usual companion of a VPN when someone farms accounts, a +tag or
 *     Gmail-dots spelling of a mailbox that already claimed, and the same name
 *     with another number behind it soon after (lib/farm-rules.ts).
 *   - It does not stop someone who changes network *and* clears cookies (a VPN
 *     plus a fresh browser profile). Nothing based on IP and cookies can. The
 *     next steps up are a CAPTCHA at signup (Supabase supports Turnstile) and
 *     asking for a card or phone number before the free credits are released.
 *   - It can refuse a real person who shares a network with someone who
 *     already claimed (a dorm, an office, a mobile carrier, a household). That
 *     is why a blocked account can still buy credits, and why any account that
 *     has bought credits is treated as eligible again (see `isFreeEligible`).
 *
 * Neither key is stored raw. Both are HMAC'd with a server secret, so the
 * table cannot be turned back into IP addresses or cookie values.
 */

/** Accounts per device that may receive free credits. */
export const MAX_FREE_CLAIMS_PER_DEVICE = 1;
/** Accounts per network that may receive free credits within the window. */
export const MAX_FREE_CLAIMS_PER_IP = 1;
/**
 * Dynamic addresses get reassigned, so an IP is only held against someone for this long.
 *
 * 3 days, down from 30 on 2026-11-01. Of 87 refusals to then, 74 came within 24 hours of
 * the account they matched (someone opening account after account), while the IP-only
 * matches 7 to 24 days apart were each a single earlier account and a newcomer who never
 * used a tool: a reassigned address or a shared connection, not a second account. The
 * device check, which has no window, still catches the same browser coming back later.
 */
export const IP_WINDOW_DAYS = 3;

export type FreeClaimOutcome =
  | "granted"
  | "grandfathered"
  | "blocked_ip"
  | "blocked_device"
  | "blocked_email"
  | "blocked_domain";

export function isAllowedOutcome(o: FreeClaimOutcome): boolean {
  return o === "granted" || o === "grandfathered";
}

function secret(): string {
  // A dedicated secret is better, but the service role key already exists, is
  // server-only, and never changes meaning, so the feature works on deploy.
  const s =
    process.env.FREE_CLAIM_HASH_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error("no secret available to hash claim keys");
  return s;
}

function hash(kind: "ip" | "device", value: string): string {
  return createHmac("sha256", secret())
    .update(`${kind}:${value}`)
    .digest("hex")
    .slice(0, 32);
}

/**
 * Collapse an address to what identifies a subscriber: an IPv4 address as is,
 * an IPv6 address to its /64, because one household is handed a whole /64 and
 * can use any address in it.
 */
export function normalizeIp(raw: string): string | null {
  const ip = raw.trim().toLowerCase();
  if (!ip) return null;

  // IPv4-mapped IPv6 (::ffff:1.2.3.4)
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip);
  if (mapped) return mapped[1];

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) return ip;

  if (ip.includes(":")) {
    // Expand "::" so the first four groups can be taken reliably.
    const [head, tail = ""] = ip.split("::");
    const h = head ? head.split(":") : [];
    const t = tail ? tail.split(":") : [];
    if (h.length + t.length > 8) return null;
    const groups = ip.includes("::")
      ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t]
      : h;
    if (groups.length !== 8) return null;
    return (
      groups
        .slice(0, 4)
        .map((g) => g.replace(/^0+(?=.)/, ""))
        .join(":") + "::/64"
    );
  }
  return null;
}

/** The visitor's address as Vercel reports it (it overwrites the header). */
function clientIp(h: Headers): string | null {
  const real = h.get("x-real-ip");
  if (real) return normalizeIp(real);
  const fwd = h.get("x-forwarded-for");
  if (fwd) return normalizeIp(fwd.split(",")[0]);
  return null;
}

export interface ClaimKeys {
  ipHash: string | null;
  deviceHash: string | null;
}

/** Keys for the request being handled. Either may be null. */
export async function claimKeysFromRequest(): Promise<ClaimKeys> {
  const [h, c] = await Promise.all([headers(), cookies()]);
  const ip = clientIp(h);
  const device = c.get(DEVICE_COOKIE)?.value;
  return {
    ipHash: ip ? hash("ip", ip) : null,
    deviceHash: isDeviceId(device) ? hash("device", device) : null,
  };
}

function isMissingFunction(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42883" || // undefined_function
    error.code === "PGRST202" || // PostgREST: function not found in schema cache
    /free_credit_claim/.test(error.message ?? "") && /not (find|exist)|could not/i.test(error.message ?? "")
  );
}

/**
 * Record this account's claim and learn whether it may have free credits.
 *
 * Returns null when the claim could not be evaluated because migration 015
 * has not been applied. Callers treat that as "allowed" so a deploy that
 * lands before the migration does not strip free credits from every new
 * account, and it is logged loudly because it means the limit is not active.
 */
export async function claimFreeCredits(
  userId: string,
  options: { grandfather?: boolean } = {}
): Promise<FreeClaimOutcome | null> {
  const keys = await claimKeysFromRequest();
  const supabase = createAdminClient();

  let domain: string | null = null;
  let provider: string | null = null;
  let authProvider: string | null = null;
  let family: string | null = null;

  if (!options.grandfather) {
    const { data: found } = await supabase.auth.admin.getUserById(userId);
    authProvider = (found?.user?.app_metadata?.provider as string | undefined) ?? null;
    domain = emailDomain(found?.user?.email);
    provider = domain ? await mailProviderOf(domain) : null;
    let refuseEmail = isDisposableEmail(found?.user?.email);
    if (!refuseEmail && provider && domain) {
      try {
        refuseEmail = await isTempMailProvider(supabase, provider, domain);
      } catch (err: unknown) {
        console.error("[free-claim] mail provider check failed:", err instanceof Error ? err.message : err);
      }
    }
    if (!refuseEmail && plusTagged(found?.user?.email)) {
      console.warn("[free-claim] free credits withheld: a +tag address");
      refuseEmail = true;
    }
    if (!refuseEmail && oddGmailName(found?.user?.email, authProvider)) {
      console.warn("[free-claim] free credits withheld: a Gmail name with 2+ dots or - _, signed up with email");
      refuseEmail = true;
    }
    family = watchFamily(found?.user?.email, authProvider);
    if (!refuseEmail && family) {
      try {
        if (await familyAlreadyFarmed(supabase, family)) {
          console.warn(`[free-claim] free credits withheld: watched family ${family} already used a grant up without buying`);
          refuseEmail = true;
        }
      } catch (err: unknown) {
        console.error("[free-claim] watched family check failed:", err instanceof Error ? err.message : err);
      }
    }
    if (!refuseEmail) {
      try {
        refuseEmail = await aliasOfClaimedMailbox(supabase, userId, found?.user?.email);
      } catch (err: unknown) {
        // The device and network checks below still run.
        console.error("[free-claim] alias check failed:", err instanceof Error ? err.message : err);
      }
    }
    if (!refuseEmail) {
      try {
        refuseEmail = await numberedNameOfClaimedAccount(supabase, userId, found?.user?.email, found?.user?.created_at);
      } catch (err: unknown) {
        console.error("[free-claim] numbered name check failed:", err instanceof Error ? err.message : err);
      }
    }
    // Email sign-ups (not Google) get the free credits only on the allowlist (lib/email-allowlist.ts)
    // or on a domain where some account has paid. Checked last: the rules above say more precisely why.
    let refusedAs: "blocked_email" | "blocked_domain" = "blocked_email";
    if (!refuseEmail && authProvider === "email" && domain && !isAllowlistedDomain(domain)) {
      let paid = true; // a failed lookup must not cost anyone their credits
      try {
        paid = await domainHasBuyer(supabase, domain);
      } catch (err: unknown) {
        console.error("[free-claim] buyer domain check failed:", err instanceof Error ? err.message : err);
      }
      if (!paid) {
        console.warn(`[free-claim] free credits withheld: ${domain} is not on the email allowlist and has no buyer`);
        refuseEmail = true;
        refusedAs = "blocked_domain";
      }
    }
    if (refuseEmail) {
      // Recorded like any other verdict (one per account), so it is asked once.
      const row = { user_id: userId, outcome: refusedAs, ip_hash: keys.ipHash, device_hash: keys.deviceHash };
      let { error } = await supabase
        .from("free_credit_claims")
        .upsert(row, { onConflict: "user_id", ignoreDuplicates: true });
      // 23514: 'blocked_domain' is not allowed yet (migration 032 not applied); record it as blocked_email.
      if (error?.code === "23514" && refusedAs === "blocked_domain") {
        ({ error } = await supabase
          .from("free_credit_claims")
          .upsert({ ...row, outcome: "blocked_email" }, { onConflict: "user_id", ignoreDuplicates: true }));
      }
      if (error) throw new Error(`free claim (email) failed: ${error.message}`);
      await recordMailProvider(supabase, userId, domain, provider, authProvider, family);
      return (await getFreeClaimOutcome(userId)) ?? refusedAs;
    }
  }

  const { data, error } = await supabase.rpc("free_credit_claim", {
    p_user_id: userId,
    p_ip_hash: keys.ipHash,
    p_device_hash: keys.deviceHash,
    p_max_per_ip: MAX_FREE_CLAIMS_PER_IP,
    p_max_per_device: MAX_FREE_CLAIMS_PER_DEVICE,
    p_ip_window_days: IP_WINDOW_DAYS,
    p_grandfather: options.grandfather === true,
  });

  if (error) {
    if (isMissingFunction(error)) {
      console.error(
        "[free-claim] free_credit_claim() is missing: apply scripts/015_create_free_credit_claims.sql. The free-credit limit is NOT active."
      );
      return null;
    }
    throw new Error(`free_credit_claim failed: ${error.message}`);
  }

  const outcome = (data as { outcome?: string } | null)?.outcome;
  await recordMailProvider(supabase, userId, domain, provider, authProvider, family);
  if (
    outcome === "granted" ||
    outcome === "grandfathered" ||
    outcome === "blocked_ip" ||
    outcome === "blocked_device" ||
    outcome === "blocked_email" ||
    outcome === "blocked_domain"
  ) {
    return outcome;
  }
  throw new Error("free_credit_claim returned an unexpected result");
}

/**
 * A server that receives mail for other domains among our recent sign-ups, and is not a big mail provider, is treated as temp mail:
 * a real company's mail server serves its own domain, while a temp-mail service or a farm puts every new domain on the same machine.
 * And a small domain that keeps opening free accounts is a farm's own. The thresholds are in lib/farm-rules.ts.
 */
export { MAX_OTHER_DOMAINS_PER_MAIL_SERVER } from "@/lib/farm-rules";
const MAIL_SERVER_WINDOW_DAYS = 90;

type AdminClient = ReturnType<typeof createAdminClient>;

/** True when free credits should be refused because of who receives this address's mail. */
async function isTempMailProvider(supabase: AdminClient, provider: string, domain: string): Promise<boolean> {
  if (TEMP_MAIL_PROVIDERS.has(provider)) return true;
  if (MAJOR_MAIL_PROVIDERS.has(provider)) return false;
  const since = new Date(Date.now() - MAIL_SERVER_WINDOW_DAYS * 86_400_000).toISOString();
  const sinceSmall = new Date(Date.now() - SMALL_DOMAIN_WINDOW_DAYS * 86_400_000).toISOString();
  const same = await supabase
    .from("free_credit_claims")
    .select("user_id", { count: "exact", head: true })
    .eq("email_domain", domain)
    .eq("outcome", "granted")
    .gte("created_at", sinceSmall);
  const { data, error } = await supabase
    .from("free_credit_claims")
    .select("email_domain")
    .eq("mail_provider", provider)
    .neq("email_domain", domain)
    .gte("created_at", since)
    .limit(200);
  // 42703: the columns are not there yet (migration 027 not applied). Do not refuse then.
  if (error) {
    if (error.code !== "42703" && error.code !== "PGRST204") console.error("[free-claim] mail provider lookup failed:", error.message);
    return false;
  }
  const others = new Set((data ?? []).map((r: { email_domain: string | null }) => r.email_domain).filter(Boolean));
  const verdict = farmVerdict(
    { provider, otherDomains: others.size, sameDomainGranted: same.error ? 0 : same.count ?? 0 },
    TEMP_MAIL_PROVIDERS,
    MAJOR_MAIL_PROVIDERS
  );
  if (verdict.refuse) console.warn(`[free-claim] free credits withheld for a sign-up on ${domain}: ${verdict.why}`);
  return verdict.refuse;
}

/** Store the address's domain and mail provider on the claim, so the rule above can learn. */
async function recordMailProvider(
  supabase: AdminClient,
  userId: string,
  domain: string | null,
  provider: string | null,
  authProvider: string | null = null,
  family: string | null = null
): Promise<void> {
  if (authProvider) {
    // Its own update: before scripts/031 the columns are missing, and the domain and provider below must still be stored.
    const { error } = await supabase
      .from("free_credit_claims")
      .update({ auth_provider: authProvider, watch_family: family })
      .eq("user_id", userId);
    if (error && error.code !== "42703" && error.code !== "PGRST204") {
      console.error("[free-claim] could not record the sign-in method:", error.message);
    }
  }
  if (!domain && !provider) return;
  const { error } = await supabase
    .from("free_credit_claims")
    .update({ email_domain: domain, mail_provider: provider })
    .eq("user_id", userId);
  if (error && error.code !== "42703" && error.code !== "PGRST204") {
    console.error("[free-claim] could not record mail provider:", error.message);
  }
}

/** The verdict already recorded for an account, or null if there is none. */
export async function getFreeClaimOutcome(
  userId: string
): Promise<FreeClaimOutcome | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("free_credit_claims")
    .select("outcome")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    // 42P01: the table is not there yet (migration 015 not applied).
    if (error.code === "42P01" || error.code === "PGRST205") return null;
    throw new Error(`Failed to read free claim: ${error.message}`);
  }
  const outcome = (data as { outcome?: string } | null)?.outcome;
  return outcome === "granted" ||
    outcome === "grandfathered" ||
    outcome === "blocked_ip" ||
    outcome === "blocked_device" ||
    outcome === "blocked_email" ||
    outcome === "blocked_domain"
    ? outcome
    : null;
}

/**
 * Whether some account on this email domain has paid (credits or a licence): our own allowlist.
 * Domains are on claims from 2026-11-23 on; older buyers' domains are in PAID_DOMAINS_SEED.
 */
async function domainHasBuyer(supabase: AdminClient, domain: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("free_credit_claims")
    .select("user_id")
    .eq("email_domain", domain)
    .limit(500);
  if (error) throw new Error(error.message);
  const ids = (data ?? []).map((r: { user_id: string }) => r.user_id);
  if (!ids.length) return false;
  const bought = await supabase.from("credit_ledger").select("id").eq("kind", "purchase").in("user_id", ids).limit(1);
  if (bought.error) throw new Error(bought.error.message);
  if (bought.data?.length) return true;
  const licensed = await supabase
    .from("licenses")
    .select("id")
    .not("stripe_payment_intent_id", "is", null)
    .in("user_id", ids)
    .limit(1);
  if (licensed.error) throw new Error(licensed.error.message);
  return Boolean(licensed.data?.length);
}

/** How many accounts that signed up with email got the welcome credits in the last EMAIL_SIGNUP_WINDOW_HOURS (for /admin/credits). */
export async function emailSignupsGrantedRecently(supabase: AdminClient): Promise<number> {
  const since = new Date(Date.now() - EMAIL_SIGNUP_WINDOW_HOURS * 3600 * 1000).toISOString();
  const { count, error } = await supabase
    .from("free_credit_claims")
    .select("user_id", { count: "exact", head: true })
    .eq("outcome", "granted")
    .eq("auth_provider", "email")
    .gte("created_at", since);
  if (error) {
    if (error.code === "42703" || error.code === "PGRST204") return 0;
    throw new Error(error.message);
  }
  return count ?? 0;
}


/** Whether an account of this watched family got the welcome credits lately and used them up without buying (lib/farm-rules.ts). */
async function familyAlreadyFarmed(supabase: AdminClient, family: string): Promise<boolean> {
  const since = new Date(Date.now() - WATCH_WINDOW_HOURS * 3600 * 1000).toISOString();
  const claims = await supabase
    .from("free_credit_claims")
    .select("user_id")
    .eq("outcome", "granted")
    .eq("watch_family", family)
    .gte("created_at", since)
    .limit(50);
  if (claims.error) {
    if (claims.error.code === "42703" || claims.error.code === "PGRST204") return false;
    throw new Error(claims.error.message);
  }
  const ids = (claims.data ?? []).map((r) => String((r as { user_id: string }).user_id));
  if (ids.length === 0) return false;
  const ledger = await supabase.from("credit_ledger").select("user_id, kind, amount").in("user_id", ids).in("kind", ["spend", "purchase"]);
  if (ledger.error) throw new Error(ledger.error.message);
  const by = new Map<string, { spent: number; bought: boolean }>();
  for (const row of ledger.data ?? []) {
    const r = row as { user_id: string; kind: string; amount: number };
    const a = by.get(r.user_id) ?? { spent: 0, bought: false };
    if (r.kind === "spend") a.spent += -Number(r.amount);
    else a.bought = true;
    by.set(r.user_id, a);
  }
  return familyFarmed([...by.values()]);
}
