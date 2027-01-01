/* =========================================================
   GENERAL ENGLISH: Level 1 (A1) course data
   Written from Ahmed's own Day2Day Level 1 course plan: the same
   ten sessions, the same grammar, vocabulary, pronunciation and
   skills targets, the same mid and final evaluation. Every line of
   teaching content here is written for PassMyEnglish; no coursebook
   pages, exercises or recordings are copied.

   Structure: window.GE = { course, bands, levels, sessions[] }
   A session is a list of steps rendered by ge.js.
   ========================================================= */
(function () {
  "use strict";

  var course = {
    title: "General English",
    level: 1,
    band: "A1",
    hours: 24,
    sessionMinutes: 165,
    pass: 75
  };

  var bands = [
    { band: "A1", levels: "1-3", folder: "A1- Levels 1,2&3", note: "Beginner: everyday objects, people and places, simple questions." },
    { band: "A2", levels: "4-5", folder: "A2- Levels 4&5", note: "Elementary: past and future, travel, shopping, health." },
    { band: "A2+", levels: "6-7", folder: "A2+ Levels 6&7", note: "Pre-intermediate: longer texts, opinions, work and study." },
    { band: "B1", levels: "8-10", folder: "B1- Levels 8, 9&10", note: "Intermediate: abstract topics, argument, formal writing." },
    { band: "B2", levels: "11-14", folder: "B2- Levels 11,12,13&14", note: "Upper intermediate: fluency, nuance, exam-ready accuracy." }
  ];

  var levels = [
    { n: 1, band: "A1", title: "Level 1", status: "open", focus: "Verb be, questions, numbers, everyday things" },
    { n: 2, band: "A1", title: "Level 2", status: "open", focus: "Present simple, routines, food and drink" },
    { n: 3, band: "A1", title: "Level 3", status: "open", focus: "Past simple, places, travel" },
    { n: 4, band: "A2", title: "Level 4", status: "open", focus: "Past continuous, holidays, transport" },
    { n: 5, band: "A2", title: "Level 5", status: "open", focus: "Comparatives, plans, health" },
    { n: 6, band: "A2+", title: "Level 6", status: "open", focus: "Present perfect, experiences" },
    { n: 7, band: "A2+", title: "Level 7", status: "none", focus: "Future forms, decisions" },
    { n: 8, band: "B1", title: "Level 8", status: "open", focus: "Gerunds and infinitives, work" },
    { n: 9, band: "B1", title: "Level 9", status: "open", focus: "Reported speech, stories" },
    { n: 10, band: "B1", title: "Level 10", status: "open", focus: "Conditionals, opinions" },
    { n: 11, band: "B2", title: "Level 11", status: "none", focus: "Upper intermediate: your folder has no material for this level yet" },
    { n: 12, band: "B2", title: "Level 12", status: "none", focus: "No material in your folder yet" },
    { n: 13, band: "B2", title: "Level 13", status: "none", focus: "No material in your folder yet" },
    { n: 14, band: "B2", title: "Level 14", status: "none", focus: "No material in your folder yet" }
  ];

  var sessions = [];

  /* ---------------------------------------------------------
     SESSION 1
     --------------------------------------------------------- */
  sessions.push({
    n: 1,
    unit: "U.1.A",
    title: "A cappuccino, please",
    days: "Days 1-4",
    free: true,
    focus: {
      grammar: "Verb be (singular)",
      vocab: "The alphabet, days of the week, numbers 0-100, classroom language",
      pron: "/h/, /aɪ/ and /iː/",
      skills: ["Listening", "Speaking"]
    },
    objectives: [
      "Greet someone and say your name.",
      "Spell your name and understand spelling.",
      "Say the days of the week and numbers from 0 to 100.",
      "Use am, is and are to talk about yourself and other people.",
      "Order a drink and understand the price."
    ],
    steps: [
      {
        type: "warmup",
        title: "First day",
        intro: "You meet a new teacher and a new class. Answer these three questions out loud before you read anything else.",
        items: [
          { q: "What is your name?", hint: "My name is ... / I'm ..." },
          { q: "Where are you from?", hint: "I'm from ... (a city or a country)" },
          { q: "Why are you learning English?", hint: "For work, for travel, for my studies, for my family." }
        ],
        note: "Say each answer twice. The second time, try to say it without looking at the hint."
      },
      {
        type: "vocab",
        title: "The alphabet",
        groups: [
          { label: "Say these letters with the same sound", words: ["A H J K", "B C D E G P T V Z", "F L M N S X", "I Y", "O", "Q U W", "R"] },
          { label: "Spell these names out loud", words: ["Ahmed", "Sara", "Kevin", "Mohammed", "Lucy"] }
        ],
        tip: "When someone spells a name, write one letter at a time. Ask: 'Sorry, was that B or V?'"
      },
      {
        type: "vocab",
        title: "Days, numbers, classroom language",
        groups: [
          { label: "Days of the week", words: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
          { label: "Numbers 0-20", words: ["zero, one, two, three, four, five", "six, seven, eight, nine, ten", "eleven, twelve, thirteen, fourteen, fifteen", "sixteen, seventeen, eighteen, nineteen, twenty"] },
          { label: "Tens to 100", words: ["thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "one hundred"] },
          { label: "Classroom language", words: ["Can you repeat that, please?", "How do you spell it?", "What does this word mean?", "I don't understand.", "Can I ask a question?", "Open your books, please."] }
        ],
        tip: "The tricky pairs are thirteen and thirty, fourteen and forty, fifteen and fifty. Say them with a partner or into your phone and listen back."
      },
      {
        type: "grammar",
        title: "Verb be: I am, you are, he is",
        explain: [
          "Use am, is and are to say who you are, where you are from, how you are, and what your job is.",
          "I am a teacher. You are a student. He is my brother. She is from Cairo. It is a nice café.",
          "In speaking and in friendly writing, join the verb to the person: I'm, you're, he's, she's, it's."
        ],
        table: {
          head: ["Person", "Verb", "Short form", "Negative"],
          rows: [
            ["I", "am", "I'm", "I'm not"],
            ["you", "are", "you're", "you aren't"],
            ["he", "is", "he's", "he isn't"],
            ["she", "is", "she's", "she isn't"],
            ["it", "is", "it's", "it isn't"]
          ]
        },
        examples: [
          "I'm from Dammam.",
          "She's a doctor.",
          "It's Monday today.",
          "You aren't late.",
          "He isn't my teacher."
        ],
        questions: [
          { q: "___ a student.", a: "I am", options: ["I am", "I is", "I are"] },
          { q: "She ___ from Egypt.", a: "is", options: ["is", "am", "are"] },
          { q: "It ___ a big class.", a: "isn't", options: ["isn't", "aren't", "amn't"] }
        ]
      },
      {
        type: "pron",
        title: "/h/, /aɪ/ and /iː/",
        items: [
          { sound: "/h/", words: ["hello", "hi", "how", "hotel"], tip: "Soft breath, no throat noise. Say 'h' with your hand in front of your mouth and feel the air." },
          { sound: "/aɪ/", words: ["five", "nine", "my", "I"], tip: "A long glide: ah to ee. Not 'fi-ve' in two pieces." },
          { sound: "/iː/", words: ["three", "please", "she", "tea"], tip: "A long clean ee, with a smile. Compare three (long) and thirty (short)." }
        ],
        drill: ["Hi, I'm Sam.", "Five cups, please.", "Three teachers are here.", "Hello, how are you?"]
      },
      {
        type: "listening",
        title: "At the café",
        intro: "Listen to a customer ordering a drink. Listen once with the script hidden, then answer.",
        script: [
          { who: "Barista", line: "Hi, what can I get you?" },
          { who: "Customer", line: "A cappuccino, please." },
          { who: "Barista", line: "Small or large?" },
          { who: "Customer", line: "Large, please." },
          { who: "Barista", line: "That's three fifty." },
          { who: "Customer", line: "Sorry, how much?" },
          { who: "Barista", line: "Three fifty." },
          { who: "Customer", line: "Here you are." },
          { who: "Barista", line: "Thank you. Your name?" },
          { who: "Customer", line: "Ahmed. A-H-M-E-D." }
        ],
        questions: [
          { q: "What does the customer order?", a: 0, options: ["A large cappuccino", "A small tea", "A large orange juice"] },
          { q: "How much is it?", a: 0, options: ["Three pounds fifty", "Thirteen pounds fifty", "Thirty-five pounds"] },
          { q: "How does the customer spell his name?", a: 2, options: ["A-C-M-A-D", "A-H-M-E-D-S", "A-H-M-E-D"] }
        ],
        after: "Now read the script and check your answers. Prices are usually said in two parts: three fifty means three pounds fifty, and two twenty-five means two pounds twenty-five."
      },
      {
        type: "task",
        title: "Introduce yourself",
        kind: "speaking",
        prompt: "Say five sentences about yourself. Record yourself on your phone, or say them to a partner.",
        checklist: [
          "My name is ... and I'm from ...",
          "I'm a ... (student, teacher, engineer, at home).",
          "Today is ... (a day of the week).",
          "My phone number is ... (say it in two groups).",
          "I'm learning English because ..."
        ],
        model: "Hello. My name is Ahmed and I'm from Dammam. I'm a teacher. Today is Monday. I'm learning English because I want to travel and work in English.",
        success: "You are ready to move on when you can say all five sentences without reading them."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "Choose the correct sentence.", a: 1, options: ["She are a nurse.", "She is a nurse.", "She am a nurse."], why: "She takes is." },
          { q: "___ your name? (question)", a: 2, options: ["How are", "Who is", "What is"], why: "We ask What is your name?" },
          { q: "The day after Tuesday is ___.", a: 0, options: ["Wednesday", "Monday", "Friday"], why: "Monday, Tuesday, Wednesday." },
          { q: "25 + 25 = ___", a: 1, options: ["thirty", "fifty", "fifteen"], why: "50 is fifty. Fifteen is 15." },
          { q: "Complete: 'Hello, ___ Ali.'", a: 0, options: ["I'm", "I is", "I are"], why: "I am = I'm." },
          { q: "Someone says 'Can you repeat that?' You say ___.", a: 2, options: ["Thank you.", "Here you are.", "Yes, of course."], why: "It is polite to agree, then say it again more slowly." },
          { q: "Which letter pair can sound the same on the phone?", a: 1, options: ["A and K", "B and V", "C and O"], why: "B and V are the classic confusion. Ask: 'B for boy, V for video?'" },
          { q: "___ a nice café.", a: 0, options: ["It's", "He's", "She's"], why: "A place takes it." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write five sentences about yourself with am, is and are.",
          "Spell your full name out loud three times.",
          "Write the days of the week in order from memory, then check.",
          "Listen to the café dialogue again with the script hidden."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 2
     --------------------------------------------------------- */
  sessions.push({
    n: 2,
    unit: "U.1.B + U.1.C",
    title: "World music, and checking in",
    days: "Days 5-7",
    focus: {
      grammar: "Verb be (singular): he, she, it",
      vocab: "Countries",
      pron: "/i/, /s/ and /ʃ/",
      skills: ["Reading", "Speaking", "Listening"]
    },
    objectives: [
      "Say where people and things are from.",
      "Read a short text about music and find the key facts.",
      "Use he, she and it correctly.",
      "Check into a hotel and book a table on the phone."
    ],
    steps: [
      {
        type: "warmup",
        title: "Where is this music from?",
        intro: "Think of one song you like. Say: The singer is from ... The music is ... (fast, slow, old, new).",
        items: [
          { q: "Who is your favourite singer?", hint: "My favourite singer is ..." },
          { q: "Where is he or she from?", hint: "He's from ... / She's from ..." },
          { q: "Is the music fast or slow?", hint: "It's fast. / It's slow and quiet." }
        ]
      },
      {
        type: "vocab",
        title: "Countries and nationalities",
        groups: [
          { label: "Countries", words: ["Saudi Arabia", "Egypt", "Turkey", "Brazil", "Japan", "Nigeria", "Spain", "South Korea", "Morocco", "the United Kingdom"] },
          { label: "Say where you are from", words: ["I'm from Saudi Arabia.", "She's from Brazil.", "They're from Egypt."] },
          { label: "Useful words for the reading", words: ["singer", "band", "song", "album", "concert", "popular", "traditional", "modern"] }
        ],
        tip: "Country names take 'from': I'm from Egypt. Cities take 'from' too: I'm from Cairo. Do not say 'I'm from Egypt country'."
      },
      {
        type: "reading",
        title: "Three singers",
        intro: "Read the text, then answer the questions. Read it once quickly for the general idea, then again for the answers.",
        text: [
          "Amara is a singer from Lagos, Nigeria. She is thirty-two years old. Her music is a mix of traditional Nigerian songs and modern pop. She sings in English and in Yoruba.",
          "Luca is from Naples, Italy. He is a chef, not a singer, but he plays the guitar in a small band every Friday night. The band is called Blue Kitchen. Their songs are slow and quiet.",
          "Mei is a student from Osaka, Japan. She is nineteen. She plays the violin. Her favourite music is from South Korea and Japan, and she wants to study music in London next year."
        ],
        questions: [
          { q: "Where is Amara from?", a: 0, options: ["Nigeria", "Italy", "Japan"] },
          { q: "What does Luca do every Friday?", a: 1, options: ["He sings in a big concert", "He plays guitar in a band", "He teaches cooking"] },
          { q: "What instrument does Mei play?", a: 2, options: ["The guitar", "The piano", "The violin"] },
          { q: "Which two languages does Amara sing in?", a: 0, options: ["English and Yoruba", "Italian and English", "Japanese and Korean"] }
        ],
        after: "Notice the pattern: name, country, age, job, music. When you describe a person in English, start with the name and the country."
      },
      {
        type: "grammar",
        title: "he, she, it",
        explain: [
          "Use he for a man or a boy, she for a woman or a girl, and it for a thing, a place or an idea.",
          "He is from Italy. She is a singer. It is a small band.",
          "In questions, put the verb first: Is he from Italy? Is she a singer? Where is she from?"
        ],
        table: {
          head: ["Subject", "Statement", "Question", "Short answer"],
          rows: [
            ["he", "He's from Italy.", "Is he from Italy?", "Yes, he is. / No, he isn't."],
            ["she", "She's a singer.", "Is she a singer?", "Yes, she is. / No, she isn't."],
            ["it", "It's a small band.", "Is it a small band?", "Yes, it is. / No, it isn't."]
          ]
        },
        examples: ["She's thirty-two.", "He isn't a singer.", "It's a traditional song.", "Where's she from?"],
        questions: [
          { q: "___ a student from Japan.", a: "She's", options: ["She's", "He's", "It's"] },
          { q: "___ he a teacher?", a: "Is", options: ["Is", "Are", "Am"] },
          { q: "The band is small. ___ very popular.", a: "It isn't", options: ["It isn't", "He isn't", "She isn't"] }
        ]
      },
      {
        type: "pron",
        title: "/i/, /s/ and /ʃ/",
        items: [
          { sound: "/i/", words: ["this", "six", "singer", "film"], tip: "Short and relaxed. Not 'thees'." },
          { sound: "/s/", words: ["song", "Spain", "nice", "city"], tip: "Air between the teeth. 'c' before i or e sounds like /s/: city, nice." },
          { sound: "/ʃ/", words: ["she", "ship", "traditional", "station"], tip: "Like asking someone to be quiet: shh. Compare 'sip' and 'ship'." }
        ],
        drill: ["She's a singer from Spain.", "This song is nice.", "Six ships, six shops."]
      },
      {
        type: "listening",
        title: "At the hotel",
        intro: "A guest arrives at a hotel. Listen once with the script hidden.",
        script: [
          { who: "Receptionist", line: "Good evening. Can I help you?" },
          { who: "Guest", line: "Yes, I have a reservation. My name is Amara." },
          { who: "Receptionist", line: "Can you spell that, please?" },
          { who: "Guest", line: "A-M-A-R-A." },
          { who: "Receptionist", line: "Thank you. One night, a single room?" },
          { who: "Guest", line: "Yes, that's right. Is breakfast included?" },
          { who: "Receptionist", line: "Yes, from seven to ten. Your room is on the second floor." },
          { who: "Guest", line: "Thank you. And is there wifi?" },
          { who: "Receptionist", line: "Yes, the password is on your key card." }
        ],
        questions: [
          { q: "How many nights is the guest staying?", a: 0, options: ["One", "Two", "Three"] },
          { q: "Is breakfast included?", a: 1, options: ["No", "Yes", "Only on Sunday"] },
          { q: "Where is the wifi password?", a: 2, options: ["On the door", "At reception", "On the key card"] }
        ],
        after: "Useful hotel questions: Is breakfast included? Is there wifi? What time is check-out? Can I have a wake-up call?"
      },
      {
        type: "task",
        title: "Book a table",
        kind: "speaking",
        prompt: "Call a restaurant and book a table for two people. Use the phrases below. Say it out loud, then swap roles.",
        checklist: [
          "Hello, can I book a table, please?",
          "For two people, on Friday at eight.",
          "My name is ... and my phone number is ...",
          "Can I have a table near the window?",
          "Thank you. See you on Friday."
        ],
        model: "Hello. Can I book a table, please? For two people, on Friday at eight o'clock. My name is Ahmed. Can I have a table near the window? Thank you. See you on Friday.",
        success: "You can do this when you say the day, the time and the number of people without stopping to think."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "Mei is from Japan. ___ a student.", a: 1, options: ["He's", "She's", "It's"], why: "Mei is a woman." },
          { q: "Choose the correct question.", a: 2, options: ["He is from where?", "Where he is from?", "Where is he from?"], why: "Question word + verb + person." },
          { q: "The band is from Brazil. ___ music is popular.", a: 0, options: ["Its", "It's", "His"], why: "Its shows possession. It's means it is." },
          { q: "Which word has /ʃ/?", a: 1, options: ["six", "ship", "singer"], why: "Ship starts with sh, the /ʃ/ sound." },
          { q: "'Can I help you?' is a question about ___.", a: 0, options: ["offering help", "asking for the bill", "saying goodbye"], why: "It offers help at a hotel or a shop." },
          { q: "Complete: 'Is breakfast ___?'", a: 1, options: ["include", "included", "including"], why: "The fixed phrase is 'Is breakfast included?'" }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write four sentences about a singer or a sports player you like: name, country, job, why you like them.",
          "Practise the hotel dialogue out loud with the script.",
          "Write three questions you can ask at a hotel reception."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 3
     --------------------------------------------------------- */
  sessions.push({
    n: 3,
    unit: "U.2.A",
    title: "Are you on holiday?",
    days: "Days 8-10",
    free: false,
    focus: {
      grammar: "Verb be: plural (we, you, they)",
      vocab: "Nationalities",
      pron: "/ʃ/, /tʃ/ and /dʒ/",
      skills: ["Listening", "Reading", "Speaking", "Writing"]
    },
    objectives: [
      "Talk about two or more people with we, you and they.",
      "Ask and answer Are you ...? questions.",
      "Use nationality words correctly.",
      "Write two or three sentences about your class or family."
    ],
    steps: [
      {
        type: "warmup",
        title: "On holiday",
        intro: "Imagine you are at a hotel. A person asks: Are you on holiday? Answer, then ask two more questions.",
        items: [
          { q: "Are you on holiday?", hint: "Yes, I am. / No, I'm here for work." },
          { q: "Are you here with your family?", hint: "Yes, we are. / No, I'm alone." },
          { q: "Is your hotel nice?", hint: "Yes, it's very nice. / It's small but clean." }
        ]
      },
      {
        type: "vocab",
        title: "Nationalities",
        groups: [
          { label: "Country to nationality", words: ["Saudi Arabia - Saudi", "Egypt - Egyptian", "Turkey - Turkish", "Brazil - Brazilian", "Japan - Japanese", "Nigeria - Nigerian", "Spain - Spanish", "Morocco - Moroccan", "Korea - Korean", "Italy - Italian"] },
          { label: "Say it", words: ["I'm Saudi.", "She's Egyptian.", "They're Brazilian.", "We're from Japan."] }
        ],
        tip: "Nationality words start with a capital letter in English: Egyptian, not egyptian. Use 'a' with jobs but not with nationalities: She's a teacher. She's Egyptian."
      },
      {
        type: "grammar",
        title: "we, you, they",
        explain: [
          "Use we for yourself and other people, you for the person or people you speak to, and they for other people.",
          "We are students. You are late. They are from Brazil.",
          "In questions, are comes first: Are you on holiday? Are they here? Short answers: Yes, we are. No, they aren't."
        ],
        table: {
          head: ["Subject", "Statement", "Short form", "Negative"],
          rows: [
            ["we", "We are here.", "We're here.", "We aren't here."],
            ["you", "You are on holiday.", "You're on holiday.", "You aren't on holiday."],
            ["they", "They are students.", "They're students.", "They aren't students."]
          ]
        },
        examples: ["We're from Egypt.", "You aren't late.", "Are they teachers?", "No, they aren't. They're students."],
        questions: [
          { q: "___ from Brazil.", a: "They're", options: ["They're", "He's", "It's"] },
          { q: "___ you on holiday?", a: "Are", options: ["Are", "Is", "Am"] },
          { q: "We ___ teachers. We're students.", a: "aren't", options: ["aren't", "isn't", "amn't"] }
        ]
      },
      {
        type: "pron",
        title: "/ʃ/, /tʃ/ and /dʒ/",
        items: [
          { sound: "/ʃ/", words: ["she", "shop", "English", "station"], tip: "Soft, long air. Like quiet: shh." },
          { sound: "/tʃ/", words: ["chair", "China", "teacher", "watch"], tip: "Start with t then sh. It is a hard, short sound." },
          { sound: "/dʒ/", words: ["Japan", "job", "orange", "bridge"], tip: "Like the j in jam, with the voice on." }
        ],
        drill: ["She's a teacher in China.", "The Japanese job is in a big shop.", "Chair, share, chair."]
      },
      {
        type: "listening",
        title: "Two students talk",
        intro: "Listen once with the script hidden. Two students meet on the first day.",
        script: [
          { who: "Sara", line: "Hi, are you a new student?" },
          { who: "Omar", line: "Yes, I am. I'm Omar." },
          { who: "Sara", line: "I'm Sara. Are you from Egypt?" },
          { who: "Omar", line: "No, I'm Saudi. But my parents are from Egypt." },
          { who: "Sara", line: "Nice. Are you on holiday?" },
          { who: "Omar", line: "No, I'm here for work. I'm an engineer. And you?" },
          { who: "Sara", line: "I'm a nurse. I work at the city hospital." },
          { who: "Omar", line: "Are you and your family here in Dammam?" },
          { who: "Sara", line: "Yes, we are. My sister is a student here too." }
        ],
        questions: [
          { q: "Where is Omar from?", a: 1, options: ["Egypt", "Saudi Arabia", "Turkey"] },
          { q: "Why is Omar in Dammam?", a: 0, options: ["For work", "On holiday", "For a wedding"] },
          { q: "What is Sara's job?", a: 2, options: ["Teacher", "Engineer", "Nurse"] },
          { q: "Who is a student?", a: 1, options: ["Omar's sister", "Sara's sister", "Omar's brother"] }
        ],
        after: "Listen again and repeat each line. Copy the rhythm: 'No, I'm Saudi' has the stress on Saudi."
      },
      {
        type: "task",
        title: "Write about your class",
        kind: "writing",
        prompt: "Write four sentences about your class, your family or your friends. Use we, they, he and she.",
        checklist: [
          "One sentence with we: We're from ...",
          "One sentence with they: They're ...",
          "One negative sentence: He isn't ... / They aren't ...",
          "One question: Are you ...?"
        ],
        model: "We are twelve students in my class. We're from Saudi Arabia and Egypt. My friend Ali is a teacher. He isn't from Dammam. Are you a student too?",
        success: "Check every sentence has am, is or are. Then read it out loud."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "Choose the correct sentence.", a: 2, options: ["They is students.", "They am students.", "They are students."], why: "They takes are." },
          { q: "She's from Morocco. She's ___.", a: 0, options: ["Moroccan", "Morocco", "Morocian"], why: "The nationality is Moroccan." },
          { q: "___ they here for work?", a: 1, options: ["Is", "Are", "Am"], why: "They takes are." },
          { q: "Which word has /dʒ/?", a: 1, options: ["shop", "job", "watch"], why: "Job starts with the voiced /dʒ/." },
          { q: "Short answer to 'Are you on holiday?'", a: 0, options: ["Yes, I am.", "Yes, I'm.", "Yes, you are."], why: "Positive short answers do not use contractions." },
          { q: "We ___ from the same city.", a: 1, options: ["is", "are", "am"], why: "We takes are." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write five nationalities with the country next to each one.",
          "Record yourself saying the /ʃ/, /tʃ/ and /dʒ/ drill.",
          "Bring three sentences about your family to the next session."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 4
     --------------------------------------------------------- */
  sessions.push({
    n: 4,
    unit: "U.2.B",
    title: "That's my bus!",
    days: "Days 11-14",
    focus: {
      grammar: "Wh-questions with be",
      vocab: "Phone numbers and numbers 11-100",
      pron: "Understanding numbers",
      skills: ["Reading", "Listening", "Speaking", "Writing"]
    },
    objectives: [
      "Ask questions with what, where, who, how old, how much and when.",
      "Say and understand phone numbers and prices.",
      "Read a short message and find the details.",
      "Write a short message with your details."
    ],
    steps: [
      {
        type: "warmup",
        title: "Numbers you hear every day",
        intro: "Say these out loud: your phone number, your age, your flat number, the price of your lunch.",
        items: [
          { q: "What's your phone number?", hint: "Say it in two groups: 055 412 3867." },
          { q: "How old are you?", hint: "I'm twenty-nine." },
          { q: "How much is your lunch?", hint: "It's eight pounds." }
        ]
      },
      {
        type: "vocab",
        title: "Numbers 11-100 and phone numbers",
        groups: [
          { label: "Say the difference", words: ["thirteen / thirty", "fourteen / forty", "fifteen / fifty", "sixteen / sixty", "seventeen / seventy", "eighteen / eighty", "nineteen / ninety"] },
          { label: "Phone numbers", words: ["055 412 3867 = oh five five, four one two, three eight six seven", "We say 'oh' for 0 in phone numbers.", "We say 'double' for two same numbers: 077 = oh double seven."] },
          { label: "Prices", words: ["15 pounds", "50 pounds", "100 pounds", "It's fifteen fifty.", "That's a hundred and five."] }
        ],
        tip: "The stress is the difference: thirTEEN (stress at the end), THIRty (stress at the start). Practise with a partner: is it 13 or 30?"
      },
      {
        type: "grammar",
        title: "Wh-questions with be",
        explain: [
          "Question words: what (a thing), where (a place), who (a person), when (a time), how old (age), how much (price).",
          "The pattern is: question word + am/is/are + person. Where are you from? What is your name? Who is she?",
          "For yes/no questions, the verb comes first: Are you a student?"
        ],
        table: {
          head: ["Question word", "Verb", "Example", "Answer"],
          rows: [
            ["What", "is", "What's your name?", "It's Ahmed."],
            ["Where", "are", "Where are you from?", "I'm from Dammam."],
            ["Who", "is", "Who's your teacher?", "She's Mrs Jones."],
            ["How old", "are", "How old are they?", "They're twenty."],
            ["How much", "is", "How much is it?", "It's fifteen pounds."],
            ["When", "is", "When's the class?", "It's on Monday."]
          ]
        },
        examples: ["What's your phone number?", "Where's the bus stop?", "Who are they?", "How much are the tickets?"],
        questions: [
          { q: "___ is your teacher?", a: "Who", options: ["Who", "What", "Where"] },
          { q: "___ are you from?", a: "Where", options: ["Where", "When", "Who"] },
          { q: "___ is the ticket?", a: "How much", options: ["How much", "How old", "How many"] }
        ]
      },
      {
        type: "pron",
        title: "Hearing numbers",
        items: [
          { sound: "-teen", words: ["thirteen", "fourteen", "fifteen"], tip: "Long, stressed at the end: thirTEEN." },
          { sound: "-ty", words: ["thirty", "forty", "fifty"], tip: "Short, stressed at the start: THIRty." },
          { sound: "0 in numbers", words: ["oh (phone)", "zero (maths)", "nil (sport)"], tip: "In a phone number say oh. In a price, say 'fifteen oh five' for 15.05." }
        ],
        drill: ["My number is oh five five, four one two.", "It's thirteen pounds, not thirty.", "Two tickets for forty pounds."]
      },
      {
        type: "reading",
        title: "Two messages",
        intro: "Read the two messages and answer the questions.",
        text: [
          "Message 1: Hi Sara, I'm at the bus stop near the hospital. The number 12 bus isn't here. It's late! My phone is 055 412 3867. Call me. Omar.",
          "Message 2: Hi Omar, sorry, I'm at work. Take the number 7 bus to the market, then walk five minutes. The class is at six, not six thirty. See you there. Sara."
        ],
        questions: [
          { q: "Where is Omar?", a: 0, options: ["At the bus stop near the hospital", "At the market", "At work"] },
          { q: "Which bus does Sara tell him to take?", a: 1, options: ["Number 12", "Number 7", "Number 6"] },
          { q: "What time is the class?", a: 2, options: ["Six thirty", "Five", "Six"] }
        ],
        after: "Short messages often drop 'I am' and 'It is': 'Sorry, at work' means 'Sorry, I'm at work'."
      },
      {
        type: "listening",
        title: "A phone call",
        intro: "Listen to a phone call about a taxi. Listen once with the script hidden.",
        script: [
          { who: "Office", line: "Good morning, City Taxi." },
          { who: "Customer", line: "Hello. Can I have a taxi, please?" },
          { who: "Office", line: "Yes. Where are you?" },
          { who: "Customer", line: "I'm at the Royal Hotel, on King Street." },
          { who: "Office", line: "And where are you going?" },
          { who: "Customer", line: "To the airport." },
          { who: "Office", line: "What's your name and number?" },
          { who: "Customer", line: "It's Ali. My number is oh five five, seven three one, four two eight." },
          { who: "Office", line: "Thank you. The taxi is ten minutes." },
          { who: "Customer", line: "How much is it to the airport?" },
          { who: "Office", line: "It's about forty pounds." }
        ],
        questions: [
          { q: "Where is the customer?", a: 1, options: ["At the airport", "At the Royal Hotel", "At the station"] },
          { q: "How long until the taxi arrives?", a: 0, options: ["Ten minutes", "Twenty minutes", "Five minutes"] },
          { q: "How much is the taxi?", a: 2, options: ["Fourteen pounds", "Four hundred pounds", "About forty pounds"] }
        ],
        after: "Practise the phone number slowly, then at normal speed. Say each group of three or four digits together."
      },
      {
        type: "task",
        title: "Write a short message",
        kind: "writing",
        prompt: "Write a message to a friend. You are late for a class. Give your place, the problem, your phone number and the new time.",
        checklist: [
          "Say where you are.",
          "Say why you are late.",
          "Give your phone number.",
          "Give the new time.",
          "Close with 'See you soon' or 'Call me'."
        ],
        model: "Hi Sara, I'm at the bus stop near the market. The number 7 bus is late. My phone is 055 412 3867. I'm at the class at six thirty, not six. Sorry! Call me. Ahmed.",
        success: "Read your message back. Every number must be easy to say out loud."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "___ is your phone number?", a: 0, options: ["What", "Who", "Where"], why: "A number is a thing, so we use what." },
          { q: "How do you say 077 in a phone number?", a: 1, options: ["zero seven seven", "oh double seven", "oh seventy-seven"], why: "We say 'double' for two same digits." },
          { q: "Which is 30?", a: 2, options: ["thirteen", "thirsty", "thirty"], why: "Thirty is 30, with the stress at the start." },
          { q: "___ old is she?", a: 0, options: ["How", "What", "Who"], why: "How old asks about age." },
          { q: "Complete: 'How much ___ the tickets?'", a: 1, options: ["is", "are", "am"], why: "Tickets is plural, so are." },
          { q: "A taxi is 40 pounds. Say it: ___", a: 1, options: ["fourteen pounds", "forty pounds", "four pounds"], why: "Forty is 40." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write your phone number and the phone numbers of two friends in words.",
          "Write five questions with what, where, who, when and how much.",
          "Listen to the taxi call again and write the customer's number from memory."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 5: MID EVALUATION
     --------------------------------------------------------- */
  sessions.push({
    n: 5,
    unit: "Mid evaluation",
    title: "Mid evaluation: your first presentation",
    days: "Days 15-17",
    exam: true,
    focus: {
      grammar: "Sessions 1-4 review",
      vocab: "Three-minute presentation and error correction",
      pron: "Clear stress and numbers",
      skills: ["Speaking", "Listening", "Language"]
    },
    objectives: [
      "Speak for three minutes about yourself without reading.",
      "Use am, is, are and question words accurately.",
      "Hear and correct your own mistakes.",
      "Get a mark out of 30 for the presentation."
    ],
    steps: [
      {
        type: "warmup",
        title: "How the mid evaluation works",
        intro: "The mid evaluation is a three-minute presentation about yourself, followed by error correction with your teacher. It is marked out of 30.",
        items: [
          { q: "Length", hint: "Three minutes. About 250 words. No reading from a paper." },
          { q: "Content", hint: "Name, home, family, job or study, one hobby, why you are learning English." },
          { q: "Marking", hint: "Five areas, six marks each: content, grammar, vocabulary, pronunciation, fluency." }
        ]
      },
      {
        type: "checklist",
        title: "Build your presentation",
        intro: "Write notes, not a script. One or two words for each point, then speak from the notes.",
        groups: [
          { label: "Opening (30 seconds)", words: ["Good morning. My name is ...", "I'm from ... and I live in ...", "I'm ... years old."] },
          { label: "Body (90 seconds)", words: ["My family: ...", "My job or my studies: ...", "One hobby: ...", "One thing I do every day: ..."] },
          { label: "Closing (60 seconds)", words: ["I'm learning English because ...", "My favourite word in English is ...", "Thank you for listening."] }
        ],
        tip: "Practise with a timer three times. If you finish in under two minutes, add one more sentence to the body."
      },
      {
        type: "quiz",
        title: "Review quiz: sessions 1-4",
        intro: "Twelve questions from the first four sessions. This is practice for the language part of the evaluation.",
        items: [
          { q: "She ___ from Egypt.", a: 1, options: ["am", "is", "are"], why: "She takes is." },
          { q: "___ they students?", a: 0, options: ["Are", "Is", "Am"], why: "They takes are." },
          { q: "___ is your name?", a: 2, options: ["Who", "Where", "What"], why: "What is your name." },
          { q: "I'm from Saudi Arabia. I'm ___.", a: 0, options: ["Saudi", "Saudi Arabian country", "Saudian"], why: "The nationality word is Saudi." },
          { q: "The day before Friday is ___.", a: 1, options: ["Saturday", "Thursday", "Wednesday"], why: "Thursday comes before Friday." },
          { q: "Choose the correct sentence.", a: 2, options: ["He are a teacher.", "He am a teacher.", "He is a teacher."], why: "He takes is." },
          { q: "How do you say 15?", a: 0, options: ["fifteen", "fifty", "fiveteen"], why: "15 is fifteen." },
          { q: "___ much is the coffee?", a: 1, options: ["Who", "How", "What"], why: "How much asks the price." },
          { q: "We ___ on holiday. We're here for work.", a: 0, options: ["aren't", "isn't", "amn't"], why: "We takes aren't." },
          { q: "Which word has the /tʃ/ sound?", a: 1, options: ["shop", "teacher", "job"], why: "Teacher has /tʃ/." },
          { q: "Short answer to 'Is she a nurse?'", a: 2, options: ["Yes, she's.", "Yes, she are.", "Yes, she is."], why: "Short answers do not use contractions in the positive." },
          { q: "Complete: 'My phone number ___ 055 412 3867.'", a: 0, options: ["is", "are", "am"], why: "A number is singular here: it is." }
        ]
      },
      {
        type: "rubric",
        title: "Marking sheet (out of 30)",
        intro: "Your teacher marks five areas. Read the descriptions before you present.",
        rows: [
          ["Content (6)", "Covers all five points with some detail. 5-6: all points, clear examples. 3-4: most points. 1-2: one or two points."],
          ["Grammar (6)", "Am, is, are and question words. 5-6: almost no mistakes. 3-4: small mistakes that do not stop meaning. 1-2: frequent mistakes."],
          ["Vocabulary (6)", "Countries, nationalities, numbers, classroom words. 5-6: wide and correct. 3-4: enough to communicate. 1-2: very limited."],
          ["Pronunciation (6)", "Clear word stress and the sounds /h/, /aɪ/, /iː/, /ʃ/, /tʃ/, /dʒ/. 5-6: always clear. 3-4: mostly clear. 1-2: hard to follow."],
          ["Fluency (6)", "Three minutes with few long pauses. 5-6: flows with natural pauses. 3-4: some hesitation. 1-2: long stops or reading."]
        ],
        tip: "18 out of 30 is the passing line for the mid evaluation. Below 18, your teacher will set extra practice before the final."
      },
      {
        type: "wrap",
        title: "Error correction",
        intro: "After the presentation your teacher writes three or four of your sentences on the board with the mistakes. Correct them together.",
        items: [
          "I from Saudi Arabia. -> I'm from Saudi Arabia.",
          "She are a nurse. -> She is a nurse.",
          "How old you are? -> How old are you?",
          "Write your own three sentences from the presentation and check the verb in each one."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 6
     --------------------------------------------------------- */
  sessions.push({
    n: 6,
    unit: "U.3.A",
    title: "Where are my keys?",
    days: "Days 18-21",
    focus: {
      grammar: "Singular and plural nouns",
      vocab: "Small things",
      pron: "Plural endings /s/, /z/ and /ɪz/",
      skills: ["Listening", "Speaking"]
    },
    objectives: [
      "Name everyday small objects.",
      "Make plurals correctly and say the plural ending.",
      "Ask where things are and answer with in, on, under and next to.",
      "Describe what is in your bag or on your desk."
    ],
    steps: [
      {
        type: "warmup",
        title: "What is in your bag?",
        intro: "Look in your bag or pocket. Say five things you can see.",
        items: [
          { q: "What's in your bag?", hint: "A phone, keys, a pen, a notebook, my glasses." },
          { q: "Where are your keys?", hint: "They're in my pocket." },
          { q: "What's on your desk?", hint: "A laptop, a cup, two books." }
        ]
      },
      {
        type: "vocab",
        title: "Small things",
        groups: [
          { label: "One", words: ["a key", "a phone", "a pen", "a watch", "a wallet", "a ticket", "a glass", "a box", "a bag"] },
          { label: "Two or more", words: ["keys", "phones", "pens", "watches", "wallets", "tickets", "glasses", "boxes", "bags"] },
          { label: "Place words", words: ["in", "on", "under", "next to", "behind", "between"] }
        ],
        tip: "Watch, box and glass add -es: watches, boxes, glasses. Phone, key and pen add -s."
      },
      {
        type: "grammar",
        title: "Singular and plural nouns",
        explain: [
          "Most nouns add -s: one key, two keys. Nouns ending in -s, -sh, -ch, -x add -es: a box, two boxes.",
          "Nouns ending in a consonant + y change to -ies: a city, two cities. A vowel + y just adds -s: a day, two days.",
          "Some plurals are irregular: a man, two men; a woman, two women; a child, two children; a person, two people.",
          "The verb must match: The key is on the table. The keys are on the table."
        ],
        table: {
          head: ["Rule", "One", "Two or more"],
          rows: [
            ["add -s", "key", "keys"],
            ["add -es after s, sh, ch, x", "box", "boxes"],
            ["consonant + y becomes -ies", "city", "cities"],
            ["irregular", "man / woman / child / person", "men / women / children / people"]
          ]
        },
        examples: ["My keys are in my bag.", "The boxes are under the desk.", "Two children are in the class.", "Is your phone on the table?"],
        questions: [
          { q: "One box, two ___.", a: "boxes", options: ["boxs", "boxes", "boxies"] },
          { q: "One city, two ___.", a: "cities", options: ["citys", "cities", "cityes"] },
          { q: "The keys ___ on the table.", a: "are", options: ["is", "are", "am"] }
        ]
      },
      {
        type: "pron",
        title: "Plural endings /s/, /z/ and /ɪz/",
        items: [
          { sound: "/s/", words: ["books", "tickets", "desks"], tip: "After a quiet sound (k, t, p) the plural is a quiet s." },
          { sound: "/z/", words: ["keys", "phones", "pens"], tip: "After a voiced sound the plural is z. This is the most common ending." },
          { sound: "/ɪz/", words: ["watches", "boxes", "glasses", "cities"], tip: "After s, sh, ch, x and -ge we add a small extra syllable: watch-iz." }
        ],
        drill: ["Two keys, two books, two watches.", "The boxes are next to the glasses.", "My phones are in my bags."]
      },
      {
        type: "listening",
        title: "I can't find my keys",
        intro: "Listen once with the script hidden. Two people look for something.",
        script: [
          { who: "Mona", line: "Where are my keys?" },
          { who: "Sami", line: "Are they in your bag?" },
          { who: "Mona", line: "No. My phone is in my bag, but my keys aren't." },
          { who: "Sami", line: "Are they on the table?" },
          { who: "Mona", line: "No. There are two pens and a book on the table." },
          { who: "Sami", line: "Look under the chair." },
          { who: "Mona", line: "Ah! Here they are. Next to my shoes." },
          { who: "Sami", line: "And your glasses are behind the laptop." },
          { who: "Mona", line: "Thank you. I need both today." }
        ],
        questions: [
          { q: "What is in Mona's bag?", a: 1, options: ["Her keys", "Her phone", "Her glasses"] },
          { q: "Where are the keys?", a: 2, options: ["On the table", "Behind the laptop", "Next to her shoes"] },
          { q: "Where are the glasses?", a: 0, options: ["Behind the laptop", "Under the chair", "In the bag"] }
        ],
        after: "Notice the short answers: Yes, they are. No, they aren't. Use they for keys, glasses, shoes."
      },
      {
        type: "task",
        title: "Describe your desk",
        kind: "speaking",
        prompt: "Describe your desk or the table in front of you. Say five things and where they are.",
        checklist: [
          "There is a ... on the table.",
          "There are two ... next to the ...",
          "My phone is ... my bag.",
          "One thing is missing: I can't find my ...",
          "Ask a question: Where are your ...?"
        ],
        model: "On my table there is a laptop and a cup. There are two pens next to the laptop. My phone is in my bag. I can't find my glasses. Where are your keys?",
        success: "Use is with one thing and are with two or more, every time."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "One glass, two ___.", a: 1, options: ["glasss", "glasses", "glassies"], why: "Nouns ending in -s add -es." },
          { q: "One person, two ___.", a: 0, options: ["people", "persons", "peoples"], why: "The usual plural of person is people." },
          { q: "My keys ___ in my pocket.", a: 2, options: ["is", "am", "are"], why: "Keys is plural." },
          { q: "Which plural has an extra syllable?", a: 1, options: ["books", "watches", "keys"], why: "Watches adds /ɪz/, so it has one more syllable." },
          { q: "The cat is ___ the table. (It is below the table.)", a: 0, options: ["under", "on", "next to"], why: "Under means below." },
          { q: "One city, two ___.", a: 1, options: ["citys", "cities", "city's"], why: "Consonant + y becomes -ies." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write eight small things in your home, four singular and four plural.",
          "Write three sentences with in, on and under.",
          "Say the plural of ten nouns out loud and check the ending."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 7
     --------------------------------------------------------- */
  sessions.push({
    n: 7,
    unit: "U.3.B + Episode 2",
    title: "Souvenirs, and ordering at a café",
    days: "Days 22-24",
    focus: {
      grammar: "this, that, these, those",
      vocab: "Souvenirs",
      pron: "Sentence rhythm",
      skills: ["Listening", "Speaking"]
    },
    objectives: [
      "Point to things near you and far from you.",
      "Name souvenirs and ask for a price.",
      "Order food and drink at a café.",
      "Say sentences with the correct rhythm and stress."
    ],
    steps: [
      {
        type: "warmup",
        title: "A present for home",
        intro: "You are on holiday. You want a small present for your family. What do you buy?",
        items: [
          { q: "What do you buy for your mother?", hint: "A scarf, a cup, some tea." },
          { q: "What do you buy for a child?", hint: "A toy, a T-shirt, a small bag." },
          { q: "How much do you want to spend?", hint: "About fifty pounds." }
        ]
      },
      {
        type: "vocab",
        title: "Souvenirs",
        groups: [
          { label: "Things to buy", words: ["a T-shirt", "a cup", "a scarf", "a hat", "a bag", "a toy", "a postcard", "a key ring", "some tea", "some sweets"] },
          { label: "In the shop", words: ["How much is this?", "How much are these?", "Can I have two, please?", "That's too expensive.", "Do you have a smaller one?", "Can I pay by card?"] },
          { label: "Café food", words: ["a coffee", "a tea", "an orange juice", "a sandwich", "a cake", "water", "a menu", "the bill"] }
        ],
        tip: "Say 'an orange juice' and 'an apple' because the sound starts with a vowel. Say 'a coffee' and 'a tea'."
      },
      {
        type: "grammar",
        title: "this, that, these, those",
        explain: [
          "Use this for one thing near you, and these for two or more things near you.",
          "Use that for one thing far from you, and those for two or more things far from you.",
          "The verb changes too: This is a cup. These are cups. That's a scarf. Those are scarves."
        ],
        table: {
          head: ["", "Near", "Far"],
          rows: [
            ["one", "this", "that"],
            ["two or more", "these", "those"]
          ]
        },
        examples: ["How much is this?", "How much are these?", "That's too expensive.", "Those postcards are nice."],
        questions: [
          { q: "___ are my keys. (in my hand)", a: "These", options: ["These", "This", "Those"] },
          { q: "___ is a nice shop. (across the street)", a: "That", options: ["That", "This", "These"] },
          { q: "How much ___ this T-shirt?", a: "is", options: ["is", "are", "am"] }
        ]
      },
      {
        type: "pron",
        title: "Sentence rhythm",
        intro: "In English we stress the important words and say the small words quickly. Say the small words quietly.",
        items: [
          { sound: "Stress the content words", words: ["How MUCH is THIS?", "Can I HAVE two, PLEASE?", "That's too exPENsive."], tip: "How, much, this carry the meaning. Is is quick and quiet." },
          { sound: "Weak forms", words: ["a cup of tea = a cup a tea", "Can I have = Can a have"], tip: "Do not say every letter. Keep the beat on the strong words." }
        ],
        drill: ["How much is this cup?", "Can I have a coffee, please?", "These postcards are for my family."]
      },
      {
        type: "listening",
        title: "At the café",
        intro: "Listen once with the script hidden, then order the same food out loud.",
        script: [
          { who: "Waiter", line: "Good afternoon. Are you ready to order?" },
          { who: "Customer", line: "Yes. Can I have an orange juice, please?" },
          { who: "Waiter", line: "Small or large?" },
          { who: "Customer", line: "Large, please. And a cheese sandwich." },
          { who: "Waiter", line: "Anything else?" },
          { who: "Customer", line: "How much is the cake?" },
          { who: "Waiter", line: "Three twenty." },
          { who: "Customer", line: "OK, one cake too. How much is that?" },
          { who: "Waiter", line: "That's twelve fifty." },
          { who: "Customer", line: "Can I pay by card?" },
          { who: "Waiter", line: "Of course. Here's your receipt." }
        ],
        questions: [
          { q: "What does the customer drink?", a: 0, options: ["A large orange juice", "A small tea", "Water"] },
          { q: "How much is the cake?", a: 0, options: ["Three pounds twenty", "Twelve pounds fifty", "Twenty pounds"] },
          { q: "How does the customer pay?", a: 1, options: ["Cash", "By card", "By phone"] }
        ],
        after: "The total is twelve pounds fifty. Notice that the waiter says 'Anything else?' and the customer says 'one cake too'. Use 'too' to add something."
      },
      {
        type: "task",
        title: "Buy a souvenir",
        kind: "speaking",
        prompt: "You are in a souvenir shop. Buy three things and ask the price. Your partner is the shop assistant.",
        checklist: [
          "Excuse me, how much is this?",
          "How much are these?",
          "Can I have two of these, please?",
          "That's too expensive. Do you have a smaller one?",
          "Can I pay by card?"
        ],
        model: "Excuse me. How much is this T-shirt? And how much are these postcards? Can I have two postcards, please? That's too expensive. Do you have a smaller bag? OK, I'll take this one. Can I pay by card?",
        success: "You use this and these for things near you, and that and those for things far from you, without mixing them."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "___ are my friends over there.", a: 2, options: ["This", "These", "Those"], why: "Over there means far, and friends is plural." },
          { q: "How much ___ these cups?", a: 1, options: ["is", "are", "am"], why: "These cups is plural, so are." },
          { q: "Choose the polite request.", a: 0, options: ["Can I have a tea, please?", "Give me a tea.", "I want tea now."], why: "Can I have ... please is the polite form." },
          { q: "One cup, two ___.", a: 1, options: ["cups", "cup", "cupes"], why: "Regular plural: cups." },
          { q: "Which sentence has the right stress?", a: 2, options: ["how MUCH is this", "How much IS this", "How MUCH is THIS"], why: "The question word, the price word and the thing carry the stress." },
          { q: "'Anything else?' means ___", a: 0, options: ["Do you want more?", "Is that all?", "Where is the bill?"], why: "It asks if you want another item." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write five sentences with this, these, that and those about things in your room.",
          "Write a café order for you and a friend.",
          "Practise the shop dialogue with the script hidden."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 8
     --------------------------------------------------------- */
  sessions.push({
    n: 8,
    unit: "U.4.A",
    title: "Meet the family",
    days: "Days 25-28",
    focus: {
      grammar: "Possessive adjectives",
      vocab: "People and family",
      pron: "Word stress in family words",
      skills: ["Listening", "Reading", "Speaking", "Writing"]
    },
    objectives: [
      "Name the people in a family.",
      "Use my, your, his, her, our and their.",
      "Read a short text about a family and find details.",
      "Write four sentences about your family."
    ],
    steps: [
      {
        type: "warmup",
        title: "Who is in your family?",
        intro: "Say four names and who they are.",
        items: [
          { q: "Who is in your family?", hint: "My mother, my father, my brother and my sister." },
          { q: "Do you have children?", hint: "Yes, I have one son and two daughters." },
          { q: "Who do you live with?", hint: "I live with my parents." }
        ]
      },
      {
        type: "vocab",
        title: "People and family",
        groups: [
          { label: "Close family", words: ["mother", "father", "parents", "son", "daughter", "brother", "sister", "husband", "wife", "children"] },
          { label: "Wider family", words: ["grandmother", "grandfather", "grandparents", "uncle", "aunt", "cousin", "nephew", "niece"] },
          { label: "Describing people", words: ["young", "old", "tall", "short", "married", "single", "a student", "a teacher"] }
        ],
        tip: "Careful with pairs: husband and wife, son and daughter, brother and sister, uncle and aunt, nephew and niece."
      },
      {
        type: "grammar",
        title: "Possessive adjectives",
        explain: [
          "Possessive adjectives say who something belongs to: my, your, his, her, its, our, their.",
          "His is for a man, her is for a woman: His name is Sami. Her name is Mona.",
          "Do not change the adjective for a plural noun: my books, his children, their house."
        ],
        table: {
          head: ["Person", "Possessive", "Example"],
          rows: [
            ["I", "my", "my brother"],
            ["you", "your", "your family"],
            ["he", "his", "his wife"],
            ["she", "her", "her parents"],
            ["we", "our", "our children"],
            ["they", "their", "their house"]
          ]
        },
        examples: ["My sister is a nurse.", "His parents are from Egypt.", "Her name is Layla.", "Their children are students."],
        questions: [
          { q: "Sami is my brother. ___ wife is a teacher.", a: "His", options: ["His", "Her", "Their"] },
          { q: "Mona and Ali are married. ___ children are young.", a: "Their", options: ["Their", "His", "Our"] },
          { q: "I live with ___ parents.", a: "my", options: ["my", "me", "I"] }
        ]
      },
      {
        type: "pron",
        title: "Stress in family words",
        items: [
          { sound: "First syllable", words: ["MOther", "FAther", "BROther", "SISter", "DAUGHter"], tip: "Most two-syllable family words are stressed on the first syllable." },
          { sound: "Three syllables", words: ["GRANDmother", "GRANDfather", "GRANDparents"], tip: "The stress is on grand, not on mother." }
        ],
        drill: ["My mother and my father are from Cairo.", "His grandmother is eighty.", "Her brother and sister are students."]
      },
      {
        type: "reading",
        title: "The Hassan family",
        intro: "Read the text and answer the questions.",
        text: [
          "Nadia Hassan is thirty-eight. She is a teacher in Dammam. Her husband, Sami, is forty. He is an engineer. They have two children: Omar is twelve and Layla is nine.",
          "Sami's parents live in Cairo. His mother is sixty-five and his father is seventy. They visit Saudi Arabia every year. Nadia's sister, Hana, lives near them. Her son and daughter go to the same school as Omar and Layla.",
          "On Fridays the family eat together at Nadia's parents' house. Her father cooks and her mother makes cake."
        ],
        questions: [
          { q: "What is Sami's job?", a: 1, options: ["Teacher", "Engineer", "Doctor"] },
          { q: "How many children do Nadia and Sami have?", a: 0, options: ["Two", "Three", "Four"] },
          { q: "Where do Sami's parents live?", a: 2, options: ["Dammam", "Riyadh", "Cairo"] },
          { q: "Who makes cake on Fridays?", a: 1, options: ["Nadia", "Nadia's mother", "Hana"] }
        ],
        after: "Find every possessive adjective in the text: her husband, his mother, their children. Who does each one refer to?"
      },
      {
        type: "listening",
        title: "A photo on the phone",
        intro: "Listen once with the script hidden.",
        script: [
          { who: "Hana", line: "Is this a photo of your family?" },
          { who: "Nadia", line: "Yes. This is my husband, Sami." },
          { who: "Hana", line: "And who is the boy?" },
          { who: "Nadia", line: "That's our son, Omar. He's twelve." },
          { who: "Hana", line: "Is the girl your daughter?" },
          { who: "Nadia", line: "Yes, that's Layla. She's nine. And this is my sister, Hana." },
          { who: "Hana", line: "That's my name!" },
          { who: "Nadia", line: "I know. Her name is Hana too." }
        ],
        questions: [
          { q: "Who is Sami?", a: 0, options: ["Nadia's husband", "Nadia's brother", "Nadia's son"] },
          { q: "How old is Omar?", a: 1, options: ["Nine", "Twelve", "Twenty"] },
          { q: "Whose name is Hana?", a: 2, options: ["Nadia's daughter", "Nadia's mother", "Nadia's sister and the friend"] }
        ],
        after: "Listen for the possessive adjectives: my husband, our son, your daughter. They tell you who the person is."
      },
      {
        type: "task",
        title: "Write about your family",
        kind: "writing",
        prompt: "Write five sentences about your family. Use my, his, her, our and their.",
        checklist: [
          "One sentence about your parents.",
          "One sentence about a brother or sister.",
          "One sentence with his or her.",
          "One sentence with our or their.",
          "One sentence with a job or an age."
        ],
        model: "My parents live in Egypt. My father is sixty and my mother is fifty-five. My sister is married. Her husband is a doctor. Our family is big: we have three children.",
        success: "Check that his goes with a man and her goes with a woman."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "This is Mona. ___ brother is a student.", a: 1, options: ["His", "Her", "Their"], why: "Mona is a woman, so her." },
          { q: "My parents are old. ___ house is in Cairo.", a: 2, options: ["His", "Her", "Their"], why: "Parents is plural, so their." },
          { q: "My brother and I live with ___ mother.", a: 0, options: ["our", "their", "his"], why: "My brother and I = we, so our." },
          { q: "A female child is a ___.", a: 1, options: ["son", "daughter", "sister"], why: "A daughter is a female child." },
          { q: "Your mother's brother is your ___.", a: 2, options: ["cousin", "nephew", "uncle"], why: "Your mother's brother is your uncle." },
          { q: "Choose the correct sentence.", a: 0, options: ["Her children are young.", "She children are young.", "Hers children are young."], why: "We need the possessive adjective her." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Draw your family tree and label eight people in English.",
          "Write five sentences with possessive adjectives.",
          "Bring a photo and describe three people in it next session."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 9
     --------------------------------------------------------- */
  sessions.push({
    n: 9,
    unit: "U.4.B",
    title: "The perfect car",
    days: "Days 29-31",
    focus: {
      grammar: "Adjectives",
      vocab: "Colours and common adjectives",
      pron: "Linking",
      skills: ["Listening", "Reading", "Speaking"]
    },
    objectives: [
      "Describe things with common adjectives.",
      "Put adjectives in the right place in a sentence.",
      "Use and and but to join descriptions.",
      "Link words when you speak so your English sounds natural."
    ],
    steps: [
      {
        type: "warmup",
        title: "Describe your phone",
        intro: "Say four adjectives about your phone.",
        items: [
          { q: "Is it new or old?", hint: "It's quite new." },
          { q: "Is it big or small?", hint: "It's small and light." },
          { q: "What colour is it?", hint: "It's black." }
        ]
      },
      {
        type: "vocab",
        title: "Colours and adjectives",
        groups: [
          { label: "Colours", words: ["black", "white", "red", "blue", "green", "yellow", "grey", "brown", "orange", "pink"] },
          { label: "Size and age", words: ["big", "small", "long", "short", "new", "old", "young"] },
          { label: "Quality and price", words: ["fast", "slow", "cheap", "expensive", "good", "bad", "nice", "beautiful", "easy", "difficult"] }
        ],
        tip: "Adjectives in English do not change for plural: two big cars, not two bigs cars."
      },
      {
        type: "grammar",
        title: "Where adjectives go",
        explain: [
          "Before a noun: a red car, a small phone, an expensive watch.",
          "After the verb be: The car is red. My phone is small.",
          "Use and for two similar ideas and but for a contrast: It's small but fast. It's old and cheap.",
          "Order: opinion, size, age, colour. A beautiful small old blue car."
        ],
        table: {
          head: ["Position", "Pattern", "Example"],
          rows: [
            ["before the noun", "adjective + noun", "a black bag"],
            ["after be", "noun + is + adjective", "The bag is black."],
            ["two adjectives", "adjective + and/but + adjective", "small but fast"]
          ]
        },
        examples: ["It's a fast car.", "The car is fast.", "My phone is old but good.", "She has a small white bag."],
        questions: [
          { q: "Choose the correct order.", a: "a small black bag", options: ["a black small bag", "a small black bag", "a bag small black"] },
          { q: "The car is old ___ fast.", a: "but", options: ["but", "and", "or"] },
          { q: "Two ___ cars.", a: "big", options: ["big", "bigs", "bigger"] }
        ]
      },
      {
        type: "pron",
        title: "Linking",
        intro: "When one word ends with a consonant and the next starts with a vowel, we join them: 'an_apple', 'it's_a_car'.",
        items: [
          { sound: "Consonant to vowel", words: ["an apple = a-napple", "it's a car = it-sa car", "this is an old car = thi-si-zan-old car"], tip: "Say the words together, with no stop between them." },
          { sound: "Same consonant", words: ["big car = bi-gcar", "white table = whi-table"], tip: "One long sound, not two." }
        ],
        drill: ["It's a small old car.", "This is an expensive watch.", "My new phone is black and fast."]
      },
      {
        type: "reading",
        title: "Three cars for sale",
        intro: "Read the three adverts and answer the questions.",
        text: [
          "Car A: a small white car, four years old, very cheap, but slow. Good for the city.",
          "Car B: a big black car, two years old, fast and comfortable, but expensive.",
          "Car C: an old blue car, ten years old, cheap and easy to repair, but it has no air conditioning."
        ],
        questions: [
          { q: "Which car is the fastest?", a: 1, options: ["Car A", "Car B", "Car C"] },
          { q: "Which car is the cheapest and oldest?", a: 2, options: ["Car A", "Car B", "Car C"] },
          { q: "Which car is good for the city?", a: 0, options: ["Car A", "Car B", "Car C"] },
          { q: "Which car has no air conditioning?", a: 2, options: ["Car A", "Car B", "Car C"] }
        ],
        after: "Notice the pattern in each advert: size and colour, age, one good point, one bad point with but."
      },
      {
        type: "listening",
        title: "Choosing a car",
        intro: "Listen once with the script hidden.",
        script: [
          { who: "Salesman", line: "This one is small and white. It's four years old." },
          { who: "Customer", line: "Is it fast?" },
          { who: "Salesman", line: "No, it's quite slow. But it's very cheap." },
          { who: "Customer", line: "And that black car?" },
          { who: "Salesman", line: "That's a big car. Two years old, very fast, but expensive." },
          { who: "Customer", line: "How much is it?" },
          { who: "Salesman", line: "Ninety thousand pounds." },
          { who: "Customer", line: "That's too much. I want something small and cheap." },
          { who: "Salesman", line: "Then the white car is perfect for you." }
        ],
        questions: [
          { q: "How old is the white car?", a: 0, options: ["Four years", "Two years", "Ten years"] },
          { q: "Why doesn't the customer want the black car?", a: 1, options: ["It's slow", "It's expensive", "It's old"] },
          { q: "What does the customer want?", a: 2, options: ["A fast car", "A big car", "A small cheap car"] }
        ],
        after: "Listen for but. It tells you the next adjective is the bad point."
      },
      {
        type: "task",
        title: "Describe and choose",
        kind: "speaking",
        prompt: "Describe two things you own, for example your phone and your bag. Use three adjectives for each and one but.",
        checklist: [
          "It's a ... (size) ... (colour) ... (thing).",
          "It's ... years old.",
          "It's ... and ..., but it's ...",
          "I like it because ...",
          "Ask your partner: Which one is better for you?"
        ],
        model: "My phone is small, black and fast, but it's three years old. My bag is big and brown, but it's very heavy. I like my phone because it's easy to use.",
        success: "Every adjective goes before a noun or after is. Never 'my phone small'."
      },
      {
        type: "practice",
        title: "Practice",
        items: [
          { q: "Choose the correct sentence.", a: 1, options: ["My car red is.", "My car is red.", "My red is car."], why: "Adjective after be." },
          { q: "She has ___ bag.", a: 0, options: ["a new black", "a black new", "new black a"], why: "Age comes before colour." },
          { q: "The watch is nice ___ very expensive.", a: 2, options: ["and", "or", "but"], why: "Nice and expensive contrast, so but." },
          { q: "Two ___ phones.", a: 1, options: ["smalls", "small", "smaller"], why: "Adjectives do not take -s." },
          { q: "Which is a colour?", a: 0, options: ["grey", "slow", "cheap"], why: "Grey is a colour." },
          { q: "Linked speech: 'an apple' sounds like ___", a: 1, options: ["a napple", "an nap-ple", "a apple"], why: "The n moves to the next word." }
        ]
      },
      {
        type: "wrap",
        title: "Homework",
        items: [
          "Write six sentences describing your room with adjectives.",
          "Write two adverts for things you want to sell, like the reading.",
          "Practise the linking drill out loud."
        ]
      }
    ]
  });

  /* ---------------------------------------------------------
     SESSION 10: FINAL EVALUATION
     --------------------------------------------------------- */
  sessions.push({
    n: 10,
    unit: "Final evaluation",
    title: "Final evaluation: written and oral",
    days: "Days 32-35",
    exam: true,
    focus: {
      grammar: "Level 1 review",
      vocab: "Five parts, marked out of 70",
      pron: "Clear sounds, stress and linking",
      skills: ["Listening", "Reading", "Language", "Writing", "Speaking"]
    },
    objectives: [
      "Take a full level test in the five areas of the course plan.",
      "Get a mark out of 70, with 75% needed to pass.",
      "See exactly which area to work on before Level 2."
    ],
    marks: { listening: 10, reading: 10, language: 20, writing: 15, speaking: 15, total: 70 },
    steps: [
      {
        type: "warmup",
        title: "How the final evaluation works",
        intro: "The final evaluation follows the course plan: Listening 10, Reading 10, Language 20, Writing 15, Speaking 15. Total 70. You need 75%, which is 53 out of 70.",
        items: [
          { q: "Listening (10)", hint: "Five questions, two marks each." },
          { q: "Reading (10)", hint: "Five questions, two marks each." },
          { q: "Language (20)", hint: "Twenty questions, one mark each: grammar and vocabulary from all ten sessions." },
          { q: "Writing (15)", hint: "One short text, marked on five areas, three marks each." },
          { q: "Speaking (15)", hint: "One short talk, marked on five areas, three marks each." }
        ]
      },
      {
        type: "listening",
        title: "Part 1: Listening (10 marks)",
        intro: "Listen to the conversation twice. Answer the five questions. Two marks each.",
        script: [
          { who: "Receptionist", line: "Good morning. Can I help you?" },
          { who: "Guest", line: "Yes, I have a reservation. My name is Layla Hassan." },
          { who: "Receptionist", line: "Can you spell your surname, please?" },
          { who: "Guest", line: "H-A-S-S-A-N." },
          { who: "Receptionist", line: "Thank you. Two nights?" },
          { who: "Guest", line: "No, three nights. Is breakfast included?" },
          { who: "Receptionist", line: "Yes, from seven to ten. Your room is 214, on the second floor." },
          { who: "Guest", line: "Thank you. Is there a café near the hotel?" },
          { who: "Receptionist", line: "Yes, next to the hotel. It's cheap and very good." },
          { who: "Guest", line: "Perfect. And what time is check-out?" },
          { who: "Receptionist", line: "Eleven o'clock." }
        ],
        questions: [
          { q: "How many nights is the guest staying?", a: 1, options: ["Two", "Three", "Four"], why: "She says three nights, not two." },
          { q: "Is breakfast included?", a: 0, options: ["Yes", "No", "Only on Friday"], why: "The receptionist says yes, from seven to ten." },
          { q: "Which room is she in?", a: 2, options: ["241", "124", "214"], why: "Room 214 on the second floor." },
          { q: "Where is the café?", a: 1, options: ["In the hotel", "Next to the hotel", "Across the city"], why: "Next to the hotel." },
          { q: "What time is check-out?", a: 0, options: ["Eleven o'clock", "Seven o'clock", "Ten o'clock"], why: "Check-out is at eleven." }
        ]
      },
      {
        type: "reading",
        title: "Part 2: Reading (10 marks)",
        intro: "Read the text and answer the five questions. Two marks each.",
        text: [
          "Karim is twenty-six and he is from Morocco. He lives in a small flat near the market with his brother. Karim is a chef in a Moroccan restaurant. He starts work at ten in the morning and finishes at eleven at night.",
          "On Mondays the restaurant is closed. Karim goes to the market and buys vegetables, bread and tea. In the evening he plays football with his friends. His brother, Youssef, is a student and he is nineteen.",
          "Karim is learning English because he wants to work in a hotel in Dubai next year. He studies for one hour every morning before work."
        ],
        questions: [
          { q: "Where is Karim from?", a: 0, options: ["Morocco", "Dubai", "Egypt"], why: "The first line says Morocco." },
          { q: "Who does he live with?", a: 1, options: ["His parents", "His brother", "His friends"], why: "He lives with his brother." },
          { q: "When is the restaurant closed?", a: 2, options: ["Sunday", "Friday", "Monday"], why: "On Mondays the restaurant is closed." },
          { q: "How old is Youssef?", a: 1, options: ["Twenty-six", "Nineteen", "Twenty"], why: "Youssef is nineteen." },
          { q: "Why is Karim learning English?", a: 0, options: ["For a job in Dubai", "For a test", "For travel"], why: "He wants to work in a hotel in Dubai." }
        ]
      },
      {
        type: "quiz",
        title: "Part 3: Language (20 marks)",
        intro: "Twenty questions, one mark each. Grammar and vocabulary from sessions 1 to 9.",
        items: [
          { q: "My sister ___ a doctor.", a: 1, options: ["am", "is", "are"], why: "She takes is." },
          { q: "___ you from Egypt?", a: 0, options: ["Are", "Is", "Am"], why: "You takes are." },
          { q: "They ___ here for work.", a: 2, options: ["is", "am", "are"], why: "They takes are." },
          { q: "___ is your phone number?", a: 1, options: ["Who", "What", "Where"], why: "What for a thing or a number." },
          { q: "___ old is your brother?", a: 0, options: ["How", "What", "Who"], why: "How old asks age." },
          { q: "I'm from Turkey. I'm ___.", a: 2, options: ["Turk", "Turkey", "Turkish"], why: "The nationality is Turkish." },
          { q: "One box, two ___.", a: 1, options: ["boxs", "boxes", "boxies"], why: "Add -es after x." },
          { q: "One child, two ___.", a: 0, options: ["children", "childs", "childrens"], why: "Children is the irregular plural." },
          { q: "My keys ___ on the table.", a: 2, options: ["is", "am", "are"], why: "Keys is plural." },
          { q: "How much ___ these postcards?", a: 1, options: ["is", "are", "am"], why: "These postcards is plural." },
          { q: "___ is my bag. (in my hand)", a: 0, options: ["This", "That", "Those"], why: "Near and singular, so this." },
          { q: "___ are my friends over there.", a: 2, options: ["This", "These", "Those"], why: "Far and plural, so those." },
          { q: "This is Mona. ___ brother is a teacher.", a: 1, options: ["His", "Her", "Their"], why: "Mona is a woman." },
          { q: "My parents live in Cairo. ___ house is old.", a: 2, options: ["His", "Her", "Their"], why: "Parents is plural." },
          { q: "The car is nice ___ expensive.", a: 0, options: ["but", "and", "or"], why: "A contrast takes but." },
          { q: "She has ___ bag.", a: 1, options: ["a black new", "a new black", "black a new"], why: "Age before colour." },
          { q: "It's ___ apple.", a: 0, options: ["an", "a", "the"], why: "Apple starts with a vowel sound." },
          { q: "We say 15 as ___.", a: 2, options: ["fifty", "fiveteen", "fifteen"], why: "Fifteen is 15." },
          { q: "Which word has the /dʒ/ sound?", a: 1, options: ["shop", "job", "watch"], why: "Job begins with /dʒ/." },
          { q: "Can I ___ a table, please?", a: 1, options: ["do", "book", "make"], why: "We book a table." }
        ]
      },
      {
        type: "task",
        title: "Part 4: Writing (15 marks)",
        kind: "writing",
        prompt: "Write a short message to a friend about your week. 60 to 80 words. Say where you are, what you do every day, one thing about your family, and one thing you want to buy.",
        checklist: [
          "Use am, is and are correctly.",
          "Use two adjectives.",
          "Use one possessive adjective.",
          "Use this, these, that or those once.",
          "Check the plural endings."
        ],
        model: "Hi Sami, I'm at home this week. Every day I work from eight to four, and in the evening I study English. My sister is a nurse and her husband is a teacher. On Friday we go to my parents' house. I want to buy a new phone: it's small and black, but it's expensive. See you soon. Karim.",
        success: "Five marks each for: task content, grammar, vocabulary, spelling and punctuation, and linking words (and, but, because)."
      },
      {
        type: "task",
        title: "Part 5: Speaking (15 marks)",
        kind: "speaking",
        prompt: "Talk for two to three minutes about your family, your work or study, and your plans for English.",
        checklist: [
          "Introduce yourself and your family.",
          "Describe your job or your studies with two adjectives.",
          "Say three things you do every day.",
          "Say why you are learning English.",
          "Ask your teacher two questions."
        ],
        model: "My name is Karim and I'm from Morocco. I live with my brother. He's nineteen and he's a student. I'm a chef and my restaurant is small but very good. Every day I start at ten, I cook all day, and I finish at eleven. I'm learning English because I want to work in Dubai. What do you do? Do you like your job?",
        success: "Five marks each for: content, grammar, vocabulary, pronunciation, and fluency."
      },
      {
        type: "rubric",
        title: "Your marks",
        intro: "Add your marks from each part. The pass mark is 75% of 70, which is 53.",
        rows: [
          ["Listening", "out of 10"],
          ["Reading", "out of 10"],
          ["Language", "out of 20"],
          ["Writing", "out of 15"],
          ["Speaking", "out of 15"],
          ["Total", "out of 70. Pass: 53 (75%). Below 53: repeat the level, or take the final again with a stamped medical report."]
        ],
        tip: "If one area is much lower than the others, practise that area before Level 2. The weakest area is usually the one you practise least."
      },
      {
        type: "wrap",
        title: "After the evaluation",
        items: [
          "Write down the three mistakes you made most often.",
          "Choose one session from this level and repeat its practice set.",
          "Level 2 starts with the present simple: I work, you work, he works."
        ]
      }
    ]
  });


  /* ---------------------------------------------------------
     CLASSROOM UNITS (Level 1)
     Each unit points at Ahmed's own session folder in his Mega
     course archive: the student's book pages, the workbook pages
     and the original class audio. The folder link itself is not in
     this file; it is served only to his admin account.
     --------------------------------------------------------- */
  var units = [
    {
      n: 1, unit: "U.1", sessions: "Sessions 1-2", days: "Days 1-4",
      title: "A cappuccino, please", folder: "Session 1-2- U.1",
      lessons: [
        { code: "U.1.A", title: "A cappuccino, please", grammar: "Verb be (singular)", vocab: "The alphabet, days of the week, numbers 0-100, classroom language", pron: "/h/, /aɪ/ and /iː/", skills: "Listening and Speaking" },
        { code: "U.1.B", title: "World Music", grammar: "Verb be (singular): he, she, it", vocab: "Countries", pron: "/i/, /s/ and /ʃ/", skills: "Reading and Speaking" },
        { code: "U.1.C", title: "Checking into a hotel, booking a table", grammar: "Functional language", vocab: "Hotel reservation, booking a table", pron: "—", skills: "Listening and Speaking" }
      ],
      sb: "1.02 to 1.47", sbCount: 46, wb: "1.01 to 1.07", wbCount: 7
,
      lessonsDir: "u1",
      pagesPerLesson: [2, 2, 2],
      homework: [{file:"hw-1.pdf",pages:"1-2"},{file:"hw-2.pdf",pages:"3-4"},{file:"hw-3.pdf",pages:"5-6"}],
      tracks: [{t:"1.02",f:"u1-EF_4e_Beginner_SB_1.02.mp3",p:1},{t:"1.03",f:"u1-EF_4e_Beginner_SB_1.03.mp3",p:1},{t:"1.04",f:"u1-EF_4e_Beginner_SB_1.04.mp3"},{t:"1.05",f:"u1-EF_4e_Beginner_SB_1.05.mp3"},{t:"1.06",f:"u1-EF_4e_Beginner_SB_1.06.mp3",p:1},{t:"1.07",f:"u1-EF_4e_Beginner_SB_1.07.mp3",p:2},{t:"1.08",f:"u1-EF_4e_Beginner_SB_1.08.mp3"},{t:"1.09",f:"u1-EF_4e_Beginner_SB_1.09.mp3",p:2},{t:"1.10",f:"u1-EF_4e_Beginner_SB_1.10.mp3",p:2},{t:"1.11",f:"u1-EF_4e_Beginner_SB_1.11.mp3",p:2},{t:"1.12",f:"u1-EF_4e_Beginner_SB_1.12.mp3",p:2},{t:"1.13",f:"u1-EF_4e_Beginner_SB_1.13.mp3",p:2},{t:"1.14",f:"u1-EF_4e_Beginner_SB_1.14.mp3",p:2},{t:"1.15",f:"u1-EF_4e_Beginner_SB_1.15.mp3"},{t:"1.16",f:"u1-EF_4e_Beginner_SB_1.16.mp3",p:3},{t:"1.17",f:"u1-EF_4e_Beginner_SB_1.17.mp3",p:3},{t:"1.18",f:"u1-EF_4e_Beginner_SB_1.18.mp3"},{t:"1.19",f:"u1-EF_4e_Beginner_SB_1.19.mp3",p:3},{t:"1.20",f:"u1-EF_4e_Beginner_SB_1.20.mp3",p:3},{t:"1.21",f:"u1-EF_4e_Beginner_SB_1.21.mp3",p:3},{t:"1.22",f:"u1-EF_4e_Beginner_SB_1.22.mp3"},{t:"1.23",f:"u1-EF_4e_Beginner_SB_1.23.mp3"},{t:"1.24",f:"u1-EF_4e_Beginner_SB_1.24.mp3"},{t:"1.25",f:"u1-EF_4e_Beginner_SB_1.25.mp3",p:4},{t:"1.26",f:"u1-EF_4e_Beginner_SB_1.26.mp3",p:4},{t:"1.27",f:"u1-EF_4e_Beginner_SB_1.27.mp3",p:4},{t:"1.28",f:"u1-EF_4e_Beginner_SB_1.28.mp3",p:4},{t:"1.29",f:"u1-EF_4e_Beginner_SB_1.29.mp3",p:4},{t:"1.30",f:"u1-EF_4e_Beginner_SB_1.30.mp3",p:4},{t:"1.31",f:"u1-EF_4e_Beginner_SB_1.31.mp3"},{t:"1.32",f:"u1-EF_4e_Beginner_SB_1.32.mp3",p:5},{t:"1.33",f:"u1-EF_4e_Beginner_SB_1.33.mp3",p:5},{t:"1.34",f:"u1-EF_4e_Beginner_SB_1.34.mp3",p:5},{t:"1.35",f:"u1-EF_4e_Beginner_SB_1.35.mp3",p:5},{t:"1.36",f:"u1-EF_4e_Beginner_SB_1.36.mp3",p:5},{t:"1.37",f:"u1-EF_4e_Beginner_SB_1.37.mp3",p:5},{t:"1.38",f:"u1-EF_4e_Beginner_SB_1.38.mp3"},{t:"1.39",f:"u1-EF_4e_Beginner_SB_1.39.mp3"},{t:"1.40",f:"u1-EF_4e_Beginner_SB_1.40.mp3",p:5},{t:"1.41",f:"u1-EF_4e_Beginner_SB_1.41.mp3",p:5},{t:"1.42",f:"u1-EF_4e_Beginner_SB_1.42.mp3",p:6},{t:"1.43",f:"u1-EF_4e_Beginner_SB_1.43.mp3"},{t:"1.44",f:"u1-EF_4e_Beginner_SB_1.44.mp3",p:6},{t:"1.45",f:"u1-EF_4e_Beginner_SB_1.45.mp3",p:6},{t:"1.46",f:"u1-EF_4e_Beginner_SB_1.46.mp3",p:6},{t:"1.47",f:"u1-EF_4e_Beginner_SB_1.47.mp3"},{t:"English_File_4e_Beginner_WB_1.1",f:"u1-English_File_4e_Beginner_WB_1.1.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.2",f:"u1-English_File_4e_Beginner_WB_1.2.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.3",f:"u1-English_File_4e_Beginner_WB_1.3.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.4",f:"u1-English_File_4e_Beginner_WB_1.4.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.5",f:"u1-English_File_4e_Beginner_WB_1.5.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.6",f:"u1-English_File_4e_Beginner_WB_1.6.mp3",wb:1},{t:"English_File_4e_Beginner_WB_1.7",f:"u1-English_File_4e_Beginner_WB_1.7.mp3",wb:1}]    },
    {
      n: 2, unit: "U.2", sessions: "Sessions 3-4", days: "Days 8-14",
      title: "Are you on holiday?", folder: "Session 3-4- U.2",
      lessons: [
        { code: "U.2.A", title: "Are you on holiday?", grammar: "Verb be: plural (we, you, they)", vocab: "Nationalities", pron: "/ʃ/, /tʃ/ and /dʒ/", skills: "Listening, Reading, Speaking and Writing" },
        { code: "U.2.B", title: "That's my bus!", grammar: "Wh-questions with be", vocab: "Phone numbers and numbers 11-100", pron: "Understanding numbers", skills: "Reading, Listening, Speaking and Writing" }
      ],
      sb: "2.01 to 2.28", sbCount: 28, wb: "2.01 to 2.04", wbCount: 4
,
      lessonsDir: "u2",
      pagesPerLesson: [3, 3],
      homework: [{file:"hw-1.pdf",pages:"1-2"},{file:"hw-2.pdf",pages:"3-4"}],
      tracks: [{t:"2.01",f:"u2-EF_4e_Beginner_SB_2.01.mp3"},{t:"2.02",f:"u2-EF_4e_Beginner_SB_2.02.mp3",p:1},{t:"2.03",f:"u2-EF_4e_Beginner_SB_2.03.mp3",p:1},{t:"2.04",f:"u2-EF_4e_Beginner_SB_2.04.mp3",p:1},{t:"2.05",f:"u2-EF_4e_Beginner_SB_2.05.mp3",p:1},{t:"2.06",f:"u2-EF_4e_Beginner_SB_2.06.mp3"},{t:"2.07",f:"u2-EF_4e_Beginner_SB_2.07.mp3"},{t:"2.08",f:"u2-EF_4e_Beginner_SB_2.08.mp3"},{t:"2.09",f:"u2-EF_4e_Beginner_SB_2.09.mp3",p:1},{t:"2.10",f:"u2-EF_4e_Beginner_SB_2.10.mp3"},{t:"2.11",f:"u2-EF_4e_Beginner_SB_2.11.mp3",p:2},{t:"2.12",f:"u2-EF_4e_Beginner_SB_2.12.mp3"},{t:"2.13",f:"u2-EF_4e_Beginner_SB_2.13.mp3",p:3},{t:"2.14",f:"u2-EF_4e_Beginner_SB_2.14.mp3"},{t:"2.15",f:"u2-EF_4e_Beginner_SB_2.15.mp3",p:3},{t:"2.16",f:"u2-EF_4e_Beginner_SB_2.16.mp3",p:3},{t:"2.17",f:"u2-EF_4e_Beginner_SB_2.17.mp3",p:3},{t:"2.18",f:"u2-EF_4e_Beginner_SB_2.18.mp3"},{t:"2.19",f:"u2-EF_4e_Beginner_SB_2.19.mp3",p:4},{t:"2.20",f:"u2-EF_4e_Beginner_SB_2.20.mp3",p:4},{t:"2.21",f:"u2-EF_4e_Beginner_SB_2.21.mp3"},{t:"2.22",f:"u2-EF_4e_Beginner_SB_2.22.mp3"},{t:"2.23",f:"u2-EF_4e_Beginner_SB_2.23.mp3",p:4},{t:"2.24",f:"u2-EF_4e_Beginner_SB_2.24.mp3",p:4},{t:"2.25",f:"u2-EF_4e_Beginner_SB_2.25.mp3",p:4},{t:"2.26",f:"u2-EF_4e_Beginner_SB_2.26.mp3",p:4},{t:"2.27",f:"u2-EF_4e_Beginner_SB_2.27.mp3"},{t:"2.28",f:"u2-EF_4e_Beginner_SB_2.28.mp3",p:6},{t:"English_File_4e_Beginner_WB_2.1",f:"u2-English_File_4e_Beginner_WB_2.1.mp3",wb:1},{t:"English_File_4e_Beginner_WB_2.2",f:"u2-English_File_4e_Beginner_WB_2.2.mp3",wb:1},{t:"English_File_4e_Beginner_WB_2.3",f:"u2-English_File_4e_Beginner_WB_2.3.mp3",wb:1},{t:"English_File_4e_Beginner_WB_2.4",f:"u2-English_File_4e_Beginner_WB_2.4.mp3",wb:1}]    },
    {
      n: 3, unit: "U.3", sessions: "Sessions 6-7", days: "Days 18-24",
      title: "Where are my keys?", folder: "Session 6-7- U.3",
      lessons: [
        { code: "U.3.A", title: "Where are my keys?", grammar: "Singular and plural nouns", vocab: "Small things", pron: "Plural endings /s/, /z/ and /ɪz/", skills: "Listening and Speaking" },
        { code: "U.3.B", title: "Souvenirs", grammar: "this, that, these, those", vocab: "Souvenirs", pron: "Sentence rhythm", skills: "Listening and Speaking" },
        { code: "U.3.PE", title: "Episode 2: Can I have an orange?", grammar: "Functional language", vocab: "Ordering at a café", pron: "—", skills: "Listening and Speaking" }
      ],
      sb: "3.01 to 3.26", sbCount: 26, wb: "3.01 to 3.05", wbCount: 5
,
      lessonsDir: "u3",
      pagesPerLesson: [2, 2, 2],
      homework: [{file:"hw-1.pdf",pages:"1-2"},{file:"hw-2.pdf",pages:"3-4"},{file:"hw-3.pdf",pages:"5-6"}],
      tracks: [{t:"3.01",f:"u3-EF_4e_Beginner_SB_3.01.mp3"},{t:"3.02",f:"u3-EF_4e_Beginner_SB_3.02.mp3",p:1},{t:"3.03",f:"u3-EF_4e_Beginner_SB_3.03.mp3"},{t:"3.04",f:"u3-EF_4e_Beginner_SB_3.04.mp3"},{t:"3.05",f:"u3-EF_4e_Beginner_SB_3.05.mp3",p:1},{t:"3.06",f:"u3-EF_4e_Beginner_SB_3.06.mp3",p:1},{t:"3.07",f:"u3-EF_4e_Beginner_SB_3.07.mp3",p:1},{t:"3.08",f:"u3-EF_4e_Beginner_SB_3.08.mp3",p:2},{t:"3.09",f:"u3-EF_4e_Beginner_SB_3.09.mp3"},{t:"3.10",f:"u3-EF_4e_Beginner_SB_3.10.mp3",p:3},{t:"3.11",f:"u3-EF_4e_Beginner_SB_3.11.mp3",p:4},{t:"3.12",f:"u3-EF_4e_Beginner_SB_3.12.mp3",p:4},{t:"3.13",f:"u3-EF_4e_Beginner_SB_3.13.mp3",p:4},{t:"3.14",f:"u3-EF_4e_Beginner_SB_3.14.mp3"},{t:"3.15",f:"u3-EF_4e_Beginner_SB_3.15.mp3",p:4},{t:"3.16",f:"u3-EF_4e_Beginner_SB_3.16.mp3",p:4},{t:"3.17",f:"u3-EF_4e_Beginner_SB_3.17.mp3"},{t:"3.18",f:"u3-EF_4e_Beginner_SB_3.18.mp3"},{t:"3.19",f:"u3-EF_4e_Beginner_SB_3.19.mp3"},{t:"3.20",f:"u3-EF_4e_Beginner_SB_3.20.mp3"},{t:"3.21",f:"u3-EF_4e_Beginner_SB_3.21.mp3"},{t:"3.22",f:"u3-EF_4e_Beginner_SB_3.22.mp3"},{t:"3.23",f:"u3-EF_4e_Beginner_SB_3.23.mp3",p:6},{t:"3.24",f:"u3-EF_4e_Beginner_SB_3.24.mp3",p:6},{t:"3.25",f:"u3-EF_4e_Beginner_SB_3.25.mp3",p:6},{t:"3.26",f:"u3-EF_4e_Beginner_SB_3.26.mp3",p:6},{t:"English_File_4e_Beginner_WB_3.1",f:"u3-English_File_4e_Beginner_WB_3.1.mp3",wb:1},{t:"English_File_4e_Beginner_WB_3.2",f:"u3-English_File_4e_Beginner_WB_3.2.mp3",wb:1},{t:"English_File_4e_Beginner_WB_3.3",f:"u3-English_File_4e_Beginner_WB_3.3.mp3",wb:1},{t:"English_File_4e_Beginner_WB_3.4",f:"u3-English_File_4e_Beginner_WB_3.4.mp3",wb:1},{t:"English_File_4e_Beginner_WB_3.5",f:"u3-English_File_4e_Beginner_WB_3.5.mp3",wb:1}]    },
    {
      n: 4, unit: "U.4", sessions: "Sessions 8-9", days: "Days 25-31",
      title: "Meet the family", folder: "Session 8-9- U.4",
      lessons: [
        { code: "U.4.A", title: "Meet the family", grammar: "Possessive adjectives", vocab: "People and family", pron: "Word stress in family words", skills: "Listening, Reading, Speaking and Writing" },
        { code: "U.4.B", title: "The perfect car", grammar: "Adjectives", vocab: "Colours and common adjectives", pron: "Linking", skills: "Listening, Reading and Speaking" }
      ],
      sb: "4.01 to 4.25", sbCount: 25, wb: "4.01 to 4.03", wbCount: 3
,
      lessonsDir: "u4",
      pagesPerLesson: [3, 3],
      homework: [{file:"hw-1.pdf",pages:"1-2"},{file:"hw-2.pdf",pages:"3-4"}],
      tracks: [{t:"4.01",f:"u4-EF_4e_Beginner_SB_4.01.mp3",p:1},{t:"4.02",f:"u4-EF_4e_Beginner_SB_4.02.mp3"},{t:"4.03",f:"u4-EF_4e_Beginner_SB_4.03.mp3"},{t:"4.04",f:"u4-EF_4e_Beginner_SB_4.04.mp3"},{t:"4.05",f:"u4-EF_4e_Beginner_SB_4.05.mp3",p:1},{t:"4.06",f:"u4-EF_4e_Beginner_SB_4.06.mp3",p:1},{t:"4.07",f:"u4-EF_4e_Beginner_SB_4.07.mp3",p:1},{t:"4.08",f:"u4-EF_4e_Beginner_SB_4.08.mp3",p:1},{t:"4.09",f:"u4-EF_4e_Beginner_SB_4.09.mp3"},{t:"4.10",f:"u4-EF_4e_Beginner_SB_4.10.mp3"},{t:"4.11",f:"u4-EF_4e_Beginner_SB_4.11.mp3",p:2},{t:"4.12",f:"u4-EF_4e_Beginner_SB_4.12.mp3"},{t:"4.13",f:"u4-EF_4e_Beginner_SB_4.13.mp3",p:3},{t:"4.14",f:"u4-EF_4e_Beginner_SB_4.14.mp3",p:3},{t:"4.15",f:"u4-EF_4e_Beginner_SB_4.15.mp3",p:3},{t:"4.16",f:"u4-EF_4e_Beginner_SB_4.16.mp3"},{t:"4.17",f:"u4-EF_4e_Beginner_SB_4.17.mp3"},{t:"4.18",f:"u4-EF_4e_Beginner_SB_4.18.mp3"},{t:"4.19",f:"u4-EF_4e_Beginner_SB_4.19.mp3"},{t:"4.20",f:"u4-EF_4e_Beginner_SB_4.20.mp3",p:4},{t:"4.21",f:"u4-EF_4e_Beginner_SB_4.21.mp3",p:4},{t:"4.22",f:"u4-EF_4e_Beginner_SB_4.22.mp3",p:4},{t:"4.23",f:"u4-EF_4e_Beginner_SB_4.23.mp3",p:4},{t:"4.24",f:"u4-EF_4e_Beginner_SB_4.24.mp3"},{t:"4.25",f:"u4-EF_4e_Beginner_SB_4.25.mp3",p:6},{t:"English_File_4e_Beginner_WB_4.1",f:"u4-English_File_4e_Beginner_WB_4.1.mp3",wb:1},{t:"English_File_4e_Beginner_WB_4.2",f:"u4-English_File_4e_Beginner_WB_4.2.mp3",wb:1},{t:"English_File_4e_Beginner_WB_4.3",f:"u4-English_File_4e_Beginner_WB_4.3.mp3",wb:1}]    }
  ];

  var exams = [
    { n: 5, title: "Mid evaluation", days: "Days 15-17", note: "Three-minute presentations and an error-correction session, marked out of 30. The Level 1 course plan describes the marking." },
    { n: 10, title: "Final evaluation", days: "Days 32-35", note: "Written and oral assessment: Listening 10, Reading 10, Language 20, Writing 15, Speaking 15, out of 70, 75% to pass." }
  ];

  /* The written lessons and the generated voice tracks are kept in the files
     but hidden: the course now runs on Ahmed's own book pages and audio. */
  sessions.forEach(function (s) { s.hidden = true; });

  /* The full CDs and the full books, straight from his Mega folder.
     The viewer reads a single track or a single page out of these
     archives when a session folder does not have it. */
  var audioZips = {
    A1: {
      sb: "A1- Levels 1,2&3/English_File_4th_edition_Beginner_Class_Audio.zip",
      wb: "A1- Levels 1,2&3/English_File_4th_edition_Beginner_WB_Audio.zip"
    },
    "A2+": {
      sb: "A2+ Levels 6&7/6/English_File_4th_edition_Pre-intermediate_SB_All_Audio.zip",
      wb: "A2+ Levels 6&7/6/English_File_4th_edition_Pre-Intermediate_WB_Audio.zip"
    },
    B1: {
      sb: "B1- Levels 8, 9&10 /English_File_4e_Intermediate_SB_All_Audio.zip",
      wb: "B1- Levels 8, 9&10 /English_File_4e_Intermediate_WB_All_Audio.zip"
    }
  };

  var bookPdfs = {
    A1: "A1- Levels 1,2&3/English_File_4th_edition_Beginner_Students_book.pdf",
    A2: "A2- Levels 4&5/English_File_4th_edition_Elementary_Students_book.pdf",
    B1: "B1- Levels 8, 9&10 /English_File_4th_edition_Intermediate_SB.pdf"
  };

  window.GE = {
    course: course,
    units: units,
    exams: exams,
    bands: bands,
    levels: levels,
    audioZips: audioZips,
    bookPdfs: bookPdfs,
    sessions: sessions,
    session: function (n) {
      for (var i = 0; i < sessions.length; i++) if (sessions[i].n === n) return sessions[i];
      return null;
    }
  };
})();
