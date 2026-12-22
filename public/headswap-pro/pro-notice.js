/*
 * NanoPocket Pro notice on the HeadSwap Pro pages (index, group, batch).
 *
 * The accounts that use HeadSwap Pro as a working tool rarely open /account, where their Pro perks are listed
 * (lib/pro-member.ts, app/account/pro-member-card.tsx). Asks /api/pro once; for a Pro member, puts one line at the top
 * of the studio with what Pro gives and a link to the perks; for anyone else (12/22), how head swaps count toward Pro, which
 * they can hide for a week. Nothing if the call fails. Billing wording, so the sentence stays English.
 *
 * Also, once per browser, for an account that has bought credits: the news that HeadSwap Pro no longer stops it with an hourly
 * count (12/17, headswap-gateway HS_TICKETED_SWAPS_UNLIMITED) and that a 4th swap waits for a place instead of failing.
 */
(function () {
  "use strict";
  // A member: the loyal-customer line plus what Pro gives (d.headswap_note, lib/pro-member.ts proHeadSwapNote).
  // Anyone else (12/22, owner): how head swaps count toward Pro, with their own last 30 days; "Got it" hides it for 7 days.
  var JOIN_KEY = "np_hs_projoin_hide_until";
  function show(d) {
    var host = document.querySelector(".studio-left");
    if (!host || document.getElementById("proNotice")) return;
    var member = !!d.active;
    if (!member) {
      try { if (Number(localStorage.getItem(JOIN_KEY) || 0) > Date.now()) return; } catch (e) {}
    }
    var box = document.createElement("div");
    box.id = "proNotice";
    box.setAttribute("style",
      "display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:8px auto 0;max-width:720px;padding:12px 18px;" +
      "border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(255,255,255,.04);font-size:14px;line-height:1.45");
    var name = document.createElement("strong");
    name.textContent = "NanoPocket Pro";
    var text = document.createElement("span");
    text.setAttribute("style", "color:var(--text-muted,#aaa)");
    text.textContent = member
      ? "We recognise you as one of our most loyal customers. " + (d.headswap_note || "Your account is NanoPocket Pro, with perks regular accounts don't get.")
      : d.headswap_note;
    var link = document.createElement("a");
    link.href = d.signed_in ? "/account#pro" : "/credits";
    link.textContent = member ? "See your perks" : d.signed_in ? "Where you stand" : "Credit packs";
    link.setAttribute("style", "color:#fff;text-decoration:underline;text-underline-offset:2px");
    box.appendChild(name);
    box.appendChild(text);
    box.appendChild(link);
    if (!member) {
      var ok = document.createElement("button");
      ok.type = "button";
      ok.textContent = "Got it";
      ok.setAttribute("style", "margin-left:auto;background:none;border:1px solid rgba(255,255,255,.3);border-radius:999px;color:#fff;padding:3px 12px;font-size:13px;cursor:pointer");
      ok.onclick = function () { try { localStorage.setItem(JOIN_KEY, String(Date.now() + 7 * 864e5)); } catch (e) {} box.remove(); };
      box.appendChild(ok);
    }
    host.insertBefore(box, host.firstChild);
  }
  var LIMIT_KEY = "np_hs_nolimit_seen_1217b";
  function showNoLimit() {
    var host = document.querySelector(".studio-left");
    try { if (!host || document.getElementById("noLimitNotice") || localStorage.getItem(LIMIT_KEY)) return; } catch (e) { return; }
    var box = document.createElement("div");
    box.id = "noLimitNotice";
    box.setAttribute("style",
      "display:flex;align-items:flex-start;gap:10px;margin:8px auto 0;max-width:720px;padding:12px 18px;" +
      "border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(255,255,255,.04);font-size:14px;line-height:1.45");
    var text = document.createElement("span");
    text.setAttribute("style", "flex:1;color:var(--text-muted,#aaa)");
    text.textContent = "No more hourly limit for accounts with credits. Run as many head swaps as you need: each one takes its place in line and starts by itself, with priority over free accounts.";
    var ok = document.createElement("button");
    ok.type = "button";
    ok.textContent = "Got it";
    ok.setAttribute("style", "flex-shrink:0;background:none;border:1px solid rgba(255,255,255,.3);border-radius:999px;color:#fff;padding:3px 12px;font-size:13px;cursor:pointer");
    ok.onclick = function () { try { localStorage.setItem(LIMIT_KEY, "1"); } catch (e) {} box.remove(); };
    box.appendChild(text);
    box.appendChild(ok);
    var pro = document.getElementById("proNotice");
    if (pro && pro.nextSibling) host.insertBefore(box, pro.nextSibling); else host.insertBefore(box, host.firstChild);
  }
  function check() {
    fetch("/api/pro", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && (d.active || d.headswap_note)) show(d); if (d && d.paid) showNoLimit(); })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check);
  else check();
})();
