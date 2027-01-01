/* =========================================================
   GENERAL ENGLISH: teacher classroom
   Opens only in Ahmed's own (admin) account. Every level reads
   straight from his Mega course folder: the student's book PDF,
   the workbook PDF and the class audio, decrypted in his browser.
   Nothing from the books is stored on the site or in this repo.
   ========================================================= */
(function () {
  "use strict";

  var BUILD = "2027-01-01 · full CDs and full book from Mega";
  var state = { view: "map", level: 1, session: 0, lesson: null, page: 1, zoom: 100, present: false, book: false };
  var access = { state: "checking" };
  var links = { mega: null, loaded: false };
  var levelData = { loading: false, error: null, sessions: null, level: null };
  var sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], wb: null, wbPages: 0, node: null, bookDoc: null, bookPages: 0 };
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
    if (localPreview()) { access.state = "admin"; return; }
    var A = window.PMEAccess;
    if (!A) { access.state = "notadmin"; return; }
    try {
      var s = await A.session();
      if (!s) { access.state = "signedout"; return; }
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
    document.onkeydown = null;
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
        sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], wb: null, node: s.node };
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
  function trackLabel(name) { return trackNo(name) || name.replace(/\.mp3$/i, ""); }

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

  async function loadSession(node) {
    sessionData.loading = true; sessionData.error = null; render();
    try {
      var sb = window.GEMega.findPdf(node, "SB.pdf");
      var wb = window.GEMega.findPdf(node, "WB.pdf");
      sessionData.wb = wb;
      sessionData.audio = collectAudio(node);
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
    try {
      sessionData.bookPages = await window.GEMega.remotePageCount(path);
      sessionData.bookDoc = path;
      state.book = true;
      state.page = 1;
      return true;
    } catch (e) {
      return false;
    } finally {
      state.bookLoading = false;
      render();
    }
  }

  function renderSession(wrap) {
    var s = (levelData.sessions || [])[state.session];
    wrap.classList.add("ge-wide");
    wrap.appendChild(topBar(s ? sessionTitle(s.name) : "Session", levelLabel(state.level) + (s ? " · " + s.name : ""), function () {
      if (state.lesson != null && planForUnit(state.level, s && s.name)) { state.lesson = null; render(); return; }
      state.view = "level"; state.lesson = null; render();
    }));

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

    var zoom = state.zoom || 100;
    function go(d) {
      var n = idx + d;
      if (n < 1 || n > pages.length) return;
      state.page = n; render();
    }
    function setZoom(v) { state.zoom = Math.min(400, Math.max(100, v)); render(); }

    var cols = el("div", "ge-lesson");
    var box = el("div", "ge-card ge-pager");
    var tools = el("div", "ge-tools");
    var zout = el("button", "ge-ic2", "&minus;");
    zout.type = "button"; zout.title = "Smaller"; zout.disabled = zoom <= 100;
    zout.onclick = function () { setZoom(zoom - 25); };
    var zlabel = el("span", "ge-zoom", zoom + "%");
    var zin = el("button", "ge-ic2", "+");
    zin.type = "button"; zin.title = "Bigger"; zin.disabled = zoom >= 400;
    zin.onclick = function () { setZoom(zoom + 25); };
    var fit = el("button", "ge-ic2 ge-fitbtn", "Fit");
    fit.type = "button"; fit.title = "Fit the page to the width";
    fit.onclick = function () { setZoom(100); };
    if (bookPath()) {
      var bk = el("button", "ge-ic2 ge-bookbtn", state.book ? "Lesson" : "Book");
      bk.type = "button";
      bk.title = state.book ? "Back to this lesson's pages" : "Open the full book (grammar and vocabulary banks included)";
      bk.onclick = function () {
        if (state.book) { state.book = false; state.page = 1; render(); return; }
        openBook();
      };
      tools.appendChild(bk);
    }
    var pres = el("button", "ge-btn ge-small ge-presentbtn", "Present");
    pres.type = "button"; pres.title = "Full screen";
    pres.onclick = function () { state.present = true; render(); };
    tools.appendChild(zout); tools.appendChild(zlabel); tools.appendChild(zin);
    tools.appendChild(fit); tools.appendChild(pres);
    box.appendChild(tools);

    var stage = el("div", "ge-stage");
    var canvas = el("canvas", "ge-page");
    canvas.style.width = zoom + "%";
    stage.appendChild(canvas);
    box.appendChild(stage);

    async function paint() {
      try {
        var wpx = Math.round(stage.clientWidth * zoom / 100);
        if (state.book && sessionData.bookDoc) await window.GEMega.renderRemotePage(sessionData.bookDoc, pdfPage, canvas, wpx);
        else await window.GEMega.renderPage(sessionData.doc, pdfPage, canvas, wpx);
      } catch (e) {
        stage.innerHTML = "";
        var le = el("div", "ge-loaderr");
        le.appendChild(el("b", null, "This page couldn't load."));
        le.appendChild(el("p", null, "Mega didn't send the page. Check your connection and try again."));
        var tb = el("button", "ge-btn ge-small", "Try again");
        tb.type = "button";
        tb.onclick = function () { render(); };
        le.appendChild(tb);
        stage.appendChild(le);
      }
    }

    var bar = el("div", "ge-pager-bar");
    var prev = el("button", "ge-btn ge-small", "&larr; Previous");
    prev.type = "button"; prev.disabled = idx <= 1;
    prev.onclick = function () { go(-1); };
    var counter = el("span", "ge-count", (state.book ? "Full book · " : (lesson ? lesson.code + " · " : "")) + "Page " + idx + " of " + pages.length);
    var next = el("button", "ge-btn ge-small", "Next &rarr;");
    next.type = "button"; next.disabled = idx >= pages.length;
    next.onclick = function () { go(1); };
    bar.appendChild(prev); bar.appendChild(counter); bar.appendChild(next);
    box.appendChild(bar);
    cols.appendChild(box);

    document.onkeydown = function (e) {
      if (state.view !== "session") return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape" && state.present) { state.present = false; render(); }
    };

    /* side: audio + homework */
    var side = el("div", "ge-side");
    var au = el("div", "ge-card ge-audiocard");
    au.appendChild(el("p", "ge-kicker", lesson ? "Tracks on these pages" : "Audio for this session"));
    var player = el("audio", "ge-audio");
    player.controls = true; player.preload = "none";
    au.appendChild(player);

    var grid = el("div", "ge-tracks");
    au.appendChild(grid);
    function clearPlaying() {
      Array.prototype.forEach.call(wrap.querySelectorAll(".ge-track"), function (x) { x.classList.remove("is-playing"); });
    }
    function addTrack(t, into) {
      var b = el("button", "ge-track", '<b>' + esc(trackLabel(t.name)) + '</b>');
      b.type = "button";
      b.title = t.name;
      b.onclick = async function () {
        var old = b.innerHTML;
        b.innerHTML = "…";
        try {
          var url = await window.GEMega.audioUrl(t.node, t.node.name);
          player.src = url;
          player.play();
          clearPlaying();
          b.classList.add("is-playing");
        } catch (e) {
          b.innerHTML = "!";
        } finally {
          if (b.innerHTML === "…") b.innerHTML = old;
        }
      };
      into.appendChild(b);
    }

    var sbTracks = sessionData.audio.filter(function (t) { return !t.wb; });
    var wbTracks = sessionData.audio.filter(function (t) { return t.wb; });
    var here = sbTracks, rest = [];
    if (lesson && lesson.tracks && lesson.tracks.length) {
      var wanted = {};
      lesson.tracks.forEach(function (n) { wanted[n] = 1; });
      here = sbTracks.filter(function (t) { return wanted[trackNo(t.name)]; });
      rest = sbTracks.filter(function (t) { return !wanted[trackNo(t.name)]; });
    }
    var haveNow = {};
    sbTracks.forEach(function (t) { haveNow[normTrack(trackNo(t.name))] = 1; });
    var wanted = (lesson && lesson.tracks) ? lesson.tracks : [];
    var missing = [];
    wanted.forEach(function (n) {
      var k = normTrack(n);
      if (!haveNow[k] && missing.indexOf(k) < 0) missing.push(k);
    });
    function addCdTrack(no) {
      var b = el("button", "ge-track ge-fromcd", '<b>' + esc(no) + '</b><i>CD</i>');
      b.type = "button";
      b.title = "This one is not in the session folder; it plays from the full CD";
      b.onclick = async function () {
        var old = b.innerHTML;
        b.innerHTML = "…";
        try {
          var url = await playFromCd(no, false);
          if (!url) { b.innerHTML = "!"; return; }
          player.src = url;
          player.play();
          clearPlaying();
          b.classList.add("is-playing");
        } catch (e) { b.innerHTML = "!"; }
        finally { if (b.innerHTML === "…") b.innerHTML = old; }
      };
      grid.appendChild(b);
    }
    if (!here.length && !missing.length) au.appendChild(el("p", "ge-note", "No class audio in this folder."));
    here.forEach(function (t) { addTrack(t, grid); });
    missing.forEach(addCdTrack);
    if (missing.length) au.appendChild(el("p", "ge-note", missing.length + " of these tracks are not in the session folder; the ones marked CD play from the full class CD."));
    if (rest.length) {
      var det = el("details", "ge-more");
      det.appendChild(el("summary", null, "Other tracks in this session (" + rest.length + ")"));
      var g2 = el("div", "ge-tracks");
      rest.forEach(function (t) { addTrack(t, g2); });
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
    paint();

    if (state.present) {
      var p2 = el("div", "ge-present");
      var ptop = el("div", "ge-pbar");
      var close = el("button", "ge-btn ge-small", "Close");
      close.type = "button";
      close.onclick = function () { state.present = false; render(); };
      var pprev = el("button", "ge-btn ge-small", "&larr;");
      pprev.type = "button"; pprev.disabled = idx <= 1;
      pprev.onclick = function () { go(-1); };
      var pnext = el("button", "ge-btn ge-small", "&rarr;");
      pnext.type = "button"; pnext.disabled = idx >= pages.length;
      pnext.onclick = function () { go(1); };
      var pcount = el("span", "ge-count", "Page " + idx + " of " + pages.length);
      ptop.appendChild(close); ptop.appendChild(pprev); ptop.appendChild(pcount); ptop.appendChild(pnext);
      p2.appendChild(ptop);

      var pstage = el("div", "ge-pstage");
      var pcanvas = el("canvas", "ge-page");
      pstage.appendChild(pcanvas);
      p2.appendChild(pstage);
      (async function () {
        try {
          var pw = Math.round(pstage.clientWidth * zoom / 100);
          if (state.book && sessionData.bookDoc) await window.GEMega.renderRemotePage(sessionData.bookDoc, pdfPage, pcanvas, pw);
          else await window.GEMega.renderPage(sessionData.doc, pdfPage, pcanvas, pw);
        } catch (e) {}
      })();

      var pbot = el("div", "ge-pbar ge-pbar-tracks");
      var ptracks = el("div", "ge-tracks");
      here.forEach(function (t) { addTrack(t, ptracks); });
      pbot.appendChild(ptracks);
      p2.appendChild(pbot);
      presentEl = p2;
      document.body.appendChild(p2);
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
