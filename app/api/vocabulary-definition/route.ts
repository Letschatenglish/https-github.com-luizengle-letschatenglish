import { env } from "cloudflare:workers";
function clean(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^[^a-z'-]+|[^a-z'-]+$/g, "");
}

function cleanContext(value: string, maxLength = 1500) {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function plainText(value: string) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(value: string) {
  let text = plainText(value);

  const semicolon = text.indexOf(";");
  if (semicolon > 25 && semicolon < 170) {
    text = text.slice(0, semicolon);
  }

  if (text.length > 190) {
    const period = text.indexOf(".", 50);
    if (period > 0 && period < 190) {
      text = text.slice(0, period + 1);
    } else {
      text = text.slice(0, 187) + "...";
    }
  }

  return text;
}


const LEARNER_MEANINGS: Record<string, {
  meaning: string;
  phonics?: string;
  partOfSpeech?: string;
}> = {
  regularly: {
    meaning: "Often, or at repeated or usual times.",
    phonics: "REG-yuh-ler-lee",
    partOfSpeech: "Adverb"
  },
  professionally: {
    meaning: "In a polite, calm, respectful, and appropriate way, especially at work.",
    phonics: "pruh-FESH-uh-nuh-lee",
    partOfSpeech: "Adverb"
  },
  professional: {
    meaning: "Showing the skill, respectful behavior, and standards expected at work.",
    phonics: "pruh-FESH-uh-nuhl",
    partOfSpeech: "Adjective"
  },
  respectfully: {
    meaning: "In a polite way that shows consideration for another person.",
    phonics: "rih-SPEKT-fuh-lee",
    partOfSpeech: "Adverb"
  },
  gradually: {
    meaning: "Slowly over time or through a series of small changes.",
    phonics: "GRAJ-oo-uh-lee",
    partOfSpeech: "Adverb"
  },
  breathing: {
    meaning: "The process of taking air into the lungs and letting it out.",
    phonics: "BREE-thing",
    partOfSpeech: "Noun"
  },
  medication: {
    meaning: "A medicine used to prevent, control, or treat a health problem.",
    phonics: "med-ih-KAY-shuhn",
    partOfSpeech: "Noun"
  },
  medications: {
    meaning: "Medicines used to prevent, control, or treat health problems.",
    phonics: "med-ih-KAY-shuhnz",
    partOfSpeech: "Noun"
  },
  radiating: {
    meaning: "Spreading or travelling outward from one place to another, especially pain.",
    phonics: "RAY-dee-ay-ting",
    partOfSpeech: "Verb"
  },
  occupation: {
    meaning: "A person’s job or usual type of work.",
    phonics: "ok-yuh-PAY-shuhn",
    partOfSpeech: "Noun"
  },
  severity: {
    meaning: "How serious, intense, or strong a symptom or problem is.",
    phonics: "suh-VAIR-uh-tee",
    partOfSpeech: "Noun"
  },
  allergy: {
    meaning: "A harmful immune reaction to something that is usually harmless, such as a medicine or food.",
    phonics: "AL-er-jee",
    partOfSpeech: "Noun"
  },
  allergies: {
    meaning: "Harmful immune reactions to things that are usually harmless, such as medicines or foods.",
    phonics: "AL-er-jeez",
    partOfSpeech: "Noun"
  },
  intermittent: {
    meaning: "Stopping and starting again at different times; not continuous.",
    phonics: "in-ter-MIT-uhnt",
    partOfSpeech: "Adjective"
  },
  nauseated: {
    meaning: "Feeling sick and as if you might vomit.",
    phonics: "NAW-zee-ay-tid",
    partOfSpeech: "Adjective"
  },
  wheezing: {
    meaning: "Breathing with a high-pitched whistling sound, often because the airways are narrowed.",
    phonics: "WEE-zing",
    partOfSpeech: "Verb"
  },
  concern: {
    meaning: "A worry or something that a person considers important.",
    phonics: "kuhn-SURN",
    partOfSpeech: "Noun"
  },
  expectation: {
    meaning: "A belief or hope about what will happen or what someone will receive.",
    phonics: "ek-spek-TAY-shuhn",
    partOfSpeech: "Noun"
  },
  expectations: {
    meaning: "Beliefs or hopes about what will happen or what someone will receive.",
    phonics: "ek-spek-TAY-shuhnz",
    partOfSpeech: "Noun"
  },
  confidential: {
    meaning: "Intended to be kept private and shared only with authorized people.",
    phonics: "kon-fih-DEN-shuhl",
    partOfSpeech: "Adjective"
  },
  history: {
    meaning: "Information about past events; in healthcare, details about a patient’s past and present health.",
    phonics: "HIS-tuh-ree",
    partOfSpeech: "Noun"
  },
  dose: {
    meaning: "A measured amount of medicine taken or given at one time.",
    phonics: "DOHS",
    partOfSpeech: "Noun"
  },
  frequency: {
    meaning: "How often something happens within a period of time.",
    phonics: "FREE-kwuhn-see",
    partOfSpeech: "Noun"
  },
  symptom: {
    meaning: "A physical or mental change that may indicate an illness or health problem.",
    phonics: "SIMP-tuhm",
    partOfSpeech: "Noun"
  },
  symptoms: {
    meaning: "Physical or mental changes that may indicate an illness or health problem.",
    phonics: "SIMP-tuhmz",
    partOfSpeech: "Noun"
  },
  evaporation: {
    meaning: "When liquid water changes into a gas and goes into the air, usually because of heat.",
    phonics: "ih-vap-uh-RAY-shuhn",
    partOfSpeech: "Noun"
  },

  practice: {
    meaning: "Repeated activity that helps you improve a skill.",
    phonics: "PRAK-tis",
    partOfSpeech: "Noun"
  },

  meaning: {
    meaning: "What a word, phrase, sentence, or action expresses.",
    phonics: "MEE-ning",
    partOfSpeech: "Noun"
  },
  mean: {
    meaning: "To express, represent, or intend something.",
    phonics: "MEEN",
    partOfSpeech: "Verb"
  },
  build: {
    meaning: "To make, create, or develop something.",
    phonics: "BILD",
    partOfSpeech: "Verb"
  },
  homework: {
    meaning: "School work a teacher gives you to do outside class.",
    phonics: "HOHM-wurk",
    partOfSpeech: "Noun"
  },
  housework: {
    meaning: "Work such as cleaning, washing, and tidying a home.",
    phonics: "HOWS-wurk",
    partOfSpeech: "Noun"
  },
  warmer: {
    meaning: "Having a higher temperature; less cold.",
    phonics: "WAWR-mur",
    partOfSpeech: "Adjective"
  },
  warm: {
    meaning: "Having a comfortable or fairly high temperature.",
    phonics: "WAWRM",
    partOfSpeech: "Adjective"
  },
  growing: {
    meaning: "Increasing or becoming greater.",
    phonics: "GROH-ing",
    partOfSpeech: "Verb"
  },
  slowly: {
    meaning: "At a slow pace; not quickly.",
    phonics: "SLOH-lee",
    partOfSpeech: "Adverb"
  },
  urban: {
    meaning: "Related to a city or city life.",
    phonics: "UR-buhn",
    partOfSpeech: "Adjective"
  },
  rural: {
    meaning: "Related to the countryside or areas outside cities.",
    phonics: "ROOR-uhl",
    partOfSpeech: "Adjective"
  },
  sunlight: {
    meaning: "Light that comes from the sun.",
    phonics: "SUN-light",
    partOfSpeech: "Noun"
  },

  assumption: {
    meaning: "An idea you accept as true even though it has not been fully proven.",
    phonics: "uh-SUMP-shuhn",
    partOfSpeech: "Noun"
  },

  assumptions: {
    meaning: "Ideas accepted as true even though they have not been fully proven.",
    phonics: "uh-SUMP-shuhnz",
    partOfSpeech: "Noun"
  },

  evidence: {
    meaning: "Facts or information that help show whether an idea or claim is true.",
    phonics: "EV-uh-duhns",
    partOfSpeech: "Noun"
  },

  rigorous: {
    meaning: "Very careful, thorough, and based on clear rules or strong reasoning.",
    phonics: "RIG-er-us",
    partOfSpeech: "Adjective"
  },

  evaluation: {
    meaning: "A careful judgment of something after examining its quality, value, or evidence.",
    phonics: "ih-val-yoo-AY-shuhn",
    partOfSpeech: "Noun"
  },

  interpretation: {
    meaning: "A particular way of understanding or explaining something.",
    phonics: "in-tur-pruh-TAY-shuhn",
    partOfSpeech: "Noun"
  },

  interpretations: {
    meaning: "Different ways of understanding or explaining something.",
    phonics: "in-tur-pruh-TAY-shuhnz",
    partOfSpeech: "Noun"
  },

  distribution: {
    meaning: "The way something is shared or spread among people, groups, or places.",
    phonics: "dis-truh-BYOO-shuhn",
    partOfSpeech: "Noun"
  },

  incentive: {
    meaning: "Something that encourages a person or organization to act in a particular way.",
    phonics: "in-SEN-tiv",
    partOfSpeech: "Noun"
  },

  incentives: {
    meaning: "Things that encourage people or organizations to act in particular ways.",
    phonics: "in-SEN-tivz",
    partOfSpeech: "Noun"
  },

  consequence: {
    meaning: "A result or effect of an action, decision, or situation.",
    phonics: "KON-suh-kwens",
    partOfSpeech: "Noun"
  },

  consequences: {
    meaning: "Results or effects caused by actions, decisions, or situations.",
    phonics: "KON-suh-kwen-siz",
    partOfSpeech: "Noun"
  },

  unintended: {
    meaning: "Not planned or expected.",
    phonics: "un-in-TEN-did",
    partOfSpeech: "Adjective"
  },

  uncertainty: {
    meaning: "A situation in which something is not known or cannot be predicted with confidence.",
    phonics: "un-SUR-tuhn-tee",
    partOfSpeech: "Noun"
  },

  limitation: {
    meaning: "A condition or weakness that restricts what something can do or prove.",
    phonics: "lim-uh-TAY-shuhn",
    partOfSpeech: "Noun"
  },

  limitations: {
    meaning: "Conditions or weaknesses that restrict what something can do or prove.",
    phonics: "lim-uh-TAY-shuhnz",
    partOfSpeech: "Noun"
  },

  prediction: {
    meaning: "A statement about what you think will happen in the future.",
    phonics: "prih-DIK-shuhn",
    partOfSpeech: "Noun"
  },

  explanation: {
    meaning: "Information or reasoning that helps show why or how something happens.",
    phonics: "ek-spluh-NAY-shuhn",
    partOfSpeech: "Noun"
  },

  causation: {
    meaning: "A relationship in which one thing actually causes another thing to happen.",
    phonics: "kaw-ZAY-shuhn",
    partOfSpeech: "Noun"
  },

  correlation: {
    meaning: "A relationship in which two things change together, without necessarily proving that one causes the other.",
    phonics: "kor-uh-LAY-shuhn",
    partOfSpeech: "Noun"
  },

  stakeholder: {
    meaning: "A person or group affected by a decision or able to influence it.",
    phonics: "STAYK-hohl-dur",
    partOfSpeech: "Noun"
  },

  stakeholders: {
    meaning: "People or groups affected by a decision or able to influence it.",
    phonics: "STAYK-hohl-durz",
    partOfSpeech: "Noun"
  },

  tradeoff: {
    meaning: "A situation where gaining one benefit requires accepting a disadvantage somewhere else.",
    phonics: "TRAYD-awf",
    partOfSpeech: "Noun"
  },

  "trade-off": {
    meaning: "A situation where gaining one benefit requires accepting a disadvantage somewhere else.",
    phonics: "TRAYD-awf",
    partOfSpeech: "Noun"
  },

  calibrated: {
    meaning: "Carefully adjusted to match the strength of the available evidence or information.",
    phonics: "KAL-uh-bray-tid",
    partOfSpeech: "Adjective"
  },

  making: {
    meaning: "Creating, producing, or preparing something.",
    phonics: "MAY-king",
    partOfSpeech: "Verb"
  },

  writing: {
    meaning: "Creating words, sentences, or text by hand or on a computer.",
    phonics: "RY-ting",
    partOfSpeech: "Verb"
  },

  using: {
    meaning: "Doing something with a tool, method, or object for a particular purpose.",
    phonics: "YOO-zing",
    partOfSpeech: "Verb"
  },

  reading: {
    meaning: "Looking at written words and understanding their meaning.",
    phonics: "REE-ding",
    partOfSpeech: "Verb"
  },

  working: {
    meaning: "Doing a job, task, or activity that requires effort.",
    phonics: "WUR-king",
    partOfSpeech: "Verb"
  },

  prioritize: {
    meaning: "To decide that something is more important and should receive attention first.",
    phonics: "prye-OR-uh-tize",
    partOfSpeech: "Verb"
  },

  prioritizing: {
    meaning: "Deciding that some goals, risks, or values deserve more attention than others.",
    phonics: "prye-OR-uh-ty-zing",
    partOfSpeech: "Verb"
  },

  plausible: {
    meaning: "Reasonable enough that it could be true, although it has not been proven.",
    phonics: "PLAW-zuh-buhl",
    partOfSpeech: "Adjective"
  },

  generalize: {
    meaning: "To apply a conclusion from some cases to a wider group or situation.",
    phonics: "JEN-er-uh-lyze",
    partOfSpeech: "Verb"
  },

  generalization: {
    meaning: "A broad conclusion made from a smaller number of examples or observations.",
    phonics: "jen-er-uh-luh-ZAY-shuhn",
    partOfSpeech: "Noun"
  }
};

const CONTEXTUAL_MEANINGS: Record<string, Array<{
  context: RegExp;
  meaning: string;
  phonics: string;
  partOfSpeech: string;
}>> = {
  monitor: [
    {
      context: /\b(?:to|will|would|should|can|could|we|they)\s+monitor\b|\bmonitor\s+(?:your|the|these|those|symptoms|condition)/i,
      meaning: "To watch and check something regularly so that changes or problems can be noticed.",
      phonics: "MON-ih-tur",
      partOfSpeech: "Verb"
    },
    {
      context: /\b(?:computer|screen|display)\s+monitor\b|\bmonitor\s+(?:screen|display)/i,
      meaning: "A screen used to display information from a computer or another device.",
      phonics: "MON-ih-tur",
      partOfSpeech: "Noun"
    }
  ],
  patient: [
    {
      context: /\b(?:a|the|this|that|each|every)\s+patient\b|\bpatient(?:'s|s')\b/i,
      meaning: "A person who receives medical care or advice.",
      phonics: "PAY-shuhnt",
      partOfSpeech: "Noun"
    },
    {
      context: /\b(?:be|remain|stay)\s+patient\b|\bpatient\s+with\b/i,
      meaning: "Able to wait or deal with difficulty calmly without becoming annoyed.",
      phonics: "PAY-shuhnt",
      partOfSpeech: "Adjective"
    }
  ],
  record: [
    {
      context: /\b(?:to|will|would|should|can|could|please)\s+record\b/i,
      meaning: "To save information, sound, or images so they can be used later.",
      phonics: "rih-KORD",
      partOfSpeech: "Verb"
    },
    {
      context: /\b(?:a|the|medical|health|patient)\s+record\b/i,
      meaning: "Stored information about events, facts, or a person’s medical care.",
      phonics: "REK-urd",
      partOfSpeech: "Noun"
    }
  ],
  discharge: [
    {
      context: /\b(?:to|will|may|can|ready to)\s+discharge\b|\bdischarge\s+(?:the|a|this)\s+patient\b/i,
      meaning: "To formally allow a patient to leave a hospital or other place of care.",
      phonics: "dis-CHARJ",
      partOfSpeech: "Verb"
    },
    {
      context: /\b(?:wound|vaginal|nasal|ear|unusual)\s+discharge\b/i,
      meaning: "Fluid that comes out of the body, a wound, or an opening.",
      phonics: "DIS-charj",
      partOfSpeech: "Noun"
    }
  ]
};

function contextualLearnerMeaning(word: string, context: string) {
  return CONTEXTUAL_MEANINGS[word]?.find(item => item.context.test(context)) || null;
}

function preferredPartOfSpeech(word: string, context: string) {
  const w = word.toLowerCase();
  const c = context.toLowerCase();
  const i = c.indexOf(w);

  if (w.endsWith("ly")) return "adverb";

  if (i >= 0) {
    const before = c.slice(0, i);
    const after = c.slice(i + w.length);

    if (/\b(a|an|the|this|that|my|your|his|her|our|their)\s+$/.test(before)) {
      return "noun";
    }

    if (/\b(to|can|could|will|would|should|must|may|might)\s+$/.test(before)) {
      return "verb";
    }

    if (
      i === 0 &&
      /^(build|learn|practice|review|choose|answer|find|save|open|create|use|read|write|speak|listen|complete|select|start|improve)\b/.test(c)
    ) {
      return "verb";
    }

    if (/^\s+(confidence|skills|knowledge|vocabulary|experience|ability)\b/.test(after)) {
      return "verb";
    }
  }

  if (/(tion|sion|ment|ness|ity|ance|ence|ship|hood)$/i.test(w)) return "noun";

  return "";
}

function baseForms(word: string) {
  const forms = [word];

  if (word.endsWith("ies") && word.length > 4) {
    forms.push(word.slice(0, -3) + "y");
  }

  if (word.endsWith("ly") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (word.endsWith("ing") && word.length > 5) {
    const base = word.slice(0, -3);

    // Doubled consonants should be tried first:
    // running -> run, sitting -> sit
    if (
      base.length > 2 &&
      base[base.length - 1] === base[base.length - 2]
    ) {
      forms.push(base.slice(0, -1));
    }

    // Try restoring a silent e BEFORE the raw stripped form.
    // This prevents valid but unrelated words such as:
    // making -> mak and writing -> writ.
    // Desired: making -> make, writing -> write,
    // using -> use, prioritizing -> prioritize.
    if (!base.endsWith("e")) {
      forms.push(base + "e");
    }

    // Finally try the direct form:
    // working -> work, reading -> read
    forms.push(base);
  }

  if (word.endsWith("ed") && word.length > 4) {
    forms.push(word.slice(0, -2));
    forms.push(word.slice(0, -1));
  }

  if (word.endsWith("er") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (word.endsWith("est") && word.length > 5) {
    forms.push(word.slice(0, -3));
  }

  if (word.endsWith("es") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (
    word.endsWith("s") &&
    !word.endsWith("ss") &&
    word.length > 3
  ) {
    forms.push(word.slice(0, -1));
  }

  return [...new Set(forms.filter(Boolean))];
}


function isGrammarDefinition(value: string) {
  const text = value.toLowerCase().trim();

  return (
    text.includes("present participle") ||
    text.includes("past participle") ||
    text.includes("simple past") ||
    text.startsWith("plural of ") ||
    text.startsWith("comparative of ") ||
    text.startsWith("superlative of ") ||
    text.startsWith("third-person singular")
  );
}

function learnerFriendlyMeaning(word: string, meaning: string) {
  let text = meaning.trim();
  const w = word.toLowerCase();

  if (!text) return "";

  const stem = w.replace(/(ation|ition|ment|ness|ing|ed|er|or|s)$/i, "");
  const lower = text.toLowerCase();

  if (stem.length >= 4 && lower.includes(stem)) {
    if (/^(the )?(act|action|process|state|condition) of\b/i.test(text)) return "";
    if (/^(one|someone|a person) who\b/i.test(text)) return "";
  }

  text = text
    .replace(/gaseous state/gi, "gas")
    .replace(/liquid state/gi, "liquid")
    .replace(/solid state/gi, "solid")
    .replace(/utilize/gi, "use")
    .replace(/approximately/gi, "about")
    .replace(/commence/gi, "start")
    .replace(/terminate/gi, "end");

  return text;
}

function contextualFormMeaning(original: string, base: string, meaning: string) {
  const cleanMeaning = meaning.trim();

  if (original.endsWith("ly")) {
    if (base === "slow") return "At a slow pace; not quickly.";
    const withoutPeriod = cleanMeaning.replace(/[.!?]+$/, "");

    if (/^in\b/i.test(withoutPeriod)) return cleanMeaning;
    if (/^showing\s+/i.test(withoutPeriod)) {
      return withoutPeriod.replace(/^showing\s+/i, "In a way that shows ") + ".";
    }
    if (/^having\s+/i.test(withoutPeriod)) {
      return withoutPeriod.replace(/^having\s+/i, "In a way that shows or has ") + ".";
    }
    if (/^able to\s+/i.test(withoutPeriod)) {
      return withoutPeriod.replace(/^able to\s+/i, "In a way that can ") + ".";
    }
    if (/^not\s+/i.test(withoutPeriod)) {
      return "In a way that is " + withoutPeriod.toLowerCase() + ".";
    }

    return "In a way that is " +
      withoutPeriod.charAt(0).toLowerCase() +
      withoutPeriod.slice(1) +
      ".";
  }

  if (original.endsWith("ing")) {
    if (base === "grow") {
      return "Increasing or becoming greater.";
    }

    if (base === "increase") {
      return "Becoming greater in amount, size, or intensity.";
    }

    if (/^to become /i.test(cleanMeaning)) {
      return cleanMeaning
        .replace(/^to become /i, "Becoming ")
        .replace(/\.$/, "") + ".";
    }

    if (/^to /i.test(cleanMeaning)) {
      return cleanMeaning.replace(/^to /i, "") + (/[.!?]$/.test(cleanMeaning) ? "" : ".");
    }
  }

  return cleanMeaning;
}

function normalizedPartOfSpeech(value: string) {
  const text = value.toLowerCase();
  if (text.includes("adverb") || text === "adv") return "adverb";
  if (text.includes("adjective") || text === "adj") return "adjective";
  if (text.includes("verb")) return "verb";
  if (text.includes("noun")) return "noun";
  return text.trim();
}

function contextWords(value: string) {
  const stop = new Set([
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
    "how", "i", "in", "is", "it", "of", "on", "or", "that", "the",
    "this", "to", "was", "we", "what", "when", "with", "you", "your"
  ]);

  return new Set(
    value.toLowerCase().match(/[a-z]{3,}/g)?.filter(word => !stop.has(word)) || []
  );
}

function definitionQualityScore(
  word: string,
  definition: string,
  partOfSpeech: string,
  preferredPOS: string,
  context = "",
  example = ""
) {
  let score = 0;
  const words = definition.split(/\s+/).filter(Boolean).length;
  const actualPOS = normalizedPartOfSpeech(partOfSpeech);
  const wantedPOS = normalizedPartOfSpeech(preferredPOS);

  if (words >= 4 && words <= 18) score += 7;
  else if (words <= 28) score += 3;
  else if (words > 40) score -= 8;

  if (wantedPOS && actualPOS) {
    score += actualPOS === wantedPOS ? 18 : -18;
  }

  if (isGrammarDefinition(definition)) score -= 100;
  if (/^(see|compare|variant of|chiefly|archaic|obsolete)\b/i.test(definition)) score -= 40;
  if (/^(of,? relating to,? or|of or relating to|relating to|pertaining to)\b/i.test(definition)) score -= 24;
  if (/^(the )?(act|action|process|state|condition) of\b/i.test(definition)) score -= 18;
  if (/^(one|someone|a person|something) (who|that|which)\b/i.test(definition)) score -= 10;
  if (new RegExp(`\\b${word.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "i").test(definition)) score -= 8;

  if (context) {
    const sentenceTerms = contextWords(context);
    const candidateTerms = contextWords(`${definition} ${example}`);
    let overlap = 0;
    sentenceTerms.forEach(term => {
      if (candidateTerms.has(term)) overlap++;
    });
    score += Math.min(overlap * 2, 8);
  }

  return score;
}


type MerriamResult = {
  meaning: string;
  partOfSpeech: string;
};

function cleanMerriamText(value: unknown) {
  if (typeof value !== "string") return "";

  return value
    .replace(/\{bc\}/g, "")
    .replace(/\{\/?(?:it|wi|b|sc|inf|sup)\}/g, "")
    .replace(/\{sx\|([^|}]+)(?:\|[^}]*)*\}/g, "$1")
    .replace(/\{(?:a_link|d_link|i_link|et_link|mat)\|([^|}]+)(?:\|[^}]*)*\}/g, "$1")
    .replace(/\{[^}]+\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function merriamDefinitions(entry: any) {
  const definitions: string[] = [];

  function walk(value: any) {
    if (!value) return;

    if (Array.isArray(value)) {
      if (
        value.length >= 2 &&
        value[0] === "text" &&
        typeof value[1] === "string"
      ) {
        const cleaned = cleanMerriamText(value[1]);

        if (cleaned && cleaned.length >= 3) {
          definitions.push(cleaned);
        }

        return;
      }

      for (const item of value) walk(item);
      return;
    }

    if (typeof value === "object") {
      for (const child of Object.values(value)) {
        walk(child);
      }
    }
  }

  walk(entry?.def);

  return [...new Set(definitions)];
}

function scoreMerriamDefinition(
  definition: string,
  partOfSpeech: string,
  preferredPOS: string
) {
  return definitionQualityScore("", definition, partOfSpeech, preferredPOS);
}

async function merriamDictionary(
  word: string,
  preferredPOS: string,
  reference: "sd3" | "sd2",
  key: string
): Promise<MerriamResult | null> {
  if (!key) return null;

  try {
    const url =
      `https://www.dictionaryapi.com/api/v3/references/${reference}/json/` +
      `${encodeURIComponent(word)}?key=${encodeURIComponent(key)}`;

    const response = await fetch(url, {
      headers: {
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(2500)
    });

    if (!response.ok) return null;

    const data = await response.json() as any[];


    if (!Array.isArray(data) || !data.length) return null;

    // A string array means Merriam-Webster returned spelling suggestions.
    if (typeof data[0] === "string") return null;

    const candidates: Array<{
      meaning: string;
      partOfSpeech: string;
      score: number;
    }> = [];

    for (const entry of data) {
      const partOfSpeech =
        typeof entry?.fl === "string"
          ? entry.fl
          : "";

      const definitions = merriamDefinitions(entry);

      for (const definition of definitions) {
        const learnerMeaning = learnerFriendlyMeaning(word, definition);
        if (!learnerMeaning) continue;

        candidates.push({
          meaning: learnerMeaning,
          partOfSpeech,
          score: scoreMerriamDefinition(learnerMeaning, partOfSpeech, preferredPOS)
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);

    if (!candidates.length || candidates[0].score < 0) return null;

    return {
      meaning: candidates[0].meaning,
      partOfSpeech: candidates[0].partOfSpeech
    };
  } catch {
    return null;
  }
}

async function merriamWebster(
  word: string,
  preferredPOS: string
): Promise<MerriamResult | null> {
  const secrets =
    env as unknown as Record<string, string | undefined>;

  const intermediateKey =
    secrets.MERRIAM_WEBSTER_INTERMEDIATE_KEY || "";

  const elementaryKey =
    secrets.MERRIAM_WEBSTER_ELEMENTARY_KEY || "";

  // Intermediate first because it gives us broader vocabulary.
  const intermediate = await merriamDictionary(
    word,
    preferredPOS,
    "sd3",
    intermediateKey
  );

  if (intermediate) return intermediate;

  // Elementary is an excellent simple-language fallback.
  return await merriamDictionary(
    word,
    preferredPOS,
    "sd2",
    elementaryKey
  );
}


async function freeDictionary(word: string, preferredPOS = "", context = "") {
  try {
    const response = await fetch(
      "https://api.dictionaryapi.dev/api/v2/entries/en/" +
        encodeURIComponent(word),
      { signal: AbortSignal.timeout(2200) }
    );

    if (!response.ok) return null;

    const data = await response.json() as any[];

    const candidates: Array<{meaning: string; partOfSpeech: string; score: number}> = [];
    let phonetic = "";

    for (const entry of data || []) {
      if (!phonetic && entry?.phonetic) {
        phonetic = String(entry.phonetic);
      }

      for (const p of entry?.phonetics || []) {
        if (!phonetic && p?.text) {
          phonetic = String(p.text);
        }
      }

      for (const meaning of entry?.meanings || []) {
        for (const definition of meaning?.definitions || []) {
          if (!definition?.definition) continue;

          const text = learnerFriendlyMeaning(word, shorten(String(definition.definition)));

          if (isGrammarDefinition(text)) continue;

          if (!text) continue;
          const partOfSpeech = String(meaning.partOfSpeech || "");
          candidates.push({
            meaning: text,
            partOfSpeech,
            score: definitionQualityScore(
              word,
              text,
              partOfSpeech,
              preferredPOS,
              context,
              String(definition.example || "")
            )
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    if (!candidates.length || candidates[0].score < 0) return null;

    return {
      word,
      meaning: candidates[0].meaning,
      phonetic,
      partOfSpeech: candidates[0].partOfSpeech,
      source: "dictionaryapi"
    };
  } catch {
    return null;
  }
}

async function wiktionary(word: string, preferredPOS = "", context = "") {
  try {
    const response = await fetch(
      "https://en.wiktionary.org/api/rest_v1/page/definition/" +
        encodeURIComponent(word),
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "LetsChatEnglish/1.0"
        },
        signal: AbortSignal.timeout(2200)
      }
    );

    if (!response.ok) return null;

    const data = await response.json() as Record<string, any[]>;

    const english =
      data.en ||
      Object.values(data).flat().filter(
        (item: any) =>
          String(item?.language || "").toLowerCase() === "english"
      );

    if (!Array.isArray(english)) return null;

    const candidates: Array<{meaning: string; partOfSpeech: string; score: number}> = [];

    for (const entry of english) {
      for (const item of entry?.definitions || []) {
        if (!item?.definition) continue;

        const rawDefinition = String(item.definition);

        // Reject malformed Wiktionary output containing stylesheet/CSS text.
        if (
          /\.mw-parser-output|@media|font-size\s*:|display\s*:|margin\s*:|padding\s*:/i.test(
            rawDefinition
          )
        ) {
          continue;
        }

        const meaning = learnerFriendlyMeaning(word, shorten(rawDefinition));

        if (!meaning || isGrammarDefinition(meaning)) continue;
        const partOfSpeech = String(entry?.partOfSpeech || "");
        candidates.push({
          meaning,
          partOfSpeech,
          score: definitionQualityScore(
            word,
            meaning,
            partOfSpeech,
            preferredPOS,
            context,
            plainText(JSON.stringify(item?.examples || ""))
          )
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    if (!candidates.length || candidates[0].score < 0) return null;

    return {
      word,
      meaning: candidates[0].meaning,
      phonetic: "",
      partOfSpeech: candidates[0].partOfSpeech,
      source: "wiktionary"
    };
  } catch {
    return null;
  }
}

function friendlyFallback(original: string, base: string, meaning = "") {
  if (original.endsWith("ly") && base !== original) {
    return contextualFormMeaning(original, base, meaning);
  }

  return "";
}

function preferredBasePartOfSpeech(original: string, preferredPOS: string) {
  if (original.endsWith("ly")) return "adjective";
  if (original.endsWith("ing") || original.endsWith("ed")) return "verb";
  if (original.endsWith("s") && preferredPOS === "noun") return "noun";
  return preferredPOS;
}

function builtInResult(word: string) {
  const learner = LEARNER_MEANINGS[word];
  if (!learner) return null;
  return {
    word,
    meaning: learner.meaning,
    phonetic: learner.phonics || "",
    partOfSpeech: learner.partOfSpeech || "",
    source: "learner"
  };
}



function arpabetToEasyPhonics(value: string) {
  if (!value) return "";

  const phones = value.trim().split(/\s+/);

  const vowels: Record<string, string> = {
    AA:"ah", AE:"a", AH:"uh", AO:"aw",
    AW:"ow", AY:"eye", EH:"eh", ER:"ur",
    EY:"ay", IH:"ih", IY:"ee", OW:"oh",
    OY:"oy", UH:"oor", UW:"oo"
  };

  const consonants: Record<string, string> = {
    B:"b", CH:"ch", D:"d", DH:"th", F:"f",
    G:"g", HH:"h", JH:"j", K:"k", L:"l",
    M:"m", N:"n", NG:"ng", P:"p", R:"r",
    S:"s", SH:"sh", T:"t", TH:"th", V:"v",
    W:"w", Y:"y", Z:"z", ZH:"zh"
  };

  type Phone = {
    base: string;
    stress: string;
    sound: string;
    vowel: boolean;
  };

  const parsed: Phone[] = phones.map(raw => {
    const match = raw.match(/^([A-Z]+)([012])?$/);
    const base = match?.[1] || raw;
    const stress = match?.[2] || "";
    const vowel = Object.prototype.hasOwnProperty.call(vowels, base);

    return {
      base,
      stress,
      vowel,
      sound: vowel ? vowels[base] : (consonants[base] || base.toLowerCase())
    };
  });

  const vowelIndexes = parsed
    .map((p, i) => p.vowel ? i : -1)
    .filter(i => i >= 0);

  if (!vowelIndexes.length) {
    return parsed.map(p => p.sound).join("");
  }

  const syllables: Phone[][] = [];
  let start = 0;

  for (let v = 0; v < vowelIndexes.length; v++) {
    const currentVowel = vowelIndexes[v];
    const nextVowel = vowelIndexes[v + 1];

    if (nextVowel === undefined) {
      syllables.push(parsed.slice(start));
      break;
    }

    const between = nextVowel - currentVowel - 1;

    let split;

    if (between <= 0) {
      split = nextVowel;
    } else if (between === 1) {
      const consonant = parsed[currentVowel + 1]?.base;

      // Common English endings such as city, growing, slowly.
      const keepWithFirst = new Set([
        "T","D","K","G","P","B","M","N","NG","S","Z","F","V"
      ]);

      split = keepWithFirst.has(consonant)
        ? nextVowel
        : currentVowel + 1;
    } else {
      // Split a consonant cluster between syllables.
      split = nextVowel - 1;
    }

    syllables.push(parsed.slice(start, split));
    start = split;
  }

  let result = syllables.map(parts => {
    let text = parts.map(p => p.sound).join("");

    // Make common English sound combinations friendlier.
    text = text
      .replace(/ihng$/i, "ing")
      .replace(/uhng$/i, "ung")
      .replace(/eeng$/i, "eeng");

    const stressed = parts.some(p => p.stress === "1");

    return stressed ? text.toUpperCase() : text.toLowerCase();
  });

  return result.join("-");
}

async function pronunciationFallback(word: string) {
  try {
    const response = await fetch(
      "https://api.datamuse.com/words?sp=" +
        encodeURIComponent(word) +
        "&md=r&max=3",
      { signal: AbortSignal.timeout(1800) }
    );

    if (!response.ok) return "";

    const data = await response.json() as any[];

    const exact =
      data.find((item: any) =>
        String(item?.word || "").toLowerCase() === word.toLowerCase()
      ) || data[0];

    const tags = Array.isArray(exact?.tags) ? exact.tags : [];

    const pronunciation =
      tags.find((tag: string) => tag.startsWith("pron:")) || "";

    const raw = pronunciation.replace(/^pron:/, "").trim();
    return raw ? arpabetToEasyPhonics(raw) : "";
  } catch {
    return "";
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const original = clean(url.searchParams.get("word") || "");
  const context = cleanContext(url.searchParams.get("context") || "", 1500);
  const preferredPOS = preferredPartOfSpeech(original, context);

  if (!original || original.length > 60) {
    return Response.json(
      {
        ok: false,
        meaning: "Select a valid English word.",
        phonetic: ""
      },
      { status: 400 }
    );
  }

  const contextual = contextualLearnerMeaning(original.toLowerCase(), context);
  const learner = contextual || LEARNER_MEANINGS[original.toLowerCase()];

  if (learner) {
    return Response.json({
      ok: true,
      original,
      word: original,
      meaning: learner.meaning,
      phonetic: learner.phonics || "",
      phonics: learner.phonics || "",
      partOfSpeech: learner.partOfSpeech || preferredPOS || "",
      source: contextual ? "contextual-learner" : "learner"
    });
  }

  // Student dictionaries first.
  const merriam = await merriamWebster(
    original,
    preferredPOS
  );

  if (merriam) {
    const phonics =
      await pronunciationFallback(original);

    return Response.json({
      ok: true,
      original,
      word: original,
      meaning: merriam.meaning,
      phonetic: phonics,
      phonics,
      partOfSpeech:
        merriam.partOfSpeech ||
        preferredPOS ||
        "",
      source: "merriam-webster"
    });
  }

  const forms = baseForms(original);

  // For derived forms such as growing, slowly, warmer, tested, etc.,
  // prefer the useful base-word meaning before accepting an unrelated
  // dictionary sense for the inflected form.
  if (forms.length > 1) {
    for (const form of forms.slice(1)) {
      const basePOS = preferredBasePartOfSpeech(original, preferredPOS);
      const baseResult =
        builtInResult(form) ||
        await freeDictionary(form, basePOS, context) ||
        await wiktionary(form, basePOS, context);

      if (baseResult) {
        const meaning =
          contextualFormMeaning(original, form, baseResult.meaning);

        const phonetic =
          await pronunciationFallback(original) ||
          baseResult.phonetic ||
          await pronunciationFallback(form);

        return Response.json({
          ok: true,
          original,
          word: form,
          meaning,
          phonetic,
          partOfSpeech: preferredPOS || baseResult.partOfSpeech || "",
          baseForm: form,
          source: baseResult.source || "derived"
        });
      }
    }
  }

  // Exact form next
  const exactDictionary = await freeDictionary(original, preferredPOS, context);

  if (exactDictionary) {
    return Response.json({
      ok: true,
      original,
      ...exactDictionary
    });
  }

  const exactWiktionary = await wiktionary(original, preferredPOS, context);

  if (exactWiktionary) {
    return Response.json({
      ok: true,
      original,
      ...exactWiktionary
    });
  }

  // Then try base forms
  for (const form of forms.slice(1)) {
    const basePOS = preferredBasePartOfSpeech(original, preferredPOS);
    const result =
      builtInResult(form) ||
      await freeDictionary(form, basePOS, context) ||
      await wiktionary(form, basePOS, context);

    if (result) {
      const fallback = friendlyFallback(original, form, result.meaning);

      // Never give an -ly adverb the raw meaning of its base adjective.
      // Example: "regularly" must not inherit an unrelated meaning of "regular".
      if (original.endsWith("ly") && form !== original && !fallback) {
        continue;
      }

      const phonetic =
        result.phonetic ||
        await pronunciationFallback(original) ||
        await pronunciationFallback(form);

      return Response.json({
        ok: true,
        original,
        word: form,
        meaning: fallback || contextualFormMeaning(original, form, result.meaning),
        phonetic,
        partOfSpeech: preferredPOS || result.partOfSpeech || "",
        baseForm: form,
        source: result.source || "derived"
      });
    }
  }

  return Response.json({
    ok: true,
    original,
    word: original,
    meaning:
      "Meaning unavailable right now. Try another word or use the sentence below for context.",
    phonetic: "",
    partOfSpeech: ""
  });
}
