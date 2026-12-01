/* =========================================================
   EST LESSONS: prepared teaching content + a small lesson engine.

   Content comes from Ahmad's handouts (sequence and teaching points kept).
   Practice questions are his teacher-created questions. The handouts print no
   answer keys, so each key and explanation below was written for this site
   and must be confirmed by the teacher. Official EST items are NOT reproduced:
   "examLinks" only point to question numbers/skills in the May 2026 paper.
   Pages reproduced from Meltzer's books inside the handouts are NOT used.

   Practice uses a Check button: students pick, change and review answers
   first, then check them all at once.
   ========================================================= */
(function () {
    "use strict";

    var L = {};
    window.estLessons = L;

    /* ---------------- engine ---------------- */

    var state = {};   // lesson id -> { answers: [], checked: false }

    function esc(s) {
        return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
    function table(t) {
        return '<div class="est-table-wrap"><table class="est-module-table"><thead><tr>' +
            t.head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
            t.rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return (i === 0 ? '<th scope="row">' : "<td>") + esc(c) + (i === 0 ? "</th>" : "</td>"); }).join("") + "</tr>"; }).join("") +
            "</tbody></table></div>";
    }
    function letter(i) { return "ABCD".charAt(i); }

    function worked(s) {
        return '<div class="est-worked">' + (s.ctx ? "<p>" + fmt(s.ctx) + "</p>" : "") + "<p><strong>" + fmt(s.q) + "</strong></p><ol class=\"est-choices\" type=\"A\">" +
            s.c.map(function (c, i) { return "<li" + (i === s.a ? ' class="est-correct-choice"' : "") + ">" + esc(c) + "</li>"; }).join("") +
            "</ol><p class=\"est-why\"><strong>Answer: " + letter(s.a) + ".</strong> " + fmt(s.why) + "</p></div>";
    }

    function blocksHtml(bl) {
        return (bl || []).map(function (b) {
            if (b.t === "p") return "<p>" + fmt(b.x) + "</p>";
            if (b.t === "h") return "<h4>" + esc(b.x) + "</h4>";
            if (b.t === "note") return '<p class="est-source-note">' + esc(b.x) + "</p>";
            if (b.t === "ul" || b.t === "ol") return "<" + b.t + ">" + b.x.map(function (i) { return "<li>" + fmt(i) + "</li>"; }).join("") + "</" + b.t + ">";
            if (b.t === "table") return table(b.x);
            if (b.t === "img") return '<figure class="est-figure"><img src="' + esc(b.src) + '" alt="' + esc(b.alt) + '" loading="lazy"></figure>';
            return "";
        }).join("");
    }
    function ctxHtml(c) { return typeof c === "string" ? "<p>" + fmt(c) + "</p>" : blocksHtml(c); }

    function section(s) {
        var h = '<section class="est-lesson-section"><h3>' + esc((s.h || "").replace(/^\d+\.\s*/, "")) + "</h3>";
        (s.p || []).forEach(function (p) { h += "<p>" + fmt(p) + "</p>"; });
        if (s.table) h += table(s.table);
        if (s.steps) h += '<ol class="est-steps">' + s.steps.map(function (st) { return "<li><strong>" + esc(st[0]) + "</strong>" + (st[1] ? " \u2013 " + esc(st[1]) : "") + "</li>"; }).join("") + "</ol>";
        if (s.list) h += "<ul>" + s.list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
        if (s.blocks) h += blocksHtml(s.blocks);
        if (s.q) h += worked(s);
        return h + "</section>";
    }

    function body() { return document.getElementById("est-lesson-body"); }

    function screen() {
        if (typeof hideAllScreens === "function") hideAllScreens();
        document.getElementById("est-lesson-screen").style.display = "block";
        window.scrollTo(0, 0);
    }

    var THEME = { Grammar: "grammar", Reading: "reading", Practice: "practice", Revision: "revision" };
    var ICON = { Grammar: "\u270D\uFE0F", Reading: "\uD83D\uDCD6", Practice: "\uD83C\uDFCB\uFE0F", Revision: "\uD83C\uDFAF" };

    function wordCount(l) {
        var t = JSON.stringify(l.sections || []) + (l.goal || "");
        var en = (window.estEnrich || {})[l.__id] || {};
        t += JSON.stringify(en);
        return t.split(/\s+/).length;
    }

    function callout(kind, icon, title, html) {
        return '<aside class="lx-callout lx-' + kind + '"><div class="lx-callout-icon" aria-hidden="true">' + icon + '</div><div><p class="lx-callout-title">' + esc(title) + "</p>" + html + "</div></aside>";
    }

    function enrichTop(en) {
        var h = "";
        if (en.outcomes) h += '<section class="lx-card lx-outcomes"><h3>\uD83C\uDFAF By the end you will\u2026</h3><ul class="lx-checks">' + en.outcomes.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>" + (en.why ? '<p class="lx-why"><strong>Why it matters.</strong> ' + esc(en.why) + "</p>" : "") + "</section>";
        if (en.model) h += callout("idea", "\uD83D\uDCA1", "The big idea: " + en.model[0], "<p>" + fmt(en.model[1]) + "</p>");
        return h;
    }

    function examplesHtml(en) {
        if (!en.examples) return "";
        return '<section class="lx-card"><h3>\u270D\uFE0F Worked examples, with the thinking shown</h3>' + en.examples.map(function (x, i) {
            return '<div class="lx-example"><p class="lx-example-q"><span class="lx-badge">' + (i + 1) + "</span>" + fmt(x.s) + '</p><button type="button" class="lx-reveal" data-reveal="' + i + '">Show the answer</button><div class="lx-reveal-box" hidden><p><strong>Answer:</strong> ' + fmt(x.ans) + "</p><p>" + fmt(x.why) + "</p></div></div>";
        }).join("") + "</section>";
    }

    function errorsHtml(en) {
        if (!en.errors) return "";
        return '<section class="lx-card"><h3>\uD83D\uDEAB Spot the error</h3><div class="lx-errors">' + en.errors.map(function (r) {
            return '<div class="lx-error"><p class="lx-wrong"><span>\u2717</span>' + fmt(r[0]) + '</p><p class="lx-right"><span>\u2713</span>' + fmt(r[1]) + '</p><p class="lx-error-why">' + fmt(r[2]) + "</p></div>";
        }).join("") + "</div></section>";
    }

    function quickHtml(en) {
        if (!en.quick) return "";
        return '<section class="lx-card"><h3>\u26A1 Try it (30 seconds)</h3>' + en.quick.map(function (q, qi) {
            return '<div class="lx-quick" data-qi="' + qi + '"><p><strong>' + fmt(q.q) + '</strong></p><div class="est-options">' + q.c.map(function (c, ci) {
                return '<button type="button" class="est-option" data-ci="' + ci + '" aria-pressed="false"><span class="est-option-letter">' + letter(ci) + "</span><span>" + esc(c) + "</span></button>";
            }).join("") + '</div><button type="button" class="lx-reveal lx-quick-check">Check</button><p class="est-feedback lx-quick-fb" hidden></p></div>';
        }).join("") + "</section>";
    }

    function cheatHtml(en) {
        if (!en.cheat) return "";
        return '<section class="lx-cheat"><h3>\uD83E\uDDE0 Cheat sheet</h3><ul>' + en.cheat.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></section>";
    }

    function wireLearn(root, en) {
        root.querySelectorAll(".lx-reveal[data-reveal]").forEach(function (b) {
            b.onclick = function () { var box = b.nextElementSibling; box.hidden = !box.hidden; b.textContent = box.hidden ? "Show the answer" : "Hide the answer"; };
        });
        root.querySelectorAll(".lx-quick").forEach(function (qe) {
            var q = en.quick[+qe.dataset.qi], chosen = null;
            qe.querySelectorAll(".est-option").forEach(function (o) {
                o.onclick = function () {
                    chosen = +o.dataset.ci;
                    qe.querySelectorAll(".est-option").forEach(function (x) { x.classList.toggle("is-selected", x === o); x.setAttribute("aria-pressed", x === o); });
                };
            });
            qe.querySelector(".lx-quick-check").onclick = function () {
                var fb = qe.querySelector(".lx-quick-fb"); fb.hidden = false;
                if (chosen === null) { fb.className = "est-feedback lx-quick-fb"; fb.textContent = "Pick an option first."; return; }
                var ok = chosen === q.a;
                fb.className = "est-feedback lx-quick-fb " + (ok ? "is-ok" : "is-bad");
                fb.innerHTML = "<strong>" + (ok ? "Correct." : "Not quite. The answer is " + letter(q.a) + ".") + "</strong> " + fmt(q.why);
            };
        });
    }

    function renderLearn(id) {
        var l = L[id], en = (window.estEnrich || {})[id] || {}; l.__id = id;
        var theme = THEME[l.kind] || "grammar", icon = en.icon || ICON[l.kind] || "\uD83D\uDCDA";
        var mins = Math.max(3, Math.round(wordCount(l) / 190));
        var nq = l.practice ? l.practice.length : (L[l.practiceFrom] && L[l.practiceFrom].practice ? L[l.practiceFrom].practice.length : 0);
        var h = '<div class="lx lx-theme-' + theme + '"><div class="lx-progress" aria-hidden="true"><span id="lx-bar"></span></div>' +
            '<header class="lx-hero"><div class="lx-hero-icon" aria-hidden="true">' + icon + '</div><div><p class="lx-kicker">SESSION ' + l.session + " \u00b7 " + esc(l.kind.toUpperCase()) + "</p><h2>" + esc(l.title) + "</h2>" +
            (en.hook ? '<p class="lx-hook">' + esc(en.hook) + "</p>" : "") +
            '<div class="lx-chips"><span>\u23F1 about ' + mins + ' min</span>' + (nq ? "<span>\u2705 " + nq + " practice questions</span>" : "") + "<span>\uD83D\uDCDA " + esc(l.source) + "</span></div></div></header>" +
            (l.goal ? callout("goal", "\uD83C\uDFC1", "Lesson goal", "<p>" + esc(l.goal) + "</p>") : "") +
            enrichTop(en);
        var toc = l.sections.filter(function (s) { return s.h; });
        if (toc.length > 2) h += '<nav class="lx-toc" aria-label="In this lesson">' + toc.slice(0, 10).map(function (s, i) { return '<a href="#lx-s' + i + '" data-jump="lx-s' + i + '">' + esc(s.h.replace(/^\d+\.\s*/, "")) + "</a>"; }).join("") + "</nav>";
        var ti = -1;
        h += l.sections.map(function (s) {
            var out = section(s);
            if (s.h) { ti++; out = out.replace('<section class="est-lesson-section">', '<section class="est-lesson-section lx-card" id="lx-s' + ti + '"><span class="lx-num">' + (ti + 1) + "</span>"); }
            else out = out.replace('<section class="est-lesson-section">', '<section class="est-lesson-section lx-card">');
            return out;
        }).join("");
        h += examplesHtml(en) + errorsHtml(en);
        if (en.l1) h += callout("l1", "\uD83C\uDF0D", "For Arabic-speaking learners: watch for this", "<p>" + fmt(en.l1) + "</p>");
        if (en.tip) h += callout("tip", "\uD83C\uDFAF", "Your EST exam move", "<p>" + fmt(en.tip) + "</p>");
        h += quickHtml(en);
        if (l.checklist) h += '<section class="est-lesson-section lx-card"><h3>\u2705 Checklist</h3><ul class="est-checklist">' + l.checklist.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></section>";
        h += cheatHtml(en);
        if (l.examLinks) h += '<section class="est-lesson-section lx-card"><h3>\uD83D\uDCCC Where this skill appears on the official May 2026 EST</h3><p>' + esc(l.examLinks) + '</p><p class="est-source-note">These are references to question numbers in the official paper, not copies of its questions.</p></section>';
        if (l.exit) h += callout("think", "\uD83E\uDD14", "Think about it", "<p>" + esc(l.exit) + "</p>");
        h += '<div class="est-lesson-actions">' + (l.testId ? '<button type="button" class="start-button" id="est-open-test">Take the Diagnostic Mock Test \u2192</button>' : "") + ((l.practice || l.practiceFrom) ? '<button type="button" class="start-button" id="est-start-practice">' + (l.practice ? "Start practice" : "Practice this session") + " \u2192</button>" : "") +
            '<button type="button" class="secondary-button" id="est-lesson-back">\u2190 Back to Session ' + l.session + "</button></div></div>";
        body().innerHTML = h;
        var ot = document.getElementById("est-open-test");
        if (ot) ot.onclick = function () { showESTTest(l.testId); };
        var sp = document.getElementById("est-start-practice");
        if (sp) sp.onclick = function () { showESTLessonPractice(l.practice ? id : l.practiceFrom); };
        document.getElementById("est-lesson-back").onclick = function () { showESTSession(l.session); };
        wireLearn(body(), en);
        body().querySelectorAll("[data-jump]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.getElementById(a.dataset.jump); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }; });
        var bar = document.getElementById("lx-bar");
        window.onscroll = function () {
            var el = document.getElementById("lx-bar"); if (!el) { window.onscroll = null; return; }
            var max = document.documentElement.scrollHeight - window.innerHeight; el.style.width = max > 0 ? Math.min(100, 100 * window.scrollY / max) + "%" : "0%";
        };
    }

    function verdict(p) {
        if (p >= 90) return ["\uD83C\uDF1F", "Outstanding. You have this skill."];
        if (p >= 70) return ["\uD83D\uDCAA", "Strong work. Review the questions you missed and you are there."];
        if (p >= 50) return ["\uD83C\uDF31", "Good start. Reread the lesson\u2019s big idea, then try again."];
        return ["\uD83E\uDDED", "This skill needs another pass, and that is completely normal. Reread the lesson, then try again slowly."];
    }

    function ring(p, right, total) {
        return '<div class="lx-score"><div class="lx-ring" style="--p:' + p + '"><span>' + right + "/" + total + "</span></div><div><p class=\"lx-score-title\">" + verdict(p)[0] + " " + verdict(p)[1] + "</p>";
    }

    function renderPractice(id) {
        var l = L[id], st = state[id] || (state[id] = { answers: [], checked: false });
        var theme = THEME[l.kind] || "grammar", N = l.practice.length;
        var answered = l.practice.filter(function (q, i) { return st.answers[i] !== undefined; }).length;
        var h = '<div class="lx lx-theme-' + theme + '"><header class="lx-hero lx-hero-small"><div class="lx-hero-icon" aria-hidden="true">\uD83C\uDFCB\uFE0F</div><div><p class="lx-kicker">PRACTICE \u00b7 SESSION ' + l.session + "</p><h2>" + esc(l.title) + "</h2>" +
            '<p class="lx-hook">' + (st.checked ? "Review each answer below. Every explanation shows the reasoning." : "Pick an answer for each question. You can change your mind, then press Check answers.") + "</p></div></header>";
        if (!st.checked) h += '<div class="lx-meter"><div class="lx-meter-bar"><span id="lx-meter-fill" style="width:' + (100 * answered / N) + '%"></span></div><p id="lx-meter-text">' + answered + " of " + N + " answered</p></div>";
        l.practice.forEach(function (q, qi) {
            var chosen = st.answers[qi];
            if (q.g && (qi === 0 || l.practice[qi - 1].g !== q.g)) h += '<h3 class="est-q-heading"><span>' + esc(q.g) + "</span></h3>";
            if (q.note) h += '<p class="est-source-note">' + esc(q.note) + "</p>";
            var ok = st.checked && chosen === q.a;
            h += '<div class="est-q' + (st.checked ? (ok ? " q-ok" : " q-bad") : "") + '" id="est-q-' + qi + '"><span class="lx-qnum">' + (qi + 1) + "</span>" +
                (q.ctx ? '<div class="est-q-ctx">' + ctxHtml(q.ctx) + "</div>" : "") + (q.table ? table(q.table) : "") +
                '<p class="lx-qtext"><strong>' + fmt(q.q) + '</strong></p><div class="est-options" role="group" aria-label="Question ' + (qi + 1) + '">';
            q.c.forEach(function (c, ci) {
                var cls = "est-option";
                if (chosen === ci) cls += " is-selected";
                if (st.checked && ci === q.a) cls += " is-correct";
                if (st.checked && chosen === ci && ci !== q.a) cls += " is-wrong";
                h += '<button type="button" class="' + cls + '" data-q="' + qi + '" data-c="' + ci + '" aria-pressed="' + (chosen === ci) + '"' + (st.checked ? " disabled" : "") + '><span class="est-option-letter">' + letter(ci) + "</span><span>" + esc(c) + "</span></button>";
            });
            h += "</div>";
            if (st.checked) h += '<p class="est-feedback ' + (ok ? "is-ok" : "is-bad") + '"><strong>' + (ok ? "Correct." : (chosen === undefined ? "Not answered. Correct answer: " + letter(q.a) + "." : "Not quite. Correct answer: " + letter(q.a) + ".")) + "</strong> " + fmt(q.why) + "</p>";
            h += "</div>";
        });
        if (st.checked) {
            var score = l.practice.filter(function (q, i) { return st.answers[i] === q.a; }).length, pct = Math.round(100 * score / N);
            h = h.replace('</header>', '</header><div class="lx-result">' + ring(pct, score, N) + '<p class="est-source-note">Lesson practice score only. It is not a full-test score and does not predict an official EST score.</p></div></div>');
            h += '<div class="est-lesson-actions"><button type="button" class="start-button" id="est-retry">Try again</button><button type="button" class="secondary-button" id="est-review">Review the lesson</button></div></div>';
        } else {
            h += '<div class="lx-stickybar"><span id="lx-bar-text">' + answered + " of " + N + ' answered</span><button type="button" class="start-button" id="est-check">Check answers</button></div><div class="est-lesson-actions"><button type="button" class="secondary-button" id="est-review">\u2190 Back to lesson</button></div></div>';
        }
        body().innerHTML = h;
        body().querySelectorAll(".est-option").forEach(function (b) {
            b.onclick = function () {
                st.answers[+b.dataset.q] = +b.dataset.c;
                b.parentNode.querySelectorAll(".est-option").forEach(function (o) { o.classList.toggle("is-selected", o === b); o.setAttribute("aria-pressed", o === b); });
                var n = l.practice.filter(function (q, i) { return st.answers[i] !== undefined; }).length;
                var f = document.getElementById("lx-meter-fill"), t = document.getElementById("lx-meter-text"), bt = document.getElementById("lx-bar-text");
                if (f) f.style.width = (100 * n / N) + "%"; if (t) t.textContent = n + " of " + N + " answered"; if (bt) bt.textContent = n + " of " + N + " answered";
            };
        });
        var check = document.getElementById("est-check");
        if (check) check.onclick = function () { st.checked = true; renderPractice(id); window.scrollTo(0, 0); };
        var retry = document.getElementById("est-retry");
        if (retry) retry.onclick = function () { state[id] = { answers: [], checked: false }; renderPractice(id); window.scrollTo(0, 0); };
        document.getElementById("est-review").onclick = function () { showESTLesson(id); };
    }

    window.showESTLesson = function (id) {
        if (!L[id]) { showESTCourse(); return; }
        screen(); renderLearn(id);
    };
    window.showESTLessonPractice = function (id) {
        if (!L[id]) { showESTCourse(); return; }
        screen(); renderPractice(id);
    };

    /* ---------------- practice-test player ---------------- */

    var tstate = {};
    var clock = null;

    function stopClock() { if (clock) { clearInterval(clock); clock = null; } }

    function loadTests(done, fail) {
        if (window.estTests) { done(); return; }
        fail();
    }

    function modQuestions(m) {
        var r = [];
        m.blocks.forEach(function (b) { b.questions.forEach(function (q) { r.push(q); }); });
        return r;
    }

    function modScore(m, st) {
        var qs = modQuestions(m);
        return { right: qs.filter(function (q) { return st.a[q.n] === q.a; }).length, total: qs.length, answered: qs.filter(function (q) { return st.a[q.n] !== undefined; }).length };
    }


    var SKILLS = [
        ["Parallel structure", "parallel-structure", /parallel/i],
        ["Modifiers", "dangling-modifiers", /modifier|dangling|misplaced/i],
        ["Relative pronouns", "relative-pronouns", /relative pronoun|\bwhom\b|\bwhose\b/i],
        ["Transitions", "transitions", /transition|logical connector/i],
        ["Vocabulary in context", "vocabulary-in-context", /most nearly means|as used in|meaning of the word|word best/i],
        ["Tone and attitude", "tone-attitude", /\btone\b|attitude/i],
        ["Graphs and data", "graphics-data", /graph|table|chart|\bdata\b|percent|figure/i],
        ["Function and purpose", "function-questions", /function of|why does the author|purpose of the|role does|rhetorical/i],
        ["Main idea and summary", "big-picture", /central idea|main idea|summar|primary (aim|purpose)|overall/i],
        ["Evidence and reasoning", "supporting-evidence", /evidence|supports? the|best supports|most relevant/i],
        ["Inference", "extended-reasoning", /infer|conclu|suggests|implied|most likely/i],
        ["Concision and style", "shorter-is-better", /concise|wordy|redundan|precise|style|register/i],
        ["Sentence boundaries", "sentences-fragments", /run-on|comma splice|fragment|complete sentence|independent clause|dependent clause|joins?\b/i],
        ["Punctuation", "punct-transitions-review", /comma|semicolon|colon|dash|apostrophe|punctuat|quotation|question mark/i],
        ["Agreement, tense and pronouns", "verbs-agreement-tense", /agree|tense|\bverb\b|pronoun|antecedent|subject/i],
        ["Relevance and organization", "relevance", /relevant|delete|should be added|best placed|order|paragraph/i]
    ];


    function classifyChoices(q) {
        var opts = q.c.map(function (c) { return c.replace(/^NO CHANGE$/i, "").trim(); }).filter(Boolean);
        var SK = function (name) { return SKILLS.filter(function (x) { return x[0] === name; })[0]; };
        if (opts.length < 2) return null;
        var bare = opts.map(function (o) { return o.replace(/[^a-z0-9\s]/gi, "").replace(/\s+/g, " ").trim().toLowerCase(); });
        if (bare.every(function (b) { return b === bare[0]; })) return SK("Punctuation");
        if (opts.every(function (o) { return /^(,|;|:|\u2014|\u2013|\.|\?|!|\u2026)$/.test(o); })) return SK("Punctuation");
        if (bare.every(function (b) { return /^(who|whom|whose|which|that|where|when)$/.test(b); })) return SK("Relative pronouns");
        if (bare.every(function (b) { return /^(it|its|its|they|their|them|he|him|his|she|her|we|us|our|i|me|my|you|your|theirs|there|theyre|itss)$/.test(b); })) return SK("Agreement, tense and pronouns");
        if (opts.every(function (o) { return /^(however|therefore|moreover|nevertheless|instead|also|besides|similarly|for example|for instance|in fact|in contrast|in addition|as a result|first|then|finally|thus|meanwhile|still|furthermore|consequently|otherwise|but|or|nor|yet|so|and)\b/i.test(o.replace(/^[,;\s]+/, "")); })) return SK("Transitions");
        if (opts.every(function (o) { return o.split(" ").length <= 4 && /(ed|ing|s|been|have|has|had|is|are|was|were|be|will|would|to)\b/i.test(o); })) return SK("Agreement, tense and pronouns");
        if (opts.some(function (o) { return o.split(" ").length >= 9; })) return SK("Concision and style");
        return null;
    }

    function skillMap(t, st) {
        var map = {};
        t.modules.forEach(function (m) {
            m.blocks.forEach(function (b) {
                b.questions.forEach(function (q) {
                    var text = q.q + " " + q.c.join(" "), sk = null;
                    for (var i = 0; i < SKILLS.length; i++) if (SKILLS[i][2].test(text)) { sk = SKILLS[i]; break; }
                    if (!sk) sk = classifyChoices(q);
                    var key = sk ? sk[0] : "Mixed editing";
                    var e = map[key] || (map[key] = { name: key, lesson: sk ? sk[1] : null, right: 0, total: 0 });
                    e.total++; if (st.a[q.n] === q.a) e.right++;
                });
            });
        });
        var rows = Object.keys(map).map(function (k) { return map[k]; }).filter(function (e) { return e.total >= 2; })
            .sort(function (a, b) { return a.right / a.total - b.right / b.total; });
        var weak = rows.filter(function (e) { return e.lesson; }).slice(0, 2);
        return '<div class="lx-skillmap"><h3>\uD83E\uDDED Your estimated skill map</h3><p class="est-source-note">Skills are estimated from question wording, so treat this as a guide, not a verdict.</p>' +
            rows.map(function (e) {
                var p = Math.round(100 * e.right / e.total);
                return '<div class="lx-skill"><span>' + esc(e.name) + '</span><div class="lx-skill-bar"><i style="width:' + p + '%" class="' + (p < 50 ? "low" : p < 75 ? "mid" : "high") + '"></i></div><b>' + e.right + "/" + e.total + "</b></div>";
            }).join("") +
            (weak.length ? '<p class="lx-skill-next"><strong>Revise these first:</strong> ' + weak.map(function (e) { return '<button type="button" class="lx-link" data-lesson="' + e.lesson + '">' + esc(e.name) + " \u2192</button>"; }).join(" ") + '</p><p class="est-source-note">Then use the Targeted Revision lesson to plan the next 48 hours.</p>' : "") + "</div>";
    }

    window.showESTTest = function (id) {
        if (!(window.estTestIndex || {})[id]) { showESTCourse(); return; }
        screen();
        body().innerHTML = '<p class="est-loading">Loading the test\u2026</p>';
        loadTests(function () {
            if (!window.estTests[id]) { showESTCourse(); return; }
            renderTest(id);
        }, function () {
            body().innerHTML = '<p>The test could not be loaded. Check your connection and try again.</p><button type="button" class="secondary-button" onclick="showESTCourse()">\u2190 Back to EST</button>';
        });
    };

    function renderTest(id) {
        stopClock();
        var t = window.estTests[id];
        var st = tstate[id] || (tstate[id] = { a: {}, checked: false, m: 0, onlyWrong: false });
        var mod = t.modules[st.m];
        var h = '<div class="lx lx-theme-revision"><header class="lx-hero lx-hero-small"><div class="lx-hero-icon" aria-hidden="true">\uD83D\uDCDD</div><div><p class="lx-kicker">PRACTICE TEST \u00b7 SESSION ' + t.session + "</p><h2>" + esc(t.title) + "</h2></div></header>" +
            '<div class="est-test-note"><p>' + esc(t.intro) + '</p><p class="est-source-note"><strong>Original practice.</strong> Every passage and question was written for this course. This is not an official EST test, and a score here does not predict an official score.</p></div>';

        if (st.checked) {
            var scoredRight = 0, scoredTotal = 0, rows = "";
            t.modules.forEach(function (m) {
                var sc = modScore(m, st);
                if (m.scored) { scoredRight += sc.right; scoredTotal += sc.total; }
                rows += "<tr><th scope=\"row\">" + esc(m.name) + (m.scored ? "" : " (not scored)") + "</th><td>" + sc.right + " of " + sc.total + "</td></tr>";
            });
            var unanswered = 0;
            t.modules.forEach(function (m) { var sc = modScore(m, st); unanswered += sc.total - sc.answered; });
            h += '<div class="est-result"><p><strong>Practice test score: ' + scoredRight + " of " + scoredTotal + " (" + Math.round(100 * scoredRight / scoredTotal) + '%).</strong></p>' +
                '<div class="est-table-wrap"><table class="est-module-table"><tbody>' + rows + "</tbody></table></div>" +
                (unanswered ? '<p class="est-source-note">' + unanswered + " unanswered question" + (unanswered === 1 ? " is" : "s are") + " counted as incorrect.</p>" : "") +
                '<p class="est-source-note">This is a full-test style score for this practice form only. It is separate from your single-lesson practice scores.</p>' +
                (id === "s19-diagnostic-mock" ? skillMap(t, st) : "") +
                '<label class="est-toggle"><input type="checkbox" id="est-only-wrong"' + (st.onlyWrong ? " checked" : "") + '> Show only questions I missed</label></div>';
        }

        h += '<div class="est-tabs" role="group" aria-label="Test modules">' + t.modules.map(function (m, i) {
            var sc = modScore(m, st);
            return '<button type="button" class="est-tab' + (i === st.m ? " is-active" : "") + '" data-m="' + i + '" aria-pressed="' + (i === st.m) + '">' + esc(m.name) +
                '<span>' + (st.checked ? sc.right + "/" + sc.total : sc.answered + "/" + sc.total) + "</span></button>";
        }).join("") + "</div>";

        if (t.perModule && mod.scored && !st.checked) {
            h += '<p class="est-timer-row"><button type="button" class="secondary-button" id="est-timer-btn">Start ' + t.perModule + '-minute timer</button> <span id="est-timer" aria-live="off"></span></p>';
        }

        mod.blocks.forEach(function (b) {
            var shown = b.questions.filter(function (q) { return !(st.checked && st.onlyWrong && st.a[q.n] === q.a); });
            if (!shown.length) return;
            h += '<div class="est-block' + (b.passage ? " has-passage" : "") + '">';
            if (b.passage) h += '<div class="est-passage"><h3>' + esc(b.passage.title) + "</h3>" + blocksHtml(b.passage.blocks) + "</div>";
            h += '<div class="est-block-qs">';
            shown.forEach(function (q) {
                var chosen = st.a[q.n];
                h += '<div class="est-q"><p><strong>' + q.n + ". " + fmt(q.q) + '</strong></p><div class="est-options" role="group" aria-label="Question ' + q.n + '">';
                q.c.forEach(function (c, ci) {
                    var cls = "est-option" + (chosen === ci ? " is-selected" : "") + (st.checked && ci === q.a ? " is-correct" : "") + (st.checked && chosen === ci && ci !== q.a ? " is-wrong" : "");
                    h += '<button type="button" class="' + cls + '" data-n="' + q.n + '" data-c="' + ci + '" aria-pressed="' + (chosen === ci) + '"' + (st.checked ? " disabled" : "") + '><span class="est-option-letter">' + letter(ci) + "</span><span>" + esc(c) + "</span></button>";
                });
                h += "</div>";
                if (st.checked) {
                    var ok = chosen === q.a;
                    h += '<p class="est-feedback ' + (ok ? "is-ok" : "is-bad") + '"><strong>' + (ok ? "Correct." : (chosen === undefined ? "Not answered. Correct answer: " + letter(q.a) + "." : "Not quite. Correct answer: " + letter(q.a) + ".")) + "</strong> " + fmt(q.why) + "</p>";
                }
                h += "</div>";
            });
            h += "</div></div>";
        });

        h += '<div class="est-lesson-actions">';
        if (st.m > 0) h += '<button type="button" class="secondary-button" id="est-prev-mod">\u2190 ' + esc(t.modules[st.m - 1].name) + "</button>";
        if (st.m < t.modules.length - 1) h += '<button type="button" class="secondary-button" id="est-next-mod">' + esc(t.modules[st.m + 1].name) + " \u2192</button>";
        h += st.checked ? '<button type="button" class="start-button" id="est-t-retry">Try the test again</button>' : '<button type="button" class="start-button" id="est-t-check">Check all answers</button>';
        h += '<button type="button" class="secondary-button" id="est-t-back">\u2190 Back to Session ' + t.session + "</button></div>";
        body().innerHTML = h + "</div>";

        var go = function (m) { st.m = m; renderTest(id); window.scrollTo(0, 0); };
        body().querySelectorAll(".est-tab").forEach(function (b) { b.onclick = function () { go(+b.dataset.m); }; });
        var pv = document.getElementById("est-prev-mod"), nx = document.getElementById("est-next-mod");
        if (pv) pv.onclick = function () { go(st.m - 1); };
        if (nx) nx.onclick = function () { go(st.m + 1); };
        body().querySelectorAll(".est-option").forEach(function (b) {
            b.onclick = function () {
                st.a[+b.dataset.n] = +b.dataset.c;
                b.parentNode.querySelectorAll(".est-option").forEach(function (o) { o.classList.toggle("is-selected", o === b); o.setAttribute("aria-pressed", o === b); });
                var tab = body().querySelector(".est-tab.is-active span");
                if (tab) tab.textContent = modScore(mod, st).answered + "/" + modScore(mod, st).total;
            };
        });
        var chk = document.getElementById("est-t-check");
        if (chk) chk.onclick = function () { st.checked = true; st.m = 0; renderTest(id); window.scrollTo(0, 0); };
        var rt = document.getElementById("est-t-retry");
        if (rt) rt.onclick = function () { tstate[id] = { a: {}, checked: false, m: 0, onlyWrong: false }; renderTest(id); window.scrollTo(0, 0); };
        body().querySelectorAll(".lx-link[data-lesson]").forEach(function (b) { b.onclick = function () { showESTLesson(b.dataset.lesson); }; });
        var ow = document.getElementById("est-only-wrong");
        if (ow) ow.onchange = function () { st.onlyWrong = ow.checked; renderTest(id); };
        document.getElementById("est-t-back").onclick = function () { stopClock(); showESTSession(t.session); };
        var tb = document.getElementById("est-timer-btn");
        if (tb) tb.onclick = function () {
            stopClock();
            var end = Date.now() + t.perModule * 60000, out = document.getElementById("est-timer");
            var tick = function () {
                var left = Math.max(0, Math.round((end - Date.now()) / 1000));
                out.textContent = Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2) + (left === 0 ? " \u2013 time is up. Finish your answers, then check." : " left");
                if (left === 0) stopClock();
            };
            tick(); clock = setInterval(tick, 1000);
        };
    }
})();
