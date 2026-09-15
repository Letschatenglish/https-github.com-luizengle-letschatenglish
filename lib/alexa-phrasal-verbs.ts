import phrasalVerbLibrary from "../public/data/phrasal-verbs-library.json" with { type: "json" };

export type AlexaPhrasalVerb = {
  id: string;
  verb: string;
  meaning: string;
  example: string;
};

export type AlexaPhrasalChallengeQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};

type LibraryEntry = AlexaPhrasalVerb & {
  level?: string;
};

type PhrasalVerbLibrary = {
  entries: LibraryEntry[];
};

const VOICE_ENTRY_IDS = [
  "pv-0246", "pv-0407", "pv-0412", "pv-0469", "pv-0565", "pv-0578", "pv-1100", "pv-1105", "pv-1115", "pv-1262",
  "pv-1283", "pv-1399", "pv-1424", "pv-1447", "pv-1481", "pv-1673", "pv-1810", "pv-2125", "pv-2134", "pv-2190",
  "pv-2390", "pv-2437", "pv-2543", "pv-2663", "pv-3055", "pv-3062", "pv-3066", "pv-3168", "pv-3544", "pv-3557",
  "pv-3561", "pv-3583", "pv-3649", "pv-3776", "pv-3828", "pv-3953",
] as const;

// This is a voice-friendly view of the existing generated library. It deliberately
// keeps the library's stable IDs, meanings, and examples instead of maintaining a
// second Alexa-only vocabulary corpus.
const libraryById = new Map((phrasalVerbLibrary as PhrasalVerbLibrary).entries.map((item) => [item.id, item]));

export const ALEXA_PHRASAL_VERBS = VOICE_ENTRY_IDS.map((id) => libraryById.get(id))
  .filter((item): item is LibraryEntry => Boolean(item))
  .map(({ id, verb, meaning, example }) => ({ id, verb, meaning, example }));

if (ALEXA_PHRASAL_VERBS.length !== VOICE_ENTRY_IDS.length) {
  throw new Error("The Alexa phrasal-verb view is out of sync with the shared library.");
}
export const DAILY_PHRASAL_VERB_COUNT = 7;
const ROTATION_START_DATE = "2026-09-01";
const DAY_MS = 86_400_000;
const byId = new Map(ALEXA_PHRASAL_VERBS.map((item) => [item.id, item]));
const permutationCache = new Map<number, AlexaPhrasalVerb[]>();

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function permutationForCycle(cycle: number): AlexaPhrasalVerb[] {
  const cached = permutationCache.get(cycle);
  if (cached) return cached;

  const items = [...ALEXA_PHRASAL_VERBS];
  const random = seededRandom(0x4c434500 ^ cycle);
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  if (cycle > 0) {
    const previousTail = new Set(permutationForCycle(cycle - 1).slice(-6).map((item) => item.id));
    const safeStart = items.findIndex((item) => !previousTail.has(item.id));
    if (safeStart > 0) items.push(...items.splice(0, safeStart));
  }

  permutationCache.set(cycle, items);
  return items;
}

function rotationDay(date: string) {
  const start = Date.parse(`${ROTATION_START_DATE}T00:00:00Z`);
  const requested = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(requested)) return 0;
  return Math.max(0, Math.floor((requested - start) / DAY_MS));
}

export function getPhrasalVerbSequence(startPosition: number, count: number) {
  return Array.from({ length: count }, (_, offset) => {
    const position = Math.max(0, startPosition + offset);
    const cycle = Math.floor(position / ALEXA_PHRASAL_VERBS.length);
    const index = position % ALEXA_PHRASAL_VERBS.length;
    return permutationForCycle(cycle)[index];
  });
}

export function getDailyPhrasalVerbs(date: string) {
  const selected: AlexaPhrasalVerb[] = [];
  const seen = new Set<string>();
  let position = rotationDay(date) * DAILY_PHRASAL_VERB_COUNT;
  while (selected.length < DAILY_PHRASAL_VERB_COUNT) {
    const item = getPhrasalVerbSequence(position, 1)[0];
    position += 1;
    if (!seen.has(item.verb)) {
      seen.add(item.verb);
      selected.push(item);
    }
  }
  return selected;
}

export function getPhrasalVerb(id: string) {
  return byId.get(id);
}

export function getPhrasalChallengeQuestion(ids: string[], questionIndex: number): AlexaPhrasalChallengeQuestion | undefined {
  const item = getPhrasalVerb(ids[questionIndex]);
  if (!item) return undefined;

  const meanings = [item.meaning];
  const itemIndex = ALEXA_PHRASAL_VERBS.findIndex((candidate) => candidate.id === item.id);
  for (let offset = 1; meanings.length < 4 && offset < ALEXA_PHRASAL_VERBS.length; offset += 1) {
    const candidate = ALEXA_PHRASAL_VERBS[(itemIndex + offset * 41) % ALEXA_PHRASAL_VERBS.length];
    if (!meanings.some((meaning) => meaning.toLocaleLowerCase("en-US") === candidate.meaning.toLocaleLowerCase("en-US"))) {
      meanings.push(candidate.meaning);
    }
  }

  const correct = (itemIndex + questionIndex) % meanings.length;
  const options = [...meanings.slice(1)];
  options.splice(correct, 0, item.meaning);
  return {
    id: `challenge-${item.id}`,
    prompt: `What does ${item.verb} mean?`,
    options,
    correct,
    explanation: `${item.verb} means ${item.meaning}. Example: ${item.example}`,
  };
}
