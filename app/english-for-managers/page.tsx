import type { Metadata } from "next";
import { Header, Footer } from "../site-chrome";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "English for Managers | Business English Coaching | Let’s Chat English",
  description:
    "Business English for managers and professionals. Practice meetings, presentations, leadership communication, feedback, negotiations, interviews, and communication with international teams.",
  keywords: [
    "english for managers",
    "business english for managers",
    "english for management",
    "business english coaching",
    "english for professionals",
    "english for meetings",
    "english for presentations",
    "leadership english",
    "workplace english",
    "professional english communication",
    "english for international teams",
    "business english speaking practice",
    "english interview coaching"
  ],
  alternates: {
    canonical: "https://letschatenglish.net/english-for-managers/"
  },
  openGraph: {
    title: "English for Managers | Let’s Chat English",
    description:
      "Practical Business English for managers, leaders, and professionals who use English at work.",
    url: "https://letschatenglish.net/english-for-managers/",
    siteName: "Let’s Chat English",
    type: "website"
  }
};

const skills = [
  {
    icon: "💬",
    title: "Meetings",
    text: "Lead meetings, explain ideas, interrupt politely, clarify information, and keep conversations moving."
  },
  {
    icon: "📊",
    title: "Presentations",
    text: "Present projects, products, results, and recommendations clearly and confidently."
  },
  {
    icon: "👥",
    title: "Leadership",
    text: "Give instructions, delegate tasks, motivate colleagues, and communicate expectations."
  },
  {
    icon: "🎯",
    title: "Feedback",
    text: "Give constructive feedback, discuss performance, and handle difficult conversations professionally."
  },
  {
    icon: "🤝",
    title: "Negotiations",
    text: "Discuss prices, deadlines, priorities, agreements, and compromises using natural Business English."
  },
  {
    icon: "🌎",
    title: "International Teams",
    text: "Communicate naturally with colleagues, clients, suppliers, and managers around the world."
  }
];

export default function EnglishForManagersPage() {
  return (
    <>
      <Header />

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.eyebrow}>BUSINESS ENGLISH FOR PROFESSIONALS</p>

            <h1>English for Managers</h1>

            <p className={styles.lead}>
              Practical Business English for managers, leaders, and professionals
              who need English for real work situations.
            </p>

            <p className={styles.intro}>
              Improve the English you use in meetings, presentations,
              negotiations, interviews, leadership conversations, and
              international teamwork. The goal is not endless grammar study.
              It is clearer, more confident professional communication.
            </p>

            <div className={styles.actions}>
              <a href="/voice-assistant/" className={styles.primary}>
                🎙️ Practice Speaking
              </a>

              <a href="/exercises/" className={styles.secondary}>
                📚 Practice English
              </a>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <p className={styles.sectionLabel}>REAL-WORLD BUSINESS ENGLISH</p>
            <h2>English you can actually use at work</h2>

            <div className={styles.grid}>
              {skills.map((skill) => (
                <article className={styles.card} key={skill.title}>
                  <div className={styles.icon}>{skill.icon}</div>
                  <h3>{skill.title}</h3>
                  <p>{skill.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.darkSection}>
          <div className={styles.container}>
            <div className={styles.twoColumns}>
              <div>
                <p className={styles.lightLabel}>ENGLISH FOR MANAGEMENT</p>
                <h2>Sound professional without sounding robotic</h2>

                <p>
                  Managers often know exactly what they want to say but struggle
                  to express the same idea naturally in English. Practice focuses
                  on useful language, tone, vocabulary, pronunciation, and
                  confidence for professional situations.
                </p>
              </div>

              <div className={styles.checklist}>
                <div>✓ Run meetings more confidently</div>
                <div>✓ Explain decisions clearly</div>
                <div>✓ Present ideas and results</div>
                <div>✓ Handle questions and objections</div>
                <div>✓ Give professional feedback</div>
                <div>✓ Communicate with global teams</div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <p className={styles.sectionLabel}>PRACTICE AREAS</p>
            <h2>Build the skills your job requires</h2>

            <div className={styles.practiceLinks}>
              <a href="/pronunciation-practice/">
                🔊 American English Pronunciation
              </a>

              <a href="/listening-practice/">
                🎧 English Listening Practice
              </a>

              <a href="/voice-assistant/">
                🎙️ English Speaking Practice
              </a>

              <a href="/exercises/">
                🧠 Interactive English Exercises
              </a>

              <a href="/games/">
                🎮 English Learning Games
              </a>
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <div className={styles.container}>
            <h2>Professional English is more than vocabulary.</h2>
            <p>
              It is knowing what to say, how to say it, and feeling confident
              enough to say it when the moment arrives.
            </p>

            <a href="/voice-assistant/" className={styles.primary}>
              Start practicing →
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
