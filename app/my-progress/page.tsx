import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import ProgressDashboard from "./ProgressDashboard";

export const metadata: Metadata = {
  title: "My English Progress | Let’s Chat English",
  description: "See your English challenge scores, streak, topic accuracy, badges, and practice progress.",
  robots: { index: false, follow: true },
};

export default function MyProgressPage() {
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main">
    <section className="learning-hero"><div className="shell"><p className="eyebrow"><span /> Your learning journey</p><h1>My <em>Progress.</em></h1><p>See what you have achieved, discover where to focus, and keep your English moving forward.</p></div></section>
    <ProgressDashboard />
  </main><Footer /></>;
}
