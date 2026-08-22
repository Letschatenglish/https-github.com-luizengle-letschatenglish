export const PRACTICE_HISTORY_KEY = "lceSharedPracticeQuestionHistoryV1";

export type PracticeQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};

export type PracticeHistory = {
  used: string[];
  cycles: Record<string, number>;
};

function hash(value: string): number {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function ordered<T extends PracticeQuestion>(questions: readonly T[], slug: string, cycle: number): T[] {
  return [...questions].sort((first, second) => hash(`${slug}:${cycle}:${first.id}`) - hash(`${slug}:${cycle}:${second.id}`) || first.id.localeCompare(second.id));
}

export function selectPracticeQuestions<T extends PracticeQuestion>(questions: readonly T[], history: PracticeHistory, slug: string, count = 5) {
  if (questions.length < count) throw new Error("The practice bank does not contain enough questions.");

  const bankIds = new Set(questions.map((question) => question.id));
  let used = new Set(history.used.filter((id) => typeof id === "string"));
  let cycle = Math.max(0, Number(history.cycles?.[slug]) || 0);
  let available = ordered(questions.filter((question) => !used.has(question.id)), slug, cycle);
  const selected = available.slice(0, count);

  if (selected.length < count) {
    used = new Set([...used].filter((id) => !bankIds.has(id)));
    cycle += 1;
    available = ordered(questions, slug, cycle).filter((question) => !selected.some((entry) => entry.id === question.id));
    selected.push(...available.slice(0, count - selected.length));
  }

  selected.forEach((question) => used.add(question.id));
  const usedInBank = [...used].filter((id) => bankIds.has(id)).length;
  return {
    questions: selected,
    remaining: Math.max(0, questions.length - usedInBank),
    history: { used: [...used], cycles: { ...(history.cycles ?? {}), [slug]: cycle } },
  };
}
