"use client";

import { useEffect, useRef, useState } from "react";
import { getExerciseProgress } from "../../lib/device-id";

type ContinueItem = {
  slug: string;
  title: string;
  href: string;
  level: string;
  minutes: string;
};

type RecentItem = ContinueItem & {
  best: number;
  attempts: number;
  completedAt: string;
};

export function ContinueLearning({ items }: { items: ContinueItem[] }) {
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const progress = getExerciseProgress();
    const completed = items
      .flatMap((item) => {
        const saved = progress[item.slug];
        return saved ? [{ ...item, ...saved }] : [];
      })
      .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
      .slice(0, 2);

    setRecent(completed);
    setReady(true);
  }, [items]);

  return (
    <section className="continue-learning" aria-labelledby="continue-learning-title">
      <div className="path-heading">
        <div>
          <p className="path-step">Continue</p>
          <h2 id="continue-learning-title">Continue learning</h2>
        </div>
        <p>Your latest completed core exercises appear here on this device.</p>
      </div>

      {recent.length ? (
        <div className="continue-learning-grid">
          {recent.map((item) => (
            <article key={item.slug}>
              <div>
                <span>{item.level}</span>
                <span>{item.minutes}</span>
              </div>
              <h3>{item.title}</h3>
              <p>Best score: {item.best}/5 · {item.attempts} {item.attempts === 1 ? "attempt" : "attempts"}</p>
              <a href={item.href}>Practice again <span aria-hidden="true">→</span></a>
            </article>
          ))}
        </div>
      ) : ready ? (
        <div className="continue-learning-empty">
          <span aria-hidden="true">↗</span>
          <div>
            <strong>Your next step will appear here.</strong>
            <p>Complete a core exercise and your recent result will appear here automatically.</p>
          </div>
        </div>
      ) : (
        <div className="continue-learning-empty" aria-live="polite">
          <span aria-hidden="true">…</span>
          <div><strong>Checking your Practice progress…</strong></div>
        </div>
      )}
    </section>
  );
}

export function ShowMoreActivities({
  sectionKey,
  total,
  initialCount = 4,
}: {
  sectionKey: string;
  total: number;
  initialCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = wrapperRef.current?.closest<HTMLElement>(".practice-group");
    if (group) group.dataset.expanded = String(expanded);
  }, [expanded]);

  if (total <= initialCount) return null;

  return (
    <div className="practice-show-more" ref={wrapperRef}>
      <button
        type="button"
        aria-controls={`practice-grid-${sectionKey}`}
        aria-expanded={expanded}
        onClick={() => setExpanded((current) => !current)}
      >
        {expanded ? "Show fewer" : `Show all ${total} activities`}
        <span aria-hidden="true">{expanded ? " ↑" : " ↓"}</span>
      </button>
    </div>
  );
}
