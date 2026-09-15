"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useRef, useState } from "react";
import { getDeviceId } from "../../lib/device-id";

type Question = { id: string; topic: string; level: string; prompt: string; options: string[] };
type Rank = { nickname: string; score: number; daysPlayed: number; durationSeconds: number };
type Rankings = { daily: Rank[]; weekly: Rank[]; allTime: Rank[] };
type Challenge = { date: string; questions: Question[]; pointsPerQuestion: number; rankings: Rankings };
type Result = { score: number; maxScore: number; correctCount: number; streak: number; results: { questionId: string; selected: number; correct: number; isCorrect: boolean; explanation: string }[]; rankings: Rankings };

const emptyRankings: Rankings = { daily: [], weekly: [], allTime: [] };

export default function DailyChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [answers, setAnswers] = useState<number[]>(Array(5).fill(-1));
  const [nickname, setNickname] = useState("");
  const [accountUsername, setAccountUsername] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rankingView, setRankingView] = useState<keyof Rankings>("daily");
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    queueMicrotask(() => setNickname(localStorage.getItem("lce-challenge-nickname") ?? ""));

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        const username = data?.loggedIn && data?.user?.username
          ? String(data.user.username).trim()
          : "";
        if (username) {
          setAccountUsername(username);
          setNickname(username);
        }
      })
      .catch(() => {});

    fetch("/api/daily-challenge", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "The challenge could not load.");
        setChallenge(data);
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : "The challenge could not load."))
      .finally(() => setLoading(false));
  }, []);

  const complete = answers.every((answer) => answer >= 0);
  const rankings = result?.rankings ?? challenge?.rankings ?? emptyRankings;
  const selectedRanking = rankings[rankingView];
  const formattedDate = useMemo(() => challenge ? new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${challenge.date}T12:00:00Z`)) : "", [challenge]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!complete || submitting || result) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/daily-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, deviceId: getDeviceId(true), answers, durationSeconds: Math.round((Date.now() - (startedAt.current ?? Date.now())) / 1000) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Your score could not be saved.");
      localStorage.setItem("lce-challenge-nickname", nickname.trim());
      setResult(data);
      setRankingView("daily");
      document.getElementById("challenge-result")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your score could not be saved.");
    } finally {
      setSubmitting(false);
    }
  }

  return <section className="section challenge-section" aria-labelledby="today-title"><div className="shell challenge-layout">
    <div className="challenge-play-panel">
      <div className="challenge-heading"><div><p className="eyebrow eyebrow-dark"><span /> Today’s challenge</p><h2 id="today-title">Five questions. One daily score.</h2></div><time dateTime={challenge?.date}>{formattedDate}</time></div>
      {loading && <div className="challenge-status" role="status">Preparing today’s challenge…</div>}
      {!loading && error && !challenge && <div className="challenge-error" role="alert"><strong>Challenge temporarily unavailable</strong><p>{error}</p></div>}
      {challenge && <form onSubmit={submit}>
        <label className="nickname-field"><span>{accountUsername ? "Signed-in nickname" : "Your ranking nickname"}</span><input value={nickname} onChange={(event) => setNickname(event.target.value)} minLength={2} maxLength={24} pattern="[A-Za-zÀ-ÖØ-öø-ÿ0-9 _.-]+" placeholder="Example: LuizLearns" autoComplete="nickname" required readOnly={Boolean(accountUsername)} aria-readonly={Boolean(accountUsername)} disabled={!!result} /><small>{accountUsername ? "Your logged-in account nickname is used automatically." : "Use 2–24 letters or numbers. Your nickname appears publicly."}</small></label>
        <div className="challenge-questions">{challenge.questions.map((question, questionIndex) => <fieldset className="challenge-question" key={question.id} disabled={!!result}>
          <legend><span>{questionIndex + 1}</span><span className="question-title"><small>{question.topic} · {question.level}</small>{question.prompt}</span></legend>
          <div>{question.options.map((option, optionIndex) => {
            const checked = answers[questionIndex] === optionIndex;
            const review = result?.results[questionIndex];
            const className = review ? optionIndex === review.correct ? "answer-correct" : checked ? "answer-wrong" : "" : "";
            return <label className={className} key={option}><input type="radio" name={`question-${questionIndex}`} value={optionIndex} checked={checked} onChange={() => setAnswers((current) => current.map((answer, index) => index === questionIndex ? optionIndex : answer))} /><span>{option}</span>{review && optionIndex === review.correct && <strong>Correct</strong>}</label>;
          })}</div>
          {result && <p className={result.results[questionIndex].isCorrect ? "explanation-correct" : "explanation-review"}><strong>ESL reason:</strong> {result.results[questionIndex].explanation}</p>}
        </fieldset>)}</div>
        {error && <p className="challenge-inline-error" role="alert">{error}</p>}
        {!result && <button className="button challenge-submit" type="submit" disabled={!complete || submitting}>{submitting ? "Saving your score…" : complete ? "Submit today’s challenge" : `Answer all questions (${answers.filter((answer) => answer >= 0).length}/5)`}</button>}
        {result && <><div className="challenge-result" id="challenge-result" tabIndex={-1}><div><span>Your score</span><strong>{result.score}<small>/{result.maxScore}</small></strong></div><div><span>Correct answers</span><strong>{result.correctCount}<small>/5</small></strong></div><div><span>Current streak</span><strong>{result.streak}<small>{result.streak === 1 ? " day" : " days"}</small></strong></div></div><div className="result-actions"><a href="/my-progress">See my progress →</a>{result.correctCount < 5 && <a href="/practice-mistakes">Practice my mistakes →</a>}<a href="/exercises">More exercises →</a></div></>}
      </form>}
    </div>
    <aside className="leaderboard-panel" aria-labelledby="ranking-title"><p className="eyebrow eyebrow-dark"><span /> Community ranking</p><h2 id="ranking-title">Leaderboard</h2><div className="ranking-tabs" role="tablist" aria-label="Leaderboard period"><button role="tab" type="button" onClick={() => setRankingView("daily")} aria-selected={rankingView === "daily"}>Today</button><button role="tab" type="button" onClick={() => setRankingView("weekly")} aria-selected={rankingView === "weekly"}>This week</button><button role="tab" type="button" onClick={() => setRankingView("allTime")} aria-selected={rankingView === "allTime"}>All time</button></div>
      {selectedRanking.length ? <ol className="ranking-list">{selectedRanking.map((entry, index) => <li key={`${entry.nickname}-${index}`}><span className="ranking-position">{index + 1}</span><span><strong>{entry.nickname}</strong><small>{entry.daysPlayed} {entry.daysPlayed === 1 ? "day" : "days"} played</small></span><b>{entry.score} pts</b></li>)}</ol> : <div className="ranking-empty"><span aria-hidden="true">🏆</span><strong>Be the first on today’s board.</strong><p>Complete the challenge and your nickname will appear here.</p></div>}
      <p className="ranking-note">Rankings use public nicknames. Faster completion breaks a tied score.</p>
    </aside>
  </div></section>;
}
