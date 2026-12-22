/* HEIC photos (iPhones save these) become a JPEG in the page, before they are uploaded: the GPU side does not read HEIC.
   Safari decodes them itself. Other browsers load heic-to (libheif, about 3 MB) the first time such a photo is picked.
   Not heic2any 0.0.4: it cannot read many iPhone 15 Pro photos taken with iOS 18 ("format not supported").
   Used by index.html, group.html and batch.html. The version is pinned; a new one needs its new integrity value. */
(function () {
  "use strict";
  var LIB = "https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js";
  var INTEGRITY = "sha256-meTRImkV21rIcLNwu9CGo0fx8BHQItSPz2vDRccmNLM=";
  var lib = null;
  function load() {
    return lib || (lib = new Promise(function (ok, no) {
      var s = document.createElement("script");
      function fail(why) { lib = null; s.remove(); no(new Error(why)); }      // the next photo tries again
      s.src = LIB; s.integrity = INTEGRITY; s.crossOrigin = "anonymous"; s.async = true;
      s.onload = function () { if (window.HeicTo) ok(); else fail("heic-to did not load"); };
      s.onerror = function () { fail("heic-to could not be fetched"); };
      document.head.appendChild(s);
    }));
  }
  function draw(bmp) {
    var c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
    c.getContext("2d").drawImage(bmp, 0, 0);
    if (bmp.close) bmp.close();
    return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error("the picture could not be encoded")); }, "image/jpeg", 0.92); });
  }
  var last = Promise.resolve();             // one at a time: a large photo needs a few hundred MB while it is read
  window.HS_HEIC = {
    is: function (file) { return /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name || ""); },
    toJpeg: function (file) {
      var job = last.then(function () {
        return createImageBitmap(file).then(draw).catch(function () {          // (not Safari: this browser cannot decode HEIC)
          return load().then(function () { return window.HeicTo({ blob: file, type: "bitmap" }); }).then(draw);
        });
      });
      last = job.catch(function () {});
      return job.then(function (blob) { return new File([blob], (file.name || "photo").replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" }); });
    }
  };
})();
