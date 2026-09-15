import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import { SIMULATORS_CATALOG } from "../../lib/site-catalog";

export const metadata: Metadata = {
  title: "Interactive ESL Simulators & English Learning Simulators | Let’s Chat English",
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
    canonical: "https://letschatenglish.net/simulators/"
  },
  openGraph: {
    title: "Interactive ESL Simulators | Let’s Chat English",
    description:
      "Practice English with interactive games for vocabulary, grammar, idioms, Business English, speaking, movies, and more.",
    url: "https://letschatenglish.net/simulators/",
    siteName: "Let’s Chat English",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "Interactive ESL Simulators | Let’s Chat English",
    description:
      "Fun online English games for vocabulary, grammar, speaking, Business English, idioms, and more."
  }
};

const GAMES = SIMULATORS_CATALOG;

export default function SimulatorsPage() {
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <Header />
    <main id="main">
      <section className="learning-hero simulator-hero-compact">
        <div className="shell">
          <p className="eyebrow"><span /> Practice, respond, improve</p>
          <h1>English Learning <em>Simulators.</em></h1>
          <p>Practice realistic English for work, meetings, interviews, trade, healthcare, and professional communication.</p>
        </div>
      </section>
      <section className="section exercise-library">
        <div className="shell">
          <div className="section-heading split-heading">
            <div><p className="eyebrow eyebrow-dark"><span /> Simulator library</p><h2>Choose your <em>scenario.</em></h2></div>
            <p>These simulators work on computers, tablets, and phones. Each one gives immediate feedback so students can improve while they practice.</p>
          </div>
          <div className="exercise-grid">
            {GAMES.map((game, index) => <article key={game.href}>
              <div className="exercise-card-top"><span>{String(index + 1).padStart(2, "0")}</span><small>{game.minutes} min</small></div>
              <p>{game.topic} · {game.level}</p>
              <h3><a href={game.href}>{game.title}</a></h3>
              <p>{game.description}</p>
              <a className="card-link" href={game.href}>Open simulator <span aria-hidden="true">→</span></a>
              {game.href.includes("/workbooks/agricultural-commodities/") && (
                <a className="card-link simulator-hub-link" href="/learning-hubs/agricultural-commodities/">
                  🌾 Open Agricultural Commodities Learning Hub <span aria-hidden="true">→</span>
                </a>
              )}
            </article>)}
          </div>
          <div className="coming-soon"><span aria-hidden="true">＋</span><div><strong>More professional simulators are coming.</strong><p>Practice realistic English for work, business, meetings, trade, healthcare, interviews, travel, and professional communication.</p></div></div>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
