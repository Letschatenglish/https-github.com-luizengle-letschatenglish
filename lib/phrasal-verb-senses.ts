const STOP_WORDS = new Set([
  "a", "an", "the", "to", "of", "for", "and", "or", "in", "on", "at", "with",
  "is", "are", "was", "were", "be", "been", "being", "that", "this", "it",
  "something", "someone", "somebody",
]);

function contentWords(value: string) {
  return (value.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*/g) || [])
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

export function phrasalSenseScore(
  phrase: string,
  meaning: string,
  context: string,
) {
  const p = phrase.toLowerCase();
  const m = meaning.toLowerCase();
  const c = context.toLowerCase();
  const contextWords = new Set(contentWords(c));

  let score = 0;

  for (const word of contentWords(m)) {
    if (contextWords.has(word)) score += 3;
  }

  const signals: Array<[RegExp, RegExp]> = [
    [
      /\b(gym|fitness|exercise|exercising|training|workout)\b/i,
      /\b(physical exercise|keeping fit|exercise)\b/i,
    ],
    [
      /\b(answer|problem|equation|calculation|calculate|math|solve)\b/i,
      /\b(solve|calculation|considering the facts|problem)\b/i,
    ],
    [
      /\b(cost|price|value|amount|total|money|dollar|pound|euro|real)\b/i,
      /\b(cost|value|amount|calculate|money)\b/i,
    ],
    [
      /\b(mother|mum|mom|father|dad|grandmother|grandfather|grandma|grandpa|child|children|baby|patient|dog|cat|pet)\b/i,
      /\b(take care of someone|take care of something|everything they need)\b/i,
    ],
    [
      /\b(plane|airplane|aircraft|flight|airport|runway)\b/i,
      /\b(aircraft|ground|flying)\b/i,
    ],
    [
      /\b(coat|jacket|shirt|dress|shoes|hat|clothes|clothing)\b/i,
      /\b(remove|clothing)\b/i,
    ],
    [
      /\b(vacation|holiday|day off|week off|leave from work)\b/i,
      /\b(time away from work)\b/i,
    ],
    [
      /\b(percent|percentage|exports|sales|share|portion|proportion)\b|\d+(?:\.\d+)?\s*%/i,
      /\b(amount|part of a group|form|produce)\b/i,
    ],
    [
      /\b(reason|cause|because|why|happened|happens)\b/i,
      /\b(reason why|reason|exists or happens)\b/i,
    ],
  ];

  for (const [contextSignal, meaningSignal] of signals) {
    if (contextSignal.test(c) && meaningSignal.test(m)) score += 12;
  }

  // For LOOK AFTER, a named person or dependent strongly indicates care.
  // These rules separate that sense from self-reliance, property care, and farewell uses.
  if (
    p === "look after" &&
    /\b(mother|mum|mom|father|dad|grandmother|grandfather|grandma|grandpa|child|children|baby|patient|person|people|dog|cat|pet)\b/i.test(c)
  ) {
    if (/take care of someone or something.*everything they need/i.test(m)) score += 24;
    if (/not need anyone else to take care of you/i.test(m)) score -= 12;
    if (/belongs to someone else|damaged or stolen/i.test(m)) score -= 12;
    if (/used for saying goodbye/i.test(m)) score -= 20;
  }

  // For ACCOUNT FOR, a percentage or share describes composition, not cause
  // or responsibility for money.
  if (
    p === "account for" &&
    (/\d+(?:\.\d+)?\s*%/.test(c) ||
      /\bpercent(?:age)?\b/i.test(c) ||
      /\b(exports?|sales|market|population|total|share|portion|proportion)\b/i.test(c))
  ) {
    if (/form, use, or produce a particular amount or part of a group/i.test(m)) score += 26;
    if (/reason why something exists or happens/i.test(m)) score -= 12;
    if (/how you have used.*money|responsible for spending/i.test(m)) score -= 10;
    if (/know where they are|likes is strange/i.test(m)) score -= 20;
  }

  // For WORK OUT, an ordinary answer/problem uses the general solving sense;
  // explicit numerical language uses the calculation sense.
  if (p === "work out") {
    const calculationContext =
      /\b(equation|calculation|calculate|math|mathematics|arithmetic|sum|number|numbers|percentage|percent)\b/i.test(c);

    if (calculationContext) {
      if (/solve a problem by doing a calculation/i.test(m)) score += 24;
      if (/solve a problem by considering the facts/i.test(m)) score -= 6;
    } else if (/\b(answer|problem|solution)\b/i.test(c)) {
      if (/solve a problem by considering the facts/i.test(m)) score += 24;
      if (/solve a problem by doing a calculation/i.test(m)) score -= 6;
    }
  }

  return score;
}

export function selectPhrasalVerbSense(
  phrase: string,
  meanings: string[],
  context: string,
) {
  const candidates = meanings
    .map((meaning) => ({
      meaning,
      score: phrasalSenseScore(phrase, meaning, context),
    }))
    .sort((a, b) => b.score - a.score);

  const best = candidates[0];
  const second = candidates[1];

  if (!best) return null;

  // A single-sense entry is safe. For multiple senses, require both
  // contextual evidence and a meaningful lead over the runner-up.
  if (
    candidates.length > 1 &&
    (best.score < 6 || (second && best.score - second.score < 4))
  ) {
    return null;
  }

  return best.meaning;
}
