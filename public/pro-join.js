/*
 * NanoPocket Pro on the static video page (public/facestudio-v/index.html): fills every [data-pro-note] element with the
 * sentence /api/pro gives (lib/pro-member.ts proVideoNote): for a member, that the account is Pro; for anyone else, that
 * video counts toward Pro and how, with their own last 30 days when signed in. Nothing at all if the call fails.
 * The React video pages use app/components/pro-note.tsx, which shows the same sentence.
 */
(function () {
  "use strict";
  function fill(d) {
    var hosts = document.querySelectorAll("[data-pro-note]");
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      if (host.getAttribute("data-filled")) continue;
      host.setAttribute("data-filled", "1");
      host.setAttribute("style",
        (host.getAttribute("style") || "") +
        ";display:block;padding:12px 18px;border:1px solid rgba(255,255,255,.14);border-radius:12px;" +
        "background:rgba(255,255,255,.04);font-size:14px;line-height:1.5;text-align:left");
      var name = document.createElement("strong");
      name.textContent = "NanoPocket Pro ";
      name.setAttribute("style", "color:#fff");
      var text = document.createElement("span");
      text.setAttribute("style", "color:var(--text-muted,#aaa)");
      text.textContent = d.note + " ";
      var link = document.createElement("a");
      link.href = d.signed_in ? "/account#pro" : "/credits";
      link.textContent = d.active ? "See your perks" : d.signed_in ? "Where you stand" : "Credit packs";
      link.setAttribute("style", "color:#fff;text-decoration:underline;text-underline-offset:2px");
      host.appendChild(name);
      host.appendChild(text);
      host.appendChild(link);
    }
  }
  function load() {
    if (!document.querySelector("[data-pro-note]")) return;
    fetch("/api/pro", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.note) fill(d); })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();
})();
