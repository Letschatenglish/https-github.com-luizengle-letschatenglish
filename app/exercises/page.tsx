/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { EXERCISES } from "../../lib/daily-challenge";
import { Footer, Header } from "../site-chrome";
import PracticeFilters from "./PracticeFilters";

export const metadata: Metadata = { title: "Interactive English Exercises | Let’s Chat English", description: "Practice Business English, grammar, vocabulary, listening, and pronunciation with short interactive exercises and immediate feedback.", alternates: { canonical: "https://letschatenglish.net/exercises/" } };

const ACTIVITY_EXERCISES = [
  { title: "ESL Millionaire", topic: "Mixed English", level: "All levels", minutes: "15–30", href: "/activities/esl-millionaire.html", description: "Climb the Millionaire money ladder through 15 questions selected from a bank of 100 grammar, vocabulary, phrasal verb, idiom, business, and conversation questions." },
  { title: "100 English Idioms Challenge", topic: "Idioms", level: "Intermediate–Advanced", minutes: "15–40", href: "/activities/english-idioms-challenge.html", description: "Choose a 25, 50, 75, or 100-question session and practice common English idioms with immediate feedback." },
  { title: "American Phrasal Verbs", topic: "Vocabulary", level: "Intermediate", minutes: "10–15", href: "/activities/american-phrasal-verbs-quiz.html", description: "Practice useful American phrasal verbs with immediate feedback and explanations." },
  { title: "300 Irregular Verbs", topic: "Grammar", level: "All levels", minutes: "10–20", href: "/activities/300-irregular-verbs-exercise.html", description: "Build confidence with common irregular verb forms through focused practice." },
  { title: "Make or Do?", topic: "Vocabulary", level: "Beginner–Intermediate", minutes: "5–10", href: "/activities/make-or-do-quiz.html", description: "Choose the correct verb in everyday expressions and learn from each answer." },
  { title: "TOEFL Reading Practice", topic: "Exam preparation", level: "Intermediate–Advanced", minutes: "15–25", href: "/activities/toefl-reading-practice.html", description: "Read an academic passage and answer TOEFL-style comprehension questions." },
  { title: "TOEFL Speaking Practice", topic: "Exam preparation", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/toefl-speaking-practice-5.html", description: "Prepare and record responses to five TOEFL-style speaking tasks." },
  { title: "TOEFL Interactive Practice — All Skills", topic: "Reading · Listening · Writing · Speaking", level: "Intermediate–Advanced", minutes: "30–45", href: "/activities/toefl-interactive-practice-test.html", downloadHref: "/downloads/Lets_Chat_English_TOEFL_Page_Upload.zip", description: "Complete a 20-task TOEFL-style session drawn from a 300-question bank. Tasks do not repeat until the full pool is complete." },
  { title: "Job Interview Speaking Lab", topic: "Professional speaking", level: "Upper-Intermediate–Advanced", minutes: "15–25", href: "/activities/job-interview-speaking-practice.html", description: "Practice five unseen questions from a non-repeating 300-question interview bank and receive an immediate 0–5 estimate for relevance, STAR structure, language, and delivery." },
  { title: "U.S. Visa Interview Practice", topic: "Travel English · Interview Speaking · Pronunciation", level: "Intermediate–Advanced", minutes: "15–25", href: "/activities/us-visa-interview-practice.html", description: "Practice 50 realistic B1/B2 visitor-visa interview questions with guided coaching, timed mock interviews, local voice recording, playback, and pronunciation word checks." },
  { title: "Medical Terms & Meanings", topic: "Medical English", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/medical-terms-meaning-exercise.html", description: "Learn healthcare terms with plain-English meanings, examples, pronunciation, and immediate feedback." },
  { title: "Medical English: Clinical History Simulator", topic: "Medical English", level: "Intermediate–Advanced", minutes: "10–20", href: "/activities/medical-english-clinical-history-simulator.html", description: "Practice patient interviews, symptoms, present illness, medications, allergies, family history, social history, empathy, and case presentation with an 800-question non-repeating bank." },
  {
    title: "Interactive Reading Lab A1–C2",
    topic: "Reading · Vocabulary · Comprehension",
    level: "A1–C2",
    minutes: "10–20",
    href: "/activities/reading-lab-a1-c2.html",
    description: "Choose your CEFR level from A1 to C2, read an English passage, answer comprehension questions, receive immediate feedback, and highlight vocabulary to save words to your flashcards."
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

];


// LCE_ORGANIZED_PRACTICE_V1

const PRACTICE_SECTIONS = [
  {
    key: "beginner",
    eyebrow: "Beginner Zone",
    title: "Start with A0–A2",
    description: "Visual, practical English for first-time and elementary learners."
  },
  {
    key: "speaking",
    eyebrow: "Speaking & Listening",
    title: "Hear it. Say it. Use it.",
    description: "Build confidence with conversations, listening, pronunciation, interviews, and real-life communication."
  },
  {
    key: "grammar",
    eyebrow: "Grammar & Vocabulary",
    title: "Build your English foundation",
    description: "Practice grammar, verbs, phrasal verbs, vocabulary, and useful sentence patterns."
  },
  {
    key: "professional",
    eyebrow: "Business & Professional",
    title: "English for work",
    description: "Meetings, workplace communication, logistics, vocabulary, and professional situations."
  },
  {
    key: "reading",
    eyebrow: "Reading",
    title: "Read and understand",
    description: "Develop comprehension and vocabulary through level-based English reading."
  },
  {
    key: "exam",
    eyebrow: "TOEFL & Exam Preparation",
    title: "Prepare with purpose",
    description: "Focused reading, speaking, and full-practice activities for exam preparation."
  },
  {
    key: "medical",
    eyebrow: "Medical English",
    title: "Healthcare vocabulary",
    description: "Build practical medical terminology and professional healthcare English."
  },
  {
    key: "more",
    eyebrow: "More Practice",
    title: "Keep exploring",
    description: "Additional English activities that do not fit into one single category."
  }
];

function practiceSectionFor(title: string, topic: string) {
  const text = `${title} ${topic}`.toLowerCase();

  if (
    text.includes("beginner zone") ||
    [
      "picture english",
      "listen & tap",
      "build the sentence",
      "first conversations",
      "everyday vocabulary",
      "english at the store",
      "restaurant english"
    ].some((name) => title.toLowerCase().includes(name))
  ) {
    return "beginner";
  }

  if (
    text.includes("toefl") ||
    text.includes("exam preparation")
  ) {
    return "exam";
  }

  if (
    title.includes("Medical Terms") ||
    text.includes("medical terms")
  ) {
    return "medical";
  }

  if (
    text.includes("reading lab") ||
    title.toLowerCase().includes("reading")
  ) {
    return "reading";
  }

  if (
    title.includes("Business Meetings") ||
    title.includes("Workplace Vocabulary") ||
    title.includes("Logistics English")
  ) {
    return "professional";
  }

  if (
    title.includes("How to Disagree Politely") ||
    title.includes("Confident Conversation") ||
    title.includes("Job Interview") ||
    title.includes("U.S. Visa") ||
    title.includes("Real-Life Phone Calls") ||
    title.includes("Real-World Listening") ||
    title.includes("Pronunciation Confidence")
  ) {
    return "speaking";
  }

  if (
    title.includes("Grammar Foundations") ||
    title.includes("Irregular Verbs") ||
    title.includes("American Phrasal Verbs") ||
    title.includes("300 Irregular Verbs") ||
    title.includes("Make or Do")
  ) {
    return "grammar";
  }

  return "more";
}

const PRACTICE_ITEMS = [
  ...EXERCISES.map((exercise) => ({
    key: `exercise-${exercise.slug}`,
    title: exercise.title,
    topic: exercise.topic,
    level: exercise.level,
    minutes: `${exercise.minutes} min`,
    href: `/exercises/${exercise.slug}`,
    description: exercise.description,
    downloadUrl: "",
    section: practiceSectionFor(exercise.title, exercise.topic)
  })),

  ...ACTIVITY_EXERCISES.map((exercise) => ({
    key: `activity-${exercise.href}`,
    title: exercise.title,
    topic: exercise.topic,
    level: exercise.level,
    minutes: exercise.minutes,
    href: exercise.href,
    description: exercise.description,
    downloadUrl:
      "downloadHref" in exercise && exercise.downloadHref
        ? exercise.downloadHref
        : "",
    section: practiceSectionFor(exercise.title, exercise.topic)
  })),

  {
    key: "real-world-listening",
    title: "Real-World Listening",
    topic: "Listening · Beginner–Intermediate",
    level: "Beginner–Intermediate",
    minutes: "6 min",
    href: "/listening-practice",
    description: "Train your brain to hear natural English by listening, recording, and reviewing what you hear.",
    downloadUrl: "",
    section: "speaking"
  },

  {
    key: "pronunciation-confidence",
    title: "Pronunciation Confidence",
    topic: "Pronunciation · Beginner–Intermediate",
    level: "Beginner–Intermediate",
    minutes: "6 min",
    href: "/pronunciation-practice",
    description: "Use practical American-English sentences, listen, record, replay, and improve useful phrases.",
    downloadUrl: "",
    section: "speaking"
  }
].filter((item) => {
  const title = item.title.toLowerCase();

  return !(
    title.includes("millionaire") ||
    title.includes("100 english idioms challenge") ||
    title.includes("clinical history simulator")
  );
});

export default function ExercisesPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="learning-hero"><div className="shell"><p className="eyebrow"><span /> Learn by doing</p><h1>English Practice <em>Library.</em></h1><p>Choose a short exercise, get immediate explanations, and build useful English one step at a time. New practice sets will be added regularly.</p></div></section>
    <section className="section exercise-library"><div className="shell">
      <div className="learning-tools"><a href="/daily-challenge"><span>🏆</span><div><strong>Daily Challenge</strong><small>Earn points and join the ranking</small></div></a><a href="/practice-mistakes"><span>🧠</span><div><strong>Practice My Mistakes</strong><small>Review mistakes from games, activities, and challenges</small></div></a><a href="/activities/my-vocabulary-flashcards.html"><span>📇</span><div><strong>My Vocabulary Flashcards</strong><small>Review words you saved while learning anywhere on the site</small></div></a><a href="/my-progress"><span>📈</span><div><strong>My Progress</strong><small>Scores, streaks, accuracy, and badges</small></div></a></div>
      
<PracticeFilters />

{PRACTICE_SECTIONS.map((section) => {
  const items = PRACTICE_ITEMS.filter(
    (item) => item.section === section.key
  );

  if (!items.length) return null;

  return (
    <section
      className="practice-group"
      key={section.key}
            data-section={section.key}
    >
      <div className="section-heading split-heading">
        <div>
          <p className="eyebrow eyebrow-dark">
            <span /> {section.eyebrow}
          </p>

          <h2>
            {section.title}
          </h2>
        </div>

        <p>
          {section.description}
        </p>
      </div>

      <div className="exercise-grid">
        {items.map((exercise, sectionIndex) => (
          <article
            key={exercise.key}
            className="exercise-card"
                data-title={exercise.title}
                data-topic={exercise.topic}
                data-level={exercise.level}
                data-description={exercise.description}
          >
            <div className="exercise-card-top">
              <span>
                {String(sectionIndex + 1).padStart(2, "0")}
              </span>

              <small>
                {exercise.minutes}
              </small>
            </div>

            <p className="exercise-topic">
              {exercise.topic}
            </p>

            <h3>
              {exercise.title}
            </h3>

            <p>
              {exercise.description}
            </p>

            <a
              href={exercise.href}
              className="card-link"
            >
              Start activity
              <span aria-hidden="true"> →</span>
            </a>

            {exercise.downloadUrl ? (
              <a
                className="download-link"
                href={exercise.downloadUrl}
                download
              >
                Download ZIP
                <span aria-hidden="true"> ↓</span>
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
})}

<div className="coming-soon"><span aria-hidden="true">＋</span><div><strong>More exercises are coming.</strong><p>The library can keep growing with new grammar, vocabulary, listening, culture, and professional English practice.</p></div></div>
    </div></section>
  </main><Footer /></>;
}
