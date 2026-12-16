import { SIGNUP_GRANT_CREDITS } from "@/lib/credits";
import { SPOTEDIT2_CREDIT_TIERS, SPOTEDIT2_CREDITS_FROM, SPOTEDIT2_CREDITS_MAX, SPOTEDIT2_PATH } from "@/lib/spotedit2";
import { spotedit2Gateway } from "@/lib/spotedit2-server";

export const dynamic = "force-dynamic";

/**
 * /spotedit2/config.js: how the SpotEdit 2.0 page (public/spotedit2/app.js) talks to nanopocket.ai, written from the
 * deployment's environment (the gateway address) so nothing is hard-coded into the static files.
 *
 *   SF_GET_ENTITLEMENT()   the signed-in account's token (/api/spotedit/token), kept for a while; "" when signed out
 *   SF_SIGN_IN()           the "sign in to edit" box
 *   SF_HOLD({credits})     reserve one edit's credits -> { hold_id, ticket }; the "not enough credits" box on a 402
 *   SF_ATTACH(hold, job)   tie the reservation to the gateway's job
 *   SF_SETTLE(hold, abandon?)  the site asks the gateway how it went and charges or gives back
 *
 * With the gateway off (SPOTEDIT2_GATEWAY_URL=off) SF_API_BASE is empty: the page shows its samples and says the editor
 * is not connected.
 */
export function GET() {
  const base = spotedit2Gateway() ?? "";
  const js = `window.SF_ASSET_BASE="/spotedit2/";window.SF_API_BASE=${JSON.stringify(base)};
(()=>{
const FREE=${SIGNUP_GRANT_CREDITS},FROM=${SPOTEDIT2_CREDITS_FROM},TOP=${SPOTEDIT2_CREDITS_MAX},PAGE=${JSON.stringify(SPOTEDIT2_PATH)},PRICES=${JSON.stringify(SPOTEDIT2_CREDIT_TIERS.map(([, c]) => c))};
let tok=null,tokAt=0,ask=null;const open=new Set();
window.SF_FORGET_ENTITLEMENT=()=>{tok=null;tokAt=0};
window.SF_GET_ENTITLEMENT=async()=>{
  if(tok!==null&&Date.now()-tokAt<(tok?30*6e4:15e3))return tok;
  if(!ask)ask=fetch("/api/spotedit/token",{credentials:"include",cache:"no-store"}).then(r=>r.ok?r.text():"").catch(()=>"").then(t=>{tok=(t||"").trim();tokAt=Date.now();ask=null;return tok});
  return ask;
};
const css=document.createElement("style");css.textContent=".np-box{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:#0008;padding:16px}.np-box>div{background:#fff;color:#12110f;border-radius:20px;max-width:420px;width:100%;padding:26px 24px;box-shadow:0 20px 60px #0005;font:16px/1.5 Figtree,system-ui,sans-serif}.np-box h2{font:700 24px/1.15 Gabarito,Figtree,sans-serif;margin:0 0 8px}.np-box p{margin:0 0 18px;color:#4b4943}.np-box .row{display:flex;gap:10px;flex-wrap:wrap}.np-box a,.np-box button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:99px;font-weight:600;text-decoration:none;border:1.5px solid #12110f;background:#fff;color:#12110f;cursor:pointer;font-size:15px}.np-box a.go{background:#12110f;color:#fff}.np-box button.x{border-color:transparent;margin-left:auto}";document.head.append(css);
function box(title,text,links){
  document.querySelector(".np-box")?.remove();
  const b=document.createElement("div");b.className="np-box";b.setAttribute("role","dialog");b.setAttribute("aria-modal","true");
  const d=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p"),row=document.createElement("div");
  h.textContent=title;p.textContent=text;row.className="row";
  for(const[l,href,go]of links){const a=document.createElement("a");a.textContent=l;a.href=href;if(go)a.className="go";row.append(a)}
  const x=document.createElement("button");x.type="button";x.className="x";x.textContent="Not now";x.onclick=()=>b.remove();row.append(x);
  b.onclick=e=>{if(e.target===b)b.remove()};d.append(h,p,row);b.append(d);document.body.append(b);row.querySelector("a")?.focus();
}
const here=()=>encodeURIComponent(PAGE+(location.hash||"#edit-photo"));
window.SF_SIGN_IN=()=>box("Sign in to edit your photo","New accounts get "+FREE+" free credits: about "+Math.floor(FREE/FROM)+" edits. Results before your first purchase carry a NanoPocket.ai watermark.",[["Sign in","/auth/login?next="+here(),true],["Create a free account","/auth/sign-up?next="+here()]]);
async function post(url,body){
  let r;try{r=await fetch(url,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(body||{})})}catch(e){throw Object.assign(Error("Can't reach nanopocket.ai. Check your connection and try again."),{status:0})}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(Error(typeof j.detail==="string"?j.detail:"Something went wrong. Please try again."),{status:r.status,body:j});
  return j;
}
window.SF_HOLD=async({credits,kind})=>{
  const c=PRICES.includes(credits)?credits:TOP;
  try{const h=await post("/api/spotedit/hold",{credits:c,kind});open.add(h.hold_id);return h}
  catch(e){
    if(e.status===401){window.SF_FORGET_ENTITLEMENT();window.SF_SIGN_IN();e.quiet=true}
    else if(e.status===402&&e.body&&e.body.reason==="insufficient_credits"){box("Not enough credits",e.message,[["Add credits",e.body.topup_url||"/credits",true]]);e.quiet=true}
    throw e;
  }
};
window.SF_ATTACH=async(h,job)=>{for(let i=0;i<4;i++){try{await post("/api/spotedit/job",{hold_id:h.hold_id,job});return}catch(e){if(e.status===404||e.status===409)return;await new Promise(r=>setTimeout(r,1000*(i+1)))}}};
window.SF_SETTLE=async(h,abandon)=>{
  for(let i=0;i<6;i++){
    try{const r=await post("/api/spotedit/settle",abandon?{hold_id:h.hold_id,abandon:true}:{hold_id:h.hold_id});if(r.status!=="held"){open.delete(h.hold_id);return r}}catch(e){if(e.status===404)return}
    await new Promise(r=>setTimeout(r,2000));
  }
};
// phones: the editor's bar sticks under the site's navbar, and what sticks under it (the picture in Face) needs its height
const bar=document.querySelector("#studio .bar"),barH=()=>{if(bar&&bar.offsetHeight)document.documentElement.style.setProperty("--np-bar",bar.offsetHeight+"px")};
if(bar){if(window.ResizeObserver)new ResizeObserver(barH).observe(bar);addEventListener("resize",barH);addEventListener("hashchange",()=>setTimeout(barH,50));addEventListener("load",()=>setTimeout(barH,50));document.addEventListener("click",()=>setTimeout(barH,50))}
// a page closed while an edit runs: ask once more as it goes, so an edit that ends right then is not left to the later sweep
addEventListener("pagehide",()=>{for(const id of open){try{navigator.sendBeacon("/api/spotedit/settle",new Blob([JSON.stringify({hold_id:id})],{type:"application/json"}))}catch(e){}}});
})();
`;
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-store" },
  });
}
