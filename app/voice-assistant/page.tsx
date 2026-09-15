import type { Metadata } from "next";
import VoiceAssistant from "./VoiceAssistant";

export const metadata: Metadata = {
  title: "LCE Buddy — AI English Speaking Practice | Let’s Chat English",
  description:
    "Practice spoken English with LCE Buddy, the interactive Let’s Chat English voice coach. Improve conversation, pronunciation, listening, vocabulary, and confidence.",
  keywords: [
    "English speaking practice",
    "AI English speaking practice",
    "English conversation practice",
    "AI English conversation",
    "spoken English practice",
    "English pronunciation practice",
    "American English practice",
    "English speaking assistant",
    "English conversation assistant",
    "practice English speaking online",
    "English listening and speaking",
    "English fluency practice",
    "English speaking for adults",
    "ESL speaking practice",
    "online English conversation practice"
  ],
  alternates: {
    canonical: "https://letschatenglish.net/voice-assistant/"
  },
  openGraph: {
    title: "LCE Buddy — AI English Speaking Practice | Let’s Chat English",
    description:
      "Practice English conversation, pronunciation, listening, and spoken communication with LCE Buddy.",
    url: "https://letschatenglish.net/voice-assistant/",
    siteName: "Let’s Chat English",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "LCE Buddy — AI English Speaking Practice | Let’s Chat English",
    description:
      "Interactive English conversation, pronunciation, listening, and speaking practice."
  }
};

export default function VoiceAssistantPage() {
  return <main className="voice-assistant-page">
    <a className="voice-page-back" href="/games">← Return to Games</a>
    <VoiceAssistant pageMode />
  </main>;
}
