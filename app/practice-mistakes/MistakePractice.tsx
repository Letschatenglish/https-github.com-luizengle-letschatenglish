"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useRef, useState } from "react";
import { recordActivityCorrection } from "../../lib/activity-corrections";
import { getDeviceId } from "../../lib/device-id";

type Mistake = { id: string; topic: string; level: string; prompt: string; options: string[]; wrongCount: number };
type ActivityMistake = { id: string; activity: string; activityTitle: string; prompt: string; selected: string; correct: string; explanation: string; href?: string };

const ACTIVITY_MISTAKES_KEY = "lceSavedMistakesV1";

function ActivityMistakes() {
  type ServerMistake = {
    id: string;
    activity_id: string;
    activity_title: string;
    question_id: string;
    prompt: string;
    selected_answer: string | null;
    correct_answer: string;
    category: string | null;
    wrong_count: number;
    practice_correct_count: number;
    last_wrong_at: string;
    resolved_at: string | null;
  };

  const [items, setItems] = useState<ServerMistake[] | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(true);

  async function load() {
    try {
      setError("");

      const response = await fetch("/api/activity-mistakes", {
        cache: "no-store",
      });

      if (response.status === 401) {
        setLoggedIn(false);
        setItems([]);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Activity mistakes could not be loaded.");
      }

      setLoggedIn(true);
      setItems(Array.isArray(data.mistakes) ? data.mistakes : []);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Activity mistakes could not be loaded."
      );
    }
  }

  useEffect(() => {
    queueMicrotask(load);
  }, []);

  async function markCorrected(item: ServerMistake) {
    try {
      const response = await fetch("/api/activity-mistakes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "resolve",
          activityId: item.activity_id,
          questionId: item.question_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Mistake could not be marked corrected.");
      }

      setItems((current) =>
        (current ?? []).filter((candidate) => candidate.id !== item.id)
      );

      recordActivityCorrection();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Mistake could not be marked corrected."
      );
    }
  }

  if (error) {
    return (
      <section className="section learning-section">
        <div className="shell learning-empty">
          <strong>Activity mistakes are temporarily unavailable.</strong>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (items === null) {
    return (
      <section className="section learning-section">
        <div className="shell learning-empty" role="status">
          Loading your activity mistakes…
        </div>
      </section>
    );
  }

  if (!loggedIn) {
    return (
      <section className="section learning-section">
        <div className="shell learning-empty">
          <span aria-hidden="true">🔐</span>
          <h2>Activity mistakes</h2>
          <p>
            Log in to save and review mistakes across your devices.
          </p>
          <div className="empty-actions">
            <a className="button" href="/login">
              Log in
            </a>
            <a className="button button-secondary" href="/create-account">
              Create account
            </a>
          </div>
        </div>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="section learning-section">
        <div className="shell learning-empty">
          <span aria-hidden="true">✅</span>
          <h2>Activity mistakes</h2>
          <p>
            You do not have any open game or activity mistakes right now.
          </p>
          <div className="empty-actions">
            <a className="button button-secondary" href="/games">
              Play a game
            </a>
            <a className="button button-secondary" href="/exercises">
              Practice English
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section learning-section">
      <div className="shell mistake-practice">
        <div className="practice-counter">
          <span>
            {items.length} saved {items.length === 1 ? "mistake" : "mistakes"}
          </span>
          <strong>Game & Activity Error Correction</strong>
        </div>

        <div>
          {items.map((item) => {
            const isRevealed = revealed.includes(item.id);

            return (
              <article className="practice-question" key={item.id}>
                <p>
                  <strong>{item.activity_title}</strong>
                  {item.category ? ` · ${item.category}` : ""}
                </p>

                <h2>{item.prompt}</h2>

                <div className="practice-feedback retry">
                  <p>
                    <strong>Your answer:</strong>{" "}
                    {item.selected_answer || "Not recorded"}
                  </p>

                  {isRevealed && (
                    <p>
                      <strong>Correct answer:</strong> {item.correct_answer}
                    </p>
                  )}

                  <p>
                    <strong>Times missed:</strong> {item.wrong_count}
                  </p>
                </div>

                <div className="result-actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() =>
                      setRevealed((current) =>
                        current.includes(item.id)
                          ? current.filter((id) => id !== item.id)
                          : [...current, item.id]
                      )
                    }
                  >
                    {isRevealed ? "Hide answer" : "Show answer"}
                  </button>

                  <button
                    type="button"
                    className="button"
                    onClick={() => markCorrected(item)}
                  >
                    ✓ Mark corrected
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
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
