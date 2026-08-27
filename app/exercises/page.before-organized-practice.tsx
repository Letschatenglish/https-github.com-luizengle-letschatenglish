/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { EXERCISES } from "../../lib/daily-challenge";
import { Footer, Header } from "../site-chrome";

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

];

export default function ExercisesPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="learning-hero"><div className="shell"><p className="eyebrow"><span /> Learn by doing</p><h1>English Practice <em>Library.</em></h1><p>Choose a short exercise, get immediate explanations, and build useful English one step at a time. New practice sets will be added regularly.</p></div></section>
    <section className="section exercise-library"><div className="shell">
      <div className="learning-tools"><a href="/daily-challenge"><span>🏆</span><div><strong>Daily Challenge</strong><small>Earn points and join the ranking</small></div></a><a href="/practice-mistakes"><span>🧠</span><div><strong>Practice My Mistakes</strong><small>Review mistakes from games, activities, and challenges</small></div></a><a href="/activities/my-vocabulary-flashcards.html"><span>📇</span><div><strong>My Vocabulary Flashcards</strong><small>Review words you saved while learning anywhere on the site</small></div></a><a href="/my-progress"><span>📈</span><div><strong>My Progress</strong><small>Scores, streaks, accuracy, and badges</small></div></a></div>
      <div className="section-heading split-heading"><div><p className="eyebrow eyebrow-dark"><span /> Shared 700-question bank</p><h2>Choose your <em>focus.</em></h2></div><p>Each practice set draws five unseen questions from one shared bank of 700. Questions do not repeat until that focus section completes its cycle.</p></div>
      <div className="exercise-grid">{EXERCISES.map((exercise, index) => <article key={exercise.slug}><div className="exercise-card-top"><span>{String(index + 1).padStart(2, "0")}</span><small>{exercise.minutes} min</small></div><p>{exercise.topic} · {exercise.level}</p><h3><a href={`/exercises/${exercise.slug}`}>{exercise.title}</a></h3><p>{exercise.description}</p><a className="card-link" href={`/exercises/${exercise.slug}`}>Start exercise <span aria-hidden="true">→</span></a></article>)}{ACTIVITY_EXERCISES.map((exercise, index) => <article key={exercise.href}><div className="exercise-card-top"><span>{String(EXERCISES.length + index + 1).padStart(2, "0")}</span><small>{exercise.minutes} min</small></div><p>{exercise.topic} · {exercise.level}</p><h3><a href={exercise.href}>{exercise.title}</a></h3><p>{exercise.description}</p><a className="card-link" href={exercise.href}>Start activity <span aria-hidden="true">→</span></a>{exercise.downloadHref ? <a className="card-link" href={exercise.downloadHref} download>Download ZIP <span aria-hidden="true">↓</span></a> : null}</article>)}</div>
      <div className="audio-library-heading"><p className="eyebrow eyebrow-dark"><span /> New audio practice</p><h2>Train your <em>ears and voice.</em></h2></div>
      <div className="exercise-grid audio-exercise-grid"><article><div className="exercise-card-top"><span>{String(EXERCISES.length + ACTIVITY_EXERCISES.length + 1).padStart(2, "0")}</span><small>6 min</small></div><p>Listening · Beginner–Intermediate</p><h3><a href="/listening-practice">Real-World Listening</a></h3><p>Hear short American-English sentences, identify the meaning, and review the transcript.</p><a className="card-link" href="/listening-practice">Start listening <span aria-hidden="true">→</span></a></article><article><div className="exercise-card-top"><span>{String(EXERCISES.length + ACTIVITY_EXERCISES.length + 2).padStart(2, "0")}</span><small>8 min</small></div><p>Pronunciation · Beginner–Intermediate</p><h3><a href="/pronunciation-practice">Pronunciation Confidence</a></h3><p>Listen, record, replay, and improve useful phrases with private local audio.</p><a className="card-link" href="/pronunciation-practice">Start speaking <span aria-hidden="true">→</span></a></article></div>
      <div className="coming-soon"><span aria-hidden="true">＋</span><div><strong>More exercises are coming.</strong><p>The library can keep growing with new grammar, vocabulary, listening, culture, and professional English practice.</p></div></div>
    </div></section>
  </main><Footer /></>;
}
