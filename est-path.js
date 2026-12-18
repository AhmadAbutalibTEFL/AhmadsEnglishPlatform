/* =========================================================
   EST COURSE ENGINE, version 2
   Lessons in Khan Academy order: Lesson, Top tips, Worked example,
   Quick example, Practice. Practice and the quiz draw at random from a
   bank of past-paper questions, prefer questions not seen before, and
   shuffle the answer choices (NO CHANGE stays first).
   Progress is saved on this device (localStorage), no login.
   Content: est-path-data.js   Styles: est-path.css
   ========================================================= */
(function () {
    "use strict";

    var D = window.estPath;
    var KEY = "pme-est-path-v2";
    var STEPS = ["Lesson", "Tips", "Example", "Quick", "Practice"];
    var STEP_FULL = ["Lesson", "Top tips", "Worked example", "Quick example", "Practice"];
    var LEVELS = ["Not started", "Attempted", "Familiar", "Proficient", "Mastered"];
    var CHEERS = ["Nice!", "Sharp eye!", "Exactly!", "You got it!", "Clean!"];
    var NC = "NO CHANGE";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rnd = function () { return (window.__epRand || Math.random)(); };

    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function L4(i) { return "ABCD".charAt(i); }
    function body() { return document.getElementById("est-path-body"); }
    function $(s, r) { return (r || body()).querySelector(s); }
    function $$(s, r) { return Array.prototype.slice.call((r || body()).querySelectorAll(s)); }
    function wide() { return !!(window.matchMedia && window.matchMedia("(min-width:1000px)").matches); }
    function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) { /* ignore */ } }
    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }

    /* ---------- Question bank: pick, shuffle ---------- */
    function bankOf(skill) { return D.lessons[skill].bank; }
    /* Prefer questions not seen before. When the bank runs out, start a new cycle. */
    function pickFrom(skill, n) {
        var st = load(); st.seen = st.seen || {};
        var bank = bankOf(skill), seen = st.seen[skill] || [];
        var fresh = shuffle(bank.filter(function (id) { return seen.indexOf(id) < 0; }));
        var chosen = fresh.slice(0, n);
        if (chosen.length < n) {
            var extra = shuffle(bank.filter(function (id) { return chosen.indexOf(id) < 0; })).slice(0, n - chosen.length);
            seen = extra.slice();
            chosen = chosen.concat(extra);
        } else {
            seen = seen.concat(chosen);
        }
        st.seen[skill] = seen; save(st);
        return shuffle(chosen);
    }
    function unseenCount(skill) {
        var seen = (load().seen || {})[skill] || [];
        return bankOf(skill).filter(function (id) { return seen.indexOf(id) < 0; }).length;
    }
    /* Shuffle answer choices. NO CHANGE keeps its natural first place. Returns display data. */
    function view(id) {
        var q = D.questions[id], idx = [0, 1, 2, 3], head = [];
        if (q.c[0] === NC) { head = [0]; idx = [1, 2, 3]; }
        var order = head.concat(shuffle(idx));
        return {
            id: id, q: q, order: order,
            c: order.map(function (o) { return q.c[o]; }),
            why: order.map(function (o) { return q.why[o]; }),
            a: order.indexOf(q.a)
        };
    }

    /* ---------- Levels ---------- */
    function levelFor(id) {
        var p = (load().lessons || {})[id];
        if (!p || p.best === undefined) return 0;
        if (p.best >= 4) return p.quizOk ? 4 : 3;
        if (p.best === 3) return 2;
        return 1;
    }
    function pill(l) { return '<span class="ep-pill ep-l' + l + '">' + LEVELS[l] + "</span>"; }
    function ring(l) { return '<span class="ep-ring" style="--p:' + (l * 25) + '"><i>' + (l ? l : "") + "</i></span>"; }
    function setLesson(id, patch) {
        var st = load(); st.lessons = st.lessons || {};
        var p = st.lessons[id] || {};
        Object.keys(patch).forEach(function (k) { p[k] = patch[k]; });
        st.lessons[id] = p; save(st);
    }

    /* ---------- Little bits of life ---------- */
    function burst(n) {
        if (reduce) return;
        var host = document.createElement("div"); host.className = "ep-confetti";
        var colors = ["#1865f2", "#12a150", "#f5a623", "#e5484d", "#8e4ec6", "#00a2c7"];
        for (var i = 0; i < (n || 22); i++) {
            var s = document.createElement("i");
            var ang = rnd() * Math.PI * 2, dist = 60 + rnd() * 120;
            s.style.setProperty("--x", Math.round(Math.cos(ang) * dist) + "px");
            s.style.setProperty("--y", Math.round(Math.sin(ang) * dist - 40) + "px");
            s.style.setProperty("--r", Math.round(rnd() * 540 - 270) + "deg");
            s.style.background = colors[i % colors.length];
            s.style.animationDelay = Math.round(rnd() * 80) + "ms";
            host.appendChild(s);
        }
        document.body.appendChild(host);
        setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 1100);
    }
    function countUp(el, to) {
        if (reduce || !to) { el.textContent = to; return; }
        var n = 0; el.textContent = 0;
        var t = setInterval(function () { n++; el.textContent = n; if (n >= to) clearInterval(t); }, 110);
    }
    function unitPct(u) {
        var ls = u.lessons.filter(function (l) { return l.id; });
        if (!ls.length) return 0;
        var t = 0; ls.forEach(function (l) { t += levelFor(l.id); });
        return Math.round(100 * t / (ls.length * 4));
    }
    function outline(active) {
        var h = '<aside class="ep-side" aria-label="Course outline"><button type="button" class="ep-sidehome" data-home="1">\u2039 Course home</button><p class="ep-sidetitle">EST course</p>';
        D.units.forEach(function (u) {
            var ls = u.lessons.filter(function (l) { return l.id; });
            if (!ls.length) return;
            var has = ls.some(function (l) { return l.id === active; });
            h += '<details class="ep-sideunit"' + (has || active === "-" ? " open" : "") + '><summary><span>Unit ' + u.n + "</span>" + esc(u.title) + "<i>" + unitPct(u) + "%</i></summary>";
            ls.forEach(function (l) {
                var lv = levelFor(l.id);
                h += '<button type="button" class="ep-sidelesson' + (l.id === active ? " on" : "") + '" data-lesson="' + l.id + '">' + ring(lv) + "<span>" + esc(l.t) + "</span></button>";
            });
            h += "</details>";
        });
        return h + "</aside>";
    }
    function wireSide() {
        $$(".ep-side [data-lesson]").forEach(function (b) { b.onclick = function () { buzz(6); openLesson(b.getAttribute("data-lesson"), 0); }; });
        $$(".ep-side [data-home]").forEach(function (b) { b.onclick = goHome; });
    }
    function render(html, side) {
        var b = body(); b.innerHTML = '<div class="ep-shell' + (side ? "" : " ep-nosb") + '">' + (side ? outline(side) : "") + '<div class="ep-app">' + html + "</div></div>";
        wireSide();
        window.scrollTo(0, 0);
    }
    /* ---------- Browser history (Back / swipe-back goes one screen or step) ---------- */
    var BACK = false;
    function nav(route) { if (typeof window.estNavCommit === "function") window.estNavCommit(route, BACK); }
    function goBackTo(fn) { BACK = true; try { fn(); } finally { BACK = false; } }
    function goHome() { goBackTo(renderHome); }
    function top(title, sub, backId, chips) {
        return '<header class="ep-top"><button type="button" class="ep-ic" id="' + backId + '" aria-label="Back">\u2039</button>' +
            '<div class="ep-tt"><b>' + esc(title) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + (chips || "") + "</div></header>";
    }
    function passageBody(text) {
        var inner = /<u>|<span|<b>/.test(text) ? text : esc(text);
        return '<div class="ep-passage">' + inner + '</div>';
    }
    function passageHtml(q, open) {
        var inner = passageBody(q.passage);
        if (q.long) {
            return '<details class="ep-pass"' + (open ? " open" : "") + "><summary>Passage <em>tap to show or hide</em></summary>" + inner + "</details>";
        }
        return inner;
    }

    /* ---------- Course map ---------- */
    function allLessonIds(u) { return u.lessons.filter(function (l) { return l.id; }).map(function (l) { return l.id; }); }
    function areaOf(l) { return l.skill === "Grammar" ? "Writing" : "Reading"; }
    function examAvg(id) {
        var x = (D.exam && D.exam.perLesson) ? D.exam.perLesson[id] : null;
        if (!x || !x.length) return null;
        var t = 0; x.forEach(function (n) { t += n; });
        return String(Math.round(10 * t / x.length) / 10).replace(/\.0$/, "");
    }
    function tagsHtml(id) {
        var l = D.lessons[id], avg = examAvg(id);
        if (!l || !avg) return "";
        return '<span class="ep-tags"><span class="ep-tag ep-tag-area">' + areaOf(l) + '</span><span class="ep-tag ep-tag-freq">Avg ' + avg + " questions / paper</span></span>";
    }
    function freqNote(id) {
        var x = (D.exam && D.exam.perLesson) ? D.exam.perLesson[id] : null;
        if (!x || !x.length) return "";
        var papers = D.exam.papers, t = 0;
        var parts = x.map(function (n, i) { t += n; return papers[i] + ": " + n; });
        return "<p>" + esc(parts.join(" \u00b7 ")) + ". " + t + " questions across " + x.length + " fully mapped EST I HS Literacy papers (85 questions each). The average counts every mapped question, including papers where this skill did not appear. It describes these past papers only and is not a prediction. It updates when another complete paper is mapped.</p>";
    }
    function renderHome() {
        nav("est/path");
        var st = load(), done = 0, live = 0;
        D.units.forEach(function (u) { u.lessons.forEach(function (l) { if (l.id) { live++; if (levelFor(l.id) > 0) done++; } }); });
        var totalQ = 0; Object.keys(D.lessons).forEach(function (k) { totalQ += D.lessons[k].bank.length; });
        var h = '<div class="ep-hero"><div><p class="ep-kicker">COURSE</p><h2>EST Course</h2><p class="ep-sub">Learn the skill, see it solved, then practise with real EST questions.</p></div>' +
            '<div class="ep-hero-stat"><b>' + done + "/" + live + '</b><small>lessons started</small></div></div>';
        h += '<div class="ep-bar"><i style="width:' + Math.round(100 * done / live) + '%"></i></div>';
        h += '<div class="em-actions"><button type="button" id="ep-mocks" class="em-button" hidden>Timed past-paper mocks</button><button type="button" id="ep-mock-activity" class="em-button em-secondary" hidden>Student activity</button></div>';
        h += '<div class="ep-units">';
        D.units.forEach(function (u) {
            var ids = allLessonIds(u);
            h += '<details class="ep-unit" open><summary><span>Unit ' + u.n + "</span> " + esc(u.title) + (ids.length ? "<i class=\"ep-upct\">" + unitPct(u) + "%</i>" : "") + "</summary>";
            if (u.note) h += '<p class="ep-note">' + esc(u.note) + "</p>";
            if (u.n === 1) h += '<button type="button" class="ep-row ep-live" data-about="1"><span class="ep-ring" style="--p:0"><i>i</i></span><span class="ep-rt"><b>How the EST works</b><small>Format, timing, scoring. A 3 minute read.</small></span></button>';
            u.lessons.forEach(function (l) {
                if (l.id) {
                    var lv = levelFor(l.id), n = D.lessons[l.id].bank.length;
                    h += '<button type="button" class="ep-row ep-live" data-lesson="' + l.id + '">' + ring(lv) +
                        '<span class="ep-rt"><b>' + esc(l.t) + "</b><small>" + (D.lessons[l.id].locked ? "Needs an access code" : n + " real EST questions") + "</small>" + tagsHtml(l.id) + "</span>" + (D.lessons[l.id].locked ? "" : pill(lv)) + "</button>";
                } else {
                    h += '<div class="ep-row ep-soon"><span class="ep-ring ep-lock" style="--p:0"><i>\u2022</i></span><span class="ep-rt"><b>' + esc(l.t) + "</b><small>Coming soon</small></span></div>";
                }
            });
            if (ids.length) {
                var qb = (st.quiz || {})["u" + u.n + "q"], tb = (st.quiz || {})["u" + u.n + "t"];
                h += '<div class="ep-utests"><button type="button" class="ep-row ep-quizrow" data-quiz="u' + u.n + 'q"><span class="ep-ring" style="--p:0"><i>?</i></span><span class="ep-rt"><b>Quiz</b><small>5 questions' + (qb != null ? " \u00b7 best " + qb : "") + '</small></span></button>' +
                    '<button type="button" class="ep-row ep-quizrow" data-quiz="u' + u.n + 't"><span class="ep-ring" style="--p:0"><i>\u2605</i></span><span class="ep-rt"><b>Unit test</b><small>10 questions' + (tb != null ? " \u00b7 best " + tb : "") + "</small></span></button></div>";
            }
            h += "</details>";
        });
        h += "</div>";
        var cb = (st.quiz || {}).course;
        h += '<button type="button" class="ep-row ep-live ep-challenge" data-quiz="course"><span class="ep-ring" style="--p:0"><i>\u2691</i></span><span class="ep-rt"><b>Course challenge</b><small>15 mixed questions from every unit' + (cb != null ? " \u00b7 best " + cb : "") + "</small></span></button>";
        h += '<details class="ep-acc ep-freq"><summary>How the frequency tags are counted</summary><div class="ep-acc-b"><p>Every question in the three fully mapped EST I HS Literacy papers of 2026 (January, March, May, 85 questions each) was matched to one lesson. The tag shows the average per paper, including papers where a skill did not appear. It describes past papers only, not a prediction, and it updates when another complete paper is mapped.</p></div></details>';
        h += '<p class="ep-credit">' + (totalQ > 40 ? totalQ + ' ' : 'Real ') + 'past-paper questions from the EST I HS Literacy 2026 tests (January, March, May), with the source on each. Lesson text is original to this course. Topics follow Erica Meltzer\u2019s books.</p>';
        h += '<button type="button" class="ep-btn ep-ghost" id="ep-back-est">\u2039 Back to EST</button>';
        render(h);
        $$("[data-lesson]").forEach(function (b) { b.onclick = function () { buzz(6); openLesson(b.getAttribute("data-lesson"), 0); }; });
        $$("[data-quiz]").forEach(function (b) { b.onclick = function () { buzz(6); startQuiz(b.getAttribute("data-quiz")); }; });
        $$("[data-about]").forEach(function (b) { b.onclick = function () { renderAbout(); }; });
        $("#ep-back-est").onclick = function () { window.showESTCourse(); };
        if (window.ESTMocks) {
            var mocks = $("#ep-mocks"), activity = $("#ep-mock-activity");
            mocks.onclick = function () { window.ESTMocks.enter(body(), "mocks", false); };
            activity.onclick = function () { window.ESTMocks.enter(body(), "mock-activity", false); };
            window.ESTMocks.attach(mocks);
            window.ESTMocks.attachTeacher(activity);
        }
    }
    function renderAbout() {
        nav("est/path/about");
        var a = D.about;
        var h = top(a.title, "Unit 1", "ep-ab-home") + '<main class="ep-main ep-in"><p class="ep-lead">' + a.lead + "</p>";
        a.sections.forEach(function (s, i) {
            h += '<details class="ep-acc"' + (i < 2 ? " open" : "") + "><summary>" + esc(s.h) + '</summary><div class="ep-acc-b">';
            (s.p || []).forEach(function (p) { h += "<p>" + p + "</p>"; });
            if (s.list) h += "<ul>" + s.list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
            h += "</div></details>";
        });
        h += '<p class="ep-credit">' + a.credit + "</p></main>";
        h += '<footer class="ep-foot"><button type="button" class="ep-btn ep-ghost" id="ep-ab-map">\u2039 Course</button></footer>';
        render(h);
        $("#ep-ab-home").onclick = goHome; $("#ep-ab-map").onclick = goHome;
    }

    /* ---------- Lesson shell ---------- */
    function stepper(id, step) {
        var h = '<nav class="ep-steps" aria-label="Lesson steps">';
        STEPS.forEach(function (s, i) {
            h += '<button type="button" data-step="' + i + '" class="' + (i === step ? "on" : i < step ? "done" : "") + '"><span>' + (i < step ? "\u2713" : i + 1) + "</span><em>" + s + "</em></button>";
        });
        return h + '<i class="ep-steps-fill" style="width:' + (100 * (step + 1) / STEPS.length) + '%"></i></nav>';
    }
    function footer(step) {
        var h = '<footer class="ep-foot">';
        h += step > 0 ? '<button type="button" class="ep-btn ep-ghost" id="ep-prev">\u2039 ' + STEPS[step - 1] + "</button>" : '<button type="button" class="ep-btn ep-ghost" id="ep-map">\u2039 Lessons</button>';
        if (step < STEPS.length - 1) h += '<button type="button" class="ep-btn ep-primary" id="ep-next">' + STEP_FULL[step + 1] + " \u203a</button>";
        return h + "</footer>";
    }
    function lockedPage() {
        var st = window.PMELock && window.PMELock.est, msg = st === "checking" ? "Checking your access..." : st === "error" ? "Could not check your access. Check your internet connection and reload the page." : st === "signedout" ? "This part of the course is locked. Sign in with Google, then enter the code from your teacher. No code? Ask the administrator for a code." : "This part of the course is locked. Ask the administrator for a code, then enter it on the My access page.";
        var h = '<div class="ep-card pme-lockcard" role="status"><h3>\uD83D\uDD12 Locked</h3><p>' + msg + '</p>' + (st === "checking" || st === "error" ? "" : '<a class="ep-btn ep-primary" href="account.html">' + (st === "signedout" ? "Sign in and enter a code" : "Enter a code") + "</a>") + '</div><div class="ep-actions"><button type="button" class="ep-btn ep-ghost" id="ep-lock-home">\u2039 Course home</button></div>';
        render(h);
        var b = document.getElementById("ep-lock-home"); if (b) b.onclick = function () { renderHome(); window.scrollTo(0, 0); };
        if (typeof hide === "function") hide();
        document.getElementById("est-path-screen").style.display = "block";
    }
    function openLesson(id, step) {
        var l = D.lessons[id];
        if (l.locked) { nav("est/path"); return lockedPage(); }
        nav("est/path/lesson/" + id + "/" + step);
        var h = top(l.title, "Unit " + l.unit + " \u00b7 " + areaOf(l), "ep-home", tagsHtml(id)) + stepper(id, step) + '<main class="ep-main ep-in" id="ep-main">';
        if (step === 0) h += lessonStep(l, id);
        else if (step === 1) h += tipsStep(id, l);
        else if (step === 2) h += workedStep(l);
        else if (step === 3) h += quickStep(l);
        else h += '<div id="ep-practice"></div>';
        h += "</main>" + footer(step);
        render(h);
        $("#ep-home").onclick = goHome;
        $$("[data-step]").forEach(function (b) { b.onclick = function () { var t = +b.getAttribute("data-step"); if (t < step) goBackTo(function () { openLesson(id, t); }); else openLesson(id, t); }; });
        var n = $("#ep-next"), p = $("#ep-prev"), m = $("#ep-map");
        if (n) n.onclick = function () { openLesson(id, step + 1); };
        if (p) p.onclick = function () { goBackTo(function () { openLesson(id, step - 1); }); };
        if (m) m.onclick = goHome;
        if (step === 0) wireLesson(l);
        if (step === 1) wireTips(id, l);
        if (step === 2) wireWorked(l);
        if (step === 3) wireQuick(l);
        if (step === 4) startPractice(id);
    }

    /* ---------- Step 1: Lesson (collapsible sections) ---------- */
    function lessonStep(l, id) {
        var h = '<div class="ep-two"><div class="ep-cA"><p class="ep-lead">' + l.lead + "</p>";
        h += '<details class="ep-acc ep-freq"><summary>How the frequency tag is counted</summary><div class="ep-acc-b">' + freqNote(id) + "</div></details>";
        h += '<div class="ep-tools"><button type="button" class="ep-link" id="ep-expand">Expand all</button><button type="button" class="ep-link" id="ep-collapse">Collapse all</button></div>';
        l.article.forEach(function (s, i) {
            h += '<details class="ep-acc"' + (i < 2 ? " open" : "") + "><summary>" + esc(s.h) + "</summary><div class=\"ep-acc-b\">";
            (s.p || []).forEach(function (p) { h += "<p>" + p + "</p>"; });
            if (s.list) h += "<ul>" + s.list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
            if (s.steps) h += '<ol class="ep-method">' + s.steps.map(function (x) { return "<li><b>" + esc(x[0]) + ".</b> " + esc(x[1]) + "</li>"; }).join("") + "</ol>";
            h += "</div></details>";
        });
        h += '</div><aside class="ep-cB">';
        var yt = l.yourTurn;
        h += '<section class="ep-card ep-your"><h3>Your turn</h3>' + passageBody(yt.passage) + '<p class="ep-q">' + esc(yt.q) + '</p><div class="ep-opts">';
        yt.c.forEach(function (c, i) { h += '<button type="button" class="ep-choice" data-yt="' + i + '"><b>' + L4(i) + "</b><span>" + esc(c) + "</span></button>"; });
        h += '</div><div class="ep-fb" id="ep-yt-fb" hidden></div></section>';
        if (id && l.bank && l.bank.length && window.PMEMedia && window.PMEMedia.get('pdfs/est-' + id + '-student.pdf')) {
            h += '<section class="ep-card ep-dl"><h3>Homework PDFs</h3><p>All ' + l.bank.length + ' real EST questions for this lesson, ready to print.</p><div class="ep-dl-row">' +
                '<a class="ep-dl-btn" href="' + esc(window.PMEMedia.get('pdfs/est-' + id + '-student.pdf')) + '" download>Student sheet (PDF)</a>' +
                '<a class="ep-dl-btn ep-dl-key" href="' + esc(window.PMEMedia.get('pdfs/est-' + id + '-key.pdf')) + '" download>Teacher key (PDF)</a></div></section>';
        }
        h += '<p class="ep-credit">' + esc(l.credit) + " Lesson text is original to this course.</p></aside></div>";
        return h;
    }
    function wireLesson(l) {
        $("#ep-expand").onclick = function () { $$(".ep-acc").forEach(function (d) { d.open = true; }); };
        $("#ep-collapse").onclick = function () { $$(".ep-acc").forEach(function (d) { d.open = false; }); };
        var yt = l.yourTurn, fb = $("#ep-yt-fb");
        $$("[data-yt]").forEach(function (b) {
            b.onclick = function () {
                var i = +b.getAttribute("data-yt"), ok = i === yt.a;
                $$("[data-yt]").forEach(function (x) { x.classList.remove("sel", "wrong"); });
                b.classList.add(ok ? "right" : "wrong");
                fb.hidden = false; fb.className = "ep-fb ep-pop " + (ok ? "ok" : "no");
                fb.innerHTML = "<strong>" + (ok ? "Correct!" : "Not quite yet.") + "</strong> " + esc(yt.why);
                if (ok) { buzz(10); burst(14); }
            };
        });
    }

    /* ---------- Step 2: Top tips (tap to tick) ---------- */
    function tipsStep(id, l) {
        var read = ((load().tips || {})[id]) || [];
        var h = '<div class="ep-tipshead"><b>Top tips</b><span id="ep-tipcount"></span></div><div class="ep-bar ep-thin"><i id="ep-tipbar"></i></div><ul class="ep-tips">';
        l.tips.forEach(function (t, i) {
            h += '<li><button type="button" class="ep-tip' + (read.indexOf(i) >= 0 ? " on" : "") + '" data-eptip="' + i + '"><span class="ep-tick">\u2713</span><span>' + t + "</span></button></li>";
        });
        return h + '</ul><p class="ep-hintline">Tap a tip when you have read it.</p>';
    }
    function wireTips(id, l) {
        function upd() {
            var n = $$(".ep-tip.on").length;
            $("#ep-tipcount").textContent = n + " of " + l.tips.length;
            $("#ep-tipbar").style.width = (100 * n / l.tips.length) + "%";
        }
        upd();
        $$("[data-eptip]").forEach(function (b) {
            b.onclick = function () {
                b.classList.toggle("on"); buzz(6);
                var st = load(); st.tips = st.tips || {};
                st.tips[id] = $$(".ep-tip.on").map(function (x) { return +x.getAttribute("data-eptip"); });
                save(st); upd();
                if ($$(".ep-tip.on").length === l.tips.length) burst(14);
            };
        });
    }

    /* ---------- Step 3: Worked example ---------- */
    function workedStep(l) {
        var w = l.worked;
        var h = '<div class="ep-tipshead"><b>' + esc(w.title) + '</b></div><div class="ep-two"><div class="ep-cA">' + passageHtml(w, true) + '<p class="ep-q">' + esc(w.q) + "</p>";
        h += '<ul class="ep-ch" id="ep-wch">';
        w.c.forEach(function (c, i) { h += '<li data-i="' + i + '"><b>' + L4(i) + "</b><span>" + esc(c) + "</span></li>"; });
        h += '</ul><p class="ep-src">Source: ' + esc(w.source) + '</p></div><div class="ep-cB"><div id="ep-w-steps"></div><button type="button" class="ep-btn ep-tonal ep-wide" id="ep-w-next">Show step 1 of ' + w.steps.length + "</button></div></div>";
        return h;
    }
    function wireWorked(l) {
        var w = l.worked, i = 0, box = $("#ep-w-steps"), b = $("#ep-w-next");
        b.onclick = function () {
            var d = document.createElement("div"); d.className = "ep-wstep ep-pop"; d.innerHTML = '<span class="ep-wn">' + (i + 1) + "</span><div>" + w.steps[i] + "</div>";
            box.appendChild(d); i++; buzz(5);
            if (i >= w.steps.length) {
                b.style.display = "none";
                $$("#ep-wch li").forEach(function (li, k) { if (k === w.a) li.classList.add("right"); });
                burst(12);
            } else { b.textContent = "Show step " + (i + 1) + " of " + w.steps.length; }
            d.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        };
    }

    /* ---------- Step 4: Quick example (steps shown on the same example) ---------- */
    function quickStep(l) {
        var qx = l.quick, n = qx.steps.length;
        var h = '<div class="ep-tipshead"><b>Quick example</b><span id="ep-qxcount">Step 0 of ' + n + "</span></div>";
        h += '<div class="ep-two"><div class="ep-cA"><div class="ep-qx" id="ep-qx">' + qx.html + '</div></div><div class="ep-cB">';
        h += '<ol class="ep-qxsteps" id="ep-qxsteps">';
        qx.steps.forEach(function (s, i) { h += '<li data-at="' + (i + 1) + '"><span class="ep-wn">' + (i + 1) + "</span><div><b>" + esc(s[0]) + "</b><p>" + s[1] + "</p></div></li>"; });
        h += '</ol><div class="ep-actions"><button type="button" class="ep-btn ep-tonal ep-wide" id="ep-qxnext">Show step 1 of ' + n + '</button></div></div></div>';
        return h;
    }
    function wireQuick(l) {
        var qx = l.quick, n = qx.steps.length, k = 0, box = $("#ep-qx"), b = $("#ep-qxnext");
        function apply() {
            $$("[data-s]", box).forEach(function (e) { e.classList.toggle("on", k >= +e.getAttribute("data-s")); });
            $$("#ep-qxsteps li").forEach(function (li) { li.classList.toggle("on", k >= +li.getAttribute("data-at")); });
            $("#ep-qxcount").textContent = "Step " + k + " of " + n;
            if (k >= n) { b.textContent = "Replay"; b.className = "ep-btn ep-ghost ep-wide"; }
            else { b.textContent = "Show step " + (k + 1) + " of " + n; b.className = "ep-btn ep-tonal ep-wide"; }
        }
        b.onclick = function () {
            if (k >= n) { k = 0; } else { k++; buzz(5); if (k === n) burst(12); }
            apply();
            var li = $$("#ep-qxsteps li")[k - 1]; if (li) li.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
        };
        apply();
    }

    /* ---------- Practice: Do 4 problems from the bank ---------- */
    function startPractice(id) {
        var l = D.lessons[id], N = Math.min(4, l.bank.length), ids = pickFrom(id, N), idx = 0, firstTry = 0, results = [];
        var root = $("#ep-practice");
        var trackDone = function () {};
        function bar() {
            var h = '<div class="ep-dots" aria-label="Progress">';
            ids.forEach(function (_, i) { h += '<span class="' + (i < results.length ? (results[i] ? "ok" : "miss") : i === idx ? "cur" : "") + '"></span>'; });
            return h + "</div>";
        }
        function show() {
            var v = view(ids[idx]), q = v.q, tries = 0, picked = -1, wrongs = [];
            root.innerHTML = '<div class="ep-in"><div class="ep-chip">\u21c4 Shuffled from ' + l.bank.length + " real EST questions \u00b7 " + unseenCount(id) + " not seen yet</div>" + bar() +
                '<p class="ep-count">Question ' + (idx + 1) + " of " + N + '</p><div class="ep-two"><div class="ep-cA ep-sticky">' + passageHtml(q, idx === 0 || wide()) + '<p class="ep-src">Source: ' + esc(q.source) + '</p></div><div class="ep-cB"><p class="ep-q">' + esc(q.q) + "</p>" +
                '<div class="ep-opts" id="ep-opts"></div><div class="ep-actions"><button type="button" class="ep-btn ep-primary" id="ep-check" disabled>Check</button>' +
                '<button type="button" class="ep-btn ep-ghost" id="ep-skip">Skip</button></div><div class="ep-fb" id="ep-fb" hidden></div></div></div></div>';
            var opts = $("#ep-opts"), chk = $("#ep-check"), fb = $("#ep-fb");
            function drawOpts(locked) {
                var h = "";
                v.c.forEach(function (c, i) {
                    var cls = "ep-choice" + (i === picked ? " sel" : "") + (wrongs.indexOf(i) >= 0 ? " wrong" : "") + (locked && i === v.a ? " right" : "");
                    h += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (locked || wrongs.indexOf(i) >= 0 ? " disabled" : "") + "><b>" + L4(i) + "</b><span>" + esc(c) + "</span></button>";
                });
                opts.innerHTML = h;
                $$("[data-i]", opts).forEach(function (b) { b.onclick = function () { picked = +b.getAttribute("data-i"); buzz(4); drawOpts(locked); chk.disabled = false; }; });
            }
            drawOpts(false);
            function explain() {
                var h = '<div class="ep-why1"><b>' + L4(v.a) + ".</b> " + esc(v.why[v.a]) + "</div><details class=\"ep-more\"><summary>Why the other choices are not right</summary><ul class=\"ep-why\">";
                v.c.forEach(function (c, i) { if (i !== v.a) h += "<li><b>" + L4(i) + ".</b> " + esc(v.why[i]) + "</li>"; });
                return h + "</ul></details>";
            }
            function finish(correct) {
                var firstOk = tries === 0 && correct;
                if (firstOk) firstTry++;
                results.push(firstOk);
                drawOpts(true);
                chk.style.display = "none"; $("#ep-skip").style.display = "none";
                var last = idx === N - 1;
                fb.hidden = false; fb.className = "ep-fb ep-pop " + (correct ? "ok" : "show");
                fb.innerHTML = "<strong>" + (correct ? CHEERS[Math.floor(rnd() * CHEERS.length)] : "Here is the solution.") + "</strong>" + explain() +
                    '<button type="button" class="ep-btn ep-primary ep-wide" id="ep-nextq">' + (last ? "Finish" : "Next question") + "</button>";
                $("#ep-nextq").onclick = function () { if (last) summary(); else { idx++; show(); window.scrollTo(0, 0); } };
                $(".ep-dots", root).outerHTML = bar();
                if (firstOk) { buzz(10); burst(14); }
                fb.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
            }
            chk.onclick = function () {
                if (picked < 0) return;
                if (picked === v.a) { finish(true); return; }
                tries++; wrongs.push(picked); picked = -1; chk.disabled = true; drawOpts(false);
                var bad = $$(".ep-choice.wrong", opts); bad.forEach(function (x) { x.classList.add("ep-shake"); });
                fb.hidden = false; fb.className = "ep-fb ep-pop no";
                fb.innerHTML = '<strong>Not quite yet.</strong> Try another choice.<div class="ep-actions"><button type="button" class="ep-btn ep-tonal" id="ep-hint">Hint</button>' +
                    '<button type="button" class="ep-btn ep-ghost" id="ep-solution">Show solution</button></div><p class="ep-hint" id="ep-hinttext" hidden></p>';
                $("#ep-hint").onclick = function () { var t = $("#ep-hinttext"); t.hidden = false; t.textContent = q.hint; };
                $("#ep-solution").onclick = function () { finish(false); };
            };
            $("#ep-skip").onclick = function () { tries = 1; finish(false); };
        }
        function summary() {
            trackDone();
            var st = load(), p = (st.lessons || {})[id] || {};
            var scaled = firstTry >= N ? 4 : firstTry === N - 1 ? 3 : Math.min(2, firstTry);
            setLesson(id, { best: Math.max(p.best || 0, scaled), last: firstTry });
            var lv = levelFor(id);
            var h = '<div class="ep-in ep-summary"><div class="ep-bigring" style="--p:' + (100 * firstTry / N) + '"><b id="ep-sc">0</b><small>of ' + N + "</small></div>" +
                "<h3>" + (firstTry >= N - 1 ? "Great work" : "Good start") + "</h3><p>" + firstTry + " of " + N + " right on the first try.</p><p>Your level: " + pill(lv) + "</p>";
            h += firstTry >= N ? "<p>Take the quiz to reach Mastered.</p>" : "<p>Look over the Lesson and Tips, then try a new set.</p>";
            h += '<div class="ep-actions ep-col"><button type="button" class="ep-btn ep-primary" id="ep-again">New set</button><button type="button" class="ep-btn ep-tonal" id="ep-toquiz">Take the quiz</button><button type="button" class="ep-btn ep-ghost" id="ep-tomap">All lessons</button></div></div>';
            root.innerHTML = h;
            countUp($("#ep-sc"), firstTry);
            if (firstTry >= N - 1) burst(30);
            $("#ep-again").onclick = function () { startPractice(id); };
            $("#ep-tomap").onclick = goHome;
            $("#ep-toquiz").onclick = function () { startQuiz("u" + l.unit + "q"); };
        }
        if (window.ESTMocks) window.ESTMocks.startPractice("lesson:" + id, root, function (finish) { trackDone = finish; show(); });
        else show();
    }

    /* ---------- Quiz: new random questions every time ---------- */
    function quizCfg(kind) {
        var m = /^u(\d)([qt])$/.exec(kind), pool = [], title, n;
        if (m) {
            var u = D.units.filter(function (x) { return x.n === +m[1]; })[0];
            pool = allLessonIds(u); n = m[2] === "q" ? 5 : 10; title = "Unit " + u.n + (m[2] === "q" ? " quiz" : " test");
        } else {
            D.units.forEach(function (u) { pool = pool.concat(allLessonIds(u)); }); n = 15; title = "Course challenge";
        }
        return { pool: shuffle(pool), n: n, title: title, kind: kind };
    }
    function startQuiz(kind) {
        kind = typeof kind === "string" ? kind : "course";
        if (!(window.PMELock && window.PMELock.est === "open")) { nav("est/path"); return lockedPage(); }
        nav("est/path/quiz/" + kind);
        var cfg = quizCfg(kind), items = [];
        var counts = {};
        for (var k = 0; k < cfg.n; k++) { var sk = cfg.pool[k % cfg.pool.length]; counts[sk] = (counts[sk] || 0) + 1; }
        Object.keys(counts).forEach(function (s) { pickFrom(s, Math.min(counts[s], bankOf(s).length)).forEach(function (id) { items.push(view(id)); }); });
        items = shuffle(items);
        var ans = [], idx = 0, N = items.length;
        var trackDone = function () {};
        function draw() {
            var v = items[idx], q = v.q;
            var h = top(cfg.title, "Question " + (idx + 1) + " of " + N, "ep-qhome") + '<div class="ep-bar ep-thin"><i style="width:' + (100 * idx / N) + '%"></i></div><main class="ep-main ep-in">';
            h += '<div class="ep-chip">\u21c4 New questions every time</div><div class="ep-two"><div class="ep-cA ep-sticky">' + passageHtml(q, true) + '<p class="ep-src">Source: ' + esc(q.source) + '</p></div><div class="ep-cB"><p class="ep-q">' + esc(q.q) + '</p><div class="ep-opts">';
            v.c.forEach(function (c, i) { h += '<button type="button" class="ep-choice' + (ans[idx] === i ? " sel" : "") + '" data-i="' + i + '"><b>' + L4(i) + "</b><span>" + esc(c) + "</span></button>"; });
            h += '</div></div></div></main>';
            h += '<footer class="ep-foot">' + (idx > 0 ? '<button type="button" class="ep-btn ep-ghost" id="ep-qprev">\u2039 Back</button>' : "<span></span>") +
                '<button type="button" class="ep-btn ep-primary" id="ep-qnext"' + (ans[idx] == null ? " disabled" : "") + ">" + (idx === N - 1 ? "Submit" : "Next \u203a") + "</button></footer>";
            render(h);
            $("#ep-qhome").onclick = goHome;
            $$("[data-i]").forEach(function (b) { b.onclick = function () { ans[idx] = +b.getAttribute("data-i"); buzz(4); $$("[data-i]").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); $("#ep-qnext").disabled = false; }; });
            var nx = $("#ep-qnext"), pv = $("#ep-qprev");
            nx.onclick = function () { if (idx === N - 1) result(); else { idx++; draw(); } };
            if (pv) pv.onclick = function () { idx--; draw(); };
        }
        function result() {
            trackDone();
            var score = 0, bySkill = {};
            items.forEach(function (v, i) {
                var ok = ans[i] === v.a; if (ok) score++;
                var s = v.q.skill; bySkill[s] = bySkill[s] === undefined ? ok : (bySkill[s] && ok);
            });
            Object.keys(bySkill).forEach(function (s) { if (bySkill[s]) setLesson(s, { quizOk: true }); });
            var st = load(); st.quiz = st.quiz || {}; st.quiz[cfg.kind] = Math.max(st.quiz[cfg.kind] || 0, score); save(st);
            var h = top(cfg.title + " result", "", "ep-qhome") + '<main class="ep-main ep-in"><div class="ep-summary"><div class="ep-bigring" style="--p:' + (100 * score / N) + '"><b id="ep-sc">0</b><small>of ' + N + "</small></div>" +
                "<h3>" + (score >= 0.8 * N ? "Excellent" : score >= 0.5 * N ? "Good effort" : "Keep going") + "</h3></div>";
            items.forEach(function (v, i) {
                var ok = ans[i] === v.a;
                h += '<details class="ep-acc ep-rev ' + (ok ? "ok" : "no") + '"><summary>' + (ok ? "\u2713" : "\u2717") + " Question " + (i + 1) + " \u00b7 " + esc(D.lessons[v.q.skill].title) + '</summary><div class="ep-acc-b">' + passageHtml(v.q, true) +
                    '<p class="ep-q">' + esc(v.q.q) + '</p><ul class="ep-why">';
                v.c.forEach(function (c, k) {
                    h += '<li class="' + (k === v.a ? "right" : k === ans[i] ? "wrongpick" : "") + '"><b>' + L4(k) + ".</b> " + esc(c) + (k === ans[i] ? " <em>(your answer)</em>" : "") + "<br><span>" + esc(v.why[k]) + "</span></li>";
                });
                h += '</ul><p class="ep-src">Source: ' + esc(v.q.source) + "</p></div></details>";
            });
            h += '</main><footer class="ep-foot"><button type="button" class="ep-btn ep-ghost" id="ep-qmap">All lessons</button><button type="button" class="ep-btn ep-primary" id="ep-qagain">New quiz</button></footer>';
            render(h);
            countUp($("#ep-sc"), score);
            if (score >= 0.8 * N) burst(30);
            $("#ep-qhome").onclick = goHome; $("#ep-qmap").onclick = goHome; $("#ep-qagain").onclick = function () { startQuiz(cfg.kind); };
        }
        if (window.ESTMocks) window.ESTMocks.startPractice("quiz:" + cfg.kind, body(), function (finish) { trackDone = finish; draw(); });
        else draw();
    }

    /* ---------- Entry ---------- */
    function showScreen() {
        var hide = window.hideAllScreens;
        if (typeof hide === "function") hide();
        document.getElementById("est-path-screen").style.display = "block";
    }
    /* Called by navigation.js on Back / Forward / refresh: re-open a screen without adding history. */
    window.estPathRestore = function (sub) {
        showScreen();
        var m;
        if ((sub === "mocks" || sub === "mock-activity" || sub === "mock-privacy") && window.ESTMocks) window.ESTMocks.enter(body(), sub, true);
        else if (sub === "about") renderAbout();
        else if ((m = /^lesson\/([a-z-]+)\/([0-4])$/.exec(sub || "")) && D.lessons[m[1]]) openLesson(m[1], +m[2]);
        else if ((m = /^quiz\/(u[2-5][qt]|course)$/.exec(sub || ""))) startQuiz(m[1]);
        else renderHome();
        window.scrollTo(0, 0);
    };
    window.showESTPath = function () {
        var hide = window.hideAllScreens;
        if (typeof hide === "function") hide();
        var s = document.getElementById("est-path-screen");
        s.style.display = "block";
        renderHome();
        window.scrollTo(0, 0);
    };
})();
