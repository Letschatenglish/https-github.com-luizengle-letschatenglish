export type VocabularyCardMetadata = {
  term: string;
  phonics: string;
  meaning: string;
  sentence: string;
  source: string;
  partOfSpeech: string;
};

function clean(value: unknown, max: number) {
  return typeof value === "string"
    ? value.replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

export function cleanVocabularyTerm(value: unknown) {
  return clean(value, 160)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');
}

export function vocabularyCardKey(value: unknown) {
  return cleanVocabularyTerm(value).toLocaleLowerCase("en");
}

function meaningQuality(value: string) {
  if (!value) return 0;
  if (/meaning unavailable|definition (?:temporarily )?unavailable|review this word in context/i.test(value)) {
    return 1;
  }
  return Math.min(100, 20 + value.length);
}

function preferUseful(incoming: string, existing: string) {
  return incoming && meaningQuality(incoming) >= meaningQuality(existing)
    ? incoming
    : existing || incoming;
}

export function normalizeVocabularyCard(input: Partial<VocabularyCardMetadata>) {
  return {
    term: cleanVocabularyTerm(input.term),
    phonics: clean(input.phonics, 120),
    meaning: clean(input.meaning, 1000),
    sentence: clean(input.sentence, 1500),
    source: clean(input.source, 300),
    partOfSpeech: clean(input.partOfSpeech, 80),
  } satisfies VocabularyCardMetadata;
}

export function mergeVocabularyCard(
  existingInput: Partial<VocabularyCardMetadata>,
  incomingInput: Partial<VocabularyCardMetadata>,
) {
  const existing = normalizeVocabularyCard(existingInput);
  const incoming = normalizeVocabularyCard(incomingInput);
  const useIncomingContext =
    meaningQuality(incoming.meaning) >= meaningQuality(existing.meaning);

  return {
    term: incoming.term || existing.term,
    phonics: incoming.phonics || existing.phonics,
    meaning: preferUseful(incoming.meaning, existing.meaning),
    sentence: useIncomingContext
      ? incoming.sentence || existing.sentence
      : existing.sentence || incoming.sentence,
    source: useIncomingContext
      ? incoming.source || existing.source
      : existing.source || incoming.source,
    partOfSpeech: incoming.partOfSpeech || existing.partOfSpeech,
  } satisfies VocabularyCardMetadata;
}
