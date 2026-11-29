/* =========================================================
   EST COURSE (PILOT) ENGINE
   Lessons in Khan Academy order: Lesson, Top tips, Worked example,
   Quick example, Practice. Practice is "Do 4 problems" with Check,
   Hints, Try again, per-choice explanations. A quiz of 5 closes the pilot.
   Progress is saved on this device (localStorage), no login.
   Content: est-path-data.js
   ========================================================= */
(function () {
    "use strict";

    var D = window.estPath;
    var KEY = "pme-est-path-v1";
    var STEPS = ["Lesson", "Top tips", "Worked example", "Quick example", "Practice"];
    var LEVELS = ["Not started", "Attempted", "Familiar", "Proficient", "Mastered"];

    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function L4(i) { return "ABCD".charAt(i); }
    function body() { return document.getElementById("est-path-body"); }

    /* Level rule (our own, to be approved): best practice result. 0-2 right first try = Attempted;
       3 = Familiar; 4 = Proficient; 4 and the lesson's quiz questions all right = Mastered. */
    function levelFor(id) {
        var st = load(), p = st[id];
        if (!p || p.best === undefined) return 0;
        if (p.best >= 4) return p.quizOk ? 4 : 3;
        if (p.best === 3) return 2;
        return 1;
    }
    function pill(l) { return '<span class="ep-pill ep-l' + l + '">' + LEVELS[l] + "</span>"; }

    /* ---------- Course map ---------- */
    function renderHome() {
        var h = '<div class="course-header"><p class="course-label">COURSE (PILOT)</p><h2>EST Course: lessons</h2>' +
            "<p>Same steps as Khan Academy: learn the skill, see it solved, then practise with past-paper EST questions. " +
            "This is a pilot with 2 live lessons and 1 quiz. The other lessons are on the way.</p></div>";
        h += '<div class="ep-how"><strong>Every lesson has 5 steps</strong><ol><li>Lesson</li><li>Top tips</li><li>Worked example</li><li>Quick example</li><li>Practice: 4 problems</li></ol></div>';
        D.units.forEach(function (u) {
            h += '<section class="ep-unit"><h3>Unit ' + u.n + ". " + esc(u.title) + "</h3>";
            if (u.note) h += '<p class="ep-note">' + esc(u.note) + "</p>";
            h += '<ul class="ep-lessons">';
            u.lessons.forEach(function (l) {
                if (l.id) {
                    var lesson = D.lessons[l.id];
                    h += '<li><button type="button" class="ep-lesson ep-live" data-lesson="' + l.id + '"><span class="ep-ltitle">' + esc(l.t) +
                        '</span><span class="ep-lmeta">' + lesson.qtotal + " past-paper questions in the full course</span>" + pill(levelFor(l.id)) + "</button></li>";
                } else {
                    h += '<li><div class="ep-lesson ep-soon"><span class="ep-ltitle">' + esc(l.t) + '</span><span class="ep-lmeta">Coming soon</span></div></li>';
                }
            });
            h += "</ul></section>";
        });
        h += '<section class="ep-unit"><h3>Pilot quiz</h3><ul class="ep-lessons"><li><button type="button" class="ep-lesson ep-live" id="ep-quiz-start"><span class="ep-ltitle">Quiz: 5 questions</span>' +
            '<span class="ep-lmeta">Mixed Inferences and Pronoun agreement, about 5 to 10 minutes</span></button></li></ul></section>';
        h += '<p class="ep-credit">Questions are past-paper items from the EST I HS Literacy 2026 tests (EST, Academic Assessment Ltd). Teaching points are explained in our own words, based on Erica Meltzer\u2019s books, credited on each lesson. Progress is saved on this device only.</p>';
        h += '<button type="button" class="secondary-button" id="ep-back-est">\u2190 Back to EST</button>';
        body().innerHTML = h;
        Array.prototype.forEach.call(body().querySelectorAll("[data-lesson]"), function (b) { b.onclick = function () { openLesson(b.getAttribute("data-lesson"), 0); }; });
        document.getElementById("ep-quiz-start").onclick = startQuiz;
        document.getElementById("ep-back-est").onclick = function () { window.showESTCourse(); };
    }

    /* ---------- Lesson ---------- */
    function stepper(step) {
        var h = '<ol class="ep-steps">';
        STEPS.forEach(function (s, i) { h += '<li class="' + (i === step ? "on" : i < step ? "done" : "") + '"><span>' + (i + 1) + "</span>" + s + "</li>"; });
        return h + "</ol>";
    }
    function nav(id, step) {
        var h = '<div class="ep-nav">';
        h += step > 0 ? '<button type="button" class="secondary-button" id="ep-prev">\u2190 ' + STEPS[step - 1] + "</button>" : '<button type="button" class="secondary-button" id="ep-map">\u2190 All lessons</button>';
        if (step < STEPS.length - 1) h += '<button type="button" class="start-button" id="ep-next">Up next: ' + STEPS[step + 1] + " \u2192</button>";
        h += "</div>";
        return h;
    }
    function qBlock(q) {
        return '<div class="ep-passage">' + (/<u>/.test(q.passage) ? q.passage : esc(q.passage)) + '</div><p class="ep-q">' + esc(q.q) + "</p>";
    }
    function choicesStatic(q, mark) {
        var h = '<ul class="ep-choices">';
        q.c.forEach(function (c, i) { h += '<li class="' + (mark && i === q.a ? "right" : "") + '"><b>' + L4(i) + ".</b> " + esc(c) + "</li>"; });
        return h + "</ul>";
    }
    function openLesson(id, step) {
        var l = D.lessons[id];
        var h = '<div class="ep-head"><p class="course-label">UNIT ' + l.unit + " \u00b7 " + l.skill.toUpperCase() + "</p><h2>" + esc(l.title) + "</h2>" + stepper(step) + "</div>";
        if (step === 0) {
            h += '<p class="ep-lead">' + l.lead + "</p>";
            l.article.forEach(function (s) {
                h += '<section class="ep-sec"><h3>' + esc(s.h) + "</h3>";
                (s.p || []).forEach(function (p) { h += "<p>" + p + "</p>"; });
                if (s.list) h += "<ul>" + s.list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
                if (s.steps) h += '<ol class="ep-method">' + s.steps.map(function (x) { return "<li><strong>" + esc(x[0]) + "</strong> " + esc(x[1]) + "</li>"; }).join("") + "</ol>";
                h += "</section>";
            });
            var yt = l.yourTurn;
            h += '<section class="ep-sec ep-your"><h3>Your turn!</h3><div class="ep-passage">' + (/<u>/.test(yt.passage) ? yt.passage : esc(yt.passage)) + '</div><p class="ep-q">' + esc(yt.q) + '</p><div class="ep-yt-choices">';
            yt.c.forEach(function (c, i) { h += '<button type="button" class="ep-choice" data-yt="' + i + '"><b>' + L4(i) + ".</b> " + esc(c) + "</button>"; });
            h += '</div><div class="ep-fb" id="ep-yt-fb" hidden></div></section>';
            h += '<p class="ep-credit">' + esc(l.credit) + " Explained in our own words.</p>";
        } else if (step === 1) {
            h += '<section class="ep-sec"><h3>Top tips</h3><ul class="ep-tips">' + l.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></section>";
        } else if (step === 2) {
            var w = l.worked;
            h += '<section class="ep-sec"><h3>' + esc(w.title) + "</h3>" + qBlock(w) + choicesStatic(w, false) +
                '<p class="ep-src">Source: ' + esc(w.source) + '</p><div id="ep-w-steps"></div><button type="button" class="start-button" id="ep-w-next">Show step 1</button></section>';
        } else if (step === 3) {
            h += '<section class="ep-sec"><h3>Quick example</h3>' + l.quick + "</section>";
        } else if (step === 4) {
            h += '<div id="ep-practice"></div>';
        }
        h += nav(id, step);
        body().innerHTML = h;
        window.scrollTo(0, 0);
        wireNav(id, step);
        if (step === 0) wireYourTurn(l);
        if (step === 2) wireWorked(l);
        if (step === 4) startPractice(id);
    }
    function wireNav(id, step) {
        var n = document.getElementById("ep-next"), p = document.getElementById("ep-prev"), m = document.getElementById("ep-map");
        if (n) n.onclick = function () { openLesson(id, step + 1); };
        if (p) p.onclick = function () { openLesson(id, step - 1); };
        if (m) m.onclick = renderHome;
    }
    function wireYourTurn(l) {
        var yt = l.yourTurn, fb = document.getElementById("ep-yt-fb");
        Array.prototype.forEach.call(body().querySelectorAll("[data-yt]"), function (b) {
            b.onclick = function () {
                var i = +b.getAttribute("data-yt");
                fb.hidden = false;
                fb.className = "ep-fb " + (i === yt.a ? "ok" : "no");
                fb.innerHTML = "<strong>" + (i === yt.a ? "Correct!" : "Not quite yet.") + "</strong> " + esc(yt.why);
            };
        });
    }
    function wireWorked(l) {
        var w = l.worked, i = 0, box = document.getElementById("ep-w-steps"), b = document.getElementById("ep-w-next");
        b.onclick = function () {
            var d = document.createElement("div"); d.className = "ep-wstep"; d.innerHTML = '<span class="ep-wn">' + (i + 1) + "</span><div>" + w.steps[i] + "</div>";
            box.appendChild(d); i++;
            if (i >= w.steps.length) { b.style.display = "none"; Array.prototype.forEach.call(body().querySelectorAll(".ep-choices li"), function (li, k) { if (k === w.a) li.className = "right"; }); }
            else b.textContent = "Show step " + (i + 1);
        };
    }

    /* ---------- Practice: Do 4 problems ---------- */
    function startPractice(id) {
        var l = D.lessons[id], ids = l.practice, idx = 0, firstTry = 0, results = [];
        var root = document.getElementById("ep-practice");
        function dots() {
            var h = '<div class="ep-dots" aria-label="Progress">';
            ids.forEach(function (_, i) { h += '<span class="' + (i < results.length ? (results[i] ? "ok" : "miss") : i === idx ? "cur" : "") + '"></span>'; });
            return h + "</div>";
        }
        function show() {
            var q = D.questions[ids[idx]], tries = 0, picked = -1, solved = false;
            root.innerHTML = '<section class="ep-sec"><h3>Do ' + ids.length + " problems</h3>" + dots() +
                '<p class="ep-count">Question ' + (idx + 1) + " of " + ids.length + "</p>" + qBlock(q) +
                '<div class="ep-opts" id="ep-opts"></div><div class="ep-actions"><button type="button" class="start-button" id="ep-check" disabled>Check</button>' +
                '<button type="button" class="secondary-button" id="ep-skip">Skip</button></div><div class="ep-fb" id="ep-fb" hidden></div>' +
                '<p class="ep-src">Source: ' + esc(q.source) + "</p></section>";
            var opts = document.getElementById("ep-opts"), chk = document.getElementById("ep-check"), fb = document.getElementById("ep-fb");
            function drawOpts(locked, wrong) {
                var h = "";
                q.c.forEach(function (c, i) {
                    var cls = "ep-choice" + (i === picked ? " sel" : "") + (wrong && wrong.indexOf(i) >= 0 ? " wrong" : "") + (locked && i === q.a ? " right" : "");
                    h += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (locked || (wrong && wrong.indexOf(i) >= 0) ? " disabled" : "") + "><b>" + L4(i) + ".</b> " + esc(c) + "</button>";
                });
                opts.innerHTML = h;
                Array.prototype.forEach.call(opts.querySelectorAll("[data-i]"), function (b) { b.onclick = function () { picked = +b.getAttribute("data-i"); drawOpts(locked, wrong); chk.disabled = false; }; });
            }
            var wrongs = [];
            drawOpts(false, wrongs);
            function explainAll() {
                var h = '<ul class="ep-why">';
                q.c.forEach(function (c, i) { h += '<li class="' + (i === q.a ? "right" : "") + '"><b>' + L4(i) + ".</b> " + esc(q.why[i]) + "</li>"; });
                return h + "</ul>";
            }
            function finish(correct, byUser) {
                solved = true;
                if (tries === 0 && correct) firstTry++;
                results.push(tries === 0 && correct);
                drawOpts(true, wrongs);
                chk.style.display = "none"; document.getElementById("ep-skip").style.display = "none";
                var last = idx === ids.length - 1;
                fb.hidden = false; fb.className = "ep-fb " + (correct ? "ok" : "show");
                fb.innerHTML = "<strong>" + (correct ? "Correct!" : "Here is the solution.") + "</strong>" + explainAll() +
                    '<button type="button" class="start-button" id="ep-nextq">' + (last ? "Finish" : "Next question") + "</button>";
                document.getElementById("ep-nextq").onclick = function () { if (last) summary(); else { idx++; show(); } };
                root.querySelector(".ep-dots").outerHTML = dots();
            }
            chk.onclick = function () {
                if (picked < 0) return;
                if (picked === q.a) { finish(true); return; }
                tries++; wrongs.push(picked); picked = -1; chk.disabled = true; drawOpts(false, wrongs);
                fb.hidden = false; fb.className = "ep-fb no";
                fb.innerHTML = "<strong>Not quite yet.</strong> Give it another try!<div class=\"ep-actions\"><button type=\"button\" class=\"secondary-button\" id=\"ep-hint\">Hints</button>" +
                    '<button type="button" class="secondary-button" id="ep-solution">Show solution and move on</button></div><p class="ep-hint" id="ep-hinttext" hidden></p>';
                document.getElementById("ep-hint").onclick = function () { var t = document.getElementById("ep-hinttext"); t.hidden = false; t.textContent = q.hint; };
                document.getElementById("ep-solution").onclick = function () { finish(false); };
            };
            document.getElementById("ep-skip").onclick = function () { tries = 1; finish(false); };
        }
        function summary() {
            var st = load(), p = st[id] || {};
            p.best = Math.max(p.best || 0, firstTry); p.last = firstTry; st[id] = p; save(st);
            var lv = levelFor(id);
            var h = '<section class="ep-sec ep-summary"><h3>Practice complete</h3><p class="ep-score">' + firstTry + " of " + ids.length + " right on the first try</p><p>Your level: " + pill(lv) + "</p>";
            h += firstTry >= 4 ? "<p>Great work. Take the quiz to reach Mastered.</p>" : "<p>Go back over the Lesson and Top tips, then try the problems again.</p>";
            h += '<div class="ep-actions"><button type="button" class="start-button" id="ep-again">Try again</button><button type="button" class="secondary-button" id="ep-tomap">All lessons</button><button type="button" class="secondary-button" id="ep-toquiz">Take the quiz</button></div></section>';
            root.innerHTML = h;
            document.getElementById("ep-again").onclick = function () { startPractice(id); };
            document.getElementById("ep-tomap").onclick = renderHome;
            document.getElementById("ep-toquiz").onclick = startQuiz;
        }
        show();
    }

    /* ---------- Quiz: 5 questions, answers checked at the end ---------- */
    function startQuiz() {
        var ids = D.quiz.ids, ans = [], idx = 0;
        function draw() {
            var q = D.questions[ids[idx]];
            var h = '<div class="ep-head"><p class="course-label">QUIZ</p><h2>' + esc(D.quiz.title) + "</h2></div><section class=\"ep-sec\"><div class=\"ep-dots\">";
            ids.forEach(function (_, i) { h += '<span class="' + (ans[i] != null ? "ok" : i === idx ? "cur" : "") + '"></span>'; });
            h += '</div><p class="ep-count">Question ' + (idx + 1) + " of " + ids.length + "</p>" + qBlock(q) + '<div class="ep-opts">';
            q.c.forEach(function (c, i) { h += '<button type="button" class="ep-choice' + (ans[idx] === i ? " sel" : "") + '" data-i="' + i + '"><b>' + L4(i) + ".</b> " + esc(c) + "</button>"; });
            h += '</div><div class="ep-actions">';
            if (idx > 0) h += '<button type="button" class="secondary-button" id="ep-qprev">Previous</button>';
            h += '<button type="button" class="start-button" id="ep-qnext"' + (ans[idx] == null ? " disabled" : "") + ">" + (idx === ids.length - 1 ? "Submit quiz" : "Next") + "</button></div>" +
                '<p class="ep-src">Source: ' + esc(q.source) + "</p></section>";
            body().innerHTML = h; window.scrollTo(0, 0);
            Array.prototype.forEach.call(body().querySelectorAll("[data-i]"), function (b) { b.onclick = function () { ans[idx] = +b.getAttribute("data-i"); draw(); }; });
            var nx = document.getElementById("ep-qnext"), pv = document.getElementById("ep-qprev");
            nx.onclick = function () { if (idx === ids.length - 1) result(); else { idx++; draw(); } };
            if (pv) pv.onclick = function () { idx--; draw(); };
        }
        function result() {
            var score = 0, h = "";
            ids.forEach(function (id, i) { if (ans[i] === D.questions[id].a) score++; });
            var st = load();
            var inf = ans[1] === D.questions["qz-2"].a && ans[3] === D.questions["qz-4"].a;
            var pro = ans[0] === D.questions["qz-1"].a && ans[2] === D.questions["qz-3"].a && ans[4] === D.questions["qz-5"].a;
            st["inferences"] = st["inferences"] || {}; st["pronoun-agreement"] = st["pronoun-agreement"] || {};
            if (inf) st["inferences"].quizOk = true; if (pro) st["pronoun-agreement"].quizOk = true;
            st.quiz = { last: score, best: Math.max((st.quiz && st.quiz.best) || 0, score) }; save(st);
            h += '<div class="ep-head"><p class="course-label">QUIZ RESULT</p><h2>' + score + " out of " + ids.length + "</h2></div>";
            ids.forEach(function (id, i) {
                var q = D.questions[id], ok = ans[i] === q.a;
                h += '<section class="ep-sec ep-review ' + (ok ? "ok" : "no") + '"><h3>Question ' + (i + 1) + (ok ? " \u2713" : " \u2717") + "</h3>" + qBlock(q) + '<ul class="ep-why">';
                q.c.forEach(function (c, k) { h += '<li class="' + (k === q.a ? "right" : k === ans[i] ? "wrongpick" : "") + '"><b>' + L4(k) + ".</b> " + esc(c) + (k === ans[i] ? " <em>(your answer)</em>" : "") + "<br><span>" + esc(q.why[k]) + "</span></li>"; });
                h += '</ul><p class="ep-src">Source: ' + esc(q.source) + "</p></section>";
            });
            h += '<div class="ep-nav"><button type="button" class="secondary-button" id="ep-qmap">All lessons</button><button type="button" class="start-button" id="ep-qagain">Retake quiz</button></div>';
            body().innerHTML = h; window.scrollTo(0, 0);
            document.getElementById("ep-qmap").onclick = renderHome; document.getElementById("ep-qagain").onclick = startQuiz;
        }
        draw();
    }

    /* ---------- Entry ---------- */
    window.showESTPath = function () {
        var hide = window.hideAllScreens;
        if (typeof hide === "function") hide();
        var s = document.getElementById("est-path-screen");
        s.style.display = "block";
        renderHome();
        window.scrollTo(0, 0);
    };
})();
