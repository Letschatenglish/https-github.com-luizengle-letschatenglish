/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";

export const metadata: Metadata = {
  title: "English PDFs & Worksheets | Let’s Chat English",
  description: "Download free printable English worksheets and workbooks for grammar, vocabulary, irregular verbs, phrasal verbs, and beginner practice.",
};

const printables = [
  { title: "The English Alphabet", level: "Beginner · A0", pages: "1 page", description: "A clear A4 landscape alphabet chart with letter names and writing practice.", href: "/pdfs/lets-chat-english-alphabet-worksheet.pdf" },
  { title: "English Pronouns", level: "Beginner · A1–A2", pages: "4 pages", description: "Practice subject, object, possessive adjective, and possessive pronoun forms.", href: "/pdfs/lets-chat-english-pronouns-worksheet.pdf" },
  { title: "TO vs. FOR", level: "Elementary · A2", pages: "5 pages", description: "Explanations, examples, practice questions, and an answer key.", href: "/pdfs/to-vs-for-esl-activity.pdf" },
  { title: "Comparatives & Superlatives", level: "Elementary · A2", pages: "8 pages", description: "A classroom-ready lesson and activities for -er and -est adjectives.", href: "/pdfs/comparatives-superlatives-er-est.pdf" },
  { title: "Went, Gone & Been", level: "Elementary · A2–B1", pages: "9 pages", description: "Understand and practise these commonly confused past and participle forms.", href: "/pdfs/went-gone-been-worksheet.pdf" },
  { title: "Irregular Verbs Crosswords", level: "Elementary · A2–B1", pages: "30 pages", description: "Fifteen printable crossword puzzles for reviewing irregular past forms.", href: "/pdfs/irregular-verbs-crossword-pack.pdf" },
  { title: "100 Words with the Prefix in-", level: "Intermediate · B1–B2", pages: "5 pages", description: "Build vocabulary through meanings, examples, and focused prefix practice.", href: "/pdfs/prefix-in-vocabulary.pdf" },
  { title: "300 Phrasal Verbs · Units 1–5", level: "Intermediate · B1–B2", pages: "44 pages", description: "The first half of a substantial vocabulary workbook for phrasal verbs 1–150.", href: "/pdfs/phrasal-verbs-workbook-units-1-5.pdf" },
  { title: "300 Phrasal Verbs · Units 6–10", level: "Intermediate · B1–B2", pages: "64 pages", description: "Volume two continues the workbook with phrasal verbs 151–300.", href: "/pdfs/phrasal-verbs-workbook-units-6-10.pdf" },
];

const featuredWorkbooks = [
  {
    title: "Accounting English: Real-World Workbook",
    level: "Professional English · B1–C1",
    pages: "12 units",
    description: "A complete Accounting English workbook with 96 core terms, pronunciation help, workplace readings, dialogues, calculations, writing and speaking practice, plus direct links to 300 interactive accounting scenarios.",
    href: "/workbooks/accounting-english/",
  },
  {
    title: "Corporate Loss Prevention & Crime Investigation English",
    level: "Professional English · B1–C1",
    pages: "12 units",
    description: "A complete corporate loss-prevention and crime-investigation workbook with 96 core terms, workplace readings, investigative dialogues, calculations, writing and speaking practice, plus direct links to 300 evidence-based investigation scenarios.",
    href: "/workbooks/corporate-loss-prevention-investigation/",
  },
  {
    title: "Subordinating Conjunctions: TOEFL & Professional English",
    level: "Academic & Professional English · B1–C1",
    pages: "12 units",
    description: "A complete subordinating-conjunctions workbook with TOEFL reading and writing, complex sentence building, professional meeting dialogues, sentence combining, error correction, speaking practice, quizzes, and connected interactive practice.",
    href: "/workbooks/subordinating-conjunctions-toefl/",
  },
];

export default function PdfLibraryPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="inner-hero"><div className="shell inner-hero-grid"><div><p className="eyebrow"><span /> Print and study</p><h1>Printable PDFs &amp; Worksheets</h1><p>Download practical English worksheets and complete workbooks for use at home, in class, or between lessons.</p><a className="button" href="#printables">Browse all printables ↓</a></div><aside><strong>12 learning resources · 9 PDFs + 3 interactive workbooks</strong><p>Choose a PDF to download or open one of the interactive English workbooks for professional, academic, and TOEFL study. Every resource is free to access.</p></aside></div></section>
    <section className="section detail-section" id="printables"><div className="shell"><div className="section-heading"><p className="eyebrow eyebrow-dark"><span /> Free downloads</p><h2>Choose your <em>practice.</em></h2><p>Start with a one-page beginner worksheet or choose a complete workbook for deeper study.</p></div><div className="pdf-library-grid">{featuredWorkbooks.map((workbook) => <article className="pdf-card" key={workbook.href}><div className="pdf-card-top"><span>WORKBOOK</span><strong>{workbook.pages}</strong></div><p className="pdf-level">{workbook.level}</p><h3>{workbook.title}</h3><p>{workbook.description}</p><a className="button pdf-download" href={workbook.href}>Open Workbook <span aria-hidden="true">→</span></a></article>)}{printables.map((printable, index) => <article className="pdf-card" key={printable.href}><div className="pdf-card-top"><span>PDF {String(index + 1).padStart(2, "0")}</span><strong>{printable.pages}</strong></div><p className="pdf-level">{printable.level}</p><h3>{printable.title}</h3><p>{printable.description}</p><a className="button pdf-download" href={printable.href} target="_blank" rel="noopener noreferrer" download>Download PDF <span aria-hidden="true">↓</span></a></article>)}</div></div></section>
    <section className="related-section"><div className="shell"><p>Prefer interactive practice?</p><div><a href="/exercises">All exercises →</a><a href="/listening-practice">Listening →</a><a href="/pronunciation-practice">Pronunciation →</a></div></div></section>
  </main><Footer /></>;
}
