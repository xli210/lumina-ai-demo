/**
 * Whether an address's mail looks like an account farm's, from what earlier sign-ups tell (lib/free-claim.ts asks, then records the
 * domain and the mail provider of every claim, so the rules learn by themselves).
 *
 * 2026-11-28: four accounts on thinkatime.com and one on tipsfuel.com, random local parts (wifono7010, geliwe2650, ...), each spent its
 * welcome credits on HeadSwap Pro within minutes. Both domains receive their mail on one machine (159.203.157.224, mail.<domain>). The
 * rule then in force refused a mail server only once it had served two OTHER domains, and a farm that keeps to one or two domains never
 * reached that: every account of the same domain was let through. So:
 *
 *   1. a provider already known as temp mail: refused;
 *   2. a big mail provider (Gmail, Outlook, Google Workspace, ...): never refused by these rules;
 *   3. a mail server the domain runs itself (an "ip:" key, mail.<domain>): refused once it serves one other domain of our sign-ups;
 *      a real company's own server serves its own domain;
 *   4. any other provider: refused once it serves two other domains (as before);
 *   5. a domain that is not on a big provider and already had MAX_GRANTED_PER_SMALL_DOMAIN accounts granted free credits within
 *      SMALL_DOMAIN_WINDOW_DAYS: refused (a farm's single domain; a real small company rarely opens that many free accounts a week).
 *
 * A refusal only withholds the free credits: the account still signs in and can buy (see lib/free-claim.ts).
 */

export const MAX_OTHER_DOMAINS_PER_MAIL_SERVER = 2;
export const MAX_OTHER_DOMAINS_PER_OWN_SERVER = 1;
export const MAX_GRANTED_PER_SMALL_DOMAIN = 2;
export const SMALL_DOMAIN_WINDOW_DAYS = 7;

export interface FarmFacts {
  /** The mail provider key of the address (lib/mail-provider.ts mailProviderOf), or null when it could not be told. */
  provider: string | null;
  /** Other email domains among recent sign-ups that share this provider. */
  otherDomains: number;
  /** Accounts on this same domain granted free credits within SMALL_DOMAIN_WINDOW_DAYS. */
  sameDomainGranted: number;
}

export interface FarmVerdict {
  refuse: boolean;
  why: string | null;
}

export function farmVerdict(f: FarmFacts, tempProviders: ReadonlySet<string>, majorProviders: ReadonlySet<string>): FarmVerdict {
  const p = f.provider;
  if (!p) return { refuse: false, why: null };                       // the mail server could not be told: nothing to go on
  if (tempProviders.has(p)) return { refuse: true, why: "temp-mail provider " + p };
  if (majorProviders.has(p)) return { refuse: false, why: null };
  const own = p.startsWith("ip:");
  const limit = own ? MAX_OTHER_DOMAINS_PER_OWN_SERVER : MAX_OTHER_DOMAINS_PER_MAIL_SERVER;
  if (f.otherDomains >= limit) {
    return { refuse: true, why: `${own ? "own mail server" : "mail server"} ${p} serves ${f.otherDomains} other sign-up domain(s)` };
  }
  if (f.sameDomainGranted >= MAX_GRANTED_PER_SMALL_DOMAIN) {
    return { refuse: true, why: `${f.sameDomainGranted} accounts of this domain already had free credits in ${SMALL_DOMAIN_WINDOW_DAYS} days` };
  }
  return { refuse: false, why: null };
}

/**
 * The same name with another number at the end.
 *
 * 2026-12-03: one person opened three outlook.com accounts in seven hours, the same six letters with a different number behind them,
 * each time with another device and network, and spent every welcome grant on HeadSwap Pro. A big mail provider is not refused by the
 * rules above, so nothing stopped it. Over the 40 days before, accounts like that (same domain, same letters, opened close together)
 * were 5 groups, 11 accounts, none of which ever bought.
 *
 * A short name can be two people (michael84, michael91), so how close together depends on its length: LONG_NAME letters or more within
 * LONG_NAME_WINDOW_DAYS, at least SHORT_NAME letters within SHORT_NAME_WINDOW_HOURS, shorter names never. At least one of the two must
 * end in a number, so john.smith and johnsmith are left alone.
 */
export const SHORT_NAME = 6;
export const LONG_NAME = 10;
export const SHORT_NAME_WINDOW_HOURS = 24;
export const LONG_NAME_WINDOW_DAYS = 7;

function splitName(email: string | null | undefined): { name: string; number: string; domain: string } | null {
  const address = email?.trim().toLowerCase();
  if (!address) return null;
  const at = address.lastIndexOf("@");
  if (at <= 0 || at === address.length - 1) return null;
  const local = address.slice(0, at).split("+")[0].replace(/\./g, "");
  const m = /^(.*?)(\d*)$/.exec(local);
  const domain = address.slice(at + 1);
  return m ? { name: m[1], number: m[2], domain: domain === "googlemail.com" ? "gmail.com" : domain } : null;
}

/** How long before this account another one of the same name counts. 0: this name is too short to say anything. */
export function numberedNameWindowMs(email: string | null | undefined): number {
  const address = email && email.includes("@") ? email : `${email ?? ""}@x`;
  const name = splitName(address)?.name ?? "";
  if (name.length >= LONG_NAME) return LONG_NAME_WINDOW_DAYS * 86_400_000;
  if (name.length >= SHORT_NAME) return SHORT_NAME_WINDOW_HOURS * 3_600_000;
  return 0;
}

/** Whether `other` is `email`'s name with another number, opened `apartMs` before it and within that name's window. */
export function sameNameOtherNumber(email: string | null | undefined, other: string | null | undefined, apartMs: number): boolean {
  const a = splitName(email);
  const b = splitName(other);
  if (!a || !b || a.domain !== b.domain || a.name !== b.name || a.number === b.number) return false;
  return apartMs >= 0 && apartMs <= numberedNameWindowMs(email);
}

/**
 * A long run of letters as the whole name of an Outlook or Hotmail address opened with a password.
 *
 * 2026-12-18: one person opened 26 outlook.com / hotmail.com accounts in a day, each a run of 16 to 27 letters (sometimes a number
 * behind it), no dots or other marks, every one with email and password, nearly every one on another device and network, and spent each
 * welcome grant on HeadSwap Pro or SpotEdit. Microsoft is a big mail provider, so the rules above never refuse it, and the names are all
 * different, so the numbered-name rule does not see them. Before that day only 4 accounts of this shape had ever signed up, none paid.
 *
 * Sign-ins through Google or another provider are left alone, and so is any name with a dot, underscore or hyphen.
 */
export const LONG_MICROSOFT_NAME = 16;
const MICROSOFT_MAIL = /^(outlook|hotmail|live|msn)\.[a-z.]+$/;

export function longMicrosoftName(email: string | null | undefined, authProvider: string | null | undefined): boolean {
  if ((authProvider ?? "email") !== "email") return false;
  const address = email?.trim().toLowerCase();
  if (!address) return false;
  const at = address.lastIndexOf("@");
  if (at <= 0) return false;
  const local = address.slice(0, at).split("+")[0];
  if (!MICROSOFT_MAIL.test(address.slice(at + 1))) return false;
  const m = /^([a-z]+)\d*$/.exec(local);
  return m !== null && m[1].length >= LONG_MICROSOFT_NAME;
}
