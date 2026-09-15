/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { Footer, Header, PLACEMENT_TEST_URL, PREPLY_URL } from "./site-chrome";
import { services } from "./site-data";
import HomeStudentDashboard from "./HomeStudentDashboard";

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

      <main id="main" className="home-refresh">
        <section className="home-intro" id="top">
          <div className="shell home-intro-grid">
            <div>
              <p className="eyebrow eyebrow-dark"><span /> English for your real life</p>
              <h1>Your ideas deserve<br />a confident <em>voice.</em></h1>
              <p className="home-lede">Speak English with confidence at work and around the world. Personalized online lessons with Luiz, built around the conversations that matter to you.</p>
              <div className="hero-actions">
                <a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Book a lesson on Preply <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="/exercises">Explore free practice <span aria-hidden="true">→</span></a>
              </div>
              <p className="home-caption">Practical English. Personal feedback. Progress you can feel.</p>
            </div>
            <aside className="home-credentials" aria-labelledby="trust-title" id="trust">
              <p className="eyebrow eyebrow-dark"><span /> Learn with Luiz</p>
              <h2 id="trust-title"><em>Top 5%</em><span>of English Tutors on Preply</span></h2>
              <dl className="home-stats">
                <div><dt>2,800+</dt><dd>lessons taught</dd></div>
                <div><dt>4.9★</dt><dd>rating</dd></div>
              </dl>
              <p className="home-professional">✓ Professional Tutor</p>
              <a className="text-link" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">View Luiz’s Preply profile ↗</a>
              <small className="ranking-note">Profile highlights · September 2026. Rankings and ratings may change.</small>
            </aside>
          </div>
        </section>

        <section className="value-strip" aria-label="English coaching outcomes">
          <div className="shell value-grid">
            <p>English for work.<br /><strong>Meetings &amp; presentations.</strong></p>
            <p>English for opportunity.<br /><strong>Interviews &amp; career growth.</strong></p>
            <p>English for life.<br /><strong>Travel &amp; real conversations.</strong></p>
          </div>
        </section>

        <section className="section home-alexa" id="alexa" aria-labelledby="alexa-title">
          <div className="shell home-alexa-grid">
            <div>
              <p className="eyebrow"><span /> Live &amp; available on Alexa</p>
              <h2 id="alexa-title">A little practice.<br /><em>Just ask Alexa.</em></h2>
              <p>Keep learning between lessons with the Let’s Chat English Alexa skill. Practice daily quizzes, vocabulary, phrasal verbs, and pronunciation.</p>
              <p>English practice in both the United States and Brazil—with clear instructions and time to listen and try.</p>
            </div>
            <div className="home-alexa-guide">
              <p className="home-alexa-label">In the United States, say:</p>
              <blockquote>“Alexa, open Let’s English.”</blockquote>
              <p>Use this phrase to open the Let’s Chat English skill in the United States.</p>
              <a className="text-link" href="https://www.amazon.com/dp/B0HH8Q7JKC" target="_blank" rel="noopener noreferrer">View the U.S. skill listing ↗</a>
              <hr />
              <p>Find <strong>Let’s Chat English</strong> in the Alexa app under Skills &amp; Games and enable it. In Brazil, use the opening phrase shown in your local skill listing.</p>
              <p className="home-alexa-example">Once it opens, try: <strong>“Pronunciation.”</strong><br />Listen first. Then try the phrase yourself.</p>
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

        <HomeStudentDashboard />

        <section className="section resources-section" id="resources">
          <div className="shell resources-panel">
            <div><p className="eyebrow eyebrow-dark"><span /> Free learning resources</p><h2>Practice between lessons.</h2><p>Use practical activities and downloadable materials to keep building vocabulary, fluency, and confidence.</p></div>
            <div className="resource-links"><a className="academy-app-badge" href="/academy/"><span><strong>Let&apos;s Chat English Academy</strong><small>Install on iPhone, iPad &amp; Android</small></span><b>Open Academy →</b></a><a href={PLACEMENT_TEST_URL} target="_blank" rel="noopener noreferrer">English Placement Test <span aria-hidden="true">↗</span></a><a href="/daily-challenge">Daily Challenge &amp; leaderboard <span aria-hidden="true">→</span></a><a href="/exercises">Interactive practice library <span aria-hidden="true">→</span></a>
<a href="/workbooks/accounting-english/">📚 Accounting English: Real-World Workbook <span aria-hidden="true">→</span></a>
<a href="/workbooks/corporate-loss-prevention-investigation/">📚 Corporate Loss Prevention & Crime Investigation English <span aria-hidden="true">→</span></a>
<a href="/workbooks/subordinating-conjunctions-toefl/">📚 Subordinating Conjunctions: TOEFL & Professional English <span aria-hidden="true">→</span></a><a href="/activities/portuguese-spirits-business-english-voice-lab.html">Portuguese Spirits Business English Voice Lab <span aria-hidden="true">→</span></a><a href="/practice-mistakes">Practice My Mistakes <span aria-hidden="true">→</span></a><a href="/my-progress">My Progress &amp; badges <span aria-hidden="true">→</span></a></div>
          </div>
        </section>

        <section className="final-cta">
          <div className="shell"><p className="eyebrow"><span /> Ready when you are</p><h2>Make English work for you.</h2><p>Book a personalized online lesson and start practicing the English you need in real life.</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Book on Preply <span aria-hidden="true">↗</span></a></div>
        </section>
      </main>
      <Footer textOnly />
    </>
  );
}
