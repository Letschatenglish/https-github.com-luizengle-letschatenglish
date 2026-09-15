"use client";

import { useEffect, useState } from "react";

type User = {
  id: string;
  username: string;
};

export function AccountNav({
  locale = "en",
}: {
  locale?: "en" | "pt-BR";
}) {
  const portuguese = locale === "pt-BR";
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (data.loggedIn && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function logout(switchUser = false) {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      window.location.href = switchUser ? "/login" : "/";
    }
  }

  if (loading) return null;

  if (!user) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <a
          href="/login"
          style={{
            textDecoration: "none",
            color: "#0b2a63",
            fontWeight: 800,
            padding: "9px 13px",
            borderRadius: "12px",
            border: "1px solid #d5deeb",
            background: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          👤 {portuguese ? "Entrar" : "Log in"}
        </a>

        <a
          href="/create-account"
          style={{
            textDecoration: "none",
            color: "#fff",
            fontWeight: 800,
            padding: "9px 13px",
            borderRadius: "12px",
            background: "#d7193f",
            whiteSpace: "nowrap",
          }}
        >
          {portuguese ? "Criar conta" : "Create account"}
        </a>
      </div>
    );
  }

  return (
    <details style={{ position: "relative" }}>
      <summary
        style={{
          listStyle: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "9px 14px",
          borderRadius: "999px",
          background: "#f3f6fb",
          border: "1px solid #d5deeb",
          color: "#0b2a63",
          fontWeight: 900,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: "30px",
            height: "30px",
            display: "grid",
            placeItems: "center",
            borderRadius: "50%",
            background: "#0b2a63",
            color: "#fff",
            fontSize: "14px",
          }}
        >
          👤
        </span>

        {user.username}
        <span style={{ fontSize: "12px", opacity: 0.7 }}>▼</span>
      </summary>

      <div
        style={{
          position: "absolute",
          right: 0,
          top: "calc(100% + 10px)",
          zIndex: 1000,
          width: "220px",
          background: "#fff",
          border: "1px solid #d5deeb",
          borderRadius: "16px",
          boxShadow: "0 16px 40px rgba(15, 35, 70, 0.18)",
          padding: "10px",
        }}
      >
        <div
          style={{
            padding: "9px 10px 12px",
            borderBottom: "1px solid #e7edf5",
            marginBottom: "6px",
          }}
        >
          <strong style={{ color: "#0b2a63" }}>👤 {user.username}</strong>
          <div
            style={{
              marginTop: "4px",
              fontSize: "12px",
              color: "#578064",
            }}
          >
            ☁️ {portuguese ? "Progresso salvo" : "Progress saved"}
          </div>
        </div>

        <a
          href="/my-progress"
          style={menuItemStyle}
        >
          📊 {portuguese ? "Meu progresso" : "My Progress"}
        </a>

        <a
          href="/daily-challenge"
          style={menuItemStyle}
        >
          ⚡ {portuguese ? "Desafio Diário" : "Daily Challenge"}
        </a>

        <a
          href="/activities/my-vocabulary-flashcards.html"
          style={menuItemStyle}
        >
          🧠 {portuguese ? "Meu Vocabulário" : "My Vocabulary"}
        </a>

        <button
          type="button"
          onClick={() => logout(true)}
          style={buttonItemStyle}
        >
          🔄 {portuguese ? "Trocar usuário" : "Switch user"}
        </button>

        <button
          type="button"
          onClick={() => logout(false)}
          style={{
            ...buttonItemStyle,
            color: "#b4232f",
          }}
        >
          ↪ {portuguese ? "Sair" : "Log out"}
        </button>

        <div
          style={{
            marginTop: "7px",
            padding: "8px 9px",
            borderRadius: "9px",
            background: "#fff8e7",
            color: "#6b5525",
            fontSize: "11px",
            lineHeight: 1.35,
          }}
        >
          🔐 {portuguese
            ? "Computador compartilhado? Saia quando terminar."
            : "Shared computer? Log out when finished."}
        </div>
      </div>
    </details>
  );
}

const menuItemStyle = {
  display: "block",
  textDecoration: "none",
  color: "#172b4d",
  fontWeight: 750,
  padding: "10px",
  borderRadius: "9px",
} as const;

const buttonItemStyle = {
  display: "block",
  width: "100%",
  border: 0,
  background: "transparent",
  textAlign: "left",
  color: "#172b4d",
  fontWeight: 750,
  fontFamily: "inherit",
  fontSize: "inherit",
  padding: "10px",
  borderRadius: "9px",
  cursor: "pointer",
} as const;
