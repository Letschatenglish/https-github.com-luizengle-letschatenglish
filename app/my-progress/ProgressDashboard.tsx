"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useState } from "react";
import { getActivityCorrectionCount } from "../../lib/activity-corrections";
import { LISTENING_SLUG, PRONUNCIATION_SLUG } from "../../lib/audio-practice";
import { getDeviceId, getExerciseProgress } from "../../lib/device-id";

type Progress = {
  hasProfile: boolean;
  nickname?: string;
  summary?: { daysPlayed: number; totalPoints: number; bestScore: number; streak: number; accuracy: number; openMistakes: number; resolvedMistakes: number };
  topics?: { topic: string; total: number; correct: number; accuracy: number }[];
  recent?: { date: string; score: number }[];
  badges?: { id: string; name: string; icon: string; description: string; earned: boolean }[];
};

type NflAwards = { weeklyWins: number[]; weeklyWinner: boolean; seasonChampion: boolean; seasonComplete: boolean };
type LocalGameWins = { vocabulary: number; grammar: number; conversation: number };

function MillionaireBill({ locked = false }: { locked?: boolean }) {
  return <span className={`millionaire-bill${locked ? " millionaire-bill-locked" : ""}`} role="img" aria-label={locked ? "Locked Let’s Chat English one million bill badge" : "Let’s Chat English one million bill badge"}>
    <b>LCE</b><span>LET’S CHAT ENGLISH</span><strong>1 MILLION</strong><i>{locked ? "🔒 WIN TO UNLOCK" : "ENGLISH CHAMPION"}</i>
  </span>;
}

export default function ProgressDashboard() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [practiceCount, setPracticeCount] = useState(0);
  const [activityCorrections, setActivityCorrections] = useState(0);
  const [audioBadges, setAudioBadges] = useState<{ id: string; name: string; icon: string; description: string; earned: boolean }[]>([]);
  const [millionaireWins, setMillionaireWins] = useState(0);
  const [jeopardyWins, setJeopardyWins] = useState(0);
  const [localGameWins, setLocalGameWins] = useState<LocalGameWins>({ vocabulary: 0, grammar: 0, conversation: 0 });
  const [nflAwards, setNflAwards] = useState<NflAwards>({ weeklyWins: [], weeklyWinner: false, seasonChampion: false, seasonComplete: false });
  const [error, setError] = useState("");

  useEffect(() => {
    const practice = getExerciseProgress();
    const completed = Object.values(practice).filter((item) => Number(item.attempts) > 0).length;
    const earnedAudioBadges = [
      { id: "good-listener", name: "Good Listener", icon: "🎧", description: "Complete the listening practice.", earned: Boolean(practice[LISTENING_SLUG]?.attempts) },
      { id: "voice-on", name: "Voice On", icon: "🎙️", description: "Complete the pronunciation practice.", earned: Boolean(practice[PRONUNCIATION_SLUG]?.attempts) },
    ];
    const corrections = getActivityCorrectionCount();
    let savedMillionaireWins = 0;
    let savedJeopardyWins = 0;
    let savedLocalGameWins: LocalGameWins = { vocabulary: 0, grammar: 0, conversation: 0 };
    try {
      savedMillionaireWins = Math.max(0, Number.parseInt(localStorage.getItem("lceEslMillionaireWinsV1") ?? "0", 10) || 0);
      savedLocalGameWins = {
        vocabulary: Math.max(0, Number.parseInt(localStorage.getItem("lceVocabularyBattleWinsV1") ?? "0", 10) || 0),
        grammar: Math.max(0, Number.parseInt(localStorage.getItem("lceGrammarSpeedWinsV1") ?? "0", 10) || 0),
        conversation: Math.max(0, Number.parseInt(localStorage.getItem("lceConversationRouletteWinsV1") ?? "0", 10) || 0),
      };
      const returnedWins = Math.max(0, Number.parseInt(new URLSearchParams(window.location.search).get("jeopardyWins") ?? "0", 10) || 0);
      const storedWins = Math.max(0, Number.parseInt(localStorage.getItem("lceJeopardyWinsV1") ?? "0", 10) || 0);
      savedJeopardyWins = Math.max(returnedWins, storedWins);
      if (savedJeopardyWins > storedWins) localStorage.setItem("lceJeopardyWinsV1", String(savedJeopardyWins));
      if (new URLSearchParams(window.location.search).has("jeopardyWins")) window.history.replaceState(null, "", window.location.pathname);
    } catch {
      savedMillionaireWins = 0;
      savedJeopardyWins = 0;
      savedLocalGameWins = { vocabulary: 0, grammar: 0, conversation: 0 };
    }
    queueMicrotask(() => { setPracticeCount(completed); setActivityCorrections(corrections); setAudioBadges(earnedAudioBadges); setMillionaireWins(savedMillionaireWins); setJeopardyWins(savedJeopardyWins); setLocalGameWins(savedLocalGameWins); });
    const deviceId = getDeviceId();

    fetch("/api/account-progress", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) {
          const data = await response.json();
          setProgress(data);
          return;
        }

        if (response.status !== 401) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error ?? "Progress could not load.");
        }

        if (!deviceId) {
          setProgress({ hasProfile: false });
          return;
        }

        const legacyResponse = await fetch("/api/learning-progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId })
        });

        const legacyData = await legacyResponse.json();

        if (!legacyResponse.ok) {
          throw new Error(legacyData.error ?? "Progress could not load.");
        }

        setProgress(legacyData);
      })
      .catch((reason) =>
        setError(
          reason instanceof Error
            ? reason.message
            : "Progress could not load."
        )
      );
  }, []);

  useEffect(() => {
    if (!progress) return;
    let active = true;
    const profileName = progress.nickname?.trim() || "";
    let nflName = profileName;
    try { nflName = localStorage.getItem("lceNflPickemPlayerNameV1")?.trim() || profileName; } catch { /* browser storage can be unavailable */ }

    if (profileName) {
      fetch(`https://lets-chat-english-jeopardy.lets-chatenglish.chatgpt.site/api/scores?playerName=${encodeURIComponent(profileName)}`, { cache: "no-store" })
        .then((response) => response.json())
        .then((data) => {
          const wins = Math.max(0, Number(data?.player?.wins) || 0);
          if (!active || wins <= 0) return;
          setJeopardyWins((current) => Math.max(current, wins));
          try { localStorage.setItem("lceJeopardyWinsV1", String(wins)); } catch { /* keep the live badge */ }
        })
        .catch(() => undefined);
    }
    if (nflName) {
      fetch(`/api/nfl-pickem?playerName=${encodeURIComponent(nflName)}`, { cache: "no-store" })
        .then((response) => response.json())
        .then((data) => { if (active && Array.isArray(data?.weeklyWins)) setNflAwards(data); })
        .catch(() => undefined);
    }
    return () => { active = false; };
  }, [progress]);

  if (error) return <section className="section learning-section"><div className="shell learning-empty"><strong>Progress is temporarily unavailable.</strong><p>{error}</p></div></section>;
  if (!progress) return <section className="section learning-section"><div className="shell learning-empty" role="status">Preparing your progress…</div></section>;
  if (!progress.hasProfile || !progress.summary) {
    const localBadges = [
      millionaireWins ? { icon: "🏆", name: "ESL Millionaire", detail: `${millionaireWins} ${millionaireWins === 1 ? "win" : "wins"}` } : null,
      jeopardyWins ? { icon: "🏅", name: "Jeopardy Champion", detail: `${jeopardyWins} ${jeopardyWins === 1 ? "win" : "wins"}` } : null,
      localGameWins.vocabulary ? { icon: "🛡️", name: "Word Warrior", detail: `${localGameWins.vocabulary} ${localGameWins.vocabulary === 1 ? "win" : "wins"}` } : null,
      localGameWins.grammar ? { icon: "⚡", name: "Grammar Sprinter", detail: `${localGameWins.grammar} ${localGameWins.grammar === 1 ? "win" : "wins"}` } : null,
      localGameWins.conversation ? { icon: "💬", name: "Conversation Champion", detail: `${localGameWins.conversation} ${localGameWins.conversation === 1 ? "win" : "wins"}` } : null,
      nflAwards.weeklyWinner ? { icon: "🥇", name: "NFL Winner of the Week", detail: `Week ${nflAwards.weeklyWins.join(", ")}` } : null,
      nflAwards.seasonChampion ? { icon: "🏆", name: "NFL Pick'em Champion", detail: "2026 season champion" } : null,
    ].filter(Boolean) as { icon: string; name: string; detail: string }[];
    return <section className="section learning-section"><div className="shell learning-empty"><span aria-hidden="true">{localBadges.length ? "🏆" : "🚀"}</span><h2>{localBadges.length ? "Your game badges are here!" : practiceCount ? `${practiceCount} practice set${practiceCount === 1 ? "" : "s"} completed!` : "Your journey starts with one challenge."}</h2><p>{localBadges.length ? "These game achievements are saved on this device. Complete the Daily Challenge to unlock the full progress dashboard." : practiceCount ? "Your exercise results are saved on this device. Complete the Daily Challenge to unlock the full scores, streaks, and mistake dashboard." : "Complete the Daily Challenge with a nickname. Your progress, badges, and mistakes will appear here on this device."}</p>{localBadges.length ? <div className="badge-grid local-badge-preview">{localBadges.map((badge) => <div className="earned" key={badge.name}>{badge.name === "ESL Millionaire" ? <MillionaireBill /> : <span aria-hidden="true">{badge.icon}</span>}<strong>{badge.name}</strong><small>{badge.detail}</small></div>)}</div> : null}<div className="empty-actions"><a className="button" href="/daily-challenge">Start today’s challenge →</a><a className="button button-secondary" href="/exercises">Keep practicing →</a></div></div></section>;
  }

  const correctedMistakes = progress.summary.resolvedMistakes + activityCorrections;
  const millionaireBadge = { id: "esl-millionaire", name: "ESL Millionaire", icon: "🏆", description: millionaireWins ? `Won the ESL Millionaire challenge ${millionaireWins} ${millionaireWins === 1 ? "time" : "times"}.` : "Win the $1,000,000 ESL Millionaire challenge.", earned: millionaireWins > 0 };
  const jeopardyBadge = { id: "jeopardy-champion", name: "Jeopardy Champion", icon: "🏅", description: jeopardyWins ? `Won the Jeopardy challenge ${jeopardyWins} ${jeopardyWins === 1 ? "time" : "times"}.` : "Score 4,500 points on a completed Jeopardy board.", earned: jeopardyWins > 0 };
  const wordWarriorBadge = { id: "word-warrior", name: "Word Warrior", icon: "🛡️", description: localGameWins.vocabulary ? `Won Vocabulary Battle ${localGameWins.vocabulary} ${localGameWins.vocabulary === 1 ? "time" : "times"}.` : "Score at least 8/10 in Vocabulary Battle.", earned: localGameWins.vocabulary > 0 };
  const grammarSprinterBadge = { id: "grammar-sprinter", name: "Grammar Sprinter", icon: "⚡", description: localGameWins.grammar ? `Won Grammar Speed Challenge ${localGameWins.grammar} ${localGameWins.grammar === 1 ? "time" : "times"}.` : "Score at least 8/10 before time expires.", earned: localGameWins.grammar > 0 };
  const conversationChampionBadge = { id: "conversation-champion", name: "Conversation Champion", icon: "💬", description: localGameWins.conversation ? `Won Conversation Roulette ${localGameWins.conversation} ${localGameWins.conversation === 1 ? "time" : "times"}.` : "Score at least 8/10 in Conversation Roulette.", earned: localGameWins.conversation > 0 };
  const nflWeeklyBadge = { id: "nfl-weekly-winner", name: "NFL Winner of the Week", icon: "🥇", description: nflAwards.weeklyWinner ? `Won NFL Pick'em Week ${nflAwards.weeklyWins.join(", ")}.` : "Finish first after every game in an NFL week is final.", earned: nflAwards.weeklyWinner };
  const nflChampionBadge = { id: "nfl-season-champion", name: "NFL Pick'em Champion", icon: "🏆", description: nflAwards.seasonChampion ? "Finished first after the 2026 regular season." : "Finish first after the full 2026 regular season.", earned: nflAwards.seasonChampion };
  const badges = [...(progress.badges ?? []).map((badge) => badge.id === "mistake-master" ? {
    ...badge,
    earned: badge.earned || correctedMistakes >= 5,
    description: correctedMistakes >= 5 ? "Corrected five previous mistakes" : `Corrected ${correctedMistakes} of 5 previous mistakes`,
  } : badge), ...audioBadges, millionaireBadge, jeopardyBadge, wordWarriorBadge, grammarSprinterBadge, conversationChampionBadge, nflWeeklyBadge, nflChampionBadge];

  return <section className="section learning-section"><div className="shell progress-dashboard">
    <div className="progress-welcome"><div><p className="eyebrow eyebrow-dark"><span /> Welcome back</p><h2>{progress.nickname}</h2></div><a className="button" href="/daily-challenge">Today’s challenge →</a></div>
    <div className="progress-stats"><article><span>🔥</span><strong>{progress.summary.streak}</strong><small>day streak</small></article><article><span>⭐</span><strong>{progress.summary.totalPoints}</strong><small>total points</small></article><article><span>🎯</span><strong>{progress.summary.accuracy}%</strong><small>accuracy</small></article><article><span>🏆</span><strong>{progress.summary.bestScore}</strong><small>best score</small></article><article><span>📚</span><strong>{practiceCount}</strong><small>practice sets</small></article><article><span>💰</span><strong>{millionaireWins}</strong><small>Millionaire wins</small></article><article><span>🏅</span><strong>{jeopardyWins}</strong><small>Jeopardy wins</small></article><article><span>🥇</span><strong>{nflAwards.weeklyWins.length}</strong><small>NFL weekly wins</small></article></div>
    <div className="progress-grid">
      <article className="progress-card"><div className="card-heading"><h3>Topic progress</h3><a href="/exercises">Practice more</a></div>{progress.topics?.length ? <div className="topic-progress">{progress.topics.map((topic) => <div key={topic.topic}><p><strong>{topic.topic}</strong><span>{topic.accuracy}%</span></p><div><span style={{ width: `${topic.accuracy}%` }} /></div></div>)}</div> : <p className="muted-copy">Topic details will appear after your next challenge.</p>}</article>
      <article className="progress-card"><div className="card-heading"><h3>Recent scores</h3><span>{progress.summary.daysPlayed} days played</span></div>{progress.recent?.length ? <ol className="recent-scores">{progress.recent.map((entry) => <li key={entry.date}><time>{(() => {
  const raw = String(entry.date ?? "").trim();
  const candidate = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T12:00:00Z` : raw;
  const date = new Date(candidate);
  return Number.isNaN(date.getTime())
    ? "Recent"
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      }).format(date);
})()}</time><strong>{entry.score} pts</strong></li>)}</ol> : null}</article>
    </div>
    <article className="progress-card mistake-summary"><div><span aria-hidden="true">🧠</span><div><h3>Practice My Mistakes</h3><p>{progress.summary.openMistakes ? `${progress.summary.openMistakes} question${progress.summary.openMistakes === 1 ? " is" : "s are"} ready to review.` : "You have no open mistakes. Great work!"}</p></div></div><a className="button button-secondary" href="/practice-mistakes">Review mistakes →</a></article>
    <article className="progress-card"><div className="card-heading"><h3>My badges</h3><span>{badges.filter((badge) => badge.earned).length}/{badges.length} earned</span></div><div className="badge-grid">{badges.map((badge) => <div className={badge.earned ? "earned" : "locked"} key={badge.id}>{badge.id === "esl-millionaire" ? <MillionaireBill locked={!badge.earned} /> : <span aria-hidden="true">{badge.earned ? badge.icon : "🔒"}</span>}<strong>{badge.name}</strong><small>{badge.description}</small></div>)}</div></article>
  </div></section>;
}
