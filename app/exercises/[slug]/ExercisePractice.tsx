"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useRef, useState } from "react";
import { getExerciseProgress, saveExerciseResult } from "../../../lib/device-id";
import { PRACTICE_HISTORY_KEY, selectPracticeQuestions, type PracticeHistory, type PracticeQuestion } from "../../../lib/practice-rotation";

type Exercise = { slug: string; title: string; description: string; topic: string; level: string; minutes: number; questions: { id: string; prompt: string; options: string[]; correct: number; explanation: string }[] };

const MISTAKES_KEY = "lceSavedMistakesV1";

type SavedMistake = {
  id: string;
  activity: string;
  activityTitle: string;
  questionId: string;
  prompt: string;
  selected: string;
  correct: string;
  explanation: string;
  href?: string;
  savedAt: string;
};

function saveExerciseMistakes(exercise: Exercise, answers: number[]) {
  try {
    const stored = JSON.parse(localStorage.getItem(MISTAKES_KEY) ?? "[]");
    let items: SavedMistake[] = Array.isArray(stored) ? stored : [];

    for (const [index, question] of exercise.questions.entries()) {
      const id = `exercise-${exercise.slug}:${question.id}`;
      items = items.filter((item) => item.id !== id);
      if (answers[index] === question.correct) continue;

      items.unshift({
        id,
        activity: `exercise-${exercise.slug}`,
        activityTitle: exercise.title,
        questionId: question.id,
        prompt: question.prompt,
        selected: question.options[answers[index]] ?? "Not selected",
        correct: question.options[question.correct],
        explanation: question.explanation,
        href: `/exercises/${exercise.slug}`,
        savedAt: new Date().toISOString(),
      });
    }

    localStorage.setItem(MISTAKES_KEY, JSON.stringify(items.slice(0, 500)));
    window.dispatchEvent(new CustomEvent("lce-mistakes-changed"));
  } catch {
    // The score can still be shown if browser storage is unavailable.
  }
}

export default function ExercisePractice({ exercise, questionBank }: { exercise: Exercise; questionBank: PracticeQuestion[] }) {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(0);
  const [remaining, setRemaining] = useState(questionBank.length);
  const initialized = useRef(false);
  const score = useMemo(() => questions.reduce((total, question, index) => total + (answers[index] === question.correct ? 1 : 0), 0), [answers, questions]);

  function nextUnseenSet() {
    let history: PracticeHistory = { used: [], cycles: {} };
    try {
      const stored = JSON.parse(localStorage.getItem(PRACTICE_HISTORY_KEY) ?? "null");
      if (stored && Array.isArray(stored.used) && stored.cycles && typeof stored.cycles === "object") history = stored;
    } catch {
      history = { used: [], cycles: {} };
    }
    const next = selectPracticeQuestions(questionBank, history, exercise.slug, 5);
    try { localStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify(next.history)); } catch { /* Question rotation can continue for this visit. */ }
    setQuestions(next.questions);
    setAnswers(Array(next.questions.length).fill(-1));
    setRemaining(next.remaining);
    setFinished(false);
  }

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    queueMicrotask(() => { setBest(getExerciseProgress()[exercise.slug]?.best ?? 0); nextUnseenSet(); });
  }, [exercise.slug, questionBank]);

  function finish() {
    if (answers.some((answer) => answer < 0)) return;
    saveExerciseMistakes({ ...exercise, questions }, answers);
    setFinished(true);
    setBest(saveExerciseResult(exercise.slug, score));
    document.getElementById("exercise-result")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function restart() { nextUnseenSet(); window.scrollTo({ top: 0, behavior: "smooth" }); }

  return <><section className="exercise-hero"><div className="shell"><a href="/exercises">← Practice library</a><p>{exercise.topic} · {exercise.level} · About {exercise.minutes} minutes</p><h1>{exercise.title}</h1><p>{exercise.description}</p><div><span>5 questions</span><span>Immediate explanations</span><span>Best: {best}/5</span></div></div></section>
    <section className="section learning-section"><div className="shell exercise-practice">{questions.length ? <><div className="practice-counter shared-bank-counter"><span>Shared bank: 700 questions</span><strong>{remaining} unseen in this focus</strong></div><div className="exercise-progress" aria-label={`${answers.filter((answer) => answer >= 0).length} of 5 questions answered`}><span style={{ width: `${answers.filter((answer) => answer >= 0).length / questions.length * 100}%` }} /></div>
      {questions.map((question, questionIndex) => <fieldset className="challenge-question" key={question.id} disabled={finished}><legend><span>{questionIndex + 1}</span><span className="question-title">{question.prompt}</span></legend><div>{question.options.map((option, optionIndex) => { const selected = answers[questionIndex] === optionIndex; const className = finished ? optionIndex === question.correct ? "answer-correct" : selected ? "answer-wrong" : "" : ""; return <label className={className} key={option}><input type="radio" name={`exercise-${questionIndex}`} checked={selected} onChange={() => setAnswers((current) => current.map((answer, index) => index === questionIndex ? optionIndex : answer))} /><span>{option}</span>{finished && optionIndex === question.correct && <strong>Correct</strong>}</label>; })}</div>{finished && <p className={answers[questionIndex] === question.correct ? "explanation-correct" : "explanation-review"}><strong>ESL reason:</strong> {question.explanation}</p>}</fieldset>)}
      {!finished ? <button className="button challenge-submit" disabled={answers.some((answer) => answer < 0)} onClick={finish}>{answers.some((answer) => answer < 0) ? `Answer all questions (${answers.filter((answer) => answer >= 0).length}/5)` : "Check my answers"}</button> : <div className="exercise-result-card" id="exercise-result" tabIndex={-1}><span aria-hidden="true">{score === 5 ? "🎉" : score >= 3 ? "👏" : "🌱"}</span><div><p>Exercise complete</p><h2>{score}/5 correct</h2><small>{score === 5 ? "Perfect! You mastered this set." : "Review the explanations and keep practicing when you are ready."}</small></div><div><button className="button" type="button" onClick={restart}>New unseen set</button><a className="button button-secondary" href="/exercises">Choose another</a></div></div>}</> : <div className="learning-empty" role="status">Preparing five unseen questions…</div>}
    </div></section></>;
}
