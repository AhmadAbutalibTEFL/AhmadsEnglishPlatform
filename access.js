/* PassMyEnglish access: sign in with Google, redeem a course code, see my courses.
   Uses the same Supabase project as BookMyClass (public publishable key, safe in the page).
   The server decides who has access; this file only asks it. */
(function () {
  "use strict";
  var SB_URL = "https://crtxvqamgksiigfpmxvg.supabase.co";
  var SB_KEY = "sb_publishable_yzbx9HqvX-fodzJYbVZLnQ_sx8MS_lf";
  var COURSES = { ielts: "IELTS", toefl: "TOEFL", est: "EST", general: "General English" };
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });

  function $(id) { return document.getElementById(id); }
  function setText(el, t) { el.textContent = t == null ? "" : String(t); }
  function fmtDate(s) {
    if (!s) return "no end date";
    return new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  async function session() { var r = await sb.auth.getSession(); return r.data.session; }
  function signIn() {
    return sb.auth.signInWithOAuth({ provider: "google",
      options: { redirectTo: location.origin + location.pathname } });
  }
  function signOut() { return sb.auth.signOut().then(function () { location.reload(); }); }
  function friendly(err) {
    var m = (err && (err.message || err)) + "";
    if (/admin_only/.test(m)) return "Only the administrator can do this.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "No internet connection. Try again.";
    return "Something went wrong. Try again.";
  }
  window.PMEAccess = { sb: sb, $: $, el: el, setText: setText, fmtDate: fmtDate, COURSES: COURSES,
    session: session, signIn: signIn, signOut: signOut, friendly: friendly };
})();
