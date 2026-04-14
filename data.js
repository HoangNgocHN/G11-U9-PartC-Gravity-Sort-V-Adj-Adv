/**
 * DATA.JS - Gravity Sort
 * ========================
 * 14 câu Sentence Builder từ Slide 34-36.
 * Các từ được gộp thành CHUNKS có nghĩa (cụm từ) thay vì tách rời.
 * Ví dụ: "physical violence" = 1 chunk, "in my class" = 1 chunk.
 */

const QUESTIONS = [
  {
    pieces: ["on social media", "I", "share photos"],
    answer: ["I", "share photos", "on social media"],
    sentence: "I share photos on social media.",
    vocabWord: "social media",
    vocabDef: "websites/apps where people share their photos"
  },
  {
    pieces: ["many images", "on her phone", "She", "sees"],
    answer: ["She", "sees", "many images", "on her phone"],
    sentence: "She sees many images on her phone.",
    vocabWord: "images",
    vocabDef: "pictures you see online or in real life"
  },
  {
    pieces: ["in my class", "normal people", "There are"],
    answer: ["There are", "normal people", "in my class"],
    sentence: "There are normal people in my class.",
    vocabWord: "normal people",
    vocabDef: "people like you and me, not famous"
  },
  {
    pieces: ["his friend", "He", "and helps", "shows good behaviour"],
    answer: ["He", "shows good behaviour", "and helps", "his friend"],
    sentence: "He shows good behaviour and helps his friend.",
    vocabWord: "behaviour",
    vocabDef: "how someone acts"
  },
  {
    pieces: ["another student.", "He hits", "This is", "physical violence."],
    answer: ["He hits", "another student.", "This is", "physical violence."],
    sentence: "He hits another student. This is physical violence.",
    vocabWord: "physical violence",
    vocabDef: "hurting someone's body (e.g. hitting, kicking)"
  },
  {
    pieces: ["in class.", "in silence", "He sits"],
    answer: ["He sits", "in silence", "in class."],
    sentence: "He sits in silence in class.",
    vocabWord: "in silence",
    vocabDef: "without speaking or making noise"
  },
  {
    pieces: ["a big", "I see", "difference."],
    answer: ["I see", "a big", "difference."],
    sentence: "I see a big difference.",
    vocabWord: "difference",
    vocabDef: "the way something is not the same as something else"
  },
  {
    pieces: ["before exams.", "He feels", "academic pressure"],
    answer: ["He feels", "academic pressure", "before exams."],
    sentence: "He feels academic pressure before exams.",
    vocabWord: "academic pressure",
    vocabDef: "stress from school work and studying"
  },
  {
    pieces: ["His parents", "high expectations.", "have"],
    answer: ["His parents", "have", "high expectations."],
    sentence: "His parents have high expectations.",
    vocabWord: "family expectations",
    vocabDef: "what your family wants you to do or achieve"
  },
  {
    pieces: ["the main reasons.", "These are"],
    answer: ["These are", "the main reasons."],
    sentence: "These are the main reasons.",
    vocabWord: "main reasons",
    vocabDef: "the most important reasons"
  },
  {
    pieces: ["a common issue", "This is", "for students."],
    answer: ["This is", "a common issue", "for students."],
    sentence: "This is a common issue for students.",
    vocabWord: "common issue",
    vocabDef: "a problem that many people have"
  },
  {
    pieces: ["an educational centre", "She studies at", "after school."],
    answer: ["She studies at", "an educational centre", "after school."],
    sentence: "She studies at an educational centre after school.",
    vocabWord: "educational centre",
    vocabDef: "a place where people go to study or learn"
  },
  {
    pieces: ["a survey", "The teacher gives", "to students."],
    answer: ["The teacher gives", "a survey", "to students."],
    sentence: "The teacher gives a survey to students.",
    vocabWord: "survey",
    vocabDef: "a set of questions used to collect information"
  },
  {
    pieces: ["a secondary school.", "He studies at"],
    answer: ["He studies at", "a secondary school."],
    sentence: "He studies at a secondary school.",
    vocabWord: "secondary school",
    vocabDef: "a school for teenagers"
  }
];

/** Tốc độ rơi theo completed */
function getFallDuration(completed) {
  if (completed < 5)  return 10000;
  if (completed < 10) return 8000;
  return 6500;
}
