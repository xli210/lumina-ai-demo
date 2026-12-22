/* The introduction page. Every picture is a saved result; no request is made. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, D = window.FSDemo, el = D.el, pic = D.pic, compare = D.compare, calm = D.calm, row = D.row, M = "/faceswap-pro/media/", root = $("fsp");
  function seen(node, fn) { if (!("IntersectionObserver" in window)) return fn(true); new IntersectionObserver(function (e) { fn(e[e.length - 1].isIntersecting); }, { threshold: .45 }).observe(node); }

  // ---- first screen: the five faces change one after the other, then back
  var P = [[20, 77.6, 27.3, 31.9, "ref_b"], [36.3, 32.1, 20.9, 27.4, "ref_womA"], [53.8, 57.7, 20.8, 35.2, "ref_japan"], [74, 34.2, 22.9, 33.3, "ref_womC"], [89.4, 77.9, 20.3, 32.7, "ref_eastas"]], five = $("five"), lay = [], who = [], at = 0, run = !calm, vis = true;
  P.forEach(function (p, i) {
    var l = pic("five_f" + i, "", "lay"); l.style.setProperty("--x", p[0] + "%"); l.style.setProperty("--y", p[1] + "%"); l.style.setProperty("--rx", p[2] * 1.7 + "%"); l.style.setProperty("--ry", p[3] * 1.7 + "%"); five.appendChild(l); lay.push(l);
    var li = el("li"), b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Swap person " + (i + 1)); b.appendChild(pic("five_p" + (i + 1), "")); b.appendChild(pic(p[4], "")); b.addEventListener("click", function () { play(false); set(i, !l.classList.contains("on")); }); li.appendChild(b); $("fiveWho").appendChild(li); who.push(b);
  });
  function set(i, on) { lay[i].classList.toggle("on", on); who[i].classList.toggle("on", on); who[i].setAttribute("aria-pressed", on); }
  function play(on) { run = on; $("fivePlay").textContent = on ? "Pause" : "Play"; }
  var order = [2, 0, 3, 1, 4];
  var beat = setInterval(function () { if (!root.isConnected) return clearInterval(beat); if (!run || !vis || document.hidden) return; if (at < 5) set(order[at], true); else if (at === 8) order.forEach(function (i) { set(i, false); }); at = at >= 8 ? 0 : at + 1; }, 1100);
  play(run); if (calm) order.forEach(function (i) { set(i, true); }); $("fivePlay").addEventListener("click", function () { play(!run); }); seen(five, function (v) { vis = v; });

  // ---- one photo of the new face, or four
  var kI = ["k_in", "k_1", "k_4"].map(function (n, i) { var x = pic(n, ["The original photo", "Result from one photo", "Result from four photos"][i]); $("kPic").appendChild(x); return x; }), kR = [1, 2, 3, 4].map(function (i) { var x = pic("k_r" + i, "Photo " + i + " of the new face"); $("kRefs").appendChild(x); return x; });
  function kSet(k) { kI.forEach(function (x, i) { x.classList.toggle("on", i === k); }); [].forEach.call($("kSeg").children, function (b, i) { b.classList.toggle("on", i === k); b.setAttribute("aria-pressed", i === k); }); kR.forEach(function (x, i) { x.classList.toggle("off", k === 0 || (k === 1 && i > 0)); }); }
  [].forEach.call($("kSeg").children, function (b, i) { b.addEventListener("click", function () { kHand = true; kSet(i); }); }); var kHand = false; kSet(2);
  var kOnce = false; seen($("kPic"), function (v) { if (!v || kOnce || kHand || calm) return; kOnce = true; kSet(0); [1, 2].forEach(function (k) { setTimeout(function () { if (!kHand) kSet(k); }, k * 1500); }); });

  // ---- original, FaceStudio, FaceSwap Pro, with a magnifier on the spot that tells them apart: x, y in % of the picture, zoom
  var TRI = {
    front: [
      { n: "leaf", w: 1208, h: 1300, x: 48, y: 71, z: 3, name: "The leaf", ref: "ref_womC", t: ["A thin leaf crosses the lips.", "The leaf breaks off next to the mouth and leaves a mark on the lip.", "The leaf is whole, and the new lips sit behind it."] },
      { n: "camera", w: 1283, h: 1300, x: 29, y: 38, z: 3, name: "The camera", ref: "ref_womA", t: ["Fingers and a leather strap in front of the eye.", "The strap and the camera behind the hand are smeared, and a nail changes colour.", "Hand, strap and camera are as they were."] }],
    close: [
      { n: "close", w: 796, h: 1161, x: 66, y: 10, z: 2.8, name: "The hairline", ref: "older_t", t: ["A face that fills the photo.", "A straight edge runs across the hair, and grey hair appears that is not in the photo.", "The hair is the one in the photo, with no edge."] },
      { n: "close3", w: 796, h: 1161, x: 82, y: 68, z: 3, name: "The cheek", ref: "ref_eastas", t: ["Soft shadow from the cheek to the jaw.", "Dark marks are left on the cheek.", "The shadow is there, the cheek is clean."] }]
  };
  [].forEach.call(document.querySelectorAll(".tri"), function (box) {
    var L = TRI[box.dataset.tri], cur = 0, k = 2, hand = false, side = el("div", "tri-side"), left = el("div", "tri-left"), tabs = el("div", "tri-tabs"), steps = el("div", "tri-steps"), stack = el("div", "stack"), lens = el("div", "lens"), ring = el("i", "ring"), tag = el("em"), ref = el("div", "tri-ref"), KEY = ["a", "b", "c"], NAME = ["Original", "FaceStudio", "FaceSwap Pro"], btn = [], tab = [];
    L.forEach(function (o, i) { var b = el("button", null, o.name); b.type = "button"; b.addEventListener("click", function () { hand = true; pick(i); }); tabs.appendChild(b); tab.push(b); });
    NAME.forEach(function (n, i) { var b = el("button"); b.type = "button"; b.appendChild(el("b", null, n)); b.appendChild(el("span")); b.addEventListener("click", function () { hand = true; show(i); }); steps.appendChild(b); btn.push(b); });
    ref.appendChild(el("span", null, "The new face, from 1 photo")); side.appendChild(tabs); side.appendChild(steps); side.appendChild(ref); left.appendChild(stack); left.appendChild(lens); box.appendChild(left); box.appendChild(side);
    function show(i) { k = i; [].forEach.call(stack.querySelectorAll("img"), function (x, q) { x.classList.toggle("on", q === i); }); var o = L[cur]; tag.textContent = NAME[i]; tag.className = i === 2 ? "pro" : ""; lens.style.backgroundImage = "url(" + M + "t_" + o.n + "_" + KEY[i] + ".webp)"; btn.forEach(function (b, q) { b.classList.toggle("on", q === i); b.setAttribute("aria-pressed", q === i); }); }
    function pick(i) { cur = i; var o = L[i]; stack.innerHTML = ""; box.style.setProperty("--ar", (o.w / o.h).toFixed(4)); KEY.forEach(function (q, j) { stack.appendChild(pic("t_" + o.n + "_" + q, NAME[j] + ": " + o.t[j])); }); ring.style.left = o.x + "%"; ring.style.top = o.y + "%"; lens.classList.toggle("up", o.x > 70 && o.y > 50); stack.appendChild(ring); stack.appendChild(tag);
      lens.style.backgroundSize = o.z * 100 * o.w / o.h * 1.55 + "% auto"; var bw = o.z * 1.55 * o.w / o.h, bh = o.z * 1.55; lens.style.backgroundPosition = Math.max(0, Math.min(100, (o.x / 100 * bw - .5) / (bw - 1) * 100)) + "% " + Math.max(0, Math.min(100, (o.y / 100 * bh - .5) / (bh - 1) * 100)) + "%";
      if (ref.firstChild.tagName === "IMG") ref.removeChild(ref.firstChild); ref.insertBefore(pic(o.ref, "The new face"), ref.firstChild); btn.forEach(function (b, j) { b.lastChild.textContent = o.t[j]; }); tab.forEach(function (b, j) { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); }); show(k); }
    pick(0); var once = false; seen(left, function (v) { if (!v || once || hand || calm) return; once = true; show(0); [1, 2].forEach(function (i) { setTimeout(function () { if (!hand) show(i); }, i * 2200); }); });
  });

  // ---- rows of three with a divider
  row("frontRow", [["straw", "ref_b", 733, 1100, "One loose strand", "The strand stays over the mouth, and the sun through the hat still falls on the skin."], ["cup01", "ref_womA", 734, 1100, "Behind a cup", "The cup, the earrings and the hair are the ones in the photo."], ["leaf", "ref_womC", 733, 1100, "Between the leaves", "The braids and the leaves are from the photo. Only the face is new."]]);
  row("angleRow", [["side04", "ref_womAside", 733, 1100, "Window light, full profile", "Made from 4 photos of the new face, two of them from the side.", 20], ["side03", "ref_b", 733, 1100, "The same shot, one photo", "A single photo from the front was enough here.", 20], ["sunglasses01", "ref_a", 619, 1100, "Half turned, sunglasses on", "The glasses stayed on this time. They can also disappear, so check your result.", 24]]);

  // ---- examples: name, title, groups, new face, photos of it, size, what to look at
  var E = [
    ["hair01", "Hair across the face", ["Hands and hair"], "ref_japan", 1, 1100, 749, "Every loose strand stays in front of the new face."],
    ["single07", "Half hidden in neon", ["Light", "Hands and hair"], "ref_a", 1, 1100, 735, "A daylight portrait, relit by the cyan and red of the scene."],
    ["small01", "One of six", ["Groups"], "ref_a", 1, 733, 1100, "Only the tall man at the back changes. The other five are untouched."],
    ["single01", "Hard studio light", ["Light", "Portraits"], "ref_japan", 1, 733, 1100, "The shadows on the face follow the original lamp."],
    ["glasses02", "Beanie and glasses", ["Glasses and masks", "Portraits"], "ref_c1", 4, 733, 1100, "The frames stayed on this time. Glasses can also disappear, so check your result."],
    ["single06", "Chin on hand", ["Hands and hair", "Light"], "ref_womC", 4, 734, 1100, "Warm light from one side, a hand against the cheek."],
    ["mask03", "Behind a mask", ["Glasses and masks", "Side views"], "ref_a", 1, 733, 1100, "Only the eyes and forehead are visible, and only they change."],
    ["mono", "Black and white", ["Light", "Portraits"], "ref_c1", 4, 733, 1100, "A colour portrait of the new face, matched to the grey light and grain."],
    ["large01", "Eyes down, chin on hand", ["Hands and hair", "Portraits"], "ref_eastas", 1, 733, 1100, "The hand, the hair and the angle of the head are from the photo."]
  ];
  var cats = ["All"]; E.forEach(function (e) { e[2].forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); }); });
  function fill(cat) {
    $("grid").innerHTML = ""; E.filter(function (e) { return cat === "All" || e[2].indexOf(cat) >= 0; }).forEach(function (e) {
      var b = el("button", "card"); b.type = "button"; var p = el("span", "pic"), a = pic(e[0] + "_out", e[1]), o = pic(e[0] + "_in", "", "o"); a.width = o.width = e[5]; a.height = o.height = e[6]; a.loading = o.loading = "lazy"; p.appendChild(a); p.appendChild(o); p.appendChild(el("span", "now", "Original")); b.appendChild(p);
      var c = el("span", "cap"); c.appendChild(pic(e[3])); c.appendChild(document.createTextNode(e[1])); b.appendChild(c); b.addEventListener("click", function () { open(e, b); }); $("grid").appendChild(b); });
    [].forEach.call($("chips").children, function (b) { b.classList.toggle("on", b.textContent === cat); b.setAttribute("aria-pressed", b.textContent === cat); });
  }
  cats.forEach(function (c) { var b = el("button", null, c); b.type = "button"; b.addEventListener("click", function () { fill(c); }); $("chips").appendChild(b); });
  var from = null;
  function open(e, b) { from = b; $("mPic").innerHTML = ""; var c = compare(e[0] + "_in", e[0] + "_out", e[5], e[6]); c.style.width = "min(" + (innerWidth > 900 ? "calc(100vw - 340px), 760px" : "calc(100vw - 42px)") + ", calc(" + (innerWidth > 900 ? 84 : 58) + "vh * " + (e[5] / e[6]).toFixed(4) + "))"; $("mPic").appendChild(c); $("mTitle").textContent = e[1]; $("mText").textContent = e[7]; $("mRef").src = M + e[3] + ".webp"; $("mRefs").textContent = "The new face, from " + e[4] + (e[4] > 1 ? " photos" : " photo"); $("modal").hidden = false; document.body.style.overflow = "hidden"; $("mClose").focus(); }
  function close() { $("modal").hidden = true; document.body.style.overflow = ""; if (from) from.focus(); }
  $("mClose").addEventListener("click", close); $("mGo").addEventListener("click", close); $("modal").addEventListener("click", function (e) { if (e.target === this) close(); }); addEventListener("keydown", function esc(e) { if (!root.isConnected) return removeEventListener("keydown", esc); if (e.key === "Escape" && !$("modal").hidden) close(); });
  fill("All");
})();
