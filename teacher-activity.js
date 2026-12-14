/* Teacher page-open signal (PassMyEnglish and the classroom).
   Runs only for a signed-in TEACHER (the same Supabase account list BookMyClass uses). Students are never recorded.
   Counts a minute only while the page is visible and was used in the last 2 minutes (or, in the classroom, while a lesson call is joined).
   Sends nothing about pages or content. The server ignores it unless the admin has switched tracking on. */
(function () {
  "use strict";
  var TICK = 5000, SEND_EVERY = 12, IDLE_MS = 120000;
  function start(sb, platform, opts) {
    opts = opts || {};
    var st = { timer: null, acc: 0, ticks: 0, lastInput: Date.now(), stopped: false, checking: false };
    function stop() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
    function active() {
      if (document.visibilityState !== "visible") return false;
      if (opts.keepAlive && opts.keepAlive()) return true;
      return Date.now() - st.lastInput < IDLE_MS;
    }
    function run() {
      if (st.timer || st.stopped) return;
      st.lastInput = Date.now();
      // App-open call: lets the server store this teacher's real sign-in once. Counts no activity.
      try { Promise.resolve(sb.rpc("teacher_heartbeat", { p_platform: platform, p_seconds: 0 })).then(function (r) { if (r && r.data === false) { st.stopped = true; stop(); } }).catch(function () {}); } catch (e) {}
      st.timer = setInterval(function () {
        if (active()) st.acc += TICK / 1000;
        if (++st.ticks % SEND_EVERY) return;
        if (st.acc <= 0) return;
        var sec = Math.round(st.acc);
        Promise.resolve(sb.rpc("teacher_heartbeat", { p_platform: platform, p_seconds: sec })).then(function (r) {
          if (!r || r.error) return;
          if (r.data === false) { st.stopped = true; stop(); return; }
          st.acc = Math.max(0, st.acc - sec);
        }).catch(function () {});
      }, TICK);
    }
    function check() {
      if (st.checking) return; st.checking = true;
      Promise.resolve(sb.auth.getSession()).then(function (r) {
        var s = r && r.data && r.data.session;
        if (!s) { stop(); return null; }
        return Promise.resolve(sb.rpc("get_my_teacher")).then(function (t) {
          if (t && t.data && t.data.length) run(); else stop();
        });
      }).catch(function () {}).then(function () { st.checking = false; });
    }
    ["pointerdown", "keydown", "touchstart", "scroll", "mousemove"].forEach(function (e) {
      addEventListener(e, function () { st.lastInput = Date.now(); }, { passive: true, capture: true });
    });
    try { sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_IN" || ev === "SIGNED_OUT") { st.stopped = false; setTimeout(check, 0); } }); } catch (e) {}
    check();
    return { stop: stop };
  }
  window.PMEActivity = { start: start };
  if (window.PMEAccess && window.PMEAccess.sb) start(window.PMEAccess.sb, "passmyenglish");
})();
