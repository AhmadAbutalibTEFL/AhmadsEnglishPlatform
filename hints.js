/* =========================================================
   INFO HINTS ("i in a circle")
   Small round "i" buttons next to headings. Tap one to read a short, plain explanation of
   that part of the site; tap again (or press Esc, or tap elsewhere) to close it. One note
   is open at a time. Same look and behaviour as the BookMyClass hints.
   The site is in English only, so the texts are English only.
   To add a hint: add a line to HINTS (CSS selector for the heading, optional exact heading
   text, and the message).
   ========================================================= */
(function () {
    "use strict";
    var HINTS = [
        /* home */
        { sel: "#courses-heading", msg: "Choose a course. Each course has a free preview. To open everything, you need a code from your teacher. Enter it on the My access page (link at the top of the page)." },
        /* IELTS */
        { sel: "#ielts-heading", text: "IELTS Preparation", msg: "Start with Guided Course for a step-by-step path, or Practice Library to choose a skill yourself. One lesson is free. The rest open with a code from your teacher." },
        { sel: "#ielts-heading", text: "Guided Course", msg: "Follow the lessons from top to bottom. Tap a lesson to open it. A lock means you need a code." },
        { sel: "#ielts-heading", text: "Practice Library", msg: "Pick a skill (Listening, Reading, Writing or Speaking), then choose a lesson or a practice set." },
        { sel: "#ielts-heading", text: "Listening", msg: "Press play to hear each recording. Answer the questions, then press Check to see your score and the explanations. Use headphones if you can." },
        { sel: "#ielts-heading", text: "Reading", msg: "Read the passage, answer the questions, then check your answers. Each lesson explains one question type." },
        { sel: "#ielts-heading", text: "Writing", msg: "Read the task, write your answer, then compare it with the tips and the marking guide on the page." },
        { sel: "#ielts-heading", text: "Speaking", msg: "Listen to the question, say your answer out loud, then compare it with the model answer and tips." },
        /* EST */
        { sel: "#est-course-screen h2", text: "EST Preparation", msg: "Tap 'Open the new course' to see the lessons. One lesson is free. The rest open with a code from your teacher." },
        { sel: "#est-path-screen .ep-hero h2", text: "EST Course", msg: "Tap a lesson. Each lesson has steps: Lesson, Tips, Example, Quick check, then Practice. A lock means you need a code." },
        /* TOEFL */
        { sel: "#toefl-course-screen h2", text: "TOEFL Preparation", msg: "There are four sections. Tap one, then choose a task. Do Learn first, then Practice. One lesson is free. The rest open with a code from your teacher." },
        { sel: "#toefl-reading-screen h2", msg: "Choose a task. Learn explains it with guided practice. Practice gives you full sets to try. A lock means you need a code." },
        { sel: "#toefl-writing-screen h2", msg: "Choose a task. Learn explains it with guided practice. Practice gives you full sets to try. A lock means you need a code." },
        { sel: "#toefl-speaking-screen h2", msg: "Choose a task. Listen, then record yourself with your microphone. Your phone will ask permission to use the microphone. Your recording stays on your device." },
        { sel: "#toefl-listening-screen h2", msg: "Choose a task. Press Listen to hear the recording, then answer the questions. Use headphones if you can." },
        /* My access (account.html) */
        { sel: "#out h1", msg: "Sign in with the Google account you want to use for your course. After that you can type the code your teacher gave you." },
        { sel: "#acc-title", msg: "This page shows the courses you can open and the date your access ends." },
        { sel: "#code-title", msg: "Type the code your teacher gave you, then press Unlock. A code works only once, for the Google account you are signed in with. Your access time starts when you unlock." },
        /* Menu */
        { sel: "#side-account-label", msg: "Sign in with Google to use your course code. My access shows your courses and when they end. Sign out lets another person use this phone." },
        /* Admin */
        { sel: "#sh-title", msg: "Press Send on WhatsApp, or Copy message and paste it anywhere. The student opens the link, signs in with Google and presses Unlock. The code is already typed in." },
        { sel: "#mk-title", msg: "1. Tick the courses. 2. Choose how long the access lasts. 3. Press Make code. 4. Copy the code and send it to the student. The code works once." },
        { sel: "#st-title", msg: "Everyone who has access now. Revoke stops their access right away. Renew adds more time." },
        { sel: "#cd-title", msg: "Every code you made. An unused code can still be cancelled." }
    ];
    var openNote = null, openBtn = null, seq = 0;

    function close() {
        if (openNote) openNote.remove();
        if (openBtn) { openBtn.classList.remove("on"); openBtn.setAttribute("aria-expanded", "false"); }
        openNote = openBtn = null;
    }
    function toggle(btn, host, msg) {
        var was = openBtn === btn; close();
        if (was) return;
        var n = document.createElement("div");
        n.className = "pme-infn"; n.setAttribute("role", "note"); n.setAttribute("aria-live", "polite"); n.textContent = msg;
        host.parentNode.insertBefore(n, host.nextSibling);
        btn.classList.add("on"); btn.setAttribute("aria-expanded", "true");
        openNote = n; openBtn = btn;
    }
    function add(host, msg) {
        if (host.getAttribute("data-pme-hint")) return;
        host.setAttribute("data-pme-hint", "1");
        var b = document.createElement("button");
        b.type = "button"; b.className = "pme-inf"; b.setAttribute("aria-label", "More info"); b.setAttribute("aria-expanded", "false");
        b.innerHTML = '<span aria-hidden="true">i</span>';
        b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggle(b, host, msg); });
        host.appendChild(b);
    }
    function scan() {
        HINTS.forEach(function (h) {
            var els = document.querySelectorAll(h.sel);
            for (var i = 0; i < els.length; i++) {
                var el = els[i];
                if (el.getAttribute("data-pme-hint")) continue;
                if (h.text && el.textContent.replace(/\s+/g, " ").trim() !== h.text) continue;
                add(el, h.msg);
            }
        });
    }
    var timer = null;
    function later() { if (timer) return; timer = setTimeout(function () { timer = null; scan(); }, 80); }
    document.addEventListener("click", function (e) { if (openNote && !e.target.closest(".pme-inf") && !e.target.closest(".pme-infn")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    function start() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
