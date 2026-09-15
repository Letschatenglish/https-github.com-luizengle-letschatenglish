/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { EXERCISES } from "../../lib/daily-challenge";
import { Footer, Header } from "../site-chrome";
import PracticeFilters from "./PracticeFilters";
import { ContinueLearning, ShowMoreActivities } from "./PracticeLibraryClient";
import { PRACTICE_CATALOG } from "../../lib/site-catalog";

export const metadata: Metadata = { title: "Interactive English Exercises | Let’s Chat English", description: "Practice Business English, grammar, vocabulary, listening, and pronunciation with short interactive exercises and immediate feedback.", alternates: { canonical: "https://letschatenglish.net/exercises/" } };

const ACTIVITY_EXERCISES = PRACTICE_CATALOG;


// LCE_ORGANIZED_PRACTICE_V1

const PRACTICE_SECTIONS = [
  {
    key: "kids",
    eyebrow: "Kids Zone",
    title: "Learn English through play",
    description: "Interactive English for children with pictures, listening, games, speaking, and sentence building."
  },
  {
    key: "teens",
    eyebrow: "Teen Zone",
    title: "Real English for teens",
    description: "English for school, friends, gaming, travel, opinions, texting, and everyday conversation."
  },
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
    description: "Engineering, meetings, workplace communication, logistics, vocabulary, and professional situations."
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
    key: "workbooks",
    eyebrow: "Interactive Workbooks",
    title: "📚 Workbooks",
    description: "Open complete multi-unit workbooks for professional English, exam preparation, grammar, and real-world communication."
  },
  {
    key: "more",
    eyebrow: "More Practice",
    title: "Keep exploring",
    description: "Additional English activities that do not fit into one single category."
  }
];

function practiceSectionFor(title: string, topic: string, href = "") {
  const text = `${title} ${topic}`.toLowerCase();

  if (
    href.startsWith("/workbooks/") ||
    text.includes("workbook") ||
    title.includes("Accounting English") ||
    title.includes("Corporate Loss Prevention") ||
    title.includes("Subordinating Conjunctions")
  ) {
    return "workbooks";
  }


  if (
    title.includes("Kids English Adventure Pack") ||
    text.includes("kids english")
  ) {
    return "kids";
  }

  if (
    title.includes("Teen English Zone Pack") ||
    text.includes("teen english")
  ) {
    return "teens";
  }

  if (
    text.includes("beginner zone") ||
    [
      "picture english",
      "listen & tap",
      "build the sentence",
      "first conversations",
      "english starter path",
      "english from zero",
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
    text.includes("medical english") ||
    title.includes("Medical Terms") ||
    title.includes("Patient History Taking") ||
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
    title.includes("Engineering English") ||
    title.includes("Business English Lab") ||
    title.includes("Business Meetings") ||
    title.includes("Project Manager Simulator") ||
    title.includes("Portuguese Spirits") ||
    title.includes("Workplace Vocabulary") ||
    title.includes("Logistics English")
  ) {
    return "professional";
  }

  if (
    title.includes("Past Tense Pronunciation Lab") ||
    title.includes("How to Disagree Politely") ||
    title.includes("Number Speaking Lab") ||
    title.includes("Confident Conversation") ||
    title.includes("Job Interview") ||
    title.includes("U.S. Visa") ||
    title.includes("Real-Life Phone Calls") ||
    title.includes("Future Minds") ||
    title.includes("Real-World Listening") ||
    title.includes("Pronunciation Confidence")
  ) {
    return "speaking";
  }

  if (
    title.includes("Subject–Verb Agreement") ||
    title.includes("Grammar Lab") ||
    title.includes("Essential Grammar Adventure Pack") ||
    title.includes("Grammar Foundations") ||
    title.includes("Irregular Verbs") ||
    title.includes("American Phrasal Verbs") ||
    title.includes("300 Irregular Verbs") ||
    title.includes("Make or Do") ||
    title.includes("That-Clause as a Noun Clause")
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
    section: practiceSectionFor(exercise.title, exercise.topic, exercise.href)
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

const CONTINUE_ITEMS = EXERCISES.map((exercise) => ({
  slug: exercise.slug,
  title: exercise.title,
  href: `/exercises/${exercise.slug}`,
  level: exercise.level,
  minutes: `${exercise.minutes} min`,
}));

export default function ExercisesPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="learning-hero"><div className="shell"><p className="eyebrow"><span /> Learn by doing</p><h1>English Practice <em>Library.</em></h1><p>Choose a short exercise, get immediate explanations, and build useful English one step at a time. New practice sets will be added regularly.</p></div></section>
    <section className="section exercise-library"><div className="shell">
      <div className="path-heading path-heading-start"><div><p className="path-step">Start here</p><h2>Choose your next step</h2></div><p>Use a quick daily activity, review what you missed, or check your progress.</p></div>
      <div className="learning-tools"><a href="/daily-challenge"><span>🏆</span><div><strong>Daily Challenge</strong><small>Earn points and join the ranking</small></div></a><a href="/practice-mistakes"><span>🧠</span><div><strong>Practice My Mistakes</strong><small>Review mistakes from games, activities, and challenges</small></div></a><a href="/activities/my-vocabulary-flashcards.html"><span>📇</span><div><strong>My Vocabulary Flashcards</strong><small>Review words you saved while learning anywhere on the site</small></div></a><a href="/my-progress"><span>📈</span><div><strong>My Progress</strong><small>Scores, streaks, accuracy, and badges</small></div></a></div>

      <section className="hub-feature-section" aria-labelledby="hub-feature-title">
        <div className="hub-feature-heading">
          <div>
            <p className="path-step">Learning Hubs</p>
            <h2 id="hub-feature-title">Learn by subject, not just by activity.</h2>
          </div>
          <p>Choose a professional or real-life subject and follow one complete learning path from first exposure to realistic practice.</p>
        </div>

        <div className="hub-learning-path" aria-label="Learning path">
          <span>Learn</span>
          <span>Practice</span>
          <span>Listen</span>
          <span>Speak</span>
          <span>Simulate</span>
          <span>Review</span>
        </div>

        <div className="hub-feature-grid">
          <article className="hub-feature-card hub-feature-card-primary">
            <div className="hub-feature-icon" aria-hidden="true">🧭</div>
            <div className="hub-feature-content">
              <p className="hub-feature-kicker">Nine subject areas</p>
              <h3>Subject Learning Hubs</h3>
              <p>Explore complete learning environments for Business, Medical English, IT, Logistics, Travel, IELTS &amp; TOEFL, Agricultural Commodities, and more.</p>
              <a className="button button-small" href="/learning-hubs/">Explore Learning Hubs <span aria-hidden="true">→</span></a>
            </div>
          </article>

          <article className="hub-feature-card">
            <div className="hub-feature-icon" aria-hidden="true">🌾</div>
            <div className="hub-feature-content">
              <p className="hub-feature-kicker">Featured professional hub</p>
              <h3>Agricultural Commodities</h3>
              <p>Build commodity-market English through contracts, pricing, logistics, quality, negotiation, listening, speaking, and realistic simulations.</p>
              <a className="button button-small" href="/learning-hubs/agricultural-commodities/">Open Commodities Hub <span aria-hidden="true">→</span></a>
            </div>
          </article>
        </div>
      </section>
      <ContinueLearning items={CONTINUE_ITEMS} />

      <div className="path-heading explore-heading"><div><p className="path-step">Explore all</p><h2>Find the right practice</h2></div><p>Jump to a category or use the filters to narrow the full library.</p></div>
      
<PracticeFilters />

{PRACTICE_SECTIONS.map((section) => {
  const items = PRACTICE_ITEMS.filter(
    (item) => item.section === section.key
  ).sort((a, b) => {
    if (section.key === "professional") {
      if (a.title.includes("Business English Lab")) return -1;
      if (b.title.includes("Business English Lab")) return 1;
    }
    if (section.key !== "beginner") return 0;
    if (a.title.includes("English Starter Path")) return -1;
    if (b.title.includes("English Starter Path")) return 1;
    return 0;
  });

  if (!items.length) return null;

  return (
    <section
      className="practice-group"
      key={section.key}
      id={`practice-${section.key}`}
      data-section={section.key}
      data-collapsible={items.length > 4 ? "true" : "false"}
      data-expanded="false"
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

      <div className="exercise-grid" id={`practice-grid-${section.key}`}>
        {items.map((exercise, sectionIndex) => (
          <article
            key={exercise.key}
            className="exercise-card"
            data-overflow={sectionIndex >= 4 ? "true" : "false"}
            data-title={exercise.title}
            data-topic={exercise.topic}
            data-level={exercise.level}
            data-description={exercise.description}
          >
            <div className="exercise-card-top">
              <span>{exercise.level}</span>
              <span>{exercise.minutes}</span>
            </div>

            <h3>
              {exercise.title}
            </h3>

            <p className="exercise-description">
              {exercise.description}
            </p>

            <a
              href={exercise.href}
              className="card-link"
            >
              Start activity
              <span aria-hidden="true"> →</span>
            </a>

            <details className="exercise-details">
              <summary>Activity details</summary>
              <p><strong>Focus:</strong> {exercise.topic}</p>
              {exercise.downloadUrl ? (
                <a className="download-link" href={exercise.downloadUrl} download>
                  Download ZIP <span aria-hidden="true">↓</span>
                </a>
              ) : null}
            </details>
          </article>
        ))}
      </div>

      <ShowMoreActivities sectionKey={section.key} total={items.length} />
    </section>
  );
})}

<div className="coming-soon"><span aria-hidden="true">＋</span><div><strong>More exercises are coming.</strong><p>The library can keep growing with new grammar, vocabulary, listening, culture, and professional English practice.</p></div></div>
    </div></section>
  </main><Footer /></>;
}
