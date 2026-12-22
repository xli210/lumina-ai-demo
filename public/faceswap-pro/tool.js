/* Nano FaceSwap Pro, the one-photo page. The calls are in common.js, the result viewer in restore.js, the examples in demo.js. */
(function () {
  "use strict";
  var $ = FS.$, el = FS.el, img = FS.img, count = FS.count, PRICE = FS.PRICE, STEP = 11;      // STEP = usual seconds for one face in one result

  // sets[i] = the photos of the new face for person i (people are numbered from left to right); before a photo is there, sets[0] waits for its main face
  var S = { photo: null, file: null, src: null, face: 0, sets: [[]], n: 2, busy: false, finding: false, waking: false, reading: false, error: "", turn: 0 };
  var photoImg = $("photo").querySelector("img"), workImg = document.querySelector(".work-pic img"), refsBox = $("refs"), stepTwo = refsBox.parentNode, now = null, history = [], pickFor = 0;
  var pick = FS.picker("filePhoto", false, function (f) { usePhoto(f[0]); }), pickRef = FS.picker("fileFace", true, function (f) { addRefs(f, pickFor); });
  function chosen() { return S.sets.map(function (x, i) { return { face: i, refs: x }; }).filter(function (p) { return p.refs.length; }); }
  // a square cut-out around part of a photo, done with a background picture
  function crop(d, P, f, src, room) {
    var z = Math.max(1.02, P.w / P.h * 1.02, Math.min(room / f[2], room * P.w / P.h / f[3])), zy = z * P.h / P.w;
    function at(v, k) { return Math.max(0, Math.min(100, (v / 100 * k - .5) / (k - 1) * 100)); }
    d.style.backgroundImage = 'url("' + src + '")'; d.style.backgroundSize = z * 100 + "% auto"; d.style.backgroundPosition = at(f[0], z) + "% " + at(f[1], zy) + "%"; return d;
  }
  function show(id) { ["live", "work", "result", "refused"].forEach(function (k) { $(k).hidden = k !== id; }); }
  function stage() { if (innerWidth <= 900) document.querySelector(".stage").scrollIntoView(); }

  function paint() {
    var P = S.photo, any = !!S.src, many = P && P.faces.length > 1, go = chosen();
    $("photo").hidden = !any; document.querySelector(".drop-empty").hidden = any; $("photoDrop").classList.toggle("full", any); $("sample").hidden = any; $("clear").hidden = !any || S.busy; $("boxes").innerHTML = "";
    if (any && photoImg.getAttribute("src") !== S.src) photoImg.src = S.src;
    $("photoNote").textContent = S.error ? S.error : S.reading ? "Reading the photo…" : S.finding ? (S.waking ? "Starting the model. It sleeps when nobody uses it, and usually needs about a minute." : "Finding the faces…")
      : any && !P ? "Sign in, and the faces are found for you." : !P ? "Every face is found for you. Then choose who becomes who." : many ? P.faces.length + " faces found. Click a face to give it a new one. The others stay as they are." : "1 face found.";
    $("photoNote").style.color = S.error ? "var(--acc)" : "";
    if (P) P.faces.forEach(function (f, i) {
      var set = S.sets[i], b = el("button", "box" + (many && i === S.face ? " on" : "") + (set.length ? " set" : "")); b.type = "button"; b.setAttribute("aria-label", "Person " + (i + 1) + (set.length ? ", gets a new face" : ", stays as is"));
      b.style.cssText = "left:" + (f[0] - f[2] / 2) + "%;top:" + (f[1] - f[3] / 2) + "%;width:" + f[2] + "%;height:" + f[3] + "%";
      if (many) b.appendChild(el("i", "num", i + 1)); if (set.length) b.appendChild(img(set[0].src, "", "to"));
      b.addEventListener("click", function (e) { e.stopPropagation(); if (S.busy) return; S.face = i; paint(); var row = refsBox.children[i]; if (many && row) refsBox.scrollTop = row.offsetTop - refsBox.offsetTop - 60; if (!set.length) ask(i); });
      $("boxes").appendChild(b);
    });
    stepTwo.querySelector("h2").lastChild.textContent = many ? "Who becomes who" : "The new face";
    stepTwo.querySelector(".note").textContent = many ? "Give one or more people a new face. Up to 4 photos of the same new person bring the result closer to them." : "One clear photo is enough. Up to 4 photos of the same person bring the result closer to them.";
    var keep = refsBox.scrollTop; refsBox.innerHTML = ""; refsBox.className = many ? "who" : "refs";
    function slots(box, k, wide) {
      var set = S.sets[k] || [], whose = many ? " for person " + (k + 1) : "";
      set.forEach(function (h, i) { var b = el("button", "ref full"); b.type = "button"; b.appendChild(img(h.src, "New face, photo " + (i + 1))); b.title = "Click to remove"; b.setAttribute("aria-label", "Remove photo " + (i + 1) + whose); b.addEventListener("click", function () { if (!S.busy) { set.splice(i, 1); S.face = k; paint(); } }); box.appendChild(b); });
      for (var i = set.length; i < (wide ? Math.min(4, set.length + 1) : 4); i++) {
        var b = el("button", "ref" + (i === set.length ? " first" : "") + (wide && !set.length ? " wide" : "")); b.type = "button"; b.appendChild(el("b", null, "+")); if (!wide || !set.length) b.appendChild(el("span", null, wide ? "Choose a new face" : i ? "Optional" : "Add face"));
        b.setAttribute("aria-label", (set.length ? "Add another photo" : "Add a new face") + whose); b.addEventListener("click", function () { ask(k); }); box.appendChild(b);
      }
    }
    if (!many) slots(refsBox, 0, false);
    else P.faces.forEach(function (f, i) { var row = el("div", "who-row" + (i === S.face ? " on" : "")), c = crop(el("span", "crop"), P, f, S.src, 80), set = el("div", "who-set"); row.dataset.k = i; c.appendChild(el("i", "num", i + 1)); row.appendChild(c); row.appendChild(el("i", null, "→")); slots(set, i, true); row.appendChild(set); refsBox.appendChild(row); });
    refsBox.scrollTop = keep;
    [].forEach.call($("seg").children, function (b, i) { b.classList.toggle("on", i + 1 === S.n); b.setAttribute("aria-checked", i + 1 === S.n); });
    var ok = P && go.length && $("rights").checked && !S.busy && !S.finding && !S.reading, sum = go.length * S.n * PRICE;
    $("go").disabled = !ok; $("go").textContent = S.busy ? "Swapping…" : go.length > 1 ? "Swap " + go.length + " faces" : "Swap face";
    $("offer").hidden = FS.signed === true; $("wm").hidden = FS.signed !== true || FS.paid !== false; $("signin").hidden = FS.closed || FS.signed !== false; $("closed").hidden = !FS.closed;
    $("cost").textContent = S.busy ? "" : (!any ? "Add a photo and a new face to start." : !go.length ? (many ? "Give at least one person a new face." : "Add a photo of the new face.")
      : (go.length * S.n > 1 ? count(go.length, "face") + " × " + count(S.n, "result") + " × " + PRICE + " = " + sum + " credits." : PRICE + " credits.") + (P && !$("rights").checked ? " Tick the box above to start." : " A face that cannot be swapped costs nothing."))
      + (FS.credits != null ? " You have " + FS.credits + "." : "");
    if (S.busy || (FS.credits != null && FS.credits >= sum)) $("low").hidden = true;
  }

  // ---- photo and new face
  function ask(k) { if (S.busy) return; pickFor = k; S.face = k; pickRef.click(); }
  function setPhoto(file, want) {
    var my = ++S.turn; S.reading = false; S.photo = null; S.error = ""; S.file = file; S.src = URL.createObjectURL(file); show("live");
    if (FS.closed) { paint(); return; }
    S.finding = true; S.waking = false; paint();
    FS.token().then(function (t) {
      if (my !== S.turn) return; if (!t) { S.finding = false; paint(); return; }                // signed out: the photo waits here, see "signin"
      return FS.photo(file, function (w) { if (my === S.turn && S.waking !== w) { S.waking = w; paint(); } }).then(function (p) { if (my === S.turn) take(p, want); });
    }).catch(function (e) { if (my !== S.turn) return; S.finding = false; S.src = S.file = null; S.error = e.message; paint(); });
  }
  function take(p, want) {                                      // the new faces chosen so far go to the main person when it was one set; a sample says who gets what
    S.finding = false; S.photo = p; if (!S.src) S.src = p.src;
    var best = 0, had = S.sets.filter(function (x) { return x.length; }); p.faces.forEach(function (f, i) { var b = p.faces[best]; if (f[2] * f[3] > b[2] * b[3]) best = i; });
    S.sets = p.faces.map(function () { return []; }); if (want) want.forEach(function (x, i) { if (S.sets[i]) S.sets[i] = x; }); else if (had.length === 1) S.sets[best] = had[0]; S.face = want ? 0 : best; paint();
  }
  function addRefs(files, k) {
    var set = S.sets[k]; if (!set) return; S.error = "";
    FS.faces([].slice.call(files, 0, 4 - set.length), function () { S.reading = true; paint(); }).then(function (r) {
      S.reading = false; if (S.sets.indexOf(set) < 0) set = S.sets[S.face] || S.sets[0]; r.good.slice(0, 4 - set.length).forEach(function (x) { set.push(x); }); S.error = r.bad; paint();
    });
  }
  function usePhoto(f) {                                        // a HEIC photo takes a few seconds to read: say so, and let a newer choice win
    if (!f || S.busy) return; var my = ++S.turn, slow = setTimeout(function () { if (my === S.turn) { S.reading = true; paint(); } }, 400); S.error = ""; paint();
    FS.usable(f).then(function (g) { clearTimeout(slow); if (my === S.turn && !S.busy) setPhoto(g); }, function (e) { clearTimeout(slow); if (my === S.turn) { S.reading = S.finding = false; S.error = e.message; paint(); } });
  }
  $("photoDrop").addEventListener("click", function () { if (!S.busy) pick.click(); });
  $("photoDrop").addEventListener("keydown", function (e) { if (e.target === this && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (!S.busy) pick.click(); } });
  ["dragover", "drop"].forEach(function (t) { addEventListener(t, function (e) {
    e.preventDefault(); if (t !== "drop" || S.busy || !e.dataTransfer.files.length || !e.target.closest) return;
    var f = e.dataTransfer.files, row = e.target.closest(".who-row"), box = e.target.closest(".box");
    if (row) addRefs(f, +row.dataset.k); else if (box) addRefs(f, [].indexOf.call($("boxes").children, box)); else if (e.target.closest("#refs")) addRefs(f, S.photo ? S.face : 0); else if (e.target.closest("#photoDrop")) usePhoto(f[0]);
  }); });
  addEventListener("paste", function (e) { var f = e.clipboardData && e.clipboardData.files; if (f && f.length && !S.busy) { if (!S.src) usePhoto(f[0]); else addRefs(f, S.photo ? S.face : 0); } });
  function clear() { if (S.busy) return; S.turn++; S.reading = S.finding = false; S.photo = S.src = S.file = null; S.error = ""; var had = chosen(); S.sets = [had.length === 1 ? had[0].refs : []]; S.face = 0; show("live"); paint(); }
  $("clear").addEventListener("click", clear);
  $("sample").addEventListener("click", function () {
    var b = this; b.disabled = true;
    Promise.all(["group", "indian_1", "man4_1", "man4_2", "man4_3", "man4_4"].map(function (n) { return fetch("/faceswap-pro/sample/" + n + ".jpg").then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (x) { return new File([x], n + ".jpg", { type: "image/jpeg" }); }); }))
      .then(function (a) { return FS.faces(a.slice(1), function () {}).then(function (r) { if (r.good.length < 5) throw 0; setPhoto(a[0], [[], [r.good[0]], r.good.slice(1)]); }); })
      .catch(function () { S.error = "The sample could not be loaded. Please try again."; paint(); }).then(function () { b.disabled = false; });
  });
  var RIGHTS = "nanopocket_face_rights_ok";                     // one answer for all the face tools, kept in this browser
  try { $("rights").checked = localStorage.getItem(RIGHTS) === "1"; } catch (e) { /* asked again next time */ }
  $("rights").addEventListener("change", function () { try { localStorage.setItem(RIGHTS, this.checked ? "1" : "0"); } catch (e) { /* same */ } paint(); });
  [].forEach.call($("seg").children, function (b, i) { b.addEventListener("click", function () { if (!S.busy) { S.n = i + 1; paint(); } }); });
  // signing in leaves the page: the photos chosen so far come back with the person (np-handoff.js, in this browser only)
  [].forEach.call(document.querySelectorAll("[data-auth]"), function (a) {
    a.href = FS.loginUrl(a.dataset.auth === "up");
    a.addEventListener("click", function (e) { var go = chosen()[0]; if (!window.npHandoff || (!S.file && !go) || e.ctrlKey || e.metaKey) return; e.preventDefault(); window.npHandoff.put("faceswap", { photo: S.file, faces: go ? go.refs.map(function (r) { return r.file; }) : [] }).then(function () { location.href = a.href; }); });
  });

  // ---- one swap
  function start() {
    var P = S.photo, people = chosen(); S.turn++; S.busy = true; S.error = ""; paint(); working(P, S.src, people[0].face); $("workText").textContent = "Sending your photos"; $("workTime").textContent = "";
    FS.track("faceswap_pro_start", { people: people.length, results: S.n });
    FS.start({ photo: P.id, people: people, n: S.n }, function (t) { $("workText").textContent = t; }).then(function (r) { address(r.job); follow(r.job, r.hold, P); }, function (e) {
      S.busy = false;
      if (e.reason === "insufficient_credits") { FS.has(e.body.available); show("live"); paint(); FS.topUp($("low"), e.body.topup_url, e.message); $("low").scrollIntoView({ block: "nearest" }); return; }
      if (e.reason === "sign_in" || e.status === 401) { FS.signed = false; show("live"); paint(); $("signin").scrollIntoView({ block: "nearest" }); return; }
      if (e.reason === "photo_gone") {                            // the gateway forgot the photo (a day, or a restart): add it again by itself, with the same people
        if (S.file) return setPhoto(S.file, S.sets); S.photo = S.src = null; S.error = e.message; show("live"); return paint();
      }
      ended(P, S.src, people[0].face, people.length, "The swap did not start", e.message, true);
    });
  }
  function address(job) { try { window.history.replaceState(null, "", job ? "?job=" + job : location.pathname); } catch (e) { /* only for coming back */ } }
  function ring(P, k) { var f = P.faces[k]; if (f) $("scan").style.cssText = "left:" + f[0] + "%;top:" + f[1] + "%;width:" + f[2] * 1.15 + "%;height:" + f[3] * 1.15 + "%"; }
  function working(P, src, k) { workImg.src = src; workImg.parentNode.style.cssText = "margin:0 auto;aspect-ratio:" + P.w + "/" + P.h + ";width:min(100%, calc(70vh * " + (P.w / P.h).toFixed(4) + "))"; ring(P, k); $("bar").style.width = 0; show("work"); stage(); }
  function ended(P, src, k, people, title, text, free) {
    var f = P.faces[k] || [50, 50], p = $("refused").querySelector("p"); $("refPic").src = src; $("refPic").style.objectPosition = f[0] + "% " + f[1] + "%"; $("refused").querySelector("h2").textContent = title; p.textContent = text + " ";
    if (free) p.appendChild(el("b", null, "You were not charged.")); $("refused").querySelector("ul").hidden = title.indexOf("could not") < 0; $("retry").hidden = !S.photo; S.busy = false; paint(); show("refused"); stage();
  }
  function follow(id, hold, P) {                                // P = the photo on this page, or null when the page was opened again
    var lost = 0, src = P && S.src;
    (function poll() {
      FS.gw("/api/job/" + id).then(function (j) {
        lost = 0; var Q = j.photo; if (!Q) throw new Error("Sign in again to see this swap."); if (!P) { P = Q; src = Q.src; working(P, src, j.face); }
        if (j.status === "done" || j.status === "error") {
          return FS.settle(hold).then(function () {
            S.busy = false; paint();
            if (j.results.length) { keep(j); rail(); open(j, 0); rate(j); FS.track("faceswap_pro_result", { results: j.results.length }); usedUp(); return; }
            if (j.refused) return ended(P, src, j.face, j.people, j.people > 1 ? "These faces could not be swapped" : "This face could not be swapped", "The new face did not come through clearly enough, so we stopped.", true);
            ended(P, src, j.face, j.people, "The swap did not finish", j.error || "Something went wrong on our side.", true);
          });
        }
        var total = j.n * j.people, wait = j.status === "queued";
        if (wait) { $("workText").textContent = "In line"; $("workTime").textContent = j.ahead ? count(j.ahead, "swap") + " before yours" : "Yours is next"; }
        else if (j.wake) { $("workText").textContent = "Starting the model"; $("workTime").textContent = "It sleeps when nobody uses it. This usually takes about a minute."; }
        else {
          ring(P, j.face); var p = (j.done + Math.min(.95, Math.max(0, j.elapsed - j.step_at) / STEP)) / total, t = [];
          $("bar").style.width = p * 100 + "%"; if (j.n > 1) t.push("Result " + j.take + " of " + j.n); if (P.faces.length > 1) t.push((t.length ? "person " : "Person ") + (j.face + 1));
          $("workText").textContent = t.length ? t.join(", ") : "Building the new face"; $("workTime").textContent = "About " + Math.max(1, Math.round((1 - p) * total * STEP)) + " s left";
        }
        setTimeout(poll, wait ? 2000 : 1000);
      }).catch(function (e) {
        if ((e.status === 0 || e.status >= 500) && ++lost < 12) return setTimeout(poll, 2500);
        FS.settle(hold); address(null);
        if (P) ended(P, src, 0, 1, "We lost sight of this swap", e.status === 404 ? "Please swap again. Credits for a swap that did not finish are given back." : e.message + " If it was made, it is under Recent."); else { S.busy = false; show("live"); paint(); }
      });
    })();
  }
  function keep(j) { j.got = Date.now(); history = [j].concat(history.filter(function (x) { return x.id !== j.id; })); }
  function facesOf(j) { return j.map.map(function (m) { return j.photo.faces[m.face]; }); }
  function view(j, k) {                                         // src links are for showing; px links can be read by the page, for the brush and for saving
    var P = j.photo; j.edits = j.edits || {};
    return { orig: P.src, mark: j.px, result: j.results[k].src, px: j.results[k].px, w: P.w, h: P.h, faces: facesOf(j), names: j.map.map(function (m) { return m.face + 1; }), edit: j.edits[k] = j.edits[k] || {},
      onEdit: function (on) { var b = $("takes").children[k]; if (now.job === j && b) b.lastChild.textContent = k + 1 + (on ? " edited" : ""); } };
  }
  function open(j, k) {
    if (Date.now() - j.got > 5 * 3600 * 1000 && !j.edits) {     // the links of a page left open for long have ended
      return FS.gw("/api/job/" + j.id).then(function (n) { keep(n); open(n, k); }, function (e) { S.error = e.message; show("live"); paint(); });
    }
    var P = j.photo, F = facesOf(j), lo = function (a, i) { return Math.min.apply(null, F.map(function (f) { return f[a] - f[i] / 2; })); }, hi = function (a, i) { return Math.max.apply(null, F.map(function (f) { return f[a] + f[i] / 2; })); }, all = [(lo(0, 2) + hi(0, 2)) / 2, (lo(1, 3) + hi(1, 3)) / 2, hi(0, 2) - lo(0, 2), hi(1, 3) - lo(1, 3)];
    now = { job: j, k: k }; show("result"); stage(); address(j.id); FSResult($("resCompare"), view(j, k));
    $("takes").innerHTML = ""; j.results.forEach(function (t, i) {
      var b = el("button", i === k ? "on" : ""), E = j.edits[i], m = E && E.ops ? E.ops.length : 0; b.type = "button"; b.setAttribute("aria-label", "Result " + (i + 1)); b.appendChild(crop(el("div"), P, all, t.src, F.length > 1 ? 85 : 55));
      b.appendChild(el("span", null, i + 1 + (m && E.ops[m - 1] !== "clear" ? " edited" : ""))); b.addEventListener("click", function () { open(j, i); }); $("takes").appendChild(b);
    });
    var n = j.results.length, others = P.faces.length > j.map.length; $("resNote").textContent = (n > 1 ? n + " takes of the same swap. Keep the one you like." : others ? "Everyone else is unchanged." : "") + (j.seconds ? " Took " + Math.round(j.seconds) + " s." : "") + (j.error ? " It stopped early: " + j.error : "");
    var old = document.querySelector(".pairs"), box = el("div", "pairs"); if (old) old.remove();
    j.map.forEach(function (m) { var here = (j.swapped[k] || []).indexOf(m.face) >= 0, p = el("div", "pair" + (here ? "" : " no")); p.appendChild(crop(el("span", "crop"), P, P.faces[m.face], P.src, 80)); p.appendChild(el("span", null, "→")); p.appendChild(img(m.ref, "New face")); p.appendChild(el("span", null, (P.faces.length > 1 ? "Person " + (m.face + 1) : "New face") + (here ? "" : " did not change here, not charged"))); box.appendChild(p); });
    $("takes").parentNode.insertBefore(box, $("takes").nextSibling); $("rating").hidden = !S.rated || S.rated !== j.id; $("fix").hidden = !window.npHandoff; after();
  }
  function clock(t) { var d = new Date(t * 1000); return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
  function rail() {
    $("railNote").textContent = history.length ? "Kept for a day. Click one to see it again." : FS.signed ? "Swaps you make here show up here for a day." : "Sign in to see the swaps you make here."; $("rail").innerHTML = "";
    history.forEach(function (j) { var b = el("button", "rail-item"); b.type = "button"; b.appendChild(img(j.results[0].src, "")); b.appendChild(el("span", null, clock(j.at) + ", " + count(j.results.length, "result"))); b.addEventListener("click", function () { if (!S.busy) open(j, 0); }); $("rail").appendChild(b); });
  }
  function rate(j) { S.rated = j.id; $("rating").hidden = false; if (window.npResultFeedback) window.npResultFeedback($("rating"), { service: "faceswap-pro", job: j.id, kind: "photo", watermark: !!j.watermarked, detail: { people: j.people, variations: j.n } }); }
  function usedUp() {
    if (FS.credits != null && FS.credits < PRICE) FS.topUp($("used"), "/credits?pack=starter&from=fsp_done", "You have " + count(FS.credits, "credit") + " left. Another face swap costs " + PRICE + "."); else $("used").hidden = true;
    after();
  }
  // Under a result (as on HeadSwap Pro): what a free result is missing and where to go next. A video clip in Fast starts at 25 credits.
  var VIDEO_MIN = 25;
  function after() {
    var j = now && now.job, video = !!j && FS.credits != null && FS.credits >= VIDEO_MIN;
    $("wmRes").hidden = !(j && j.watermarked); $("hairNudge").hidden = !j;
    $("videoNudge").hidden = !video; if (video) $("videoNudgeCredits").textContent = "You have " + FS.credits.toLocaleString("en-US") + " credits, enough for a short clip in Fast mode. ";
    if (j && window.npNextTools) window.npNextTools($("nextTools"), "face", ["video", "head"]);
  }

  $("go").addEventListener("click", start); $("retry").addEventListener("click", function () { if (S.photo && chosen().length && $("rights").checked && !S.busy) start(); }); $("other").addEventListener("click", function () { clear(); pick.click(); });
  $("download").addEventListener("click", function () {
    if (!now) return; var r = now.job.results[now.k], name = "faceswap-pro-" + (now.k + 1) + ".png", b = this; b.disabled = true; FS.track("faceswap_pro_download");
    FSResult.save(view(now.job, now.k)).then(function (x) { if (!x) return FS.save(r.download); var u = URL.createObjectURL(x); FS.save(u, name); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }, function () { $("resNote").textContent = "The picture could not be saved. Check your connection and try again."; }).then(function () { b.disabled = false; });
  });
  // "Fix a detail": the shown result opens in SpotEdit 2.0 as its photo (np-handoff.js)
  $("fix").addEventListener("click", function () {
    if (!now || !window.npHandoff) return; var v = view(now.job, now.k), b = this, w = window.open("", "_blank"), url = "/image-edit?from=fsp#edit-photo/custom"; b.disabled = true;      // opened on the click itself, so it is not blocked while the result is read
    FSResult.save(v).then(function (x) { return x || fetch(v.px).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); }).then(function (x) { return window.npHandoff.put("spotedit", { photo: new File([x], "faceswap-pro." + (x.type === "image/png" ? "png" : "jpg"), { type: x.type }) }); })
      .then(function () { FS.track("spotedit_nudge_click", { from: "faceswap-pro" }); if (w) w.location.href = url; else location.href = url; }, function () { if (w) w.close(); $("resNote").textContent = "The result could not be opened in SpotEdit. Download it and add it there."; }).then(function () { b.disabled = false; });
  });
  $("again").addEventListener("click", function () {
    if (!now || S.busy) return; var j = now.job, k = now.k, my = ++S.turn, m = FSResult.mask(view(j, k)); S.reading = false; S.sets = [[]]; S.photo = S.file = null; S.src = j.results[k].src; S.finding = true; S.waking = false; S.error = ""; address(null); show("live"); paint(); document.querySelector(".panel").scrollIntoView({ block: "nearest" });
    FS.gw("/api/reuse", { job: j.id, take: k, mask: m || undefined }).then(function (r) { return FS.found(r.id, function (w) { if (my === S.turn && S.waking !== w) { S.waking = w; paint(); } }); })
      .then(function (p) { if (my === S.turn) { S.src = p.src; take(p); } }, function (e) { if (my === S.turn) { S.src = null; S.finding = false; S.error = e.message; paint(); } });
  });

  // ---- examples below the tool; /faceswap-pro has more
  FSDemo.row("demoA", [["five", "ref_japan", 1300, 1200, "Five people, five new faces", "Everyone in the photo gets their own new face.", 8], ["leaf", "ref_womC", 2, 3, "A leaf across the lips", "It stays in front of the new face.", 26], ["t_close3", "ref_eastas", 2, 3, "A face that fills the photo", "No edge at the hairline or the jaw.", 13, ["_a", "_c"]]]);
  FSDemo.row("demoB", [["side03", "ref_b", 2, 3, "Seen from the side", "Made from one photo of the new face.", 20], ["straw", "ref_b", 2, 3, "Loose hair and sunlight", "The strand and the light are from the photo.", 26], ["k", "k_r1", 1300, 1222, "Made from 4 photos of one person", "Two of them from the side, which helps when the head is turned.", 12, ["_in", "_4"]]]);

  // ---- a purchase opens in another tab: on coming back, read the account again so the watermark notes and the credits are current
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible" || !FS.signed || S.busy) return;
    FS.token(true).then(function () { return FS.balance(); }).then(function () { paint(); if (now) after(); }, function () { /* stays as it was */ });
  });

  // ---- opening the page
  paint();
  FS.begin().then(function () {
    paint(); rail(); if (FS.closed || !FS.signed) { if (S.src && !S.photo && !S.finding) paint(); return; }
    var id = new URLSearchParams(location.search).get("job");
    FS.gw("/api/recent").then(function (l) { l.forEach(function (j) { j.got = Date.now(); }); history = history.concat(l.filter(function (j) { return !history.some(function (h) { return h.id === j.id; }); })); rail(); }, function () { /* the list simply stays empty */ });
    if (/^f-[0-9a-f]{32}$/.test(id || "") && !S.busy && !S.src) {
      return FS.gw("/api/job/" + id).then(function (j) {
        if (S.busy || S.src || !j.photo) return;
        if (j.status === "done" && j.results.length) { FS.settle(FS.holdOf(id)); keep(j); rail(); open(j, 0); }
        else if (j.status === "queued" || j.status === "running") { S.busy = true; paint(); follow(id, FS.holdOf(id), null); }
      }, function () { address(null); });
    }
    if (window.npHandoff) return window.npHandoff.take("faceswap").then(function (d) {
      if (!d || S.src) return; return (d.faces && d.faces.length ? FS.faces(d.faces, function () {}) : Promise.resolve({ good: [] })).then(function (r) { if (S.src) return; if (r.good.length) S.sets = [r.good]; if (d.photo) setPhoto(d.photo); else paint(); });
    });
  });
})();
