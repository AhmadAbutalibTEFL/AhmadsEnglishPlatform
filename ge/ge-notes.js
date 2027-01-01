/* =========================================================
 GENERAL ENGLISH: page marks
 Keeps highlights, pen strokes and sticky notes for one reader
 on one book, in this browser, keyed by the signed-in account.
 Nothing is sent anywhere: the books stay on Mega and the marks
 stay on the device they were made on.
 ========================================================= */
window.GENotes = (function () {
  "use strict";

  var PREFIX = "ge-marks-v1:";
  var MAX_BYTES = 3 * 1024 * 1024;   // stop before the browser's own limit

  function blank() { return { v: 1, pages: {} }; }

  function key(scope) { return PREFIX + scope; }

  function read(scope) {
    try {
      var raw = localStorage.getItem(key(scope));
      if (!raw) return blank();
      var db = JSON.parse(raw);
      if (!db || typeof db !== "object" || !db.pages) return blank();
      return db;
    } catch (e) { return blank(); }
  }

  function write(scope, db) {
    try {
      var raw = JSON.stringify(db);
      if (raw.length > MAX_BYTES) return false;
      localStorage.setItem(key(scope), raw);
      return true;
    } catch (e) { return false; }
  }

  function pageMarks(scope, pageNo, layer) {
    var db = read(scope);
    var p = db.pages[String(pageNo)];
    if (!p) return [];
    var list = p[layer || "mine"];
    return Array.isArray(list) ? list.slice() : [];
  }

  function setPageMarks(scope, pageNo, layer, marks) {
    var db = read(scope);
    var k = String(pageNo);
    var p = db.pages[k] || {};
    if (marks && marks.length) p[layer || "mine"] = marks;
    else delete p[layer || "mine"];
    if (Object.keys(p).length) db.pages[k] = p;
    else delete db.pages[k];
    return write(scope, db);
  }

  /* How many pages of this book carry marks, and in which layer. */
  function summary(scope) {
    var db = read(scope);
    var out = { pages: 0, marks: 0, mine: 0, teacher: 0 };
    Object.keys(db.pages).forEach(function (k) {
      var p = db.pages[k] || {};
      var mine = Array.isArray(p.mine) ? p.mine.length : 0;
      var teacher = Array.isArray(p.teacher) ? p.teacher.length : 0;
      if (mine || teacher) out.pages++;
      out.mine += mine; out.teacher += teacher; out.marks += mine + teacher;
    });
    return out;
  }

  function clearPage(scope, pageNo, layer) { return setPageMarks(scope, pageNo, layer, []); }

  function clearBook(scope) {
    try { localStorage.removeItem(key(scope)); return true; } catch (e) { return false; }
  }

  /* Every book this reader has marked, newest scope first is not tracked; the
     reader passes its own scopes, so this only answers "is anything saved". */
  function hasAny() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        if (String(localStorage.key(i)).indexOf(PREFIX) === 0) return true;
      }
    } catch (e) {}
    return false;
  }

  return {
    scope: function (userId, bookId) { return (userId || "anon") + "|" + (bookId || "book"); },
    page: pageMarks,
    setPage: setPageMarks,
    summary: summary,
    clearPage: clearPage,
    clearBook: clearBook,
    hasAny: hasAny
  };
})();
