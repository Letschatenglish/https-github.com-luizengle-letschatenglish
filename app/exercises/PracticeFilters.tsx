"use client";

import { useEffect, useState } from "react";

const LEVELS = ["All", "A0", "A1", "A2", "B1", "B2", "C1", "C2"];

const SECTIONS = [
  ["all", "All skills"],
  ["beginner", "Beginner"],
  ["speaking", "Speaking & Listening"],
  ["grammar", "Grammar & Vocabulary"],
  ["professional", "Business & Professional"],
  ["reading", "Reading"],
  ["exam", "TOEFL & Exams"],
  ["medical", "Medical English"],
  ["more", "More Practice"],
];

export default function PracticeFilters() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All");
  const [section, setSection] = useState("all");

  useEffect(() => {
    const query = search.trim().toLowerCase();

    document
      .querySelectorAll<HTMLElement>(".practice-group")
      .forEach((group) => {
        const groupSection = group.dataset.section || "";
        let visibleCards = 0;

        group
          .querySelectorAll<HTMLElement>(".exercise-card")
          .forEach((card) => {
            const haystack = [
              card.dataset.title,
              card.dataset.topic,
              card.dataset.level,
              card.dataset.description,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

            const cardLevel = (card.dataset.level || "").toUpperCase();

            const matchesSearch = !query || haystack.includes(query);

            const matchesLevel =
              level === "All" ||
              cardLevel.includes(level.toUpperCase());

            const matchesSection =
              section === "all" || groupSection === section;

            const show =
              matchesSearch &&
              matchesLevel &&
              matchesSection;

            card.hidden = !show;

            if (show) visibleCards += 1;
          });

        group.hidden = visibleCards === 0;
      });
  }, [search, level, section]);

  const reset = () => {
    setSearch("");
    setLevel("All");
    setSection("all");
  };

  return (
    <div className="practice-filters">
      <div className="practice-filter-search">
        <label htmlFor="practice-search">Find an activity</label>

        <input
          id="practice-search"
          type="search"
          placeholder="Search speaking, verbs, TOEFL, travel..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="practice-filter-row">
        <label>
          <span>Level</span>

          <select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            {LEVELS.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All levels" : item}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Skill</span>

          <select
            value={section}
            onChange={(event) => setSection(event.target.value)}
          >
            {SECTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <button type="button" onClick={reset}>
          Clear filters
        </button>
      </div>
    </div>
  );
}
