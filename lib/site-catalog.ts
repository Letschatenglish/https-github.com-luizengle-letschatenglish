export type SiteCatalogItem = {
  title: string;
  topic: string;
  level: string;
  minutes: string;
  href: string;
  description: string;
};

export const PRACTICE_CATALOG = [
  { title: "TO or FOR?", topic: "Grammar · Prepositions", level: "A2–B2", minutes: "10–30", href: "/practice/to-for/", description: "Practice TO and FOR with 120 questions, bilingual hints, immediate corrections, and scoring." },
  { title: "Airline Pilot Interviews", topic: "Aviation · Pilot · Interview · CRM · STAR · Flydubai · Dubai", level: "B1–C1", minutes: "15–45", href: "/learning-hubs/interview/pilot/", description: "A dedicated pilot pathway: 70 supplied questions, First Officer and Captain panels, STAR/CAR/PAR coaching, airline-specific wording, voice rehearsal, safety-minded practice feedback and weak-answer review." },
  { title: "Interview Learning Hub", topic: "Professional English · Interview · STAR · CAR · PAR · Speaking", level: "A2–C1", minutes: "10–30", href: "/learning-hubs/interview/", description: "Follow a complete interview pathway with guided STAR answers, 108 themed prompts, introductions, follow-ups, professional language, self-checks and the existing AI Interview Simulator." },
  { title: "Exam Prep Training Command Center", topic: "Exam preparation · IELTS · TOEFL · TOEIC · Cambridge · Diagnostic · Progress", level: "Developing–Advanced", minutes: "5–30", href: "/learning-hubs/exam-prep/", description: "Choose an exam and practice target, continue saved work, use progress-driven recommendations, take a short academic diagnostic, and review mistakes across existing skill labs and mini mocks." },
  { title: "TOEFL Listen & Repeat", topic: "TOEFL · Exam preparation · Speaking · Listening · Pronunciation", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/toefl-listen-repeat/", description: "Practice 600 original academic and campus sentences in six categories with hidden-first listening, slow replay, recording, TOEFL-aligned practice grading, and non-repeating rounds." },
  { title: "TOEFL Memory Ladder", topic: "TOEFL · Exam preparation · Speaking · Listening · Working memory · Pronunciation", level: "Developing–Advanced", minutes: "10–20", href: "/activities/toefl-memory-ladder/", description: "Build Listen and Repeat skill progressively from short 4–6 word sentences to realistic TOEFL-style academic and campus sentences with adaptive difficulty, recording, automatic TOEFL-aligned practice grading, and targeted recall feedback." },
  { title: "Subject–Verb Agreement A2", topic: "Grammar · Present Simple · Subject–Verb Agreement", level: "A2", minutes: "30–45", href: "/activities/subject-verb-agreement-a2.html", description: "Learn subject–verb agreement with guided rules, a Busy Saturday reading, 55 scored questions, sentence matching, speaking models, and a fresh practice round." },
  { title: "Engineering English Learning Hub", topic: "Professional English · Engineering · Speaking", level: "B1–C1", minutes: "15–30", href: "/learning-hubs/engineering/", description: "Explore 21 engineering disciplines through technical vocabulary, case reading, meetings, troubleshooting, safety communication, reports, presentations, and three-round simulations." },
  {
    title: "Grammar Lab",
    topic: "Grammar & Vocabulary · Tenses · Conditionals",
    level: "A1–C1",
    minutes: "15–30",
    href: "/exercises/grammar-lab/",
    description: "Practice all 12 English tenses plus a 300-question unseen-first conditional bank and a final mixed review."
  },

  {
    title: "Essential Grammar Adventure Pack",
    topic: "Grammar & Vocabulary · Pronouns · Prepositions · Sentence Patterns",
    level: "A1–B1",
    minutes: "15 interactive activities",
    href: "/activities/essential-grammar-adventure/index.html",
    description: "Build strong grammar foundations through 15 mobile-friendly missions covering pronouns, prepositions, articles, quantifiers, questions, conjunctions, modals, listening, speaking, error correction, and cumulative review."
  },

  { title: "ESL Millionaire", topic: "Mixed English", level: "All levels", minutes: "15–30", href: "/activities/esl-millionaire.html", description: "Climb the Millionaire money ladder through 15 questions selected from a bank of 100 grammar, vocabulary, phrasal verb, idiom, business, and conversation questions." },
  { title: "100 English Idioms Challenge", topic: "Idioms", level: "Intermediate–Advanced", minutes: "15–40", href: "/activities/english-idioms-challenge.html", description: "Choose a 25, 50, 75, or 100-question session and practice common English idioms with immediate feedback." },
  { title: "American Phrasal Verbs", topic: "Vocabulary", level: "Intermediate", minutes: "10–15", href: "/activities/american-phrasal-verbs-quiz.html", description: "Practice useful American phrasal verbs with immediate feedback and explanations." },
  { title: "300 Irregular Verbs", topic: "Grammar", level: "All levels", minutes: "10–20", href: "/activities/300-irregular-verbs-exercise.html", description: "Build confidence with common irregular verb forms through focused practice." },
  { title: "Make or Do?", topic: "Vocabulary", level: "Beginner–Intermediate", minutes: "5–10", href: "/activities/make-or-do-quiz.html", description: "Choose the correct verb in everyday expressions and learn from each answer." },
  { title: "IELTS Academic Studio — All Skills", topic: "Exam preparation", level: "Intermediate–Advanced", minutes: "10–40 per lesson", href: "/activities/ielts-preparation/", description: "32 original lessons: Reading, Listening Parts 1–4, Speaking Parts 1–3, and Academic Writing Tasks 1–2. Save drafts, record answers, and review IELTS-style feedback." },
  { title: "TOEFL Reading Practice", topic: "Exam preparation", level: "Intermediate–Advanced", minutes: "15–25", href: "/activities/toefl-reading-practice.html", description: "Read an academic passage and answer TOEFL-style comprehension questions." },
  { title: "TOEFL Speaking Practice", topic: "Exam preparation", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/toefl-speaking-practice-5.html", description: "Prepare and record responses to five TOEFL-style speaking tasks." },
  { title: "TOEFL Interactive Practice — All Skills", topic: "Reading · Listening · Writing · Speaking", level: "Intermediate–Advanced", minutes: "30–45", href: "/activities/toefl-interactive-practice-test.html", description: "Complete a 20-task TOEFL-style session drawn from a 300-question bank. Tasks do not repeat until the full pool is complete." },
  { title: "Job Interview Speaking Lab", topic: "Professional speaking", level: "Upper-Intermediate–Advanced", minutes: "15–25", href: "/activities/job-interview-speaking-practice", description: "Enter your exact position for realistic questions, answer-based follow-ups, text or voice responses, three interview modes and a personal practice report." },
  { title: "U.S. Visa Interview Practice", topic: "Travel English · Interview Speaking · Pronunciation", level: "Intermediate–Advanced", minutes: "15–25", href: "/activities/us-visa-interview-practice.html", description: "Practice 50 realistic B1/B2 visitor-visa interview questions with guided coaching, timed mock interviews, local voice recording, playback, and pronunciation word checks." },
  { title: "Project Manager Simulator", topic: "Project Management · Leadership · Professional English", level: "B1–C1", minutes: "15–25", href: "/activities/project-manager-simulator.html", description: "Make realistic decisions in 200 non-repeating construction, software, engineering, manufacturing, logistics, healthcare, event, operations, product-launch, public-works, and cross-sector scenarios with LCE Buddy voice coaching." },
  { title: "Portuguese Spirits Business English Voice Lab", topic: "Business English · Sales · Speaking · Export", level: "B1–B2", minutes: "15–30", href: "/activities/portuguese-spirits-business-english-voice-lab.html", description: "Practise 12 realistic voice-enabled sales conversations for presenting Portuguese spirits to English-speaking importers, distributors, retailers, hotels, and bars." },
  { title: "Medical Terms & Meanings", topic: "Medical English", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/medical-terms-meaning-exercise.html", description: "Learn healthcare terms with plain-English meanings, examples, pronunciation, and immediate feedback." },
  { title: "Medical English: Clinical History Simulator", topic: "Medical English", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/medical-english-clinical-history-simulator.html", description: "Practice patient interviews, symptoms, present illness, medications, allergies, family history, social history, empathy, and case presentation with an 800-question non-repeating bank." },
  { title: "Patient History Taking Lab", topic: "Medical English · Speaking · OSCE", level: "Intermediate–Advanced", minutes: "30–60", href: "/activities/patient-history-taking-class-activity.html", description: "Learn the complete history framework, build natural questions, speak to four voice patients, complete a timed role-play, and receive observer and quiz feedback." },
  { title: "Mental Health Communication Lab", topic: "Medical English · Communication · Speaking", level: "Intermediate–Advanced", minutes: "30–50", href: "/activities/mental-health-communication-lab.html", description: "Speak with 14 fictional patients about stress, anxiety, low mood, grief, burnout, sleep, loneliness, and other sensitive situations. Practise empathy, natural follow-up questions, safe communication, and English feedback." },
  { title: "IELTS + TOEFL Writing Builder", topic: "Exam Preparation · Writing · IELTS · TOEFL", level: "Intermediate–Advanced", minutes: "25–50", href: "/activities/ielts-toefl-writing-builder.html", description: "Learn how to build a strong exam answer step by step: understand the task, plan, paraphrase, organize ideas, improve vocabulary and grammar, then write and check the final response." },
  {
    title: "Interactive Reading Lab A0–C2",
    topic: "Reading · Vocabulary · Comprehension",
    level: "A0–C2",
    minutes: "10–20",
    href: "/activities/reading-lab-a1-c2.html",
    description: "Choose your CEFR level from A0 to C2, read an English passage, answer comprehension questions, receive immediate feedback, and highlight vocabulary to save words to your flashcards."
  },

  {
    title: "Past Tense Pronunciation Lab",
    topic: "Pronunciation · Speaking · Voiced & Unvoiced Sounds · Past Tense",
    level: "A2–C1",
    minutes: "15–25",
    href: "/activities/past-tense-pronunciation-lab.html",
    description: "Learn voiced and unvoiced sounds, master the /t/, /d/, and /ɪd/ regular past-tense endings, listen to American English models, record your voice, and complete interactive pronunciation challenges."
  },

  {
    title: "That-Clause as a Noun Clause: Reported Information",
    topic: "Grammar · Reported Information · Noun Clauses",
    level: "B1–B2",
    minutes: "15–25",
    href: "/activities/that-clause-reported-information.html",
    description: "Practice using that-clauses as noun clauses to report facts, explanations, beliefs, discoveries, and statements through identification, reporting verbs, sentence transformation, and sentence-building."
  },

  {
    title: "Real-Life Phone Calls",
    topic: "Listening · Speaking · Real-Life English",
    level: "A1–C2",
    minutes: "10–20",
    href: "/activities/real-life-phone-calls.html",
    description: "Listen to realistic phone calls without seeing a transcript, choose the best response, replay at normal or slower speed, then study the transcript and useful English afterward."
  },

  {
    title: "Future Minds: Interactive Video Lesson",
    topic: "Listening · Technology · AI Ethics · Discussion",
    level: "B1–C1 · Adults",
    minutes: "25–40",
    href: "/activities/future-minds-video-lesson.html",
    description: "Watch six original YouTube segments in one guided lesson about robotics, Neuralink, virtual experience, and AI ethics, with timed playback, comprehension checks, discussion prompts, and vocabulary support."
  },

  {
    title: "Business English Lab",
    topic: "Business · Negotiation · Management · Finance · Sales",
    level: "B1–C2 · Adults",
    minutes: "10–40",
    href: "/activities/business-english-lab.html",
    description: "Practice 1,500 realistic business scenarios across negotiation, meetings, finance, sales, management, HR, operations, marketing, technology, international business, and crisis management."
  },

  {
    title: "Accounting English: Real-World Workbook",
    topic: "Workbook · Accounting · Professional English",
    level: "B1–C1 · Adults",
    minutes: "Multi-unit workbook",
    href: "/workbooks/accounting-english/",
    description: "A practical accounting-English workbook with realistic professional language, readings, vocabulary, speaking, and workplace tasks."
  },

  {
    title: "Corporate Loss Prevention & Crime Investigation English",
    topic: "Workbook · Security · Investigation · Professional English",
    level: "B1–C2 · Adults",
    minutes: "12 units",
    href: "/workbooks/corporate-loss-prevention-investigation/",
    description: "A 12-unit professional English workbook for corporate loss prevention, asset protection, and crime investigation with readings, dialogues, calculations, speaking, writing, and connected simulator scenarios."
  },

  {
    title: "Subordinating Conjunctions: TOEFL & Professional English",
    topic: "Workbook · Grammar · TOEFL · Professional English",
    level: "B1–C1 · Adults",
    minutes: "Multi-unit workbook",
    href: "/workbooks/subordinating-conjunctions-toefl/",
    description: "Build stronger complex sentences with subordinating conjunctions through TOEFL-style and professional-English practice."
  },

  {
    title: "Agricultural Commodities English",
    topic: "Business English · Commodities · Contracts · Trade · Logistics",
    level: "B1–C2 · Professional English",
    minutes: "8-unit workbook + simulator",
    href: "/workbooks/agricultural-commodities/",
    description: "Study real-world agricultural commodity English through contracts, quality specifications, pricing, ports, logistics, claims, negotiation, B2–C2 vocabulary, flashcards, and a realistic interactive commodity contract simulator."
  },

  {
    title: "Logistics English Interactive",
    topic: "Logistics · Supply Chain · Vocabulary · Reading",
    level: "A2–C1",
    minutes: "20–40",
    href: "/activities/logistics-english-interactive.html",
    description: "Learn 60 logistics terms, practice American pronunciation, take vocabulary quizzes, read realistic logistics texts, answer comprehension questions, and practice professional workplace situations."
  },

  {
    title: "Picture English",
    topic: "Beginner Zone · Pictures · Vocabulary · Listening",
    level: "A0–A1",
    minutes: "10–20",
    href: "/activities/picture-english-a0-a1.html",
    description: "Learn beginner English with pictures, American pronunciation, phonics, simple meanings, examples, and interactive vocabulary questions."
  },

  {
    title: "Listen & Tap",
    topic: "Beginner Zone · Listening · Pictures",
    level: "A0–A1",
    minutes: "10–20",
    href: "/activities/listen-and-tap-a0-a1.html",
    description: "Listen first, tap the matching picture, replay at normal or slow speed, then reveal the sentence, phonics, and meaning."
  },

  {
    title: "Build the Sentence",
    topic: "Beginner Zone · Grammar · Word Order",
    level: "A0–A2",
    minutes: "10–20",
    href: "/activities/build-the-sentence-a0-a2.html",
    description: "Tap words into the correct order, hear American pronunciation, and practice simple everyday, work, food, home, and travel sentences."
  },

  {
    title: "First Conversations",
    topic: "Beginner Zone · Speaking · Everyday English",
    level: "A0–A1",
    minutes: "10–20",
    href: "/activities/first-conversations-a0-a1.html",
    description: "Practice greetings, introductions, cafés, shopping, directions, work conversations, and natural beginner responses with American pronunciation."
  },

  {
    title: "English at the Store",
    topic: "Beginner Zone · Shopping · Everyday English",
    level: "A1–A2",
    minutes: "10–20",
    href: "/activities/english-at-the-store-a1-a2.html",
    description: "Practice real shopping English for clothing, groceries, electronics, pharmacies, prices, sizes, payment, receipts, returns, and exchanges."
  },

  {
    title: "Restaurant English",
    topic: "Beginner Zone · Restaurant · Everyday English",
    level: "A1–A2",
    minutes: "10–20",
    href: "/activities/restaurant-english-a1-a2.html",
    description: "Practice getting a table, ordering food, asking menu questions, handling restaurant problems, asking for the check, paying, and splitting the bill."
  },

  {
    title: "Everyday Vocabulary",
    topic: "Beginner Zone · Vocabulary · Daily Life",
    level: "A0–A2",
    minutes: "15–30",
    href: "/activities/everyday-vocabulary-a0-a2.html",
    description: "Learn everyday English for home, food, family, clothing, transport, work, school, body, and shopping."
  },

  {
    title: "Irregular Verbs A1–A2",
    topic: "Grammar · Vocabulary · Irregular Verbs",
    level: "A1–A2",
    minutes: "15–30",
    href: "/activities/irregular-verbs-a1-a2.html",
    description: "Learn 50 common irregular verbs, hear all three forms, practice phonics, take quizzes, and build past-tense sentences."
  },

  {
    title: "How to Disagree Politely",
    topic: "Conversation Skills · Speaking · Professional English",
    level: "A2–B2",
    minutes: "15–25",
    href: "/activities/how-to-disagree-politely.html",
    description: "Learn 20 useful disagreement phrases and practice with a pool of 100 challenging conversation situations with no repeats until the full pool is complete."
  },

  {
    title: "English From Zero for Brazilians — Part 1",
    topic: "Beginner English · Portuguese Support · A0–A1",
    level: "A0–A1",
    minutes: "12 activities",
    href: "/activities/beginner-bridge/index.html",
    description: "A guided English-from-zero pathway for Brazilian beginners with Portuguese support, listening, speaking, vocabulary, mini conversations, and a Ready for Class Check."
  },

  {
    title: "English From Zero for Brazilians — Part 2",
    topic: "Beginner Zone · Speaking · Listening · Portuguese Support",
    level: "A0–A1",
    minutes: "10 interactive units",
    href: "/activities/english-from-zero-part-2/index.html",
    description: "Move from absolute-beginner patterns to simple-English lessons through introductions, questions, core grammar, daily life, survival English, speaking, listening, and a final readiness check."
  },

  {
    title: "Kids English Adventure Pack",
    topic: "Kids English · Vocabulary · Listening · Speaking · Games",
    level: "A0–A2",
    minutes: "12 interactive activities",
    href: "/activities/kids-zone-pack-1/index.html",
    description: "A playful English pack for ages 6–10 with picture vocabulary, listening, sentence building, mini conversations, games, speaking practice, stars, and a final adventure challenge."
  },

  {
    title: "Teen English Zone Pack",
    topic: "Teen English · Conversation · School · Gaming · Travel · Opinions",
    level: "A1–B2",
    minutes: "12 interactive activities",
    href: "/activities/teen-zone-pack-1/index.html",
    description: "Real-life English for teens through texting, school situations, gaming, movies, social media, music talk, travel, debate, conversation, and a final challenge."
  },

  {
    title: "Number Speaking Lab",
    topic: "Numbers · Speaking · Pronunciation · Appointments",
    level: "A0–B2",
    minutes: "10–20",
    href: "/activities/number-speaking-lab.html",
    description: "Practice numbers from 1 to 1 billion, record your voice, hear model pronunciation, and use ordinal dates naturally when making appointments."
  },

] as const;

export const GAMES_CATALOG = [
  {
    title: "English Survey Showdown",
    topic: "Teams · Speaking · Survey-style English",
    level: "Elementary–Advanced",
    minutes: "15–45",
    href: "/activities/english-survey-showdown/index.html",
    description: "Play 156 original ESL rounds solo against the computer, with hidden ranked answers, three strikes, steals and a final bonus. No account required.",
  },


  {
    title: "Match My Vocabulary",
    topic: "Personal Vocabulary · Matching · Review",
    level: "All levels",
    minutes: "5–10",
    href: "/activities/my-vocabulary-match.html",
    description: "Match the words saved in your own Academy vocabulary collection with their meanings in shuffled personalized rounds.",
  },

  {
    title: "Vocabulary Battle",
    topic: "Vocabulary · Context · Phrasal Verbs",
    level: "Elementary–Advanced",
    minutes: "10–15",
    href: "/activities/vocabulary-battle.html",
    description: "Defeat 10 vocabulary challenges, learn from immediate explanations, and score 8/10 to earn the Word Warrior badge.",
  },
  {
    title: "Grammar Speed Challenge",
    topic: "Grammar · Accuracy · Timed Play",
    level: "Elementary–Advanced",
    minutes: "5–10",
    href: "/activities/grammar-speed-challenge.html",
    description: "Answer 10 grammar questions before the two-minute timer ends and score 8/10 to earn the Grammar Sprinter badge.",
  },
  {
    title: "Conversation Roulette",
    topic: "Speaking · Conversation · Natural English",
    level: "Elementary–Advanced",
    minutes: "10–15",
    href: "/activities/conversation-roulette.html",
    description: "Spin through real-life conversations, choose and practice natural responses, and earn the Conversation Champion badge.",
  },
  {
    title: "English Escape Room",
    topic: "Grammar · Vocabulary · Puzzle Challenge",
    level: "Elementary–Intermediate",
    minutes: "10–15",
    href: "/activities/english-escape-room.html",
    description: "Solve 10 language locks, collect keys, and escape the library with immediate explanations after every answer.",
  },
  {
    title: "Speaking Arena",
    topic: "Speaking · Conversation · Fluency",
    level: "Elementary–Advanced",
    minutes: "10–15",
    href: "/activities/speaking-arena.html",
    description: "Choose and practice natural phrases for introductions, opinions, meetings, presentations, and everyday conversations.",
  },
  {
    title: "English Detective",
    topic: "Grammar · Vocabulary · Investigation",
    level: "Intermediate–Advanced",
    minutes: "10–15",
    href: "/activities/english-detective.html",
    description: "Investigate 10 language cases, identify the strongest evidence, and learn from clear grammar and vocabulary explanations.",
  },
  {
    title: "NFL Pick'em 2026",
    topic: "NFL · Predictions · Shared Leaderboard",
    level: "All levels",
    minutes: "5–10 weekly",
    href: "/nfl-pickem",
    description: "Choose each week's winners before kickoff, follow live results, and compete on the shared Let’s Chat English leaderboard.",
  },
  {
    title: "ESL Millionaire",
    topic: "Grammar · Vocabulary · Idioms",
    level: "All levels",
    minutes: "15–30",
    href: "/activities/esl-millionaire.html",
    description: "Answer 15 questions selected from a bank of 100, use three lifelines, and climb the money ladder to $1,000,000.",
  },
  {
    title: "100 English Idioms Challenge",
    topic: "Idioms · Everyday English",
    level: "Intermediate–Advanced",
    minutes: "15–40",
    href: "/activities/english-idioms-challenge.html",
    description: "Choose a 25, 50, 75, or 100-question game and learn common English idioms with immediate feedback.",
  },

  {
    title: "Let’s Chat English Jeopardy",
    topic: "Grammar · Vocabulary · Classroom Play",
    level: "All levels",
    minutes: "15–45",
    href: "/go/jeopardy",
    description: "Choose categories, answer English questions, and build your score in an interactive classroom-style Jeopardy game.",
  },

{
  title: "ESL Movie Challenge",
  topic: "Movies / Vocabulary / Grammar / Expressions",
  level: "All levels",
  minutes: "10-45",
  href: "/activities/esl-movie-challenge.html",
  description: "Learn English through movies with random questions selected from a pool of 300. Choose Easy, Medium, Advanced, or mixed difficulty and build your score.",
},

  {
    title: "Phrasal Verb Word Search",
    topic: "Vocabulary · Phrasal Verbs · Word Game",
    level: "All levels",
    minutes: "10–20",
    href: "/activities/phrasal-verb-word-search.html",
    description: "Search a 16×16 puzzle for hidden phrasal verbs. Find words horizontally, vertically, diagonally, forward, or backward, then reveal the meaning and a natural English example.",
  },

  {
    title: "English Word Wheel",
    topic: "Vocabulary · Phrases · Idioms · Phrasal Verbs",
    level: "A1–C2",
    minutes: "10–25",
    href: "/activities/english-word-wheel.html",
    description: "Spin the wheel, choose consonants, buy vowels, solve English phrases, earn points, learn meanings and examples, and save useful vocabulary to your flashcards.",
  },
] as const;

export const SIMULATORS_CATALOG = [
  { title: "Interview Simulator", topic: "Professional English", level: "B2–C1", minutes: "15–25", href: "/activities/job-interview-speaking-practice.html", description: "Prepare for your exact position with realistic questions, adaptive follow-ups, voice or text answers, and a personal interview report." },
  {
    title: "Project Manager Simulator",
    topic: "Project Management · Leadership · Professional English",
    level: "B1–C1",
    minutes: "15–25",
    href: "/activities/project-manager-simulator.html",
    description: "Lead 200 non-repeating scenarios across construction, software, engineering, healthcare, logistics, product launches, public works, and other project domains with LCE Buddy voice coaching.",
  },
  {
    title: "Business Opinion & Disagreement Simulator",
    topic: "Business English · Speaking · Professional Disagreement",
    level: "B1–C1",
    minutes: "15–25",
    href: "/activities/business-opinion-disagreement-simulator.html",
    description: "Speak through 300 real-life workplace scenarios, defend your opinion, respond to counterarguments, practice professional disagreement, and receive a detailed communication grade out of 100.",
  },
  {
    title: "Accounting Workplace Simulator",
    topic: "Accounting English · Finance · Workplace Communication",
    level: "B1–C1",
    minutes: "15–25",
    href: "/activities/accounting-workplace-simulator.html",
    description: "Practice 300 realistic accounting workplace scenarios covering bookkeeping, invoices, cash flow, budgeting, financial statements, audits, closing, calculations, and professional disagreement.",
  },

  {
    title: "Corporate Loss Prevention & Crime Investigation Simulator",
    topic: "Loss Prevention · Asset Protection · Corporate Investigations",
    level: "B1–C1",
    minutes: "15–25",
    href: "/activities/corporate-loss-prevention-investigation-simulator.html",
    description: "Practice 300 realistic corporate loss-prevention and crime-investigation scenarios covering theft, fraud, cash loss, cargo crime, CCTV, access control, evidence, interviews, reporting, calculations, and professional disagreement.",
  },


  {
    title: "IT Meeting Simulator",
    topic: "IT English · Meetings · Technical Communication",
    level: "Intermediate–Advanced",
    minutes: "10–15",
    href: "/activities/it-meeting-simulator.html",
    description: "Practice stand-ups, sprint planning, code reviews, incident updates, risks, and technical decisions with role and level choices.",
  },
  {
    title: "International Trade Simulator",
    topic: "Global Business · Trade · Logistics",
    level: "Intermediate–Advanced",
    minutes: "10–15",
    href: "/activities/international-trade-simulator.html",
    description: "Practice negotiations, quotations, shipping, customs, contracts, trade fairs, and supply-chain communication.",
  },
  {
    title: "Business English Simulator",
    topic: "Business English · Workplace Communication",
    level: "Intermediate–Advanced",
    minutes: "10–20",
    href: "/activities/business-english-simulator",
    description: "Practice meetings, negotiations, presentations, emails, interviews, and customer-service situations with 10 scenarios selected from a pool of 500.",
  },
  {
    title: "Portuguese Spirits Business English Voice Lab",
    topic: "Business English · Sales · Export · Speaking",
    level: "B1–B2",
    minutes: "15–30",
    href: "/activities/portuguese-spirits-business-english-voice-lab.html",
    description: "Pitch Portuguese spirits to English-speaking importers, distributors, retailers, hotels, and bars through 12 voice-enabled buyer conversations.",
  },
  {
    title: "Agricultural Commodities Contract Simulator",
    topic: "Commodities · Contracts · Trade · Logistics",
    level: "B1–C2",
    minutes: "15–30",
    href: "/workbooks/agricultural-commodities/#simulator",
    description: "Manage realistic agricultural commodity contracts involving pricing, quality, ports, delays, freight, documents, counterparty risk, claims, and negotiation."
  },
  {
    title: "Medical English: Clinical History Simulator",
    topic: "Medical English · Clinical Communication",
    level: "Intermediate–Advanced",
    minutes: "10–20",
    href: "/activities/medical-english-clinical-history-simulator.html",
    description: "Practice patient interviews, symptoms, medical history, medication, allergies, family history, social history, and realistic clinical communication."
  },

] as const;
