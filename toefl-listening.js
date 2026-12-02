/* =========================================================
   TOEFL iBT LISTENING — original interactive learning section
   Static-site friendly: no libraries, APIs, or back end.
   Learn (lesson + 2 guided sets per task) and Practice (separate
   bank loaded from toefl-listening-practice.js -> window.toeflListeningBank).
   AUDIO: for each unit the page tries audio/listening/<unit.id>.mp3,
   then .wav. If neither file exists it silently uses browser speech
   synthesis. Drop a file in the folder and it is used automatically.
   Practice = audio plays once + Check button (answers can be changed first).
   ========================================================= */

const TOEFL_LISTENING_STORAGE_KEY = "toeflListeningProgress.v1";
const toeflListeningMastery = { pct: 80, goals: { choose: 2, conversation: 2, announcement: 2, talk: 2 } };
const toeflListeningLevelNames = { 1: "Level 1 · Foundation", 2: "Level 2 · Core", 3: "Level 3 · Advanced" };
const LS_AUDIO_DIR = "audio/listening/";

/* toeflListeningTasks: PUBLIC PREVIEW. Only the free lesson is here; the other lessons and every practice set
   are locked and load after sign-in with an access code (see course-lock.js). */
const toeflListeningTasks = {
 "choose": {
  "id": "choose",
  "title": "Listen and Choose a Response",
  "icon": "💬",
  "shortDescription": "Hear one short line and pick the most natural reply.",
  "facts": [
   {
    "value": "Heard once",
    "label": "One listening",
    "note": "The audio plays one time, so listen for the purpose of the speaker's words straight away."
   },
   {
    "value": "Best reply",
    "label": "One correct answer",
    "note": "You choose the response that fits the situation, the meaning, and the tone."
   },
   {
    "value": "Very short",
    "label": "Brief audio",
    "note": "Because the line is short, every word, especially question words, matters."
   }
  ],
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 },
 "conversation": {
  "id": "conversation",
  "title": "Listen to a Conversation",
  "icon": "🗣️",
  "shortDescription": "Follow two speakers in a campus situation and answer questions.",
  "facts": [
   {
    "value": "Heard once",
    "label": "One listening",
    "note": "The conversation plays one time, so take quick notes on the problem and the solution."
   },
   {
    "value": "Two speakers",
    "label": "Student + staff or student",
    "note": "Track who says what: the speaker with the problem and the speaker with the solution."
   },
   {
    "value": "Gist + detail",
    "label": "Question types",
    "note": "Expect questions about the purpose, specific details, and what a speaker will do next."
   }
  ],
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 },
 "announcement": {
  "id": "announcement",
  "title": "Listen to an Announcement",
  "icon": "📢",
  "shortDescription": "Understand a campus notice and the details that affect you.",
  "facts": [
   {
    "value": "Heard once",
    "label": "One listening",
    "note": "The announcement plays one time, so catch the main change and the key details."
   },
   {
    "value": "One speaker",
    "label": "Notice or update",
    "note": "A staff member gives information about a change, a rule, or an event."
   },
   {
    "value": "Details",
    "label": "What matters",
    "note": "Questions focus on the purpose, times, places, reasons, and what listeners should do."
   }
  ],
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 },
 "talk": {
  "id": "talk",
  "title": "Listen to an Academic Talk",
  "icon": "🎓",
  "shortDescription": "Follow a short lecture: main idea, details, examples, and purpose.",
  "facts": [
   {
    "value": "Heard once",
    "label": "One listening",
    "note": "The talk plays one time, so note the main idea and each example as you listen."
   },
   {
    "value": "Academic",
    "label": "Lecture-style language",
    "note": "A professor explains a concept and supports it with examples or research."
   },
   {
    "value": "Main idea → detail",
    "label": "Question focus",
    "note": "Expect questions about the main idea, details, why an example was used, and what is implied."
   }
  ],
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 }
};

/* =========================================================
   PROGRESS + HELPERS
   ========================================================= */

function loadTOEFLListeningProgress() {
    try {
        const raw = window.localStorage.getItem(TOEFL_LISTENING_STORAGE_KEY);
        const data = raw ? JSON.parse(raw) : null;
        if (data && data.sets) return data;
    } catch (error) { /* ignore */ }
    return { sets: {} };
}
function saveTOEFLListeningProgress() {
    try { window.localStorage.setItem(TOEFL_LISTENING_STORAGE_KEY, JSON.stringify(toeflListeningProgress)); } catch (error) { /* ignore */ }
}
let toeflListeningProgress = loadTOEFLListeningProgress();

function getTOEFLListeningBankSets(taskId) {
    const bank = window.toeflListeningBank;
    return bank && Array.isArray(bank[taskId]) ? bank[taskId] : [];
}
function isTOEFLListeningSetMastered(setId) {
    const entry = toeflListeningProgress.sets[setId];
    return !!entry && entry.best >= toeflListeningMastery.pct;
}
function getTOEFLListeningMasteredCount(taskId) {
    return getTOEFLListeningBankSets(taskId).filter(set => isTOEFLListeningSetMastered(set.id)).length;
}
const lsEsc = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch]));

/* =========================================================
   STYLES
   ========================================================= */

function injectTOEFLListeningStyles() {
    if (typeof injectTOEFLReadingStyles === "function") injectTOEFLReadingStyles();
    if (document.getElementById("toefl-listening-styles")) return;
    const style = document.createElement("style");
    style.id = "toefl-listening-styles";
    style.textContent = `
#toefl-listening-screen .toefl-reading-targets,#toefl-listening-task-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.ls-card-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:auto}
.ls-card-progress{margin:0 0 14px;font-size:14px;color:var(--t5)}
.ls-card-progress.is-done{color:var(--t15);font-weight:700}
.ls-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}
.ls-fact{border:1px solid var(--l3);border-radius:12px;padding:14px;background:var(--b2);text-align:left}
.ls-fact strong{display:block;color:var(--t4);font-size:18px;margin-bottom:4px}
.ls-fact span{font-size:13px;color:var(--t5);line-height:1.5}
.ls-unit{background:var(--b2);border:1px solid var(--l3);border-radius:13px;padding:18px;margin:14px 0;text-align:left}
.ls-ctx{margin:0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--t36)}
.ls-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0 12px}
.ls-controls button{min-height:44px}
.ls-msg{font-size:14px;color:var(--t16)}
.ls-msg:empty{display:none}
.ls-q{margin:14px 0 0;padding-top:12px;border-top:1px solid var(--l3)}
.ls-qtext{margin:0 0 10px;font-size:17px;line-height:1.5;font-weight:600}
.ls-opt{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;margin:6px 0;border:1px solid var(--l3);border-radius:10px;cursor:pointer;line-height:1.5;font-size:15px}
.ls-opt input{margin-top:4px;width:18px;height:18px}
.ls-opt.is-correct{border-color:var(--l9);background:var(--b14)}
.ls-opt.is-wrong{border-color:var(--l10);background:var(--b15)}
.ls-why{display:none;margin:8px 0 0;font-size:14px;color:var(--t3);line-height:1.6}
.ls-why.is-open{display:block}
.ls-transcript{display:none;margin-top:14px;padding:13px 15px;border-radius:10px;background:var(--b4);border:1px solid var(--l20);line-height:1.65;font-size:15px}
.ls-transcript.is-open{display:block}
.ls-transcript p{margin:6px 0}
.ls-result{margin-top:16px;line-height:1.65}
.ls-result:empty{display:none}
.ls-result p{margin:5px 0 0;color:var(--t5)}
.ls-hub-group{margin:18px 0 8px;font-size:18px}
.ls-hub-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--b2);border:1px solid var(--l3);border-radius:12px;padding:14px 16px;margin:8px 0;text-align:left}
.ls-hub-row.is-mastered{border-color:var(--l9);background:var(--b14)}
.ls-hub-meta{font-size:13px;color:var(--t5);margin-top:3px}
.ls-badge{display:inline-block;padding:4px 9px;border-radius:999px;font-size:12px;font-weight:700;background:var(--b6);color:var(--t5)}
.ls-badge.is-done{background:var(--b45);color:var(--t15)}
@media(max-width:850px){#toefl-listening-screen .toefl-reading-targets,#toefl-listening-task-grid,.ls-facts{grid-template-columns:1fr}}
`;
    document.head.appendChild(style);
}

/* =========================================================
   STATE + NAVIGATION
   ========================================================= */

const toeflListeningCompletedTasks = new Set();
let toeflListeningCurrentTask = null;
let toeflListeningSetIndex = 0;
let lsState = null;   // { taskId, set, practice, strict, checked, played:[] }

function lsActivity() { return document.getElementById("toefl-listening-activity"); }

function showTOEFLListening() {
    injectTOEFLListeningStyles();
    lsCleanup();
    if (typeof hideAllScreens === "function") hideAllScreens();
    const screen = document.getElementById("toefl-listening-screen");
    if (!screen) return;
    screen.style.display = "block";
    document.getElementById("toefl-listening-home").style.display = "block";
    lsActivity().style.display = "none";
    renderTOEFLListeningTaskCards();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToTOEFLListeningHome() {
    lsCleanup();
    document.getElementById("toefl-listening-home").style.display = "block";
    lsActivity().style.display = "none";
    renderTOEFLListeningTaskCards();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTOEFLListeningTaskCards() {
    const container = document.getElementById("toefl-listening-task-grid");
    if (!container) return;
    container.innerHTML = "";
    Object.values(toeflListeningTasks).forEach(task => {
        const completed = toeflListeningCompletedTasks.has(task.id);
        const total = getTOEFLListeningBankSets(task.id).length;
        const goal = Math.min(toeflListeningMastery.goals[task.id] || total, total || 1);
        const mastered = getTOEFLListeningMasteredCount(task.id);
        const goalReached = total > 0 && mastered >= goal;
        const card = document.createElement("article");
        card.className = "toefl-reading-task-card";
        card.innerHTML = `
<div class="toefl-reading-task-icon" aria-hidden="true">${task.icon}</div>
<div class="toefl-reading-card-status ${completed ? "is-complete" : ""}">${completed ? "✓ Lesson completed" : `${task.sets.length} guided sets`}</div>
<h3>${lsEsc(task.title)}</h3>
<p>${lsEsc(task.shortDescription)}</p>
<p class="ls-card-progress ${goalReached ? "is-done" : ""}">${total ? `Practice: ${mastered} of ${goal} mastery sets ${goalReached ? "✓" : ""}` : "Practice bank not loaded"}</p>
<div class="ls-card-actions">
<button type="button" class="secondary-button" data-action="learn">📘 Learn</button>
<button type="button" class="start-button" data-action="practice">🎯 Practice</button>
</div>`;
        card.querySelector('[data-action="learn"]').addEventListener("click", () => openTOEFLListeningTask(task.id));
        card.querySelector('[data-action="practice"]').addEventListener("click", () => openTOEFLListeningPractice(task.id));
        container.appendChild(card);
    });
    const count = toeflListeningCompletedTasks.size;
    const totalTasks = Object.keys(toeflListeningTasks).length;
    const progress = document.getElementById("toefl-listening-overall-progress");
    if (progress) progress.textContent = `${count} of ${totalTasks} lessons completed`;
    const bar = document.getElementById("toefl-listening-overall-bar");
    if (bar) bar.style.width = `${(count / totalTasks) * 100}%`;
}

function lsOpenActivity(html) {
    document.getElementById("toefl-listening-home").style.display = "none";
    const activity = lsActivity();
    activity.style.display = "block";
    activity.innerHTML = html;
    window.scrollTo({ top: 0, behavior: "smooth" });
    return activity;
}

/* =========================================================
   LEARN PAGE
   ========================================================= */

function openTOEFLListeningTask(taskId) {
    lsCleanup();
    toeflListeningCurrentTask = taskId;
    toeflListeningSetIndex = 0;
    renderTOEFLListeningLearn();
}

function renderTOEFLListeningLearn() {
    const task = toeflListeningTasks[toeflListeningCurrentTask];
    const facts = task.facts.map(f => `<div class="ls-fact"><strong>${lsEsc(f.value)}</strong><span><b>${lsEsc(f.label)}.</b> ${lsEsc(f.note)}</span></div>`).join("");
    const strategy = task.strategy.map((s, i) => `<li><span>${i + 1}</span><p>${lsEsc(s)}</p></li>`).join("");
    const mistakes = task.mistakes.map(m => `<li>${lsEsc(m)}</li>`).join("");
    const modules = task.lessonModules.map(m => `
<div class="toefl-reading-deep-module"><h4>${lsEsc(m.heading)}</h4><p>${lsEsc(m.intro)}</p><ul>${m.bullets.map(b => `<li>${lsEsc(b)}</li>`).join("")}</ul></div>`).join("");

    lsOpenActivity(`
<div class="toefl-reading-activity-topbar">
    <button type="button" class="secondary-button" onclick="backToTOEFLListeningHome()">← Listening home</button>
    <span class="toefl-reading-set-label">${lsEsc(task.title)} · Learn</span>
</div>
<div class="ls-facts">${facts}</div>
<div class="toefl-reading-lesson-grid">
    <div class="toefl-reading-explainer"><p class="course-label">THE TASK</p><h3>${lsEsc(task.title)}</h3><p>${lsEsc(task.explanation)}</p></div>
    <div class="toefl-reading-strategy"><h3>Strategy</h3><ol class="toefl-reading-strategy-list" style="list-style:none;padding:0;margin:0">${strategy}</ol></div>
</div>
<details class="toefl-reading-mistakes"><summary>Common mistakes to avoid</summary><ul>${mistakes}</ul></details>
<div class="toefl-reading-deep-lesson">
    <div class="toefl-reading-deep-lesson-heading"><p class="course-label">TEACHING NOTES</p><h3>Understand the task in depth</h3></div>
    <div class="toefl-reading-deep-grid">${modules}</div>
</div>
<div class="toefl-reading-practice-panel" id="ls-set-area"></div>`);
    renderListeningSet(task, task.sets[toeflListeningSetIndex], false, document.getElementById("ls-set-area"));
}

function nextTOEFLListeningGuidedSet() {
    const task = toeflListeningTasks[toeflListeningCurrentTask];
    lsCleanup();
    if (toeflListeningSetIndex < task.sets.length - 1) {
        toeflListeningSetIndex++;
        renderTOEFLListeningLearn();
        const area = document.getElementById("ls-set-area");
        if (area) area.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
        toeflListeningCompletedTasks.add(task.id);
        backToTOEFLListeningHome();
    }
}

/* =========================================================
   PRACTICE HUB + PRACTICE SETS
   ========================================================= */

function openTOEFLListeningPractice(taskId) {
    lsCleanup();
    toeflListeningCurrentTask = taskId;
    renderTOEFLListeningPracticeHub(taskId);
}

function renderTOEFLListeningPracticeHub(taskId) {
    const task = toeflListeningTasks[taskId];
    const sets = getTOEFLListeningBankSets(taskId);
    const goal = Math.min(toeflListeningMastery.goals[taskId] || sets.length, sets.length || 1);
    const mastered = getTOEFLListeningMasteredCount(taskId);
    let body = "";
    if (!sets.length) {
        body = `<p>The practice bank is not loaded yet.</p>`;
    } else {
        [1, 2, 3].forEach(level => {
            const group = sets.filter(s => s.level === level);
            if (!group.length) return;
            body += `<h4 class="ls-hub-group">${toeflListeningLevelNames[level]}</h4>`;
            group.forEach(set => {
                const entry = toeflListeningProgress.sets[set.id];
                const done = isTOEFLListeningSetMastered(set.id);
                const qCount = set.units.reduce((n, u) => n + u.qs.length, 0);
                body += `
<div class="ls-hub-row ${done ? "is-mastered" : ""}">
    <div><strong>${lsEsc(set.title)}</strong><div class="ls-hub-meta">${qCount} questions${entry ? ` · Best ${entry.best}% · ${entry.attempts} attempt${entry.attempts === 1 ? "" : "s"}` : " · Not attempted"}</div></div>
    <div><span class="ls-badge ${done ? "is-done" : ""}">${done ? "✓ Mastered" : `Goal ${toeflListeningMastery.pct}%`}</span>
    <button type="button" class="${done ? "secondary-button" : "start-button"}" onclick="openTOEFLListeningPracticeSet('${taskId}','${set.id}')">${entry ? "Practise again" : "Start"}</button></div>
</div>`;
            });
        });
    }
    lsOpenActivity(`
<div class="toefl-reading-activity-topbar">
    <button type="button" class="secondary-button" onclick="backToTOEFLListeningHome()">← Listening home</button>
    <span class="toefl-reading-set-label">${lsEsc(task.title)} · Practice</span>
</div>
<div class="toefl-reading-intro"><h3>${lsEsc(task.title)} practice</h3>
<p>Scores are saved on this device. Reach ${toeflListeningMastery.pct}% on a set to master it. Progress: <strong>${mastered} of ${goal}</strong> mastery sets. In practice sets each audio plays only once, like the real test, and answers are shown only after you press Check.</p></div>
${body}
${sets.length ? `<button type="button" class="secondary-button" onclick="resetTOEFLListeningProgress('${taskId}')">Reset ${lsEsc(task.title)} progress</button>` : ""}`);
}

function resetTOEFLListeningProgress(taskId) {
    if (!window.confirm("Reset saved practice progress for this task?")) return;
    getTOEFLListeningBankSets(taskId).forEach(set => { delete toeflListeningProgress.sets[set.id]; });
    saveTOEFLListeningProgress();
    renderTOEFLListeningPracticeHub(taskId);
}

function openTOEFLListeningPracticeSet(taskId, setId) {
    lsCleanup();
    const set = getTOEFLListeningBankSets(taskId).find(s => s.id === setId);
    if (!set) return;
    toeflListeningCurrentTask = taskId;
    const task = toeflListeningTasks[taskId];
    lsOpenActivity(`
<div class="toefl-reading-activity-topbar">
    <button type="button" class="secondary-button" onclick="openTOEFLListeningPractice('${taskId}')">← Practice hub</button>
    <span class="toefl-reading-set-label">${lsEsc(task.title)} · Practice</span>
</div>
<div class="toefl-reading-practice-panel" id="ls-set-area"></div>`);
    renderListeningSet(task, set, true, document.getElementById("ls-set-area"));
}

/* =========================================================
   SET RENDERER (shared by guided Learn sets and Practice sets)
   ========================================================= */

function lsUnitHTML(unit, i, strict, task) {
    const questions = unit.qs.map((q, j) => `
<div class="ls-q" id="ls-q-${i}-${j}">
    <p class="ls-qtext">${unit.qs.length > 1 ? `${j + 1}. ` : ""}${lsEsc(q.q)}</p>
    ${q.opts.map((o, k) => `<label class="ls-opt"><input type="radio" name="ls-${i}-${j}" value="${k}"><span>${lsEsc(o)}</span></label>`).join("")}
    <p class="ls-why" id="ls-why-${i}-${j}"><strong>Why:</strong> ${lsEsc(q.why)}</p>
</div>`).join("");
    const multi = new Set(unit.lines.map(l => l.sp)).size > 1;
    const transcript = unit.lines.map(l => `<p>${multi ? `<strong>${lsEsc(l.sp)}:</strong> ` : ""}${lsEsc(l.text)}</p>`).join("");
    return `
<div class="ls-unit" id="ls-unit-${i}">
    <p class="ls-ctx">Audio ${i + 1} · ${lsEsc(unit.ctx)}</p>
    <div class="ls-controls">
        <button type="button" class="secondary-button" data-ls-listen="${i}">🔊 ${strict ? "Listen (once)" : "Listen"}</button>
        <span class="ls-msg" id="ls-msg-${i}"></span>
    </div>
    ${questions}
    <div class="ls-transcript" id="ls-transcript-${i}"><p><strong>Transcript</strong></p>${transcript}</div>
</div>`;
}

function renderListeningSet(task, set, practice, area) {
    lsStop();
    lsState = { taskId: task.id, set, practice, strict: practice, checked: false, played: set.units.map(() => 0) };
    const qCount = set.units.reduce((n, u) => n + u.qs.length, 0);
    area.innerHTML = `
<div class="toefl-reading-practice-heading"><h3>${lsEsc(set.title)}</h3><span class="toefl-reading-progress-pill">${qCount} question${qCount === 1 ? "" : "s"}</span></div>
<p class="toefl-reading-instruction">${lsEsc(set.instruction || "Listen, choose your answers, then press Check.")}</p>
${set.units.map((u, i) => lsUnitHTML(u, i, practice, task)).join("")}
<div class="toefl-reading-actions"><button type="button" class="start-button" id="ls-check-btn">Check my answers</button></div>
<div class="ls-result" id="ls-result"></div>`;
    area.querySelectorAll("[data-ls-listen]").forEach(btn => btn.addEventListener("click", () => lsListen(Number(btn.dataset.lsListen), btn)));
    document.getElementById("ls-check-btn").addEventListener("click", lsCheckSet);
}

/* =========================================================
   AUDIO: real file first, browser speech as a silent fallback
   ========================================================= */

let lsAudio = null, lsToken = 0;
const lsMissingAudio = new Set();   // unit ids with no audio file found

function lsStop() {
    lsToken++;
    if (lsAudio) { lsAudio.onerror = null; lsAudio.onended = null; lsAudio.pause(); lsAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function lsCleanup() { lsStop(); lsState = null; }

function lsPlayUnit(unit, onFail) {
    lsStop();
    const token = lsToken;
    if (lsMissingAudio.has(unit.id)) { if (!lsSpeak(unit, token)) onFail(); return; }
    const exts = ["mp3", "wav"];
    const tryFile = idx => {
        if (token !== lsToken) return;
        if (idx >= exts.length) { lsMissingAudio.add(unit.id); if (!lsSpeak(unit, token)) onFail(); return; }
        const audio = new Audio((window.PMEMedia && window.PMEMedia.get(`${LS_AUDIO_DIR}${unit.id}.${exts[idx]}`)) || `${LS_AUDIO_DIR}${unit.id}.${exts[idx]}`);
        lsAudio = audio;
        audio.onerror = () => { if (token === lsToken) tryFile(idx + 1); };
        const started = audio.play();
        if (started && started.catch) started.catch(() => { /* error event handles missing files */ });
    };
    tryFile(0);
}

function lsSpeak(unit, token) {
    if (!("speechSynthesis" in window)) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const all = synth.getVoices();
    const us = all.filter(v => /en[-_]US/i.test(v.lang));
    const voices = us.length ? us : all.filter(v => /^en/i.test(v.lang));
    const names = [];
    const queue = [];
    unit.lines.forEach(line => {
        if (!names.includes(line.sp)) names.push(line.sp);
        const k = names.indexOf(line.sp);
        (line.text.match(/[^.!?]+[.!?]*/g) || [line.text]).forEach(chunk => queue.push({ text: chunk.trim(), k }));
    });
    const next = () => {
        if (token !== lsToken) return;
        const item = queue.shift();
        if (!item || !item.text) { if (item) next(); return; }
        const utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = "en-US";
        utter.rate = 0.95;
        utter.pitch = item.k % 2 ? 0.8 : 1;
        if (voices.length) utter.voice = voices[item.k % voices.length];
        utter.onend = next;
        utter.onerror = next;
        synth.speak(utter);
    };
    next();
    return true;
}

function lsListen(i, btn) {
    if (!lsState) return;
    if (lsState.strict && !lsState.checked && lsState.played[i] >= 1) return;
    const msg = document.getElementById(`ls-msg-${i}`);
    msg.textContent = "";
    lsPlayUnit(lsState.set.units[i], () => { msg.textContent = "Your browser cannot play audio. Try Chrome, Edge, or Safari."; });
    lsState.played[i]++;
    if (lsState.strict && !lsState.checked) { btn.disabled = true; btn.textContent = "🔊 Played"; }
}

/* =========================================================
   CHECK + RESULT
   ========================================================= */

function lsCheckSet() {
    if (!lsState || lsState.checked) return;
    const { set, practice, taskId } = lsState;
    let total = 0, right = 0, unanswered = 0;
    set.units.forEach((u, i) => u.qs.forEach((q, j) => {
        total++;
        if (!document.querySelector(`input[name="ls-${i}-${j}"]:checked`)) unanswered++;
    }));
    if (unanswered && !window.confirm(`${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered. Check anyway?`)) return;

    lsStop();
    lsState.checked = true;
    set.units.forEach((u, i) => {
        u.qs.forEach((q, j) => {
            const sel = document.querySelector(`input[name="ls-${i}-${j}"]:checked`);
            const picked = sel ? Number(sel.value) : -1;
            if (picked === q.ans) right++;
            document.querySelectorAll(`input[name="ls-${i}-${j}"]`).forEach(input => {
                input.disabled = true;
                const label = input.closest(".ls-opt");
                const k = Number(input.value);
                if (k === q.ans) label.classList.add("is-correct");
                else if (k === picked) label.classList.add("is-wrong");
            });
            document.getElementById(`ls-why-${i}-${j}`).classList.add("is-open");
        });
        document.getElementById(`ls-transcript-${i}`).classList.add("is-open");
        const btn = document.querySelector(`[data-ls-listen="${i}"]`);
        if (btn) { btn.disabled = false; btn.textContent = "🔊 Replay"; }
    });

    const pct = Math.round((right / total) * 100);
    const mastered = pct >= toeflListeningMastery.pct;
    let extra = "";
    if (practice) {
        const entry = toeflListeningProgress.sets[set.id] || { best: 0, attempts: 0 };
        entry.best = Math.max(entry.best, pct);
        entry.attempts++;
        toeflListeningProgress.sets[set.id] = entry;
        saveTOEFLListeningProgress();
        extra = `<p>Best score on this set: ${entry.best}%.</p>`;
    }
    const nextStep = practice
        ? `<div class="toefl-reading-actions" style="margin-top:12px"><button type="button" class="start-button" onclick="openTOEFLListeningPracticeSet('${taskId}','${set.id}')">Try again</button> <button type="button" class="secondary-button" onclick="openTOEFLListeningPractice('${taskId}')">← Practice hub</button></div>`
        : `<div class="toefl-reading-actions" style="margin-top:12px"><button type="button" class="secondary-button" onclick="renderTOEFLListeningLearn()">Try this set again</button> <button type="button" class="start-button" onclick="nextTOEFLListeningGuidedSet()">${toeflListeningSetIndex < toeflListeningTasks[taskId].sets.length - 1 ? "Next guided set →" : "Finish lesson ✓"}</button></div>`;
    document.getElementById("ls-result").innerHTML = `
<h3>${right} of ${total} correct (${pct}%)</h3>
<p>${mastered ? "Excellent. This is a mastery-level score." : `Mastery goal: ${toeflListeningMastery.pct}%. Read the explanations, replay the audio, and try again.`}</p>${extra}${nextStep}`;
    document.getElementById("ls-result").scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("ls-check-btn").disabled = true;
}
