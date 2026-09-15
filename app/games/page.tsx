import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import { GAMES_CATALOG } from "../../lib/site-catalog";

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

const GAMES = GAMES_CATALOG;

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
