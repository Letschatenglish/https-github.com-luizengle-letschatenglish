export type ContextualVocabularyMeaning = {
  meaning: string;
  phonics: string;
  partOfSpeech: string;
};

const MATCH_FORMS = /^(?:match|matches|matched|matching)$/i;
const MATCH_IN_CONTEXT = "match(?:es|ed|ing)?";
const PAIRABLE_THINGS = "words?|terms?|items?|questions?|answers?|meanings?|definitions?|pictures?|labels?|columns?|records?|details?|numbers?|names?|colors?|data|information";
const TURN_FORMS = /^(?:turn|turns|turned|turning)$/i;
const TURN_INTO_CONTEXT = /\bturn(?:s|ed|ing)?\b(?:\s+[a-z]+(?:['’-][a-z]+)?){1,12}\s+into\b/i;
const LAUNCH_FORMS = /^(?:launch|launches|launched|launching)$/i;
const PHYSICAL_LAUNCH_CONTEXT = /\b(?:rocket|spacecraft|satellite|missile|torpedo|boat|ship|vessel|lifeboat)\b/i;
const BUSINESS_LAUNCH_NOUN_CONTEXT = /\blaunch\s+(?:date|deadline|schedule|timeline|window|plan|strategy|campaign|event)\b|\b(?:product|service|project|campaign|app|application|software|platform|brand|business)\s+launch\b/i;
const BUSINESS_LAUNCH_VERB_CONTEXT = /\blaunch(?:es|ed|ing)?\b.{0,80}\b(?:product|service|project|campaign|app|application|software|platform|brand|business)\b/i;

const MATCH_PAIRING_CONTEXT = new RegExp(
  `\\b${MATCH_IN_CONTEXT}\\b.{0,120}\\b(?:with|to)\\b|` +
  `\\b(?:${PAIRABLE_THINGS})\\b.{0,100}\\b${MATCH_IN_CONTEXT}\\b|` +
  `\\b${MATCH_IN_CONTEXT}\\b.{0,100}\\b(?:${PAIRABLE_THINGS})\\b`,
  "i"
);

const MATCH_COMPETITION_CONTEXT = new RegExp(
  `\\b${MATCH_IN_CONTEXT}\\b.{0,100}\\b(?:against|opposition|rival|rivals)\\b|` +
  `\\b(?:opponent|opponents|rival|rivals)\\b.{0,100}\\b${MATCH_IN_CONTEXT}\\b`,
  "i"
);

const MATCH_SPORT_CONTEXT = new RegExp(
  `\\b(?:football|soccer|basketball|tennis|volleyball|baseball|rugby|cricket|hockey|boxing|wrestling|sports?)\\s+match\\b|` +
  `\\bmatch\\b.{0,100}\\b(?:team|teams|player|players|tournament|league|championship|score|stadium|referee|opponent|opponents)\\b|` +
  `\\b(?:team|teams|player|players|tournament|league|championship|score|stadium|referee)\\b.{0,100}\\bmatch\\b`,
  "i"
);

const MATCH_SUITABILITY_CONTEXT = /\b(?:a|an|the|our|your|their)?\s*(?:good|great|perfect|ideal|suitable|excellent|poor|bad|better|best)\s+match\b|\bmatch\s+for\b/i;

export function selectMatchContextualMeaning(
  word: string,
  context: string
): ContextualVocabularyMeaning | null {
  if (!MATCH_FORMS.test(word) || !context.trim()) return null;

  if (MATCH_PAIRING_CONTEXT.test(context)) {
    return {
      meaning: "To connect or pair things that belong together or correspond.",
      phonics: "MATCH",
      partOfSpeech: "Verb"
    };
  }

  if (MATCH_COMPETITION_CONTEXT.test(context)) {
    return {
      meaning: "To place people or teams in competition or opposition.",
      phonics: "MATCH",
      partOfSpeech: "Verb"
    };
  }

  if (MATCH_SPORT_CONTEXT.test(context)) {
    return {
      meaning: "A sports contest or game between players or teams.",
      phonics: "MATCH",
      partOfSpeech: "Noun"
    };
  }

  if (MATCH_SUITABILITY_CONTEXT.test(context)) {
    return {
      meaning: "A person or thing that combines well with or is suitable for another.",
      phonics: "MATCH",
      partOfSpeech: "Noun"
    };
  }

  return null;
}

export function selectTurnContextualMeaning(
  word: string,
  context: string
): ContextualVocabularyMeaning | null {
  if (!TURN_FORMS.test(word) || !TURN_INTO_CONTEXT.test(context)) return null;

  return {
    meaning: "To change something so that it becomes something different.",
    phonics: "TURN",
    partOfSpeech: "Verb"
  };
}

export function selectLaunchContextualMeaning(
  word: string,
  context: string
): ContextualVocabularyMeaning | null {
  if (
    !LAUNCH_FORMS.test(word) ||
    !context.trim() ||
    PHYSICAL_LAUNCH_CONTEXT.test(context)
  ) {
    return null;
  }

  if (BUSINESS_LAUNCH_NOUN_CONTEXT.test(context)) {
    return {
      meaning: "The introduction or release of a new product, service, project, or campaign.",
      phonics: "LAWNCH",
      partOfSpeech: "Noun"
    };
  }

  if (BUSINESS_LAUNCH_VERB_CONTEXT.test(context)) {
    return {
      meaning: "To introduce or release a new product, service, project, or campaign.",
      phonics: "LAWNCH",
      partOfSpeech: "Verb"
    };
  }

  return null;
}
