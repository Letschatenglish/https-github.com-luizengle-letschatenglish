import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";

export const metadata: Metadata = {
  title: "English Learning Games | Let’s Chat English",
  description: "Play interactive English games for grammar, vocabulary, idioms, phrasal verbs, and classroom practice.",
  alternates: { canonical: "https://letschatenglish.net/games/" },
  openGraph: {
    title: "English Learning Games | Let’s Chat English",
    description: "Play interactive English games for grammar, vocabulary, idioms, phrasal verbs, and classroom practice.",
    images: [],
  },
  twitter: {
    title: "English Learning Games | Let’s Chat English",
    description: "Play interactive English games for grammar, vocabulary, idioms, phrasal verbs, and classroom practice.",
    images: [],
  },
};

const GAMES = [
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
    title: "Business English Simulator",
    topic: "Business English · Workplace Communication",
    level: "Intermediate–Advanced",
    minutes: "10–20",
    href: "/activities/business-english-simulator",
    description: "Practice meetings, negotiations, presentations, emails, interviews, and customer-service situations with 10 scenarios selected from a pool of 500.",
  },
  {
    title: "Let’s Chat English Jeopardy",
    topic: "Grammar · Vocabulary · Classroom Play",
    level: "All levels",
    minutes: "15–45",
    href: "https://lets-chat-english-jeopardy.lets-chatenglish.chatgpt.site/",
    description: "Choose categories, answer English questions, and build your score in an interactive classroom-style Jeopardy game.",
  },
];

export default function GamesPage() {
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <Header />
    <main id="main">
      <section className="learning-hero">
        <div className="shell">
          <p className="eyebrow"><span /> Play, learn, repeat</p>
          <h1>English Learning <em>Games.</em></h1>
          <p>Turn English practice into a challenge. Choose a game, play at your own pace, and come back as new games are added for students.</p>
        </div>
      </section>
      <section className="section exercise-library">
        <div className="shell">
          <div className="section-heading split-heading">
            <div><p className="eyebrow eyebrow-dark"><span /> Game library</p><h2>Choose your <em>challenge.</em></h2></div>
            <p>These games work on computers, tablets, and phones. Each one gives immediate feedback so students can learn while they play.</p>
          </div>
          <div className="exercise-grid">
            {GAMES.map((game, index) => <article key={game.href}>
              <div className="exercise-card-top"><span>{String(index + 1).padStart(2, "0")}</span><small>{game.minutes} min</small></div>
              <p>{game.topic} · {game.level}</p>
              <h3><a href={game.href}>{game.title}</a></h3>
              <p>{game.description}</p>
              <a className="card-link" href={game.href}>Play game <span aria-hidden="true">→</span></a>
            </article>)}
          </div>
          <div className="coming-soon"><span aria-hidden="true">＋</span><div><strong>More student games are coming.</strong><p>This Games page is ready to grow with new grammar, vocabulary, speaking, culture, and classroom challenges.</p></div></div>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
