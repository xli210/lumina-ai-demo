// Which email domains get free sign-up credits (lib/email-allowlist.ts).
//   node --experimental-strip-types --test scripts/test-email-allowlist.mjs      (Node 22.6+)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowlistedDomain } from "../lib/email-allowlist.ts";

test("big providers, any country ending where it applies", () => {
  for (const d of ["gmail.com", "GMAIL.COM", "googlemail.com", "outlook.com", "outlook.fr", "hotmail.co.uk",
    "live.com.mx", "yahoo.co.jp", "yahoo.com.br", "gmx.de", "gmx.net", "web.de", "qq.com", "163.com",
    "icloud.com", "tampabay.rr.com", "mail.ru", "yandex.ru", "naver.com", "orange.fr", "tiscali.it", "zohomail.cn"])
    assert.equal(isAllowlistedDomain(d), true, d);
});

test("schools and the seeded buyer domains", () => {
  for (const d of ["binghamton.edu", "cs.stanford.edu", "pku.edu.cn", "ox.ac.uk", "u-tokyo.ac.jp", "destructura.it", "michaelturneyagency.com"])
    assert.equal(isAllowlistedDomain(d), true, d);
});

test("farm, temp-mail and unknown domains are not on the list", () => {
  for (const d of ["thechiv.com", "volhoo.com", "euploading.com", "mailto.plus", "zipextractoronline.org",
    "downwitch.net", "fontgene.org", "ytthumbnaildown.online", "popol.fr.nf", "yanemail.com",
    "gmail.co", "gmail.com.evil.io", "hotmail.xyz", "outlook.cfd", "mygmail.com", "proton.me", "protonmail.com", "pm.me", "rr.com.evil.io", "edu.io", "x.edu.io", "foo.ac.me", "duck.com", "", null])
    assert.equal(isAllowlistedDomain(d), false, String(d));
});
