import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";

export const metadata: Metadata = {
  title: "Interactive ESL Games & English Learning Games | Let’s Chat English",
  description:
    "Play interactive ESL games for English vocabulary, grammar, idioms, Business English, speaking, movies, and classroom practice. Fun English activities for adults and learners of all levels.",
  keywords: [
    "ESL games",
    "English learning games",
    "interactive English games",
    "English games for adults",
    "English vocabulary games",
    "English grammar games",
    "Business English games",
    "English speaking games",
    "English idiom games",
    "phrasal verb games",
    "English classroom games",
    "online ESL activities",
    "English practice games",
    "English movie games",
    "learn English through games"
  ],
  alternates: {
    canonical: "https://letschatenglish.net/games/"
  },
  openGraph: {
    title: "Interactive ESL Games | Let’s Chat English",
    description:
      "Practice English with interactive games for vocabulary, grammar, idioms, Business English, speaking, movies, and more.",
    url: "https://letschatenglish.net/games/",
    siteName: "Let’s Chat English",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "Interactive ESL Games | Let’s Chat English",
    description:
      "Fun online English games for vocabulary, grammar, speaking, Business English, idioms, and more."
  }
};

const GAMES = [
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
