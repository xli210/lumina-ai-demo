/*
 * Nano FaceSwap Pro: what the tool (tool.js) and Batch (batch.js) share.
 *
 * Two servers are asked. The gateway (FS_CONFIG.api, headswap-gateway/faceswap1/app.py) finds faces and swaps them; this site
 * (/api/faceswap/...) says who is signed in, reserves the credits and charges for what was made. A swap goes:
 *   photos straight to storage -> /api/faceswap/hold -> gateway /api/swap with the ticket -> /api/faceswap/job -> ... -> /settle
 */
window.FS = (function () {
  "use strict";
  var C = window.FS_CONFIG || {}, F = { API: C.api || "", PRICE: C.price || 20, signed: null, paid: null, credits: null, closed: !C.api };
  var LOST = "The connection was lost. Check it and try again.", CLOSED = "FaceSwap Pro is not open yet. Please check back soon.";
  F.$ = function (id) { return document.getElementById(id); };
  F.el = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  F.img = function (src, alt, c) { var i = F.el("img", c); i.src = src; i.alt = alt || ""; return i; };
  F.count = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
  F.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function fail(text, status, body) { var e = new Error(text); e.status = status; e.body = body || {}; e.reason = e.body.reason; return e; }

  // ---------------------------------------------------------------- the two servers
  function answer(r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      if (r.ok) return j;
      throw fail(typeof j.detail === "string" ? j.detail : "Something went wrong (" + r.status + "). Please try again.", r.status, j);
    });
  }
  function site(path, body) {
    return fetch(path, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(answer, function () { throw fail(LOST, 0); });
  }
  // who is signed in, signed by this site for the gateway; read again every five minutes
  var ent = null, entAt = 0, asking = null;
  F.token = function (fresh) {
    if (!fresh && ent !== null && Date.now() - entAt < 3e5) return Promise.resolve(ent);
    if (!asking) asking = fetch("/api/faceswap/token", { credentials: "same-origin", cache: "no-store" }).then(answer, function () { throw fail(LOST, 0); })
      .then(function (j) { ent = j.token || ""; entAt = Date.now(); F.signed = !!ent; F.paid = !!j.paid; asking = null; return ent; }, function (e) { asking = null; throw e; });
    return asking;
  };
  F.gw = function (path, body, extra, again) {
    return F.token().then(function (t) {
      var h = {}, k; if (t) h["X-HS-Entitlement"] = t; if (body) h["Content-Type"] = "application/json"; for (k in extra) h[k] = extra[k];
      return fetch(F.API + path, { method: body ? "POST" : "GET", headers: h, body: body ? JSON.stringify(body) : undefined, cache: "no-store" }).catch(function () { throw fail(LOST, 0); });
    }).then(answer).catch(function (e) {
      if (e.status === 401 && !again) return F.token(true).then(function () { return F.gw(path, body, extra, true); });
      if (e.reason === "not_configured" || (e.status === 404 && e.message === "Not Found")) { F.closed = true; e.message = CLOSED; }
      throw e;
    });
  };
  // for calls that are safe to repeat: a phone's connection drops for a moment. /api/swap is one, its ticket starts one swap only.
  function patient(fn, tries) { return fn().catch(function (e) { if (e.status !== 0 || tries < 2) throw e; return F.sleep(1500).then(function () { return patient(fn, tries - 1); }); }); }

  /** The account's credits as the site just said them, on this page and in the site's top bar. */
  F.has = function (n) {
    if (typeof n !== "number") return;
    F.credits = n; var c = document.querySelector("#npn .npn-credits"); if (c) c.textContent = n.toLocaleString("en-US") + " credits";
  };
  F.balance = function () {
    return fetch("/api/credits/balance", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (b) { F.has(b.available); }, function () { /* the page then just does not name it */ });
  };
  /** Opens the page: is the tool open, who is here, how many credits. */
  F.begin = function () {
    if (F.closed) return Promise.resolve();
    var up = fetch(F.API + "/api/health").then(function (r) { if (r.status === 404) return { configured: false }; return r.ok ? r.json() : {}; }).then(function (j) { if (j.configured === false) F.closed = true; }, function () { /* a hiccup: the first call says so */ });
    return Promise.all([up, F.token().then(function (t) { return t ? F.balance() : null; }).catch(function () { /* asked again by the first call */ })]);
  };
  F.loginUrl = function (up) { return "/auth/" + (up ? "sign-up" : "login") + "?next=" + encodeURIComponent(location.pathname + location.search); };

  // ---------------------------------------------------------------- photos
  // iPhones save photos as HEIC, which only Safari can draw and the model does not read: such a photo becomes a JPEG here, in the page.
  // Safari decodes it itself; other browsers load heic-to (3 MB, only when a HEIC photo is picked). Not heic2any: that one fails on iPhone 15 Pro photos from iOS 18.
  F.ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,.hif"; F.TYPES = "Use JPG, PNG, WebP or HEIC.";
  var MB25 = 25 * 1048576, SENDS = ["image/jpeg", "image/png", "image/webp"];
  var LIB = "https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js", SUM = "sha256-meTRImkV21rIcLNwu9CGo0fx8BHQItSPz2vDRccmNLM=", lib = null;
  function load() {
    return lib || (lib = new Promise(function (ok, no) {
      var s = F.el("script"); s.src = LIB; s.integrity = SUM; s.crossOrigin = "anonymous"; s.onload = function () { ok(); };
      s.onerror = function () { lib = null; s.remove(); no(new Error("The HEIC reader could not be loaded. Check your connection, or save the photo as a JPEG.")); };
      document.head.appendChild(s);
    }));
  }
  // by what is in the file, not its name: a HEIC photo renamed to .jpg is still one
  function isHeic(f) {
    return f.slice(0, 64).arrayBuffer().then(function (b) {
      var t = String.fromCharCode.apply(null, new Uint8Array(b)), n = b.byteLength >= 16 ? new DataView(b).getUint32(0) : 0, k = t.slice(8, n > 16 ? Math.min(n, 64) : 16);
      return t.slice(4, 8) === "ftyp" && /hei[cxms]|hev[cxms]|mif1|msf1/.test(k) && !/avi[fs]/.test(k);
    });
  }
  // a picture as a JPEG of at most `side` px
  function draw(p, side) {
    var w = p.naturalWidth || p.width, h = p.naturalHeight || p.height, k = Math.min(1, side / Math.max(w, h)), c = F.el("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(p, 0, 0, c.width, c.height); if (p.close) p.close();
    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error()); }, "image/jpeg", .95); });
  }
  function named(b, f) { return new File([b], (f.name || "photo").replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" }); }
  function unread() { throw new Error("One file could not be read as a photo. " + F.TYPES); }
  var turn = Promise.resolve();                                 // one conversion at a time: each needs a few hundred MB for a moment
  function convert(job) { var r = turn.then(job); turn = r.catch(function () {}); return r; }
  /** The file as it can be sent: HEIC and other kinds, files over 25 MB and photos over 4096 px become a JPEG of at most 4096 px (the model's own limit). */
  F.usable = function (f) {
    return isHeic(f).then(function (heic) {
      if (heic) return convert(function () {
        return createImageBitmap(f).catch(function () { return load().then(function () { return HeicTo({ blob: f, type: "bitmap" }).catch(function () { throw new Error("This HEIC photo could not be read. Save it as a JPEG and try again."); }); }); })
          .then(function (p) { return draw(p, 4096); });
      }).then(function (b) { return named(b, f); });
      // over 4096 px is only longer to send: the model never uses more, and a huge progressive JPEG is too much for the server
      if (SENDS.indexOf(f.type) >= 0 && f.size <= MB25) return f.size < 15e5 ? f : convert(function () {
        return createImageBitmap(f).then(function (p) { if (Math.max(p.width, p.height) > 4096) return draw(p, 4096).then(function (b) { return named(b, f); }); p.close(); return f; }).catch(function () { return f; });
      });
      return convert(function () { return createImageBitmap(f).then(function (p) { return draw(p, 4096); }).catch(unread); }).then(function (b) { return named(b, f); });
    });
  };
  /** Straight to storage with a one-time link from the gateway -> the photo's key. */
  F.upload = function (f, kind) {
    return patient(function () { return F.gw("/api/upload-url", { kind: kind, content_type: f.type, size: f.size }); }, 3).then(function (u) {
      return patient(function () { return fetch(u.url, { method: "PUT", headers: { "Content-Type": f.type }, body: f }).catch(function () { throw fail("The photo could not be sent. Check your connection and try again.", 0); }); }, 3)
        .then(function (r) { if (!r.ok) throw fail("The photo could not be sent (" + r.status + "). Please try again.", r.status); return u.key; });
    });
  };
  /** A photo of the new face, at most 2048 px: { src, file, up() -> key }. Sent once, when it is first needed. */
  function face(file) {
    return F.usable(file).then(function (f) {
      var url = URL.createObjectURL(f), i = new Image();
      return new Promise(function (ok, no) { i.onload = ok; i.onerror = no; i.src = url; }).then(function () {
        if (Math.max(i.naturalWidth, i.naturalHeight) <= 2048 && f.size < 3e6) return f;
        return draw(i, 2048).then(function (b) { URL.revokeObjectURL(url); url = URL.createObjectURL(b); return named(b, f); });
      }, function () { URL.revokeObjectURL(url); unread(); });
    }).then(function (f) {
      var p = null; return { src: URL.createObjectURL(f), file: f, up: function () { return p || (p = F.upload(f, "face").catch(function (e) { p = null; throw e; })); } };
    });
  }
  /** Several of them: the ones that could be read, and what was wrong with the others. `slow` is called when it takes a moment. */
  F.faces = function (files, slow) {
    var bad = "", t = setTimeout(slow, 400);
    return Promise.all(files.map(function (f) { return face(f).then(function (r) { if (F.signed && !F.closed) r.up().catch(function () { /* tried again at the swap */ }); return r; }, function (e) { bad = bad || e.message; return null; }); }))
      .then(function (a) { clearTimeout(t); return { good: a.filter(Boolean), bad: bad }; });
  };
  /** The faces in a photo the gateway already has -> { id, src, w, h, faces }. note(waking) while it works. */
  F.found = function (id, note) {
    var lost = 0;
    return (function poll() {
      return F.gw("/api/photo/" + id).then(function (j) {
        lost = 0; if (j.status === "done") return { id: id, src: j.src, w: j.w, h: j.h, faces: j.faces };
        if (j.status === "error") throw fail(j.error, 200);
        note(!!j.waking); return F.sleep(700).then(poll);
      }, function (e) { if (e.status !== 0 && e.status < 500 || ++lost > 8) throw e; return F.sleep(1500).then(poll); });
    })();
  };
  F.photo = function (file, note) { return F.upload(file, "photo").then(function (key) { return patient(function () { return F.gw("/api/photo", { key: key }); }, 3); }).then(function (r) { return F.found(r.id, note); }); };
  F.picker = function (id, many, done) {
    var i = F.el("input"); i.type = "file"; i.accept = F.ACCEPT; i.hidden = true; i.multiple = many; i.id = id; document.body.appendChild(i);
    i.addEventListener("change", function () { var f = [].slice.call(i.files); i.value = ""; if (f.length) done(f); }); return i;
  };

  // ---------------------------------------------------------------- one swap: reserve, start, charge
  var open = null;                                              // the reservation of the swap this page is following
  /** o = { photo, people: [{ face, refs: [face()] }], n, kind } -> { job, hold }. note(text) while it waits. */
  F.start = function (o, note) {
    var hold = null, until = Date.now() + 15 * 60 * 1000, faces = o.people.length * o.n;
    function reserve() {                                        // the account's own swaps fill its places: the next one waits here and starts by itself
      return site("/api/faceswap/hold", { people: o.people.length, results: o.n, kind: o.kind || "one" }).catch(function (e) {
        if (e.reason !== "too_many_open" || Date.now() > until) throw e;
        note("Waiting for your other swap to finish"); return F.sleep(4000).then(reserve);
      });
    }
    return Promise.all(o.people.map(function (p) { return Promise.all(p.refs.map(function (r) { return r.up(); })).then(function (k) { return { face: p.face, refs: k }; }); })).then(function (people) {
      return reserve().then(function (h) {
        hold = open = h.hold_id; F.has(h.available); F.paid = !h.watermark;
        return patient(function () { return F.gw("/api/swap", { photo: o.photo, people: people, n: o.n, kind: o.kind || "one" }, { "X-FS-Ticket": h.ticket }); }, 4);
      });
    }).then(function (r) {
      try { sessionStorage.setItem("fsp_hold", JSON.stringify({ job: r.job, hold: hold })); } catch (e) { /* private window */ }
      return patient(function () { return site("/api/faceswap/job", { hold_id: hold, job: r.job }); }, 5).catch(function () { /* the site then gives the credits back */ }).then(function () { return { job: r.job, hold: hold, faces: faces }; });
    }).catch(function (e) { if (hold) F.settle(hold, true); throw e; });
  };
  /** Charge what was swapped, or give it all back: the site asks the gateway how it ended. Safe to repeat. */
  F.settle = function (hold, abandon) {
    var tries = 6;
    if (!hold) return Promise.resolve();
    return (function go() {
      return site("/api/faceswap/settle", abandon ? { hold_id: hold, abandon: true } : { hold_id: hold }).then(function (r) { F.has(r.available); return r.status !== "held"; }, function () { return false; })
        .then(function (done) { if (done) { if (open === hold) open = null; return; } if (--tries) return F.sleep(1500).then(go); });
    })();
  };
  F.holdOf = function (job) { try { var v = JSON.parse(sessionStorage.getItem("fsp_hold") || "null"); return v && v.job === job ? (open = v.hold) : null; } catch (e) { return null; } };
  // closed while a swap runs: asked once more as the page goes ("held" unless it is over); later the site settles it by itself
  addEventListener("pagehide", function () { if (open) try { navigator.sendBeacon("/api/faceswap/settle", new Blob([JSON.stringify({ hold_id: open })], { type: "application/json" })); } catch (e) { /* the site does it later */ } });

  /** The card shown when the credits do not cover a swap (public/out-of-credits.js). */
  F.topUp = function (box, href, lead) {
    box.innerHTML = ""; box.hidden = false;
    if (window.npOutOfCredits) window.npOutOfCredits(box, { href: href || "/credits?pack=starter&from=fsp_low", lead: lead, unitCredits: F.PRICE, unitLabel: "face swaps",
      firstPerks: ["Your face swaps come out with no watermark from then on", "Batch: one new face into up to 20 photos", "Up to 6 swaps at a time instead of 2, and yours go first when it is busy"],
      more: { href: "/facestudio-v", text: "See face swap in video" } });
  };
  /** Saves a link that the storage serves as a download, without leaving the page. */
  F.save = function (url, name) { var a = F.el("a"); a.href = url; if (name) a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); };
  F.track = function (name, data) { if (window.gtag) window.gtag("event", name, data || {}); };
  return F;
})();
