import type { Metadata } from "next";
import { Footer, Header } from "../site-chrome";
import NflPickem from "./NflPickem";

export const metadata: Metadata = {
  title: "NFL Pick'em 2026 | Let’s Chat English",
  description: "Choose weekly NFL winners before kickoff and compete on the shared Let’s Chat English student leaderboard.",
  alternates: { canonical: "https://letschatenglish.net/nfl-pickem/" },
  openGraph: {
    title: "NFL Pick'em 2026 | Let’s Chat English",
    description: "Choose weekly NFL winners before kickoff and compete on the shared student leaderboard.",
    images: [],
  },
  twitter: {
    title: "NFL Pick'em 2026 | Let’s Chat English",
    description: "Choose weekly NFL winners before kickoff and compete on the shared student leaderboard.",
    images: [],
  },
};

export default function NflPickemPage() {
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <Header />
    <main id="main"><NflPickem /></main>
    <Footer />
  </>;
}
