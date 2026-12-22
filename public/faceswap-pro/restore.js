/* Result viewer with "Refine face edges". Each brush stroke mixes a part of the original photo into the result, strongest in the middle and fading out from there; more strokes mix in more. All in the page, no request.
   FSResult(box, {orig, result, w, h, faces:[[cx,cy,w,h in %], ...], edit, onEdit, mark}) -> {save(): Promise<Blob|null>}   `edit` is an object kept by the caller, so pen work survives switching pictures.
   `mark` = the original to blend in, from a link the page may read the pixels of (for a free account the one with the watermark, so brushing never takes it off); `px` = the result, the same way. */
(function () {
  "use strict";
  var STEPS = 20, THIN = 35, SOFT = 30;                         // brush width runs from 3% to 60% of the face; THIN is where the slider starts; SOFT = % of the original one stroke mixes in
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function btn(c, x) { var b = el("button", c, x); b.type = "button"; return b; }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.crossOrigin = "anonymous"; i.onload = function () { ok(i); }; i.onerror = function () { no(new Error("picture")); }; i.src = src; }); }

  // the part of the photo that the model changed, in photo pixels: the pen only has something to do there
  function changed(a, b, w, h, f) {
    var s = Math.min(1, 1024 / Math.max(w, h)), W = Math.max(1, Math.round(w * s)), H = Math.max(1, Math.round(h * s));
    function px(i) { var c = el("canvas"); c.width = W; c.height = H; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; }
    var p = px(a), q = px(b), x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (var y = 0, k = 0; y < H; y++) for (var x = 0; x < W; x++, k += 4) if (Math.abs(p[k] - q[k]) > 5 || Math.abs(p[k + 1] - q[k + 1]) > 5 || Math.abs(p[k + 2] - q[k + 2]) > 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = (f[0] - f[2]) / 100 * W; x1 = (f[0] + f[2]) / 100 * W; y0 = (f[1] - f[3]) / 100 * H; y1 = (f[1] + f[3]) / 100 * H; }
    var m = 12; x0 = Math.max(0, Math.floor((x0 - m) / s)); y0 = Math.max(0, Math.floor((y0 - m) / s)); x1 = Math.min(w, Math.ceil((x1 + m) / s)); y1 = Math.min(h, Math.ceil((y1 + m) / s));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  // one brush movement. cov = how much this stroke covers (its strongest point counts, so going back and forth in one stroke stays even),
  // base = the mix left by earlier strokes, alpha = both together: this stroke takes its share of what is still the model's picture
  function segment(E, a, b, r, pow, clip) {
    var D = E.data, x0 = Math.max(clip[0], Math.floor(Math.min(a[0], b[0]) - r)), x1 = Math.min(clip[2], Math.ceil(Math.max(a[0], b[0]) + r) + 1), y0 = Math.max(clip[1], Math.floor(Math.min(a[1], b[1]) - r)), y1 = Math.min(clip[3], Math.ceil(Math.max(a[1], b[1]) + r) + 1);
    if (x0 >= x1 || y0 >= y1) return null;
    var d = D.data, C = E.cov, B = E.base, W = D.width, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, r2 = r * r, s = pow / 100 / 255;
    L = L || 1; var ax = a[0] - .5, ay = a[1] - .5, ux = dx / L, i2 = 1 / r2;
    for (var y = y0; y < y1; y++) {
      var qy = y - ay, tx = (x0 - ax) * ux + qy * dy / L;
      for (var x = x0, k = y * W + x0; x < x1; x++, k++, tx += ux) {
        var t = tx < 0 ? 0 : tx > 1 ? 1 : tx, px = x - ax - t * dx, py = qy - t * dy, q = 1 - (px * px + py * py) * i2; if (q <= 0) continue;
        q = (255 * q * q + .5) | 0;                               // a bell: no flat middle, no visible rim
        if (q > C[k]) { C[k] = q; d[k * 4 + 3] = (B[k] + (255 - B[k]) * s * q + .5) | 0; }
      }
    }
    return [x0, y0, x1, y1];
  }
  // the stroke is finished: its mix becomes the base for the next one
  function settle(E, b) { var d = E.data.data, W = E.data.width; for (var y = b[1]; y < b[3]; y++) for (var k = y * W + b[0], e = y * W + b[2]; k < e; k++) if (E.cov[k]) { E.base[k] = d[k * 4 + 3]; E.cov[k] = 0; } }
  function cut(a, b) { var c = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; return c[0] < c[2] && c[1] < c[3] ? c : null; }

  window.FSResult = function (box, o) {
    var E = o.edit, F = o.faces, at = 0, mode = "compare", V = { k: 1, x: 50, y: 50 }, near = false, ready = null, live = null, queue = [], frame = 0, cur = null;
    E.ops = E.ops || []; if (E.size == null) { E.size = THIN; E.pow = SOFT; }
    var MAX = 10, touch = matchMedia("(pointer: coarse)").matches;

    box.innerHTML = ""; var bar = el("div", "rs-bar"), left = el("div", "rs-left"), right = el("div", "rs-right"), seg = el("div", "rs-mode"), bC = btn("on", "Compare"), bP = btn("", "Refine face edges"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "View"); seg.appendChild(bC); seg.appendChild(bP); left.appendChild(seg);
    var zr = el("div", "rs-zoomrow"), bZ = btn("rs-zoom", ""), zb = el("div", "rs-steps"), bM = btn("", "−"), zt = el("span", null, "100%"), bI = btn("", "+"); bM.setAttribute("aria-label", "Zoom out"); bI.setAttribute("aria-label", "Zoom in"); zr.appendChild(bZ); [bM, zt, bI].forEach(function (n) { zb.appendChild(n); }); zr.appendChild(zb); right.appendChild(zr); bar.appendChild(left); bar.appendChild(right); box.appendChild(bar);

    var c = el("div", "cmp rs"); c.style.aspectRatio = o.w + "/" + o.h; c.style.width = "min(100%, calc(70vh * " + (o.w / o.h).toFixed(4) + "))";
    function layer(cls, src, alt) { var l = el("div", cls), z = el("div", "z"), i = el("img"); i.src = src; i.alt = alt; i.draggable = false; z.appendChild(i); l.appendChild(z); c.appendChild(l); return z; }
    var zR = layer("u", o.result, "Result"), zO = layer("o", o.orig, "Original"); if (E.canvas) zR.appendChild(E.canvas);
    var ln = el("div", "ln"), tl = el("em", "l", "Original"), tr = el("em", "r", "New face"), rg = el("input"); [ln, tl, tr].forEach(function (n) { c.appendChild(n); });
    rg.type = "range"; rg.min = 0; rg.max = 100; rg.value = 50; rg.setAttribute("aria-label", "Compare original and result"); rg.addEventListener("input", function () { c.style.setProperty("--p", rg.value + "%"); }); c.appendChild(rg);
    var pad = el("div", "rs-pad"), ring = el("div", "rs-ring"); ring.hidden = true; c.appendChild(pad); c.appendChild(ring); box.appendChild(c);

    var tools = el("div", "rs-tools"), acts = el("div", "rs-acts"), hint = el("p", "rs-hint");
    function slider(name, cls, lo, hi, step, v, tail) { var l = el("label", "rs-size " + cls), n = el("input"); n.type = "range"; n.min = lo; n.max = hi; n.step = step; n.value = v; l.appendChild(el("span", null, name)); l.appendChild(n); l.appendChild(tail); tools.appendChild(l); return n; }
    var hold = el("span", "rs-dot"), dot = el("i"), pct = el("span", "rs-pct"); hold.appendChild(dot); var size = slider("Brush", "", 0, 100, 1, E.size, hold), pow = slider("Strength", "", 10, 100, 5, E.pow, pct);
    var bU = btn("ghost", "Undo"), bX = btn("ghost", "Clear all"); acts.appendChild(bU); acts.appendChild(bX); left.appendChild(tools); right.appendChild(acts); box.appendChild(hint);

    function radius() { return Math.max(1.5, .03 * Math.pow(STEPS, E.size / 100) * F[at][2] / 100 * o.w / 2); }        // in photo pixels
    function strokes() { var i = E.ops.length; while (i && E.ops[i - 1] !== "clear") i--; return E.ops.slice(i); }
    function edited() { return strokes().length > 0; }
    function paint() {
      var pen = mode === "pen"; bC.classList.toggle("on", !pen); bP.classList.toggle("on", pen); bC.setAttribute("aria-pressed", !pen); bP.setAttribute("aria-pressed", pen);
      [ln, tl, tr, rg, zO.parentNode].forEach(function (n) { n.hidden = pen; }); tools.hidden = acts.hidden = !pen; pad.classList.toggle("pen", pen); if (!pen) ring.hidden = true;
      bU.disabled = !E.ops.length; bX.disabled = !edited(); view(); if (o.onEdit) o.onEdit(edited());
    }
    // V = zoom and the point of the photo (in %) that sits in the middle
    function view(still) {
      V.k = Math.max(1, Math.min(MAX, V.k)); var m = 50 / V.k; V.x = Math.max(m, Math.min(100 - m, V.x)); V.y = Math.max(m, Math.min(100 - m, V.y)); c.classList.toggle("still", !!still);
      zR.style.transform = zO.style.transform = "translate(" + (50 - V.x * V.k) + "%," + (50 - V.y * V.k) + "%) scale(" + V.k + ")";
      zt.textContent = Math.round(V.k * 100) + "%"; bM.disabled = V.k <= 1; bI.disabled = V.k >= MAX; var next = near === false ? 0 : near + 1; bZ.textContent = next < F.length ? "Zoom to " + (F.length > 1 ? "person " + (o.names ? o.names[next] : next + 1) : "face") : "Whole photo"; bZ.dataset.next = next < F.length ? next : ""; sizes();
      var pen = mode === "pen"; pad.classList.toggle("near", V.k > 1);
      hint.textContent = (pen ? "Brush along an edge that looks wrong. Each stroke blends in a little of the original photo. Go over it again for more. " : "") + (touch ? "Pinch to zoom, two fingers to move." : V.k > 1 ? (pen ? "Scroll to move, or hold Space and drag." : "Drag the picture or scroll to move. Drag the line to compare.") : pen ? "" : "Drag the line to compare. Use + to look closer.");
    }
    function face(i) { var f = F[i]; at = i; near = i; V = { k: Math.max(1, Math.min(8, 100 / (f[2] * 1.5), 100 / (f[3] * 1.5))), x: f[0], y: f[1] }; }
    function whole() { near = false; V = { k: 1, x: 50, y: 50 }; }
    function zoom(times, px, py, still) {                       // px, py = the spot on screen (0..1) that should stay where it is
      var k0 = V.k, k = Math.max(1, Math.min(MAX, k0 * times)); if (px == null) px = py = .5; V.x += (px - .5) * 100 * (1 / k0 - 1 / k); V.y += (py - .5) * 100 * (1 / k0 - 1 / k); V.k = k; near = k > 1 ? near : false; view(still);
    }
    function sizes() { var k = c.clientWidth / o.w * V.k, d = Math.max(4, 2 * radius() * k); ring.style.width = ring.style.height = d + "px"; var s = Math.min(34, d); dot.style.width = dot.style.height = s + "px"; pct.textContent = E.pow + "%"; dot.style.opacity = .25 + E.pow / 134; size.setAttribute("aria-valuetext", E.size < 34 ? "thin" : E.size < 67 ? "medium" : "thick"); }

    function prepare() {
      if (E.data) return Promise.resolve(); if (ready) return ready;
      return ready = Promise.all([load(o.mark || o.orig), load(o.px || o.result)]).then(function (p) {
        o.w = p[1].naturalWidth; o.h = p[1].naturalHeight; var qx = p[0].naturalWidth / o.w, qy = p[0].naturalHeight / o.h, R = changed(p[0], p[1], o.w, o.h, F[0]), k = el("canvas"); k.width = R.w; k.height = R.h; var x = k.getContext("2d"); x.drawImage(p[0], R.x * qx, R.y * qy, R.w * qx, R.h * qy, 0, 0, R.w, R.h); var D = x.getImageData(0, 0, R.w, R.h);
        for (var i = 3, d = D.data; i < d.length; i += 4) d[i] = 0; x.clearRect(0, 0, R.w, R.h);
        k.style.cssText = "left:" + R.x / o.w * 100 + "%;top:" + R.y / o.h * 100 + "%;width:" + R.w / o.w * 100 + "%;height:" + R.h / o.h * 100 + "%"; E.R = R; E.data = D; E.cov = new Uint8Array(R.w * R.h); E.base = new Uint8Array(R.w * R.h); E.canvas = k; E.ctx = x; zR.appendChild(k);
      }).catch(function () { ready = null; throw new Error("picture"); });
    }
    function put(b) { if (b) E.ctx.putImageData(E.data, 0, 0, b[0], b[1], b[2] - b[0], b[3] - b[1]); }
    function join(a, b) { return !a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }
    function run(s, i, clip) { return segment(E, s.p[Math.max(0, i - 1)], s.p[i], s.r, s.s, clip); }
    var all = function () { return [0, 0, E.R.w, E.R.h]; };
    function rebuild(b) {                                       // empty this area and draw what is left of the pen work again
      if (!b) return; var d = E.data.data, W = E.R.w; for (var y = b[1]; y < b[3]; y++) for (var k = y * W + b[0], e = y * W + b[2]; k < e; k++) d[k * 4 + 3] = E.cov[k] = E.base[k] = 0;
      strokes().forEach(function (s) { var a = cut(s.b, b); if (!a) return; for (var i = 0; i < s.p.length; i++) run(s, i, a); settle(E, a); }); put(b);
    }
    function undo() { if (live || !E.ops.length) return; var s = E.ops.pop(); rebuild(s === "clear" ? all() : s.b); paint(); }
    function clear() { if (live || !edited()) return; E.ops.push("clear"); rebuild(all()); paint(); }      // Undo brings it back

    function where(e) { var b = zR.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * o.w - E.R.x, (e.clientY - b.top) / b.height * o.h - E.R.y]; }
    function follow(e) { var b = c.getBoundingClientRect(); ring.style.left = e.clientX - b.left + "px"; ring.style.top = e.clientY - b.top + "px"; ring.hidden = false; }
    function flush() { frame = 0; if (!live) return; var b = null; queue.forEach(function (p) { var q = live.p[live.p.length - 1]; if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < live.r * .1) return; live.p.push(p); b = join(b, run(live, live.p.length - 1, all())); }); queue = []; live.b = join(live.b, b); put(b); }
    function spot(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }
    function split(e) { rg.value = Math.max(0, Math.min(100, spot(e)[0] * 100)); c.style.setProperty("--p", rg.value + "%"); }
    var down = {}, act = "", last = null, space = false;         // act: "" | draw | split | pan | pinch
    function begin(e) { live = { r: radius(), s: E.pow, p: [], b: null }; cur = e.pointerId; follow(e); queue.push(where(e)); flush(); }
    function finish(drop) { if (!live) return; cancelAnimationFrame(frame); flush(); var s = live; live = null; if (s.b) { settle(E, s.b); if (drop) rebuild(s.b); else E.ops.push(s); } }
    function pair() { var k = Object.keys(down), a = down[k[0]], b = down[k[1]]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; }
    pad.addEventListener("pointerdown", function (e) {
      if (e.button > 1) return; e.preventDefault(); var a = document.activeElement; if (a && a.blur) a.blur(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* a pointer that has left already */ }
      down[e.pointerId] = [e.clientX, e.clientY]; var n = Object.keys(down).length;
      if (n === 2) { finish(live && live.p.length < 12); act = "pinch"; last = pair(); ring.hidden = true; return; } if (n > 2) return;
      if (e.button === 1 || space) act = "pan";
      else if (mode === "pen") { if (!E.data) return; act = "draw"; begin(e); return; }
      else act = V.k > 1 && Math.abs(spot(e)[0] * 100 - rg.value) * c.clientWidth / 100 > 34 ? "pan" : "split";
      last = [e.clientX, e.clientY]; if (act === "split") split(e); pad.classList.toggle("drag", act === "pan");
    });
    pad.addEventListener("pointermove", function (e) {
      if (down[e.pointerId]) down[e.pointerId] = [e.clientX, e.clientY];
      if (act === "pinch") { if (Object.keys(down).length < 2) return; var p = pair(), b = c.getBoundingClientRect(); V.x -= (p.x - last.x) / b.width / V.k * 100; V.y -= (p.y - last.y) / b.height / V.k * 100; zoom(p.d / last.d, (p.x - b.left) / b.width, (p.y - b.top) / b.height, true); last = p; return; }
      if (act === "pan") { V.x -= (e.clientX - last[0]) / c.clientWidth / V.k * 100; V.y -= (e.clientY - last[1]) / c.clientHeight / V.k * 100; last = [e.clientX, e.clientY]; view(true); return; }
      if (act === "split") return split(e); if (mode !== "pen") { pad.classList.toggle("grab", V.k > 1 && Math.abs(spot(e)[0] * 100 - rg.value) * c.clientWidth / 100 > 34); return; }
      if (live && e.pointerId !== cur) return; follow(e); ring.hidden = space; if (!live) return; var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(function (q) { queue.push(where(q)); }); if (!frame) frame = requestAnimationFrame(flush);
    });
    function lift(e) { if (!down[e.pointerId]) return; delete down[e.pointerId]; if (act === "draw") { if (e.pointerId !== cur) return; finish(); } else if (act === "pinch" && Object.keys(down).length) return; act = ""; pad.classList.remove("drag"); if (e.pointerType === "touch") ring.hidden = true; paint(); }
    pad.addEventListener("pointerup", lift); pad.addEventListener("pointercancel", lift); pad.addEventListener("pointerleave", function () { if (!live) ring.hidden = true; });
    pad.addEventListener("wheel", function (e) {
      var u = e.deltaMode === 1 ? 32 : 1, p = spot(e); if (live) return e.preventDefault(); if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * u)) * .008), p[0], p[1], true); return; }
      if (V.k <= 1) return; var x = V.x, y = V.y; V.x += (e.shiftKey ? e.deltaY : e.deltaX) * u / c.clientWidth / V.k * 100; V.y += (e.shiftKey ? 0 : e.deltaY) * u / c.clientHeight / V.k * 100; view(true); if (Math.abs(V.x - x) + Math.abs(V.y - y) > .01) e.preventDefault();     // at the edge the page scrolls on
    }, { passive: false });
    size.addEventListener("input", function () { E.size = +size.value; sizes(); }); pow.addEventListener("input", function () { E.pow = +pow.value; sizes(); });

    bC.addEventListener("click", function () { mode = "compare"; paint(); });
    bP.addEventListener("click", function () { if (mode === "pen") return; bP.disabled = true; prepare().then(function () { mode = "pen"; if (V.k <= 1) face(at); }, function () { hint.textContent = "The pictures could not be loaded. Please try again."; }).then(function () { bP.disabled = false; if (mode === "pen") paint(); }); });
    bZ.addEventListener("click", function () { if (bZ.dataset.next === "") whole(); else face(+bZ.dataset.next); paint(); }); bI.addEventListener("click", function () { zoom(1.4); paint(); }); bM.addEventListener("click", function () { zoom(1 / 1.4); paint(); }); bU.addEventListener("click", undo); bX.addEventListener("click", clear);
    function keys(e) {
      if (!c.isConnected) { removeEventListener("keydown", keys); removeEventListener("keyup", keys); return; } if (!c.offsetParent) return;
      if (e.key === " " && (e.type === "keyup" || (pad.matches(":hover") && !/^(BUTTON|A|INPUT|SUMMARY)$/.test((e.target.tagName || ""))))) { if (e.type === "keydown") e.preventDefault(); space = e.type === "keydown"; pad.classList.toggle("space", space); if (space) ring.hidden = true; return; }
      if (e.type === "keydown" && mode === "pen" && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    }
    addEventListener("keydown", keys); addEventListener("keyup", keys); if (window.ResizeObserver) new ResizeObserver(sizes).observe(c);
    paint();
    return { save: function () { return FSResult.save(o); } };
  };
  // the brush work alone, for the server: how much of the original at each point, as a grey picture; null when nothing was drawn
  window.FSResult.mask = function (o) {
    var E = o.edit, n = E.ops ? E.ops.length : 0; if (!n || E.ops[n - 1] === "clear") return null; var k = el("canvas"), W = k.width = E.R.w, H = k.height = E.R.h, x = k.getContext("2d"), D = x.createImageData(W, H), d = D.data, s = E.data.data;
    for (var i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = s[i + 3]; d[i + 3] = 255; } x.putImageData(D, 0, 0); return { x: E.R.x, y: E.R.y, png: k.toDataURL("image/png") };
  };
  // the picture with the pen work in it, full size, as PNG; null when nothing was drawn
  window.FSResult.save = function (o) {
    var E = o.edit, n = E.ops ? E.ops.length : 0; if (!n || E.ops[n - 1] === "clear") return Promise.resolve(null);
    return load(o.px || o.result).then(function (i) { var k = el("canvas"); k.width = i.naturalWidth; k.height = i.naturalHeight; var x = k.getContext("2d"); x.drawImage(i, 0, 0); x.drawImage(E.canvas, E.R.x, E.R.y); return new Promise(function (ok) { k.toBlob(ok, "image/png"); }); });
  };
})();
