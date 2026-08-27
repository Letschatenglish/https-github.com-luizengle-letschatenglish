import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import DailyChallenge from "./DailyChallenge";

export const metadata: Metadata = {
  title: "Daily English Challenge & Leaderboard | Let’s Chat English",
  description: "Complete five practical English questions each day from a 700-question pool, build your streak, earn points, and join the Let’s Chat English leaderboard.",
  alternates: { canonical: "https://letschatenglish.net/daily-challenge/" },
};

export default function DailyChallengePage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="challenge-hero"><div className="shell challenge-hero-grid"><div><p className="eyebrow"><span /> A little English every day</p><h1>Daily English <em>Challenge.</em></h1><p>Answer five practical questions from a 700-question pool, earn up to 100 points, build your streak, and see your place in the community ranking.</p><div className="challenge-badges"><span>5 questions</span><span>700-question pool</span><span>No repeats before the full cycle</span></div></div><aside><strong>How it works</strong><ol><li>Choose a nickname.</li><li>Answer all five questions.</li><li>Submit once and join the ranking.</li></ol><small>No email or real name required.</small><a className="text-link" href="/my-progress">See my progress →</a></aside></div></section>
    <DailyChallenge />
  </main><Footer /></>;
}
