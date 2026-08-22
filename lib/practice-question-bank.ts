import { QUESTION_BANK, type ChallengeQuestion } from "./daily-challenge.ts";

export const PRACTICE_QUESTION_BANK: readonly ChallengeQuestion[] = QUESTION_BANK;

export function getPracticeQuestionBank(topics: readonly ChallengeQuestion["topic"][]) {
  return PRACTICE_QUESTION_BANK.filter((question) => topics.includes(question.topic));
}
