/* =========================================================
   GENERAL ENGLISH: Level 1 classroom
   Opens only in Ahmed's own (admin) account. Each unit points at
   his session folder in his Mega course archive: the student's book
   pages, the workbook pages and the original class audio. No
   publisher file is stored on the site or in this repo; the folder
   link itself is served from private storage to the admin only.
   ========================================================= */
(function () {
  "use strict";

  var state = { view: "map", unit: 1, lesson: 0, page: 0 };
  var access = { state: "checking" };
  var links = { mega: null, loaded: false };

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

  function folderPath(u) {
    return "A1- Levels 1,2&3  ›  1  ›  Sessions  ›  " + u.folder;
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
    if (state.view === "lesson") return renderLesson(wrap);
    if (state.view === "unit") return renderUnit(wrap);
    if (state.view === "level") return renderLevel(wrap);
    return renderMap(wrap);
  }

  function renderMap(wrap) {
    var G = window.GE, c = G.course;
    wrap.appendChild(topBar("General English", "Level 1 · " + c.band, function () {
      if (typeof window.showCourseHub === "function") window.showCourseHub();
    }));

    var hero = el("div", "ge-hero");
    hero.innerHTML =
      '<p class="ge-kicker">General English · teacher view</p>' +
      '<h2>Level 1, straight from your own course folder</h2>' +
      '<p class="ge-lead">Four units, ten sessions, exactly as your Level 1 plan runs them: the student\'s book pages, the workbook pages and the original class audio, opened from your own Mega archive. Nothing from the books is stored on the site.</p>' +
      '<div class="ge-facts"><span><b>' + c.hours + 'h</b> per level</span><span><b>4</b> units</span><span><b>2</b> evaluations</span></div>';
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
      var open = lv.n === 1;
      var card = el("button", "ge-level" + (open ? " is-open" : ""));
      card.type = "button";
      card.innerHTML =
        '<span class="ge-level-n">' + lv.n + '</span>' +
        '<span class="ge-level-body"><b>' + esc(lv.title) + ' · ' + esc(lv.band) + '</b><small>' + esc(lv.focus) + '</small></span>' +
        '<span class="ge-level-tag">' + (open ? "Open" : lv.status === "next" ? "Next" : "Planned") + '</span>';
      card.onclick = function () { if (open) { state.view = "level"; render(); } };
      list.appendChild(card);
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", "ge-note", "This view opens only in your own account. Students never see the book pages or the audio."));
  }

  function renderLevel(wrap) {
    var G = window.GE;
    wrap.appendChild(topBar("Level 1 · A1", G.course.hours + " hours · 10 sessions · 4 units", function () {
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

    var list = el("div", "ge-sessions");
    G.units.forEach(function (u) {
      var card = el("button", "ge-session");
      card.type = "button";
      card.innerHTML =
        '<span class="ge-session-n">' + u.unit.replace("U.", "") + '</span>' +
        '<span class="ge-session-body"><b>' + esc(u.unit) + ' · ' + esc(u.title) + '</b>' +
        '<small>' + esc(u.sessions) + ' · ' + esc(u.days) + '</small>' +
        '<em>' + u.sbCount + ' class tracks · workbook ' + u.wbCount + '</em></span>' +
        '<span class="ge-session-tag">Open</span>';
      card.onclick = function () { state.view = "unit"; state.unit = u.n; state.page = 0; assets = {}; render(); };
      list.appendChild(card);
    });
    G.exams.forEach(function (x) {
      var card = el("div", "ge-session is-exam");
      card.innerHTML =
        '<span class="ge-session-n">' + x.n + '</span>' +
        '<span class="ge-session-body"><b>' + esc(x.title) + '</b><small>' + esc(x.days) + '</small><em>' + esc(x.note) + '</em></span>' +
        '<span class="ge-session-tag">Plan</span>';
      list.appendChild(card);
    });
    wrap.appendChild(list);
  }

  /* ---------------- unit ---------------- */
  var assets = {};        // path -> url, for the unit on screen

  async function loadUnitAssets(u) {
    if (window.GE_ASSET_BASE) return;
    var A = window.PMEAccess;
    if (!A) return;
    var paths = [];
    u.pagesPerLesson.forEach(function (_, i) { paths.push("level1/" + u.lessonsDir + "/homework/hw-" + (i + 1) + ".pdf"); });
    var total = u.pagesPerLesson.reduce(function (a, b) { return a + b; }, 0);
    for (var p = 1; p <= total; p++) paths.push("level1/" + u.lessonsDir + "/pages/p-" + p + ".jpg");
    u.tracks.forEach(function (t) { paths.push("level1/" + u.lessonsDir + "/audio/" + t.f); });
    try {
      var r = await A.sb.storage.from("ge-content").createSignedUrls(paths, 6 * 3600);
      if (r.error) return;
      (r.data || []).forEach(function (x) { if (x.signedUrl) assets[x.path] = x.signedUrl; });
    } catch (e) {}
  }

  function assetUrl(path) {
    if (window.GE_ASSET_BASE) return window.GE_ASSET_BASE + path;
    return assets[path] || null;
  }

  function pageList(u, lessonIndex) {
    var start = 0;
    for (var i = 0; i < lessonIndex; i++) start += u.pagesPerLesson[i];
    var out = [];
    for (var j = 0; j < u.pagesPerLesson[lessonIndex]; j++) out.push(start + j + 1);
    return out;
  }

  function renderUnit(wrap) {
    var G = window.GE;
    var u = G.units.filter(function (x) { return x.n === state.unit; })[0];
    if (!u || access.state !== "admin") { state.view = "level"; return render(); }

    wrap.appendChild(topBar(u.unit + " · " + u.title, u.sessions + " · " + u.days, function () {
      state.view = "level"; render();
    }));

    var head = el("div", "ge-card");
    head.appendChild(el("p", "ge-kicker", "Lessons"));
    u.lessons.forEach(function (l, i) {
      var b = el("button", "ge-lesson-btn");
      b.type = "button";
      var pg = pageList(u, i);
      b.innerHTML = '<b>' + esc(l.code) + ' · ' + esc(l.title) + '</b>' +
        '<small>' + pg.length + ' pages · ' + esc(l.grammar) + '</small>';
      b.onclick = function () { state.view = "lesson"; state.lesson = i; state.page = 0; assets = {}; render(); };
      head.appendChild(b);
    });
    wrap.appendChild(head);

    if (links.mega) {
      var box = el("div", "ge-card");
      box.appendChild(el("p", "ge-kicker", "The whole unit"));
      var a = el("a", "ge-btn", "Open " + esc(u.folder) + " in Mega");
      a.href = links.mega; a.target = "_blank"; a.rel = "noopener";
      box.appendChild(a);
      box.appendChild(el("p", "ge-note", "SB.pdf, WB.pdf, " + u.sbCount + " class tracks and " + u.wbCount + " workbook tracks."));
      wrap.appendChild(box);
    }
    wrap.appendChild(el("p", "ge-note", "Only your account can open this. Nothing here is copied to the site or the public repo."));
  }

  /* ---------------- lesson ---------------- */
  var presentEl = null;

  function lessonTracks(u, pages) {
    var sb = u.tracks.filter(function (t) { return !t.wb; });
    var here = sb.filter(function (t) { return t.p && pages.indexOf(t.p) > -1; });
    var rest = sb.filter(function (t) { return !(t.p && pages.indexOf(t.p) > -1); });
    if (!here.length) { here = sb; rest = []; }
    return { here: here, rest: rest, wb: u.tracks.filter(function (t) { return t.wb; }) };
  }

  function loadError(stage, retry) {
    stage.innerHTML = "";
    var box = el("div", "ge-loaderr");
    box.appendChild(el("b", null, "This page couldn't load."));
    box.appendChild(el("p", null, "The file is in your storage but the browser didn't get it. Check your connection and try again."));
    var b = el("button", "ge-btn ge-small", "Try again");
    b.type = "button";
    b.onclick = retry;
    box.appendChild(b);
    stage.appendChild(box);
  }

  function renderLesson(wrap) {
    var G = window.GE;
    var u = G.units.filter(function (x) { return x.n === state.unit; })[0];
    if (!u || access.state !== "admin") { state.view = "level"; return render(); }
    var li = state.lesson || 0;
    var l = u.lessons[li];
    var pages = pageList(u, li);
    var zoom = state.zoom || 100;

    wrap.classList.add("ge-wide");
    wrap.appendChild(topBar(l.code + " · " + l.title, u.unit + " · " + u.sessions, function () {
      state.view = "unit"; render();
    }));

    if (!Object.keys(assets).length && !window.GE_ASSET_BASE) {
      loadUnitAssets(u).then(function () { render(); });
    }

    var idx = Math.min(state.page || 0, pages.length - 1);
    state.page = idx;
    var tracks = lessonTracks(u, pages);
    var pagePath = "level1/" + u.lessonsDir + "/pages/p-" + pages[idx] + ".jpg";

    function go(d) {
      var n = idx + d;
      if (n < 0 || n > pages.length - 1) return;
      state.page = n; render();
    }
    function setZoom(v) { state.zoom = Math.min(400, Math.max(100, v)); render(); }

    var cols = el("div", "ge-lesson");

    /* ---- page column ---- */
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
    var pres = el("button", "ge-btn ge-small ge-presentbtn", "Present");
    pres.type = "button"; pres.title = "Full screen";
    pres.onclick = function () { state.present = true; render(); };

    tools.appendChild(zout); tools.appendChild(zlabel); tools.appendChild(zin);
    tools.appendChild(fit); tools.appendChild(pres);
    box.appendChild(tools);

    var stage = el("div", "ge-stage");
    function paint() {
      var src = assetUrl(pagePath);
      stage.innerHTML = "";
      if (!src) { loadError(stage, paint); return; }
      var img = el("img", "ge-page");
      img.alt = "Student's book page " + (idx + 1) + " of " + pages.length;
      img.style.width = zoom + "%";
      img.onerror = function () { loadError(stage, paint); };
      img.src = src;
      stage.appendChild(img);
    }
    paint();
    box.appendChild(stage);

    var bar = el("div", "ge-pager-bar");
    var prev = el("button", "ge-btn ge-small", "&larr; Previous");
    prev.type = "button"; prev.disabled = idx === 0;
    prev.onclick = function () { go(-1); };
    var counter = el("span", "ge-count", "Page " + (idx + 1) + " of " + pages.length + " in this lesson");
    var next = el("button", "ge-btn ge-small", "Next &rarr;");
    next.type = "button"; next.disabled = idx === pages.length - 1;
    next.onclick = function () { go(1); };
    bar.appendChild(prev); bar.appendChild(counter); bar.appendChild(next);
    box.appendChild(bar);
    cols.appendChild(box);

    document.onkeydown = function (e) {
      if (state.view !== "lesson") return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape" && state.present) { state.present = false; render(); }
    };

    /* ---- side column ---- */
    var side = el("div", "ge-side");
    var au = el("div", "ge-card ge-audiocard");
    au.appendChild(el("p", "ge-kicker", "Tracks on these pages"));
    var player = el("audio", "ge-audio");
    player.controls = true;
    player.preload = "metadata";
    au.appendChild(player);

    function playTrack(t) {
      var url = assetUrl("level1/" + u.lessonsDir + "/audio/" + t.f);
      if (!url) return;
      player.src = url;
      player.play();
    }
    function clearPlaying() {
      Array.prototype.forEach.call(wrap.querySelectorAll(".ge-track"), function (x) { x.classList.remove("is-playing"); });
    }
    function addTrack(t, into) {
      var b = el("button", "ge-track", '<b>' + esc(t.t) + '</b>');
      b.type = "button";
      b.title = t.f;
      b.onclick = function () {
        clearPlaying();
        b.classList.add("is-playing");
        playTrack(t);
      };
      into.appendChild(b);
    }

    var grid = el("div", "ge-tracks");
    au.appendChild(grid);
    tracks.here.forEach(function (t) { addTrack(t, grid); });
    if (tracks.rest.length) {
      var det = el("details", "ge-more");
      det.appendChild(el("summary", null, "Other tracks in this unit (" + tracks.rest.length + ")"));
      var g2 = el("div", "ge-tracks");
      tracks.rest.forEach(function (t) { addTrack(t, g2); });
      det.appendChild(g2);
      au.appendChild(det);
    }
    if (tracks.wb.length) {
      var det2 = el("details", "ge-more");
      det2.appendChild(el("summary", null, "Workbook audio (" + tracks.wb.length + ")"));
      var g3 = el("div", "ge-tracks");
      tracks.wb.forEach(function (t) { addTrack(t, g3); });
      det2.appendChild(g3);
      au.appendChild(det2);
    }
    /* show a real duration before anything is tapped */
    var first = tracks.here[0] || u.tracks[0];
    var firstUrl = first ? assetUrl("level1/" + u.lessonsDir + "/audio/" + first.f) : null;
    if (firstUrl) player.src = firstUrl;
    side.appendChild(au);

    var hw = el("div", "ge-card");
    hw.appendChild(el("p", "ge-kicker", "Homework"));
    var h = u.homework[li];
    var hurl = assetUrl("level1/" + u.lessonsDir + "/homework/" + h.file);
    var dl = el("a", "ge-btn ge-primary", "Download the workbook PDF");
    if (hurl) { dl.href = hurl; dl.setAttribute("download", u.lessonsDir + "-" + l.code + "-homework.pdf"); }
    else { dl.href = "#"; dl.onclick = function (e) { e.preventDefault(); }; }
    hw.appendChild(dl);
    hw.appendChild(el("p", "ge-note", "The workbook pages for this lesson. Send the PDF to your students yourself; they never see this page."));
    side.appendChild(hw);

    cols.appendChild(side);
    wrap.appendChild(cols);

    /* ---- present mode ---- */
    if (state.present) {
      var p = el("div", "ge-present");
      var ptop = el("div", "ge-pbar");
      var close = el("button", "ge-btn ge-small", "Close");
      close.type = "button";
      close.onclick = function () { state.present = false; render(); };
      var pprev = el("button", "ge-btn ge-small", "&larr;");
      pprev.type = "button"; pprev.disabled = idx === 0;
      pprev.onclick = function () { go(-1); };
      var pnext = el("button", "ge-btn ge-small", "&rarr;");
      pnext.type = "button"; pnext.disabled = idx === pages.length - 1;
      pnext.onclick = function () { go(1); };
      var pcount = el("span", "ge-count", "Page " + (idx + 1) + " of " + pages.length);
      ptop.appendChild(close); ptop.appendChild(pprev); ptop.appendChild(pcount); ptop.appendChild(pnext);
      var pzout = el("button", "ge-ic2", "&minus;");
      pzout.type = "button"; pzout.onclick = function () { setZoom(zoom - 25); };
      var pzin = el("button", "ge-ic2", "+");
      pzin.type = "button"; pzin.onclick = function () { setZoom(zoom + 25); };
      ptop.appendChild(pzout); ptop.appendChild(pzin);
      p.appendChild(ptop);

      var pstage = el("div", "ge-pstage");
      var psrc = assetUrl(pagePath);
      if (psrc) {
        var pimg = el("img", "ge-page");
        pimg.style.width = zoom + "%";
        pimg.onerror = function () { loadError(pstage, function () { state.present = false; render(); }); };
        pimg.src = psrc;
        pstage.appendChild(pimg);
      } else {
        loadError(pstage, function () { state.present = false; render(); });
      }
      p.appendChild(pstage);

      var pbot = el("div", "ge-pbar ge-pbar-tracks");
      var ptracks = el("div", "ge-tracks");
      tracks.here.forEach(function (t) { addTrack(t, ptracks); });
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
  window.GEApp = { state: state, access: access, links: links };
})();
