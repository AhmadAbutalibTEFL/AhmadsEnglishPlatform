/* IELTS listeningData: PUBLIC PREVIEW ONLY (format facts and structure).
   The lessons, practice sets and tests are locked and load after sign-in
   with an access code (see locked-loader.js). */
(function () {
    "use strict";
    var ns = window.IELTS = window.IELTS || {};
    ns.listeningData = {
 "version": 1,
 "source": {
  "label": "IELTS official: Listening test format",
  "url": "https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening",
  "checked": "24 October 2026"
 },
 "sameForAllTracks": true,
 "facts": [
  {
   "label": "Parts",
   "value": "4"
  },
  {
   "label": "Questions",
   "value": "40 (10 in each part)"
  },
  {
   "label": "Time",
   "value": "About 30 minutes; where paper-based tests are offered, allow 10 additional minutes to transfer answers"
  },
  {
   "label": "Recordings",
   "value": "Heard once only"
  },
  {
   "label": "Accents",
   "value": "Several, e.g. British, Australian, New Zealand and North American"
  },
  {
   "label": "Marking",
   "value": "1 mark per correct answer, reported as a band score"
  }
 ],
 "parts": [
  {
   "id": 1,
   "format": "Conversation",
   "speakers": "Two speakers",
   "context": "Everyday social situation",
   "example": "For example, a conversation about travel arrangements."
  },
  {
   "id": 2,
   "format": "Monologue",
   "speakers": "One main speaker",
   "context": "Everyday social situation",
   "example": "For example, a talk about local facilities."
  },
  {
   "id": 3,
   "format": "Conversation",
   "speakers": "Two main speakers",
   "context": "Educational or training situation",
   "example": "For example, university students discussing a task, sometimes with a tutor."
  },
  {
   "id": 4,
   "format": "Monologue",
   "speakers": "One speaker",
   "context": "Academic subject",
   "example": "For example, a talk or lecture on an academic topic."
  }
 ],
 "questionGroups": [
  {
   "id": "choose-match",
   "title": "Choosing and matching",
   "summary": "Pick or link answers from options you are given.",
   "types": [
    {
     "id": "multiple-choice",
     "title": "Multiple choice",
     "source": "instructor+official",
     "session": 1,
     "status": "available",
     "summary": "Choose the correct answer from the options. Sometimes more than one answer is needed."
    },
    {
     "id": "matching-classification",
     "title": "Matching and classification",
     "source": "instructor+official",
     "session": 1,
     "status": "available",
     "summary": "Match items from the recording to a list of options."
    }
   ]
  },
  {
   "id": "completion",
   "title": "Completion",
   "summary": "Fill gaps using words or numbers from the recording, within a word limit.",
   "types": [
    {
     "id": "form-note-table-flow-chart",
     "title": "Form, note, table and summary completion",
     "source": "official",
     "session": null,
     "status": "available",
     "summary": "Complete an outline of the main facts and ideas in the recording."
    },
    {
     "id": "sentence-completion",
     "title": "Sentence completion",
     "source": "official",
     "session": null,
     "status": "available",
     "summary": "Complete sentences that summarise important information."
    }
   ]
  },
  {
   "id": "labelling",
   "title": "Labelling",
   "summary": "Link what you hear to a visual.",
   "types": [
    {
     "id": "plan-map-diagram",
     "title": "Plan, map and diagram labelling",
     "source": "official",
     "session": null,
     "status": "available",
     "summary": "Label a plan, map, diagram or set of pictures, following descriptions and directions."
    }
   ]
  },
  {
   "id": "short-answer",
   "title": "Short answers",
   "summary": "Write brief answers to direct questions.",
   "types": [
    {
     "id": "short-answer",
     "title": "Short-answer questions",
     "source": "official",
     "session": null,
     "status": "available",
     "summary": "Answer questions with a few words, such as places, prices or times."
    }
   ]
  }
 ],
 "sessions": [
  {
   "session": 1,
   "courseBlockId": "s1"
  },
  {
   "session": 2,
   "courseBlockId": "s2",
   "note": "Plan/map/diagram labelling; form/note/table/summary completion; sentence completion; short-answer questions; prediction (grammar form, synonyms, subject and function); paraphrasing (synonyms, word form, sentence structure, active/passive)."
  }
 ],
 "futureFeatures": [
  "Full Listening tests"
 ],
 "resources": [],
 "practiceSets": []
};
})();
