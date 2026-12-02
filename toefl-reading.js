/* =========================================================
   TOEFL iBT READING — original interactive learning section
   Static-site friendly: no libraries, APIs, or back end.
   Pass 1: Learn (lessons + guided sets) and Practice (separate bank, loaded from toefl-reading-practice.js).
   All passages, questions, and explanations are original.
   ========================================================= */

/* toeflReadingTasks: PUBLIC PREVIEW. Only the free lesson is here; the other lessons and every practice set
   are locked and load after sign-in with an access code (see course-lock.js). */
const toeflReadingTasks = {
 "complete": {
  "id": "complete",
  "title": "Complete the Words",
  "icon": "🔤",
  "shortDescription": "Rebuild partly shown words in an academic paragraph using grammar, connectors, and context.",
  "facts": {
   "items": [
    {
     "value": "10 words",
     "label": "Partly shown words per paragraph",
     "note": "The beginning of each word is printed; you type only the missing letters."
    },
    {
     "value": "About 70–90 words",
     "label": "Typical paragraph length",
     "note": "Based on published practice material. The ETS specification gives no exact length for this task."
    },
    {
     "value": "50 items · ~30 min",
     "label": "Whole Reading section (ETS)",
     "note": "Complete the Words, Read in Daily Life, and Read an Academic Passage share this section."
    }
   ],
   "note": "How many paragraphs you see depends on how the adaptive section routes you, and sources differ: some prep sites report two paragraphs, while the ETS blueprint lists a target of 30 Complete the Words items across the section. Check the official ETS practice materials for the current number."
  },
  "explanation": "You read a short academic-style paragraph in which several words are only partly shown. The beginning of each word is printed, and each missing letter has its own slot. You type only the missing letters. The task rewards careful reading, because the missing words are usually recoverable from grammar, from the relationship between ideas, and from the exact number of missing letters.",
  "strategy": [
   "Read the whole paragraph once before typing anything.",
   "Decide what job the missing word does: connector, verb, noun, adjective, adverb, or preposition.",
   "Combine the printed beginning, the number of slots, and the sentence meaning.",
   "Check the spelling letter by letter, then reread the sentence.",
   "If a gap is blocking you, skip it and return after solving the easier ones."
  ],
  "mistakes": [
   "Guessing from the first letters without reading the sentence.",
   "Ignoring the number of slots, which is a built-in clue.",
   "Typing the whole word instead of only the missing letters.",
   "Choosing a word that fits the meaning but not the grammar.",
   "Spelling a word the way it sounds instead of the way it is written."
  ],
  "lessonModules": [
   {
    "heading": "1. What the task asks you to do",
    "intro": "In each practice paragraph here, ten words are incomplete. The printed beginning stays on the screen and every missing letter has its own slot. Your job is to supply exactly the missing letters.",
    "bullets": [
     "The number of slots is information. If a word begins with ‘con’ and has four slots, your answer must have seven letters in total.",
     "Spelling counts. A word with the right meaning but one wrong, missing, or doubled letter is not an exact match.",
     "You do not need specialist knowledge. The paragraph supplies the topic, and grammar plus connectors supply most of the rest.",
     "Format facts: practice paragraphs usually run about 70–90 words with 10 gaps. The Reading section as a whole has 50 items and about 30 minutes of base time (ETS). The number of paragraphs you meet depends on the adaptive route, so check the current ETS practice materials."
    ]
   },
   {
    "heading": "2. A four-step routine for every gap",
    "intro": "Use the same order each time. A routine reduces guessing and keeps you calm when the clock is running.",
    "bullets": [
     "Read first. Finish the sentence, then read the sentence before it. Many gaps depend on what the previous sentence said.",
     "Name the job. Ask whether the gap needs a connector, a noun, a verb, an adjective, an adverb, or a preposition.",
     "Test candidates. Think of a word that fits the job, then check it against the printed letters and the slot count.",
     "Verify. Type the letters, reread the whole sentence, and confirm that grammar, meaning, and spelling all agree.",
     "Skip and return if you are stuck. A later sentence often reveals the contrast, the cause, or the topic you were missing."
    ]
   },
   {
    "heading": "3. Let grammar narrow the options",
    "intro": "Before searching your memory for vocabulary, decide what kind of word can appear in the gap. This removes most wrong candidates immediately.",
    "bullets": [
     "After a modal verb such as can, may, or must, expect a base-form verb: can adapt, may help. Do not add -s, -ed, or -ing.",
     "After a determiner such as the, these, or some, expect a noun phrase. Check whether the noun should be singular or plural.",
     "Before a noun, expect an adjective: a reliable method. Before an adjective or a verb, an adverb is often possible: highly effective, quickly changes.",
     "After to, decide whether it is an infinitive (to observe) or a preposition (to a decision). The following word tells you which.",
     "Subject–verb agreement helps: ‘the results show’ but ‘the result shows’. A plural subject usually means a verb without -s.",
     "Grammar rarely works alone. Confirm every candidate with meaning, the printed letters, and the slot count."
    ]
   },
   {
    "heading": "4. Connectors: decide the relationship first",
    "intro": "Many gaps in academic paragraphs are connectors. Do not search for a word first; decide how the two ideas relate, then choose a connector that expresses that relationship.",
    "bullets": [
     "Contrast: however, nevertheless, although, whereas, unlike, in contrast, yet. Ask whether the second idea goes against the first.",
     "Addition: moreover, furthermore, in addition, also, besides. Ask whether the second idea adds another point in the same direction.",
     "Result: therefore, consequently, as a result, thus, so. Ask whether the second idea happens because of the first.",
     "Reason: because, since, as, due to, owing to. Ask whether the clause explains why something happened.",
     "Condition and alternative: if, unless, otherwise, provided that. ‘Otherwise’ means ‘if not’; it warns about what would happen if the condition is not met.",
     "Time: after, before, while, during, until, once. Check whether the events happen at the same time or one after the other.",
     "Punctuation helps. A connector at the start of a sentence is usually followed by a comma. A word after a semicolon is often a connector such as ‘however’ or ‘otherwise’."
    ]
   },
   {
    "heading": "5. Fixed phrases and collocations",
    "intro": "Academic English repeats the same word combinations. If you recognise the phrase, the missing word often appears automatically. Learn phrases, not isolated words.",
    "bullets": [
     "as a result of, in contrast to, in addition to, according to, depend on, rely on, lead to, contribute to, play a role in.",
     "a wide range of, a number of, a variety of, the majority of, in terms of, on the other hand, for example, for instance.",
     "Verb + preposition pairs are common targets: focus on, result in, consist of, account for, benefit from.",
     "Collocations pair words that sound natural together: conduct research, draw a conclusion, raise awareness, reach an agreement, face a challenge.",
     "When you see a printed beginning that matches a phrase you know, test the whole phrase aloud in your head before typing."
    ]
   },
   {
    "heading": "6. Word families and endings",
    "intro": "The ending of a word often shows its job. Use endings as clues, not as absolute rules, and always confirm with the sentence.",
    "bullets": [
     "Noun endings: -tion, -sion, -ment, -ness, -ity, -ance, -ence, -ism, -er/-or (a person or thing that does something).",
     "Adjective endings: -ive, -ous, -ful, -less, -al, -ical, -able, -ible, -ic.",
     "Adverb ending: -ly. Be careful: some adverbs have no -ly (fast, well), and some -ly words are adjectives (friendly).",
     "Verb endings: -ize/-ise, -ify, -en, -ate. Verbs also change with the sentence: study, studies, studied, studying.",
     "Comparatives and superlatives: -er and -est, or more/most. A comparison usually contains than, or a context that sets two things side by side.",
     "Prefixes add meaning: un-, re-, dis-, mis-, over-, under-. If the printed beginning is a prefix, ask what the base word could be."
    ]
   },
   {
    "heading": "7. Spelling traps",
    "intro": "The task is about written English, so sound-based guessing is risky. Check the form you type.",
    "bullets": [
     "Double letters: occur, occurred, necessary, accommodate. Count the slots; a double letter changes the length.",
     "-ence/-ance and -ible/-able endings look similar and are often confused. The printed beginning and the slot count help you decide.",
     "Silent or unexpected letters: knowledge, receive, environment, government. Learn the spelling of academic words as whole shapes.",
     "Plural and singular endings can differ by one letter. Look at the verb and determiner nearby to decide.",
     "Keep British or American spelling consistent within the task if the paragraph shows a clear pattern, but check the printed letters first."
    ]
   },
   {
    "heading": "8. Worked examples (written out so you can see the reasoning)",
    "intro": "These examples are not part of the practice sets. Read the reasoning, then use the same steps in the live gaps.",
    "bullets": [
     "‘Heavy rain fell all night. As a re____, several roads closed.’ The fixed phrase ‘as a ___’ links a cause to a result. The beginning ‘re’ plus four slots gives r-e-s-u-l-t, and the missing letters are s-u-l-t.",
     "‘Students who read widely tend to ac____ new vocabulary quickly.’ After ‘to’ comes a base verb, and the meaning is ‘gain’. The word ‘acquire’ fits, and the missing letters are q-u-i-r-e.",
     "‘The experiment produced reli____ results.’ Before the noun ‘results’ an adjective is needed, and -able forms adjectives meaning ‘can be …’. The word is ‘reliable’ and the missing ending is a-b-l-e.",
     "‘The first method was cheap; ho____, it was slow.’ The sentence changes direction, so a contrast connector is required. The beginning ‘ho’ points to ‘however’, and the missing letters are w-e-v-e-r.",
     "‘Please submit the form by Friday; other____, we cannot process it.’ After the semicolon the sentence warns about what happens if the condition is not met. The beginning ‘other’ plus ‘wise’ gives ‘otherwise’."
    ]
   },
   {
    "heading": "9. Pacing and repair strategies",
    "intro": "If your answers are close but wrong, change the way you work rather than guessing harder.",
    "bullets": [
     "Do a fast first pass. Fill the gaps you are sure about, then return to the uncertain ones with more context.",
     "Keep an error log of the words you missed. Sort them into connector, grammar form, collocation, or spelling mistakes, and practise the weakest type.",
     "If two candidates fit the grammar, check the slot count. The count usually removes one of them.",
     "Always reread the finished paragraph. A wrong word often sounds odd when you read the whole sentence aloud in your head.",
     "Do not spend more than a short moment on one gap. One missed word costs less than three rushed ones."
    ]
   }
  ],
  "sets": [
   {
    "type": "cloze",
    "title": "Practice 1 · Tide Pools",
    "instruction": "Read the whole paragraph first. Each slot is one missing letter; the printed beginning is already supplied.",
    "parts": [
     "Tide pools are small areas of seawater that stay on rocky shores ",
     {
      "prefix": "aft",
      "suffix": "er",
      "word": "after",
      "explanation": "Time relationship: the water stays behind once the tide has gone out. ‘After’ shows that one event follows another."
     },
     " the tide goes out. ",
     {
      "prefix": "Sin",
      "suffix": "ce",
      "word": "Since",
      "explanation": "The first clause gives the reason for the second: conditions change quickly, so the animals must cope. ‘Since’ introduces a reason."
     },
     " conditions change quickly, the animals living ",
     {
      "prefix": "th",
      "suffix": "ere",
      "word": "there",
      "explanation": "The sentence needs an adverb of place referring back to the tide pools. ‘Living there’ means living in that place."
     },
     " must cope with heat, salt, and waves. Sea stars, for example, ",
     {
      "prefix": "cli",
      "suffix": "ng",
      "word": "cling",
      "explanation": "The plural subject ‘sea stars’ needs a base-form verb. ‘Cling tightly to’ describes how the animals hold on to rocks."
     },
     " tightly to rocks, ",
     {
      "prefix": "whi",
      "suffix": "le",
      "word": "while",
      "explanation": "The sentence compares two groups: sea stars cling, while crabs hide. ‘While’ can show contrast between two actions."
     },
     " crabs hide ",
     {
      "prefix": "bene",
      "suffix": "ath",
      "word": "beneath",
      "explanation": "A preposition of position is needed before ‘stones’. ‘Beneath’ means under or below."
     },
     " stones. Scientists often visit these habitats ",
     {
      "prefix": "bec",
      "suffix": "ause",
      "word": "because",
      "explanation": "The clause after the gap explains why scientists visit. ‘Because’ introduces the reason."
     },
     " they offer a simple way to observe how organisms ",
     {
      "prefix": "ada",
      "suffix": "pt",
      "word": "adapt",
      "explanation": "After ‘how organisms’ a base-form verb is needed, and the paragraph is about coping with changing conditions. ‘Adapt’ means change to suit new conditions."
     },
     ". ",
     {
      "prefix": "Alth",
      "suffix": "ough",
      "word": "Although",
      "explanation": "The idea of a small pool contrasts with the idea of many species. ‘Although’ introduces a contrast and is followed by a subject and verb."
     },
     " each pool is small, it can ",
     {
      "prefix": "con",
      "suffix": "tain",
      "word": "contain",
      "explanation": "After ‘can’ use a base-form verb. ‘Contain’ means hold or include, and it takes the object ‘dozens of species’."
     },
     " dozens of species."
    ]
   },
   {
    "type": "cloze",
    "title": "Practice 2 · Bike-Sharing",
    "instruction": "Decide first whether each gap is a connector, a verb, an adjective, or another kind of word. Then check the slot count.",
    "parts": [
     "Bike-sharing schemes allow residents to ",
     {
      "prefix": "bor",
      "suffix": "row",
      "word": "borrow",
      "explanation": "After ‘to’, a base-form verb is needed. ‘Borrow’ means take something for a short time, and it contrasts with ‘return’ later in the sentence."
     },
     " a bicycle for a short trip and return it to any station. ",
     {
      "prefix": "Unl",
      "suffix": "ike",
      "word": "Unlike",
      "explanation": "The sentence contrasts the shared system with private ownership. ‘Unlike’ is a preposition introducing something different."
     },
     " private ownership, the system requires no storage space or maintenance. ",
     {
      "prefix": "Conse",
      "suffix": "quently",
      "word": "Consequently",
      "explanation": "The second sentence is a result of the first: no storage or maintenance means more people can use bicycles. ‘Consequently’ shows result."
     },
     ", more people can travel short distances without using a car. ",
     {
      "prefix": "How",
      "suffix": "ever",
      "word": "However",
      "explanation": "The sentence turns from advantages to a limitation, so a contrast connector is needed. ‘However’ is followed by a comma."
     },
     ", the schemes ",
     {
      "prefix": "dep",
      "suffix": "end",
      "word": "depend",
      "explanation": "The plural subject ‘the schemes’ needs a verb without -s. ‘Depend on’ is a fixed verb–preposition pair."
     },
     " on careful planning. Stations must be ",
     {
      "prefix": "loc",
      "suffix": "ated",
      "word": "located",
      "explanation": "After ‘must be’, a past participle can describe position. ‘Located near’ means placed near."
     },
     " near homes, offices, and train stops; ",
     {
      "prefix": "other",
      "suffix": "wise",
      "word": "otherwise",
      "explanation": "After the semicolon, the sentence names what happens if the condition is not met. ‘Otherwise’ means if not."
     },
     ", bicycles may remain unused. City officials also ",
     {
      "prefix": "mon",
      "suffix": "itor",
      "word": "monitor",
      "explanation": "After the adverb ‘also’ and the plural subject, use a base-form verb. ‘Monitor’ means watch and check."
     },
     " demand ",
     {
      "prefix": "throug",
      "suffix": "hout",
      "word": "throughout",
      "explanation": "‘Throughout the year’ means during the whole year. The slot count separates it from the shorter word ‘through’."
     },
     " the year, ",
     {
      "prefix": "adjus",
      "suffix": "ting",
      "word": "adjusting",
      "explanation": "A present participle introduces an action that follows from monitoring. ‘Adjusting the number of bicycles’ describes the result of watching demand."
     },
     " the number of bicycles when needed."
    ]
   },
   {
    "type": "cloze",
    "title": "Practice 3 · Learning a Language",
    "instruction": "This paragraph has several linking words. Decide the relationship between the ideas before you choose each connector.",
    "parts": [
     "Learning a language ",
     {
      "prefix": "requ",
      "suffix": "ires",
      "word": "requires",
      "explanation": "The singular subject ‘learning’ takes a verb ending in -s. ‘Requires’ means needs."
     },
     " regular exposure. ",
     {
      "prefix": "Rese",
      "suffix": "arch",
      "word": "Research",
      "explanation": "The verb ‘suggests’ is singular, so the subject must be a singular or uncountable noun. ‘Research’ fits and is uncountable."
     },
     " suggests that short daily sessions are more ",
     {
      "prefix": "effe",
      "suffix": "ctive",
      "word": "effective",
      "explanation": "After ‘more’, an adjective is needed, and the comparison with ‘than’ shows that one method works better. ‘Effective’ means successful."
     },
     " than one long weekly lesson. A learner who studies for ten minutes each morning may remember more vocabulary than someone who studies for two hours once a week. ",
     {
      "prefix": "Mor",
      "suffix": "eover",
      "word": "Moreover",
      "explanation": "The next sentence adds another point in the same direction, so an additive connector is needed. ‘Moreover’ means in addition."
     },
     ", learners who speak early usually gain ",
     {
      "prefix": "confi",
      "suffix": "dence",
      "word": "confidence",
      "explanation": "‘Gain’ needs a noun object, and ‘confidence’ means belief in your own ability. It also matches the idea that speaking early helps."
     },
     " faster. ",
     {
      "prefix": "Nevert",
      "suffix": "heless",
      "word": "Nevertheless",
      "explanation": "The sentence admits that mistakes happen but says they are still natural, so it opposes the expected worry. ‘Nevertheless’ means in spite of that."
     },
     ", mistakes remain a ",
     {
      "prefix": "nat",
      "suffix": "ural",
      "word": "natural",
      "explanation": "Before the noun ‘part’ an adjective is needed. ‘A natural part of the process’ means a normal and expected part."
     },
     " part of the process. Teachers ",
     {
      "prefix": "there",
      "suffix": "fore",
      "word": "therefore",
      "explanation": "The teachers’ advice follows from the idea that mistakes are natural. ‘Therefore’ shows result or consequence."
     },
     " encourage students to practice ",
     {
      "prefix": "des",
      "suffix": "pite",
      "word": "despite",
      "explanation": "‘Despite’ is a preposition meaning ‘even with’, and it is followed by a noun phrase: ‘despite occasional errors’."
     },
     " occasional errors, ",
     {
      "prefix": "rat",
      "suffix": "her",
      "word": "rather",
      "explanation": "‘Rather than’ is a fixed phrase meaning ‘instead of’. It contrasts practising with waiting."
     },
     " than waiting until they feel perfect."
    ]
   }
  ]
 },
 "daily": {
  "id": "daily",
  "title": "Read in Daily Life",
  "icon": "📩",
  "shortDescription": "Read notices, emails, and messages and answer questions about purpose, details, conditions, and inference.",
  "facts": {
   "items": [
    {
     "value": "2 or 3 questions",
     "label": "Per text",
     "note": "ETS describes Read in Daily Life as 2-item and 3-item sets."
    },
    {
     "value": "15–50 words and longer",
     "label": "Text length",
     "note": "ETS says easier reading texts are typically 15–50 words and harder ones can reach about 200. Prep sites report Daily Life texts of roughly 40–140 words."
    },
    {
     "value": "Signs, menus, emails, posts",
     "label": "Typical formats",
     "note": "ETS names signs, menus, emails, and social media posts as examples of everyday stimuli."
    }
   ],
   "note": "The text stays on screen while you answer. ETS lists 5–15 scored items for this task type across the Reading section, and the exact number depends on the adaptive route."
  },
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 },
 "academic": {
  "id": "academic",
  "title": "Read an Academic Passage",
  "icon": "🔬",
  "shortDescription": "Understand main ideas, details, vocabulary, inference, and purpose in university-style passages.",
  "facts": {
   "items": [
    {
     "value": "5 questions",
     "label": "Per passage",
     "note": "Prep sources report one passage with five multiple-choice questions. ETS lists 5–15 items for this task type."
    },
    {
     "value": "Up to about 200 words",
     "label": "Passage length",
     "note": "ETS says extended academic texts may reach about 200 words. Earlier TOEFL passages were much longer, roughly 700 words."
    },
    {
     "value": "Five skills",
     "label": "What is tested",
     "note": "Main ideas, key details, inferred meanings, idea relationships, and rhetorical structure (ETS wording, summarised)."
    }
   ],
   "note": "The passage stays visible while you answer, and a question may refer to any part of it, so build the habit of finding evidence rather than relying on memory."
  },
  "locked": true,
  "explanation": "",
  "strategy": [],
  "mistakes": [],
  "lessonModules": [],
  "sets": []
 }
};

/* =========================================================
   SETTINGS, LABELS, AND SAVED PROGRESS
   ========================================================= */

const TOEFL_READING_STORAGE_KEY = "toeflReadingProgress.v1";
const toeflReadingMastery = { pct: 80, goals: { complete: 8, daily: 10, academic: 6 } };

const toeflReadingSkillLabels = {
    complete: { link: "Connectors and linking words", form: "Word forms and endings", verb: "Verb forms and agreement", phrase: "Phrases and collocations", vocab: "Meaning in context" },
    daily: { purpose: "Purpose", detail: "Specific detail", condition: "Conditions and limits", inference: "Inference" },
    academic: { main: "Main idea", detail: "Stated detail", vocab: "Vocabulary in context", inference: "Inference", purpose: "Author purpose" }
};
const toeflReadingLevelNames = { 1: "Level 1 · Foundation", 2: "Level 2 · Core", 3: "Level 3 · Advanced" };

function loadTOEFLReadingProgress() {
    try {
        const raw = window.localStorage.getItem(TOEFL_READING_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") return { sets: parsed.sets || {}, skills: parsed.skills || {} };
        }
    } catch (error) { /* storage unavailable: progress lasts for this visit only */ }
    return { sets: {}, skills: {} };
}

function saveTOEFLReadingProgress() {
    try { window.localStorage.setItem(TOEFL_READING_STORAGE_KEY, JSON.stringify(toeflReadingProgress)); } catch (error) { /* ignore */ }
}

let toeflReadingProgress = loadTOEFLReadingProgress();

function getTOEFLReadingBankSets(taskId) {
    const bank = window.toeflReadingBank;
    return bank && Array.isArray(bank[taskId]) ? bank[taskId] : [];
}

function isTOEFLReadingSetMastered(setId) {
    const entry = toeflReadingProgress.sets[setId];
    return !!entry && entry.best >= toeflReadingMastery.pct;
}

function getTOEFLReadingMasteredCount(taskId) {
    return getTOEFLReadingBankSets(taskId).filter(set => isTOEFLReadingSetMastered(set.id)).length;
}

function injectTOEFLReadingStyles() {
    if (document.getElementById("toefl-reading-extra-css")) return;
    const style = document.createElement("style");
    style.id = "toefl-reading-extra-css";
    style.textContent = `
.toefl-reading-card-actions{display:grid;gap:8px;margin-top:auto;width:100%}
.toefl-reading-task-card .toefl-reading-card-actions button{margin-top:0;width:100%}
.toefl-reading-card-progress{margin:0 0 12px;font-size:13px;font-weight:700;color:var(--t5)}
.toefl-reading-card-progress.is-done{color:var(--t45)}
.toefl-reading-practice-hub{display:grid;gap:18px}
.toefl-reading-hub-head h3{margin:4px 0 6px}
.toefl-reading-hub-head p{margin:0;color:var(--t5);line-height:1.6}
.toefl-reading-mastery,.toefl-reading-skill-panel,.toefl-reading-level{background:var(--b2);border:1px solid var(--l3);border-radius:18px;padding:18px}
.toefl-reading-mastery h4,.toefl-reading-skill-panel h4,.toefl-reading-level h4{margin:0 0 8px}
.toefl-reading-stat-row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.toefl-reading-stat{background:var(--b5);border-radius:12px;padding:10px;text-align:center}
.toefl-reading-stat strong{display:block;font-size:20px}
.toefl-reading-stat span{font-size:12px;color:var(--t5)}
.toefl-reading-skill-row{display:grid;grid-template-columns:minmax(120px,1.2fr) 2fr 56px;gap:10px;align-items:center;margin:8px 0;font-size:14px}
.toefl-reading-skill-bar{height:10px;border-radius:999px;background:var(--b3);overflow:hidden}
.toefl-reading-skill-bar span{display:block;height:100%;background:#2563eb;border-radius:999px}
.toefl-reading-skill-bar.is-weak span{background:#d97706}
.toefl-reading-skill-bar.is-strong span{background:#059669}
.toefl-reading-skill-note{font-size:12px;color:var(--t36)}
.toefl-reading-set-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:10px}
.toefl-reading-set-tile{border:1px solid var(--l3);border-radius:14px;padding:14px;background:var(--b46);display:flex;flex-direction:column;gap:6px}
.toefl-reading-set-tile.is-mastered{background:var(--b51);border-color:var(--l35)}
.toefl-reading-set-tile h5{margin:0;font-size:15px}
.toefl-reading-set-meta{font-size:12px;color:var(--t36)}
.toefl-reading-badge{display:inline-block;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--b3);color:var(--t3);width:fit-content}
.toefl-reading-badge.is-mastered{background:var(--b58);color:var(--t46)}
.toefl-reading-badge.is-progress{background:var(--b11);color:var(--t8)}
.toefl-reading-set-tile button{margin-top:6px;width:100%}
.toefl-reading-hub-actions{display:flex;flex-wrap:wrap;gap:10px}
.toefl-reading-timer{font-variant-numeric:tabular-nums;font-weight:700;font-size:13px;background:var(--b49);color:var(--t47);padding:5px 10px;border-radius:999px}
.toefl-reading-heading-right{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.toefl-reading-mode-toggle{display:flex;gap:8px;align-items:center;font-size:14px;color:var(--t3);margin:0 0 14px}
.toefl-reading-result-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.toefl-reading-option.is-selected{border-color:var(--l2);background:var(--b4)}
.toefl-cloze-review{margin-top:18px;display:none}
.toefl-cloze-review.is-visible{display:block}
.toefl-cloze-review h4{margin:0 0 10px}
.toefl-cloze-review ol{margin:0;padding-left:22px;display:grid;gap:8px}
.toefl-cloze-review li{padding:10px 12px;border-radius:12px;background:var(--b46);border:1px solid var(--l3);line-height:1.5}
.toefl-cloze-review li.is-correct{background:var(--b51);border-color:var(--l35)}
.toefl-cloze-review li.is-incorrect{background:var(--b15);border-color:var(--l36)}
.toefl-cloze-review .toefl-review-yours{display:block;font-size:13px;color:var(--t36);margin-top:2px}
.toefl-reading-cloze-passage p{text-align:left}
.toefl-reading-cloze-passage .toefl-cloze-item{display:inline;white-space:nowrap}
@media (max-width:600px){
.toefl-reading-stat-row{grid-template-columns:1fr}
.toefl-reading-skill-row{grid-template-columns:1fr 56px}
.toefl-reading-skill-row .toefl-reading-skill-bar{grid-column:1 / -1;order:3}
}
`;
    document.head.appendChild(style);
}

/* =========================================================
   SESSION STATE
   ========================================================= */

const toeflReadingCompletedTasks = new Set();
let toeflReadingCurrentTask = null;
let toeflReadingSetIndex = 0;
let toeflReadingAnswers = {};
let toeflReadingClozeChecked = false;

let toeflReadingMode = "learn";          // "learn" or "practice"
let toeflReadingActiveSet = null;        // the practice set being attempted
let toeflReadingExamMode = false;        // multiple-choice: reveal answers only after submit
let toeflReadingMcqSubmitted = false;
let toeflReadingTimerId = null;
let toeflReadingStartedAt = 0;

function getActiveTOEFLReadingPractice() {
    if (toeflReadingMode === "practice" && toeflReadingActiveSet) return toeflReadingActiveSet;
    const task = toeflReadingTasks[toeflReadingCurrentTask];
    return task.sets[toeflReadingSetIndex];
}

function stopTOEFLReadingTimer() {
    if (toeflReadingTimerId) { clearInterval(toeflReadingTimerId); toeflReadingTimerId = null; }
}

function formatTOEFLReadingTime(milliseconds) {
    const total = Math.max(0, Math.round(milliseconds / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function startTOEFLReadingTimer() {
    stopTOEFLReadingTimer();
    toeflReadingStartedAt = Date.now();
    toeflReadingTimerId = setInterval(() => {
        const el = document.getElementById("toefl-reading-timer");
        if (!el) { stopTOEFLReadingTimer(); return; }
        el.textContent = formatTOEFLReadingTime(Date.now() - toeflReadingStartedAt);
    }, 1000);
}

function shuffleTOEFLReadingArray(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Practice sets shuffle the answer options on every attempt so positions cannot be memorised.
function buildTOEFLReadingAttempt(set) {
    if (!set.questions) return set;
    const questions = set.questions.map(question => {
        const correctText = question.choices[question.answer];
        const choices = shuffleTOEFLReadingArray(question.choices);
        return Object.assign({}, question, { choices, answer: choices.indexOf(correctText) });
    });
    return Object.assign({}, set, { questions });
}

/* =========================================================
   NAVIGATION
   ========================================================= */

function showTOEFLReading() {
    injectTOEFLReadingStyles();
    stopTOEFLReadingTimer();
    if (typeof hideAllScreens === "function") hideAllScreens();
    const screen = document.getElementById("toefl-reading-screen");
    if (!screen) return;
    screen.style.display = "block";
    document.getElementById("toefl-reading-home").style.display = "block";
    document.getElementById("toefl-reading-activity").style.display = "none";
    renderTOEFLReadingTaskCards();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTOEFLReadingTaskCards() {
    const container = document.getElementById("toefl-reading-task-grid");
    if (!container) return;
    container.innerHTML = "";

    Object.values(toeflReadingTasks).forEach(task => {
        const completed = toeflReadingCompletedTasks.has(task.id);
        const total = getTOEFLReadingBankSets(task.id).length;
        const goal = Math.min(toeflReadingMastery.goals[task.id] || total, total || 1);
        const mastered = getTOEFLReadingMasteredCount(task.id);
        const goalReached = total > 0 && mastered >= goal;
        const card = document.createElement("article");
        card.className = "toefl-reading-task-card";
        card.innerHTML = `
<div class="toefl-reading-task-icon" aria-hidden="true">${task.icon}</div>
<div class="toefl-reading-card-status ${completed ? "is-complete" : ""}">${completed ? "✓ Lesson completed" : `${task.sets.length} guided sets`}</div>
<h3>${escapeTOEFLReadingHTML(task.title)}</h3>
<p>${escapeTOEFLReadingHTML(task.shortDescription)}</p>
<p class="toefl-reading-card-progress ${goalReached ? "is-done" : ""}">${total ? `Practice: ${mastered} of ${goal} mastery sets ${goalReached ? "✓" : ""}` : "Practice bank not loaded"}</p>
<div class="toefl-reading-card-actions">
<button type="button" class="secondary-button" data-action="learn">📘 Learn</button>
<button type="button" class="start-button" data-action="practice">🎯 Practice</button>
</div>
`;
        card.querySelector('[data-action="learn"]').addEventListener("click", () => openTOEFLReadingTask(task.id));
        card.querySelector('[data-action="practice"]').addEventListener("click", () => openTOEFLReadingPractice(task.id));
        container.appendChild(card);
    });

    const count = toeflReadingCompletedTasks.size;
    const totalTasks = Object.keys(toeflReadingTasks).length;
    const progress = document.getElementById("toefl-reading-overall-progress");
    if (progress) progress.textContent = `${count} of ${totalTasks} lessons completed`;
    const bar = document.getElementById("toefl-reading-overall-bar");
    if (bar) bar.style.width = `${(count / totalTasks) * 100}%`;
}

// LEARN: the lesson and the guided practice sets
function openTOEFLReadingTask(taskId) {
    if (!toeflReadingTasks[taskId]) return;
    injectTOEFLReadingStyles();
    stopTOEFLReadingTimer();
    toeflReadingMode = "learn";
    toeflReadingActiveSet = null;
    toeflReadingCurrentTask = taskId;
    toeflReadingSetIndex = 0;
    toeflReadingAnswers = {};
    toeflReadingClozeChecked = false;
    document.getElementById("toefl-reading-home").style.display = "none";
    document.getElementById("toefl-reading-activity").style.display = "block";
    renderTOEFLReadingActivity();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToTOEFLReadingHome() {
    stopTOEFLReadingTimer();
    const home = document.getElementById("toefl-reading-home");
    const activity = document.getElementById("toefl-reading-activity");
    if (!home || !activity) return;
    home.style.display = "block";
    activity.style.display = "none";
    renderTOEFLReadingTaskCards();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================================================
   LEARN PAGE
   ========================================================= */

function renderTOEFLReadingActivity() {
    const task = toeflReadingTasks[toeflReadingCurrentTask];
    const practice = task.sets[toeflReadingSetIndex];
    const container = document.getElementById("toefl-reading-activity");

    const strategyHTML = task.strategy.map((item, index) =>
        `<li><span>${index + 1}</span><p>${escapeTOEFLReadingHTML(item)}</p></li>`).join("");
    const mistakesHTML = task.mistakes.map(item => `<li>${escapeTOEFLReadingHTML(item)}</li>`).join("");

    const detailedLessonHTML = (task.lessonModules || []).map(module => {
        const bullets = (module.bullets || []).map(item => `<li>${escapeTOEFLReadingHTML(item)}</li>`).join("");
        return `
<article class="toefl-reading-deep-module">
<h4>${escapeTOEFLReadingHTML(module.heading)}</h4>
<p>${escapeTOEFLReadingHTML(module.intro)}</p>
<ul>${bullets}</ul>
</article>`;
    }).join("");

    const facts = task.facts;
    const factsHTML = facts ? `
<section class="toefl-reading-facts" aria-label="Key facts about this task">
<p class="course-label">KEY FACTS</p>
<div class="toefl-reading-targets">${facts.items.map(item => `<div class="toefl-reading-target"><strong>${escapeTOEFLReadingHTML(item.value)}</strong><span><b>${escapeTOEFLReadingHTML(item.label)}.</b> ${escapeTOEFLReadingHTML(item.note)}</span></div>`).join("")}</div>
<p class="toefl-reading-instruction">${escapeTOEFLReadingHTML(facts.note)} <em>Checked against the ETS TOEFL iBT 2026 test specification, which ETS says may receive minor revisions.</em></p>
</section>` : "";

    const practiceHTML = practice.type === "cloze"
        ? renderTOEFLReadingCloze(practice)
        : renderTOEFLReadingMCQ(practice);

    const setLabel = `Guided practice ${toeflReadingSetIndex + 1} of ${task.sets.length}`;
    const gapCount = practice.type === "cloze" ? practice.parts.filter(p => typeof p === "object").length : 0;
    const pillText = practice.type === "cloze" ? `${gapCount} word gaps` : `${practice.questions.length} questions`;
    const hasBank = getTOEFLReadingBankSets(task.id).length > 0;

    container.innerHTML = `
<div class="toefl-reading-activity-topbar">
<button type="button" class="secondary-button" onclick="backToTOEFLReadingHome()">← Reading tasks</button>
<span class="toefl-reading-set-label">LEARN · ${setLabel}</span>
${hasBank ? `<button type="button" class="start-button" onclick="openTOEFLReadingPractice('${task.id}')">Go to Practice →</button>` : ""}
</div>

${factsHTML}

<div class="toefl-reading-lesson-grid">
<section class="toefl-reading-explainer">
<p class="course-label">TASK EXPLANATION</p>
<h3>${task.icon} ${escapeTOEFLReadingHTML(task.title)}</h3>
<p>${escapeTOEFLReadingHTML(task.explanation)}</p>
</section>
<section class="toefl-reading-strategy">
<h3>Quick strategy</h3>
<ol class="toefl-reading-strategy-list">${strategyHTML}</ol>
</section>
</div>

<section class="toefl-reading-deep-lesson" aria-label="Detailed lesson">
<div class="toefl-reading-deep-lesson-heading">
<p class="course-label">LEARN THE METHOD</p>
<h3>Understand the task before you practise</h3>
<p>Work through the explanations, notice the clues, and use the same reasoning in the guided practice below. When you are ready for much more practice, use the Practice page.</p>
</div>
<div class="toefl-reading-deep-grid">${detailedLessonHTML}</div>
</section>

<details class="toefl-reading-mistakes">
<summary>Common mistakes to avoid</summary>
<ul>${mistakesHTML}</ul>
</details>

<section class="toefl-reading-practice-panel">
<div class="toefl-reading-practice-heading">
<div><p class="course-label">GUIDED PRACTICE</p><h3>${escapeTOEFLReadingHTML(practice.title)}</h3></div>
<span class="toefl-reading-progress-pill" id="toefl-reading-set-progress">${pillText}</span>
</div>
<p class="toefl-reading-instruction">${escapeTOEFLReadingHTML(practice.instruction)}</p>
${practiceHTML}
<div class="toefl-reading-set-result" id="toefl-reading-set-result" aria-live="polite"></div>
<button type="button" class="start-button toefl-reading-continue" id="toefl-reading-continue" style="display:none" onclick="nextTOEFLReadingSet()">Continue →</button>
</section>
`;
}

function nextTOEFLReadingSet() {
    const task = toeflReadingTasks[toeflReadingCurrentTask];
    if (toeflReadingSetIndex < task.sets.length - 1) {
        toeflReadingSetIndex++;
        toeflReadingAnswers = {};
        toeflReadingClozeChecked = false;
        renderTOEFLReadingActivity();
        window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
        toeflReadingCompletedTasks.add(task.id);
        backToTOEFLReadingHome();
    }
}

/* =========================================================
   PRACTICE HUB
   ========================================================= */

function openTOEFLReadingPractice(taskId) {
    if (!toeflReadingTasks[taskId]) return;
    injectTOEFLReadingStyles();
    stopTOEFLReadingTimer();
    toeflReadingMode = "practice";
    toeflReadingActiveSet = null;
    toeflReadingCurrentTask = taskId;
    document.getElementById("toefl-reading-home").style.display = "none";
    document.getElementById("toefl-reading-activity").style.display = "block";
    renderTOEFLReadingPracticeHub(taskId);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function describeTOEFLReadingSet(taskId, set) {
    if (taskId === "complete") {
        const gaps = set.parts.filter(part => typeof part === "object").length;
        const words = set.parts.map(part => typeof part === "string" ? part : part.word).join("").trim().split(/\s+/).length;
        return `${gaps} gaps · ${words} words`;
    }
    const words = set.material.replace(/\n/g, " ").trim().split(/\s+/).length;
    return `${set.questions.length} questions · ${words} words`;
}

function renderTOEFLReadingPracticeHub(taskId) {
    const task = toeflReadingTasks[taskId];
    const sets = getTOEFLReadingBankSets(taskId);
    const container = document.getElementById("toefl-reading-activity");

    if (!sets.length) {
        container.innerHTML = `
<div class="toefl-reading-activity-topbar"><button type="button" class="secondary-button" onclick="backToTOEFLReadingHome()">← Reading tasks</button></div>
<p class="toefl-reading-instruction">The practice bank could not be loaded. Check that <strong>toefl-reading-practice.js</strong> is in the repository and linked in index.html.</p>`;
        return;
    }

    const pct = toeflReadingMastery.pct;
    const goal = Math.min(toeflReadingMastery.goals[taskId] || sets.length, sets.length);
    const mastered = getTOEFLReadingMasteredCount(taskId);
    const attemptedSets = sets.filter(set => toeflReadingProgress.sets[set.id]);
    const averageBest = attemptedSets.length
        ? Math.round(attemptedSets.reduce((sum, set) => sum + toeflReadingProgress.sets[set.id].best, 0) / attemptedSets.length)
        : 0;
    const totalAttempts = attemptedSets.reduce((sum, set) => sum + toeflReadingProgress.sets[set.id].attempts, 0);
    const goalReached = mastered >= goal;

    const labels = toeflReadingSkillLabels[taskId];
    const skillRows = Object.keys(labels).map(key => {
        const stat = toeflReadingProgress.skills[`${taskId}:${key}`];
        if (!stat || !stat.t) {
            return `<div class="toefl-reading-skill-row"><span>${escapeTOEFLReadingHTML(labels[key])}</span><div class="toefl-reading-skill-bar"><span style="width:0%"></span></div><span class="toefl-reading-skill-note">–</span></div>`;
        }
        const value = Math.round((stat.c / stat.t) * 100);
        const tone = value >= pct ? "is-strong" : (value < 70 && stat.t >= 4 ? "is-weak" : "");
        return `<div class="toefl-reading-skill-row"><span>${escapeTOEFLReadingHTML(labels[key])}</span><div class="toefl-reading-skill-bar ${tone}"><span style="width:${value}%"></span></div><span>${value}%</span></div>`;
    }).join("");

    const nextSet = sets.find(set => !isTOEFLReadingSetMastered(set.id));
    const lowestSet = sets.slice().sort((a, b) => ((toeflReadingProgress.sets[a.id] || { best: 0 }).best) - ((toeflReadingProgress.sets[b.id] || { best: 0 }).best))[0];
    const startSet = nextSet || lowestSet;
    const startLabel = !attemptedSets.length ? "Start with the first set →" : (nextSet ? "Continue with the next set →" : "Review your weakest set →");

    const levelsHTML = [1, 2, 3].map(level => {
        const levelSets = sets.filter(set => set.level === level);
        if (!levelSets.length) return "";
        const tiles = levelSets.map(set => {
            const entry = toeflReadingProgress.sets[set.id];
            const isMastered = isTOEFLReadingSetMastered(set.id);
            const badge = !entry
                ? `<span class="toefl-reading-badge">Not started</span>`
                : (isMastered
                    ? `<span class="toefl-reading-badge is-mastered">✓ Mastered · best ${entry.best}%</span>`
                    : `<span class="toefl-reading-badge is-progress">Best ${entry.best}% · try again</span>`);
            return `
<div class="toefl-reading-set-tile ${isMastered ? "is-mastered" : ""}">
<h5>${escapeTOEFLReadingHTML(set.title)}</h5>
<span class="toefl-reading-set-meta">${escapeTOEFLReadingHTML(describeTOEFLReadingSet(taskId, set))}${entry ? ` · ${entry.attempts} attempt${entry.attempts === 1 ? "" : "s"}` : ""}</span>
${badge}
<button type="button" class="${entry ? "secondary-button" : "start-button"}" onclick="openTOEFLReadingPracticeSet('${taskId}','${set.id}')">${entry ? "Practise again" : "Start"}</button>
</div>`;
        }).join("");
        return `<section class="toefl-reading-level"><h4>${toeflReadingLevelNames[level]}</h4><div class="toefl-reading-set-grid">${tiles}</div></section>`;
    }).join("");

    container.innerHTML = `
<div class="toefl-reading-activity-topbar">
<button type="button" class="secondary-button" onclick="backToTOEFLReadingHome()">← Reading tasks</button>
<span class="toefl-reading-set-label">PRACTICE</span>
<button type="button" class="secondary-button" onclick="openTOEFLReadingTask('${taskId}')">📘 Review the lesson</button>
</div>

<div class="toefl-reading-practice-hub">
<div class="toefl-reading-hub-head">
<p class="course-label">PRACTICE</p>
<h3>${task.icon} ${escapeTOEFLReadingHTML(task.title)}</h3>
<p>Apply what you learned. Work from Level 1 to Level 3. Answer options are shuffled on every attempt, and your scores are saved on this device.</p>
</div>

<section class="toefl-reading-mastery">
<h4>${goalReached ? "🏆 Mastery goal reached" : "Your mastery goal"}</h4>
<p class="toefl-reading-skill-note">Score ${pct}% or higher on ${goal} different sets. The target is a practical benchmark for this lab, not an official score.</p>
<div class="toefl-reading-progress-track"><div class="toefl-reading-progress-bar" style="width:${Math.min(100, Math.round((mastered / goal) * 100))}%"></div></div>
<div class="toefl-reading-stat-row">
<div class="toefl-reading-stat"><strong>${mastered} / ${goal}</strong><span>Sets mastered</span></div>
<div class="toefl-reading-stat"><strong>${attemptedSets.length} / ${sets.length}</strong><span>Sets tried</span></div>
<div class="toefl-reading-stat"><strong>${attemptedSets.length ? averageBest + "%" : "–"}</strong><span>Average best score</span></div>
</div>
<div class="toefl-reading-hub-actions">
<button type="button" class="start-button" onclick="openTOEFLReadingPracticeSet('${taskId}','${startSet.id}')">${startLabel}</button>
${totalAttempts ? `<button type="button" class="secondary-button" onclick="resetTOEFLReadingProgress('${taskId}')">Reset this progress</button>` : ""}
</div>
</section>

<section class="toefl-reading-skill-panel">
<h4>Skill breakdown</h4>
<p class="toefl-reading-skill-note">Accuracy across all your practice attempts. Orange means more practice would help.</p>
${skillRows}
</section>

${levelsHTML}
</div>
`;
}

function resetTOEFLReadingProgress(taskId) {
    if (!window.confirm("Reset your saved practice progress for this task on this device?")) return;
    getTOEFLReadingBankSets(taskId).forEach(set => { delete toeflReadingProgress.sets[set.id]; });
    Object.keys(toeflReadingSkillLabels[taskId]).forEach(key => { delete toeflReadingProgress.skills[`${taskId}:${key}`]; });
    saveTOEFLReadingProgress();
    renderTOEFLReadingPracticeHub(taskId);
}

/* =========================================================
   PRACTICE SET PAGE
   ========================================================= */

function openTOEFLReadingPracticeSet(taskId, setId) {
    const sets = getTOEFLReadingBankSets(taskId);
    const original = sets.find(set => set.id === setId);
    if (!original) return;
    injectTOEFLReadingStyles();
    toeflReadingMode = "practice";
    toeflReadingCurrentTask = taskId;
    toeflReadingActiveSet = buildTOEFLReadingAttempt(original);
    toeflReadingAnswers = {};
    toeflReadingClozeChecked = false;
    toeflReadingMcqSubmitted = false;
    document.getElementById("toefl-reading-home").style.display = "none";
    document.getElementById("toefl-reading-activity").style.display = "block";
    renderTOEFLReadingPracticeSet(taskId, original);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTOEFLReadingPracticeSet(taskId, original) {
    const task = toeflReadingTasks[taskId];
    const sets = getTOEFLReadingBankSets(taskId);
    const index = sets.findIndex(set => set.id === original.id);
    const practice = toeflReadingActiveSet;
    const isCloze = taskId === "complete";
    const container = document.getElementById("toefl-reading-activity");
    const pillText = isCloze ? `${practice.parts.filter(p => typeof p === "object").length} word gaps` : `${practice.questions.length} questions`;

    const examToggle = isCloze ? "" : `
<label class="toefl-reading-mode-toggle">
<input type="checkbox" id="toefl-reading-exam-toggle" ${toeflReadingExamMode ? "checked" : ""} onchange="toggleTOEFLReadingExamMode(this.checked)">
<span><strong>Exam mode:</strong> show answers and explanations only after I submit. (Changing this restarts the set.)</span>
</label>`;

    container.innerHTML = `
<div class="toefl-reading-activity-topbar">
<button type="button" class="secondary-button" onclick="openTOEFLReadingPractice('${taskId}')">← Practice hub</button>
<span class="toefl-reading-set-label">${toeflReadingLevelNames[original.level]} · Set ${index + 1} of ${sets.length}</span>
</div>

<section class="toefl-reading-practice-panel">
<div class="toefl-reading-practice-heading">
<div><p class="course-label">PRACTICE · ${escapeTOEFLReadingHTML(task.title.toUpperCase())}</p><h3>${escapeTOEFLReadingHTML(original.title)}</h3></div>
<div class="toefl-reading-heading-right">
<span class="toefl-reading-timer" id="toefl-reading-timer" aria-label="Elapsed time">0:00</span>
<span class="toefl-reading-progress-pill" id="toefl-reading-set-progress">${pillText}</span>
</div>
</div>
<p class="toefl-reading-instruction">${escapeTOEFLReadingHTML(original.instruction)}</p>
${examToggle}
${isCloze ? renderTOEFLReadingCloze(practice) : renderTOEFLReadingMCQ(practice)}
<div class="toefl-reading-set-result" id="toefl-reading-set-result" aria-live="polite"></div>
</section>
`;
    startTOEFLReadingTimer();
}

function toggleTOEFLReadingExamMode(enabled) {
    toeflReadingExamMode = !!enabled;
    if (toeflReadingActiveSet) openTOEFLReadingPracticeSet(toeflReadingCurrentTask, toeflReadingActiveSet.id);
}

function retryTOEFLReadingPracticeSet() {
    if (toeflReadingActiveSet) openTOEFLReadingPracticeSet(toeflReadingCurrentTask, toeflReadingActiveSet.id);
}

function nextTOEFLReadingPracticeSet() {
    const sets = getTOEFLReadingBankSets(toeflReadingCurrentTask);
    const index = sets.findIndex(set => toeflReadingActiveSet && set.id === toeflReadingActiveSet.id);
    const next = sets[index + 1];
    if (next) openTOEFLReadingPracticeSet(toeflReadingCurrentTask, next.id);
    else openTOEFLReadingPractice(toeflReadingCurrentTask);
}

function finishTOEFLReadingPractice(items) {
    stopTOEFLReadingTimer();
    const taskId = toeflReadingCurrentTask;
    const set = toeflReadingActiveSet;
    const elapsed = Date.now() - toeflReadingStartedAt;
    const total = items.length;
    const correct = items.filter(item => item.correct).length;
    const percent = Math.round((correct / total) * 100);

    const entry = toeflReadingProgress.sets[set.id] || { best: 0, attempts: 0 };
    entry.attempts += 1;
    entry.best = Math.max(entry.best, percent);
    entry.last = percent;
    entry.date = Date.now();
    toeflReadingProgress.sets[set.id] = entry;

    items.forEach(item => {
        const key = `${taskId}:${item.skill}`;
        const stat = toeflReadingProgress.skills[key] || { c: 0, t: 0 };
        stat.t += 1;
        if (item.correct) stat.c += 1;
        toeflReadingProgress.skills[key] = stat;
    });
    saveTOEFLReadingProgress();

    const labels = toeflReadingSkillLabels[taskId];
    const missed = {};
    items.filter(item => !item.correct).forEach(item => { missed[item.skill] = (missed[item.skill] || 0) + 1; });
    const missedText = Object.keys(missed)
        .sort((a, b) => missed[b] - missed[a])
        .map(key => `${labels[key] || key} (${missed[key]})`)
        .join(", ");

    const sets = getTOEFLReadingBankSets(taskId);
    const goal = Math.min(toeflReadingMastery.goals[taskId] || sets.length, sets.length);
    const masteredCount = getTOEFLReadingMasteredCount(taskId);
    const reached = percent >= toeflReadingMastery.pct;
    const message = reached
        ? `Mastery score reached on this set. You have mastered ${masteredCount} of ${goal} sets needed for this task.`
        : `Below the ${toeflReadingMastery.pct}% mastery line. Read every explanation, then try the set again; the options will be shuffled.`;

    const hasNext = sets.findIndex(s => s.id === set.id) < sets.length - 1;
    const result = document.getElementById("toefl-reading-set-result");
    result.innerHTML = `
<strong>Result: ${correct} / ${total} (${percent}%) · Time ${formatTOEFLReadingTime(elapsed)}</strong>
<p>${escapeTOEFLReadingHTML(message)}</p>
${missedText ? `<p><strong>Review these skills:</strong> ${escapeTOEFLReadingHTML(missedText)}</p>` : ""}
<div class="toefl-reading-result-actions">
<button type="button" class="secondary-button" onclick="retryTOEFLReadingPracticeSet()">Try again</button>
<button type="button" class="start-button" onclick="nextTOEFLReadingPracticeSet()">${hasNext ? "Next set →" : "Back to practice hub"}</button>
<button type="button" class="secondary-button" onclick="openTOEFLReadingPractice('${taskId}')">Practice hub</button>
</div>`;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* =========================================================
   COMPLETE THE WORDS — one continuous exam-style paragraph
   ========================================================= */

function renderTOEFLReadingCloze(practice) {
    let html = "<div class='toefl-reading-passage toefl-reading-cloze-passage'><p>";
    let blankIndex = 0;

    practice.parts.forEach(part => {
        if (typeof part === "string") {
            html += escapeTOEFLReadingHTML(part);
        } else {
            const missing = String(part.word).slice(String(part.prefix).length);
            const slots = Array.from({ length: missing.length }, (_, letterIndex) => `<input type="text" class="toefl-cloze-letter" maxlength="1" inputmode="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Missing letter ${letterIndex + 1} of ${missing.length} for word ${blankIndex + 1}" data-cloze-input="${blankIndex}" data-cloze-letter-index="${letterIndex}" oninput="handleTOEFLReadingClozeInput(event)" onkeydown="handleTOEFLReadingClozeKeydown(event)" onpaste="handleTOEFLReadingClozePaste(event)">`).join("");

            html += `<span class="toefl-cloze-item" data-cloze-index="${blankIndex}" data-cloze-length="${missing.length}"><span class="toefl-cloze-prefix">${escapeTOEFLReadingHTML(part.prefix)}</span><span class="toefl-cloze-slots" aria-label="${missing.length} missing letters">${slots}</span></span>`;
            blankIndex++;
        }
    });

    html += "</p></div><div class='toefl-reading-actions'><button type='button' class='start-button' id='toefl-reading-check-cloze' onclick='checkTOEFLReadingCloze()'>Check answers</button><button type='button' class='secondary-button' onclick='resetTOEFLReadingPractice()'>Reset answers</button></div><div class='toefl-cloze-review' id='toefl-cloze-review' aria-live='polite'></div>";
    return html;
}

function handleTOEFLReadingClozeInput(event) {
    const input = event.target;
    if (!input.matches("[data-cloze-input]")) return;
    input.value = input.value.replace(/[^a-z]/gi, "").slice(-1).toLowerCase();

    const groupIndex = Number(input.dataset.clozeInput);
    const letters = Array.from(document.querySelectorAll(`[data-cloze-input="${groupIndex}"]`));
    const current = Number(input.dataset.clozeLetterIndex);
    if (!input.value) return;

    if (letters[current + 1]) {
        letters[current + 1].focus();
        return;
    }
    const nextWordFirstSlot = document.querySelector(`[data-cloze-input="${groupIndex + 1}"][data-cloze-letter-index="0"]`);
    if (nextWordFirstSlot) nextWordFirstSlot.focus();
}

function handleTOEFLReadingClozeKeydown(event) {
    const input = event.target;
    if (!input.matches("[data-cloze-input]")) return;
    const groupIndex = input.dataset.clozeInput;
    const letters = Array.from(document.querySelectorAll(`[data-cloze-input="${groupIndex}"]`));
    const current = Number(input.dataset.clozeLetterIndex);

    if (event.key === "Backspace" && !input.value && letters[current - 1]) {
        event.preventDefault();
        letters[current - 1].focus();
        letters[current - 1].value = "";
    } else if (event.key === "ArrowLeft" && letters[current - 1]) {
        event.preventDefault();
        letters[current - 1].focus();
    } else if (event.key === "ArrowRight" && letters[current + 1]) {
        event.preventDefault();
        letters[current + 1].focus();
    }
}

function handleTOEFLReadingClozePaste(event) {
    const input = event.target;
    if (!input.matches("[data-cloze-input]")) return;
    const clipboard = event.clipboardData || window.clipboardData;
    const pasted = clipboard ? clipboard.getData("text").replace(/[^a-z]/gi, "").toLowerCase() : "";
    if (pasted.length <= 1) return;
    event.preventDefault();

    const groupIndex = input.dataset.clozeInput;
    const letters = Array.from(document.querySelectorAll(`[data-cloze-input="${groupIndex}"]`));
    const start = Number(input.dataset.clozeLetterIndex);
    Array.from(pasted).slice(0, letters.length - start).forEach((letter, offset) => {
        letters[start + offset].value = letter;
    });
    const nextIndex = Math.min(start + pasted.length, letters.length - 1);
    if (letters[nextIndex]) letters[nextIndex].focus();
}

function checkTOEFLReadingCloze() {
    if (toeflReadingClozeChecked) return;
    const practice = getActiveTOEFLReadingPractice();
    const blanks = practice.parts.filter(part => typeof part === "object");
    const items = [];
    let reviewHTML = "";

    blanks.forEach((blank, index) => {
        const inputs = Array.from(document.querySelectorAll(`[data-cloze-input="${index}"]`));
        const typed = inputs.map(input => input.value.trim()).join("");
        const correct = typed.toLowerCase() === blank.suffix.toLowerCase();
        items.push({ skill: blank.kind || "vocab", correct });

        inputs.forEach(input => {
            input.disabled = true;
            input.classList.add(correct ? "is-correct" : "is-incorrect");
        });
        const item = document.querySelector(`[data-cloze-index="${index}"]`);
        if (item) item.classList.add(correct ? "is-correct" : "is-incorrect");

        const yours = correct ? "" : `<span class="toefl-review-yours">${typed ? `You typed: ${escapeTOEFLReadingHTML(typed)}` : "You left this blank."} · Missing letters: <strong>${escapeTOEFLReadingHTML(blank.suffix)}</strong></span>`;
        reviewHTML += `<li class="${correct ? "is-correct" : "is-incorrect"}"><strong>${correct ? "✓" : "✗"} ${escapeTOEFLReadingHTML(blank.word)}</strong> — ${escapeTOEFLReadingHTML(blank.explanation)}${yours}</li>`;
    });

    toeflReadingClozeChecked = true;
    const checkButton = document.getElementById("toefl-reading-check-cloze");
    if (checkButton) checkButton.disabled = true;

    const review = document.getElementById("toefl-cloze-review");
    if (review) {
        review.innerHTML = `<h4>Answer review</h4><ol>${reviewHTML}</ol>`;
        review.classList.add("is-visible");
    }

    const correctCount = items.filter(item => item.correct).length;
    const progress = document.getElementById("toefl-reading-set-progress");
    if (progress) progress.textContent = `${correctCount}/${blanks.length} correct`;

    if (toeflReadingMode === "practice") {
        finishTOEFLReadingPractice(items);
    } else {
        const result = document.getElementById("toefl-reading-set-result");
        result.innerHTML = `<strong>Your result: ${correctCount} / ${blanks.length}</strong><p>Each word is checked for an exact missing-letter match. Read the reasoning for every gap, including the ones you got right, then reset the passage to try it again.</p>`;
        document.getElementById("toefl-reading-continue").style.display = "inline-flex";
    }
}

/* =========================================================
   MULTIPLE-CHOICE SETS
   ========================================================= */

function renderTOEFLReadingMCQ(practice) {
    let html = `<div class="toefl-reading-source"><h4>${escapeTOEFLReadingHTML(practice.materialTitle)}</h4><p>${escapeTOEFLReadingHTML(practice.material).replace(/\n/g, "<br>")}</p></div>`;
    html += `<div class="toefl-reading-questions">`;

    practice.questions.forEach((question, questionIndex) => {
        const options = question.choices.map((choice, choiceIndex) => `
<button type="button" class="toefl-reading-option" data-reading-question="${questionIndex}" data-reading-choice="${choiceIndex}" onclick="selectTOEFLReadingAnswer(${questionIndex}, ${choiceIndex})">
<span class="toefl-reading-option-letter">${String.fromCharCode(65 + choiceIndex)}</span><span>${escapeTOEFLReadingHTML(choice)}</span>
</button>`).join("");

        html += `
<article class="toefl-reading-question-card" id="toefl-reading-question-${questionIndex}">
<p class="toefl-reading-question-number">Question ${questionIndex + 1} of ${practice.questions.length}</p>
<h4>${escapeTOEFLReadingHTML(question.question)}</h4>
<div class="toefl-reading-options">${options}</div>
<div class="toefl-reading-answer-feedback" id="toefl-reading-feedback-${questionIndex}" aria-live="polite"></div>
</article>`;
    });

    html += "</div>";
    if (toeflReadingMode === "practice" && toeflReadingExamMode) {
        html += `<div class="toefl-reading-actions"><button type="button" class="start-button" id="toefl-reading-submit-mcq" disabled onclick="submitTOEFLReadingMCQ()">Submit answers</button></div>`;
    }
    return html;
}

function revealTOEFLReadingQuestion(questionIndex, choiceIndex, practice) {
    const question = practice.questions[questionIndex];
    document.querySelectorAll(`[data-reading-question="${questionIndex}"]`).forEach(button => {
        button.disabled = true;
        button.classList.remove("is-selected");
        const optionIndex = Number(button.dataset.readingChoice);
        if (optionIndex === question.answer) button.classList.add("is-correct");
        if (optionIndex === choiceIndex && choiceIndex !== question.answer) button.classList.add("is-incorrect");
    });
    const feedback = document.getElementById(`toefl-reading-feedback-${questionIndex}`);
    const correct = choiceIndex === question.answer;
    feedback.className = `toefl-reading-answer-feedback ${correct ? "feedback-correct" : "feedback-incorrect"}`;
    feedback.innerHTML = `<strong>${correct ? "Correct." : `Not quite. The correct answer is ${String.fromCharCode(65 + question.answer)}.`}</strong> ${escapeTOEFLReadingHTML(question.explanation)}`;
}

function completeTOEFLReadingMCQ(practice) {
    const items = practice.questions.map((question, index) => ({
        skill: question.skill || "detail",
        correct: toeflReadingAnswers[index] === question.answer
    }));
    const correctCount = items.filter(item => item.correct).length;
    const progress = document.getElementById("toefl-reading-set-progress");
    if (progress) progress.textContent = `${practice.questions.length}/${practice.questions.length} answered · ${correctCount} correct`;

    if (toeflReadingMode === "practice") {
        finishTOEFLReadingPractice(items);
    } else {
        const result = document.getElementById("toefl-reading-set-result");
        result.innerHTML = `<strong>Practice result: ${correctCount} / ${practice.questions.length}</strong><p>Review the explanations above, especially for any question you missed.</p>`;
        document.getElementById("toefl-reading-continue").style.display = "inline-flex";
    }
}

function selectTOEFLReadingAnswer(questionIndex, choiceIndex) {
    const practice = getActiveTOEFLReadingPractice();

    if (toeflReadingMode === "practice" && toeflReadingExamMode) {
        if (toeflReadingMcqSubmitted) return;
        toeflReadingAnswers[questionIndex] = choiceIndex;
        document.querySelectorAll(`[data-reading-question="${questionIndex}"]`).forEach(button => {
            button.classList.toggle("is-selected", Number(button.dataset.readingChoice) === choiceIndex);
        });
        const answered = Object.keys(toeflReadingAnswers).length;
        const progress = document.getElementById("toefl-reading-set-progress");
        if (progress) progress.textContent = `${answered}/${practice.questions.length} answered`;
        const submit = document.getElementById("toefl-reading-submit-mcq");
        if (submit) submit.disabled = answered < practice.questions.length;
        return;
    }

    if (Object.prototype.hasOwnProperty.call(toeflReadingAnswers, questionIndex)) return;
    toeflReadingAnswers[questionIndex] = choiceIndex;
    revealTOEFLReadingQuestion(questionIndex, choiceIndex, practice);

    const answered = Object.keys(toeflReadingAnswers).length;
    const correctCount = Object.entries(toeflReadingAnswers).filter(([index, selected]) => practice.questions[Number(index)].answer === selected).length;
    const progress = document.getElementById("toefl-reading-set-progress");
    if (progress) progress.textContent = `${answered}/${practice.questions.length} answered · ${correctCount} correct`;

    if (answered === practice.questions.length) completeTOEFLReadingMCQ(practice);
}

function submitTOEFLReadingMCQ() {
    if (toeflReadingMcqSubmitted) return;
    const practice = getActiveTOEFLReadingPractice();
    if (Object.keys(toeflReadingAnswers).length < practice.questions.length) return;
    toeflReadingMcqSubmitted = true;
    practice.questions.forEach((question, index) => revealTOEFLReadingQuestion(index, toeflReadingAnswers[index], practice));
    const submit = document.getElementById("toefl-reading-submit-mcq");
    if (submit) submit.disabled = true;
    completeTOEFLReadingMCQ(practice);
}

/* =========================================================
   SHARED HELPERS
   ========================================================= */

function resetTOEFLReadingPractice() {
    if (toeflReadingMode === "practice" && toeflReadingActiveSet) {
        openTOEFLReadingPracticeSet(toeflReadingCurrentTask, toeflReadingActiveSet.id);
        return;
    }
    toeflReadingAnswers = {};
    toeflReadingClozeChecked = false;
    renderTOEFLReadingActivity();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function escapeTOEFLReadingHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
