import { StructuredData } from "./StructuredData";
import type { Metadata } from "next";
import GlobalVoiceAssistant from "./voice-assistant/GlobalVoiceAssistant";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://letschatenglish.net"),
  title: { default: "Online English Coach for Professionals | Let’s Chat English", template: "%s" },
  description: "Personalized online English coaching for work, meetings, interviews, travel, and international communication.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png", sizes: "192x192" }],
    shortcut: "/favicon.png",
    apple: [{ url: "/favicon.png", type: "image/png", sizes: "192x192" }],
  },
  openGraph: { title: "Online English Coach for Professionals | Let’s Chat English", description: "Speak English confidently at work and around the world.", type: "website", locale: "en_US", images: [{ url: "/og.png", width: 1731, height: 909, alt: "Let’s Chat English — Speak English confidently at work and around the world" }] },
  twitter: { card: "summary_large_image", title: "Online English Coach for Professionals | Let’s Chat English", description: "Speak English confidently at work and around the world.", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
        <StructuredData />
      {children}
      <script src="/activities/vocabulary-highlighter.js?v=20260826-4" defer />
      <GlobalVoiceAssistant /></body></html>;
}
