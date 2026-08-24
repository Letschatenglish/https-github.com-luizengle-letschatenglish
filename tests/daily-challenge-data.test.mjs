import assert from "node:assert/strict";
import test from "node:test";
import { EXERCISES, getDailyQuestions, getExercise, publicQuestions, QUESTION_BANK, weekStartUtc } from "../lib/daily-challenge.ts";
import { LISTENING_ITEMS, PRONUNCIATION_PROMPTS, selectPronunciationPrompts } from "../lib/audio-practice.ts";
import { getPracticeQuestionBank, PRACTICE_QUESTION_BANK } from "../lib/practice-question-bank.ts";
import { selectPracticeQuestions } from "../lib/practice-rotation.ts";

test("daily challenge rotates five valid questions without exposing answers", () => {
  const full = getDailyQuestions("2026-08-11");
  const publicSet = publicQuestions("2026-08-11");
  assert.equal(full.length, 5);
  assert.equal(new Set(full.map((question) => question.prompt)).size, 5);
  assert.equal(new Set(full.map((question) => question.id)).size, 5);
  assert.ok(full.every((question) => question.options.length === 4 && question.correct >= 0 && question.correct <= 3));
  assert.ok(full.every((question) => question.topic && question.level));
  assert.ok(publicSet.every((question) => !("correct" in question) && !("explanation" in question)));
});

test("700-question daily pool completes a 140-day cycle without repeats", () => {
  assert.equal(QUESTION_BANK.length, 700);
  assert.equal(new Set(QUESTION_BANK.map((question) => question.id)).size, 700);
  assert.equal(new Set(QUESTION_BANK.map((question) => question.prompt)).size, 700);
  assert.ok(QUESTION_BANK.every((question) => question.explanation.trim().length > 0));
  const start = new Date("2026-08-20T00:00:00Z");
  const cycle = Array.from({ length: 140 }, (_, offset) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + offset);
    return getDailyQuestions(date.toISOString().slice(0, 10));
  }).flat();
  assert.equal(cycle.length, 700);
  assert.equal(new Set(cycle.map((question) => question.id)).size, 700);
});

test("exercise catalogue is expandable and references valid unique questions", () => {
  assert.equal(QUESTION_BANK.length, 700);
  assert.equal(EXERCISES.length, 4);
  assert.equal(new Set(EXERCISES.map((exercise) => exercise.slug)).size, EXERCISES.length);
  for (const entry of EXERCISES) {
    const exercise = getExercise(entry.slug);
    assert.ok(exercise);
    assert.equal(exercise.questions.length, 5);
    assert.equal(new Set(exercise.questions.map((question) => question.id)).size, 5);
  }
});

test("shared Practice bank contains 700 unique questions split evenly across four focuses", () => {
  assert.equal(PRACTICE_QUESTION_BANK.length, 700);
  assert.equal(new Set(PRACTICE_QUESTION_BANK.map((question) => question.id)).size, 700);
  assert.equal(new Set(PRACTICE_QUESTION_BANK.map((question) => question.prompt)).size, 700);
  assert.ok(PRACTICE_QUESTION_BANK.every((question) => question.options.length === 4 && question.correct >= 0 && question.correct < 4 && question.explanation));
  for (const exercise of EXERCISES) assert.equal(getPracticeQuestionBank(exercise.bankTopics).length, 175, exercise.slug);
});

test("Practice rotation shows all 700 questions before any focus repeats", () => {
  let history = { used: [], cycles: {} };
  const shown = [];
  for (const exercise of EXERCISES) {
    const bank = getPracticeQuestionBank(exercise.bankTopics);
    for (let set = 0; set < 35; set += 1) {
      const result = selectPracticeQuestions(bank, history, exercise.slug, 5);
      shown.push(...result.questions);
      history = result.history;
    }
  }
  assert.equal(shown.length, 700);
  assert.equal(new Set(shown.map((question) => question.id)).size, 700);
  assert.equal(history.used.length, 700);
});

test("weekly leaderboard starts on Monday UTC", () => {
  assert.equal(weekStartUtc("2026-08-11"), "2026-08-10");
  assert.equal(weekStartUtc("2026-08-16"), "2026-08-10");
});

test("audio practice has complete, unique listening and pronunciation sets", () => {
  assert.equal(LISTENING_ITEMS.length, 5);
  assert.equal(PRONUNCIATION_PROMPTS.length, 300);
  assert.equal(new Set(LISTENING_ITEMS.map((item) => item.id)).size, 5);
  assert.equal(new Set(PRONUNCIATION_PROMPTS.map((item) => item.id)).size, 300);
  assert.equal(new Set(PRONUNCIATION_PROMPTS.map((item) => item.phrase)).size, 300);
  assert.ok(LISTENING_ITEMS.every((item) => item.speech && item.options.length === 4 && item.correct >= 0 && item.correct < 4 && item.explanation));
  assert.ok(PRONUNCIATION_PROMPTS.every((item) => item.phrase && item.guide && item.focus && item.tip));
});

test("pronunciation practice uses all 300 phrases before repeating", () => {
  let history = [];
  const shown = [];
  for (let session = 0; session < 60; session += 1) {
    const result = selectPronunciationPrompts(PRONUNCIATION_PROMPTS, history, 5);
    shown.push(...result.selected.map((item) => item.id));
    history = result.history;
  }
  assert.equal(shown.length, 300);
  assert.equal(new Set(shown).size, 300);
  assert.equal(history.length, 300);
  const next = selectPronunciationPrompts(PRONUNCIATION_PROMPTS, history, 5);
  assert.equal(next.selected.length, 5);
  assert.equal(new Set(next.selected.map((item) => item.id)).size, 5);
});
