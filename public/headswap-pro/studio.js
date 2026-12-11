/*
 * Nano HeadSwap Pro, the studio parts shared by index.html, group.html and batch.html (layout in studio.css).
 *
 *   window.HS_STUDIO = { hideWhenShown: ["progress", "resultSection"], hideWhenFilled: "grid" }   set by each page first
 *
 * - The examples wall in #demoWall: a featured example that changes every few seconds, then every example as a card that
 *   wipes from the original to the result and marks the head that changed. Click one for the viewer.
 * - Likes: a starting count per example plus the visitor's own like, kept in this browser (localStorage); nothing is sent.
 * - The viewer: before / after with a divider, zoom with the wheel, the slider or the buttons, drag to move when zoomed.
 *   Used for examples and for the account's recent swaps.
 * - #recentRail: the account's swaps of the last 24 hours (GET /api/headswap/recent), refreshed after each new result.
 * - Zoom on the page's own result: any .compare the page draws gets the same wheel / slider / drag zoom and a zoom bar below.
 * - The examples step aside while a swap is being made or shown (the elements named in hideWhenShown are visible, or the
 *   hideWhenFilled element has children); "See examples" brings them back.
 * Every sentence is its own text node, so public/i18n/tools.js translates it.
 */
(function () {
  "use strict";
  var CFG = window.HS_STUDIO || {};
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function img(src, alt, cls) { var i = el("img", cls); i.src = src; i.alt = alt || ""; i.loading = "lazy"; i.decoding = "async"; return i; }
  var HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>';
  var ARROWS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6-6 6 6 6M15 6l6 6-6 6"/></svg>';
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- the examples (all on this site, one run each, no retouching)
  var P = "/headswap-pro/pro2/", C = "/headswap-pro/compare/", N = "/headswap-pro/demos/";
  function D(id, title, cat, likes, after, before, head, w, h, cx, cy, sz, note) {
    return { id: id, title: title, cat: cat, likes: likes, after: after, before: before, head: head, w: w, h: h, cx: cx, cy: cy, sz: sz, note: note };
  }
  function more(d, extra) { for (var k in extra) d[k] = extra[k]; return d; }
  var DEMOS = [
    D("astro", "Inside a space helmet", "Cinematic", 2140, N + "astro_v2.webp", N + "astro_in.webp", N + "astro_ref.webp", 1600, 900, 49, 40, 13,
      "A face behind a curved visor, in the suit\u2019s own light. A front-facing reference becomes a three-quarter profile inside the helmet."),
    // Group: pick one person, the rest of the photo stays as shot. keep = the faces left alone [x %, y %, size % of width].
    more(D("grp1", "Swap one person, keep everyone else", "Group", 2318, C + "grp1_pro.webp", C + "grp1_body.webp", C + "grp_face.webp", 1600, 1068, 49, 32, 9,
      "Five friends in one photo. You choose who changes: only the man in the middle gets a new head, and the other four faces stay pixel for pixel the original."), {
      tag: "Only this person changes",
      keep: [[11.8, 32.3, 8], [35.3, 31.4, 8], [66.4, 38.9, 8], [82, 35.1, 8]],
      points: ["Choose exactly who changes in a group photo.", "Everyone else stays pixel for pixel the original.", "Up to 6 people, each with their own new head."],
      cta: { href: "/headswap-pro/group.html", page: "group.html", text: "Try Group mode" }
    }),
    D("dunk", "Mid-air dunk", "Action", 1876, N + "dunk_v2.webp", N + "dunk_in.webp", N + "dunk_ref.webp", 1596, 1600, 55, 27, 6,
      "A small, fast-moving head far from the camera, under arena light. The new head follows the angle of the jump."),
    D("cream", "Beauty ad shot", "Ads", 1652, N + "cream_v2.webp", N + "cream_in.webp", N + "cream_ref.webp", 1058, 1600, 42, 32, 44,
      "A product shot with hands at the face: the jar and fingers stay in front, and the skin matches the bright studio light."),
    D("hood", "New look, same pose", "Portraits", 1503, N + "hood_v2.webp", N + "hood_in.webp", N + "hood_ref.webp", 1058, 1600, 49, 35, 38,
      "Different hair, head shape and beard; the hoodie, light and backdrop stay exactly as shot."),
    D("likeness", "Headscarf portrait", "Portraits", 1284, P + "likeness_v2.webp", P + "likeness_in.webp", P + "likeness_ref.webp", 896, 1120, 50, 44, 40,
      "A different face and hair under the same headscarf. Her likeness comes from the new head; the scarf, light and colours stay as shot."),
    D("blend1", "One friend in a group", "Group", 962, P + "blend1_v2.webp", P + "blend1_in.webp", P + "blend1_ref.webp", 1064, 1330, 52, 28, 28,
      "Only the man on the right changes. The background behind his new head is rebuilt, so no trace of the old hair is left."),
    D("light2", "Neon light", "Lighting", 1102, P + "light2_v2.webp", P + "light2_in.webp", P + "light2_ref.webp", 1200, 1500, 31, 40, 34,
      "The new head is lit by the scene: cyan neon on one side, deep shadow on the other, from a reference shot in daylight."),
    D("angle", "Steep downward angle", "Angles", 655, P + "angle_v2.webp", P + "angle_in.webp", P + "angle_ref.webp", 1200, 1500, 52, 29, 34,
      "A front-facing reference, a head turned down and to the side: the original pose is kept."),
    D("ex2", "Mirror selfie", "Portraits", 870, C + "ex2_v2.webp", C + "ex2_body.webp", C + "ex2_face.webp", 1400, 925, 62, 38, 15,
      "A hand at the face and a mirror frame at the edge: the hand stays in front of the new face."),
    D("ex3", "Studio, camera in hand", "Portraits", 593, C + "ex3_v2.webp", C + "ex3_body.webp", C + "ex3_face.webp", 1344, 1760, 48, 34, 32,
      "Studio light and a camera in front of the face. The new head sits behind the hands and strap."),
    D("skin", "Laughing, real skin", "Skin", 488, P + "skin_v2.webp", P + "skin_in.webp", P + "skin_ref.webp", 568, 710, 49, 39, 36,
      "Skin in the photo’s own light and colour, not a pasted, smoothed face."),
    D("blend2", "Huddle from below", "Group", 417, P + "blend2_v2.webp", P + "blend2_in.webp", P + "blend2_ref.webp", 552, 690, 46, 55, 36,
      "Four heads close together, seen from below; one new head, the others untouched."),
  ];
  var CATS = ["All"];
  DEMOS.forEach(function (d) { if (CATS.indexOf(d.cat) < 0) CATS.push(d.cat); });

  // ---------------------------------------------------------------- likes, this browser only
  var LIKE_KEY = "np_hs_likes";
  var liked = {};
  try { liked = JSON.parse(localStorage.getItem(LIKE_KEY) || "{}") || {}; } catch (e) {}
  var likeButtons = {};
  function likeCount(d) { return d.likes + (liked[d.id] ? 1 : 0); }
  function likeButton(d) {
    var b = el("button", "st-like");
    b.type = "button";
    b.setAttribute("aria-label", "Like");
    function paint() {
      b.classList.toggle("on", !!liked[d.id]);
      b.setAttribute("aria-pressed", liked[d.id] ? "true" : "false");
      b.innerHTML = HEART;
      b.querySelector("path").setAttribute("fill", liked[d.id] ? "currentColor" : "none");
      b.appendChild(document.createTextNode(likeCount(d).toLocaleString("en-US")));
    }
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      liked[d.id] = !liked[d.id];
      try { localStorage.setItem(LIKE_KEY, JSON.stringify(liked)); } catch (err) {}
      (likeButtons[d.id] || []).forEach(function (f) { f(); });
    });
    (likeButtons[d.id] = likeButtons[d.id] || []).push(paint);
    paint();
    return b;
  }

  // ---------------------------------------------------------------- a picture that wipes from before to after, with the head marked
  function ring(d, withTag) {
    var r = el("div", "st-ring");
    r.style.left = d.cx + "%"; r.style.top = d.cy + "%"; r.style.width = d.sz + "%";
    r.appendChild(el("div", "sp")); r.appendChild(el("div", "pg"));
    if (withTag) {
      var t = el("span", d.keep ? "st-tag up" : "st-tag");   // with neighbours marked below, the tag goes above the head
      if (!d.keep) t.style[d.cx < 55 ? "left" : "right"] = "70%";
      t.appendChild(img(d.head, ""));
      t.appendChild(document.createTextNode(d.tag || "New head"));
      r.appendChild(t);
    }
    return r;
  }
  // the changed head's ring, plus a green mark on every face that was left alone
  function marks(d, withTag) {
    var out = [ring(d, withTag)];
    (d.keep || []).forEach(function (k) {
      var m = el("div", "st-ring st-keep");
      m.style.left = k[0] + "%"; m.style.top = k[1] + "%"; m.style.width = k[2] + "%";
      m.appendChild(el("div", "ok"));
      if (withTag) m.appendChild(el("span", "st-ktag", "Unchanged"));
      out.push(m);
    });
    return out;
  }
  function card(d, i) {
    var c = el("article", "st-card");
    var pic = el("button", "st-pic");
    pic.type = "button";
    pic.setAttribute("aria-label", d.title);
    pic.appendChild(img(d.after, d.title));
    var b = img(d.before, "", "st-b"), line = el("div", "st-line");
    var o = el("span", "st-badge o", "Original"), n = el("span", "st-badge n", "Pro 2.0");
    var delay = "-" + ((i * 1.7) % 7).toFixed(1) + "s";
    [b, line].concat(marks(d, !d.keep), [o, n]).forEach(function (x) { x.style.animationDelay = delay; pic.appendChild(x); });
    pic.appendChild(el("span", "st-badge cat", d.cat));
    pic.addEventListener("click", function () { openViewer(exampleView(d)); });
    c.appendChild(pic);
    var foot = el("div", "st-card-foot");
    foot.appendChild(el("span", null, d.title));
    foot.appendChild(likeButton(d));
    c.appendChild(foot);
    return c;
  }

  // ---------------------------------------------------------------- the wall
  var wall = $("demoWall");
  var featTimer = null, featIndex = 0, featTick = 0, featPaused = false;
  function buildWall() {
    if (!wall) return;
    wall.innerHTML = "";
    var head = el("div", "st-head");
    var hl = el("div");
    hl.appendChild(el("h2", null, "See what Pro 2.0 does"));
    hl.appendChild(el("p", null, "Real results, one run each, no retouching. Click any picture to compare and zoom."));
    head.appendChild(hl);
    wall.appendChild(head);

    // featured
    var feat = el("section", "st-feat");
    var box = el("div", "st-feat-box");
    var info = el("div", "st-feat-info");
    feat.appendChild(box); feat.appendChild(info);
    feat.addEventListener("mouseenter", function () { featPaused = true; feat.classList.add("paused"); });
    feat.addEventListener("mouseleave", function () { featPaused = false; feat.classList.remove("paused"); });
    wall.appendChild(feat);
    var featured = DEMOS.slice(0, 5);
    function showFeat(k) {
      featIndex = k; featTick++;
      var d = featured[k];
      feat.classList.remove("st-f0", "st-f1");
      void feat.offsetWidth;
      feat.classList.add("st-f" + (featTick % 2));
      box.innerHTML = "";
      var bw = box.clientWidth || Math.min(440, window.innerWidth - 40), bh = box.clientHeight || (window.innerWidth < 860 ? 300 : 380), s = Math.min(bw / d.w, bh / d.h);
      var stage = el("button", "st-feat-stage");
      stage.type = "button";
      stage.setAttribute("aria-label", d.title);
      stage.style.width = Math.round(d.w * s) + "px"; stage.style.height = Math.round(d.h * s) + "px";
      stage.appendChild(img(d.after, d.title));
      stage.appendChild(img(d.before, "", "st-b"));
      stage.appendChild(el("div", "st-line"));
      marks(d, true).forEach(function (m) { stage.appendChild(m); });
      stage.addEventListener("click", function () { openViewer(exampleView(d)); });
      box.appendChild(stage);
      info.innerHTML = "";
      var k1 = el("span", "st-kicker"); k1.appendChild(el("i")); k1.appendChild(document.createTextNode("Featured")); info.appendChild(k1);
      info.appendChild(el("h3", null, d.title));
      info.appendChild(el("p", null, d.note));
      if (d.points) {
        var ul = el("ul", "st-points");
        d.points.forEach(function (t) { ul.appendChild(el("li", null, t)); });
        info.appendChild(ul);
      }
      if (d.cta) { var go = el("a", "st-cta", d.cta.text); go.href = d.cta.href; info.appendChild(go); }
      var prog = el("div", "st-prog"); prog.appendChild(el("i")); info.appendChild(prog);
      var dots = el("div", "st-dots");
      featured.forEach(function (x, j) {
        var b = el("button", j === k ? "on" : ""); b.type = "button"; b.setAttribute("aria-label", x.title);
        b.addEventListener("click", function () { showFeat(j); restartTimer(); });
        dots.appendChild(b);
      });
      info.appendChild(dots);
    }
    function restartTimer() {
      clearInterval(featTimer);
      if (reduced) return;
      featTimer = setInterval(function () { if (!featPaused && !document.hidden && !viewerOpen) showFeat((featIndex + 1) % featured.length); }, 5200);
    }
    showFeat(0); restartTimer();

    // filters and cards
    var chips = el("div", "st-chips"), grid = el("div", "st-wall");
    function fill(cat) {
      grid.innerHTML = "";
      DEMOS.filter(function (d) { return cat === "All" || d.cat === cat; }).forEach(function (d, i) { grid.appendChild(card(d, i)); });
      chips.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.cat === cat); });
    }
    CATS.forEach(function (c) {
      var b = el("button", null, c); b.type = "button"; b.dataset.cat = c;
      b.addEventListener("click", function () { fill(c); });
      chips.appendChild(b);
    });
    wall.appendChild(chips); wall.appendChild(grid);
    fill("All");
  }

  // ---------------------------------------------------------------- zoom: wheel at the cursor, slider, buttons, drag to move
  function zoomable(box, images, bar, knobSel) {
    var z = 1, ox = 50, oy = 50, pan = null;
    function apply() {
      images().forEach(function (im) { im.style.transform = z > 1 ? "scale(" + z + ")" : ""; im.style.transformOrigin = ox + "% " + oy + "%"; });
      if (bar) { bar.range.value = Math.round(z * 100); bar.pct.textContent = Math.round(z * 100) + "%"; }
      box.style.cursor = z > 1 ? "grab" : "";
    }
    function at(e) { var r = box.getBoundingClientRect(); return [100 * (e.clientX - r.left) / r.width, 100 * (e.clientY - r.top) / r.height]; }
    function set(nz, p) { if (p) { ox = Math.max(0, Math.min(100, p[0])); oy = Math.max(0, Math.min(100, p[1])); } z = Math.max(1, Math.min(5, nz)); if (z === 1) { ox = 50; oy = 50; } apply(); }
    box.addEventListener("wheel", function (e) {
      if (z === 1 && e.deltaY > 0) return;           // not zoomed in: scrolling down still scrolls the page
      e.preventDefault();
      set(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), z === 1 || e.deltaY < 0 ? at(e) : null);
    }, { passive: false });
    box.addEventListener("pointerdown", function (e) {
      if (z <= 1 || (knobSel && e.target.closest(knobSel))) return;
      e.stopImmediatePropagation();                  // zoomed in: a drag moves the picture, the divider stays (its knob still moves it)
      pan = { x: e.clientX, y: e.clientY, ox: ox, oy: oy };
      box.setPointerCapture(e.pointerId);
    }, true);
    box.addEventListener("pointermove", function (e) {
      if (!pan) return;
      e.stopImmediatePropagation();
      var r = box.getBoundingClientRect(), k = z - 1;
      ox = Math.max(0, Math.min(100, pan.ox - (100 * (e.clientX - pan.x) / r.width) / k));
      oy = Math.max(0, Math.min(100, pan.oy - (100 * (e.clientY - pan.y) / r.height) / k));
      apply();
    }, true);
    box.addEventListener("pointerup", function () { pan = null; }, true);
    if (bar) {
      bar.range.addEventListener("input", function () { set(bar.range.value / 100); });
      bar.minus.addEventListener("click", function () { set(z / 1.25); });
      bar.plus.addEventListener("click", function () { set(z * 1.25); });
      bar.fit.addEventListener("click", function () { set(1); });
    }
    apply();
    return { reset: function () { set(1); } };
  }
  function zoomBar() {
    var w = el("div", "st-zoom");
    var minus = el("button", null, "−"); minus.type = "button"; minus.setAttribute("aria-label", "Zoom out");
    var range = el("input"); range.type = "range"; range.min = 100; range.max = 500; range.value = 100; range.setAttribute("aria-label", "Zoom");
    var plus = el("button", null, "+"); plus.type = "button"; plus.setAttribute("aria-label", "Zoom in");
    var pct = el("span", "pct", "100%");
    var fit = el("button", "fit", "Fit"); fit.type = "button";
    [minus, range, plus, pct, fit].forEach(function (x) { w.appendChild(x); });
    w.appendChild(el("span", null, "Scroll or use the slider to zoom; drag to move around."));
    return { node: w, minus: minus, range: range, plus: plus, pct: pct, fit: fit };
  }

  // The page's own result: when it draws a .compare, add zoom and the bar below its stage. A new picture starts at fit.
  function watchCompare() {
    function hook(cmp) {
      if (cmp.dataset.stZoom) return;
      cmp.dataset.stZoom = "1";
      var bar = zoomBar();
      var stage = cmp.parentNode;
      stage.parentNode.insertBefore(bar.node, stage.nextSibling);
      var zm = zoomable(cmp, function () { return [cmp.querySelector(".after"), cmp.querySelector(".before img")].filter(Boolean); }, bar, ".knob");
      var after = cmp.querySelector(".after");
      if (after) after.addEventListener("load", zm.reset);
    }
    document.querySelectorAll(".compare").forEach(hook);
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        r.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.classList.contains("compare")) hook(n);
          else n.querySelectorAll && n.querySelectorAll(".compare").forEach(hook);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------- the viewer
  var viewerOpen = false;
  function exampleView(d) {
    return { title: d.title, kicker: d.cat, note: d.note, head: d.head, headNote: "New head used for this result. Drag the divider to compare.",
      before: d.before, takes: [{ img: d.after }], badge: "Pro 2.0", demo: d };
  }
  function openViewer(v) {
    viewerOpen = true;
    var modal = el("div", "st-modal");
    var dlg = el("div", "st-dialog");
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-modal", "true");
    dlg.setAttribute("aria-label", v.title);
    var viewer = el("div", "st-viewer"), view = el("div", "st-view");
    var after = img(v.takes[0].img, "After"), before = v.before ? img(v.before, "Before", "st-vb") : null;
    view.appendChild(after);
    var line = null, knob = null;
    if (before) {
      view.appendChild(before);
      line = el("div", "st-line"); view.appendChild(line);
      knob = el("div", "knob"); knob.innerHTML = ARROWS; knob.tabIndex = 0;
      knob.setAttribute("role", "slider"); knob.setAttribute("aria-label", "Compare original and result");
      view.appendChild(knob);
      view.appendChild(el("span", "st-badge o", "Original"));
    }
    view.appendChild(el("span", "st-badge n", v.badge || "Result"));
    viewer.appendChild(view);
    var bar = zoomBar();
    viewer.appendChild(bar.node);
    dlg.appendChild(viewer);
    var zm = zoomable(view, function () { return before ? [after, before] : [after]; }, bar, ".knob");
    if (before) {
      var setSplit = function (p) {
        p = Math.max(0, Math.min(100, p));
        before.style.clipPath = "inset(0 " + (100 - p) + "% 0 0)";
        line.style.left = p + "%"; knob.style.left = p + "%"; knob.setAttribute("aria-valuenow", Math.round(p));
        view._p = p;
      };
      var dragging = false;
      view.addEventListener("pointerdown", function (e) {
        dragging = true; view.setPointerCapture(e.pointerId);
        var r = view.getBoundingClientRect(); setSplit(100 * (e.clientX - r.left) / r.width);
      });
      view.addEventListener("pointermove", function (e) { if (!dragging) return; var r = view.getBoundingClientRect(); setSplit(100 * (e.clientX - r.left) / r.width); });
      view.addEventListener("pointerup", function () { dragging = false; });
      knob.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { setSplit(view._p - 5); e.preventDefault(); }
        if (e.key === "ArrowRight") { setSplit(view._p + 5); e.preventDefault(); }
      });
      setSplit(50);
    }

    var side = el("div", "st-side");
    var x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close");
    side.appendChild(x);
    if (v.kicker) side.appendChild(el("span", "st-kicker", v.kicker));
    side.appendChild(el("h3", null, v.title));
    if (v.head) {
      var who = el("div", "who"); who.appendChild(img(v.head, "The new head")); who.appendChild(el("span", null, v.headNote)); side.appendChild(who);
    }
    if (v.note) side.appendChild(el("p", null, v.note));
    var dl = null;
    if (v.takes.length > 1 || v.takes[0].download) {
      var takes = el("div", "st-takes");
      v.takes.forEach(function (t, i) {
        if (v.takes.length < 2) return;
        var b = el("button", i === 0 ? "on" : ""); b.type = "button"; b.setAttribute("aria-label", "Take " + (i + 1));
        b.appendChild(img(t.img, ""));
        b.addEventListener("click", function () {
          after.src = t.img; zm.reset();
          takes.querySelectorAll("button").forEach(function (q, j) { q.classList.toggle("on", j === i); });
          if (dl && t.download) dl.href = t.download;
        });
        takes.appendChild(b);
      });
      if (takes.childNodes.length) side.appendChild(takes);
    }
    var acts = el("div", "acts");
    if (v.takes[0].download) {
      dl = el("a", "st-btn", "Download"); dl.href = v.takes[0].download; dl.setAttribute("download", "");
      acts.appendChild(dl);
    }
    if (v.demo) {
      var tryIt = el("button", "st-btn", "Try it with my photo"); tryIt.type = "button";
      tryIt.addEventListener("click", function () {
        var cta = v.demo.cta;
        if (cta && location.pathname.slice(-cta.page.length) !== cta.page) { location.href = cta.href; return; }
        close();
        var target = document.querySelector(".studio-left");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      acts.appendChild(tryIt);
      acts.appendChild(likeButton(v.demo));
    }
    if (v.note2) side.appendChild(el("p", null, v.note2));
    side.appendChild(acts);
    dlg.appendChild(side);
    modal.appendChild(dlg);
    document.body.appendChild(modal);
    var last = document.activeElement;
    x.focus();
    function close() {
      viewerOpen = false;
      modal.remove();
      document.removeEventListener("keydown", onKey);
      if (v.demo) (likeButtons[v.demo.id] || []).splice(-1, 1);
      if (last && last.focus) last.focus();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    x.addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", onKey);
  }

  // ---------------------------------------------------------------- the examples step aside while a swap is made or shown
  function watchCentre() {
    if (!wall) return;
    var ids = CFG.hideWhenShown || [];
    var filled = CFG.hideWhenFilled ? $(CFG.hideWhenFilled) : null;
    var again = el("button", "st-again st-hidden", "See examples");
    again.type = "button";
    wall.parentNode.insertBefore(again, wall);
    var forced = false;
    again.addEventListener("click", function () { forced = !forced; update(); if (forced) wall.scrollIntoView({ behavior: "smooth" }); });
    function busy() {
      return ids.some(function (id) { var n = $(id); return n && !n.hidden; }) || !!(filled && filled.children.length);
    }
    var wasBusy = false;
    function update() {
      var b = busy();
      if (b && !wasBusy) forced = false;
      wasBusy = b;
      wall.classList.toggle("st-hidden", b && !forced);
      again.classList.toggle("st-hidden", !b);
      again.textContent = forced ? "Hide examples" : "See examples";
    }
    var mo = new MutationObserver(update);
    ids.forEach(function (id) { var n = $(id); if (n) mo.observe(n, { attributes: true, attributeFilter: ["hidden"] }); });
    if (filled) mo.observe(filled, { childList: true });
    update();
  }

  // ---------------------------------------------------------------- recent swaps (the last 24 hours)
  var rail = $("recentRail");
  var seen = null;
  function ago(iso) {
    var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 90) return "Just now";
    if (s < 3600) return Math.round(s / 60) + " min ago";
    return Math.round(s / 3600) + " h ago";
  }
  function recentLabel(r) {
    var n = r.variations || (r.result ? r.result.images.length : 1);
    return (r.people > 1 ? "Group" : "One person") + " · " + n + (n === 1 ? " take" : " takes");
  }
  function loadRecent() {
    if (!rail) return;
    fetch("/api/headswap/recent", { credentials: "same-origin", cache: "no-store" })
      .then(function (r) { return r.status === 401 ? { signedOut: true } : r.ok ? r.json() : { swaps: [], failed: true }; })
      .then(function (j) { drawRecent(j); })
      .catch(function () { drawRecent({ swaps: [], failed: true }); });
  }
  function drawRecent(j) {
    rail.innerHTML = "";
    var head = el("div", "st-rec-head");
    head.appendChild(el("span", null, "Recent"));
    var my = el("a", null, "My images"); my.href = "/my-images"; my.target = "_blank"; my.rel = "noopener";
    head.appendChild(my);
    rail.appendChild(head);
    var list = el("div", "st-rec");
    rail.appendChild(list);
    if (j.signedOut) { rail.appendChild(el("p", "st-rec-note", "Sign in to see the swaps you make here.")); return; }
    var swaps = j.swaps || [];
    if (j.failed) rail.appendChild(el("p", "st-rec-note", "Could not load your recent swaps. They are also under My images."));
    else if (!swaps.length) rail.appendChild(el("p", "st-rec-note", "Your swaps will appear here."));
    var fresh = seen === null ? {} : null;
    swaps.forEach(function (r) {
      var images = r.result && r.result.images ? r.result.images : [];
      var it;
      if (r.status === "open") {
        it = el("a", "st-rec-item"); it.href = r.link;
      } else if (images.length) {
        it = el("button", "st-rec-item"); it.type = "button";
        it.addEventListener("click", function () {
          openViewer({ title: recentLabel(r), kicker: ago(r.created_at), before: r.result.before, badge: "Result",
            takes: images.map(function (m) { return { img: m.preview, download: m.download }; }),
            note: "Shown here for 24 hours after it was made. Download the ones you want to keep." });
        });
      } else {
        it = el("div", "st-rec-item");
      }
      if (seen && !seen[r.job]) it.classList.add("new");
      if (fresh) fresh[r.job] = 1;
      if (images.length) it.appendChild(img(images[0].preview, "", "th"));
      else it.appendChild(el("span", "th"));
      var tx = el("span", "tx");
      tx.appendChild(el("b", null, recentLabel(r)));
      tx.appendChild(el("span", null, r.status === "open" ? "Being made" : r.status === "captured" ? ago(r.created_at) : "Did not work · not charged"));
      it.appendChild(tx);
      list.appendChild(it);
    });
    if (seen === null) seen = fresh;
    else swaps.forEach(function (r) { seen[r.job] = 1; });
    rail.appendChild(el("p", "st-rec-note", "Results are shown here for 24 hours. Download the ones you want to keep."));
  }
  function watchResults() {
    var ids = (CFG.hideWhenShown || []).slice(1);
    var t = null;
    var later = function () { clearTimeout(t); t = setTimeout(loadRecent, 2500); };
    var mo = new MutationObserver(function () { if (ids.some(function (id) { var n = $(id); return n && !n.hidden; })) later(); });
    ids.forEach(function (id) { var n = $(id); if (n) mo.observe(n, { attributes: true, attributeFilter: ["hidden"], childList: true, subtree: true }); });
    var filled = CFG.hideWhenFilled ? $(CFG.hideWhenFilled) : null;
    if (filled) new MutationObserver(later).observe(filled, { subtree: true, attributes: true, childList: true });
    window.addEventListener("focus", loadRecent);
  }

  function start() {
    buildWall();
    watchCentre();
    watchCompare();
    loadRecent();
    watchResults();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
