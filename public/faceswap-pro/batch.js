/* Batch: one new face into up to 20 photos, one photo at a time, one result each. For accounts that have bought credits: the site and the gateway refuse it for others, this page only says so.
   states of a photo: wait | find | ready | none | line | work | done | fail */
(function () {
  "use strict";
  var $ = FS.$, el = FS.el, img = FS.img, sleep = FS.sleep, MAX = 20, S = { refs: [], items: [], run: false, stop: false, finding: false, note: "" }, next = 1;
  var pickRef = FS.picker("fileFace", true, addRefs), pick = FS.picker("filePhotos", true, addPhotos);
  function by(s) { return S.items.filter(function (x) { return x.state === s; }); }
  function btn(c, t, f) { var b = el("button", c, t); b.type = "button"; b.addEventListener("click", f); return b; }

  function addRefs(files) { S.note = ""; return FS.faces(files.slice(0, 4 - S.refs.length), function () { S.note = "Reading the photo…"; paint(); }).then(function (r) { S.refs = S.refs.concat(r.good).slice(0, 4); S.note = r.bad; paint(); }); }
  function addPhotos(files) {
    if (S.run) return; var room = MAX - S.items.length; S.note = files.length > room ? "A batch holds up to " + MAX + " photos" + (room > 0 ? ": the first " + room + " were added." : ".") : "";
    files.slice(0, Math.max(0, room)).forEach(function (f) { var it = { id: next++, file: f, state: "wait", face: 0 }; S.items.push(it); card(it); }); paint(); find();
  }
  function find() {                                             // faces are found one photo at a time
    if (S.finding || FS.closed || !FS.signed || !FS.paid) return; var it = by("wait")[0]; if (!it) return; S.finding = true; it.state = "find"; draw(it);
    FS.usable(it.file).then(function (f) { if (f !== it.file) { it.file = f; it.url = URL.createObjectURL(f); it.pic.src = it.url; } return FS.photo(f, function (w) { if (it.waking !== w) { it.waking = w; draw(it); } }); }).then(function (p) { it.p = p; it.state = "ready"; p.faces.forEach(function (f, i) { var b = p.faces[it.face]; if (f[2] * f[3] > b[2] * b[3]) it.face = i; }); }, function (e) { it.state = "none"; it.err = e.message; }).then(function () { S.finding = false; draw(it); paint(); find(); });
  }
  function card(it) {
    var c = it.card = el("div", "b-card"), p = el("div", "b-pic"), u = it.own = URL.createObjectURL(it.file); it.pic = img("", "Photo " + it.id); it.pic.addEventListener("error", function () { c.classList.add("broken"); }); it.pic.addEventListener("load", function () { c.classList.remove("broken"); }); it.pic.src = u; p.appendChild(it.pic); it.x = btn("b-x", "×", function () { if (S.run) return; S.items = S.items.filter(function (y) { return y !== it; }); c.remove(); URL.revokeObjectURL(u); if (it.url) URL.revokeObjectURL(it.url); paint(); }); it.x.setAttribute("aria-label", "Remove photo " + it.id); p.appendChild(it.x); c.appendChild(p);
    var l = el("div", "b-line"); it.bar = el("i"); l.appendChild(it.bar); c.appendChild(l); it.info = el("div", "b-info"); c.appendChild(it.info); $("grid").appendChild(c); draw(it);
  }
  function draw(it) {
    var p = it.card.firstChild, n = it.p ? it.p.faces.length : 0, w = it.info; it.card.classList.toggle("now", it.state === "work"); [].slice.call(p.querySelectorAll(".box")).forEach(function (b) { b.remove(); }); w.innerHTML = ""; it.x.hidden = S.run; it.bar.style.width = it.state === "done" ? "100%" : it.state === "work" ? it.bar.style.width : 0;
    if (it.p && it.state !== "done") { if (it.pic.getAttribute("src") !== (it.url || it.own)) it.pic.src = it.url || it.own; it.p.faces.forEach(function (f, i) { var b = btn("box" + (i === it.face ? " on" : " off"), null, function () { if (S.run || n < 2) return; it.face = i; draw(it); }); b.style.cssText = "left:" + (f[0] - f[2] / 2) + "%;top:" + (f[1] - f[3] / 2) + "%;width:" + f[2] + "%;height:" + f[3] + "%"; b.setAttribute("aria-label", "Person " + (i + 1)); b.setAttribute("aria-pressed", i === it.face); if (n > 1) b.appendChild(el("i", "num", i + 1)); p.appendChild(b); }); }
    var bad = it.state === "none" || it.state === "fail"; w.appendChild(el("span", bad ? "bad" : null, { wait: "Waiting", find: it.waking ? "Starting the model, usually about a minute…" : "Reading the photo and finding faces…", ready: n > 1 ? "Changes person " + (it.face + 1) + " of " + n + ". Click another to choose them." : "Ready", none: it.err, line: "In line", work: "Swapping…", done: "Done", fail: it.err }[it.state]));
    if (it.state === "done") {
      it.pic.src = it.out; var a = el("div", "b-acts"), d = el("a", null, "Download"); d.href = it.save; a.appendChild(d);
      var b = btn("", "Hold for original", function () {}); function back() { it.pic.src = it.out; } b.addEventListener("pointerdown", function () { it.pic.src = it.url || it.own; }); ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { b.addEventListener(t, back); }); a.appendChild(b);
      var o = el("a", null, "Refine edges"); o.href = "/faceswap-pro/index.html?job=" + it.job; o.target = "_blank"; o.rel = "noopener"; a.appendChild(o);
      if (!S.run) a.appendChild(btn("", "Swap again", function () { if (S.run) return; it.state = "ready"; draw(it); paint(); })); w.appendChild(a);
    } else if (it.state === "fail" && !S.run) { var t = el("div", "b-acts"); t.appendChild(btn("", "Try again", function () { if (S.run) return; it.state = "ready"; draw(it); paint(); })); w.appendChild(t); }
  }
  var PER = 10;                                                 // seconds a photo, until this batch has shown its own pace
  function mins(s) { return s < 50 ? "under a minute" : "about " + FS.count(Math.round(s / 60) || 1, "minute"); }
  function left() { var m = by("line").length + by("work").length, d = S.total - m, each = d ? (Date.now() - S.t0) / 1000 / d : PER; return m ? "Time left: " + mins(m * each) + "." : ""; }
  function paint() {
    var R = $("refs"); R.innerHTML = ""; for (var i = 0; i < 4; i++) (function (i) { var h = S.refs[i], b = btn("ref" + (h ? " full" : i === S.refs.length ? " first" : ""), null, function () { if (S.run) return; if (h) { S.refs.splice(i, 1); paint(); } else pickRef.click(); }); if (h) { b.appendChild(img(h.src, "New face, photo " + (i + 1))); b.title = "Click to remove"; b.setAttribute("aria-label", "Remove photo " + (i + 1)); } else { b.appendChild(el("b", null, "+")); b.appendChild(el("span", null, i ? "Optional" : "Add face")); } R.appendChild(b); })(i);
    var n = by("ready").length, busy = by("wait").length + by("find").length, done = by("done").length, fail = by("fail").filter(function (x) { return !x.lost; }).length, lost = by("fail").length - fail, any = S.items.length, no = FS.signed === true && FS.paid === false, out = FS.closed || FS.signed === false;
    $("closed").hidden = !FS.closed; $("signin").hidden = FS.closed || !out; $("gate").hidden = !no; $("demo").hidden = !!any; $("work").hidden = !any; $("room").textContent = any ? any + " of " + MAX + " added" : "Up to 20. Drop several at once, or click.";
    $("go").disabled = S.run || no || out || !S.refs.length || !n || busy || !$("rights").checked; $("go").textContent = S.run ? "Swapping…" : n ? "Swap " + FS.count(n, "photo") : "Swap all"; $("stop").hidden = !S.run; $("stop").disabled = S.stop; $("stop").textContent = S.stop ? "Stopping after this photo" : "Stop after this photo";
    $("cost").textContent = (S.note && !S.run ? S.note + " " : "") + (S.run ? "One photo at a time. " + left() + " Keep this page open." : no || out ? "" : !S.refs.length ? "Add the new face." : !any ? "Add some photos." : busy ? "Finding faces, " + busy + " to go." : !n ? (by("fail").length ? "Finished. Press Try again on a photo that was not swapped, or add more photos." : done ? "All done. Add more photos to go on with the same face." : "None of these photos can be swapped.") : (n > 1 ? n + " photos × " + FS.PRICE + " = " : "") + n * FS.PRICE + " credits, " + mins(n * PER) + "." + ($("rights").checked ? "" : " Tick the box above to start.")) + (FS.credits != null && !S.run && !no && !out ? " You have " + FS.credits + "." : "");
    $("sum").textContent = S.run || done || fail ? done + " of " + FS.count(done + fail + lost + by("line").length + by("work").length + (S.run ? 0 : n), "photo") + " done" : FS.count(any, "photo"); $("sub").textContent = lost ? lost + " not confirmed: look under Recent on the One photo page first." : fail ? fail + " could not be swapped and cost nothing." : done ? done * FS.PRICE + " credits used." : "Check that the right person is marked in each photo.";
    var z = $("zip"); z.hidden = S.run || !done; $("barWrap").hidden = !S.run;
  }
  // one photo, made and paid for; resolves to true when the whole batch has to stop
  function one(it) {
    var hold = null, lost = 0;
    it.state = "work"; it.lost = false; it.bar.style.width = "3%"; draw(it); paint();
    function stopped(text) { it.state = "ready"; S.note = text; return true; }
    function failed(text) { it.state = "fail"; it.err = text; return false; }
    function poll(job) {
      return FS.gw("/api/job/" + job).then(function (j) {
        lost = 0;
        if (j.status === "done" && j.results.length) { it.state = "done"; it.job = job; it.out = j.results[0].src; it.save = j.results[0].download; return false; }
        if (j.status === "error" || j.status === "done") {
          if (j.refused) return failed("Tried twice, but the face stayed the same. Not charged. If this is already the same person, there is nothing to change.");
          if (j.ref) return stopped(String(j.error).replace(/^Person \d+: /, "") + " Change the new face, then start again.");
          return failed((j.error || "Something went wrong on our side.") + " Not charged.");
        }
        if (j.status === "running" && !j.wake) { var f = Math.min(.95, j.elapsed / 10), all = by("done").length + by("fail").length; it.bar.style.width = f * 100 + "%"; $("bar").style.width = Math.min(100, (all - S.base + f) / S.total * 100) + "%"; }
        return sleep(1000).then(function () { return poll(job); });
      }, function (e) {
        if (e.status === 404) return failed("This swap did not finish. Credits for it are given back.");
        if (++lost > 20) { it.lost = true; failed("The connection was lost. If it was made, it is under Recent on the One photo page."); return true; }
        return sleep(2000).then(function () { return poll(job); });
      });
    }
    return FS.start({ photo: it.p.id, people: [{ face: it.face, refs: S.refs }], n: 1, kind: "batch" }, function () {}).then(function (r) { hold = r.hold; return poll(r.job); }, function (e) {
      if (e.reason === "batch_paid_only") { FS.paid = false; it.state = "ready"; return true; }
      if (e.reason === "sign_in" || e.status === 401) { FS.signed = false; it.state = "ready"; return true; }
      if (e.reason === "insufficient_credits") { FS.has(e.body.available); FS.topUp($("low"), e.body.topup_url, e.message); return stopped("Stopped: not enough credits."); }
      if (e.reason === "photo_gone") { it.p = null; it.state = "wait"; S.note = "One photo was added again by itself. Start again when its faces are found."; return true; }
      failed(e.message + " Not charged."); return e.status === 0 || e.status >= 500;
    }).then(function (stop) { return FS.settle(hold).then(function () { draw(it); paint(); return stop; }); });
  }
  $("go").addEventListener("click", function () {
    var list = by("ready"); if (S.run || $("go").disabled || !list.length) return; S.run = true; S.stop = false; S.note = ""; $("low").hidden = true; S.total = list.length; S.t0 = Date.now(); S.base = by("done").length + by("fail").length; $("bar").style.width = 0; list.forEach(function (it) { it.state = "line"; }); S.items.forEach(draw); paint();
    if (innerWidth <= 900) document.querySelector(".stage").scrollIntoView();
    (function go(i) { if (i >= list.length || S.stop) return Promise.resolve(); return one(list[i]).then(function (stop) { if (!stop) return go(i + 1); }); })(0).then(function () { list.forEach(function (it) { if (it.state === "line") it.state = "ready"; }); S.run = S.stop = false; S.items.forEach(draw); paint(); find(); });
  });
  $("stop").addEventListener("click", function () { S.stop = true; paint(); }); 
  var RIGHTS = "nanopocket_face_rights_ok";                     // one answer for all the face tools, kept in this browser
  try { $("rights").checked = localStorage.getItem(RIGHTS) === "1"; } catch (e) { /* asked again next time */ }
  $("rights").addEventListener("change", function () { try { localStorage.setItem(RIGHTS, this.checked ? "1" : "0"); } catch (e) { /* same */ } paint(); });
  // the storage serves each one as a download; a little apart, so the browser takes them all (it may ask once)
  $("zip").addEventListener("click", function () {
    var b = this, list = by("done"); b.disabled = true;
    (function next(i) {
      if (i >= list.length) { b.disabled = false; b.textContent = "Download all"; return; }
      b.textContent = "Downloading " + (i + 1) + " of " + list.length + "…"; var f = el("iframe"); f.hidden = true; f.src = list[i].save; document.body.appendChild(f);
      setTimeout(function () { f.remove(); }, 60000); setTimeout(function () { next(i + 1); }, 800);
    })(0);
  });
  $("photosDrop").addEventListener("click", function () { if (!S.run) pick.click(); });
  ["dragover", "drop"].forEach(function (t) { addEventListener(t, function (e) { e.preventDefault(); if (t !== "drop" || S.run || !e.dataTransfer.files.length) return; var f = [].slice.call(e.dataTransfer.files); if (e.target.closest && e.target.closest("#refs")) addRefs(f); else addPhotos(f); }); });
  addEventListener("beforeunload", function (e) { if (S.run) e.preventDefault(); });
  [].forEach.call(document.querySelectorAll("[data-auth]"), function (a) { a.href = FS.loginUrl(a.dataset.auth === "up"); });
  paint(); FS.begin().then(function () { paint(); S.items.forEach(draw); find(); });
})();
