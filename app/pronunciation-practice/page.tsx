import type { Metadata } from "next";
import { PRONUNCIATION_PROMPTS } from "../../lib/audio-practice";
import { Footer, Header } from "../site-chrome";
import PronunciationPractice from "./PronunciationPractice";

export const metadata: Metadata = { title: "American English Pronunciation Practice | Let’s Chat English", description: "Listen, record, replay, and improve useful American-English phrases with clear stress and pronunciation guidance.", alternates: { canonical: "https://letschatenglish.net/pronunciation-practice/" } };

export default function PronunciationPracticePage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main"><PronunciationPractice prompts={PRONUNCIATION_PROMPTS.map((prompt) => ({ ...prompt }))} /></main><Footer /></>;
}
