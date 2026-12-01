/* =========================================================
   EST and TOEFL LOCKED CONTENT LOADER (and lock screens)

   Only a free preview of EST and TOEFL is in this public site. The other lessons,
   practice sets, tests, handout PDFs and recordings sit in private Supabase Storage
   buckets ("est-content", "toefl-content") that the server opens only for signed-in
   students who hold access to that course (a code from the administrator) and for
   the administrator. The server, not this page, decides.
   Needs access.js (Supabase client) to be loaded first.
   ========================================================= */
(function () {
    "use strict";
    var urls = {};
    window.PMEMedia = { get: function (p) { return urls[p] || null; } };
    window.PMELock = { est: "checking", toefl: "checking" };

    function lockMsg(st) {
        if (st === "checking") return "Checking your access...";
        if (st === "error") return "Could not check your access. Check your internet connection and reload the page.";
        if (st === "signedout") return "This part of the course is locked. Sign in with Google, then enter the code from your teacher. No code? Ask the administrator for a code.";
        return "This part of the course is locked. Ask the administrator for a code, then enter it on the My access page.";
    }
    function lockCard(course, extra) {
        var st = window.PMELock[course], btn = "";
        if (st === "signedout") btn = '<a class="primary-button" href="account.html">Sign in and enter a code</a>';
        else if (st === "nocode") btn = '<a class="primary-button" href="account.html">Enter a code</a>';
        return '<div class="pme-lockcard" role="status"><h3>\uD83D\uDD12 Locked</h3><p>' + lockMsg(st) + "</p>" + btn + "</div>" + (extra || "");
    }
    function g(name) { return window[name]; }
    function tasksOf(varName) { try { return (new Function("return " + varName))(); } catch (e) { return {}; } }

    /* ---------- TOEFL screens ---------- */
    var SECS = [
        { id: "reading", Name: "Reading", tasks: "toeflReadingTasks" },
        { id: "writing", Name: "Writing", tasks: "toeflWritingTasks" },
        { id: "speaking", Name: "Speaking", tasks: "toeflSpeakingTasks" },
        { id: "listening", Name: "Listening", tasks: "toeflListeningTasks" }
    ];
    SECS.forEach(function (S) {
        var N = "TOEFL" + S.Name;
        function showLock() {
            var home = document.getElementById("toefl-" + S.id + "-home"), act = document.getElementById("toefl-" + S.id + "-activity");
            if (!home || !act) return;
            home.style.display = "none"; act.style.display = "block";
            act.innerHTML = lockCard("toefl", '<div class="toefl-reading-card-actions"><button type="button" class="secondary-button" onclick="backTo' + N + 'Home()">\u2039 Back</button></div>');
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
        S.showLock = showLock;
        ["openTOEFL" + S.Name + "Task"].forEach(function (fn) {
            var orig = g(fn); if (typeof orig !== "function") return;
            window[fn] = function (taskId) { var t = tasksOf(S.tasks)[taskId]; if (t && t.locked) return showLock(); return orig.apply(this, arguments); };
        });
        ["openTOEFL" + S.Name + "Practice", "openTOEFL" + S.Name + "PracticeSet"].forEach(function (fn) {
            var orig = g(fn); if (typeof orig !== "function") return;
            window[fn] = function () { if (window.PMELock.toefl !== "open") return showLock(); return orig.apply(this, arguments); };
        });
        var rc = g("renderTOEFL" + S.Name + "TaskCards");
        if (typeof rc === "function") window["renderTOEFL" + S.Name + "TaskCards"] = function () {
            var r = rc.apply(this, arguments);
            var grid = document.getElementById("toefl-" + S.id + "-task-grid");
            if (grid) {
                var vals = Object.values(tasksOf(S.tasks));
                Array.prototype.forEach.call(grid.children, function (card, i) {
                    var t = vals[i]; if (!t || !t.locked) return;
                    var st = card.querySelector('[class*="card-status"]'); if (st) st.textContent = "\uD83D\uDD12 Locked";
                    var pr = card.querySelector('[class*="card-progress"]'); if (pr) pr.textContent = "Needs an access code";
                });
                if (window.PMELock.toefl !== "open") Array.prototype.forEach.call(grid.children, function (card) {
                    var pr = card.querySelector('[class*="card-progress"]'); if (pr && !/Needs an access code/.test(pr.textContent)) pr.textContent = "Needs an access code";
                });
            }
            return r;
        };
    });

    /* ---------- old EST lessons and tests ---------- */
    function estLessonLock() {
        if (typeof window.hideAllScreens === "function") window.hideAllScreens();
        var scr = document.getElementById("est-lesson-screen"), b = document.getElementById("est-lesson-body");
        if (!scr || !b) return;
        scr.style.display = "block";
        b.innerHTML = lockCard("est", '<div class="toefl-reading-card-actions"><button type="button" class="secondary-button" onclick="showESTCourse()">\u2039 Back to EST</button></div>');
        window.scrollTo(0, 0);
    }
    ["showESTLesson", "showESTLessonPractice", "showESTTest"].forEach(function (fn) {
        var orig = g(fn); if (typeof orig !== "function") return;
        window[fn] = function () { if (window.PMELock.est !== "open") return estLessonLock(); return orig.apply(this, arguments); };
    });

    /* ---------- refresh after the locked content arrives ---------- */
    function refresh(course) {
        if (course === "toefl") {
            SECS.forEach(function (S) {
                var act = document.getElementById("toefl-" + S.id + "-activity"), home = document.getElementById("toefl-" + S.id + "-home");
                if (act && act.querySelector(".pme-lockcard")) { var b = g("backToTOEFL" + S.Name + "Home"); if (b) b(); }
                else if (home && home.offsetParent !== null) { var r = g("renderTOEFL" + S.Name + "TaskCards"); if (r) r(); }
            });
        } else {
            var ls = document.getElementById("est-lesson-body"), ps = document.getElementById("est-path-screen");
            if ((ls && ls.querySelector(".pme-lockcard") && ls.offsetParent !== null) || (ps && ps.style.display === "block" && ps.querySelector(".pme-lockcard"))) { if (typeof window.showESTPath === "function") window.showESTPath(); }
            else if (ps && ps.style.display === "block" && typeof window.showESTPath === "function" && ps.querySelector(".ep-units")) window.showESTPath();
        }
    }

    async function signed(sb, bucket, dir) {
        var l = await sb.storage.from(bucket).list(dir, { limit: 1000 });
        if (l.error) throw l.error;
        var paths = (l.data || []).filter(function (f) { return /\.(mp3|wav|pdf)$/i.test(f.name); }).map(function (f) { return dir + "/" + f.name; });
        if (!paths.length) return;
        var s = await sb.storage.from(bucket).createSignedUrls(paths, 4 * 60 * 60);
        if (s.error) throw s.error;
        (s.data || []).forEach(function (x) { if (x.signedUrl && x.path) urls[x.path] = x.signedUrl; });
    }

    async function load(course, bucket, file, dirs) {
        var A = window.PMEAccess;
        try {
            if (!A) { window.PMELock[course] = "error"; return; }
            var s = await A.session();
            if (!s) { window.PMELock[course] = "signedout"; return; }
            var r = await A.sb.rpc("has_course_access", { p_course: course });
            if (r.error) throw r.error;
            if (r.data !== true) { window.PMELock[course] = "nocode"; return; }
            // fresh query string so a cached copy is never reused after access ends
            var resp = await fetch(A.sb.supabaseUrl + "/storage/v1/object/authenticated/" + bucket + "/" + file + "?t=" + Date.now(),
                { headers: { apikey: A.sb.supabaseKey, Authorization: "Bearer " + s.access_token } });
            if (!resp.ok) throw new Error("bundle " + resp.status);
            var code = await resp.text();
            var sc = document.createElement("script");
            sc.textContent = code;
            document.head.appendChild(sc);
            for (var i = 0; i < dirs.length; i++) await signed(A.sb, bucket, dirs[i]);
            window.PMELock[course] = "open";
        } catch (e) { window.PMELock[course] = "error"; }
    }

    Promise.all([
        load("est", "est-content", "est-locked.js", ["pdfs"]).then(function () { refresh("est"); }),
        load("toefl", "toefl-content", "toefl-locked.js", ["audio/listening", "audio/speaking"]).then(function () { refresh("toefl"); })
    ]);
})();
