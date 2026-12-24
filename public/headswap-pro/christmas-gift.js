/*
 * Christmas 2026 gift on the HeadSwap Pro pages (index, group, batch): lib/christmas.ts, app/api/christmas.
 * Asks /api/christmas once. Signed out: one line with a sign-in link. Signed in and able to claim: one line with a
 * "Claim 200 credits" button. Claimed, not eligible, or the gift is over: nothing here (the rules are on /christmas).
 * Billing wording, so the sentence stays English.
 */
(function () {
  "use strict";
  var ENDS = "Jan 1, 11:59 pm PT";
  function line(d) {
    var host = document.querySelector(".studio-left");
    if (!host || document.getElementById("xmasNotice")) return;
    var box = document.createElement("div");
    box.id = "xmasNotice";
    box.setAttribute("style",
      "display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:8px auto 0;max-width:720px;padding:12px 18px;" +
      "border:1px solid rgba(140,26,43,.75);border-radius:12px;background:rgba(140,26,43,.22) url(/christmas/snow.svg);background-size:300px 300px;font-size:14px;line-height:1.45");
    var name = document.createElement("strong");
    name.textContent = "\u2744 200 free credits for Christmas";
    var text = document.createElement("span");
    text.setAttribute("style", "color:rgba(255,255,255,.82)");
    text.textContent = "Claim once, use on any tool by " + ENDS + " (10 HeadSwap Pro images).";
    var rules = document.createElement("a");
    rules.href = "/christmas";
    rules.textContent = "Rules";
    rules.setAttribute("style", "color:#fff;text-decoration:underline;text-underline-offset:2px");
    var act;
    if (!d.signed_in) {
      act = document.createElement("a");
      act.href = "/auth/login?next=" + encodeURIComponent(location.pathname);
      act.textContent = "Sign in to claim";
    } else {
      act = document.createElement("button");
      act.type = "button";
      act.textContent = "Claim 200 credits";
      act.onclick = function () {
        act.disabled = true;
        act.textContent = "Adding…";
        fetch("/api/christmas", { method: "POST", credentials: "include" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (r) {
            if (r && r.claimed) {
              text.textContent = "200 credits added. Use them by " + ENDS + ".";
              act.remove();
              var again = document.createElement("a");
              again.href = location.href;
              again.textContent = "Refresh balance";
              again.setAttribute("style", "color:#fff;text-decoration:underline;text-underline-offset:2px");
              box.appendChild(again);
              try { if (window.gtag) window.gtag("event", "christmas_claim", { credits: 200, page: "headswap" }); } catch (e) {}
            } else {
              text.textContent = r && r.reason === "not_eligible"
                ? "This account can't claim the Christmas credits (same rules as our free sign-up credits)."
                : "Couldn't add the credits just now. Please try again in a minute.";
              act.disabled = false;
              act.textContent = "Claim 200 credits";
              if (r && r.reason === "not_eligible") act.remove();
            }
          })
          .catch(function () { act.disabled = false; act.textContent = "Claim 200 credits"; });
      };
    }
    act.setAttribute("style", "margin-left:auto;background:#fff;color:#8c1a2b;border:0;border-radius:999px;padding:5px 14px;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none");
    box.appendChild(name);
    box.appendChild(text);
    box.appendChild(rules);
    box.appendChild(act);
    host.insertBefore(box, host.firstChild);
  }
  function check() {
    fetch("/api/christmas", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.on && (!d.signed_in || d.available)) line(d); })
      .catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", check); else check();
})();
