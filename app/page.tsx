/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { Footer, Header, PLACEMENT_TEST_URL, PREPLY_URL } from "./site-chrome";
import { services } from "./site-data";

export const metadata: Metadata = {
  title: "Online English Lessons & Speaking Practice | Let’s Chat English",
  description:
    "Personalized online English lessons for professionals in Brazil and worldwide. Practice conversation, Business English, American pronunciation, interviews, listening, vocabulary, and real-life communication.",
  keywords: [
    "online English lessons",
    "English conversation practice",
    "English speaking practice",
    "Business English",
    "English for professionals",
    "American English pronunciation",
    "English pronunciation practice",
    "English interview preparation",
    "workplace English",
    "English listening practice",
    "English vocabulary practice",
    "interactive ESL games",
    "English lessons Brazil",
    "English for Brazilian professionals",
    "learn English online"
  ],
  alternates: {
    canonical: "https://letschatenglish.net/"
  },
  openGraph: {
    title: "Online English Lessons & Speaking Practice | Let’s Chat English",
    description:
      "Personalized English coaching for conversation, Business English, pronunciation, interviews, and real-world communication.",
    url: "https://letschatenglish.net/",
    siteName: "Let’s Chat English",
    type: "website",
    images: [{ url: "/og.png", width: 1731, height: 909, alt: "Let’s Chat English — Speak English confidently at work and around the world" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Let’s Chat English",
    description:
      "Online English conversation, Business English, pronunciation, and speaking practice.",
    images: ["/og.png"]
  }
};

const fiveCs = [
  ["Conversation", "Use English from the first lesson in guided, meaningful conversations."],
  ["Confidence", "Build the calm and courage to speak when the moment matters."],
  ["Clarity", "Express your ideas clearly, with practical feedback you can apply."],
  ["Context", "Learn vocabulary and grammar through situations from your life and work."],
  ["Connection", "Communicate naturally with colleagues, clients, friends, and people worldwide."],
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-shape hero-shape-one" aria-hidden="true" />
          <div className="hero-shape hero-shape-two" aria-hidden="true" />
          <div className="hero-grid shell">
            <div className="hero-copy">
              <p className="eyebrow"><span /> Online English coaching for professionals</p>
              <h1>Speak English Confidently at Work and <em>Around the World.</em></h1>
              <p className="hero-lede">
                Personalized online English lessons for professionals who need English for meetings,
                presentations, interviews, travel, and international communication.
              </p>
              <p className="hero-support">No endless grammar lectures. We focus on English you can actually use.</p>
              <div className="hero-actions">
                <a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Book a lesson on Preply <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="#services">Explore English coaching <span aria-hidden="true">↓</span></a>
              </div>
              <ul className="trust-list" aria-label="Lesson highlights">
                <li><span aria-hidden="true">✓</span> Personalized</li>
                <li><span aria-hidden="true">✓</span> Practical</li>
                <li><span aria-hidden="true">✓</span> Conversation-first</li>
              </ul>
            </div>

            <div className="hero-visual" aria-label="Example of a friendly online English coaching conversation">
              <div className="lesson-card">
                <div className="lesson-card-head">
                  <div className="avatar">L</div>
                  <div><strong>Live with Luiz</strong><span>Professional English coaching</span></div>
                  <span className="live-dot">Live</span>
                </div>
                <div className="chat-space">
                  <p className="bubble bubble-left">Which professional situation would you like to handle confidently?</p>
                  <p className="bubble bubble-right">Leading an international meeting without freezing.</p>
                  <p className="bubble bubble-left bubble-short">Great. Let’s practice the language and strategy together.</p>
                </div>
                <div className="lesson-focus">
                  <div><span>Today’s focus</span><strong>Clear, confident communication</strong></div>
                  <span className="focus-icon" aria-hidden="true">↗</span>
                </div>
              </div>
              <div className="float-badge float-badge-green"><strong>2,500+</strong><span>lessons taught</span></div>
              <div className="float-badge float-badge-yellow"><span aria-hidden="true">★</span><strong>Global</strong><small>students</small></div>
            </div>
          </div>
        </section>

        <section className="value-strip" aria-label="English coaching outcomes">
          <div className="shell value-grid">
            <p>English for work.<br /><strong>Meetings &amp; presentations.</strong></p>
            <p>English for opportunity.<br /><strong>Interviews &amp; career growth.</strong></p>
            <p>English for life.<br /><strong>Travel &amp; real conversations.</strong></p>
          </div>
        </section>

        <section className="section trust-section" id="trust" aria-labelledby="trust-title">
          <div className="shell trust-panel">
            <div className="trust-copy">
              <p className="eyebrow eyebrow-dark"><span /> Experience you can trust</p>
              <h2 id="trust-title">Currently listed among the <em>Top 10%</em> of English tutors on Preply.</h2>
              <p className="trust-intro">Learn with Luiz, a Professional Tutor who has taught 2,500+ lessons to students from different countries and professional backgrounds.</p>
              <a className="button trust-button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">View Luiz’s Preply profile <span aria-hidden="true">↗</span></a>
              <small className="ranking-note">Ranking displayed on Luiz’s Preply profile in August 2026. Rankings may change.</small>
            </div>
            <div className="trust-details" aria-label="Luiz’s teaching experience">
              <div className="trust-stat trust-stat-featured"><span className="trust-stat-number">2,500+</span><strong>lessons taught</strong><small>Practical experience with international students</small></div>
              <div className="trust-stat"><span className="trust-symbol" aria-hidden="true">✓</span><strong>Professional Tutor</strong><small>Professional Tutor status shown on Preply</small></div>
              <div className="trust-stat"><span className="trust-symbol trust-symbol-yellow" aria-hidden="true">◎</span><strong>International students</strong><small>Online coaching for learners around the world</small></div>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="shell">
            <div className="section-heading split-heading">
              <div><p className="eyebrow eyebrow-dark"><span /> Choose your focus</p><h2>English coaching for your <em>real goals.</em></h2></div>
              <p>Each coaching path combines useful language, realistic practice, and personalized feedback.</p>
            </div>
            <div className="service-grid">
              {services.map((service, index) => (
                <article className="service-card" key={service.slug}>
                  <span className={`service-icon service-icon-${(index % 4) + 1}`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3><a href={`/${service.slug}`}>{service.title}</a></h3>
                  <p>{service.short}</p>
                  <a className="card-link" href={`/${service.slug}`}>Explore this coaching path <span aria-hidden="true">→</span></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section method-section" id="method">
          <div className="shell">
            <div className="section-heading centered">
              <p className="eyebrow eyebrow-dark"><span /> The 5C Method</p>
              <h2>Turn English knowledge into <em>real communication.</em></h2>
              <p>The Let’s Chat English 5C Method keeps learning human, practical, and connected to the situations you want to handle.</p>
            </div>
            <ol className="method-grid">
              {fiveCs.map(([title, text], index) => <li key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="section international-section" id="international">
          <div className="shell international-grid">
            <div className="international-copy">
              <p className="eyebrow"><span /> Learn from anywhere</p>
              <h2>Local support for <em>international confidence.</em></h2>
              <p>Online lessons are adapted to your language background, professional context, and communication goals.</p>
            </div>
            <div className="country-links">
              <a href="/english-lessons-brazil"><span>Para brasileiros</span><strong>Aulas de inglês online para profissionais</strong><small>Explore lessons with Portuguese-language guidance →</small></a>
              <a href="/english-lessons-europe"><span>For learners across Europe</span><strong>Online English coaching for European professionals</strong><small>Explore support for work and international communication →</small></a>
            </div>
          </div>
        </section>

        <section className="section resources-section" id="resources">
          <div className="shell resources-panel">
            <div><p className="eyebrow eyebrow-dark"><span /> Free learning resources</p><h2>Practice between lessons.</h2><p>Use practical activities and downloadable materials to keep building vocabulary, fluency, and confidence.</p></div>
            <div className="resource-links"><a href={PLACEMENT_TEST_URL} target="_blank" rel="noopener noreferrer">English Placement Test <span aria-hidden="true">↗</span></a><a href="/daily-challenge">Daily Challenge &amp; leaderboard <span aria-hidden="true">→</span></a><a href="/exercises">Interactive practice library <span aria-hidden="true">→</span></a><a href="/practice-mistakes">Practice My Mistakes <span aria-hidden="true">→</span></a><a href="/my-progress">My Progress &amp; badges <span aria-hidden="true">→</span></a></div>
          </div>
        </section>

        <section className="final-cta">
          <div className="shell"><p className="eyebrow"><span /> Ready when you are</p><h2>Make English work for you.</h2><p>Book a personalized online lesson and start practicing the English you need in real life.</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Book on Preply <span aria-hidden="true">↗</span></a></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
