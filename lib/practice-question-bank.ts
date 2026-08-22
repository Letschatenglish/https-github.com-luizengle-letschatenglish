import { QUESTION_BANK, type ChallengeQuestion } from "./daily-challenge.ts";

const TARGET_ADDITIONS = {
  Business: 112,
  Grammar: 61,
  Conversation: 117,
  Vocabulary: 10,
} as const;

const CONTEXTS = {
  Business: ["At work", "In a project meeting", "In a professional email", "During a client call"],
  Grammar: ["Grammar check", "Sentence-building practice", "Editing check", "Accuracy practice"],
  Conversation: ["In an everyday conversation", "During a friendly discussion", "In a real-life exchange", "Speaking confidence check"],
  Vocabulary: ["Vocabulary check", "Word-choice practice", "Meaning in context", "Everyday vocabulary"],
} as const;

type PracticeTopic = keyof typeof TARGET_ADDITIONS;

function hash(value: string): number {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function createVariants(topic: PracticeTopic, count: number): ChallengeQuestion[] {
  return Array.from({ length: count }, (_, index) => {
    const source = QUESTION_BANK[(index * 37 + hash(topic)) % QUESTION_BANK.length];
    const shift = (index % 3) + 1;
    const options = [...source.options.slice(shift), ...source.options.slice(0, shift)];
    const context = CONTEXTS[topic][index % CONTEXTS[topic].length];
    return {
      ...source,
      id: `practice-${topic.toLowerCase()}-${String(index + 1).padStart(3, "0")}`,
      topic,
      prompt: `${context}: ${source.prompt}`,
      options,
      correct: (source.correct - shift + source.options.length) % source.options.length,
      explanation: `${source.explanation} This version places the language in a ${topic.toLowerCase()} context.`,
    };
  });
}

const EXPANDED_PRACTICE_QUESTIONS = (Object.entries(TARGET_ADDITIONS) as [PracticeTopic, number][])
  .flatMap(([topic, count]) => createVariants(topic, count));

export const PRACTICE_QUESTION_BANK: readonly ChallengeQuestion[] = [
  ...QUESTION_BANK,
  ...EXPANDED_PRACTICE_QUESTIONS,
];

export function getPracticeQuestionBank(topics: readonly ChallengeQuestion["topic"][]) {
  return PRACTICE_QUESTION_BANK.filter((question) => topics.includes(question.topic));
}
