/*
 * Photos handed from one tool to another on nanopocket.ai, so a button such as "Try a whole head swap" opens the other tool with the same photos
 * already in place instead of asking for them again. The files stay in this browser (IndexedDB, same site), are read once, and are dropped after
 * 30 minutes; nothing is uploaded until the other tool uploads them itself, exactly as if the person had chosen them there.
 *
 *   npHandoff.put("headswap", { photo: File, head: File })   the sending tool, when it shows the button (so the link can be a plain link)
 *   npHandoff.take("headswap").then(function (d) { ... })     the receiving tool, on load: { photo, head } or null
 */
(function () {
  "use strict";
  var DB = "np-handoff", STORE = "h", TTL = 30 * 60 * 1000;

  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no IndexedDB"));
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }

  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), out;
        Promise.resolve(fn(t.objectStore(STORE))).then(function (v) { out = v; });
        t.oncomplete = function () { db.close(); res(out); };
        t.onerror = t.onabort = function () { db.close(); rej(t.error); };
      });
    });
  }

  function req(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }

  window.npHandoff = {
    put: function (name, files) {
      return tx("readwrite", function (s) { return req(s.put({ at: Date.now(), files: files }, name)); }).catch(function () { /* the other tool then just asks for the photos */ });
    },
    take: function (name) {
      return tx("readwrite", function (s) {
        return new Promise(function (res) {
          var g = s.get(name);
          g.onsuccess = function () { var v = g.result; s.delete(name); res(v && Date.now() - v.at < TTL ? v.files : null); };    // deleted in the same callback, while the transaction is open
          g.onerror = function () { res(null); };
        });
      }).catch(function () { return null; });
    },
  };
})();
