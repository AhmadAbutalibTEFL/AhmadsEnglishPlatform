/* =========================================================
   GENERAL ENGLISH: course map, session player, progress
   Reads window.GE (ge-data.js) and renders into #ge-body.
   Locked with the site's access codes: the first session is a
   free preview, the rest need a code (server decides).
   ========================================================= */
(function () {
  "use strict";

  var KEY = "pme-ge-progress-v1";
  var AUDIO_SESSIONS = { 1:1, 2:1, 3:1, 4:1, 6:1, 7:1, 8:1, 9:1, 10:1 };
  var audioUrls = { 1: "ge/audio/s1.mp3" };   // session 1 is the free showcase: in the repo, open to everyone
  var state = { view: "map", session: 1, step: 0 };
  var access = { state: "checking" };
  var quizRuns = {};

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
  function store() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(obj) { try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {} }
  function done(n) { var d = store(); return !!(d.done && d.done[n]); }
  function markDone(n) { var d = store(); d.done = d.done || {}; d.done[n] = true; d.updated = Date.now(); save(d); }

  /* ---------------- access ---------------- */
  function localPreview() {
    var h = location.hostname;
    return (h === "localhost" || h === "127.0.0.1") && /(\?|&)ge=open/.test(location.search);
  }
  async function checkAccess() {
    if (localPreview()) { access.state = "open"; return; }
    var A = window.PMEAccess;
    if (!A) { access.state = "locked"; return; }
    try {
      var s = await A.session();
      if (!s) { access.state = "signedout"; return; }
      var r = await A.sb.rpc("has_course_access", { p_course: "general" });
      if (r.error) { access.state = "locked"; return; }
      access.state = r.data === true ? "open" : "locked";
    } catch (e) { access.state = "error"; }
  }
  /* Listening tracks live in the private "ge-content" bucket; a student with
     the course code gets short signed URLs. window.GE_AUDIO_BASE is only for
     local testing. */
  async function loadAudio() {
    if (window.GE_AUDIO_BASE) {
      audioUrls = {};
      Object.keys(AUDIO_SESSIONS).forEach(function (n) {
        audioUrls[n] = window.GE_AUDIO_BASE + "s" + n + ".mp3";
      });
      return;
    }
    var A = window.PMEAccess;
    if (!A || access.state !== "open") { audioUrls[1] = "ge/audio/s1.mp3"; return; }
    var names = Object.keys(AUDIO_SESSIONS).map(function (n) { return "level1/s" + n + ".mp3"; });
    try {
      var r = await A.sb.storage.from("ge-content").createSignedUrls(names, 6 * 3600);
      if (r.error) return;
      audioUrls[1] = "ge/audio/s1.mp3";
      (r.data || []).forEach(function (x) {
        var m = /level1\/s(\d+)\.mp3/.exec(x.path || "");
        if (m && x.signedUrl) audioUrls[m[1]] = x.signedUrl;
      });
    } catch (e) {}
  }

  function canOpen(session) {
    if (session.free) return true;
    return access.state === "open";
  }

  /* ---------------- speech ---------------- */
  function speak(lines) {
    if (!window.speechSynthesis) { alert("This browser cannot read the text aloud. Read the script instead."); return; }
    window.speechSynthesis.cancel();
    var list = Array.isArray(lines) ? lines : [{ who: "", line: lines }];
    list.forEach(function (l) {
      var u = new SpeechSynthesisUtterance(l.line);
      u.lang = "en-GB";
      u.rate = 0.9;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    });
  }
  function stopSpeak() { if (window.speechSynthesis) window.speechSynthesis.cancel(); }

  /* ---------------- shell ---------------- */
  function mount() {
    var host = $("ge-body");
    if (!host) return;
    host.innerHTML = "";
    var wrap = el("div", "ge-wrap");
    wrap.id = "ge-app";
    host.appendChild(wrap);
    render();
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
    stopSpeak();
    wrap.innerHTML = "";
    if (state.view === "map") return renderMap(wrap);
    if (state.view === "level") return renderLevel(wrap);
    if (state.view === "session") return renderSession(wrap);
  }

  /* ---------------- map ---------------- */
  function renderMap(wrap) {
    var G = window.GE, c = G.course;
    wrap.appendChild(topBar("General English", c.band + " to B2 · " + G.levels.length + " levels", function () {
      if (typeof window.showCourseHub === "function") window.showCourseHub();
    }));

    var hero = el("div", "ge-hero");
    hero.innerHTML =
      '<p class="ge-kicker">General English</p>' +
      '<h2>From A1 to B2, one level at a time</h2>' +
      '<p class="ge-lead">A full general English course: ' + c.hours + ' hours and 10 sessions per level, with a mid evaluation in session 5 and a final in session 10. Level 1 is open now.</p>' +
      '<div class="ge-facts">' +
        '<span><b>' + c.hours + 'h</b> per level</span>' +
        '<span><b>10</b> sessions</span>' +
        '<span><b>' + c.pass + '%</b> to pass</span>' +
      '</div>';
    wrap.appendChild(hero);

    var ladder = el("div", "ge-ladder");
    G.bands.forEach(function (b) {
      var row = el("div", "ge-band" + (b.band === "A1" ? " is-now" : ""));
      row.innerHTML = '<b>' + esc(b.band) + '</b><span class="ge-band-lv">Levels ' + esc(b.levels) + '</span><span class="ge-band-note">' + esc(b.note) + '</span>';
      ladder.appendChild(row);
    });
    wrap.appendChild(ladder);

    var h = el("h3", "ge-h3", "Levels");
    wrap.appendChild(h);

    var list = el("div", "ge-levels");
    G.levels.forEach(function (lv) {
      var card = el("button", "ge-level" + (lv.status === "open" ? " is-open" : ""));
      card.type = "button";
      card.innerHTML =
        '<span class="ge-level-n">' + lv.n + '</span>' +
        '<span class="ge-level-body"><b>' + esc(lv.title) + ' · ' + esc(lv.band) + '</b>' +
        '<small>' + esc(lv.focus) + '</small></span>' +
        '<span class="ge-level-tag">' + (lv.status === "open" ? "Open" : lv.status === "next" ? "Next" : "Planned") + '</span>';
      card.onclick = function () {
        if (lv.n !== 1) { return; }
        state.view = "level"; render();
      };
      list.appendChild(card);
    });
    wrap.appendChild(list);

    var note = el("p", "ge-note", "Level 1 follows the course plan session by session. Later levels are being written and will open in order.");
    wrap.appendChild(note);
  }

  /* ---------------- level ---------------- */
  function renderLevel(wrap) {
    var G = window.GE;
    wrap.appendChild(topBar("Level 1 · A1", G.course.hours + " hours · 10 sessions", function () {
      state.view = "map"; render();
    }));

    var total = G.sessions.length;
    var doneCount = G.sessions.filter(function (s) { return done(s.n); }).length;
    var bar = el("div", "ge-progress");
    bar.innerHTML = '<div class="ge-bar"><i style="width:' + Math.round(doneCount / total * 100) + '%"></i></div>' +
      '<p class="ge-note">' + doneCount + ' of ' + total + ' sessions finished</p>';
    wrap.appendChild(bar);

    if (access.state !== "open") {
      var lc = el("div", "ge-lock");
      lc.innerHTML = '<b>Session 1 is free. Sessions 2 to 10 need a course code.</b>' +
        '<p>' + (access.state === "signedout" ? "Sign in with Google, then enter the code from your teacher." :
          access.state === "checking" ? "Checking your access..." :
          "Ask your teacher for a code, then enter it on the My access page.") + '</p>' +
        '<a class="ge-btn ge-primary" href="account.html">' + (access.state === "signedout" ? "Sign in and enter a code" : "Enter a code") + '</a>';
      wrap.appendChild(lc);
    }

    var list = el("div", "ge-sessions");
    G.sessions.forEach(function (s) {
      var open = canOpen(s);
      var card = el("button", "ge-session" + (s.exam ? " is-exam" : "") + (open ? "" : " is-locked"));
      card.type = "button";
      var status = done(s.n) ? "Finished" : (open ? (s.free && access.state !== "open" ? "Free" : "Start") : "Locked");
      card.innerHTML =
        '<span class="ge-session-n">' + s.n + '</span>' +
        '<span class="ge-session-body">' +
          '<b>' + esc(s.title) + '</b>' +
          '<small>' + esc(s.focus.grammar) + ' · ' + esc(s.focus.vocab) + '</small>' +
          '<em>' + esc(s.days) + (s.exam ? ' · Evaluation' : '') + '</em>' +
        '</span>' +
        '<span class="ge-session-tag">' + status + '</span>';
      card.onclick = function () {
        if (!open) { return; }
        state.view = "session"; state.session = s.n; state.step = 0; render();
      };
      list.appendChild(card);
    });
    wrap.appendChild(list);
  }

  /* ---------------- session ---------------- */
  function renderSession(wrap) {
    var G = window.GE;
    var s = G.session(state.session);
    if (!s) { state.view = "level"; return render(); }
    if (!canOpen(s)) { state.view = "level"; return render(); }
    var steps = s.steps;
    if (state.step >= steps.length) state.step = steps.length - 1;

    wrap.appendChild(topBar("Session " + s.n + " · " + s.title, s.unit + " · " + s.days, function () {
      state.view = "level"; render();
    }));

    var pct = Math.round(((state.step) / steps.length) * 100);
    var bar = el("div", "ge-progress");
    bar.innerHTML = '<div class="ge-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="ge-chips">' + steps.map(function (st, i) {
        return '<button type="button" class="ge-chip' + (i === state.step ? " on" : "") + '" data-i="' + i + '">' + (i + 1) + '</button>';
      }).join("") + '</div>';
    wrap.appendChild(bar);
    bar.querySelectorAll(".ge-chip").forEach(function (b) {
      b.onclick = function () { state.step = parseInt(b.getAttribute("data-i"), 10); render(); };
    });

    var body = el("div", "ge-step");
    body.appendChild(renderStep(s, steps[state.step]));
    wrap.appendChild(body);

    var nav = el("div", "ge-nav");
    var back = el("button", "ge-btn", "Back");
    back.type = "button";
    back.disabled = state.step === 0;
    back.onclick = function () { if (state.step > 0) { state.step--; render(); } };
    var next = el("button", "ge-btn ge-primary", state.step === steps.length - 1 ? "Finish session" : "Next");
    next.type = "button";
    next.onclick = function () {
      if (state.step === steps.length - 1) {
        markDone(s.n);
        state.view = "level"; render();
      } else { state.step++; render(); }
    };
    nav.appendChild(back); nav.appendChild(next);
    wrap.appendChild(nav);
  }

  /* ---------------- step renderers ---------------- */
  function stepHead(st, kicker) {
    var h = el("div", "ge-step-head");
    h.innerHTML = (kicker ? '<p class="ge-kicker">' + esc(kicker) + '</p>' : "") + '<h3>' + esc(st.title) + '</h3>' + (st.intro ? '<p class="ge-lead">' + esc(st.intro) + '</p>' : "");
    return h;
  }

  function renderStep(s, st) {
    var box = el("div", "ge-card");
    if (st.type === "warmup") {
      box.appendChild(stepHead(st, "Warm up"));
      var ul = el("div", "ge-qa");
      (st.items || []).forEach(function (it) {
        ul.appendChild(el("div", "ge-qa-row", '<b>' + esc(it.q) + '</b><span>' + esc(it.hint) + '</span>'));
      });
      box.appendChild(ul);
      if (st.note) box.appendChild(el("p", "ge-tip", esc(st.note)));
    } else if (st.type === "vocab" || st.type === "checklist") {
      box.appendChild(stepHead(st, st.type === "checklist" ? "Notes" : "Vocabulary"));
      (st.groups || []).forEach(function (g) {
        var grp = el("div", "ge-group");
        grp.appendChild(el("h4", "", esc(g.label)));
        var ul = el("ul", "ge-words");
        (g.words || []).forEach(function (w) { ul.appendChild(el("li", "", esc(w))); });
        grp.appendChild(ul);
        box.appendChild(grp);
      });
      if (st.tip) box.appendChild(el("p", "ge-tip", esc(st.tip)));
    } else if (st.type === "grammar") {
      box.appendChild(stepHead(st, "Grammar"));
      (st.explain || []).forEach(function (p) { box.appendChild(el("p", "ge-p", esc(p))); });
      if (st.table) box.appendChild(table(st.table));
      if (st.examples) {
        var ex = el("div", "ge-examples");
        st.examples.forEach(function (e) { ex.appendChild(el("p", "", esc(e))); });
        box.appendChild(ex);
      }
      if (st.questions) box.appendChild(quickCheck(st.questions));
    } else if (st.type === "pron") {
      box.appendChild(stepHead(st, "Pronunciation"));
      (st.items || []).forEach(function (it) {
        var row = el("div", "ge-pron");
        row.innerHTML = '<b>' + esc(it.sound) + '</b><span class="ge-pron-words">' + esc(it.words.join(" · ")) + '</span><p>' + esc(it.tip) + '</p>';
        box.appendChild(row);
      });
      if (st.drill) {
        var d = el("div", "ge-drill");
        st.drill.forEach(function (line) { d.appendChild(el("p", "", esc(line))); });
        var play = el("button", "ge-btn ge-small", "Listen to the drill");
        play.type = "button";
        play.onclick = function () { speak(st.drill); };
        d.appendChild(play);
        box.appendChild(d);
      }
    } else if (st.type === "listening") {
      box.appendChild(stepHead(st, "Listening"));
      var controls = el("div", "ge-controls");
      var track = audioUrls[s.n];
      if (track) {
        var audio = el("audio", "ge-audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = track;
        box.appendChild(audio);
      } else {
        var play = el("button", "ge-btn ge-primary", "Play");
        play.type = "button";
        play.onclick = function () { speak(st.script); };
        var stop = el("button", "ge-btn", "Stop");
        stop.type = "button";
        stop.onclick = stopSpeak;
        controls.appendChild(play); controls.appendChild(stop);
      }
      var toggle = el("button", "ge-btn ge-ghost", "Show script");
      toggle.type = "button";
      var script = el("div", "ge-script");
      script.hidden = true;
      (st.script || []).forEach(function (l) {
        script.appendChild(el("p", "", '<b>' + esc(l.who) + ':</b> ' + esc(l.line)));
      });
      toggle.onclick = function () {
        script.hidden = !script.hidden;
        toggle.textContent = script.hidden ? "Show script" : "Hide script";
      };
      controls.appendChild(toggle);
      box.appendChild(controls);
      box.appendChild(script);
      box.appendChild(quizBlock(st.questions, "listening-" + s.n));
      if (st.after) box.appendChild(el("p", "ge-tip", esc(st.after)));
    } else if (st.type === "reading") {
      box.appendChild(stepHead(st, "Reading"));
      var text = el("div", "ge-reading");
      (st.text || []).forEach(function (p) { text.appendChild(el("p", "", esc(p))); });
      box.appendChild(text);
      box.appendChild(quizBlock(st.questions, "reading-" + s.n));
      if (st.after) box.appendChild(el("p", "ge-tip", esc(st.after)));
    } else if (st.type === "task") {
      box.appendChild(stepHead(st, st.kind === "writing" ? "Writing task" : "Speaking task"));
      box.appendChild(el("p", "ge-p", esc(st.prompt)));
      var ulc = el("ul", "ge-check");
      (st.checklist || []).forEach(function (c) { ulc.appendChild(el("li", "", esc(c))); });
      box.appendChild(ulc);
      if (st.model) {
        var m = el("div", "ge-model");
        m.innerHTML = '<b>Model</b><p>' + esc(st.model) + '</p>';
        if (st.kind === "speaking") {
          var b = el("button", "ge-btn ge-small", "Listen to the model");
          b.type = "button";
          b.onclick = function () { speak(st.model); };
          m.appendChild(b);
        }
        box.appendChild(m);
      }
      if (st.success) box.appendChild(el("p", "ge-tip", esc(st.success)));
    } else if (st.type === "quiz" || st.type === "practice") {
      box.appendChild(stepHead(st, st.type === "quiz" ? "Review" : "Practice"));
      box.appendChild(quizBlock(st.items, "q-" + s.n + "-" + st.type));
    } else if (st.type === "rubric") {
      box.appendChild(stepHead(st, "Marking"));
      var rows = el("div", "ge-rubric");
      (st.rows || []).forEach(function (r) {
        rows.appendChild(el("div", "ge-rubric-row", '<b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span>'));
      });
      box.appendChild(rows);
      if (st.tip) box.appendChild(el("p", "ge-tip", esc(st.tip)));
    } else if (st.type === "wrap") {
      box.appendChild(stepHead(st, "Homework"));
      if (st.intro) box.appendChild(el("p", "ge-p", esc(st.intro)));
      var ul2 = el("ul", "ge-check");
      (st.items || []).forEach(function (c) { ul2.appendChild(el("li", "", esc(c))); });
      box.appendChild(ul2);
    } else {
      box.appendChild(stepHead(st, ""));
    }
    return box;
  }

  function table(t) {
    var wrap = el("div", "ge-table-wrap");
    var tbl = el("table", "ge-table");
    var thead = "<thead><tr>" + t.head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead>";
    var tbody = "<tbody>" + t.rows.map(function (r) {
      return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody>";
    tbl.innerHTML = thead + tbody;
    wrap.appendChild(tbl);
    return wrap;
  }

  function quickCheck(items) {
    var box = el("div", "ge-quick");
    box.appendChild(el("h4", "", "Quick check"));
    items.forEach(function (it) {
      var row = el("div", "ge-quick-row");
      row.appendChild(el("p", "", esc(it.q)));
      var btns = el("div", "ge-quick-btns");
      it.options.forEach(function (o) {
        var b = el("button", "ge-pill", esc(o));
        b.type = "button";
        b.onclick = function () {
          var ok = o === it.a;
          b.classList.add(ok ? "is-ok" : "is-no");
          if (!ok) {
            btns.querySelectorAll(".ge-pill").forEach(function (x) { if (x.textContent === it.a) x.classList.add("is-ok"); });
          }
        };
        btns.appendChild(b);
      });
      row.appendChild(btns);
      box.appendChild(row);
    });
    return box;
  }

  /* ---------------- quiz ---------------- */
  function quizBlock(items, id) {
    var box = el("div", "ge-quiz");
    var answered = 0, correct = 0;
    var total = items.length;
    var scoreLine = el("p", "ge-score", "");
    items.forEach(function (it, i) {
      var q = el("div", "ge-q");
      q.appendChild(el("p", "ge-q-text", '<b>' + (i + 1) + '.</b> ' + esc(it.q)));
      var opts = el("div", "ge-opts");
      it.options.forEach(function (o, oi) {
        var b = el("button", "ge-opt", esc(o));
        b.type = "button";
        b.onclick = function () {
          if (q.dataset.answered) return;
          q.dataset.answered = "1";
          var ok = oi === it.a;
          b.classList.add(ok ? "is-ok" : "is-no");
          if (!ok) opts.children[it.a].classList.add("is-ok");
          if (ok) correct++;
          answered++;
          if (it.why) q.appendChild(el("p", "ge-why", esc(it.why)));
          scoreLine.textContent = "Score: " + correct + " / " + total + (answered === total ? (correct === total ? " · Perfect" : " · Finished") : "");
        };
        opts.appendChild(b);
      });
      q.appendChild(opts);
      box.appendChild(q);
    });
    box.appendChild(scoreLine);
    return box;
  }

  /* ---------------- public ---------------- */
  window.showGeneralEnglish = function () {
    if (typeof window.hideAllScreens === "function") window.hideAllScreens();
    var scr = $("ge-screen");
    if (!scr) return;
    scr.style.display = "block";
    state.view = "map"; state.step = 0;
    mount();
    checkAccess().then(function () {
      return loadAudio();
    }).then(function () {
      if (state.view === "level" || state.view === "session") render();
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  window.GEApp = { mount: mount, state: state, access: access };
})();
