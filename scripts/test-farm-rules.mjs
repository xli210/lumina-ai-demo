// Who gets the free credits (lib/farm-rules.ts): the account-farm rules, without the database.
//   node --experimental-strip-types --test scripts/test-farm-rules.mjs      (Node 22.6+)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  farmVerdict,
  MAX_GRANTED_PER_SMALL_DOMAIN,
  numberedNameWindowMs,
  sameNameOtherNumber,
  WATCH_SPENT,
  familyFarmed,
  oddGmailName,
  watchFamily,
} from "../lib/farm-rules.ts";

const TEMP = new Set(["wabblywabble.com", "ip:159.203.157.224"]);
const MAJOR = new Set(["google.com", "outlook.com", "qq.com"]);
const v = (provider, otherDomains = 0, sameDomainGranted = 0) => farmVerdict({ provider, otherDomains, sameDomainGranted }, TEMP, MAJOR);

test("a known temp-mail server is refused, whatever else", () => {
  assert.equal(v("ip:159.203.157.224").refuse, true, "the thinkatime.com / tipsfuel.com machine");
  assert.equal(v("wabblywabble.com").refuse, true);
});

test("a big mail provider is never refused by these rules, however many sign-ups share it", () => {
  assert.equal(v("google.com", 500, 500).refuse, false, "Gmail and Google Workspace domains");
  assert.equal(v("outlook.com", 3, 40).refuse, false);
});

test("a domain's own mail server is refused once it serves one other sign-up domain", () => {
  assert.equal(v("ip:1.2.3.4", 0).refuse, false, "a company running its own mail: its own domain only");
  assert.equal(v("ip:1.2.3.4", 1).refuse, true, "the same machine for a second domain: a farm (thinkatime + tipsfuel)");
});

test("another provider needs two other domains, as before", () => {
  assert.equal(v("smallhost.net", 1).refuse, false);
  assert.equal(v("smallhost.net", 2).refuse, true);
});

test("a small domain that keeps opening free accounts is refused from the third", () => {
  assert.equal(MAX_GRANTED_PER_SMALL_DOMAIN, 2);
  assert.equal(v("ip:9.9.9.9", 0, 0).refuse, false, "first account");
  assert.equal(v("ip:9.9.9.9", 0, 1).refuse, false, "second account");
  const third = v("ip:9.9.9.9", 0, 2);
  assert.equal(third.refuse, true, "third account of the same domain in a week (four thinkatime.com accounts on 2026-11-28)");
  assert.match(third.why, /2 accounts of this domain/);
  assert.equal(v("smallhost.net", 0, 2).refuse, true);
});

test("nothing to go on: no refusal (a DNS failure must never cost a real person their credits)", () => {
  assert.deepEqual(v(null, 9, 9), { refuse: false, why: null });
  assert.equal(v("", 9, 9).refuse, false);
});

test("every refusal says why", () => {
  for (const r of [v("wabblywabble.com"), v("ip:1.2.3.4", 1), v("smallhost.net", 2), v("ip:9.9.9.9", 0, 2)]) {
    assert.equal(r.refuse, true);
    assert.ok(r.why && r.why.length > 5);
  }
});

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

test("the same name with another number, soon after: refused", () => {
  assert.equal(sameNameOtherNumber("bakole73@outlook.com", "bakole12@outlook.com", 4.4 * HOUR), true, "three outlook.com accounts on 2026-12-03");
  assert.equal(sameNameOtherNumber("bakole73@outlook.com", "bakole@outlook.com", HOUR), true, "the first one without a number");
  assert.equal(sameNameOtherNumber("mariagonzalez88@gmail.com", "maria.gonzalez7@googlemail.com", 6 * DAY), true, "a long name, within a week; Gmail dots");
  assert.equal(sameNameOtherNumber("Bakole73+x@Outlook.com", "bakole12@outlook.com", HOUR), true);
});

test("what could be two people is left alone", () => {
  assert.equal(sameNameOtherNumber("michael84@gmail.com", "michael91@gmail.com", 27 * HOUR), false, "a short name a day later");
  assert.equal(sameNameOtherNumber("mariagonzalez88@gmail.com", "mariagonzalez7@gmail.com", 8 * DAY), false);
  assert.equal(sameNameOtherNumber("alex1@gmail.com", "alex2@gmail.com", 60_000), false, "too short to say anything");
  assert.equal(sameNameOtherNumber("123456789@qq.com", "987654321@qq.com", 60_000), false, "QQ numbers have no letters");
  assert.equal(sameNameOtherNumber("bakole73@outlook.com", "bakole12@gmail.com", HOUR), false, "another domain");
  assert.equal(sameNameOtherNumber("john.smith@outlook.com", "johnsmith@outlook.com", HOUR), false, "no number at all");
  assert.equal(sameNameOtherNumber("bakole73@outlook.com", "bakoly12@outlook.com", HOUR), false);
  assert.equal(sameNameOtherNumber("bakole73@outlook.com", "bakole12@outlook.com", -HOUR), false, "only accounts opened before");
  assert.equal(sameNameOtherNumber(null, "bakole12@outlook.com", HOUR), false);
});

test("the window follows the length of the name", () => {
  assert.equal(numberedNameWindowMs("alex1@gmail.com"), 0);
  assert.equal(numberedNameWindowMs("bakole73@outlook.com"), DAY);
  assert.equal(numberedNameWindowMs("mariagonzalez88@gmail.com"), 7 * DAY);
  assert.equal(numberedNameWindowMs("x".repeat(64)), 7 * DAY, "the longest window, as lib/free-claim-name.ts asks for it");
  assert.equal(numberedNameWindowMs(null), 0);
});

test("two or more separators in the name, signed up with email: watched, in a family of domain + digits", () => {
  const f = watchFamily;
  assert.equal(f("abcdefghijk.a.a1.2.34.5@gmail.com", "email"), "gmail.com|9", "the 12/19 shape");
  assert.equal(f("abcdefghijkl.1.2345@googlemail.com", "email"), "gmail.com|9", "googlemail is gmail");
  assert.equal(f("John-X_Doe@Outlook.com", "email"), "outlook.com|a", "hyphens and underscores count too");
  assert.equal(f("first.last@gmail.com", "email"), null, "one dot is an ordinary name");
  assert.equal(f("first.middle.last@gmail.com", "google"), null, "Google sign-ins are left alone");
  assert.equal(f("a.b.c@gmail.com", null), null, "unknown sign-in method: left alone");
  assert.equal(f("", "email"), null);
  assert.equal(f(null, "email"), null);
});

test("a family is refused only after one of it used the credits up without buying", () => {
  assert.equal(WATCH_SPENT, 80);
  assert.equal(familyFarmed([]), false, "the first of a family gets the credits");
  assert.equal(familyFarmed([{ spent: 40, bought: false }]), false, "still using them: wait");
  assert.equal(familyFarmed([{ spent: 100, bought: true }]), false, "spent but bought: a customer");
  assert.equal(familyFarmed([{ spent: 20, bought: false }, { spent: 97, bought: false }]), true, "one used them up: the next is refused");
});

test("a Gmail name with 2+ dots or - _ signed up with email gets no welcome credits; first.last and button sign-ins do", () => {
  assert.equal(oddGmailName("a.a.aa.aaaaaaaaaaa@gmail.com", "email"), true);
  assert.equal(oddGmailName("aaaaa.a.aa99.99.9@googlemail.com", "email"), true);
  assert.equal(oddGmailName("first_last@gmail.com", "email"), true, "Gmail names never have _");
  assert.equal(oddGmailName("first-last@gmail.com", "email"), true);
  assert.equal(oddGmailName("Jane.Doe1990@Gmail.com", "email"), false, "one dot: first.last");
  assert.equal(oddGmailName("janedoe@gmail.com", "email"), false);
  assert.equal(oddGmailName("jane.m.doe@gmail.com", "google"), false, "Google button: left alone");
  assert.equal(oddGmailName("a.b.c@outlook.com", "email"), false, "only Gmail");
  assert.equal(oddGmailName(null, "email"), false);
});
