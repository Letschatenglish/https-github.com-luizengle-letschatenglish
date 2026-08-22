import type { Metadata } from "next";
import { LISTENING_ITEMS } from "../../lib/audio-practice";
import { Footer, Header } from "../site-chrome";
import ListeningPractice from "./ListeningPractice";

export const metadata: Metadata = { title: "English Listening Practice | Let’s Chat English", description: "Build real-world English listening skills with short American-English audio questions and immediate explanations.", alternates: { canonical: "https://letschatenglish.net/listening-practice/" } };

export default function ListeningPracticePage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main"><ListeningPractice items={LISTENING_ITEMS.map((item) => ({ ...item, options: [...item.options] }))} /></main><Footer /></>;
}
