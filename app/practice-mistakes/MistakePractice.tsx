"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useRef, useState } from "react";
import { recordActivityCorrection } from "../../lib/activity-corrections";
import { getDeviceId } from "../../lib/device-id";

type Mistake = { id: string; topic: string; level: string; prompt: string; options: string[]; wrongCount: number };
type ActivityMistake = { id: string; activity: string; activityTitle: string; prompt: string; selected: string; correct: string; explanation: string; href?: string };

const ACTIVITY_MISTAKES_KEY = "lceSavedMistakesV1";

function ActivityMistakes() {
  const [items, setItems] = useState<ActivityMistake[] | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);

  useEffect(() => {
    function load() {
      try {
        const stored = JSON.parse(localStorage.getItem(ACTIVITY_MISTAKES_KEY) ?? "[]");
        setItems(Array.isArray(stored) ? stored : []);
      } catch {
        setItems([]);
      }
    }
    queueMicrotask(load);
    window.addEventListener("storage", load);
    window.addEventListener("lce-mistakes-changed", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("lce-mistakes-changed", load);
    };
  }, []);

  function markCorrected(id: string) {
    setItems((current) => {
      const updated = (current ?? []).filter((item) => item.id !== id);
      if (updated.length === (current ?? []).length) return current;
      localStorage.setItem(ACTIVITY_MISTAKES_KEY, JSON.stringify(updated));
      recordActivityCorrection();
      return updated;
    });
  }

  if (!items) return null;
  if (!items.length) return <section className="section learning-section"><div className="shell learning-empty"><span aria-hidden="true">✍️</span><h2>Activity mistakes</h2><p>No activity mistakes are saved in this browser yet. Incorrect answers from the activity library will appear here automatically.</p><div className="empty-actions"><a className="button button-secondary" href="/exercises">Choose an activity →</a></div></div></section>;

  return <section className="section learning-section"><div className="shell mistake-practice"><div className="practice-counter"><span>{items.length} saved {items.length === 1 ? "mistake" : "mistakes"}</span><strong>Activity Error Correction</strong></div>{items.map((item) => <article className="practice-question" key={item.id}><p>{item.activityTitle}</p><h2>{item.prompt}</h2>{revealed.includes(item.id) && <div className="practice-feedback retry"><strong>Your answer: {item.selected || "Not selected"}</strong><p><b>Correct answer:</b> {item.correct}</p>{item.explanation && <p><b>ESL reason:</b> {item.explanation}</p>}</div>}<div className="result-actions"><button className="button button-secondary" type="button" onClick={() => setRevealed((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])}>{revealed.includes(item.id) ? "Hide answer" : "Show answer"}</button><button className="button" type="button" onClick={() => markCorrected(item.id)}>I corrected it</button><a className="button button-secondary" href={item.href?.startsWith("/") ? item.href : `/activities/${item.activity}.html`}>Practice again →</a></div></article>)}</div></section>;
}

export default function MistakePractice() {
  return <><ActivityMistakes /><ChallengeMistakes /></>;
}

function ChallengeMistakes() {
  const [questions, setQuestions] = useState<Mistake[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [feedback, setFeedback] = useState<{ correct: boolean; correctIndex: number; explanation: string } | null>(null);
  const [error, setError] = useState("");
  const deviceId = useRef<string | null>(null);

  useEffect(() => {
    deviceId.current = getDeviceId();
    if (!deviceId.current) { queueMicrotask(() => setQuestions([])); return; }
    fetch("/api/practice-mistakes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceId: deviceId.current, action: "load" }) })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Mistakes could not load."); setQuestions(data.questions ?? []); })
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Mistakes could not load."));
  }, []);

  async function checkAnswer() {
    if (!deviceId.current || selected < 0 || !questions?.[index]) return;
    const response = await fetch("/api/practice-mistakes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ deviceId: deviceId.current, action: "answer", questionId: questions[index].id, selected }) });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Your answer could not be checked."); return; }
    setFeedback(data);
  }

  function next() {
    if (!questions) return;
    if (feedback?.correct) setQuestions((current) => current ? current.filter((_, questionIndex) => questionIndex !== index) : current);
    else setIndex((current) => Math.min(current + 1, Math.max(0, questions.length - 1)));
    setSelected(-1); setFeedback(null);
  }

  if (error) return <section className="section learning-section"><div className="shell learning-empty"><strong>Review is temporarily unavailable.</strong><p>{error}</p></div></section>;
  if (!questions) return <section className="section learning-section"><div className="shell learning-empty" role="status">Finding your practice questions…</div></section>;
  const question = questions[index];
  if (!question) return <section className="section learning-section"><div className="shell learning-empty"><span aria-hidden="true">🎉</span><h2>You are all caught up!</h2><p>Complete future Daily Challenges and any difficult questions will appear here automatically.</p><div className="empty-actions"><a className="button" href="/daily-challenge">Daily Challenge →</a><a className="button button-secondary" href="/exercises">More exercises →</a></div></div></section>;

  return <section className="section learning-section"><div className="shell mistake-practice"><div className="practice-counter"><span>{index + 1} of {questions.length}</span><strong>{question.topic} · {question.level}</strong></div><article className="practice-question"><p>You previously missed this question {question.wrongCount} {question.wrongCount === 1 ? "time" : "times"}.</p><h2>{question.prompt}</h2><div>{question.options.map((option, optionIndex) => <label className={feedback ? optionIndex === feedback.correctIndex ? "answer-correct" : optionIndex === selected ? "answer-wrong" : "" : ""} key={option}><input type="radio" name="mistake-answer" checked={selected === optionIndex} onChange={() => !feedback && setSelected(optionIndex)} /><span>{option}</span></label>)}</div>{feedback && <div className={feedback.correct ? "practice-feedback correct" : "practice-feedback retry"}><strong>{feedback.correct ? "Correct—mistake mastered!" : "Not yet. Review the correct answer."}</strong><p><b>ESL reason:</b> {feedback.explanation}</p></div>} {!feedback ? <button className="button" type="button" disabled={selected < 0} onClick={checkAnswer}>Check my answer</button> : <button className="button" type="button" onClick={next}>{feedback.correct ? "Next question" : "Practice another question"} →</button>}</article></div></section>;
}
