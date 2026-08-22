/* eslint-disable @next/next/no-html-link-for-pages */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer, Header, PLACEMENT_TEST_URL, PREPLY_URL } from "../site-chrome";
import { locations, services } from "../site-data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...services, ...locations, { slug: "resources" }].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  const location = locations.find((item) => item.slug === slug);
  if (slug === "english-lessons-brazil") {
    const url = "https://letschatenglish.net/english-lessons-brazil/";
    const description = "Aulas de inglês online personalizadas para profissionais brasileiros: reuniões, entrevistas, viagens, pronúncia e conversação com Luiz.";
    return {
      title: "Aulas de Inglês Online para Profissionais | Let’s Chat English",
      description,
      alternates: { canonical: url, languages: { "pt-BR": url, "x-default": "https://letschatenglish.net/" } },
      openGraph: { title: "Aulas de Inglês Online para Profissionais | Let’s Chat English", description, locale: "pt_BR", url, images: [{ url: "/og.png", width: 1731, height: 909, alt: "Let’s Chat English — aulas de inglês online para profissionais" }] },
      twitter: { card: "summary_large_image", title: "Aulas de Inglês Online para Profissionais | Let’s Chat English", description, images: ["/og.png"] },
    };
  }
  if (service) return { title: `${service.title} Lessons Online | Let’s Chat English`, description: `${service.short} Personalized online English coaching with Luiz.` };
  if (location) return { title: `${location.title} | Let’s Chat English`, description: location.intro };
  if (slug === "resources") return { title: "English Learning Resources | Let’s Chat English", description: "Practical English activities, PDFs, and worksheets for vocabulary, speaking, and confidence." };
  return {};
}

export default async function ContentPage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  const location = locations.find((item) => item.slug === slug);
  if (slug === "resources") return <ResourcesPage />;
  if (!service && !location) notFound();
  if (slug === "english-lessons-brazil") return <BrazilPage />;
  const title = service?.title ?? location!.title;
  const intro = service?.short ?? location!.intro;
  const points: readonly string[] = service?.focus ?? location!.points;
  const eyebrow = location?.eyebrow ?? "Personalized online English coaching";

  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="inner-hero"><div className="shell inner-hero-grid"><div><p className="eyebrow"><span /> {eyebrow}</p><h1>{title}</h1><p>{intro}</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Book a lesson on Preply <span aria-hidden="true">↗</span></a></div><aside><strong>Practical. Personal. Supportive.</strong><p>Lessons use the Let’s Chat English 5C Method: Conversation, Confidence, Clarity, Context, and Connection.</p></aside></div></section>
    <section className="section detail-section"><div className="shell detail-grid"><div><p className="eyebrow eyebrow-dark"><span /> What we can work on</p><h2>Practice for the moments that <em>matter.</em></h2><p>Your lesson plan is shaped around your current level, priorities, and real communication situations.</p></div><ul>{points.map((point) => <li key={point}><span aria-hidden="true">✓</span>{point}</li>)}</ul></div></section>
    <section className="related-section"><div className="shell"><p>Explore other coaching options:</p><div>{services.filter((item) => item.slug !== slug).slice(0, 4).map((item) => <a href={`/${item.slug}`} key={item.slug}>{item.title} →</a>)}</div></div></section>
    <section className="final-cta"><div className="shell"><p className="eyebrow"><span /> Your next step</p><h2>Practice English with a clear purpose.</h2><p>Book a personalized online lesson with Luiz.</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">View availability on Preply <span aria-hidden="true">↗</span></a></div></section>
  </main><Footer /></>;
}

function BrazilPage() {
  const brazil = locations.find((item) => item.slug === "english-lessons-brazil")!;
  const related = [
    ["Inglês para negócios", "/business-english"],
    ["Inglês para profissionais", "/english-for-professionals"],
    ["Inglês para gestores", "/english-for-managers"],
    ["Inglês para engenheiros", "/english-for-engineers"],
  ];
  return <><a className="skip-link" href="#main">Ir para o conteúdo principal</a><Header locale="pt-BR" /><main id="main" lang="pt-BR">
    <section className="inner-hero"><div className="shell inner-hero-grid"><div><p className="eyebrow"><span /> {brazil.eyebrow}</p><h1>{brazil.title}</h1><p>{brazil.intro}</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Agendar uma aula na Preply <span aria-hidden="true">↗</span></a></div><aside><strong>Prático. Personalizado. Acolhedor.</strong><p>As aulas usam o Método 5C da Let’s Chat English: Conversação, Confiança, Clareza, Contexto e Conexão.</p></aside></div></section>
    <section className="section detail-section"><div className="shell detail-grid"><div><p className="eyebrow eyebrow-dark"><span /> O que podemos praticar</p><h2>Inglês para os momentos que <em>realmente importam.</em></h2><p>Seu plano de aulas é desenvolvido de acordo com seu nível atual, seus objetivos e as situações reais em que você precisa se comunicar.</p></div><ul>{brazil.points.map((point) => <li key={point}><span aria-hidden="true">✓</span>{point}</li>)}</ul></div></section>
    <section className="related-section"><div className="shell"><p>Conheça outras opções de aulas:</p><div>{related.map(([label, href]) => <a href={href} key={href}>{label} →</a>)}</div></div></section>
    <section className="final-cta"><div className="shell"><p className="eyebrow"><span /> Seu próximo passo</p><h2>Use o inglês com confiança e propósito.</h2><p>Agende uma aula de inglês online personalizada com Luiz.</p><a className="button" href={PREPLY_URL} target="_blank" rel="noopener noreferrer">Ver horários disponíveis na Preply <span aria-hidden="true">↗</span></a></div></section>
  </main><Footer locale="pt-BR" /></>;
}

function ResourcesPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main"><section className="inner-hero"><div className="shell inner-hero-grid"><div><p className="eyebrow"><span /> Learn between lessons</p><h1>English Learning Resources</h1><p>Check your current level, practise online, and download printable materials to build vocabulary, fluency, and confidence.</p></div><aside><strong>Start with your level</strong><p>The placement test gives students a useful starting point before choosing lessons and practice activities.</p></aside></div></section><section className="section detail-section"><div className="shell resource-page-grid resource-page-grid-three"><a href={PLACEMENT_TEST_URL} target="_blank" rel="noopener noreferrer"><span>Check your level</span><h2>English Placement Test</h2><p>Complete an online assessment to understand your current English level before lessons.</p><strong>Take the placement test ↗</strong></a><a href="/exercises"><span>Interactive practice</span><h2>Activities</h2><p>Immediate-feedback exercises for vocabulary, grammar, pronunciation, and speaking preparation.</p><strong>Open activities →</strong></a><a href="/pdfs"><span>Print and study</span><h2>PDFs &amp; Worksheets</h2><p>Choose from nine printable resources with 170 pages of English practice.</p><strong>Open the PDF library →</strong></a></div></section><section className="related-section"><div className="shell"><p>Connect practice to a goal:</p><div>{services.slice(0, 5).map((item) => <a href={`/${item.slug}`} key={item.slug}>{item.title} →</a>)}</div></div></section></main><Footer /></>;
}
