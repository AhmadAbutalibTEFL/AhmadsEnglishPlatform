/* =========================================================
   IELTS LOCKED CONTENT LOADER

   Most IELTS lessons, practice sets, tests and recordings are NOT in this public
   site. They sit in a private Supabase Storage bucket ("ielts-content") that the
   server only opens for signed-in students who hold IELTS access (a code the
   administrator gave them) and for the administrator.

   After sign-in this file asks the server "do I have IELTS access?", downloads the
   locked bundle, runs it, and asks ielts.js to draw again. The server, not this
   page, decides: without access the downloads are refused.
   Needs access.js (Supabase client) to be loaded first.
   ========================================================= */
(function () {
    "use strict";
    var ns = window.IELTS = window.IELTS || {};
    var BUCKET = "ielts-content";
    var urls = {};

    ns.unlocked = false;
    ns.lockState = "checking";
    ns.media = function (src) {
        var k = src;
        try { k = decodeURIComponent(src); } catch (e) { /* keep as is */ }
        return urls[k] || src;
    };

    function done() { if (typeof ns.refresh === "function") ns.refresh(); }

    async function signedAudio(sb, dir) {
        var l = await sb.storage.from(BUCKET).list(dir, { limit: 1000 });
        if (l.error) throw l.error;
        var paths = (l.data || []).filter(function (f) { return /\.mp3$/i.test(f.name); }).map(function (f) { return dir + "/" + f.name; });
        if (!paths.length) return;
        var s = await sb.storage.from(BUCKET).createSignedUrls(paths, 4 * 60 * 60);
        if (s.error) throw s.error;
        (s.data || []).forEach(function (x) { if (x.signedUrl && x.path) urls[x.path] = x.signedUrl; });
    }

    async function run() {
        var A = window.PMEAccess;
        if (!A) { ns.lockState = "error"; return done(); }
        try {
            var s = await A.session();
            if (!s) { ns.lockState = "signedout"; return done(); }
            var r = await A.sb.rpc("has_course_access", { p_course: "ielts" });
            if (r.error) throw r.error;
            if (r.data !== true) { ns.lockState = "nocode"; return done(); }
            // fetch with a fresh query string so a cached copy is never reused after access ends
            var resp = await fetch(A.sb.supabaseUrl + "/storage/v1/object/authenticated/" + BUCKET + "/ielts-locked.js?t=" + Date.now(),
                { headers: { apikey: A.sb.supabaseKey, Authorization: "Bearer " + s.access_token } });
            if (!resp.ok) throw new Error("bundle " + resp.status);
            var code = await resp.text();
            var sc = document.createElement("script");
            sc.textContent = code;
            document.head.appendChild(sc);
            await signedAudio(A.sb, "audio/ielts-listening");
            await signedAudio(A.sb, "audio/ielts-speaking");
            if (typeof ns.useLockedContent === "function") ns.useLockedContent();
            ns.unlocked = true;
            ns.lockState = "open";
        } catch (e) {
            ns.lockState = "error";
        }
        done();
    }

    run();
})();
