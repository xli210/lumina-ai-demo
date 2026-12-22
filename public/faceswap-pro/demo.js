/* Shared by the tool page and the introduction: small helpers, the before / after divider, and the photos in which a click changes one face. Every picture is a saved result. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, M = "/faceswap-pro/media/";
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pic(n, alt, c) { var i = el("img", c); i.src = M + n + ".webp"; i.alt = alt || ""; return i; }
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- before / after with a divider (mouse, touch and arrow keys through the range input)
  function compare(before, after, w, h, max) {
    var c = el("div", "cmp"); c.style.aspectRatio = w + "/" + h; if (max) c.style.width = "min(100%, calc(" + max + " * " + (w / h).toFixed(4) + "))";
    c.appendChild(pic(after, "Result")); c.appendChild(pic(before, "Original", "o")); c.appendChild(el("div", "ln")); c.appendChild(el("em", "l", "Original")); c.appendChild(el("em", "r", "New face"));
    var r = el("input"); r.type = "range"; r.min = 0; r.max = 100; r.value = 50; r.setAttribute("aria-label", "Compare original and result");
    r.addEventListener("input", function () { c.style.setProperty("--p", r.value + "%"); }); c.appendChild(r); return c;
  }

  // pictures with a divider and a caption: [picture, new face, width, height, title, text, where the divider starts in %, name of the result if it differs]
  function row(id, list) { list.forEach(function (e) { var f = el("figure"), c = el("figcaption"), t = el("div"), cmp = compare(e[0] + (e[7] ? e[7][0] : "_in"), e[0] + (e[7] ? e[7][1] : "_out"), e[2], e[3]), bar = cmp.querySelector("input"); [].forEach.call(cmp.querySelectorAll("img"), function (i) { i.loading = "lazy"; }); bar.value = e[6] || 26; bar.dispatchEvent(new Event("input")); f.appendChild(cmp); c.appendChild(pic(e[1], "The new face")); t.appendChild(el("b", null, e[4])); t.appendChild(el("span", null, e[5])); c.appendChild(t); f.appendChild(c); $(id).appendChild(f); }); }
  window.FSDemo = { el: el, pic: pic, compare: compare, row: row, calm: calm };
  if (!$("livePic")) return;

  // ---- the clickable photos: one layer for each swapped person (make_scenes.py)
  var SCENES = [
    { base: "beige4_in", thumb: "beige4_t", h: 1067, name: "Studio", alt: "Four people in beige clothes", note: "Three new faces. The fourth person was not chosen, so nothing about them changes.", faces: [
      { x: 28.8, y: 62.3, w: 11.1, h: 23, ref: "ref_b", lay: "beige4_f0" }, { x: 49.6, y: 36.2, w: 12.5, h: 23, ref: "ref_japan", lay: "beige4_f1" }, { x: 59.9, y: 81.5, w: 14.8, h: 21.5, ref: "ref_c1", lay: "beige4_f2", up: 1 }] },
    { base: "hat3_in", thumb: "hat3_t", h: 1066, name: "Friends", alt: "Three friends outdoors, one holds the brim of a hat", note: "The hand and the hat stay in front of the new face.", faces: [
      { x: 21.5, y: 64, w: 19.5, h: 30, ref: "ref_eastas", lay: "hat3_f0" }, { x: 47.7, y: 37, w: 17.2, h: 30.5, ref: "ref_a", lay: "hat3_f1" }, { x: 78.6, y: 48.4, w: 15.8, h: 31.7, ref: "ref_b", lay: "hat3_f2" }] },
    { base: "office3_in", thumb: "office3_t", h: 1067, name: "Team photo", alt: "Three colleagues in front of a white brick wall", note: "Each person gets a face of their own, in one go.", faces: [
      { x: 18.9, y: 23.5, w: 9.3, h: 20, ref: "ref_womA", lay: "office3_f0" }, { x: 49.9, y: 28.5, w: 10.1, h: 20.8, ref: "ref_c1", lay: "office3_f1" }, { x: 83, y: 30.1, w: 10.1, h: 19.3, ref: "ref_a", lay: "office3_f2" }] },
    { base: "group_in", thumb: "group_t", h: 1066, name: "Night out", alt: "Three friends in a station hall", note: "Real results from the model. Click again to go back to the original.", faces: [
      { x: 22.4, y: 29.6, w: 12.2, h: 25, rx: 9, ry: 18, ref: "ref_a", lay: "group_ab" }, { x: 49.2, y: 58.3, w: 11.8, h: 25, rx: 8.6, ry: 18, ref: "ref_b", lay: "group_ab" }, { x: 73.6, y: 34.6, w: 12.9, h: 29.6, rx: 10.4, ry: 22, ref: "ref_c1", lay: "group_c1" }] }
  ];
  var layers = [], hots = [], touched = false, scene = -1;
  function allOn() { return hots.every(function (h) { return h.classList.contains("on"); }); }
  function setFace(i, on) { if (!hots[i]) return; layers[i].classList.toggle("on", on); hots[i].classList.toggle("on", on); hots[i].setAttribute("aria-pressed", on); hots[i].lastChild.lastChild.textContent = on ? "Swapped" : "Swap"; $("liveAll").textContent = allOn() ? "Show the original" : "Swap all three"; }
  function setScene(k) {
    if (k === scene) return; scene = k; var c = SCENES[k], box = $("livePic"), base = box.querySelector("img"); base.src = M + c.base + ".webp"; base.alt = c.alt; base.height = c.h;
    layers.forEach(function (l) { l.remove(); }); layers = []; hots = []; $("hot").innerHTML = "";
    c.faces.forEach(function (f, i) {
      var l = pic(f.lay, "", "lay"); l.style.setProperty("--x", f.x + "%"); l.style.setProperty("--y", f.y + "%"); l.style.setProperty("--rx", (f.rx || f.w * 1.6) + "%"); l.style.setProperty("--ry", (f.ry || f.h * 1.6) + "%"); box.insertBefore(l, $("hot")); layers.push(l);
      var b = el("button", "hot" + (f.up ? " up" : "")); b.type = "button"; b.style.cssText = "left:" + f.x + "%;top:" + f.y + "%;width:" + (f.w + 2) + "%;height:" + (f.h + 4) + "%"; b.setAttribute("aria-label", "Swap face " + (i + 1));
      var s = el("span"); s.appendChild(pic(f.ref)); s.appendChild(document.createTextNode("Swap")); b.appendChild(s);
      b.addEventListener("click", function () { touched = true; setFace(i, !b.classList.contains("on")); }); $("hot").appendChild(b); hots.push(b); setFace(i, false);
    });
    $("liveNote").textContent = c.note; [].forEach.call($("strip").children, function (b, i) { b.classList.toggle("on", i === k); b.setAttribute("aria-pressed", i === k); });
  }
  function swapAll(on) { var at = scene; hots.forEach(function (_, i) { setTimeout(function () { if (scene === at) setFace(i, on); }, calm ? 0 : i * 180); }); }
  SCENES.forEach(function (c, k) { var b = el("button"); b.type = "button"; b.appendChild(pic(c.thumb, "")); b.appendChild(el("span", null, c.name)); b.addEventListener("click", function () { touched = true; if (k === scene) return; setScene(k); setTimeout(function () { if (scene === k && !allOn()) swapAll(true); }, calm ? 0 : 700); }); $("strip").appendChild(b); });
  $("liveAll").addEventListener("click", function () { touched = true; swapAll(!allOn()); });
  setScene(0); setTimeout(function () { if (!touched) setFace(1, true); }, calm ? 0 : 1100);     // one swap on its own shows what the circles do

})();
