"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useState } from "react";
import { getDeviceId } from "../lib/device-id";

type Progress = {
  hasProfile: boolean;
  nickname?: string;
  summary?: {
    daysPlayed: number;
    totalPoints: number;
    bestScore: number;
    streak: number;
    accuracy: number;
    openMistakes: number;
    resolvedMistakes: number;
  };
  topics?: {
    topic: string;
    total: number;
    correct: number;
    accuracy: number;
  }[];
  recent?: { date: string; score: number }[];
};

type Activity = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: string;
  area: string;
};

const ACTIVITIES: Activity[] = [
  {
    id: "daily",
    title: "Daily Challenge",
    description: "Keep your streak moving with today's English challenge.",
    href: "/daily-challenge",
    icon: "🔥",
    area: "Daily practice",
  },
  {
    id: "mistakes",
    title: "Practice My Mistakes",
    description: "Review questions you missed and turn them into strengths.",
    href: "/practice-mistakes",
    icon: "🧠",
    area: "Review",
  },
  {
    id: "interview",
    title: "Interview Simulator",
    description: "Practice realistic interviews for your exact position.",
    href: "/activities/job-interview-speaking-practice",
    icon: "💼",
    area: "Speaking",
  },
  {
    id: "it-meeting",
    title: "IT Meeting Simulator",
    description: "Handle realistic workplace problems for any IT role.",
    href: "/activities/it-meeting-simulator.html",
    icon: "💻",
    area: "Professional English",
  },
  {
    id: "reading",
    title: "Reading Practice",
    description: "Build comprehension, vocabulary, and confidence.",
    href: "/exercises",
    icon: "📖",
    area: "Reading",
  },
  {
    id: "vocabulary",
    title: "My Vocabulary",
    description: "Review your saved words with personal flashcards.",
    href: "/activities/my-vocabulary-flashcards.html",
    icon: "📚",
    area: "Vocabulary",
  },
  {
    id: "pronunciation",
    title: "Pronunciation Practice",
    description: "Listen, repeat, and improve spoken clarity.",
    href: "/pronunciation-practice",
    icon: "🎙️",
    area: "Pronunciation",
  },
  {
    id: "learning-hubs",
    title: "Learning Hubs",
    description: "Explore English for Engineering, Medical, Travel, Business, IT, Logistics, and more.",
    href: "/learning-hubs/",
    icon: "🧭",
    area: "Specialist English",
  },
  {
    id: "academy",
    title: "Let's Chat English Academy",
    description: "Open the full installable learning experience.",
    href: "/academy/",
    icon: "🎓",
    area: "Academy",
  },
];

const FAVORITES_KEY = "lceHomeFavoritesV1";
const RECENT_KEY = "lceHomeRecentV1";
const CONTINUE_KEY = "lceHomeContinueV1";

function readStringArray(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default function HomeStudentDashboard() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [continueId, setContinueId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFavorites(readStringArray(FAVORITES_KEY));
    setRecentIds(readStringArray(RECENT_KEY).slice(0, 4));

    try {
      setContinueId(localStorage.getItem(CONTINUE_KEY) || "");
    } catch {
      /* storage may be unavailable */
    }

    const deviceId = getDeviceId();

    fetch("/api/account-progress", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) return response.json();

        if (response.status !== 401) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || "Progress could not load.");
        }

        if (!deviceId) return { hasProfile: false };

        const legacyResponse = await fetch("/api/learning-progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId }),
        });

        const data = await legacyResponse.json();

        if (!legacyResponse.ok) {
          throw new Error(data.error || "Progress could not load.");
        }

        return data;
      })
      .then(setProgress)
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : "Progress could not load.")
      );
  }, []);

  const activityById = useMemo(
    () => new Map(ACTIVITIES.map((activity) => [activity.id, activity])),
    []
  );

  const continueActivity =
    activityById.get(continueId) ||
    (progress?.summary?.openMistakes
      ? activityById.get("mistakes")
      : activityById.get("daily"));

  const recommendation = useMemo(() => {
    if (progress?.summary?.openMistakes) {
      return {
        ...activityById.get("mistakes")!,
        reason: `${progress.summary.openMistakes} mistake${
          progress.summary.openMistakes === 1 ? "" : "s"
        } ready to review.`,
      };
    }

    const weakest = [...(progress?.topics || [])]
      .filter((topic) => topic.total > 0)
      .sort((a, b) => a.accuracy - b.accuracy)[0];

    if (weakest && weakest.accuracy < 75) {
      const topic = weakest.topic.toLowerCase();

      let activityId = "mistakes";

      if (topic.includes("pronunciation") || topic.includes("speaking")) {
        activityId = "pronunciation";
      } else if (topic.includes("reading")) {
        activityId = "reading";
      } else if (
        topic.includes("business") ||
        topic.includes("meeting") ||
        topic.includes("technology") ||
        topic.includes("it ")
      ) {
        activityId = "it-meeting";
      } else if (
        topic.includes("conversation") ||
        topic.includes("interview") ||
        topic.includes("communication")
      ) {
        activityId = "interview";
      } else if (topic.includes("vocabulary")) {
        activityId = "vocabulary";
      } else if (
        topic.includes("grammar") ||
        topic.includes("mistake")
      ) {
        activityId = "mistakes";
      }

      return {
        ...activityById.get(activityId)!,
        reason: `${weakest.topic} is currently your biggest opportunity at ${weakest.accuracy}% accuracy.`,
      };
    }

    if ((progress?.summary?.streak || 0) > 0) {
      return {
        ...activityById.get("daily")!,
        reason: `Keep your ${progress?.summary?.streak}-day streak alive.`,
      };
    }

    return {
      ...activityById.get("academy")!,
      reason: "Explore the Academy and choose your next learning path.",
    };
  }, [activityById, progress]);

  const recentActivities = recentIds
    .map((id) => activityById.get(id))
    .filter((activity): activity is Activity => Boolean(activity));

  const favoriteActivities = favorites
    .map((id) => activityById.get(id))
    .filter((activity): activity is Activity => Boolean(activity));

  function visit(activity: Activity) {
    try {
      const nextRecent = [
        activity.id,
        ...readStringArray(RECENT_KEY).filter((id) => id !== activity.id),
      ].slice(0, 4);

      localStorage.setItem(RECENT_KEY, JSON.stringify(nextRecent));
      localStorage.setItem(CONTINUE_KEY, activity.id);
    } catch {
      /* keep navigation working */
    }

    window.location.href = activity.href;
  }

  function toggleFavorite(activity: Activity) {
    const next = favorites.includes(activity.id)
      ? favorites.filter((id) => id !== activity.id)
      : [activity.id, ...favorites].slice(0, 8);

    setFavorites(next);

    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      /* favorites remain usable for this visit */
    }
  }

  const totalPoints = progress?.summary?.totalPoints || 0;
  const accuracy = progress?.summary?.accuracy || 0;

  const path = [
    { level: "A2", label: "Everyday foundations", active: true },
    { level: "B1", label: "Independent communication", active: totalPoints >= 100 || accuracy >= 60 },
    { level: "B2", label: "Professional confidence", active: totalPoints >= 300 || accuracy >= 75 },
    { level: "C1", label: "Advanced expression", active: totalPoints >= 700 || accuracy >= 88 },
  ];

  return (
    <section className="section home-dashboard-section" aria-labelledby="student-dashboard-title">
      <div className="shell home-dashboard">
        <div className="home-dashboard-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span /> Your English today</p>
            <h2 id="student-dashboard-title">
              {progress?.nickname ? <>Welcome back, <em>{progress.nickname}.</em></> : <>Keep your English <em>moving.</em></>}
            </h2>
            <p>Your practice, progress, and best next step in one place.</p>
          </div>
          <a className="button button-secondary" href="/my-progress">See full progress →</a>
        </div>

        {error ? <p className="home-dashboard-note">{error}</p> : null}

        <div className="home-dashboard-stats">
          <article><span>🔥</span><strong>{progress?.summary?.streak ?? "—"}</strong><small>day streak</small></article>
          <article><span>⭐</span><strong>{progress?.summary?.totalPoints ?? "—"}</strong><small>points</small></article>
          <article><span>🎯</span><strong>{progress?.summary ? `${progress.summary.accuracy}%` : "—"}</strong><small>accuracy</small></article>
          <article><span>🧠</span><strong>{progress?.summary?.openMistakes ?? "—"}</strong><small>to review</small></article>
        </div>

        <div className="home-dashboard-grid">
          <article className="home-dashboard-card home-dashboard-primary">
            <p className="home-dashboard-kicker">▶ Continue learning</p>
            <span className="home-dashboard-icon">{continueActivity?.icon}</span>
            <h3>{continueActivity?.title || "Daily Challenge"}</h3>
            <p>{continueActivity?.description}</p>
            {continueActivity ? (
              <button className="button" type="button" onClick={() => visit(continueActivity)}>
                Continue →
              </button>
            ) : null}
          </article>

          <article className="home-dashboard-card">
            <p className="home-dashboard-kicker">✨ Recommended next</p>
            <span className="home-dashboard-icon">{recommendation.icon}</span>
            <h3>{recommendation.title}</h3>
            <p>{recommendation.reason}</p>
            <button className="button button-secondary" type="button" onClick={() => visit(recommendation)}>
              Practice this →
            </button>
          </article>

          <article className="home-dashboard-card home-dashboard-daily">
            <p className="home-dashboard-kicker">🔥 Today</p>
            <h3>Daily Challenge</h3>
            <p>A short challenge keeps your streak and learning rhythm alive.</p>
            <button className="button button-secondary" type="button" onClick={() => visit(activityById.get("daily")!)}>
              Start today’s challenge →
            </button>
          </article>
        </div>

        <article className="home-dashboard-card home-learning-path">
          <div className="home-dashboard-card-heading">
            <div>
              <p className="home-dashboard-kicker">🎯 My Learning Path</p>
              <h3>From foundations to advanced communication</h3>
            </div>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => visit(recommendation)}
            >
              Next: {recommendation.title} →
            </button>
          </div>

          <div className="home-learning-path-track">
            {path.map((step) => (
              <div className={step.active ? "path-step path-step-active" : "path-step"} key={step.level}>
                <span>{step.active ? "✓" : "○"}</span>
                <strong>{step.level}</strong>
                <small>{step.label}</small>
              </div>
            ))}
          </div>

          <p className="home-dashboard-note">
            <strong>Suggested next step:</strong> {recommendation.reason} This learning path is based on your activity and is not an official CEFR assessment.
          </p>
        </article>

        <div className="home-dashboard-grid home-dashboard-lists">
          <article className="home-dashboard-card">
            <div className="home-dashboard-card-heading">
              <h3>Recently opened</h3>
              <span>🕘</span>
            </div>

            {recentActivities.length ? (
              <div className="home-dashboard-links">
                {recentActivities.map((activity) => (
                  <button type="button" key={activity.id} onClick={() => visit(activity)}>
                    <span>{activity.icon}</span>
                    <span><strong>{activity.title}</strong><small>{activity.area}</small></span>
                    <b>→</b>
                  </button>
                ))}
              </div>
            ) : (
              <p className="home-dashboard-note">
                Activities you open from this dashboard will appear here.
              </p>
            )}
          </article>

          <article className="home-dashboard-card">
            <div className="home-dashboard-card-heading">
              <h3>Favorites</h3>
              <span>⭐</span>
            </div>

            {favoriteActivities.length ? (
              <div className="home-dashboard-links">
                {favoriteActivities.map((activity) => (
                  <button type="button" key={activity.id} onClick={() => visit(activity)}>
                    <span>{activity.icon}</span>
                    <span><strong>{activity.title}</strong><small>{activity.area}</small></span>
                    <b>→</b>
                  </button>
                ))}
              </div>
            ) : (
              <p className="home-dashboard-note">
                Save your favorite activities below for one-tap access.
              </p>
            )}
          </article>
        </div>

        <div className="home-dashboard-library">
          <div className="home-dashboard-card-heading">
            <div>
              <p className="home-dashboard-kicker">Quick practice</p>
              <h3>Choose what you need today</h3>
            </div>
          </div>

          <div className="home-dashboard-activity-grid">
            {ACTIVITIES.map((activity) => {
              const favorite = favorites.includes(activity.id);

              return (
                <article key={activity.id}>
                  <button
                    className="home-dashboard-favorite"
                    type="button"
                    aria-label={`${favorite ? "Remove" : "Add"} ${activity.title} ${favorite ? "from" : "to"} favorites`}
                    onClick={() => toggleFavorite(activity)}
                  >
                    {favorite ? "★" : "☆"}
                  </button>
                  <button className="home-dashboard-activity" type="button" onClick={() => visit(activity)}>
                    <span>{activity.icon}</span>
                    <strong>{activity.title}</strong>
                    <small>{activity.description}</small>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
