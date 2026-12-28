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

  var state = { view: "map", unit: 1 };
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
    wrap.innerHTML = "";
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
      card.onclick = function () { state.view = "unit"; state.unit = u.n; render(); };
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

  function renderUnit(wrap) {
    var G = window.GE;
    var u = G.units.filter(function (x) { return x.n === state.unit; })[0];
    if (!u || access.state !== "admin") { state.view = "level"; return render(); }

    wrap.appendChild(topBar(u.unit + " · " + u.title, u.sessions + " · " + u.days, function () {
      state.view = "level"; render();
    }));

    var box = el("div", "ge-card");
    box.appendChild(el("p", "ge-kicker", "Your course folder"));
    if (links.mega) {
      var a = el("a", "ge-btn ge-primary", "Open " + esc(u.folder) + " in Mega");
      a.href = links.mega;
      a.target = "_blank";
      a.rel = "noopener";
      box.appendChild(a);
      box.appendChild(el("p", "ge-note", "Then open: " + esc(folderPath(u))));
    } else {
      box.appendChild(el("p", "ge-p", links.loaded
        ? "The folder link is not set yet in your account."
        : "Loading your folder link..."));
    }
    var files = el("div", "ge-files");
    files.innerHTML =
      '<div class="ge-file"><b>SB.pdf</b><span>Student\'s book pages for this unit</span></div>' +
      '<div class="ge-file"><b>WB.pdf</b><span>Workbook pages, for homework</span></div>' +
      '<div class="ge-file"><b>Audio</b><span>' + u.sbCount + ' class tracks, ' + esc(u.sb) + '</span></div>' +
      (u.wbCount ? '<div class="ge-file"><b>WB Audio</b><span>' + u.wbCount + ' workbook tracks, ' + esc(u.wb) + '</span></div>' : "");
    box.appendChild(files);
    wrap.appendChild(box);

    var plan = el("div", "ge-card");
    plan.appendChild(el("p", "ge-kicker", "What you teach in this unit"));
    u.lessons.forEach(function (l) {
      var row = el("div", "ge-lesson");
      row.innerHTML = '<b>' + esc(l.code) + ' · ' + esc(l.title) + '</b>' +
        '<span><i>Grammar</i> ' + esc(l.grammar) + '</span>' +
        '<span><i>Vocabulary</i> ' + esc(l.vocab) + '</span>' +
        (l.pron && l.pron !== "—" ? '<span><i>Pronunciation</i> ' + esc(l.pron) + '</span>' : "") +
        '<span><i>Skills</i> ' + esc(l.skills) + '</span>';
      plan.appendChild(row);
    });
    wrap.appendChild(plan);

    var hw = el("div", "ge-card");
    hw.appendChild(el("p", "ge-kicker", "Homework"));
    hw.appendChild(el("p", "ge-p", "Set the workbook pages for this unit from WB.pdf in the same folder. The workbook audio is in WB Audio, tracks " + esc(u.wb) + "."));
    wrap.appendChild(hw);

    wrap.appendChild(el("p", "ge-note", "Only your account can open this. Nothing here is copied to the site or to the public repo."));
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
