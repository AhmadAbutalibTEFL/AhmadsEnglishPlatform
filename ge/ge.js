/* =========================================================
   GENERAL ENGLISH: teacher classroom
   Opens only in Ahmed's own (admin) account. Every level reads
   straight from his Mega course folder: the student's book PDF,
   the workbook PDF and the class audio, decrypted in his browser.
   Nothing from the books is stored on the site or in this repo.
   ========================================================= */
(function () {
  "use strict";

  var BUILD = "2027-01-01 · every track checked, book numbering";
  var state = { view: "map", level: 1, session: 0, lesson: null, page: 1, zoom: 1, fit: null, layer: "mine", present: false, book: false, bookLoading: false, userId: null };
  var mainReader = null, presentReader = null;
  var access = { state: "checking" };
  var links = { mega: null, loaded: false };
  var levelData = { loading: false, error: null, sessions: null, level: null };
  var sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], cdTracks: null, wb: null, wbPages: 0, node: null, bookDoc: null, bookPages: 0 };
  var presentEl = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function levelByN(n) {
    var L = (window.GE && window.GE.levels) || [];
    for (var i = 0; i < L.length; i++) if (L[i].n === n) return L[i];
    return null;
  }
  function levelLabel(n) {
    var l = levelByN(n);
    return l ? l.title + " · " + l.band : "Level " + n;
  }

  function localPreview() {
    var h = location.hostname;
    return (h === "localhost" || h === "127.0.0.1") && /(\?|&)ge=open/.test(location.search);
  }
  async function checkAccess() {
    if (localPreview()) { access.state = "admin"; state.userId = "local"; return; }
    var A = window.PMEAccess;
    if (!A) { access.state = "notadmin"; return; }
    try {
      var s = await A.session();
      if (!s) { access.state = "signedout"; return; }
      state.userId = (s.user && s.user.id) || null;
      var r = await A.sb.rpc("is_admin");
      access.state = r.data === true ? "admin" : "notadmin";
    } catch (e) { access.state = "notadmin"; }
  }

  /* The Mega folder link lives in private storage, not in this file. */
  async function loadLinks() {
    if (access.state !== "admin") return;
    if (window.GE_LINKS) { links.mega = window.GE_LINKS.mega || null; links.loaded = true; return; }
    var A = window.PMEAccess;
    if (!A) return;
    try {
      var s = await A.sb.storage.from("ge-content").createSignedUrl("classroom/links.json", 3600);
      if (s.error || !s.data) return;
      var resp = await fetch(s.data.signedUrl, { cache: "no-store" });
      if (!resp.ok) return;
      var data = await resp.json();
      links.mega = data.mega || null;
      links.loaded = true;
    } catch (e) {}
  }

  function topBar(title, sub, backFn) {
    var bar = el("div", "ge-top");
    var back = el("button", "ge-ic", "&larr;");
    back.type = "button";
    back.setAttribute("aria-label", "Back");
    back.onclick = backFn;
    var tt = el("div", "ge-tt", "<b>" + esc(title) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : ""));
    bar.appendChild(back); bar.appendChild(tt);
    return bar;
  }

  function render() {
    var wrap = $("ge-app");
    if (!wrap) return;
    if (mainReader) { mainReader.destroy(); mainReader = null; }
    if (presentReader) { presentReader.destroy(); presentReader = null; }
    if (presentEl && presentEl.parentNode) presentEl.parentNode.removeChild(presentEl);
    presentEl = null;
    wrap.innerHTML = "";
    if (state.view === "session") return renderSession(wrap);
    if (state.view === "level") return renderLevel(wrap);
    return renderMap(wrap);
  }

  /* ---------------- map ---------------- */
  function renderMap(wrap) {
    var G = window.GE, c = G.course;
    wrap.appendChild(topBar("General English", "Every level in your own course folder", function () {
      if (typeof window.showCourseHub === "function") window.showCourseHub();
    }));

    var hero = el("div", "ge-hero");
    hero.innerHTML =
      '<p class="ge-kicker">General English · teacher view</p>' +
      '<h2>Your books, straight from your own folder</h2>' +
      '<p class="ge-lead">Each level opens the student\'s book pages, the workbook pages and the original class audio from your Mega archive. Nothing from the books is stored on the site, and students never see any of it.</p>' +
      '<div class="ge-facts"><span><b>9</b> levels ready</span><span><b>0</b> files stored</span><span><b>1</b> folder</span></div>';
    wrap.appendChild(hero);

    var ladder = el("div", "ge-ladder");
    G.bands.forEach(function (b) {
      var row = el("div", "ge-band" + (b.band === "A1" ? " is-now" : ""));
      row.innerHTML = '<b>' + esc(b.band) + '</b><span class="ge-band-lv">Levels ' + esc(b.levels) + '</span><span class="ge-band-note">' + esc(b.note) + '</span>';
      ladder.appendChild(row);
    });
    wrap.appendChild(ladder);

    wrap.appendChild(el("h3", "ge-h3", "Levels"));
    var list = el("div", "ge-levels");
    G.levels.forEach(function (lv) {
      var open = lv.status === "open";
      var card = el("button", "ge-level" + (open ? " is-open" : ""));
      card.type = "button";
      card.innerHTML =
        '<span class="ge-level-n">' + lv.n + '</span>' +
        '<span class="ge-level-body"><b>' + esc(lv.title) + ' · ' + esc(lv.band) + '</b><small>' + esc(lv.focus || "") + '</small></span>' +
        '<span class="ge-level-tag">' + (open ? "Open" : "No material yet") + '</span>';
      card.onclick = function () {
        if (!open) return;
        state.view = "level"; state.level = lv.n; state.session = 0; state.page = 1;
        levelData = { loading: false, error: null, sessions: null, level: lv.n };
        render();
      };
      list.appendChild(card);
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", "ge-note", "This view opens only in your own account. Students never see the book pages or the audio."));
    wrap.appendChild(el("p", "ge-build", "Build " + BUILD));
  }

  /* ---------------- level ---------------- */
  function bandFolder(lv) {
    var b = (window.GE.bands || []).filter(function (x) { return x.band === lv.band; })[0];
    return b && b.folder ? b.folder : null;
  }

  async function loadSessions(lv) {
    levelData.loading = true; levelData.error = null; render();
    try {
      if (!links.mega) { levelData.error = "Your course folder link isn't loaded. Reload the app and try again."; return; }
      var folder = bandFolder(lv);
      if (!folder) { levelData.error = "This level's folder isn't set up."; return; }
      await window.GEMega.connect(links.mega);
      var node = window.GEMega.resolve([folder, String(lv.n), "Sessions"]);
      if (!node) { levelData.error = "Couldn't find Level " + lv.n + " in your folder."; return; }
      var dirs = window.GEMega.list(node).filter(function (c) { return c.directory; });
      function unitOf(name) {
        var m = /U\.(\d+)/i.exec(name);
        return m ? parseInt(m[1], 10) : 999;
      }
      dirs.sort(function (a, b) { return unitOf(a.name) - unitOf(b.name) || a.name.localeCompare(b.name); });
      levelData.sessions = dirs.map(function (d) { return { name: d.name, node: d }; });
      if (!levelData.sessions.length) levelData.error = "This level's folder has no sessions yet.";
    } catch (e) {
      levelData.error = "Mega didn't answer. Check your connection and try again.";
    } finally {
      levelData.loading = false;
      if (state.view === "level") render();
    }
  }

  function renderLevel(wrap) {
    var lv = levelByN(state.level);
    wrap.appendChild(topBar(levelLabel(state.level), "Sessions in your folder", function () {
      state.view = "map"; render();
    }));

    if (access.state !== "admin") {
      var lc = el("div", "ge-lock");
      lc.innerHTML = '<b>This is the teacher view.</b><p>' +
        (access.state === "signedout"
          ? "Sign in with your own Google account to open your course folder."
          : access.state === "checking" ? "Checking your account..." : "This section opens only in the administrator's account.") +
        '</p>' + (access.state === "signedout" ? '<a class="ge-btn ge-primary" href="account.html">Sign in</a>' : "");
      wrap.appendChild(lc);
      return;
    }

    if (!levelData.sessions && !levelData.loading && !levelData.error && lv) loadSessions(lv);

    if (levelData.loading) {
      wrap.appendChild(el("div", "ge-card ge-wait", "<b>Opening your folder…</b><p>Reading Level " + state.level + " from Mega. This takes a few seconds the first time.</p>"));
      return;
    }
    if (levelData.error) {
      var eb = el("div", "ge-card ge-wait");
      eb.appendChild(el("b", null, "Couldn't open this level"));
      eb.appendChild(el("p", null, esc(levelData.error)));
      var rb = el("button", "ge-btn ge-small", "Try again");
      rb.type = "button";
      rb.onclick = function () { levelData.sessions = null; levelData.error = null; render(); };
      eb.appendChild(rb);
      wrap.appendChild(eb);
      return;
    }

    var list = el("div", "ge-sessions");
    (levelData.sessions || []).forEach(function (s, i) {
      var kids = window.GEMega.list(s.node);
      var hasSB = kids.some(function (k) { return /^SB\.pdf$/i.test(k.name); });
      var hasWB = kids.some(function (k) { return /^WB\.pdf$/i.test(k.name); });
      var audio = kids.filter(function (k) { return k.directory && /audio/i.test(k.name); })
        .reduce(function (n, d) { return n + window.GEMega.list(d).filter(function (f) { return /\.mp3$/i.test(f.name); }).length; }, 0);
      var card = el("button", "ge-session" + (hasSB ? "" : " is-quiet"));
      card.type = "button";
      card.innerHTML =
        '<span class="ge-session-n">' + (i + 1) + '</span>' +
        '<span class="ge-session-body"><b>' + esc(s.name) + '</b>' +
        '<small>' + (hasSB ? "Book pages" : "No book PDF") + (hasWB ? " · workbook" : "") + (audio ? " · " + audio + " tracks" : "") + '</small></span>' +
        '<span class="ge-session-tag">' + (hasSB ? "Open" : "Files only") + '</span>';
      card.onclick = function () {
        state.view = "session"; state.session = i; state.page = 1; state.lesson = null;
        sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], cdTracks: null, wb: null, node: s.node };
        render();
      };
      list.appendChild(card);
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", "ge-note", "Files are read from your Mega folder when you open them. Nothing is copied to the site."));
  }

  /* ---------------- session / lesson ---------------- */
  function collectAudio(node) {
    var out = [];
    window.GEMega.list(node).forEach(function (d) {
      if (!d.directory) return;
      if (!/audio/i.test(d.name)) return;
      window.GEMega.list(d).filter(function (f) { return /\.mp3$/i.test(f.name); }).forEach(function (f) {
        out.push({ name: f.name, node: f, wb: /wb/i.test(d.name) });
      });
    });
    return out.sort(function (a, b) {
      function num(s) { var m = /_(\d+)\.(\d+)\.mp3$/i.exec(s); return m ? parseInt(m[1], 10) * 1000 + parseInt(m[2], 10) : 0; }
      return num(a.name) - num(b.name);
    });
  }
  function trackNo(name) {
    var m = /_(\d+)\.(\d+)\.mp3$/i.exec(name);
    return m ? m[1] + "." + m[2] : "";
  }
  /* The book prints 6.9, not 6.09: show the numbers the way the pages do. */
  function bookNo(no) {
    var parts = String(no == null ? "" : no).split(".");
    if (parts.length !== 2) return String(no == null ? "" : no);
    var minor = parseInt(parts[1], 10);
    return isNaN(minor) ? String(no) : parts[0] + "." + minor;
  }
  function trackLabel(name) { return bookNo(trackNo(name)) || name.replace(/\.mp3$/i, ""); }
  function unitOfSession(name) {
    var m = /U\.(\d+)/i.exec(name || "");
    return m ? parseInt(m[1], 10) : null;
  }

  /* "Session 1-2- U.1" -> "Unit 1 · Sessions 1-2" */
  function sessionTitle(name) {
    var u = /U\.(\d+)/i.exec(name);
    var rng = /(\d+)\s*[&,\-]\s*(\d+)/.exec(name);
    var one = /Session\s*(\d+)/i.exec(name) || /\bS\.?\s*(\d+)/i.exec(name);
    var title = u ? "Unit " + u[1] : (name || "Session");
    if (rng) title += " · Sessions " + rng[1] + "-" + rng[2];
    else if (one) title += " · Session " + one[1];
    if (/\bPE\b/.test(name)) title += " · Practical English";
    return title;
  }

  function planForUnit(level, folderName) {
    var plans = (window.GE && window.GE.levelPlans) || {};
    var p = plans[level];
    if (!p || !p.units) return null;
    for (var i = 0; i < p.units.length; i++) {
      if (p.units[i].folder === folderName) return p.units[i];
    }
    return null;
  }

  /* Which tracks the full class CD really holds, so the app never offers one that isn't there. */
  function loadCdTracks() {
    var lv = levelByN(state.level);
    var cfg = lv && (window.GE.audioZips || {})[lv.band];
    sessionData.cdTracks = null;
    if (!cfg || !cfg.sb) { sessionData.cdTracks = {}; return; }
    var path = cfg.sb;
    var zipNode = window.GEMega.resolve(path.split("/").filter(Boolean));
    if (!zipNode) { sessionData.cdTracks = {}; return; }
    window.GEMega.zipTrackSet(zipNode, path, false).then(function (set) {
      sessionData.cdTracks = set || {};
    }).catch(function () {
      sessionData.cdTracks = {};
    }).then(function () {
      if (state.view === "session") render();
    });
  }

  async function loadSession(node) {
    sessionData.loading = true; sessionData.error = null; render();
    try {
      var sb = window.GEMega.findPdf(node, "SB.pdf");
      var wb = window.GEMega.findPdf(node, "WB.pdf");
      sessionData.wb = wb;
      sessionData.audio = collectAudio(node);
      loadCdTracks();
      if (!sb) {
        sessionData.error = "This folder has no SB.pdf, so there are no book pages to show. " + (wb ? "The workbook PDF is here and can be downloaded." : "");
        return;
      }
      sessionData.doc = await window.GEMega.pdfDoc(sb, node.name + ":sb");
      sessionData.pageCount = sessionData.doc.numPages;
      if (wb) {
        try { sessionData.wbPages = await window.GEMega.pageCount(wb, node.name + ":wb"); } catch (e) { sessionData.wbPages = 0; }
      }
      state.page = 1;
    } catch (e) {
      sessionData.error = "Couldn't read this session from Mega. Check your connection and try again.";
    } finally {
      sessionData.loading = false;
      if (state.view === "session") render();
    }
  }

  function lessonPageList(plan, sessionName) {
    if (!plan) return null;
    return plan;
  }

  function renderLessonList(wrap, plan, s) {
    var head = el("div", "ge-card");
    head.appendChild(el("p", "ge-kicker", "Lessons in " + (plan.unit || s.name)));
    plan.lessons.forEach(function (l, i) {
      var b = el("button", "ge-lesson-btn");
      b.type = "button";
      var hw = l.pages.length;
      b.innerHTML = '<b>' + esc(l.code) + (l.title ? ' · ' + esc(l.title) : '') + '</b>' +
        '<small>' + hw + ' pages' + (l.grammar ? ' · ' + esc(l.grammar) : '') + (l.tracks && l.tracks.length ? ' · ' + l.tracks.length + ' tracks' : '') + '</small>';
      b.onclick = function () { state.lesson = i; state.page = 1; render(); };
      head.appendChild(b);
    });
    wrap.appendChild(head);

    var all = el("div", "ge-card");
    all.appendChild(el("p", "ge-kicker", "The whole session"));
    var allBtn = el("button", "ge-btn", "Open all " + sessionData.pageCount + " pages at once");
    allBtn.type = "button";
    allBtn.onclick = function () { state.lesson = -1; state.page = 1; render(); };
    all.appendChild(allBtn);
    if (sessionData.wb) {
      var wbBtn = el("button", "ge-btn", "Download the whole workbook PDF");
      wbBtn.type = "button";
      wbBtn.style.marginLeft = "8px";
      wbBtn.onclick = function () {
        wbBtn.textContent = "Preparing…";
        window.GEMega.downloadBlob(sessionData.wb, s.name + " - workbook.pdf")
          .finally(function () { wbBtn.textContent = "Download the whole workbook PDF"; });
      };
      all.appendChild(wbBtn);
    }
    wrap.appendChild(all);
    wrap.appendChild(el("p", "ge-note", "Pages and audio are read from your Mega folder when you open them. Nothing is copied to the site."));
  }

  function normTrack(no) {
    var parts = String(no).split(".");
    return parts[0] + "." + parseInt(parts[1], 10);
  }

  /* A track the session folder does not hold: read it out of the full CD zip. */
  async function playFromCd(no, isWb) {
    var lv = levelByN(state.level);
    var cfg = lv && (window.GE.audioZips || {})[lv.band];
    if (!cfg) return null;
    var path = isWb ? cfg.wb : cfg.sb;
    if (!path) return null;
    var parts = path.split("/").filter(Boolean);
    var zipNode = window.GEMega.resolve(parts);
    if (!zipNode) return null;
    var found = await window.GEMega.findInZip(zipNode, path, no, isWb);
    if (!found) return null;
    return window.GEMega.zipAudioUrl(zipNode, path, found.entry, path + ":" + found.name);
  }

  function bookPath() {
    var lv = levelByN(state.level);
    return lv && (window.GE.bookPdfs || {})[lv.band] || null;
  }

  async function openBook() {
    var path = bookPath();
    if (!path) return false;
    state.bookLoading = true;
    render();
    var t0 = Date.now();
    var tick = setInterval(function () {
      var n = document.querySelector(".ge-prog-secs");
      if (!n) { clearInterval(tick); return; }
      n.textContent = Math.round((Date.now() - t0) / 1000) + "s";
    }, 500);
    try {
      sessionData.bookPages = await window.GEMega.remotePageCount(path);
      sessionData.bookDoc = path;
      state.book = true;
      state.page = 1;
      return true;
    } catch (e) {
      return false;
    } finally {
      clearInterval(tick);
      state.bookLoading = false;
      render();
    }
  }

  function progressCard(label) {
    var c = el("div", "ge-card ge-progress");
    c.appendChild(el("b", null, label));
    var line = el("div", "ge-progline");
    line.appendChild(el("i"));
    c.appendChild(line);
    c.appendChild(el("p", "ge-note", "Reading it from your Mega folder. The first open of the full book takes about 15 seconds; after that pages are instant. "));
    return c;
  }

  function renderSession(wrap) {
    var s = (levelData.sessions || [])[state.session];
    wrap.classList.add("ge-wide");
    wrap.appendChild(topBar(s ? sessionTitle(s.name) : "Session", levelLabel(state.level) + (s ? " · " + s.name : ""), function () {
      if (state.lesson != null && planForUnit(state.level, s && s.name)) { state.lesson = null; render(); return; }
      state.view = "level"; state.lesson = null; render();
    }));

    if (state.bookLoading) { wrap.appendChild(progressCard("Opening the full book")); return; }

    if (!sessionData.doc && !sessionData.loading && !sessionData.error && s) loadSession(s.node);

    if (sessionData.loading) {
      wrap.appendChild(el("div", "ge-card ge-wait", "<b>Opening the book…</b><p>Fetching the pages from your Mega folder. The first page takes a few seconds; after that, turning pages is instant.</p>"));
      return;
    }
    if (sessionData.error) {
      var eb = el("div", "ge-card ge-wait");
      eb.appendChild(el("b", null, "Couldn't open this session"));
      eb.appendChild(el("p", null, esc(sessionData.error)));
      var rb = el("button", "ge-btn ge-small", "Try again");
      rb.type = "button";
      rb.onclick = function () { sessionData.error = null; render(); };
      eb.appendChild(rb);
      if (sessionData.wb) {
        var wbd = el("button", "ge-btn ge-small", "Download the workbook PDF");
        wbd.type = "button";
        wbd.style.marginLeft = "8px";
        wbd.onclick = function () { window.GEMega.downloadBlob(sessionData.wb, (s ? s.name : "workbook") + ".pdf"); };
        eb.appendChild(wbd);
      }
      wrap.appendChild(eb);
      return;
    }

    var plan = planForUnit(state.level, s && s.name);
    if (plan && state.lesson == null) return renderLessonList(wrap, plan, s);

    var lesson = plan && state.lesson >= 0 ? plan.lessons[state.lesson] : null;
    var pages = [];
    if (state.book && sessionData.bookPages) {
      for (var bp = 1; bp <= sessionData.bookPages; bp++) pages.push(bp);
    } else if (lesson) pages = lesson.pages.slice();
    else for (var p = 1; p <= sessionData.pageCount; p++) pages.push(p);
    var idx = Math.min(Math.max(1, state.page || 1), pages.length);
    state.page = idx;
    var pdfPage = pages[idx - 1];

    /* ---------- the reader: one page at a time, like a book ---------- */
    var modeId = state.book ? ("book:" + (bookPath() || "")) : (lesson ? ("lesson:" + lesson.code) : "session");
    var posKey = "ge-pos:" + state.level + ":" + (s ? s.name : "") + ":" + modeId;
    function readPos() { try { return JSON.parse(localStorage.getItem(posKey) || "null"); } catch (e) { return null; } }
    var savePosTimer = null;
    function savePos() {
      clearTimeout(savePosTimer);
      savePosTimer = setTimeout(function () {
        try {
          localStorage.setItem(posKey, JSON.stringify({ page: state.page, zoom: state.zoom, fit: state.fit, layer: state.layer }));
        } catch (e) {}
      }, 400);
    }
    var savedPos = readPos();
    if (savedPos && savedPos.page >= 1 && savedPos.page <= pages.length) {
      idx = savedPos.page; state.page = idx; pdfPage = pages[idx - 1];
      if (savedPos.fit === "page" || savedPos.fit === "width") state.fit = savedPos.fit;
      if (savedPos.zoom >= 1 && savedPos.zoom <= 4) state.zoom = savedPos.zoom;
    }

    if (!window.GEReader || !window.GENotes) {
      var mb = el("div", "ge-card ge-wait");
      mb.appendChild(el("b", null, "The page reader didn't load"));
      mb.appendChild(el("p", null, "Close the app and open it again so it can pick up the new files."));
      wrap.appendChild(mb);
      return;
    }

    var cols = el("div", "ge-lesson");
    var box = el("div", "ge-card ge-pager");
    var stage = el("div", "ge-stage");
    box.appendChild(stage);
    cols.appendChild(box);

    function notesScope() {
      var bookId = state.book ? ("book:" + (bookPath() || "book")) : ("L" + state.level + "/" + (s ? s.name : "session"));
      return window.GENotes.scope(state.userId, bookId);
    }
    var noteApi = {
      get: function (i, layer) { return window.GENotes.page(notesScope(), pages[i], layer); },
      set: function (i, layer, marks) { window.GENotes.setPage(notesScope(), pages[i], layer, marks); }
    };
    function pageLabel(i) {
      return "p. " + pages[i];
    }
    function renderPageAt(i, cssWidth, canvas) {
      var n = pages[i];
      if (state.book && sessionData.bookDoc) return window.GEMega.renderRemotePage(sessionData.bookDoc, n, canvas, cssWidth);
      return window.GEMega.renderPage(sessionData.doc, n, canvas, cssWidth);
    }
    /* contents: jump to a page, the unit's lessons, the full book */
    function openContents() {
      var sh = el("div", "ge-sheet");
      var panel = el("div", "ge-sheet-in");
      function close() { if (sh.parentNode) sh.parentNode.removeChild(sh); }
      sh.onclick = function (e) { if (e.target === sh) close(); };

      panel.appendChild(el("p", "ge-kicker", state.book ? "The full book" : "This session"));
      var jump = el("div", "ge-sheetrow");
      var num = el("input", "ge-sheetnum");
      num.type = "number"; num.min = "1"; num.max = String(pages.length);
      num.value = String(state.page);
      num.setAttribute("aria-label", "Go to page");
      var goB = el("button", "ge-btn ge-small", "Go");
      goB.type = "button";
      goB.onclick = function () {
        var n = parseInt(num.value, 10);
        if (n >= 1 && n <= pages.length) { mainReader.setPage(n); close(); }
      };
      jump.appendChild(num); jump.appendChild(goB);
      panel.appendChild(jump);

      if (plan) {
        panel.appendChild(el("p", "ge-sheetlabel", "Lessons in " + (plan.unit || "this unit")));
        var list = el("div", "ge-sheetlist");
        plan.lessons.forEach(function (l, i) {
          var b = el("button", "ge-sheetitem" + (state.lesson === i ? " is-now" : ""),
            '<b>' + esc(l.code) + '</b><small>' + (l.title ? esc(l.title) + ' \u00b7 ' : '') + l.pages.length + ' pages</small>');
          b.type = "button";
          b.onclick = function () { state.book = false; state.lesson = i; state.page = 1; close(); render(); };
          list.appendChild(b);
        });
        if (state.lesson != null) {
          var all = el("button", "ge-sheetitem" + (state.lesson === -1 ? " is-now" : ""),
            '<b>The whole session</b><small>All ' + sessionData.pageCount + ' pages in order</small>');
          all.type = "button";
          all.onclick = function () { state.book = false; state.lesson = -1; state.page = 1; close(); render(); };
          list.appendChild(all);
        }
        panel.appendChild(list);
      }

      if (bookPath()) {
        var bk = el("button", "ge-sheetwide", state.book
          ? "Back to this lesson's pages"
          : "Open the full book, grammar and vocabulary banks included");
        bk.type = "button";
        bk.onclick = function () {
          close();
          if (state.book) { state.book = false; state.page = 1; render(); return; }
          openBook();
        };
        panel.appendChild(bk);
      }

      panel.appendChild(el("p", "ge-sheetnote",
        "Highlight, pen and notes save on this device, for this account and this book."));

      var closeB = el("button", "ge-btn ge-small ge-sheetclose", "Close");
      closeB.type = "button";
      closeB.onclick = close;
      panel.appendChild(closeB);
      sh.appendChild(panel);
      document.body.appendChild(sh);
    }

    /* side: audio + homework */
    var side = el("div", "ge-side");
    var au = el("div", "ge-card ge-audiocard");
    var kicker = el("p", "ge-kicker", lesson ? "Tracks on these pages" : "Audio for this session");
    au.appendChild(kicker);
    var player = el("audio", "ge-audio");
    player.controls = true; player.preload = "none";
    au.appendChild(player);

    var grid = el("div", "ge-tracks");
    au.appendChild(grid);
    function clearPlaying() {
      Array.prototype.forEach.call(wrap.querySelectorAll(".ge-track"), function (x) { x.classList.remove("is-playing"); });
    }
    function markFailed(b) {
      b.classList.remove("is-loading");
      b.classList.add("is-failed");
      b.title = "That one didn't play. Tap it again.";
      if (!au.querySelector(".ge-audiofail")) {
        au.appendChild(el("p", "ge-note ge-audiofail", "One track didn't play. Tap it again; if it still won't, the file needs a look."));
      }
    }
    function startPlay(url, b) {
      if (!url) { markFailed(b); return; }
      player.src = url;
      var pr = player.play();
      if (pr && pr.catch) pr.catch(function () {});
      clearPlaying();
      b.classList.remove("is-failed");
      b.classList.add("is-playing");
    }
    function addTrack(t, into) {
      var b = el("button", "ge-track", '<b>' + esc(trackLabel(t.name)) + '</b>');
      b.type = "button";
      b.title = t.name;
      b.onclick = async function () {
        b.classList.add("is-loading");
        try { startPlay(await window.GEMega.audioUrl(t.node, t.node.name), b); }
        catch (e) { markFailed(b); }
        finally { b.classList.remove("is-loading"); }
      };
      into.appendChild(b);
    }
    function addCdTrack(no, into) {
      var b = el("button", "ge-track ge-fromcd", '<b>' + esc(bookNo(no)) + '</b><i>CD</i>');
      b.type = "button";
      b.title = "This one is not in the session folder; it plays from the full CD";
      b.onclick = async function () {
        b.classList.add("is-loading");
        try { startPlay(await playFromCd(no, false), b); }
        catch (e) { markFailed(b); }
        finally { b.classList.remove("is-loading"); }
      };
      into.appendChild(b);
    }
    function addGoneTrack(no, into) {
      var chip = el("span", "ge-track ge-nothere", '<b>' + esc(bookNo(no)) + '</b>');
      chip.title = "This track is not in your Mega folder, so there is nothing to play yet.";
      into.appendChild(chip);
    }

    var sbTracks = sessionData.audio.filter(function (t) { return !t.wb; });
    var wbTracks = sessionData.audio.filter(function (t) { return t.wb; });
    var cdSet = sessionData.cdTracks || null;      // { "6.7": 1 } when known, {} when this level has no CD, null while reading it
    var unitNo = unitOfSession(s && s.name);
    var haveNow = {};
    sbTracks.forEach(function (t) { haveNow[normTrack(trackNo(t.name))] = 1; });

    /* Only offer a track that really exists: the session folder first, then the full CD.
       Anything that exists in neither is not audio at all (the old lists picked up
       page numbers and prices), so it is not shown. */
    var shown = {}, rowCd = [], rowGone = [];
    var wanted = (lesson && lesson.tracks) ? lesson.tracks : [];
    wanted.forEach(function (n) {
      var k = normTrack(n);
      if (shown[k]) return;
      shown[k] = 1;
      if (haveNow[k]) return;
      if (cdSet === null) { rowCd.push(k); return; }
      if (cdSet[k]) { rowCd.push(k); return; }
      if (unitNo && parseInt(k, 10) === unitNo) rowGone.push(k);
    });
    var here = (lesson && lesson.tracks && lesson.tracks.length)
      ? sbTracks.filter(function (t) { return shown[normTrack(trackNo(t.name))]; })
      : sbTracks;

    /* Every track this unit has, so nothing is ever out of reach. */
    var unitAll = [];
    if (unitNo) {
      var seenAll = {};
      sbTracks.forEach(function (t) { var k = normTrack(trackNo(t.name)); if (parseInt(k, 10) === unitNo) seenAll[k] = 1; });
      if (cdSet) Object.keys(cdSet).forEach(function (k) { if (parseInt(k, 10) === unitNo) seenAll[k] = 1; });
      unitAll = Object.keys(seenAll).sort(function (a, b) { return parseFloat(a) - parseFloat(b); });
    }
    var restFolder = lesson ? sbTracks.filter(function (t) { return !shown[normTrack(trackNo(t.name))]; }) : [];
    var restCd = unitAll.filter(function (k) { return !shown[k] && !haveNow[k]; });

    var folderByNo = {};
    sbTracks.forEach(function (t) { folderByNo[normTrack(trackNo(t.name))] = t; });
    if (!here.length && !rowCd.length && !rowGone.length && lesson && unitAll.length) {
      /* The book's own track numbers for these pages are not known for this unit,
         so offer the whole unit rather than an empty row. */
      kicker.textContent = "Tracks in Unit " + unitNo;
      unitAll.forEach(function (k) {
        if (folderByNo[k]) addTrack(folderByNo[k], grid); else addCdTrack(k, grid);
      });
      shown = {};
      unitAll.forEach(function (k) { shown[k] = 1; });
      restFolder = [];
      restCd = [];
    } else {
      if (!here.length && !rowCd.length && !rowGone.length) au.appendChild(el("p", "ge-note", "No class audio in this folder."));
      here.forEach(function (t) { addTrack(t, grid); });
      rowCd.forEach(function (k) { addCdTrack(k, grid); });
      rowGone.forEach(function (k) { addGoneTrack(k, grid); });
    }
    if (rowCd.length) au.appendChild(el("p", "ge-note", "The tracks marked CD are not in the session folder; they play from the full class CD in your Mega."));
    if (rowGone.length) au.appendChild(el("p", "ge-note", "The numbers with no CD tag are not in your Mega folder at all, so there is nothing to play yet."));
    if (cdSet === null) au.appendChild(el("p", "ge-note", "Checking the full CD for the rest of these tracks\u2026"));
    var restTotal = restFolder.length + restCd.length;
    if (restTotal) {
      var det = el("details", "ge-more");
      det.appendChild(el("summary", null, lesson
        ? "The rest of Unit " + unitNo + " (" + restTotal + ")"
        : "More tracks from the full CD (" + restTotal + ")"));
      var g2 = el("div", "ge-tracks");
      restFolder.forEach(function (t) { addTrack(t, g2); });
      restCd.forEach(function (k) { addCdTrack(k, g2); });
      det.appendChild(g2);
      au.appendChild(det);
    }
    if (wbTracks.length) {
      var det2 = el("details", "ge-more");
      det2.appendChild(el("summary", null, "Workbook audio (" + wbTracks.length + ")"));
      var g3 = el("div", "ge-tracks");
      wbTracks.forEach(function (t) { addTrack(t, g3); });
      det2.appendChild(g3);
      au.appendChild(det2);
    }
    side.appendChild(au);

    var hw = el("div", "ge-card");
    hw.appendChild(el("p", "ge-kicker", "Homework"));
    if (sessionData.wb) {
      var wbPages = null;
      if (lesson) {
        var per = Math.max(1, Math.ceil((sessionData.wbPages || 2) / plan.lessons.length));
        wbPages = [];
        for (var k = 0; k < per; k++) wbPages.push(state.lesson * per + k + 1);
        wbPages = wbPages.filter(function (n) { return n <= (sessionData.wbPages || 0); });
      }
      var dl = el("button", "ge-btn ge-primary", wbPages && wbPages.length
        ? "Download this lesson's workbook pages (" + wbPages.length + ")"
        : "Download the workbook PDF");
      dl.type = "button";
      dl.onclick = function () {
        var old = dl.textContent;
        dl.textContent = "Preparing…";
        var job = wbPages && wbPages.length
          ? window.GEMega.subsetPdf(sessionData.wb, sessionData.wb.name, wbPages, (s ? s.name : "session") + " - " + lesson.code + " homework.pdf")
          : window.GEMega.downloadBlob(sessionData.wb, (s ? s.name : "session") + " - workbook.pdf");
        Promise.resolve(job).finally(function () { dl.textContent = old; });
      };
      hw.appendChild(dl);
      hw.appendChild(el("p", "ge-note", "The workbook pages for this lesson. Send the PDF to your students yourself; they never see this page."));
    } else {
      hw.appendChild(el("p", "ge-note", "This folder has no workbook PDF."));
    }
    side.appendChild(hw);
    cols.appendChild(side);
    wrap.appendChild(cols);
    mainReader = window.GEReader.mount(stage, {
      pageCount: pages.length,
      index: idx,
      fit: state.fit || undefined,
      zoom: state.zoom || 1,
      layer: state.layer || "mine",
      layers: ["mine", "teacher"],
      pageLabel: pageLabel,
      render: renderPageAt,
      notes: noteApi,
      loadingText: "Reading page " + pages[idx - 1] + " from Mega\u2026",
      onContents: openContents,
      onPresent: function () { state.present = true; render(); },
      onChange: function (st) {
        state.page = st.index; state.zoom = st.zoom; state.fit = st.fit; state.layer = st.layer;
        savePos();
      }
    });

    /* the reader paints its own first page */

    if (state.present) {
      var p2 = el("div", "ge-present");
      var pstage = el("div", "ge-pstage");
      p2.appendChild(pstage);
      var pbot = el("div", "ge-pbar ge-pbar-tracks");
      var ptracks = el("div", "ge-tracks");
      (here.length ? here : sessionData.audio.slice(0, 12)).forEach(function (t) { addTrack(t, ptracks); });
      pbot.appendChild(ptracks);
      p2.appendChild(pbot);
      document.body.appendChild(p2);
      presentEl = p2;
      presentReader = window.GEReader.mount(pstage, {
        pageCount: pages.length,
        index: state.page,
        fit: "page",
        zoom: 1,
        layer: "teacher",
        layers: ["mine", "teacher"],
        present: true,
        pageLabel: pageLabel,
        render: renderPageAt,
        notes: noteApi,
        loadingText: "Reading the page from Mega\u2026",
        onClose: function () { state.present = false; render(); }
      });
    }
  }

  window.showGeneralEnglish = function () {
    if (typeof window.hideAllScreens === "function") window.hideAllScreens();
    var scr = $("ge-screen");
    if (!scr) return;
    scr.style.display = "block";
    state.view = "map";
    var host = $("ge-body");
    if (host) {
      host.innerHTML = "";
      var wrap = el("div", "ge-wrap");
      wrap.id = "ge-app";
      host.appendChild(wrap);
      render();
    }
    checkAccess().then(function () { return loadLinks(); }).then(function () {
      if (state.view !== "map") render();
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
})();
