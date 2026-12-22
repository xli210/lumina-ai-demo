{
// nanopocket.ai: the page sits between the site's navbar and footer, whose Tailwind classes (grid, row, ...) must not be found here
const ROOT = document.querySelector(".se2-root") || document;
const $ = (s, r = ROOT) => r.querySelector(s), $$ = (s, r = ROOT) => [...r.querySelectorAll(s)];
const M = n => `${window.SF_ASSET_BASE || ""}media/${n}.webp`, API = (window.SF_API_BASE || "").replace(/\/$/, ""), LIVE = () => !!(window.SF_API_BASE || window.SF_API_SAME_ORIGIN);
const abs = u => !u || /^(https?:|blob:|data:)/.test(u) || !u.startsWith("/api/") ? u : API + u;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); for (const [a, v] of Object.entries(p)) if (a.includes("-")) e.setAttribute(a, v); e.append(...k.filter(x => x != null)); return e; };
// The API may live on another host (e.g. spotedit-api.nanopocket.ai): its pictures are loaded with CORS so the close-up can
// draw them on a canvas, and every request carries the cookie that keeps the user on one GPU worker.
const cross = u => !!API && typeof u === "string" && u.startsWith(API) && !u.startsWith(location.origin + "/");
const creds = u => cross(u) ? { credentials: "include" } : {};
const load = u => new Promise((y, n) => { const i = new Image(); if (cross(u)) i.crossOrigin = "use-credentials"; i.onload = () => y(i); i.onerror = n; i.src = u; });
const ideaFor = id => RECIPES.find(r => r.id === id);
// A test link may carry the server's test key (?key=...): kept in this browser, then taken out of the address bar.
{ const q = new URLSearchParams(location.search), k = q.get("key"); if (k) { localStorage.setItem("sf_app_key", k.trim()); q.delete("key"); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); } }
let toastT; const toast = t => { $("#toast").textContent = t; clearTimeout(toastT); toastT = setTimeout(() => $("#toast").textContent = "", 5000); };

/* ---------- before / after ---------- */
function compare(box, labels = true) {
  const b = el("img", { alt: "Before" }), a = el("img", { alt: "After", className: "a" }), r = el("input", { type: "range", min: 0, max: 100, value: 50, step: .5, "aria-label": "Slide to compare before and after" });
  box.replaceChildren(b, a, el("hr"), ...(labels ? [el("span", { className: "lb", textContent: "Before" }), el("span", { className: "la", textContent: "After" })] : []), r);
  let raf, turn = 0; const at = x => { box.style.setProperty("--x", x + "%"); r.value = x; };
  r.oninput = () => { cancelAnimationFrame(raf); at(+r.value); };
  return {
    at, r,
    async show(before, after, to = 12, wipe = true) {          // wipes from the old picture to the new one (wipe = false: just shows them)
      const t = ++turn; this.key = before + after; try { await Promise.all([load(before), load(after)]); } catch { return; } if (t !== turn) return;
      b.src = before; a.src = after; cancelAnimationFrame(raf); if (calm || !wipe) return at(to);
      const t0 = performance.now(); at(100);
      const f = n => { const k = Math.min(1, (n - t0) / 900); at(100 - (100 - to) * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
      setTimeout(() => { if (t === turn && +r.value > 99) at(to); }, 1300);   // a background tab pauses animation
    },
    one(u) { turn++; this.key = u; cancelAnimationFrame(raf); b.src = a.src = u; at(0); },
    set(before, after) { turn++; this.key = before + after; cancelAnimationFrame(raf); if (b.src !== before) b.src = before; if (a.src !== after) a.src = after; }
  };
}

/* ---------- face sliders ---------- */
const ALL = SLIDERS.flatMap(g => g[1]), zero = () => Object.fromEntries(ALL.map(s => [s.k, 0])), moved = v => ALL.some(s => v[s.k]);
// slider positions -> LivePortrait values. now = { eye0, lip0 }: how open the eyes and lips are in the photo.
function params(v, now) {
  const p = {}; for (const s of ALL) { const x = v[s.k] / 100; if (!x) continue; const d = Math.abs(x) * (x < 0 ? s.lo : s.hi); p[s.k] = +(!s.rel ? d : x < 0 ? now[s.rel] * (1 + x) : Math.min(.8, now[s.rel] + d)).toFixed(3); } return p;
}
// solo: the sample has saved pictures of one slider at a time, so moving one returns the others to 0.
function sliders(host, v, onchange, { keys, solo } = {}) {
  const rows = {};
  const paint = () => { for (const k in rows) { const [r, n, s] = rows[k], c = s.lo === undefined ? 0 : 50, x = s.lo === undefined ? v[k] : 50 + v[k] / 2; r.value = v[k]; if (document.activeElement !== n) n.value = Math.round(v[k]); r.style.setProperty("--f", Math.min(c, x) + "%"); r.style.setProperty("--t", Math.max(c, x) + "%"); } };
  const set = (k, x) => { const s = rows[k][2]; x = Math.max(s.lo === undefined ? 0 : -100, Math.min(100, Math.round(+x || 0))); if (solo) Object.assign(v, zero()); v[k] = x; paint(); onchange(k); };
  const row = s => {
    const id = host.id + "-" + s.k, min = s.lo === undefined ? 0 : -100;
    const r = el("input", { type: "range", id, min, max: 100, step: 1, oninput() { set(s.k, r.value); } }), n = el("input", { type: "number", min, max: 100, "aria-label": s.t + ", exact value", onchange() { set(s.k, n.value); n.blur(); paint(); }, onfocus() { n.select(); } });
    r.ondblclick = () => set(s.k, 0); rows[s.k] = [r, n, s];
    return el("div", { className: "sl" }, el("label", { htmlFor: id, textContent: s.t }), n, r, el("small", { textContent: s.a }), el("small", { textContent: s.b }));
  };
  if (keys) host.replaceChildren(el("div", { className: "sls duo" }, ...keys.map(k => row(ALL.find(s => s.k === k)))));
  else host.replaceChildren(...SLIDERS.map(([g, l]) => el("section", {}, el("h3", { textContent: g }), el("div", { className: "sls" }, ...l.map(row)))));
  paint(); return { paint };
}
// The sample's saved pictures: one tall image per slider, 13 positions (7 when it starts at 0).
function sprite(box) {
  const im = el("img", { alt: "", draggable: false }), w = el("div", { className: "spr a", hidden: true }, im); box.append(w); let turn = 0;
  return { el: w, clear() { turn++; w.hidden = true; },
    async slider(k, x) { const t = ++turn, s = ALL.find(a => a.k === k), n = s.lo === undefined ? 7 : 13, i = s.lo === undefined ? Math.round(x / 100 * 6) : Math.round(x / 100 * 6) + 6, u = M("face/s_" + k); await load(u).catch(() => {}); if (t !== turn) return; if (!im.src.endsWith(u)) im.src = u; im.style.height = n * 100.8 + "%"; im.style.transform = `translateY(${-100 * (i + .004) / n}%)`;   /* .8% larger: no line from the next picture */ w.hidden = !x; },
    async shot(n) { const t = ++turn, u = M("face/" + n); await load(u).catch(() => {}); if (t !== turn) return; im.src = u; im.style.height = "100%"; im.style.transform = ""; w.hidden = false; } };
}
let facesOn = 0; const warmFaces = () => { if (!facesOn++) ALL.forEach(s => new Image().src = M("face/s_" + s.k)); };

/* ---------- front page ---------- */
const heroEdits = [
  { t: "Swap the shirt", r: "sweater" }, { t: "Make it winter", r: "snow" },
  { t: "Turn her head", p: "Turn her head to the left.", b: "woman_small", a: "woman_turn", face: 1 }, { t: "Close her eyes", p: "Close her eyes.", b: "woman_small", a: "woman_eyes", face: 1 }];
const hero = compare($("#hero .cmp"));
function pickHero(i) {
  const h = heroEdits[i], r = h.r ? ideaFor(h.r) : h, rf = $("#hero .rf");
  $$("#hero .picks button").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("#hero .ask p").textContent = r.p; rf.parentNode.hidden = !r.ref; if (r.ref) { rf.src = M("ref_" + r.ref); rf.alt = "Reference image: " + r.ref; }
  hero.show(M(r.b), M(r.a), h.face ? 30 : 34); $("#heroTry").onclick = () => h.face ? sampleFace() : openIdea(r);
}
heroEdits.forEach((h, i) => $("#hero .picks").append(el("button", { textContent: h.t, type: "button", onclick: () => pickHero(i) })));

const refCmp = compare($("#refs .cmp")); let refPick = ideaFor("bottle");
["bottle", "orange", "chair", "sign"].forEach((id, i) => {
  const r = ideaFor(id), b = el("button", { type: "button", "aria-label": r.t, onclick() { refPick = r; $$("#refs .tray button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#refs .cmp").style.setProperty("--pos", r.pos); $$("#refs .cmp img").forEach(m => m.style.objectPosition = r.pos); refCmp.show(M(r.b), M(r.a), r.x ?? 40); $("#refSaid").textContent = `“${r.p}”`; } }, el("img", { src: M("ref_" + r.ref), alt: "", loading: "lazy" }));
  $("#refs .tray").append(b); if (!i) b.setAttribute("aria-pressed", true);
  if (!i) { $$("#refs .cmp img").forEach(m => m.style.objectPosition = r.pos); $("#refSaid").textContent = `“${r.p}”`; $$("#refs .cmp img")[0].src = M(r.b); $$("#refs .cmp img")[1].src = M(r.a); }
});

$("#refTry").onclick = () => openIdea(refPick);
// the three editors on the front page: a picture per group, every function a direct link into the editor
// [example, crop, where the slider stops]. The plant stands at the far left of a 3:2 photo, so its card keeps the left edge and stops near it
const TOOL_PICS = { photo: ["f_plant", "0% 50%", 4], clothes: ["f_leather"], face: ["f_grouphair"] };
for (const [g, v] of Object.entries(FUNCS)) {      // a real before / after slider per editor (drag it), then every function as a link
  const [id, pos, to = 50] = TOOL_PICS[g], r = ideaFor(id), box = el("div", { className: "cmp" }), c = compare(box); c.show(M(r.b), M(r.a), to, false);
  if (pos) { box.style.setProperty("--pos", pos); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); c.show(M(r.b), M(r.a), to); } }, { threshold: .6 }).observe(box); }   // wipe once from before to after when it comes into view
  $(".tools").append(el("article", { className: "tool", id: "tool-" + g }, box, el("h3", {}, el("a", { href: `#edit-${g}`, textContent: v.t })),
    el("ul", { className: "fnlinks" }, ...v.list.map(f => el("li", {}, el("a", { href: `#edit-${g}/${f.id}`, textContent: f.t }), el("span", { textContent: f.d })))),
    el("a", { className: "btn", href: `#edit-${g}`, textContent: "Open " + v.t })));
}
$("#landFace").append(el("img", { src: M("face/base"), alt: "Portrait of a man; the sliders change his expression", draggable: false }));
const landV = zero(), land = sprite($("#landFace")); sliders($("#landCtl"), landV, k => land.slider(k, landV[k]), { keys: ["yaw", "smile", "eye_x", "eyebrow", "lip3", "pitch"], solo: true });
const seen = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { warmFaces(); seen.disconnect(); } }, { rootMargin: "600px" }); seen.observe($("#face"));

const EXAMPLES = Object.entries(FUNCS).flatMap(([g, v]) => v.list.flatMap(f => (f.demo || []).map(id => ({ g, f, r: ideaFor(id) })))).filter(x => x.r);
function cards(cat) {
  $$(".filters button").forEach(b => b.setAttribute("aria-pressed", b.textContent === cat));
  $(".grid").replaceChildren(...EXAMPLES.filter(x => cat === "All" ? !x.r.nocard : FUNCS[x.g].t === cat).map(({ g, f, r }) => {
    const im = n => el("img", { src: M(n), alt: "", loading: "lazy" }), pic = el("button", { className: "cmp", type: "button", "aria-label": "Open “" + r.t + "” in the editor", onclick: () => openIdea(r) }, im(r.b), im(r.a), el("hr"), r.ref && el("img", { className: "rf", src: M("ref_" + r.ref), alt: "", loading: "lazy" }));
    pic.children[1].className = "a"; [0, 1].forEach(i => pic.children[i].style.objectPosition = r.pos);
    const rest = (r.x ?? 50) + "%"; pic.style.setProperty("--x", rest);
    pic.onpointermove = e => { const b = pic.getBoundingClientRect(); pic.style.setProperty("--x", Math.max(0, Math.min(100, (e.clientX - b.left) / b.width * 100)) + "%"); };
    pic.onpointerleave = () => pic.style.setProperty("--x", rest);
    return el("article", { className: "card" + (r.wide ? " wide" : "") }, pic, el("a", { className: "fntag", href: `#edit-${g}/${f.id}`, textContent: `${FUNCS[g].t} › ${f.t}` }), el("h3", { textContent: r.t }), el("p", { textContent: r.p }), r.area && el("small", { textContent: "Area selected first" }),
      el("div", { className: "row" }, el("button", { className: "link", type: "button", textContent: "Use on my photo", onclick() { pending = r; choose(g, f.id); } }), el("button", { className: "link", type: "button", textContent: "Copy text", onclick: () => navigator.clipboard.writeText(r.p).then(() => toast("Copied"), () => toast("Copying is blocked here. Select the text instead.")) })));
  }));
}
["All", ...Object.values(FUNCS).map(v => v.t)].forEach(c => $(".filters").append(el("button", { textContent: c, type: "button", onclick: () => cards(c) })));

const mark = ok => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="${ok ? "M3 8.5l3.5 3.5L13 4.5" : "M4 4l8 8M12 4l-8 8"}"/></svg>`;
TIPS.forEach(t => { const f = ([n, c], ok) => { const k = el("figcaption"); k.innerHTML = mark(ok); k.append(c); return el("figure", {}, el("img", { src: M(n), alt: "", loading: "lazy" }), k); }; $("#tips .tips").append(el("article", { className: "tip" }, el("div", { className: "pair" }, f(t.bad), f(t.good, 1)), el("h3", { textContent: t.t }), el("p", { textContent: t.d }))); });
$$("[data-go]").forEach(b => b.onclick = () => $("#" + b.dataset.go).scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$$("[data-upload]").forEach(b => b.onclick = () => choose(...b.dataset.upload.split("/")));

/* ---------- studio ---------- */
// S.hist[i] = { url, blob?, label, before }: what the canvas can show; the next edit starts from S.hist[S.cur].
let S, pending = null, mode = "photo", busy = false, run = 0;
// grp: Photo | Clothes | Face; fn: the function inside it. Only Face > Expression uses the face sliders (server mode "face");
// everything else is a photo edit whose advice, examples and demos belong to the function.
let grp = "photo", fn = "remove";
const F = () => FUNCS[grp].list.find(f => f.id === fn) || FUNCS[grp].list[0];
const fnOf = id => { for (const [g, v] of Object.entries(FUNCS)) for (const f of v.list) if ((f.demo || []).includes(id)) return [g, f.id]; return null; };
const setFn = (g, f) => { grp = g; fn = f || FUNCS[g].list[0].id; mode = F().sliders ? "face" : "photo"; };
// fv: slider values per face index (a group photo keeps each face's own); show: result | draft | area; fix: the version whose area is redrawn
const fresh = () => ({ sample: null, w: 0, h: 0, hist: [], cur: 0, refs: [], text: "", face: null, area: false, v: null, fv: {}, lv: {}, show: "result", fix: null, brush: "paint", size: .04 });
S = fresh(); const view = compare($("#canvas .cmp")), mask = $("#mask");
const choose = (g, f) => { setFn(g, f || (g === "face" ? "expression" : undefined)); $("#file").click(); };
$("#file").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) own(f); };

async function own(file) {
  if (busy) return;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast("Use a JPEG, PNG or WebP photo.");
  const url = URL.createObjectURL(file); let im; try { im = await load(url); } catch { return toast("This photo can't be opened. Try saving it as JPEG."); }
  if (Math.min(im.naturalWidth, im.naturalHeight) < 256) return toast("This photo is too small. It needs at least 256 pixels on each side.");
  begin({ w: im.naturalWidth, h: im.naturalHeight, hist: [{ url, blob: file, label: "Original" }] });
}
function begin(o) {
  run++; Z = 1; S = { ...fresh(), ...o };
  if (!o.sample && o.hist?.length && LIVE()) { S.sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); S.t = Date.now(); SESS.unshift(S); keep(S, S.hist[0]); remindOnce(); } clearMask(); if (keepV && !o.sample && mode === "face") { S.v = keepV; } keepV = null;
  if (pending) { S.text = pending.p; if (pending.ref) S.refs = [{ url: M("ref_" + pending.ref), sample: pending.ref }]; pending = null; }
  const h = `#edit-${grp}/${fn}`; if (location.hash !== h) location.hash = h; else route();
}
async function sample(name, idea) {
  if (idea && !(F().demo || []).includes(idea.id)) setFn(...(fnOf(idea.id) || ["photo"]));
  if (F().sliders) setFn("face", "haircolor");
  mode = "photo"; const im = await load(M(name)); pending = null; begin({ sample: name, w: im.naturalWidth, h: im.naturalHeight, hist: [{ url: M(name), label: "Original" }] });
  if (idea) applyIdea(idea);
}
const openIdea = r => sample(r.b, r);
function applyIdea(r) { S.text = r.p; S.idea = r; S.refs = r.ref ? [{ url: M("ref_" + r.ref), sample: r.ref }] : []; add(M(r.a), r.t, M(r.b)); }
async function sampleFace() { setFn("face", "expression"); const im = await load(M("face/base")); begin({ sample: "face", w: im.naturalWidth, h: im.naturalHeight, hist: [{ url: M("face/base"), label: "Original" }] }); warmFaces(); }
function add(url, label, before, extra = {}) { const i = S.hist.findIndex(h => h.url === url); if (i < 0) S.hist.push({ url, label, before, ...extra }); S.cur = i < 0 ? S.hist.length - 1 : i; S.v = null; S.fv = {}; S.lv = {}; S.held = 0; S.show = "result"; S.fix = null; forgetFaces(); clearMask(); S.area = false; if (!S.sample && extra.job) { S.text = ""; S.refs = []; } draw(); }
// The face numbers belong to one version of the photo: on another version the faces are found again, and the one nearest to the
// face that was selected is selected again.
function forgetFaces() { const f = S.faces?.find(x => x.index === S.face); S.prefer = f ? [(f.bbox[0] + f.bbox[2]) / 2, (f.bbox[1] + f.bbox[3]) / 2] : null; S.faces = null; S.face = null; }

// A serverless GPU sleeps when nobody uses it. The gateway says whether one is awake (and its question wakes one up);
// while it starts, a banner says why the first answer is slow. Servers without /api/gpu (Salad) skip this.
let gpuState = null; const gpuBar = el("div", { className: "gpuwake", hidden: true, role: "status", "aria-live": "polite" }); document.body.append(gpuBar);
async function gpuWake() {
  if (!LIVE() || gpuState === "ready" || gpuState === "asking") return; gpuState = "asking"; const t0 = Date.now();
  while (true) {
    const tok = window.SF_GET_ENTITLEMENT ? await window.SF_GET_ENTITLEMENT() : ""; if (window.SF_GET_ENTITLEMENT && !tok) { gpuState = null; return; }   // signed out: nothing to wake yet (nanopocket.ai)
    let g = null; try { const r = await fetch(API + "/api/gpu", { headers: tok ? { "X-HS-Entitlement": tok } : {}, ...creds(API + "/api/gpu") }); if (!r.ok) { gpuState = "ready"; return; } /* no such question here (an older server): nothing sleeps */ g = (await r.json()).gpu; } catch { g = "offline"; }
    if (g === "offline") {      // the gateway itself doesn't answer: that is not a sleeping GPU
      gpuBar.hidden = false; gpuBar.replaceChildren(el("b", { textContent: "Can't reach the editor." }), " Check your connection; this page keeps trying.");
      await new Promise(r => setTimeout(r, 5000)); continue;
    }
    if (g === "ready") { if (!gpuBar.hidden) { gpuBar.replaceChildren("The GPU is ready."); setTimeout(() => gpuBar.hidden = true, 2500); } gpuState = "ready"; return; }
    gpuBar.hidden = false; gpuBar.replaceChildren(el("i", { "aria-hidden": "true" }), el("b", { textContent: "Waking up the GPU." }), " You can already start editing: your edits run as soon as it’s ready.");
    await new Promise(r => setTimeout(r, 5000));
  }
}
function route() {
  if (!$("#site")) return;      // nanopocket.ai: another page of the site (the app's listeners outlive a client-side navigation)
  const m = location.hash.match(/^#edit-(photo|clothes|face)(?:\/(\w+))?$/), on = !!m; $("#site").hidden = on; $("#studio").hidden = !on; document.documentElement.classList.toggle("app", on);
  if (!on) return; gpuWake();
  const g = m[1], list = FUNCS[g].list, f = list.find(x => x.id === m[2])?.id || (g === grp && list.some(x => x.id === fn) ? fn : list[0].id);
  if (g !== grp || f !== fn) switchFn(g, f);
  const h = `#edit-${grp}/${fn}`; if (location.hash !== h) history.replaceState(null, "", h);
  draw(); scrollTo(0, 0);
}
// Another editor or function keeps working on the picture shown (your photo or the version you were on); only a sample,
// which belongs to the function it shows, is put away. (nanopocket.ai: it used to start with an empty display.)
function switchFn(g, f) {
  setFn(g, f); S.area = false; S.fix = null; S.v = null; S.fv = {}; S.lv = {}; S.text = ""; S.refs = []; forgetFaces(); clearMask();
  if (S.sample) { run++; S = fresh(); } else S.blank = false;
}
// Zoom: the picture is laid out larger inside a scrolling box, so the compare slider, the face boxes and the brush stay exact.
let Z = 1; const ZMAX = 8, sc = $("#scroller");
function fit() { const c = $("#canvas"); c.style.setProperty("--ar", S.w / S.h); const k = Math.min(c.clientWidth / S.w, c.clientHeight / S.h); Object.assign($(".fit").style, { width: S.w * k * Z + "px", height: S.h * k * Z + "px" }); $(".zoom output").textContent = Math.round(Z * 100) + "%"; $("#canvas").classList.toggle("zoomed", Z > 1); }
function zoomTo(z, cx, cy) {      // cx, cy: the point (in the scroller) that stays put; the middle by default
  z = Math.max(1, Math.min(ZMAX, z)); if (z === Z) return; const r = sc.getBoundingClientRect(); cx ??= r.width / 2; cy ??= r.height / 2;
  const f = $(".fit").getBoundingClientRect(), px = (r.left + cx - f.left) / f.width, py = (r.top + cy - f.top) / f.height; Z = z; fit();
  const g = $(".fit"); sc.scrollLeft = g.offsetLeft + px * g.offsetWidth - cx; sc.scrollTop = g.offsetTop + py * g.offsetHeight - cy;
}
$$(".zoom button").forEach(b => b.onclick = () => b.dataset.z === "fit" ? zoomTo(1) : zoomTo(Z * (b.dataset.z === "+" ? 1.5 : 1 / 1.5)));
sc.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = sc.getBoundingClientRect(); zoomTo(Z * Math.exp(-e.deltaY / 300), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
let pan = null;   // drag with the middle button, or hold the space bar and drag, to move around a zoomed picture
addEventListener("keydown", e => { if (e.code === "Space" && Z > 1 && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) || e.code === "Space" && Z > 1 && document.activeElement?.type === "range") { $("#canvas").classList.add("panning"); e.preventDefault(); } });
addEventListener("keyup", e => { if (e.code === "Space") $("#canvas").classList.remove("panning"); });
sc.addEventListener("pointerdown", e => { if (Z > 1 && (e.button === 1 || $("#canvas").classList.contains("panning"))) { e.preventDefault(); e.stopPropagation(); pan = [e.clientX, e.clientY, sc.scrollLeft, sc.scrollTop]; sc.setPointerCapture(e.pointerId); } }, true);
sc.addEventListener("pointermove", e => { if (pan) { sc.scrollLeft = pan[2] - (e.clientX - pan[0]); sc.scrollTop = pan[3] - (e.clientY - pan[1]); } });
sc.addEventListener("pointerup", () => pan = null);
const fitWatch = new ResizeObserver(() => S.w && !$("#canvas").hidden && fit()); fitWatch.observe($("#canvas"));

function draw() {
  const has = S.hist.length > 0 && !S.blank, h = has ? S.hist[S.cur] : null; document.body.classList.toggle("isface", mode === "face");
  $$(".seg a").forEach(a => a.dataset.m === grp ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("#drop").hidden = has; $("#canvas").hidden = !has; $("#newPhoto").hidden = !has; $("#strip").hidden = !S.hist.length || (has && S.hist.length < 2 && SESS.length < 2);
  if (!has) {
    $("#drop .droptitle").textContent = F().sliders ? "Add a photo with a face" : "Add a photo to " + ({ remove: "clean up", add: "add to", replace: "change", colour: "recolour", relight: "relight", background: "move somewhere else", text: "re-letter", tryon: "dress", outfit: "dress", recolour: "restyle", group: "restyle", print: "brand", extras: "accessorise", haircolor: "recolour the hair", hairstyle: "restyle the hair", decor: "accessorise", custom: "edit" }[fn] || "edit");
    const list = F().sliders ? [["face", "Portrait"]] : GROUP_SAMPLES[grp].map(k => [k, SAMPLES[k] || "Sample photo"]);
    $(".recent").replaceChildren(...(S.blank ? [el("p", { className: "hint", textContent: "Or pick a version in the strip below to use it here." })] : []), ...(S.blank ? [] : recentList()));
    if (S.blank) drawStrip();
    $(".samples").replaceChildren(el("p", { textContent: "or play with a sample" }), ...list.map(([k, t]) => el("button", { type: "button", "aria-label": t, title: t, onclick: () => k === "face" ? sampleFace() : sample(k) }, el("img", { src: k === "face" ? M("face/base") : M(k), alt: "" }))));
  } else {
    if (!h.job || S.fix !== h) S.fix = null; if (!h.job) S.show = "result";
    fit(); const cmpOn = !h.pending && h.before && !S.area && !S.fix && S.show === "result"; $(".fit .cmp").classList.toggle("solo", !cmpOn);
    handle(cmpOn); if (mode !== "face" || h.job || h.pending) { faceSpr.clear(); liveBox.hidden = true; } if (liveTag) showTag();
    const u = S.show === "draft" && h.draft ? h.draft : h.url;
    if (!cmpOn) { if (view.key !== u) view.one(u); } else if (view.key !== h.before + h.url) S.sample ? view.show(h.before, h.url, S.idea?.x ?? 30) : view.show(h.before, h.url, 50, false);
    drawStrip();
  }
  pendView();
  const showArea = has && S.show === "area" && h.maskUrl && !S.fix;
  mask.hidden = !(S.area || S.fix || showArea); mask.classList.toggle("ro", !!showArea); if (showArea && mask.dataset.src !== h.maskUrl) loadMask(h.maskUrl);
  const d = $("#save"); d.hidden = !(h && h.download && !h.pending); if (!d.hidden) { d.href = h.download; d.download = "spotedit.jpg"; }
  if (S.fix || S.show !== "result" || mode !== "face" || h?.pending) $$(".fbox").forEach(b => b.remove());
  S.fix ? fixPanel(S.fix) : h?.pending ? pendingPanel(h) : F().sliders ? facePanel(has) : photoPanel(has);
  if (!S.fix) $("#panel").prepend(fnBar());
  $("#fnTop").replaceChildren(S.fix ? "" : fnBar());     // phones: the same functions above the picture (CSS shows one of the two)
  const on = $("#fnTop .fnchips [aria-pressed=true]"); if (on) { const row = on.parentElement; row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }
}

const notice = () => S.hist.length && !S.sample && !LIVE() ? el("p", { className: "note", textContent: "Preview site: the Fast server isn't connected yet, so your own photo can't be edited here. The samples show real results." }) : null;
// nanopocket.ai: no "Use another photo" in the panels; the New photo button is on the picture (#newPhoto, in .canvas)
const pick = i => { if (busy || (S.cur === i && !S.blank)) return; S.blank = false; S.cur = i; S.v = null; S.fv = {}; S.lv = {}; S.show = "result"; S.fix = null; forgetFaces(); draw(); };
const left = x => { const ms = x.t + DAY - Date.now(); return ms > 3600e3 ? Math.round(ms / 3600e3) + " h" : Math.max(1, Math.round(ms / 60e3)) + " min"; };
function drawStrip() {      // this photo's versions (a spinner on the ones still being made), then the other photos of the last 24 h
  const others = SESS.filter(x => x !== S && x.hist.length);
  $("#strip").replaceChildren(el("span", { className: "lbl", textContent: "Versions" }),
    ...S.hist.map((x, i) => el("button", { type: "button", className: x.pending ? "pend" : "", title: x.label + (x.pending ? " (being made)" : x.prompt ? ": " + x.prompt : ""), "aria-label": x.label + (x.pending ? ", being made" : ""), "aria-pressed": i === S.cur && !S.blank, onclick: () => pick(i) }, el("img", { src: x.url, alt: "" }), x.pending ? el("i", { "aria-hidden": "true" }) : "")),
    ...(others.length ? [el("span", { className: "lbl sep", textContent: "Your other photos" }), ...others.map(o => sessBtn(o))] : []),
    S.t ? el("span", { className: "lbl keep", title: "Photos and versions stay in this browser for 24 hours, then they are deleted. Download what you want to keep.", textContent: `Kept ${left(S)} more` }) : "");
}
function sessBtn(o) {
  const last = [...o.hist].reverse().find(x => !x.pending) || o.hist[0], busyNow = o.hist.some(x => x.pending);
  return el("button", { type: "button", className: "sess" + (busyNow ? " pend" : ""), title: `${o.hist.length} version${o.hist.length > 1 ? "s" : ""}, deleted in ${left(o)}`, "aria-label": `Open this photo again (${o.hist.length} version${o.hist.length > 1 ? "s" : ""})`,
    onclick() { if (busy) return; run++; Z = 1; S = o; S.blank = false; S.v = null; S.fv = {}; S.lv = {}; S.show = "result"; S.fix = null; forgetFaces(); clearMask(); draw(); } }, el("img", { src: last.url, alt: "" }), busyNow ? el("i", { "aria-hidden": "true" }) : "");
}
function recentList() {      // on the empty editor: the photos of the last 24 h, and the rule
  const list = SESS.filter(x => x.hist.length); if (!list.length) return [];
  return [el("p", { textContent: "Your photos from the last 24 hours" }), el("div", { className: "strip recentrow" }, ...list.map(sessBtn)),
    el("p", { className: "hint", textContent: "They stay in this browser for 24 hours, then they are deleted. Download the versions you want to keep." })];
}

const pendBox = el("div", { className: "pendbox", hidden: true, role: "status", "aria-live": "polite" }); $("#canvas").append(pendBox);
const pendSay = p => `${p.phase || "Waiting"} · ${Math.round((Date.now() - p.t0) / 1000)} s`;
function pendView() {        // the spinner over the picture of a version that is still being made
  const h = S.hist[S.cur], on = !!(h && h.pending) && !$("#canvas").hidden; pendBox.hidden = !on; if (!on) return;
  const t = pendSay(h); if (pendBox.dataset.t !== h.label + t) { pendBox.dataset.t = h.label + t; pendBox.replaceChildren(el("i", { "aria-hidden": "true" }), el("b", { textContent: h.label }), el("span", { textContent: t })); }
  const pt = $("#pendText"); if (pt) pt.textContent = t;
}
setInterval(pendView, 500);
function pendingPanel(h) {
  $("#panel").replaceChildren(
    el("section", {}, el("h2", { textContent: "Being made" }), el("p", { className: "lead2" }, el("b", { id: "pendText", textContent: pendSay(h) })),
      h.prompt ? el("p", { className: "hint", textContent: "“" + h.prompt + "”" }) : null,
      el("p", { className: "hint", textContent: "Edits wait in line and run one after another as soon as a GPU is free. You don’t have to wait here: pick another version below to keep editing, or start a new photo. This one appears here when it’s ready." })),
    el("section", { className: "foot" }, el("button", { className: "btn line", type: "button", textContent: "Keep editing " + (h.from?.label || "the version before"), onclick: () => pick(S.hist.indexOf(h.from) >= 0 ? S.hist.indexOf(h.from) : 0) }),
      el("button", { className: "link", type: "button", textContent: "Cancel this edit", onclick: () => cancelEdit(h) })));
}
function fnBar() {        // every function of the group, visible; the chosen one explained
  const f = F();
  return el("section", { className: "fns" }, el("div", { className: "chips fnchips", role: "group", "aria-label": FUNCS[grp].t + " functions" },
    ...FUNCS[grp].list.map(x => el("button", { type: "button", textContent: x.t, "aria-pressed": x.id === fn, onclick() { if (x.id !== fn) location.hash = `#edit-${grp}/${x.id}`; } }))),
    el("p", { className: "fnd", textContent: f.d }));
}
function demoCards(f) {     // real before / after results for this function; a click opens one
  const rs = (f.demo || []).map(id => RECIPES.find(r => r.id === id)).filter(Boolean); if (!rs.length) return null;
  return el("section", {}, el("h3", { textContent: "See examples" }), el("div", { className: "demos" }, ...rs.map(r => el("button", { type: "button", className: "demo", "aria-pressed": S.idea === r && !!S.sample, title: r.p, onclick: () => sample(r.b, r) },
    el("span", { className: "pics" }, el("img", { src: M(r.b), alt: "", loading: "lazy" }), el("img", { src: M(r.a), alt: "", loading: "lazy" }), r.ref ? el("img", { className: "rf", src: M("ref_" + r.ref), alt: "", loading: "lazy" }) : ""), el("small", { textContent: r.t })))));
}
// Every action that makes a full-quality result costs one edit, priced by the photo's size (data.js CREDIT_TIERS, the gateway
// uses the same table). Samples and the preview site cost nothing; slider previews are free.
const cost = () => !LIVE() || S.sample || !S.w ? "" : ` · ${chargeFor(S.w, S.h)} credits`;
const priceNote = () => !LIVE() || S.sample || !S.w ? null : el("p", { className: "hint price", textContent: `${launchOn() ? `${chargeFor(S.w, S.h)} credits per edit for this photo at the launch price, 30% off until Dec 24 (then ${creditsFor(S.w, S.h)}). ${creditsFor(S.w, S.h)} are set aside while it runs and the rest comes back` :`${creditsFor(S.w, S.h)} credits per edit for this photo`} (${(S.w * S.h / 1e6).toFixed(1)} MP). A failed edit is free. Accounts that have never bought credits get a NanoPocket.ai watermark.` });
function photoPanel(has) {
  const fx = F(), ta = el("textarea", { id: "ask", value: S.text, maxLength: 2000, placeholder: fx.ph || fx.ex[0] }); ta.oninput = () => { S.text = ta.value; go.disabled = !ready(); hint(); };
  const ready = () => has && S.text.trim() && !busy;
  const go = el("button", { className: "btn", type: "button", textContent: "Edit photo" + cost(), disabled: !ready(), onclick: editPhoto });
  const h = S.hist[S.cur], onResult = has && !S.sample && S.cur > 0;
  const tip = el("p", { className: "hint" }), hint = () => { tip.textContent = S.refs.length && !/image\s*[23]/i.test(S.text) ? "Say what the reference is for, such as “the jacket from image 2”." : fx.ref === "need" && !S.refs.length ? "Add the clothes as image 2 first." : fx.tip; tip.hidden = !tip.textContent; }; hint();
  const slots = [0, 1].slice(0, S.refs.length + 1).slice(0, 2).map(i => { const r = S.refs[i];
    return r ? el("div", { className: "slot on" }, el("img", { src: r.url, alt: "Reference, image " + (i + 2) }), el("button", { className: "tag", type: "button", textContent: "image " + (i + 2), title: "Add to your request", onclick() { const s = ta.selectionStart ?? ta.value.length; ta.setRangeText((s && !/\s$/.test(ta.value.slice(0, s)) ? " " : "") + "image " + (i + 2), s, ta.selectionEnd, "end"); ta.oninput(); ta.focus(); } }), el("button", { className: "x", type: "button", "aria-label": "Remove image " + (i + 2), textContent: "×", onclick() { S.refs.splice(i, 1); draw(); } }))
      : el("button", { className: "slot", type: "button", textContent: "+ Image", "aria-label": "Add a reference image", onclick: () => $("#refFile").click() }); });

  $("#panel").replaceChildren(...[
    resultTools(S.hist[S.cur]),
    el("section", {}, el("h2", {}, el("label", { htmlFor: "ask", textContent: onResult ? "Change something else?" : "What should change?" })), ta, tip),
    fx.ref === "off" && !S.refs.length ? null : el("section", {}, el("h3", { textContent: fx.ref === "need" ? "The clothes (image 2)" : "Reference image (optional)" }), el("p", { className: "hint", textContent: fx.ref === "need" ? "A product photo or any picture of the piece. A clean, front view works best." : "Show what you mean: a product, a logo, a place, a piece of furniture." }), el("div", { className: "slots" }, ...slots)),
    has && !S.sample && fx.area !== false ? el("section", {}, el("h3", { textContent: "Where (optional)" }), el("p", { className: "hint", textContent: S.area ? "Paint over the part that may change; everything else stays as it is. Best for logos, small objects and one person in a group." : "Automatic: SpotEdit finds what to change from your words and keeps the rest of the photo." }),
      el("div", { className: "chips" }, areaBtn("Automatic", !S.area, () => { S.area = false; clearMask(); draw(); }), areaBtn("Select an area", S.area, () => { S.area = true; S.brush = "paint"; S.size = .04; sizeMask(); draw(); })),
      S.area ? brushTools() : null, S.area ? el("button", { className: "link", type: "button", textContent: "Clear the area", onclick: clearMask }) : null) : null,
    // nanopocket.ai: only the main button stays in view at the bottom of the panel (.act); the rest is laid out in order
    S.sample ? null : sec("foot", onResult ? startsFrom(h) : null),
    S.sample ? null : el("div", { className: "act" }, go),
    S.sample ? null : sec("foot", priceNote(),
      onResult && h.job && h.prompt ? el("div", { className: "again" }, el("button", { className: "btn line", type: "button", textContent: "Generate again" + cost(), disabled: busy, onclick: () => generateAgain(h) }), el("small", { textContent: "Same request on the same photo, a different result." })) : null, notice()),
    fx.custom ? el("section", { className: "guide" }, el("h3", { textContent: "Write your own request" }), el("ul", {}, ...["What to change, and where it is: “the lamp on the left table”.", "How it should look: colour, material, size, style.", "What must stay the same: “keep her face and everything else exactly as it is”.", "One big change per edit works best; do the next one on the result.", "Showing something? Add its picture and call it “image 2”."].map(t => el("li", { textContent: t })))) : null,
    !fx.ex.length ? null : el("section", {}, el("h3", { textContent: "Example requests" }), el("div", { className: "exs" }, ...fx.ex.map(t => el("button", { type: "button", className: "ex", textContent: t, onclick() { S.text = t; draw(); $("#ask")?.focus(); } }))),
      S.idea?.area && S.sample ? el("p", { className: "hint", textContent: "This example was made by selecting the area first, then asking." }) : null),
    demoCards(fx),
    S.sample ? el("section", {}, el("button", { className: "btn", type: "button", textContent: "Use this text on my photo", disabled: !S.text, onclick() { pending = { p: S.text, ref: S.refs[0]?.sample }; $("#file").click(); } })) : null,
    ].filter(Boolean));
}
const sec = (cls, ...k) => k.some(Boolean) ? el("section", { className: cls }, ...k.filter(Boolean)) : null;     // a section, or none when it would be empty
const areaBtn = (t, on, f) => el("button", { type: "button", textContent: t, "aria-pressed": on, onclick: f });
function brushTools() {       // paint / erase and the brush size (share of the picture's long side)
  const r = el("input", { type: "range", min: 1, max: 15, step: .5, value: S.size * 100, id: "brushSize", oninput() { S.size = r.value / 100; dotSize(); } });
  const dotSize = () => { const f = $(".fit").getBoundingClientRect(), px = Math.max(f.width, f.height) * S.size; prev.style.width = prev.style.height = Math.max(4, px) + "px"; };
  const prev = el("i", { className: "brushdot", "aria-hidden": "true" }); queueMicrotask(dotSize);
  return el("div", { className: "brush" }, el("div", { className: "chips" }, areaBtn("Paint", S.brush !== "erase", () => { S.brush = "paint"; draw(); }), areaBtn("Erase", S.brush === "erase", () => { S.brush = "erase"; draw(); })),
    el("label", { className: "size", htmlFor: "brushSize" }, el("span", { textContent: "Brush size" }), r, prev));
}

const faceSpr = sprite($("#canvas .cmp")), liveBox = el("div", { className: "spr a lives", hidden: true }); $("#canvas .cmp").append(liveBox);
let sending = false, again = false, waiting = 0;
var liveTag = el("div", { className: "livetag", hidden: true, role: "status", "aria-live": "polite" }); $(".fit").append(liveTag);      // on the photo itself
function showTag() {          // the user must see that a slider change is still on its way, and that what they see is only a preview
  const shown = !liveBox.hidden && liveBox.children.length > 0, wait = waiting > 0 && mode === "face" && !S.sample;
  liveTag.hidden = !(wait || shown) || mode !== "face"; liveTag.classList.toggle("wait", wait);
  const t = wait ? "Updating preview…" : "Preview · low quality"; if (liveTag.textContent !== t) liveTag.replaceChildren(wait ? el("i", { "aria-hidden": "true" }) : "", t);
  const la = $(".fit .cmp .la"); if (la) la.textContent = shown ? "Preview" : "After";
}
const handle = on => { $$(".fit hr,.fit .cmp span,.fit .cmp input").forEach(x => x.hidden = !on); };
const edited = () => Object.keys(S.fv).filter(k => moved(S.fv[k])).map(Number);
function facePanel(has) {
  const h = S.hist[S.cur], smp = S.sample === "face", host = el("div", { id: "ctl", className: "groups" });
  if (has && !smp && h?.noFace) {
    $("#panel").replaceChildren(resultTools(h), el("section", {}, el("h2", { textContent: "No face found" }),
      el("p", { className: "hint", textContent: "The expression sliders need a face that is clearly visible. Pick another version below, or upload a photo with a face." }),
      el("p", { className: "hint" }, "For other edits on this photo, use ", el("a", { href: "#edit-face/custom", textContent: "Face › Custom" }), " or ", el("a", { href: "#edit-photo", textContent: "Photo" }), ".")));
    faceSpr.clear(); paintLive(); return;
  }
  if (!smp && S.face != null) S.fv[S.face] = S.v ||= S.fv[S.face] || zero(); const v = S.v ||= zero(); let ui;
  const many = (S.faces?.length || 0) > 1, n = () => edited().length;
  const refresh = () => { reset.disabled = !moved(v); go.disabled = smp ? !moved(v) : busy || !n(); if (!smp) go.textContent = (n() > 1 ? `Save ${n()} faces` : "Save this expression") + cost(); if (all) all.disabled = !moved(v) || busy;
    $$(".fbox").forEach(b => b.classList.toggle("done", moved(S.fv[+b.dataset.i] || {}))); };
  const change = k => {
    $$("#panel .chips button").forEach(b => b.setAttribute("aria-pressed", false)); refresh(); if (!S.held) { S.held = 1; view.at(50); }
    if (smp) { handle(moved(v)); faceSpr.slider(k, v[k]); } else livePreview();
  };
  const look = ([t, set, shot], b) => { Object.assign(v, zero(), set); ui.paint(); const ks = Object.keys(set); change(ks[0]); if (smp && shot) faceSpr.shot(shot); b.setAttribute("aria-pressed", true); };
  const reset = el("button", { className: "link", type: "button", textContent: "Reset this face", onclick() { Object.assign(v, zero()); ui.paint(); change("smile"); } });
  const go = smp ? el("button", { className: "btn", type: "button", textContent: "Use these settings on my photo", onclick() { keepV = { ...v }; choose("face"); } })
    : el("button", { className: "btn", type: "button", textContent: "Save this expression" + cost(), onclick: saveFaces });
  const all = many && !smp ? el("button", { className: "btn line", type: "button", textContent: `Same on all ${S.faces.length} faces`, disabled: !moved(v) || busy, onclick: allFaces }) : null;
  const note = smp ? "This sample plays one slider at a time. On your own photo they combine." : many ? "Each face keeps its own settings." : "";
  const preview = !smp && LIVE() ? el("p", { className: "callout" }, el("b", { textContent: "Sliders show a quick, low-quality preview." }), " Each change takes a second or two to appear. When you like it, click ", el("b", { textContent: "Save this expression" }), " for the full-quality result.") : null;
  $("#panel").replaceChildren(...[
    resultTools(h),
    !smp && LIVE() && has ? closeSection() : null,
    el("section", {}, el("h2", { textContent: "Shape the expression" }), note && has ? el("p", { className: "hint", textContent: note }) : null, el("div", { className: "chips" }, ...LOOKS.map(l => { const b = el("button", { type: "button", textContent: l[0], disabled: !has, onclick: () => look(l, b) }); return b; }))),
    has ? host : el("p", { className: "hint", textContent: "Fourteen sliders for the mouth, eyes and head appear once a photo is open." }),
    has ? sec("foot", notice(), preview) : null,
    has ? el("div", { className: "act" }, go) : null,
    has ? sec("foot", priceNote(), all, el("div", { className: "row" }, reset)) : null].filter(Boolean));
  faceSpr.clear(); paintLive();
  if (has) { ui = sliders(host, v, change, { solo: smp }); refresh(); if (smp) warmFaces(); else if (LIVE()) { faceBoxes(); if (moved(v)) livePreview(); } }
}
let keepV = null;
// The server analyses a face once (open) and then answers every slider position with that face only (live).
async function openFace(h, face) {
  h.open ||= {}; const k = face ?? "auto";
  if (!h.open[k]) { let o; try { o = await call("/api/face/open", { photo_id: await upload(h), face }); } catch (e) { if (e.status !== 410) throw e; h.id = null; o = await call("/api/face/open", { photo_id: await upload(h), face }); } h.open[k] = h.open[o.face] = o; }
  const o = h.open[k]; S.faces = o.faces; if (S.face == null) S.face = o.face;     // also when it was opened before (a version shown again)
  if (face == null && S.prefer && S.faces.length > 1) {        // the same person as on the version before
    const [cx, cy] = S.prefer, d = f => Math.hypot((f.bbox[0] + f.bbox[2]) / 2 - cx, (f.bbox[1] + f.bbox[3]) / 2 - cy), near = S.faces.reduce((a, f) => d(f) < d(a) ? f : a);
    S.prefer = null; if (near.index !== S.face) { S.face = near.index; return openFace(h, near.index); }
  }
  S.prefer = null; return h.open[k];
}
function paintLive() {     // every edited face shows its latest preview over the photo
  const show = mode === "face" && !S.sample && S.hist[S.cur] && S.show === "result" && !S.fix && Object.keys(S.lv).length;
  liveBox.hidden = !show; closeUp(); if (!show) return showTag();
  liveBox.replaceChildren(...Object.entries(S.lv).filter(([f]) => moved(S.fv[f] || {})).map(([, { u, box: [x, y, s] }]) => el("img", { src: u, alt: "", style: `position:absolute;left:${x / S.w * 100}%;top:${y / S.h * 100}%;width:${s / S.w * 100}%;height:${s / S.h * 100}%` })));
  handle(!!S.hist[S.cur].before || liveBox.children.length > 0); showTag();
}
/* the selected face up close: before and after side by side under one slider, the face picker above it */
let closeCmp = null;
const crops = new Map();
async function cropOf(url, box, top) {      // the visible part of box (x, y, size) of a version, with top (a 512 px face) over it
  const key = url + box + (top || ""); if (crops.has(key)) return crops.get(key);
  const im = await load(url), [x, y, s] = box, X0 = Math.max(0, x), Y0 = Math.max(0, y), X1 = Math.min(S.w, x + s), Y1 = Math.min(S.h, y + s);
  const k = Math.min(1, 640 / Math.max(X1 - X0, Y1 - Y0)), c = el("canvas", { width: Math.round((X1 - X0) * k), height: Math.round((Y1 - Y0) * k) }), g = c.getContext("2d");
  g.drawImage(im, X0, Y0, X1 - X0, Y1 - Y0, 0, 0, c.width, c.height);
  if (top) g.drawImage(await load(top), (x - X0) * k, (y - Y0) * k, s * k, s * k);
  const u = URL.createObjectURL(await new Promise(r => c.toBlob(r, "image/jpeg", .92))); crops.set(key, u); if (crops.size > 60) { const [k0, u0] = crops.entries().next().value; URL.revokeObjectURL(u0); crops.delete(k0); } return u;
}
function boxOf(h, face) { return h.open?.[face]?.box || h.info?.faces?.find(f => f.face === face)?.box || S.faces?.find(f => f.index === face)?.box; }
function closeSection() {
  const box = el("div", { className: "cmp closeup" }); closeCmp = compare(box); closeCmp.at(50);
  const pick = (S.faces?.length || 0) > 1 ? el("div", { className: "faces", role: "group", "aria-label": "Choose a face" }, ...S.faces.map(f => {
    const b = el("button", { type: "button", "aria-label": `Face ${f.index + 1}`, "aria-pressed": f.index === S.face, className: moved(S.fv[f.index] || {}) ? "done" : "", onclick() { if (S.face !== f.index) { S.fv[S.face] = S.v; S.face = f.index; S.v = S.fv[f.index] || zero(); draw(); } } }, el("img", { alt: "" }));
    cropOf(S.hist[S.cur].url, f.box).then(u => b.firstChild.src = u).catch(() => {}); return b; })) : null;
  const sec = el("section", { className: "close" }, el("h2", { textContent: "Up close" }), pick, box, el("p", { className: "hint", id: "closeHint" }));
  queueMicrotask(closeUp); return sec;
}
let closeTurn = 0;
async function closeUp() {          // before / after of the selected face: the live preview, or a saved result against its original
  if (!closeCmp || !document.body.contains(closeCmp.r)) return; const h = S.hist[S.cur], f = S.face, t = ++closeTurn, say = $("#closeHint");
  const box = f == null ? null : boxOf(h, f); if (!box) { if (say) say.textContent = "Finding the face…"; return; }
  let pair, text;
  if (S.lv[f] && moved(S.fv[f] || {}) && S.show === "result") { pair = [h.url, S.lv[f].u]; text = "Quick preview of this face, in low quality. Slide to compare."; }
  else if (h.before && h.job) { pair = [h.before, null]; text = "Saved result against the version before. Slide to compare."; }
  else { pair = [h.url, null]; text = "Move a slider to see this face change up close."; }
  try {
    const before = await cropOf(pair[0], box), after = pair[1] ? await cropOf(h.url, box, pair[1]) : h.before && h.job && !S.lv[f] ? await cropOf(h.url, box) : before;
    if (t !== closeTurn) return; closeCmp.set(before, after); if (say) say.textContent = text;
    const la = closeCmp.r.parentElement.querySelector(".la"); if (la) la.textContent = pair[1] ? "Preview" : "After";
  } catch { if (say) say.textContent = ""; }
}
async function renderFace(h, face, v) {
  waiting++; showTag();
  try { await renderFace1(h, face, v); } finally { waiting--; showTag(); }
}
async function renderFace1(h, face, v) {
  const f = await openFace(h, face), t = performance.now(), b = await call("/api/face/live", { photo_id: h.id, face: f.face, params: JSON.stringify(params(v, f)) }, true);
  S.ms = Math.round(performance.now() - t); const u = URL.createObjectURL(b); await load(u); const old = S.lv[f.face]?.u; S.lv[f.face] = { u, box: f.box }; if (old) URL.revokeObjectURL(old);
}
async function livePreview() {
  if (!LIVE() || S.sample) return; if (sending) { again = true; return; } sending = true;      // one request at a time, the newest position wins
  const me = S, h = S.hist[S.cur]; if (h?.noFace) { sending = false; return; }
  try {
    do { again = false; if (me.face == null) await openFace(h); const face = me.face;
      if (!moved(me.v)) { delete S.lv[face]; paintLive(); break; }
      await renderFace(h, face, me.v); if (me !== S || h !== S.hist[S.cur]) break; paintLive();
    } while (again);
  } catch (e) { if (e.status === 422 && h) { h.noFace = e.message; if (me === S && h === S.hist[S.cur]) draw(); } else toast(e.message); } finally { sending = false; }
}
async function allFaces() {
  const h = S.hist[S.cur], v = { ...S.v }; busy = true; draw();
  try { for (const f of S.faces) { S.fv[f.index] = f.index === S.face ? S.v : { ...v }; await renderFace(h, f.index, S.fv[f.index]); paintLive(); } toast(`All ${S.faces.length} faces set. Click one to fine-tune it.`); }
  catch (e) { toast(e.message); } finally { busy = false; draw(); }
}
async function faceBoxes() {
  $$(".fbox").forEach(b => b.remove()); if (!LIVE() || mode !== "face" || S.sample || !S.hist.length || S.hist[S.cur].job && S.show !== "result") return;
  const me = S, h = S.hist[S.cur]; if (h.noFace) return; if (!S.faces) { try { await openFace(h); } catch (e) { if (e.status === 422) { h.noFace = e.message; if (me === S && h === S.hist[S.cur]) draw(); return; } return toast(e.message); } if (me !== S || mode !== "face" || h !== S.hist[S.cur] || !S.faces) return; return draw(); }
  if (S.faces.length < 2) return;
  S.faces.forEach(f => { const [x0, y0, x1, y1] = f.bbox, on = S.face === f.index, done = moved(S.fv[f.index] || {});
    $(".fit").append(el("button", { className: "fbox" + (done ? " done" : ""), type: "button", "data-i": f.index, "aria-label": `Face ${f.index + 1}${done ? ", changed" : ""}`, "aria-pressed": on, title: on ? "Selected face" : "Select this face", style: `left:${x0 / S.w * 100}%;top:${y0 / S.h * 100}%;width:${(x1 - x0) / S.w * 100}%;height:${(y1 - y0) / S.h * 100}%`,
      onclick() { if (S.face === f.index) return; S.fv[S.face] = S.v; S.face = f.index; S.v = S.fv[f.index] || zero(); draw(); } })); });
}
function saveFaces() {
  const h = S.hist[S.cur]; S.fv[S.face] = S.v;
  const faces = edited().map(f => ({ face: f, params: params(S.fv[f], h.open?.[f] || { eye0: .3, lip0: 0 }) }));
  submit(nextLabel(), async () => ({ faces: JSON.stringify(faces) }));
}

/* checking a result: before / after, what changed, and redoing the same edit inside an area the user corrects */
function toCheck() {        // a new result on screen: the panel shows "Check the result" first (desktop; on phones the picture stays in view)
  const p = $("#panel"), c = $("#panel .check"); if (!c || matchMedia("(max-width:860px)").matches) return;
  p.scrollTo({ top: c.offsetTop - p.offsetTop - 8, behavior: calm ? "auto" : "smooth" });
}
function resultTools(h) {
  if (!h?.job) return null;
  const b = (t, k) => el("button", { type: "button", textContent: t, "aria-pressed": S.show === k, onclick() { S.show = k; draw(); } });
  if (S.show === "draft") S.show = "result";
  const say = { result: h.maskUrl ? "Not quite right? If something changed that shouldn’t have, or a spot was missed, use Adjust the area: paint where the photo may change, and the same edit runs again only there, in a few seconds." : "Drag the slider on the picture to compare with the version before.", area: "Coloured: where your photo changed. Something changed that shouldn’t have, or something is missing? Adjust the area." }[S.show];
  return el("section", { className: "check" }, el("h2", { textContent: "Check the result" }), el("div", { className: "chips" }, b("Before / after", "result"), h.maskUrl && b("Show what changed", "area")),
    el("p", { className: "hint", textContent: say }), h.maskUrl ? el("button", { className: "btn line", type: "button", textContent: "Adjust the area", disabled: busy, onclick() { S.fix = h; S.brush = "paint"; S.size = .03; S.show = "result"; draw(); loadMask(h.maskUrl, true); } }) : null,
    h.info ? el("p", { className: "hint", textContent: timing(h) }) : null);
}
const timing = h => {
  const i = h.info, n = i.faces?.length, bits = [h.wait ? `waited ${h.wait} s for a free GPU` : "", n > 1 ? `${n} faces` : ""].filter(Boolean);
  return `${i.refine ? "Redone with your area" : "Made"} in ${Math.round(i.total_s * 10) / 10} s${bits.length ? ` (${bits.join(", ")})` : ""}.`;
};
function fixPanel(h) {
  $("#panel").replaceChildren(
    el("section", {}, el("h2", { textContent: "Adjust the area" }), el("p", { className: "hint", textContent: "Paint where the photo may change, erase where it must stay. The same edit is applied again, only inside your area, so it takes a few seconds." }),
      brushTools(), el("button", { className: "link", type: "button", textContent: "Back to the automatic area", onclick: () => loadMask(h.maskUrl, true) })),
    el("section", { className: "foot" }, el("button", { className: "btn", type: "button", textContent: "Apply with this area" + cost(), disabled: busy, onclick: () => refineArea(h) }),
      el("div", { className: "row" }, el("button", { className: "link", type: "button", textContent: "Cancel", onclick() { S.fix = null; draw(); } }))));
}
async function refineArea(h) {
  if (!painted) return toast("Paint the area first.");
  const m = await maskBlob(); S.fix = null;
  submit(nextLabel(), async () => ({ job: h.job, mask: m }), { path: "/api/refine", from: h.from || h, before: h.before, note: "same edit, your area" });
}

/* painting the area */
const mx = mask.getContext("2d"); let painted = false, last;
function sizeMask() { const k = Math.min(1, 1400 / Math.max(S.w, S.h)); mask.width = S.w * k; mask.height = S.h * k; painted = false; }
function clearMask() { mx.clearRect(0, 0, mask.width, mask.height); painted = false; delete mask.dataset.src; }
async function loadMask(url, edit) {      // the server's area (white) drawn in the brush colour
  sizeMask(); mask.dataset.src = url; let im; try { im = await load(abs(url)); } catch { return toast("The edited area has expired on the server."); }
  if (mask.dataset.src !== url) return; mx.globalCompositeOperation = "source-over"; mx.clearRect(0, 0, mask.width, mask.height); mx.drawImage(im, 0, 0, mask.width, mask.height);
  const d = mx.getImageData(0, 0, mask.width, mask.height); for (let i = 0; i < d.data.length; i += 4) { const on = d.data[i] > 127; d.data[i] = 245; d.data[i + 1] = 181; d.data[i + 2] = 63; d.data[i + 3] = on ? 255 : 0; }
  mx.putImageData(d, 0, 0); painted = true; if (edit) mask.classList.remove("ro");
}
const dot = e => { const r = mask.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * mask.width, (e.clientY - r.top) / r.height * mask.height]; mx.globalCompositeOperation = S.brush === "erase" ? "destination-out" : "source-over"; mx.strokeStyle = "#f5b53f"; mx.lineWidth = Math.max(mask.width, mask.height) * S.size; mx.lineCap = mx.lineJoin = "round"; mx.beginPath(); mx.moveTo(...(last || p)); mx.lineTo(...p); mx.stroke(); last = p; painted = S.brush !== "erase" || painted; };
mask.onpointerdown = e => { if (mask.classList.contains("ro")) return; mask.setPointerCapture(e.pointerId); last = null; dot(e); }; mask.onpointermove = e => e.buttons && !mask.classList.contains("ro") && dot(e); mask.onpointerup = () => last = null;
const maskBlob = () => new Promise(y => { const c = el("canvas", { width: mask.width, height: mask.height }), x = c.getContext("2d"), d = mx.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i + 3] > 40 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); c.toBlob(y, "image/png"); });

/* the last 24 h of photos and versions, in this browser (IndexedDB): blobs, so they outlive the server's copies */
const DAY = 864e5, SESS = [];
const idb = (() => { let p; return () => p ||= new Promise((y, n) => { const r = indexedDB.open("spotedit-fast", 1); r.onupgradeneeded = () => r.result.createObjectStore("v", { keyPath: "id" }); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); }); })();
const tx = async (m, f) => { const d = await idb(); return new Promise((y, n) => { const t = d.transaction("v", m), q = f(t.objectStore("v")); t.oncomplete = () => y(q?.result); t.onerror = () => n(t.error); }); };
async function keep(sess, x) {           // saves one version (its picture as a blob) under its photo
  if (!sess.sid) return;
  try {
    x.key ||= sess.sid + "/" + sess.hist.indexOf(x) + "/" + Math.random().toString(36).slice(2, 6);
    const blob = x.blob || await (await fetch(x.url, creds(x.url))).blob(); x.blob ||= blob;
    await tx("readwrite", st => st.put({ id: x.key, sid: sess.sid, st: sess.t, t: Date.now(), n: sess.hist.indexOf(x), label: x.label, blob, file: fileOf(x) || null, prompt: x.prompt || "", from: x.from?.key || null, before: sess.hist.find(h => h.url === x.before)?.key || null, w: sess.w, h: sess.h }));
  } catch (e) { console.warn("not kept", e); }
}
async function restore() {               // on load: the photos of the last 24 h, older ones deleted
  let all; try { all = await tx("readonly", st => st.getAll()); } catch { return; }
  const old = all.filter(r => r.st + DAY < Date.now()); if (old.length) await tx("readwrite", st => old.forEach(r => st.delete(r.id))).catch(() => {});
  const by = {}; for (const r of all.filter(r => r.st + DAY >= Date.now())) (by[r.sid] ||= []).push(r);
  for (const [sid, rs] of Object.entries(by).sort((a, b) => b[1][0].st - a[1][0].st)) {
    rs.sort((a, b) => a.n - b.n); const m = {};
    const hist = rs.map(r => m[r.id] = { key: r.id, url: URL.createObjectURL(r.blob), blob: r.blob, label: r.label, prompt: r.prompt || undefined, file: r.file || undefined, restored: true });
    rs.forEach(r => { const x = m[r.id]; x.from = m[r.from]; x.before = m[r.before]?.url; if (x !== hist[0]) x.download = x.url; });
    SESS.push({ ...fresh(), sid, t: rs[0].st, w: rs[0].w, h: rs[0].h, hist });
  }
  if (old.length) toast("Photos older than 24 hours were deleted from this browser.");
  if (SESS.length && !S.hist.length) draw();
}
let reminded = false;
function remindOnce() { if (!reminded) { reminded = true; toast("Your photos and versions stay in this browser for 24 hours, then they are deleted. Download what you want to keep."); } }
setInterval(async () => {              // the 24 h limit while the page stays open: a warning an hour before, then the photo goes
  for (const o of [...SESS]) {
    const ms = o.t + DAY - Date.now();
    if (ms < 3600e3 && !o.warned && ms > 0) { o.warned = true; toast(`A photo from yesterday will be deleted in ${left(o)}. Download the versions you want to keep.`); }
    if (ms <= 0 && !o.hist.some(x => x.pending)) {
      SESS.splice(SESS.indexOf(o), 1); await tx("readwrite", st => o.hist.forEach(x => x.key && st.delete(x.key))).catch(() => {});
      if (S === o) { S = fresh(); } toast("A photo older than 24 hours was deleted, with its versions."); draw();
    }
  }
}, 60e3);

/* server */
async function call(path, form, blob, extra) {
  const h = { ...(extra || {}) }; if (window.SF_GET_ENTITLEMENT) { const tok = await window.SF_GET_ENTITLEMENT(); if (!tok) throw signIn(); h["X-HS-Entitlement"] = tok; } const key = localStorage.getItem("sf_app_key"); if (key) h["X-App-Key"] = key; let body;
  if (form) { body = new FormData(); for (const [k, v] of Object.entries(form)) if (v != null && v !== "") body.append(k, v); }
  let r; try { r = await fetch(API + path, { method: form ? "POST" : "GET", headers: h, body, ...creds(API + path) }); } catch { throw Error("Can't reach the editor. Check your connection and try again."); }
  if (r.ok && blob) return r.blob(); const j = await r.json().catch(() => ({})); if (r.status === 401 && j.reason === "sign_in") { window.SF_FORGET_ENTITLEMENT?.(); throw signIn(); }
  if (!r.ok) throw Object.assign(Error(typeof j.detail === "string" ? j.detail : "Something went wrong. Please try again."), { status: r.status }); return j;
}
// nanopocket.ai: editing needs a signed-in account. The site's page (config.js) shows the sign-in prompt; the error is quiet (no toast).
function signIn() { window.SF_SIGN_IN?.(); return Object.assign(Error("Sign in to edit photos."), { status: 401, quiet: true }); }
// A version made here goes on to the next edit as the GPU server's own copy (nanopocket.ai): the picture shown to an
// account that has never bought credits carries the watermark, and uploading that would bake the mark into the photo.
// It is also quicker: nothing is downloaded and sent back. If the server no longer has it, the picture is uploaded.
const fileOf = x => x.file || (/\/api\/file\/([\w.-]+\.jpg)$/.exec(x.url || "") || [])[1];
async function upload(x) {
  if (!x.id && fileOf(x)) { try { x.id = (await call("/api/photo/from-result", { file: fileOf(x) })).id; } catch (e) { if (e.status === 401 || e.status === 503) throw e; } }
  if (!x.id) { x.blob ||= await (await fetch(x.url, creds(x.url))).blob(); x.id = (await call("/api/photo", { file: x.blob })).id; } return x.id;
}
// what the busy pill says: the server's steps in the user's words (no "draft" or "refining")
const phaseText = p => !p ? "Editing" : /^Face (\d+) of (\d+)/.test(p) ? p.replace(/^(Face \d+ of \d+).*/, (m, a) => (+p.match(/of (\d+)/)[1] > 1 ? a : "Your face")) : /full size|area|refin/i.test(p) ? "Finishing the details" : "Editing";
// Edits don't block the editor: each one becomes a version at once (the picture it starts from, with a spinner) and the
// server runs them one after another. The user can keep editing any finished version, or another photo, meanwhile.
function submit(label, make, o = {}) {
  if (!LIVE()) return toast("The Fast server isn't connected on this preview site. Try a sample.");
  const sess = S, from = o.from || S.hist[S.cur];
  if (from.pending) return toast("This version is still being made. Pick a finished one to edit.");
  const p = { label, before: o.before || from.url, url: from.url, from, pending: true, phase: "Uploading", t0: Date.now(), mode, credits: S.w ? creditsFor(S.w, S.h) : 0, ...(o.extra || {}), ...(o.path ? { prompt: from.prompt, refs: from.refs } : {}) };
  sess.hist.push(p); S.cur = S.hist.length - 1; S.v = null; S.fv = {}; S.lv = {}; S.show = "result"; S.fix = null; forgetFaces(); clearMask(); S.area = false; draw();
  track(sess, p, make, o);
}
const sleep = ms => new Promise(y => setTimeout(y, ms));
// nanopocket.ai: an edit still being made can be cancelled. It goes from the strip at once and its credits come back: before
// it reaches the GPU the reservation is released, after that the gateway marks the job cancelled and the site releases it.
const CANCELLED = () => Object.assign(Error("cancelled"), { cancelled: true, quiet: true });
function cancelEdit(p) {
  if (!p.pending || p.cancelled) return; p.cancelled = true; p.pending = false;
  if (p.hold && !p.jobId) window.SF_SETTLE?.(p.hold, true);
  for (const sess of SESS.concat(S)) { const i = sess.hist.indexOf(p); if (i < 0) continue; const cur = sess.hist[sess.cur]; sess.hist.splice(i, 1);
    sess.cur = cur === p ? Math.max(0, sess.hist.indexOf(p.from)) : Math.max(0, sess.hist.indexOf(cur)); }
  toast("Edit cancelled. Its credits are back."); draw();
}
async function track(sess, p, make, o) {
  let hold = null, started = false, job;
  try {
    // nanopocket.ai: the edit's credits are reserved first (SF_HOLD, config.js); the gateway takes the ticket and refuses an edit without one
    if (window.SF_HOLD) { p.phase = "Reserving credits"; hold = await window.SF_HOLD({ credits: p.credits, kind: o.path ? "refine" : "edit" }); p.hold = hold; }
    if (p.cancelled) throw CANCELLED();
    const extra = hold ? { "X-SE-Ticket": hold.ticket } : null;
    for (let k = 0; ; k++) {            // the server forgot the photo (410: restarted or expired): upload it again once; Photo still loading (503): wait
      try { job = (await call(o.path || "/api/edit", o.path ? await make() : { engine: "fast", mode: p.mode, photo_id: await upload(p.from), ...(await make()) }, false, extra)).job; break; }
      catch (e) {
        if (e.status === 410 && !o.path && k === 0) { p.from.id = null; for (const r of p.refs || []) r.id = null; continue; }
        if (e.status === 503 && Date.now() - p.t0 < 6e5) { p.phase = "Waiting for the GPU"; await sleep(5000); continue; }
        throw e;
      }
    }
    started = true; p.jobId = job; if (hold) await window.SF_ATTACH?.(hold, job);
    for (;;) {
      await sleep(800); if (p.cancelled) throw CANCELLED(); const s = await call("/api/job/" + job);
      p.phase = s.status === "queued" ? (s.ahead ? `${s.ahead} edit${s.ahead > 1 ? "s" : ""} ahead in line` : "Starting") : phaseText(s.phase);
      if (s.status === "error") throw Error(s.error);
      if (s.status === "done") {
        Object.assign(p, { url: abs(s.url), download: abs(s.download_url || s.url), job: s.id, maskUrl: abs(s.mask_url), info: s.info, wait: s.wait_s > 1 ? Math.round(s.wait_s) : 0 });
        await load(p.url).catch(() => {}); p.pending = false; keep(sess, p); if (hold) window.SF_SETTLE?.(hold); break;
      }
      if (Date.now() - p.t0 > 9e5) throw Error("This is taking too long. Please try again.");
    }
  } catch (e) {
    if (p.cancelled) {          // cancelled: the version is already gone; a job that did start is stopped at the gateway, then settled
      if (job) await call("/api/job/" + job + "/cancel", {}).catch(() => {});
      if (hold && job) window.SF_SETTLE?.(hold);
      return;
    }
    // the gateway refused it (4xx before a job): the credits go back now; otherwise the site asks the gateway how it went
    if (hold) window.SF_SETTLE?.(hold, !started && e.status >= 400 && e.status < 500);
    const cur = sess.hist[sess.cur], i = sess.hist.indexOf(p); if (i >= 0) sess.hist.splice(i, 1);
    sess.cur = cur === p ? Math.max(0, sess.hist.indexOf(p.from)) : Math.max(0, sess.hist.indexOf(cur));
    p.failed = true; if (!e.quiet) toast(`${p.label} failed: ${e.message}`);
  }
  if (sess !== S) return;
  if (p.failed || S.hist[S.cur] === p) { draw(); if (!p.failed) toCheck(); } else drawStrip();      // another version on screen: only the strip changes (the panel may be in use)
}
// The next edit always starts from the picture shown; the strip below picks another one (the original included).
const nextLabel = () => "Result " + S.hist.length;
function startsFrom(h) { return el("p", { className: "from" }, el("img", { src: h.url, alt: "" }), el("span", {}, "Your next edit builds on ", el("b", { textContent: h.label }), ". To start over, pick ", el("b", { textContent: "Original" }), " under the picture.")); }
function generateAgain(h) {   // the request that made h, again on the picture it started from, a new seed
  const from = h.from && S.hist.includes(h.from) ? h.from : S.hist[0]; S.cur = S.hist.indexOf(from); S.text = h.prompt; S.refs = h.refs || []; S.area = false; clearMask();
  submit(nextLabel(), async () => { const ids = []; for (const r of S.refs) ids.push(await upload(r)); return { prompt: h.prompt, seed: -1, ref_ids: ids.join(","), ...(h.areaBlob ? { mask: h.areaBlob } : {}) }; }, { note: "generated again", extra: { prompt: h.prompt, refs: S.refs, areaBlob: h.areaBlob } });
}
async function editPhoto(_, again) {
  if (busy || S.hist[S.cur]?.pending) return;
  if (S.area && !painted) return toast("Paint over the area first, or choose Whole photo.");
  const m = S.area ? await maskBlob() : null, text = S.text.trim();
  submit(nextLabel(), async () => { const ids = []; for (const r of S.refs) ids.push(await upload(r)); return { prompt: text, seed: -1, ref_ids: ids.join(","), mask: m }; }, { extra: { prompt: text, refs: [...S.refs], areaBlob: m } });
}

$("#pick").onclick = () => $("#file").click(); $("#newPhoto").onclick = () => busy || $("#file").click();
$("#refFile").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const url = URL.createObjectURL(f); try { await load(url); S.refs.push({ url, blob: f }); draw(); } catch { toast("This image can't be opened."); } };
addEventListener("dragover", e => { e.preventDefault(); $$("#drop,#canvas").forEach(x => x.classList.add("over")); });
addEventListener("dragleave", () => $$(".over").forEach(x => x.classList.remove("over")));
addEventListener("drop", e => { e.preventDefault(); $$(".over").forEach(x => x.classList.remove("over")); const f = e.dataTransfer.files[0]; if (f) own(f); });
addEventListener("paste", e => { const f = [...e.clipboardData.files][0]; if (f) own(f); });
addEventListener("hashchange", route);
cards("All"); pickHero(0); route();
// nanopocket.ai: "Fix a detail" on a Face Studio, HeadSwap Pro or FaceSwap Pro result (?from=fs / hs / fsp) hands that result over as the photo
// (public/np-handoff.js); the person came to change one spot of it, so it opens in Photo > Custom.
restore().then(() => {
  const from = new URLSearchParams(location.search).get("from");
  if ((from !== "fs" && from !== "hs" && from !== "fsp") || !window.npHandoff) return;
  window.npHandoff.take("spotedit").then(d => {
    if (!d || !d.photo) return;
    if (!/^#edit-/.test(location.hash)) { history.replaceState(null, "", location.pathname + location.search + "#edit-photo/custom"); route(); }
    own(d.photo);
  });
});
}
