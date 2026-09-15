"use client";

import { useEffect } from "react";

export default function JeopardyBridge() {
  useEffect(() => {
    const base =
      "https://" +
      "lets-chat-english-jeopardy.lets-chatenglish.chatgpt.site/";

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((data) => {
        const username =
          data?.loggedIn && data?.user?.username
            ? String(data.user.username).trim()
            : "";

        window.location.replace(
          username
            ? base + "#player=" + encodeURIComponent(username)
            : base
        );
      })
      .catch(() => {
        window.location.replace(base);
      });
  }, []);

  return (
    <main style={{ padding: "48px 24px", textAlign: "center" }}>
      <h1>Opening Jeopardy…</h1>
      <p>Your signed-in nickname will be added automatically.</p>
      <p><a href="/games">← Return to Games</a></p>
    </main>
  );
}
