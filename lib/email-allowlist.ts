/**
 * Which email domains get the free sign-up credits when an account signs up with email (not Google).
 *
 * Owner 2026-12-20: free credits for email sign-ups go only to the big mailbox providers, schools,
 * and domains our own buyers use. Read before the change (all users since 2026-03-15): of 130 buyers,
 * 125 were on big providers, 1 on a school domain, 4 on other domains (2 of them signed in with
 * Google, which this rule never touches). The 505 email sign-ups on other domains (229 domains)
 * produced 0 buyers; 91 of their 166 grants were drained with no purchase. By mail server: self-hosted
 * 232 accounts / 0 buyers, temp-mail services and Cloudflare forwarding 100+ / 0, Google Workspace
 * and Microsoft 365 3 each / 0.
 *
 * An account refused here still signs in, buys credits, uses every tool and can ask for a review
 * (lib/free-credit-review.ts). The temp-mail list and the farm rules in lib/free-claim.ts run first
 * and win over this list.
 */

/** Exact domains. */
const ALLOWED_DOMAINS: ReadonlySet<string> = new Set([
  // Global
  // Not Proton (proton.me, protonmail.*, pm.me): 50 email sign-ups to 12/20, 34 granted, 18 drained, 0 bought.
  "gmail.com", "googlemail.com", "icloud.com", "me.com", "mac.com", "aol.com", "mail.com", "tutanota.com",
  "tutanota.de", "tuta.io", "tuta.com", "fastmail.com", "fastmail.fm", "hey.com", "zoho.com",
  // China
  "qq.com", "163.com", "126.com", "yeah.net", "foxmail.com", "sina.com", "sina.cn", "sohu.com",
  "139.com", "189.cn", "aliyun.com", "vip.qq.com", "vip.163.com",
  // Korea
  "naver.com", "daum.net", "hanmail.net", "nate.com", "kakao.com",
  // Russia, Ukraine, Bulgaria
  "ya.ru", "mail.ru", "bk.ru", "list.ru", "inbox.ru", "internet.ru", "rambler.ru", "ukr.net", "abv.bg",
  // Germany, Switzerland, Austria
  "web.de", "t-online.de", "freenet.de", "arcor.de", "mail.de", "posteo.de", "posteo.net",
  "mailbox.org", "bluewin.ch",
  // France
  "orange.fr", "free.fr", "sfr.fr", "laposte.net", "wanadoo.fr", "neuf.fr", "bbox.fr",
  // Italy, Spain, Portugal
  "libero.it", "virgilio.it", "tiscali.it", "alice.it", "email.it", "inwind.it", "sapo.pt",
  "telefonica.net",
  // Benelux
  "telenet.be", "skynet.be", "ziggo.nl", "kpnmail.nl", "home.nl", "xs4all.nl",
  // Central and Eastern Europe
  "seznam.cz", "centrum.cz", "wp.pl", "o2.pl", "interia.pl", "onet.pl", "azet.sk", "freemail.hu",
  "citromail.hu",
  // US and Canada ISPs
  "comcast.net", "att.net", "verizon.net", "sbcglobal.net", "cox.net", "charter.net",
  "bellsouth.net", "earthlink.net", "dnainternet.net", "eclipso.de", "optonline.net", "shaw.ca", "rogers.com", "sympatico.ca",
  "videotron.ca",
  // UK, Ireland, Australia
  "btinternet.com", "sky.com", "virginmedia.com", "ntlworld.com", "talktalk.net",
  "blueyonder.co.uk", "eircom.net", "bigpond.com", "optusnet.com.au", "iinet.net.au",
  // India, Brazil, Latin America
  "rediffmail.com", "uol.com.br", "bol.com.br", "terra.com.br", "ig.com.br", "prodigy.net.mx",
]);

/** Providers allowed under any country ending: outlook.com, hotmail.co.uk, yahoo.co.jp, gmx.de, live.fr ... */
const ALLOWED_ANY_ENDING: ReadonlySet<string> = new Set([
  "outlook", "hotmail", "live", "msn", "windowslive", "yahoo", "ymail", "rocketmail", "yandex",
  "gmx", "zohomail",
]);

/** ISPs that give each region its own subdomain: tampabay.rr.com ... */
const ALLOWED_SUFFIXES: readonly string[] = [".rr.com"];

/** A country or generic ending a big provider uses: com, net, de, co.uk, com.br ... */
const ENDING = /^(com|net|org|[a-z]{2}|(co|com|ne|or)\.[a-z]{2})$/;

/** School addresses: x.edu, x.edu.cn, x.ac.uk, ... (a name before the ending is required). */
const SCHOOL = /\.(edu|edu\.([a-z]{2})|ac\.([a-z]{2}))$/;
/** Two-letter endings sold to anyone (edu.io, ac.me are just domains someone owns): not schools. */
const OPEN_CCTLDS: ReadonlySet<string> = new Set([
  "io", "ai", "me", "co", "tv", "cc", "ws", "to", "gg", "sh", "so", "la", "fm", "ly", "nu", "im", "st", "gl", "vc", "sc", "mu", "ms",
]);

/**
 * Domains on which an account has paid, from before the claim table recorded domains
 * (later ones are found in the database by lib/free-claim.ts).
 */
export const PAID_DOMAINS_SEED: ReadonlySet<string> = new Set([
  "binghamton.edu", "tiscali.it", "zohomail.cn", "destructura.it", "michaelturneyagency.com",
]);

/** True when an email sign-up on this domain may get the free credits by the list alone. */
export function isAllowlistedDomain(domain: string | null | undefined): boolean {
  const d = (domain ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!d || !d.includes(".")) return false;
  if (ALLOWED_DOMAINS.has(d) || PAID_DOMAINS_SEED.has(d)) return true;
  if (ALLOWED_SUFFIXES.some((x) => d.endsWith(x))) return true;
  const school = SCHOOL.exec(d);
  if (school && !OPEN_CCTLDS.has(school[2] ?? school[3] ?? "")) return true;
  const dot = d.indexOf(".");
  return ALLOWED_ANY_ENDING.has(d.slice(0, dot)) && ENDING.test(d.slice(dot + 1));
}
