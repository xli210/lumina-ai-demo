/*
 * NanoPocket Pro notice on the HeadSwap Pro pages (index, group, batch).
 *
 * The accounts that use HeadSwap Pro as a working tool rarely open /account, where their Pro perks are listed
 * (lib/pro-member.ts, app/account/pro-member-card.tsx). Asks /api/pro once; for a Pro member, puts one line at the top
 * of the studio with a link to the perks. Nothing at all for anyone else, or if the call fails.
 * The sentence and the link are translated by /i18n/tools.js (public/i18n/tools-<locale>.json).
 */
(function () {
  "use strict";
  function show() {
    var host = document.querySelector(".studio-left");
    if (!host || document.getElementById("proNotice")) return;
    var box = document.createElement("div");
    box.id = "proNotice";
    box.setAttribute("style",
      "display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:8px auto 0;max-width:720px;padding:12px 18px;" +
      "border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(255,255,255,.04);font-size:14px;line-height:1.45");
    var name = document.createElement("strong");
    name.textContent = "NanoPocket Pro";
    var text = document.createElement("span");
    text.setAttribute("style", "color:var(--text-muted,#aaa)");
    text.textContent = "We recognise you as one of our most loyal customers: your account is NanoPocket Pro, with perks regular accounts don't get.";
    var link = document.createElement("a");
    link.href = "/account#pro";
    link.textContent = "See your perks";
    link.setAttribute("style", "color:#fff;text-decoration:underline;text-underline-offset:2px");
    box.appendChild(name);
    box.appendChild(text);
    box.appendChild(link);
    host.insertBefore(box, host.firstChild);
  }
  function check() {
    fetch("/api/pro", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.active) show(); })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check);
  else check();
})();
