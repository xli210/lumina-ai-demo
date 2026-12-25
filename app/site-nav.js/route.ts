import { navMenu, type MenuRow } from "@/lib/nav-menu";
import { BUSINESS_HREF, BUSINESS_LINK_LABEL } from "@/lib/business-link";
import { WORDMARK_SVG } from "@/lib/wordmark-svg";

export const dynamic = "force-static";

/**
 * /site-nav.js: the site's navigation bar for the tool pages that are static HTML (public/headswap-pro/*.html, public/faceswap-pro/*.html,
 * public/face-studio/index.html), which cannot render app/components/navbar.tsx. The same groups, tools, order and
 * words as the site's navbar (lib/home-tools.ts), so a visitor can move between the tools from any of them.
 *
 * A page includes it as the first thing in <body>: <script src="/site-nav.js"></script>. It writes the bar in place
 * (before the page's own content), then shows Sign in / Get started, or the account's credits, once it knows.
 * Everything is under #npn with its own styles, so the page's CSS and the bar's do not touch each other.
 */

const L = "en" as const;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function item(r: MenuRow): string {
  return `<a class="npn-item" href="${esc(r.href)}"><b>${esc(r.title)}${r.isNew ? ' <i class="npn-new">New</i>' : ""}</b><small>${r.task ? `<em class="npn-task">${esc(r.task)}</em> · ` : ""}${esc(r.line)}</small></a>`;
}

function bar(): string {
  const menus = navMenu(L).map(
    (g) =>
      `<div class="npn-menu"><button type="button" class="npn-top" aria-haspopup="true">${esc(g.label)}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="npn-drop${g.sections.length > 1 ? "" : " npn-one"}"><div class="npn-card">${g.sections
        .map((sec) => `<div class="npn-col">${sec.label ? `<p class="npn-sub">${esc(sec.label)}</p>` : ""}${sec.rows.map(item).join("")}</div>`)
        .join("")}${g.more ? `<a class="npn-more" href="${esc(g.more.href)}">${esc(g.more.label)} →</a>` : ""}</div></div></div>`
  ).join("");
  const links = `<a class="npn-link" href="/download">Download</a><a class="npn-link" href="${esc(BUSINESS_HREF)}">${esc(BUSINESS_LINK_LABEL[L])}</a>`;
  return `<nav id="npn" aria-label="NanoPocket"><div class="npn-in"><a class="npn-logo" href="/" aria-label="NanoPocket home">${WORDMARK_SVG}</a><div class="npn-mid">${menus}${links}</div><div class="npn-right" id="npn-acct"></div><button type="button" class="npn-burger" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></nav>`;
}

const CSS = `
#npn,#npn *{box-sizing:border-box;margin:0;padding:0;font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:normal;text-transform:none;line-height:1.3}
#npn{position:sticky;top:0;z-index:1000;background:#fff;border-bottom:1px solid #e5e5e5;color:#000;text-align:left}
#npn .npn-in{max-width:1600px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:12px 16px;min-height:60px}
#npn .npn-logo{display:flex;align-items:center;flex:none;color:#000;text-decoration:none}
#npn .npn-wm{height:22px;width:auto;display:block}
#npn .npn-mid{display:flex;align-items:center;gap:4px;margin-left:24px;flex:1;min-width:0}
#npn .npn-menu{position:relative}
#npn .npn-top{display:flex;align-items:center;gap:4px;background:none;border:0;border-radius:99px;padding:7px 12px;font-size:14px;font-weight:600;color:#000;cursor:pointer}
#npn .npn-top svg{color:#737373}
#npn .npn-top:hover,#npn .npn-menu:focus-within .npn-top{background:#f5f5f5}
#npn .npn-drop{position:absolute;left:0;top:100%;padding-top:8px;visibility:hidden;opacity:0;transition:opacity .15s;width:42rem}
#npn .npn-menu:hover .npn-drop,#npn .npn-menu:focus-within .npn-drop{visibility:visible;opacity:1}
#npn .npn-one{width:22rem}
#npn .npn-one .npn-card{grid-template-columns:1fr}
#npn .npn-more{grid-column:1/-1;margin:0 12px 4px;padding-top:8px;border-top:1px solid #f5f5f5;font-size:12px;font-weight:600;color:#525252;text-decoration:none}
#npn .npn-more:hover{color:#000}
#npn .npn-card{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#fff;border:1px solid #e5e5e5;border-radius:16px;padding:8px;box-shadow:0 12px 32px rgba(0,0,0,.14)}
#npn .npn-item{display:block;padding:9px 12px;border-radius:12px;color:#000;text-decoration:none}
#npn .npn-item:hover{background:#f5f5f5}
#npn .npn-item b{display:flex;flex-wrap:wrap;align-items:center;gap:0 6px;font-size:14px;font-weight:600}
#npn .npn-task{font-style:normal;font-weight:500;color:#404040}
#npn .npn-item small{display:block;margin-top:2px;font-size:12px;color:#737373}
#npn .npn-new{font-style:normal;background:#0ea5e9;color:#fff;border-radius:99px;padding:2px 6px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.03em}
#npn .npn-sub{margin:4px 12px 2px;padding:6px 0 2px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:#a3a3a3}
#npn .npn-link{padding:7px 10px;font-size:14px;color:#737373;text-decoration:none;white-space:nowrap}
#npn .npn-link:hover{color:#000}
#npn .npn-right{display:flex;align-items:center;gap:10px;flex:none;margin-left:auto}
#npn .npn-right a{font-size:14px;text-decoration:none;white-space:nowrap}
#npn .npn-ghost{color:#404040;font-weight:500;padding:7px 8px}
#npn .npn-ghost:hover{color:#000}
#npn .npn-cta{background:#000;color:#fff;font-weight:600;border-radius:10px;padding:9px 14px}
#npn .npn-cta:hover{background:#262626}
#npn .npn-credits{border:1px solid #e5e5e5;color:#000;font-weight:600;border-radius:99px;padding:6px 12px}
#npn .npn-burger{display:none;background:none;border:0;color:#000;cursor:pointer;padding:6px;margin-left:4px}
@media(max-width:1023px){
#npn .npn-burger{display:block}
#npn .npn-mid{display:none;position:absolute;left:0;right:0;top:100%;flex-direction:column;align-items:stretch;gap:0;margin:0;background:#fff;border-bottom:1px solid #e5e5e5;padding:8px 12px 16px;max-height:calc(100vh - 60px);overflow:auto}
#npn.npn-open .npn-mid{display:flex}
#npn .npn-drop{position:static;visibility:visible;opacity:1;width:auto;padding:0}
#npn .npn-card{display:block;border:0;box-shadow:none;padding:0}
#npn .npn-top{padding:14px 14px 4px;font-size:17px;font-weight:700;color:#000;cursor:default;border-top:1px solid #e5e5e5;width:100%}
#npn .npn-top svg{display:none}
#npn .npn-top:hover{background:none}
#npn .npn-link{padding:10px 14px;font-size:15px;color:#000}
}
@media(max-width:520px){#npn .npn-ghost{display:none}#npn .npn-credits{padding:6px 10px}}
`;

/**
 * The two things app/layout.tsx does on every Next page and a static tool page never got (found 12/22): Google Analytics,
 * so the tools' gtag events (faceswap_pro_result, video_nudge_click, result_rating, ...) arrive at all, and the np_ft
 * first-touch cookie, so a visitor whose first page is a tool page is recorded with that page and its referrer instead
 * of /auth/sign-up (same format as app/components/first-touch.tsx and lib/first-touch.ts).
 */
const GA_ID = "G-Z02H06RX2X";
const TRACK = `if(!window.gtag){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config","${GA_ID}");const g=document.createElement("script");g.async=true;g.src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}";document.head.appendChild(g)}
try{if(!document.cookie.split("; ").some(c=>c.startsWith("np_ft="))){let r="";try{const h=document.referrer?new URL(document.referrer).hostname:"";if(h&&h!==location.hostname)r=h}catch(e){}
const q=new URLSearchParams(location.search),v=encodeURIComponent(JSON.stringify({r:r,p:location.pathname,s:q.get("utm_source")||"",m:q.get("utm_medium")||"",c:q.get("utm_campaign")||"",k:["gclid","fbclid","msclkid"].find(k=>q.has(k))||"",t:Math.floor(Date.now()/1000)}));
document.cookie="np_ft="+v+"; Path=/; Max-Age=7776000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}}catch(e){}`;

export function GET() {
  const js = `(()=>{${TRACK}
if(document.getElementById("npn"))return;
const s=document.createElement("style");s.textContent=${JSON.stringify(CSS)};document.head.appendChild(s);
const here=document.currentScript;const html=${JSON.stringify(bar())};
if(here&&here.parentNode)here.insertAdjacentHTML("beforebegin",html);else document.body.insertAdjacentHTML("afterbegin",html);
const nav=document.getElementById("npn"),acct=document.getElementById("npn-acct"),next=encodeURIComponent(location.pathname+location.search);
nav.querySelector(".npn-burger").onclick=e=>{const o=nav.classList.toggle("npn-open");e.currentTarget.setAttribute("aria-expanded",o)};
const signedOut=()=>{acct.innerHTML='<a class="npn-ghost" href="/auth/login?next='+next+'">Sign in</a><a class="npn-cta" href="/auth/sign-up?next='+next+'">Get started</a>'};
fetch("/api/credits/balance",{credentials:"include",cache:"no-store"}).then(r=>r.ok?r.json():null).then(b=>{
  if(!b){signedOut();return}
  const n=typeof b.available==="number"?b.available:(typeof b.balance==="number"?b.balance:null);
  acct.innerHTML='<a class="npn-ghost" href="/my-images">My images</a>'+(n===null?"":'<a class="npn-credits" href="/credits">'+n.toLocaleString("en-US")+' credits</a>')+'<a class="npn-ghost" href="/account">Account</a>';
}).catch(signedOut);
})();`;
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
