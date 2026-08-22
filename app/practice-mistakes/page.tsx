import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import MistakePractice from "./MistakePractice";

export const metadata: Metadata = { title: "Practice My English Mistakes | Let’s Chat English", description: "Turn previous Daily Challenge mistakes into personalized English practice.", robots: { index: false, follow: true } };

export default function PracticeMistakesPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="learning-hero"><div className="shell"><p className="eyebrow"><span /> Personalized review</p><h1>Practice My <em>Mistakes.</em></h1><p>Try difficult questions again, understand the answer, and turn every mistake into progress.</p></div></section>
    <MistakePractice />
  </main><Footer /></>;
}
