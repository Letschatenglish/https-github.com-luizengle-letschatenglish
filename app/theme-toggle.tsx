"use client";

import { useEffect, useState } from "react";

export const LCE_THEME_KEY = "lce-theme-v1";

export default function ThemeToggle({
  locale = "en",
  mobile = false,
}: {
  locale?: "en" | "pt-BR";
  mobile?: boolean;
}) {
  const portuguese = locale === "pt-BR";
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme === "dark");
    sync();
    window.addEventListener("lce-theme-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lce-theme-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(LCE_THEME_KEY, next);
    } catch {}
    window.dispatchEvent(new Event("lce-theme-change"));
  }

  const label = dark
    ? portuguese ? "Modo claro" : "Light mode"
    : portuguese ? "Modo escuro" : "Dark mode";

  return (
    <button
      className={`site-theme-toggle${mobile ? " site-theme-toggle-mobile" : ""}`}
      type="button"
      aria-label={label}
      aria-pressed={dark}
      onClick={toggle}
    >
      <span aria-hidden="true">{dark ? "☀️" : "🌙"}</span>
      <small>{mobile ? label : dark ? "Light" : "Dark"}</small>
    </button>
  );
}
