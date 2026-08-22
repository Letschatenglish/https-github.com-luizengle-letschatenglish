import type { ChallengeQuestion } from "./daily-challenge.ts";

const TARGET_ADDITIONS = {
  Business: 162,
  Grammar: 111,
  Conversation: 167,
  Vocabulary: 60,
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

function createVariants(baseQuestions: readonly ChallengeQuestion[], topic: PracticeTopic, count: number): ChallengeQuestion[] {
  return Array.from({ length: count }, (_, index) => {
    const source = baseQuestions[(index * 37 + hash(topic)) % baseQuestions.length];
    const shift = (index % 3) + 1;
    const options = [...source.options.slice(shift), ...source.options.slice(0, shift)];
    const context = CONTEXTS[topic][index % CONTEXTS[topic].length];
    return {
      ...source,
      id: `shared-${topic.toLowerCase()}-${String(index + 1).padStart(3, "0")}`,
      topic,
      prompt: `${context}: ${source.prompt}`,
      options,
      correct: (source.correct - shift + source.options.length) % source.options.length,
      explanation: `${source.explanation} This version practices the same English point in a ${topic.toLowerCase()} context.`,
    };
  });
}

export function expandQuestionBank(baseQuestions: readonly ChallengeQuestion[]): readonly ChallengeQuestion[] {
  const additions = (Object.entries(TARGET_ADDITIONS) as [PracticeTopic, number][])
    .flatMap(([topic, count]) => createVariants(baseQuestions, topic, count));
  return [...baseQuestions, ...additions];
}
