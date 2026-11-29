/* =========================================================
   EST COURSE (PILOT): lesson content and past-paper questions.

   Lessons follow the order used by Khan Academy's "Get ready for SAT prep:
   Reading and Writing": Lesson, Top tips, Worked example, Quick example, Practice.
   Teaching points are rewritten in plain words from Erica Meltzer's books
   (credited on each lesson). No page of her books is copied.
   Questions are past-paper items from the EST I HS Literacy 2026 tests
   (January, March, May). Each question shows its source.
   ========================================================= */
(function () {
    "use strict";

    var ERICA_R = "Based on Erica Meltzer, The Complete Guide to SAT Reading (3rd ed.)";
    var ERICA_G = "Based on Erica Meltzer, The Ultimate Guide to SAT Grammar";
    var NC = "NO CHANGE";

    var Q = {};

    /* ---------- Inferences: Get ready practice ---------- */
    Q["inf-1"] = {
        source: "EST I HS Literacy, May 2026, Module 3, Question 15",
        passage: "The beach of Sandy Hook forms the northern extremity of the New Jersey sea-coast. Previous to 1778, it was connected with the base of the Navesink Highlands by a sandy isthmus, the mouths of the Navesink and Shrewsbury Rivers being open to the east; but from that date until about 1830, and from 1848 until 1889, it has been united with the mainland at Monmouth Beach by a narrow strip of sand.",
        q: "What can be inferred about the rivers near Sandy Hook?",
        c: ["The Navesink and Shrewsbury Rivers influenced Sandy Hook\u2019s connection to the mainland.",
            "The rivers made Sandy Hook permanently isolated from the New Jersey coast.",
            "The rivers only became important after 1830 for the formation of Sandy Hook.",
            "The rivers were rerouted by humans to create a sandy isthmus."],
        a: 0,
        why: ["Correct. The passage places the rivers right beside the story of the connection: the mouths of the rivers were open to the east when Sandy Hook was joined to the highlands by a sandy strip. That is a small step: the rivers and the connection are linked.",
              "\u201cPermanently\u201d is too strong. The passage says Sandy Hook was joined to the mainland in several periods, so it was not isolated for good.",
              "The passage mentions 1830 only as a date when the connection changed. It never says when the rivers became important.",
              "Nothing in the passage says people moved the rivers. This answer could be imagined, but the passage gives no support for it."],
        hint: "Find the part that mentions the rivers. What was going on with the rivers while Sandy Hook was joined to the highlands?"
    };
    Q["inf-2"] = {
        source: "EST I HS Literacy, March 2026, Module 3, Question 8",
        passage: "Babylon was on the Euphrates, toward the southern part of Asia. It was the capital of a large and very fertile region, which extended on both sides of the Euphrates toward the Arabian Gulf. The limits of the country, however, which was subject to Babylon, varied very much at different times, as they were extended or contracted by revolutions and wars.",
        q: "What can be inferred about the outskirts of Babylon?",
        c: ["The land was productive.", "It had a large population.", "There were opportunities for trade.", "Life there was unstable."],
        a: 3,
        why: ["The passage calls the whole region fertile, but it does not say this about its edges. The lines about the edges talk about something else: borders that kept changing.",
              "The passage never mentions how many people lived there.",
              "Trade is not mentioned anywhere in the passage.",
              "Correct. The limits of the country were \u201cextended or contracted by revolutions and wars.\u201d Borders that keep moving because of wars and revolutions point to an unsettled life at the edges."],
        hint: "\u201cOutskirts\u201d means the edges. Which sentence talks about the limits of the country, and what happened to them?"
    };
    Q["inf-3"] = {
        source: "EST I HS Literacy, January 2026, Module 3, Question 21",
        passage: "These early vertebrates were not only small, but they were cartilaginous, so that it was essential for their preservation that they should be buried in soft mud as soon as possible after death. Even if this took place, they were later on submitted to the pressure of some miles of overlying rock until, in some cases, their remains have been pressed out thinner than a sheet of paper, and so thoroughly incorporated into the surrounding stone that it is no easy matter to trace their shadowy outlines.",
        q: "What can be inferred about the fossilization process for early vertebrates?",
        c: ["Fossilization was quick and did not require much pressure.",
            "The process of fossilization involved very specific conditions over time.",
            "Fossilization was only possible if the vertebrates had hard bones.",
            "The fossils were well-preserved and easy to study."],
        a: 1,
        why: ["The passage talks about the pressure of \u201csome miles of overlying rock.\u201d That is a lot of pressure, so this answer says the opposite of the passage.",
              "Correct. The animals had to be buried in soft mud very soon after death, and then they were pressed by rock over a long time. Putting those two facts together shows that special conditions were needed.",
              "The passage says these animals were cartilaginous (soft), and they still became fossils. So hard bones were not required.",
              "The remains were pressed thin and merged with the stone, so tracing them is \u201cno easy matter.\u201d That is the opposite of easy to study."],
        hint: "Make a short list: what had to happen right after death, and what happened later? Which answer fits that list?"
    };
    Q["inf-4"] = {
        source: "EST I HS Literacy, March 2026, Module 3, Question 22",
        passage: "In some respects, the accession of Queen Victoria took place at a fortunate time. England was at peace with all foreign Powers. Her colonies were undisturbed, with the exception of Canada, where some long-seated discontents were on the eve of breaking out into a rebellion which for a while proved formidable. At home, several of the more difficult questions of politics and statecraft had been settled, either permanently or for a time, in the two preceding reigns.",
        q: "What can be concluded about the achievements from the previous reign?",
        c: ["They created conflict with foreign Powers.", "They delayed Queen Victoria\u2019s new rules.",
            "They worked to Queen Victoria\u2019s benefit.", "They weakened several of the colonies."],
        a: 2,
        why: ["The passage says England was at peace with all foreign Powers, so there is no support for conflict.",
              "Nothing in the passage mentions delays or new rules.",
              "Correct. The two earlier reigns settled hard questions, and the passage opens by saying her accession came at a \u201cfortunate time.\u201d Together, they show the earlier work helped her.",
              "The passage says her colonies were undisturbed except Canada, and it does not blame the earlier reigns for that."],
        hint: "Find the sentence about \u201cthe two preceding reigns.\u201d Then look at how the passage describes the time she began to rule."
    };

    /* ---------- Pronoun agreement: Get ready practice ---------- */
    Q["pro-1"] = {
        source: "EST I HS Literacy, May 2026, Module 1, Question 5",
        passage: "Specimens of the wolf have been found which are among the largest known in either living or dying species. This wolf differs from existing species in having a larger and heavier skull and jaws, and in <u>there</u> massive teeth, a conformation that must have given it great crushing power.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "its", "their", "it\u2019s"], a: 1,
        why: ["\u201cThere\u201d points to a place. It cannot show that the teeth belong to the wolf.",
              "Correct. The passage talks about one wolf (\u201cthis wolf\u201d), so the teeth belong to a singular thing: its massive teeth.",
              "\u201cTheir\u201d is plural. Only one wolf is named, so a plural pronoun does not match.",
              "\u201cIt\u2019s\u201d means \u201cit is.\u201d \u201cIn it is massive teeth\u201d makes no sense."],
        hint: "Which noun does the underlined word belong to? Is it one thing or more than one?"
    };
    Q["pro-2"] = {
        source: "EST I HS Literacy, March 2026, Module 1, Question 19",
        passage: "There were, besides, some black or dark chocolate-brown members in every flock, which were much valued by the thrifty housewife for <u>its</u> wool, which afforded an economical mixture for jackets, hose, and trousers.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "my", "their", "our"], a: 2,
        why: ["\u201cIts\u201d is singular. The wool belongs to the \u201cmembers,\u201d which is plural, so \u201cits\u201d does not match.",
              "\u201cMy\u201d needs an \u201cI\u201d in the passage. There is none.",
              "Correct. The wool belongs to the dark-coloured sheep (\u201cmembers\u201d), which is plural: their wool.",
              "\u201cOur\u201d needs a \u201cwe\u201d in the passage. There is none."],
        hint: "Whose wool is it? Go back to the plural noun that came earlier in the sentence."
    };
    Q["pro-3"] = {
        source: "EST I HS Literacy, January 2026, Module 1, Question 8",
        passage: "Some minutes of silent work had passed, and the haggard eyes had looked up again, not with any interest or curiosity, but with a dull mechanical perception, beforehand, that the spot where the only visitor <u>you were</u> aware of had stood was not yet empty.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "we", "I", "they"], a: 3,
        why: ["\u201cYou\u201d does not appear anywhere in the passage. The ones who are aware are \u201cthe haggard eyes.\u201d",
              "\u201cWe\u201d has no one to refer to here.",
              "\u201cI\u201d has no one to refer to here. The passage is told about other people.",
              "Correct. The ones who were aware of the visitor are \u201cthe haggard eyes,\u201d which is third person and plural: they."],
        hint: "Who is doing the \u201cbeing aware\u201d? Look back to the start of the sentence for the plural noun."
    };
    Q["pro-4"] = {
        source: "EST I HS Literacy, January 2026, Module 1, Question 12",
        passage: "My mother, Martha Bulloch, was a sweet, gracious, beautiful Southern woman, a delightful companion, and beloved by everybody. She was entirely \u201cunreconstructed\u201d to the day of <u>its</u> death.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "her", "our", "their"], a: 1,
        why: ["\u201cIts\u201d is for things and animals. The sentence is about the writer\u2019s mother, a woman.",
              "Correct. The pronoun refers to \u201cmy mother,\u201d one woman: her death.",
              "\u201cOur\u201d would mean the death belongs to us. It belongs to the mother.",
              "\u201cTheir\u201d is plural. Only one person is being described."],
        hint: "Whose death is it? Check whether that person is one or many, and a person or a thing."
    };

    /* ---------- Quiz (5 questions) ---------- */
    Q["qz-1"] = {
        source: "EST I HS Literacy, May 2026, Module 1, Question 10",
        passage: "These teeth were awkwardly placed for ordinary use, and it is thought by scientists that <u>we</u> were used for a downward stab through the thick necks of bulky creatures, such as the giant sloth.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "they", "she", "it"], a: 1,
        why: ["\u201cWe\u201d has no one to refer to. The sentence is about teeth.",
              "Correct. \u201cThese teeth\u201d is plural, and \u201cwere\u201d is plural too: they were used.",
              "\u201cShe\u201d is for a female person. Teeth are things.",
              "\u201cIt\u201d is singular, but the noun is \u201cthese teeth.\u201d"],
        hint: "What was used for stabbing? Is that noun singular or plural?"
    };
    Q["qz-2"] = {
        source: "EST I HS Literacy, March 2026, Module 3, Question 2",
        passage: "In poisonous serpents, we have structures which seem positively hurtful to those reptiles. Such are the rattle of the rattlesnake, and the expanding neck of the cobra. The former seeming to warn the ear of the intended victim, as the latter warns the eye. It is true we cannot perhaps demonstrate that the victims are alarmed and warned, but, on Darwinian principles, they certainly ought to be so.",
        q: "Which of the following conclusions is best supported by the passage?",
        c: ["All snake warning signals are ineffective because prey animals do not perceive them.",
            "The presence of warning traits in snakes challenges a straightforward Darwinian interpretation.",
            "Most poisonous snakes rely on sound more than sight to deter predators.",
            "Natural selection favors traits that confuse predators rather than alert prey."],
        a: 1,
        why: ["\u201cAll\u201d is an extreme word. The passage only says we cannot prove the victims are warned, not that every signal fails.",
              "Correct. The passage says these features seem harmful to the snakes, because they warn the victims. That fits badly with a simple Darwinian story, so the small step is that the traits challenge it.",
              "The passage names one sound feature and one sight feature. It never compares them or says \u201cmost snakes.\u201d",
              "The passage is about warning the prey, not confusing predators."],
        hint: "Watch for extreme words like \u201call\u201d or \u201cmost.\u201d Which answer only says what the passage already suggests?"
    };
    Q["qz-3"] = {
        source: "EST I HS Literacy, March 2026, Module 3, Question 9",
        passage: "The Tariyani is intersected by numerous small rivers, which \u2026 when they are swollen by rain, become navigable, and enable the farmer to send the produce of <u>my</u> fields to a good market.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "our", "its", "his"], a: 3,
        why: ["\u201cMy\u201d needs an \u201cI\u201d in the passage. There is none.",
              "\u201cOur\u201d needs a \u201cwe\u201d in the passage. There is none.",
              "\u201cIts\u201d is for a thing. The fields belong to the farmer, who is a person.",
              "Correct. The fields belong to \u201cthe farmer,\u201d one person. The passage gives no gender, but \u201chis\u201d is the only singular person option here."],
        hint: "Whose fields are they? Find that person in the sentence."
    };
    Q["qz-4"] = {
        source: "EST I HS Literacy, January 2026, Module 3, Question 17",
        passage: "Nature requires and provides that the tender frame should be nourished with food, air, warmth, light, sleep, and exercise. All these being given to it, the soft bones will grow hard, the weak muscles will grow firm. The eye will become strong to see, and the ear to hear. The different portions of the brain will develop to feel, and apprehend, and think, and to form purposes, and to cause action, until the helpless infant becomes a self-acting child, and is on the way to become a rational man.",
        q: "What conclusion can be drawn about the relationship between physical and mental development?",
        c: ["Physical development is complete before mental development begins.",
            "Mental development depends on the same basic needs as physical growth.",
            "Physical development requires more attention than mental development.",
            "Mental growth happens naturally without any physical development."],
        a: 1,
        why: ["The passage lists bones, muscles, eyes, ears and the brain all developing together. It never says one finishes first.",
              "Correct. The same list of needs (food, air, warmth, light, sleep, exercise) leads to stronger bones and muscles and to the brain developing. So both depend on the same basics.",
              "Nothing compares how much attention each needs.",
              "The passage ties the brain\u2019s development to the same physical needs, so this goes against it."],
        hint: "Which needs does the passage list, and what does it say they lead to? Look at the body parts and the brain together."
    };
    Q["qz-5"] = {
        source: "EST I HS Literacy, May 2026, Module 1, Question 24",
        passage: "In the great spiral nebula in the constellation Canes Venatici, we perceive that the tail of the smaller nebula has been drawn into the outer convolution of the great spiral, as we can see by <u>their</u> curvature.",
        q: "Which option is the most grammatically correct?",
        c: [NC, "his", "her", "its"], a: 3,
        why: ["\u201cTheir\u201d is plural. The curvature belongs to one nebula (the smaller nebula\u2019s tail).",
              "\u201cHis\u201d is for a male person. A nebula is a thing.",
              "\u201cHer\u201d is for a female person. A nebula is a thing.",
              "Correct. A nebula is one thing, so the pronoun is singular and for things: its curvature."],
        hint: "Is the noun a person or a thing? Is it one or many?"
    };

    /* ---------- Lessons ---------- */
    var L = {};

    L["inferences"] = {
        unit: 2, title: "Inferences", skill: "Reading",
        credit: ERICA_R + ", Chapter 6 \u201cReasonable Inferences\u201d, pp. 158\u2013188.",
        qtotal: 26,
        lead: "An inference question asks what a passage suggests but does not say word for word. In the EST these appear as: \u201cWhat can be inferred\u2026\u201d, \u201cWhat does the author imply\u2026\u201d, \u201cWhich conclusion is best supported\u2026\u201d.",
        article: [
            { h: "The big idea", p: ["An inference question is a literal-comprehension question with a small twist. The right answer only says out loud what the passage already implies. All the information you need is on the page. Your job is to put the pieces together.",
                "The inference is small. In English class you may read a lot into a story. Here you cannot. If a character is angry, the only safe inference is that the character is not happy, plus the reason the passage gives. You cannot add \u201cso the author is warning us not to behave like this.\u201d"] },
            { h: "The right answer has support in the exact words", p: ["The correct answer will not copy the passage, but the passage will always contain specific words that match one idea, event or relationship in that answer. If you cannot point to those words, the answer is not safe."] },
            { h: "How wrong answers fail", list: [
                "<b>Speculation.</b> It could be true, but the passage gives no way to know. Some wrong answers are wild, others sound very sensible. A sensible idea is still wrong if the passage does not support it.",
                "<b>Going too far.</b> If something is true in one case, the answer says it is true in all cases. Extreme words are a warning sign: <i>always, never, all, only</i>.",
                "<b>Negative wording.</b> Be careful with <i>not</i> and double negatives like \u201cnot impossible\u201d (which means \u201cpossible\u201d)."] },
            { h: "A safe inference often says the same thing from another angle", p: ["For example, if a passage says a star is much older than the Earth, then the star is <i>not younger</i> than the Earth. Same fact, said differently. That is a valid inference."] },
            { h: "The method", steps: [
                ["Know the lines", "Find the exact lines the question is about and be sure you understand them literally."],
                ["Summarise in 3 or 4 words", "Jot a very short summary of those lines."],
                ["Find the closest answer", "Pick the answer closest in meaning to your summary. It may be worded in a way you did not expect, so do not throw out an answer until you really understand it."],
                ["Check for fallacies", "Ask: does it go beyond the passage (speculation)? Does it use an extreme word (all, never, only)? Is the passage really saying that?"]] },
            { h: "If a question has a partner", p: ["Many inference questions come with an evidence question. Use it: it points you to the lines you need, so you do not have to search the whole passage. If an inference question looks too hard, skip it and come back after the easy ones."] }
        ],
        yourTurn: {
            passage: "The new library opens at 9 a.m. on weekdays. It closes at 5 p.m., except on Fridays, when it closes at noon.",
            q: "Which can be inferred?", c: ["The library is open on Friday afternoons.", "The library is open fewer hours on Friday than on other weekdays.", "The library is always crowded on Fridays."], a: 1,
            why: "Friday is 9 to noon (3 hours). Other weekdays are 9 to 5 (8 hours). So Friday is shorter. A is the opposite. C talks about crowds, which the passage never mentions."
        },
        tips: [
            "Never pick an answer just because it is true in real life. Pick it because the passage supports it.",
            "Circle extreme words in the choices (<i>all, never, always, only, most</i>). They are usually wrong.",
            "The passage must contain words you can point to. If you cannot point to them, do not choose it.",
            "Keep the inference small. The right answer sounds almost too simple.",
            "Check each choice against the exact lines the question names, not the whole passage.",
            "If two answers seem good, ask which one needs the smaller leap."
        ],
        worked: {
            title: "Worked example: a relationship question",
            source: "EST I HS Literacy, January 2026, Module 3, Question 5",
            passage: "The mother and daughter slowly descended the stairs together\u2014the first dressed in dark brown, with an Indian shawl thrown over her shoulders; the second more simply attired in black, with a plain collar and cuffs, and a dark orange-colored ribbon over the bosom of her dress. As they crossed the hall and entered the breakfast-room, Miss Vanstone was full of the all-absorbing subject of last night\u2019s concert.",
            q: "What does the sequence of events suggest about the relationship between the mother and daughter?",
            c: ["The mother and daughter are described as moving together, suggesting a close relationship.", "The mother and daughter are in a hurry to get to the concert, suggesting great unity in purpose.", "The daughter appears to be waiting for the mother to lead the way, suggesting a deferential relationship.", "The daughter is unhappy with the way she is dressed, suggesting a strained relationship."],
            a: 0,
            steps: [
                "<b>Read the question.</b> It asks what the <i>sequence of events</i> suggests about how the two women relate. So we look at what they do, in order.",
                "<b>Find the lines.</b> \u201cdescended the stairs <u>together</u>\u201d and \u201c<u>As they</u> crossed the hall and entered the breakfast-room.\u201d Both lines show the two doing things side by side.",
                "<b>Summary in a few words:</b> \u201cThey move together.\u201d",
                "<b>Check B.</b> No one is in a hurry. \u201cSlowly descended\u201d says the opposite. <b>Check C.</b> Nobody is waiting or leading. <b>Check D.</b> The passage only describes the clothes. It never says she is unhappy.",
                "<b>Answer: A.</b> The passage shows them moving together, which supports a close relationship. It is a small step, and the exact words (\u201ctogether\u201d, \u201cas they\u201d) are in the passage."]
        },
        quick: "<p><b>In 20 seconds:</b></p><ol><li>Read the question. Find the exact lines.</li><li>Say the lines in 3 or 4 words.</li><li>Pick the answer that says almost the same thing.</li><li>Cross out anything that goes beyond the lines, or uses <i>all, never, only</i>.</li></ol><p><b>Mini example.</b> \u201cThe road was closed after the storm, so Maya walked to school.\u201d Safe inference: <i>The road was not open that morning.</i> Unsafe: <i>Maya hates driving.</i> The passage says nothing about that.</p>",
        practice: ["inf-1", "inf-2", "inf-3", "inf-4"]
    };

    L["pronoun-agreement"] = {
        unit: 5, title: "Pronoun agreement", skill: "Grammar",
        credit: ERICA_G + ", Chapter 14 \u201cPronoun and Noun Agreement\u201d, pp. 153\u2013164.",
        qtotal: 15,
        lead: "A pronoun (it, they, he, her, its, their) takes the place of a noun. The noun it points back to is called its <b>antecedent</b>. The pronoun must match its antecedent. This is tested in the EST as an underlined pronoun with 3 or 4 similar options.",
        article: [
            { h: "The main rule", p: ["A pronoun must agree with the noun it refers to. A singular noun takes a singular pronoun (<i>it, its, he, she</i>). A plural noun takes a plural pronoun (<i>they, their, them</i>).",
                "The antecedent usually comes before the pronoun. It is often in the same sentence. It may be in the previous sentence. Rarely it is in the next one. A pronoun must point to a noun that is actually written in the passage."] },
            { h: "Do not let a spelling trap distract you", p: ["Questions often mix agreement with look-alike words. First decide whether the noun is singular or plural. Then choose between the look-alikes. People often spot the possessive problem first and then jump to the wrong answer."] },
            { h: "Things", p: ["Most EST pronoun questions are about things. <i>It / its</i> is for one thing. <i>They / them / their</i> is for more than one. Note: <i>its</i> is never the plural of <i>it</i>. For example, \u201cThe tomato is a fruit, so <i>it</i> is\u2026\u201d but \u201cTomatoes are fruits, so <i>they</i> are\u2026\u201d."] },
            { h: "People", p: ["For one person use <i>he / she / his / her</i>. For more than one use <i>they / their</i>. If the person\u2019s gender is not known (an artist, a researcher), use <i>he or she</i>. <i>Each</i> and <i>every</i> are singular, so they take <i>his or her</i>, not <i>their</i>."] },
            { h: "One or you: stay consistent", p: ["<i>One</i> and <i>you</i> can both talk about people in general, but you cannot mix them. Look at the sentences before the question to see which one the passage uses, and match it."] },
            { h: "A noun beats a vague pronoun", p: ["If one answer gives a clear noun and the others give a pronoun that could mean different things, the clear noun is almost always correct. <i>This / that / these / those</i> standing alone are often vague. They are safer with a noun after them, like \u201cthis technology.\u201d"] },
            { h: "Other things to check", list: [
                "<b>-self words</b> (itself, themselves) must match the noun they stress.",
                "<b>Nouns agree too.</b> If two people became \u201ca bicycle seller\u201d, the noun must be plural: \u201cbicycle sellers.\u201d",
                "<b>Look-alikes:</b> its (belongs to it) vs it\u2019s (it is); their (belongs to them) vs there (place) vs they\u2019re (they are); whose (belongs to) vs who\u2019s (who is)."] },
            { h: "The method", steps: [
                ["Circle the pronoun", "Find the word that needs a partner."],
                ["Find the antecedent", "Look at the same sentence first, then the sentence before."],
                ["Ask: singular or plural? person or thing?", "Check the noun, then check the options."],
                ["Plug it back in", "Read the sentence with your choice. Does it match the noun it points to?"]] }
        ],
        yourTurn: {
            passage: "The museum opened a new gallery. Visitors can see paintings, and <u>it</u> are displayed in bright rooms.",
            q: "Which word should replace \u201cit\u201d?", c: ["they", "he", "its"], a: 0,
            why: "\u201cPaintings\u201d is plural, and \u201care displayed\u201d is plural. So the pronoun is they."
        },
        tips: [
            "First find the noun. Then choose the pronoun. Do not start with the options.",
            "If the choices mix singular and plural, the question is about agreement, not just spelling.",
            "Do not choose a pronoun that has no noun to point to (no \u201cI\u201d or \u201cwe\u201d in the passage means no \u201cmy\u201d or \u201cour\u201d).",
            "A clear noun usually beats a vague this, that, these or those.",
            "Check whether the passage uses \u201cone\u201d or \u201cyou\u201d, and stay with it.",
            "Each and every are singular."
        ],
        worked: {
            title: "Worked example: a person, one or many?",
            source: "EST I HS Literacy, May 2026, Module 1, Question 18",
            passage: "Gray arrived on the 6th of December at Canton, where <u>we</u> sold his furs, and took in a cargo of tea, with which he entered Boston on the 10th of August, 1790.",
            q: "Which option is the most grammatically correct?",
            c: [NC, "he", "it", "they"], a: 1,
            steps: [
                "<b>Circle the pronoun:</b> <u>we</u>.",
                "<b>Find the antecedent:</b> The sentence is about <b>Gray</b>. Later it says \u201chis furs\u201d and \u201cwith which <b>he</b> entered Boston.\u201d",
                "<b>Singular or plural? Person or thing?</b> Gray is one person, a man.",
                "<b>Check the options:</b> \u201cWe\u201d has no \u201cI\u201d or group to point to. \u201cIt\u201d is for things. \u201cThey\u201d is plural.",
                "<b>Answer: B, he.</b> Plug it back in: \u201cwhere he sold his furs, and took in a cargo of tea.\u201d It matches the rest of the sentence."]
        },
        quick: "<p><b>In 20 seconds:</b></p><ol><li>Circle the pronoun and find the noun it belongs to.</li><li>One or many? Person or thing?</li><li>Match it. Then plug it back in.</li></ol><p><b>Mini example.</b> \u201cThe dog wagged <u>their</u> tail.\u201d One dog is one thing, so the pronoun is singular: <i>its</i> tail. Always look back for the noun before you look at the options.</p>",
        practice: ["pro-1", "pro-2", "pro-3", "pro-4"]
    };

    /* ---------- Course map (all 20 lessons; only two are live in the pilot) ---------- */
    var UNITS = [
        { n: 1, title: "About the EST", note: "Reading only, no exercises", lessons: [] },
        { n: 2, title: "Reading: Information and Ideas", lessons: [
            { t: "Central ideas and summary" }, { t: "Evidence and graphs" }, { t: "Literal detail" },
            { id: "inferences", t: "Inferences" }, { t: "Evaluating reasoning" }] },
        { n: 3, title: "Reading: Craft and Structure", lessons: [
            { t: "Words in context" }, { t: "Why the author wrote it (function)" }, { t: "Tone and attitude" }, { t: "Structure and point of view" }] },
        { n: 4, title: "Expression of Ideas", lessons: [
            { t: "Relevance and sentence order" }, { t: "Concise and precise" }, { t: "Diction, idioms, register" }, { t: "Transitions" }] },
        { n: 5, title: "Standard English Conventions", lessons: [
            { t: "Sentence boundaries" }, { t: "Commas and clauses" }, { t: "Colons, dashes, question marks" }, { t: "Apostrophes" },
            { id: "pronoun-agreement", t: "Pronoun agreement" }, { t: "Verbs: agreement and tense" }, { t: "Word pairs, parallel structure, relative pronouns" }] }
    ];

    window.estPath = {
        questions: Q,
        lessons: L,
        units: UNITS,
        quiz: { title: "Pilot quiz", ids: ["qz-1", "qz-2", "qz-3", "qz-4", "qz-5"] }
    };
})();
