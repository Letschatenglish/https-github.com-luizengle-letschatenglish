import { AccountNav } from "./AccountNav";
/* eslint-disable @next/next/no-html-link-for-pages */
import { PageBackButton } from "./page-back-button";
import ThemeToggle from "./theme-toggle";

export const PREPLY_URL = "https://preply.com/en/tutor/6545992";
export const PLACEMENT_TEST_URL = "https://student.eslflix.com/placement-test/?token=1ae1f3c7";

const navLinks = [
  ["Learn", "/academy/"],
  ["Practice", "/exercises"],
  ["Hubs", "/learning-hubs/"],
  ["Simulators", "/simulators"],
  ["Games", "/games"],
  ["Progress", "/my-progress"],
];

const navLinksPt = [
  ["Aprender", "/academy/"],
  ["Prática", "/exercises"],
  ["Centros de estudo", "/learning-hubs/"],
  ["Simuladores", "/simulators"],
  ["Jogos", "/games"],
  ["Meu progresso", "/my-progress"],
];

export function Header({ locale = "en" }: { locale?: "en" | "pt-BR" }) {
  const portuguese = locale === "pt-BR";
  const links = portuguese ? navLinksPt : navLinks;
  return <header className="site-header">
    <PageBackButton label={portuguese ? "Página anterior" : "Previous page"} />
    <div className="top-note">{portuguese ? "Aulas de inglês personalizadas · Brasil e mundo" : <>Personalized online English coaching · Brazil &amp; worldwide</>}</div>
    <div className="nav-wrap shell">
      <a className="brand" href="/" aria-label={portuguese ? "Página inicial da Let’s Chat English" : "Let’s Chat English home"}><img src="/lets-chat-english-logo.jpg" alt={portuguese ? "Logo da Let’s Chat English com as bandeiras do Brasil e dos Estados Unidos" : "Let’s Chat English logo with Brazilian and United States flags"} width="1086" height="724" /></a>
      <nav className="desktop-nav" aria-label={portuguese ? "Navegação principal" : "Primary navigation"}>{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
      <div className="header-actions"><AccountNav locale={locale} /><LanguageSwitcher portuguese={portuguese} /><ThemeToggle locale={locale} /><a className="button button-small" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">{portuguese ? "Agendar aula" : "Book a class"}</a></div>
      <div className="mobile-theme-toggle"><ThemeToggle locale={locale} /></div>
      <details className="mobile-nav"><summary aria-label={portuguese ? "Abrir menu de navegação" : "Open navigation menu"}><span /><span /><span /></summary><nav aria-label={portuguese ? "Navegação para celular" : "Mobile navigation"}><AccountNav locale={locale} /><LanguageSwitcher portuguese={portuguese} mobile /><ThemeToggle locale={locale} mobile />{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}<a href="/daily-challenge">{portuguese ? "Desafio Diário" : "Daily Challenge"}</a><a href="/activities/my-vocabulary-flashcards.html">{portuguese ? "Meu Vocabulário" : "My Vocabulary"}</a><a href={PREPLY_URL} target="_blank" rel="noopener noreferrer">{portuguese ? "Agendar aula" : "Book a class"}</a></nav></details>
    </div>
  </header>;
}

function LanguageSwitcher({ portuguese, mobile = false }: { portuguese: boolean; mobile?: boolean }) {
  return <div className={`language-switcher${mobile ? " language-switcher-mobile" : ""}`} aria-label={portuguese ? "Selecionar idioma" : "Choose language"}>
    <a href="/" hrefLang="en" lang="en" aria-current={portuguese ? undefined : "page"} aria-label="View website in English"><span aria-hidden="true">🇺🇸</span><small>EN</small></a>
    <a href="/english-lessons-brazil/" hrefLang="pt-BR" lang="pt-BR" aria-current={portuguese ? "page" : undefined} aria-label="Ver site em português"><span aria-hidden="true">🇧🇷</span><small>PT</small></a>
  </div>;
}

export function Footer({ locale = "en", textOnly = false }: { locale?: "en" | "pt-BR"; textOnly?: boolean }) {
  const portuguese = locale === "pt-BR";
  return <footer className="footer"><div className="shell footer-main"><a className="brand brand-footer" href="/">{!textOnly && <img src="/lets-chat-english-logo.jpg" alt="" width="1086" height="724" />}<span>Let’s Chat <strong>English</strong></span></a><p>{portuguese ? "Inglês prático para a vida real e o sucesso profissional." : "Practical English for real life and professional success."}</p><div className="footer-links"><a href="/academy/">{portuguese ? "Academia" : "Academy"}</a><a href="/daily-challenge">{portuguese ? "Desafio Diário" : "Daily Challenge"}</a><a href="/exercises">{portuguese ? "Prática" : "Practice"}</a><a href="/simulators">{portuguese ? "Simuladores" : "Simulators"}</a><a href="/games">{portuguese ? "Jogos" : "Games"}</a><a href="/nfl-pickem">{portuguese ? "Palpites NFL" : "NFL Pick'em"}</a><a href="/resources">{portuguese ? "Recursos" : "Resources"}</a><a href={PREPLY_URL} target="_blank" rel="noopener noreferrer">{portuguese ? "Perfil na Preply" : "Preply profile"}</a></div></div><div className="shell footer-bottom"><span>© 2026 Let’s Chat English</span><span>Vamos bater papo em inglês!</span></div><div className="shell footer-attribution"><span>{portuguese ? "Fontes do dicionário: " : "Dictionary sources: "}</span><a href="https://en-word.net/" target="_blank" rel="noopener noreferrer">Open English WordNet</a><span> (CC BY 4.0, based on Princeton WordNet) · </span><a href="https://github.com/WithEnglishWeCan/generated-english-phrasal-verbs" target="_blank" rel="noopener noreferrer">WithEnglishWeCan phrasal verbs</a><span> (MIT)</span></div></footer>;
}
