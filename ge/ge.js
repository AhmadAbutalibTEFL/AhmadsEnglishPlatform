/* =========================================================
   GENERAL ENGLISH: teacher classroom
   Opens only in Ahmed's own (admin) account. Every level reads
   straight from his Mega course folder: the student's book PDF,
   the workbook PDF and the class audio, decrypted in his browser.
   Nothing from the books is stored on the site or in this repo.
   ========================================================= */
(function () {
  "use strict";

  var state = { view: "map", level: 1, session: 0, page: 1, zoom: 100, present: false };
  var access = { state: "checking" };
  var links = { mega: null, loaded: false };
  var levelData = { loading: false, error: null, sessions: null, level: null };
  var sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], wb: null, node: null };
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
        state.view = "session"; state.session = i; state.page = 1;
        sessionData = { loading: false, error: null, doc: null, pageCount: 0, audio: [], wb: null, node: s.node };
        render();
      };
      list.appendChild(card);
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", "ge-note", "Files are read from your Mega folder when you open them. Nothing is copied to the site."));
  }

  /* ---------------- session ---------------- */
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
  function trackLabel(name) {
    var m = /_(\d+)\.(\d+)\.mp3$/i.exec(name);
    return m ? m[1] + "." + m[2] : name.replace(/\.mp3$/i, "");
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
      state.page = 1;
    } catch (e) {
      sessionData.error = "Couldn't read this session from Mega. Check your connection and try again.";
    } finally {
      sessionData.loading = false;
      if (state.view === "session") render();
    }
  }

  function renderSession(wrap) {
    var s = (levelData.sessions || [])[state.session];
    wrap.classList.add("ge-wide");
    wrap.appendChild(topBar(s ? s.name : "Session", levelLabel(state.level), function () {
      state.view = "level"; render();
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

    var zoom = state.zoom || 100;
    var cols = el("div", "ge-lesson");
    var box = el("div", "ge-card ge-pager");
    var tools = el("div", "ge-tools");

    function go(d) {
      var n = state.page + d;
      if (n < 1 || n > sessionData.pageCount) return;
      state.page = n; render();
    }
    function setZoom(v) { state.zoom = Math.min(400, Math.max(100, v)); render(); }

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
        await window.GEMega.renderPage(sessionData.doc, state.page, canvas, Math.round(stage.clientWidth * zoom / 100));
      } catch (e) {
        stage.innerHTML = "";
        var le = el("div", "ge-loaderr");
        le.appendChild(el("b", null, "This page couldn't load."));
        le.appendChild(el("p", null, "Mega didn't send the page. Check your connection and try again."));
        var tb = el("button", "ge-btn ge-small", "Try again");
        tb.type = "button";
        tb.onclick = function () { state.page = state.page; render(); };
        le.appendChild(tb);
        stage.appendChild(le);
      }
    }

    var bar = el("div", "ge-pager-bar");
    var prev = el("button", "ge-btn ge-small", "&larr; Previous");
    prev.type = "button"; prev.disabled = state.page <= 1;
    prev.onclick = function () { go(-1); };
    var counter = el("span", "ge-count", "Page " + state.page + " of " + sessionData.pageCount);
    var next = el("button", "ge-btn ge-small", "Next &rarr;");
    next.type = "button"; next.disabled = state.page >= sessionData.pageCount;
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

    /* side: audio + workbook */
    var side = el("div", "ge-side");
    var au = el("div", "ge-card ge-audiocard");
    au.appendChild(el("p", "ge-kicker", "Audio for this session"));
    var player = el("audio", "ge-audio");
    player.controls = true; player.preload = "none";
    au.appendChild(player);

    var grid = el("div", "ge-tracks");
    au.appendChild(grid);
    var wbGrid = null;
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
    if (!sbTracks.length) au.appendChild(el("p", "ge-note", "No class audio in this folder."));
    sbTracks.forEach(function (t) { addTrack(t, grid); });
    if (wbTracks.length) {
      var det = el("details", "ge-more");
      det.appendChild(el("summary", null, "Workbook audio (" + wbTracks.length + ")"));
      wbGrid = el("div", "ge-tracks");
      wbTracks.forEach(function (t) { addTrack(t, wbGrid); });
      det.appendChild(wbGrid);
      au.appendChild(det);
    }
    side.appendChild(au);

    var hw = el("div", "ge-card");
    hw.appendChild(el("p", "ge-kicker", "Workbook"));
    if (sessionData.wb) {
      var dl = el("button", "ge-btn ge-primary", "Download the workbook PDF");
      dl.type = "button";
      dl.onclick = function () {
        dl.textContent = "Preparing…";
        window.GEMega.downloadBlob(sessionData.wb, (s ? s.name : "workbook") + " - workbook.pdf")
          .finally(function () { dl.textContent = "Download the workbook PDF"; });
      };
      hw.appendChild(dl);
      hw.appendChild(el("p", "ge-note", "The workbook pages for this session. Send the PDF to your students yourself; they never see this page."));
    } else {
      hw.appendChild(el("p", "ge-note", "This folder has no workbook PDF."));
    }
    side.appendChild(hw);
    cols.appendChild(side);
    wrap.appendChild(cols);
    paint();

    if (state.present) {
      var p = el("div", "ge-present");
      var ptop = el("div", "ge-pbar");
      var close = el("button", "ge-btn ge-small", "Close");
      close.type = "button";
      close.onclick = function () { state.present = false; render(); };
      var pprev = el("button", "ge-btn ge-small", "&larr;");
      pprev.type = "button"; pprev.disabled = state.page <= 1;
      pprev.onclick = function () { go(-1); };
      var pnext = el("button", "ge-btn ge-small", "&rarr;");
      pnext.type = "button"; pnext.disabled = state.page >= sessionData.pageCount;
      pnext.onclick = function () { go(1); };
      var pcount = el("span", "ge-count", "Page " + state.page + " of " + sessionData.pageCount);
      ptop.appendChild(close); ptop.appendChild(pprev); ptop.appendChild(pcount); ptop.appendChild(pnext);
      p.appendChild(ptop);

      var pstage = el("div", "ge-pstage");
      var pcanvas = el("canvas", "ge-page");
      pstage.appendChild(pcanvas);
      p.appendChild(pstage);
      (async function () {
        try { await window.GEMega.renderPage(sessionData.doc, state.page, pcanvas, Math.round(pstage.clientWidth * zoom / 100)); } catch (e) {}
      })();

      var pbot = el("div", "ge-pbar ge-pbar-tracks");
      var ptracks = el("div", "ge-tracks");
      sbTracks.forEach(function (t) { addTrack(t, ptracks); });
      pbot.appendChild(ptracks);
      p.appendChild(pbot);
      presentEl = p;
      document.body.appendChild(p);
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
