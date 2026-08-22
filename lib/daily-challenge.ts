import { EXPANDED_DAILY_QUESTIONS } from "./daily-question-expansion.ts";
import { expandQuestionBank } from "./question-bank-expansion.ts";

export type ChallengeQuestion = {
  id: string;
  topic: "Business" | "Grammar" | "Conversation" | "Vocabulary" | "Culture";
  level: "Beginner" | "Intermediate" | "Advanced";
  prompt: string;
  options: readonly string[];
  correct: number;
  explanation: string;
};

const CORE_QUESTION_BANK = [
  { id: "business-agree", topic: "Business", level: "Intermediate", prompt: "Choose the best sentence for a professional meeting.", options: ["I agree with your point, and I’d like to add one thing.", "I am agree and add one thing.", "I agreeing with you one thing.", "I agree you and adding."], correct: 0, explanation: "‘I agree with your point’ is natural and professional." },
  { id: "grammar-second-conditional", topic: "Grammar", level: "Intermediate", prompt: "Complete the sentence: If I ___ more time, I would prepare a longer presentation.", options: ["have", "had", "will have", "am having"], correct: 1, explanation: "Use the past form ‘had’ in this second conditional sentence." },
  { id: "conversation-clarify", topic: "Conversation", level: "Intermediate", prompt: "Which phrase politely asks for clarification?", options: ["What you mean?", "Explain again.", "Could you clarify what you mean by that?", "Say this better."], correct: 2, explanation: "‘Could you clarify…’ is polite, clear, and appropriate at work." },
  { id: "grammar-will-base", topic: "Grammar", level: "Beginner", prompt: "Choose the correct word: The new system will ___ productivity.", options: ["improve", "improvement", "improved", "improving"], correct: 0, explanation: "After ‘will,’ use the base verb: ‘improve.’" },
  { id: "business-deadline", topic: "Business", level: "Beginner", prompt: "What does “meet a deadline” mean?", options: ["Arrange a meeting", "Finish work on time", "Change the schedule", "Cancel a project"], correct: 1, explanation: "To meet a deadline is to complete something by the required time." },
  { id: "conversation-request", topic: "Conversation", level: "Beginner", prompt: "Choose the most natural response: “Would you mind sending the report today?”", options: ["Yes, I would mind not.", "Of course. I’ll send it this afternoon.", "I send yesterday tomorrow.", "No, I don’t sending."], correct: 1, explanation: "This response accepts the request clearly and naturally." },
  { id: "grammar-since", topic: "Grammar", level: "Beginner", prompt: "Complete the sentence: We’ve worked with this client ___ 2022.", options: ["for", "since", "during", "from"], correct: 1, explanation: "Use ‘since’ with a specific starting point." },
  { id: "grammar-advice", topic: "Grammar", level: "Intermediate", prompt: "Which sentence is correct?", options: ["She gave me an useful advice.", "She gave me a useful advice.", "She gave me useful advice.", "She gave to me advices useful."], correct: 2, explanation: "‘Advice’ is uncountable, so we say ‘useful advice.’" },
  { id: "conversation-disagree", topic: "Conversation", level: "Intermediate", prompt: "Choose the best way to disagree politely.", options: ["You’re wrong.", "That makes no sense.", "I see it differently. Could we consider another option?", "No. Next topic."], correct: 2, explanation: "This phrase respects the other person while introducing another view." },
  { id: "grammar-future-perfect", topic: "Grammar", level: "Advanced", prompt: "Complete the sentence: By Friday, we ___ the first phase.", options: ["complete", "completed", "will have completed", "are complete"], correct: 2, explanation: "‘Will have completed’ describes something finished before a future time." },
  { id: "business-follow-up", topic: "Business", level: "Beginner", prompt: "What is the closest meaning of “follow up”?", options: ["Ignore the issue", "Check or contact again", "Finish immediately", "Move downstairs"], correct: 1, explanation: "To follow up is to check progress or contact someone again." },
  { id: "grammar-present-perfect", topic: "Grammar", level: "Intermediate", prompt: "Choose the correct question.", options: ["How long do you work here?", "How long have you worked here?", "How long you have worked here?", "How much time are you work here?"], correct: 1, explanation: "Present perfect is natural for a situation continuing until now." },
  { id: "business-email-closing", topic: "Business", level: "Beginner", prompt: "Which email closing is professional and friendly?", options: ["Do it soon.", "Waiting.", "Please let me know if you have any questions.", "Answer me."], correct: 2, explanation: "This closing is helpful, polite, and professional." },
  { id: "grammar-than", topic: "Grammar", level: "Beginner", prompt: "Complete the sentence: The results were better ___ we expected.", options: ["then", "that", "than", "as"], correct: 2, explanation: "Use ‘than’ when making a comparison." },
  { id: "grammar-relative-clause", topic: "Grammar", level: "Advanced", prompt: "Choose the clearest sentence.", options: ["The project, which was delayed, is now back on schedule.", "The project which delay now schedule back.", "Delayed project is schedule on back now.", "The project was delay and back schedule."], correct: 0, explanation: "This sentence uses a clear relative clause and the correct expression ‘back on schedule.’" },
  { id: "vocabulary-ball-rolling", topic: "Vocabulary", level: "Intermediate", prompt: "What does “get the ball rolling” mean?", options: ["Start an activity or process", "Play a sport", "Delay a decision", "End a meeting"], correct: 0, explanation: "‘Get the ball rolling’ means to begin something." },
  { id: "grammar-look-forward", topic: "Grammar", level: "Intermediate", prompt: "Choose the correct sentence.", options: ["I look forward to hear from you.", "I look forward hearing you.", "I look forward to hearing from you.", "I am look forward to heard you."], correct: 2, explanation: "‘Look forward to’ is followed by a noun or an -ing form." },
  { id: "grammar-neither", topic: "Grammar", level: "Advanced", prompt: "Complete the sentence: Neither option ___ ideal, but the first is more practical.", options: ["are", "were", "be", "is"], correct: 3, explanation: "‘Neither’ is singular here, so use ‘is.’" },
  { id: "conversation-interrupt", topic: "Conversation", level: "Intermediate", prompt: "Which phrase is best for interrupting politely?", options: ["Stop talking.", "Sorry to interrupt, but may I add something?", "Let me speak now.", "You are taking too long."], correct: 1, explanation: "This phrase acknowledges the interruption and asks politely to contribute." },
  { id: "vocabulary-accurate", topic: "Vocabulary", level: "Intermediate", prompt: "Choose the best word: We need a more ___ estimate before approving the budget.", options: ["accuracy", "accurately", "accurate", "accurateness"], correct: 2, explanation: "The adjective ‘accurate’ describes the noun ‘estimate.’" },
  { id: "business-agenda", topic: "Business", level: "Beginner", prompt: "What is a meeting agenda?", options: ["A list of topics to discuss", "A record of employee salaries", "A travel document", "A type of contract"], correct: 0, explanation: "An agenda lists the topics and activities planned for a meeting." },
  { id: "conversation-small-talk", topic: "Conversation", level: "Beginner", prompt: "Which is a natural way to begin friendly small talk?", options: ["Give me your report.", "How has your week been so far?", "You must speak now.", "Why are you here?"], correct: 1, explanation: "This open question is friendly and gives the other person room to respond." },
  { id: "vocabulary-priority", topic: "Vocabulary", level: "Beginner", prompt: "If something is a priority, it is…", options: ["unimportant", "finished forever", "especially important", "impossible to discuss"], correct: 2, explanation: "A priority is something that should receive attention before less important things." },
  { id: "culture-punctuality", topic: "Culture", level: "Beginner", prompt: "In an international online meeting, what is usually the safest approach?", options: ["Join a few minutes early", "Join whenever you want", "Avoid checking the time zone", "Wait until someone calls you"], correct: 0, explanation: "Joining a few minutes early shows preparation and avoids time-zone or technology problems." },
  { id: "business-action-item", topic: "Business", level: "Intermediate", prompt: "What is an “action item” after a meeting?", options: ["A task someone must complete", "A disagreement", "A lunch order", "A presentation slide"], correct: 0, explanation: "An action item is a specific task assigned during or after a meeting." },
  { id: "grammar-used-to", topic: "Grammar", level: "Intermediate", prompt: "Choose the correct sentence about a past habit.", options: ["I use to travel often.", "I used to travel often.", "I was use travel often.", "I used travel to often."], correct: 1, explanation: "Use ‘used to’ for a repeated past habit that is no longer true." },
  { id: "conversation-check-understanding", topic: "Conversation", level: "Intermediate", prompt: "Which phrase checks understanding without sounding critical?", options: ["You understand, yes?", "Is that clear or not?", "Just to make sure we’re aligned, what are the next steps?", "Repeat everything."], correct: 2, explanation: "This phrase checks shared understanding and focuses on the next action." },
  { id: "vocabulary-flexible", topic: "Vocabulary", level: "Beginner", prompt: "A flexible schedule can…", options: ["never change", "change when necessary", "only begin at midnight", "cancel every meeting"], correct: 1, explanation: "‘Flexible’ means able to change or adapt when needed." },
  { id: "culture-directness", topic: "Culture", level: "Advanced", prompt: "When communication styles differ internationally, what is most helpful?", options: ["Assume silence means agreement", "Use clear language and confirm understanding", "Use as many idioms as possible", "Avoid all questions"], correct: 1, explanation: "Clear language and confirmation reduce misunderstandings across communication styles." },
  { id: "business-summarize", topic: "Business", level: "Intermediate", prompt: "Choose the best phrase to close a meeting.", options: ["So, to summarize, we’ll send the proposal by Thursday.", "Meeting is finish now.", "Everybody go.", "We summary yesterday."], correct: 0, explanation: "A brief summary confirms the decision and next action clearly." },
] as const satisfies readonly ChallengeQuestion[];

const BASE_QUESTION_BANK: readonly ChallengeQuestion[] = [...CORE_QUESTION_BANK, ...EXPANDED_DAILY_QUESTIONS];

export const QUESTION_BANK: readonly ChallengeQuestion[] = expandQuestionBank(BASE_QUESTION_BANK);

export const EXERCISES = [
  { slug: "business-meetings", title: "Business Meetings", description: "Practice agendas, action items, polite agreement, and clear meeting language.", topic: "Business", level: "Intermediate", minutes: 6, bankTopics: ["Business"], questionIds: ["business-agree", "business-agenda", "business-action-item", "business-deadline", "business-summarize"] },
  { slug: "grammar-foundations", title: "Grammar Foundations", description: "Strengthen the grammar patterns that make everyday English clearer.", topic: "Grammar", level: "Beginner", minutes: 6, bankTopics: ["Grammar"], questionIds: ["grammar-will-base", "grammar-since", "grammar-than", "grammar-used-to", "grammar-present-perfect"] },
  { slug: "confident-conversation", title: "Confident Conversation", description: "Use natural phrases to clarify, disagree, interrupt, and connect politely.", topic: "Conversation", level: "Intermediate", minutes: 6, bankTopics: ["Conversation", "Culture"], questionIds: ["conversation-request", "conversation-disagree", "conversation-interrupt", "conversation-small-talk", "conversation-check-understanding"] },
  { slug: "workplace-vocabulary", title: "Workplace Vocabulary", description: "Build practical vocabulary for deadlines, priorities, estimates, and projects.", topic: "Vocabulary", level: "Beginner", minutes: 6, bankTopics: ["Vocabulary"], questionIds: ["vocabulary-ball-rolling", "vocabulary-accurate", "vocabulary-priority", "daily-idiom-001", "daily-mixed-051"] },
] as const;

export const QUESTIONS_PER_DAY = 5;
export const POINTS_PER_QUESTION = 20;

function rotationHash(id: string): number {
  let hash = 2166136261;
  for (const character of id) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const DAILY_ROTATION = [...QUESTION_BANK].sort((first, second) => rotationHash(first.id) - rotationHash(second.id) || first.id.localeCompare(second.id));

export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getQuestionById(id: string) {
  return QUESTION_BANK.find((question) => question.id === id);
}

export function getExercise(slug: string) {
  const exercise = EXERCISES.find((entry) => entry.slug === slug);
  if (!exercise) return null;
  return { ...exercise, questions: exercise.questionIds.map((id) => getQuestionById(id)!).filter(Boolean) };
}

export function getDailyQuestions(date: string): readonly ChallengeQuestion[] {
  const dayNumber = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const daysPerCycle = Math.floor(DAILY_ROTATION.length / QUESTIONS_PER_DAY);
  const cycleDay = ((dayNumber % daysPerCycle) + daysPerCycle) % daysPerCycle;
  const start = cycleDay * QUESTIONS_PER_DAY;
  return DAILY_ROTATION.slice(start, start + QUESTIONS_PER_DAY);
}

export function publicQuestion(question: ChallengeQuestion) {
  const { id, topic, level, prompt, options } = question;
  return { id, topic, level, prompt, options };
}

export function publicQuestions(date: string) {
  return getDailyQuestions(date).map(publicQuestion);
}

export function weekStartUtc(date: string): string {
  const value = new Date(`${date}T00:00:00Z`);
  const day = value.getUTCDay() || 7;
  value.setUTCDate(value.getUTCDate() - day + 1);
  return value.toISOString().slice(0, 10);
}
