import { readFile, writeFile } from "node:fs/promises";

const sourceUrl = new URL("../data/phrasal-verbs.json", import.meta.url);
const outputUrl = new URL("../public/data/phrasal-verbs-library.json", import.meta.url);
const TARGET = 4000;

const unsafe = /\b(erection|have sex|sexual relationship|pornograph|masturbat|orgasm)\b/i;
const weakMeaning = /^(same as|used for |if you |to begin to do something$)/i;
const commonA1 = new Set([
  "come back", "come in", "get up", "go away", "go back", "go in", "go out",
  "grow up", "look at", "look for", "pick up", "put down", "sit down", "stand up",
  "take off", "turn off", "turn on", "wake up",
]);
const commonA2 = new Set([
  "break down", "bring back", "call back", "call off", "carry on", "come across",
  "come on", "fill in", "find out", "get along", "get back", "get on", "get over",
  "give back", "give up", "go ahead", "hang out", "hold on", "keep on", "look after",
  "look out", "run out", "set up", "show up", "take away", "throw away", "try on",
  "work out",
]);
const preferredMeanings = new Map([
  ["break down", /stop working|stops working/i],
  ["call off", /cancel/i],
  ["carry on", /continue/i],
  ["come across", /find.*unexpected|meet.*chance/i],
  ["fill in", /complete.*form|write.*information/i],
  ["find out", /discover|learn.*information/i],
  ["get along", /friendly|relationship/i],
  ["get over", /recover/i],
  ["get up", /out of bed/i],
  ["give up", /stop doing something that you are trying|stop trying/i],
  ["grow up", /baby or young child.*adult/i],
  ["hang out", /spend time/i],
  ["look after", /take care of someone or something and make certain/i],
  ["look for", /try.*find|search/i],
  ["pick up", /lift|collect someone/i],
  ["put down", /place.*surface|stop holding/i],
  ["run out", /none left|used all/i],
  ["set up", /start.*business|arrange|prepare/i],
  ["show up", /arrive|appear/i],
  ["take off", /remove.*clothes|aircraft.*ground/i],
  ["throw away", /get rid|discard/i],
  ["turn off", /stop.*machine|switch off/i],
  ["turn on", /equipment start working|start using a supply/i],
  ["wake up", /stop sleeping/i],
  ["work out", /physical exercise as a way of keeping fit/i],
]);

function words(value) {
  return new Set((value.toLowerCase().match(/[a-z]+/g) || []).filter(word => word.length > 3));
}

function chooseExample(meaning, examples = []) {
  const meaningWords = words(meaning);
  const suitable = examples.filter(example =>
    example && example.length >= 18 && example.length <= 220 && !unsafe.test(example)
  );
  suitable.sort((a, b) => {
    const overlap = value => [...words(value)].filter(word => meaningWords.has(word)).length;
    return overlap(b) - overlap(a) || a.length - b.length;
  });
  return suitable[0] || "";
}

function categoryFor(meaning) {
  const text = meaning.toLowerCase();
  if (/work|business|company|job|meeting|money|cost|pay|sell|buy/.test(text)) return "Work & Business";
  if (/travel|journey|car|train|plane|road|arrive|leave a place/.test(text)) return "Travel & Movement";
  if (/friend|relationship|family|person|people|someone/.test(text)) return "People & Relationships";
  if (/computer|internet|phone|machine|equipment/.test(text)) return "Technology & Things";
  if (/speak|say|tell|talk|write|read|explain|understand/.test(text)) return "Communication";
  if (/eat|drink|food|cook/.test(text)) return "Food & Drink";
  if (/health|ill|pain|recover|exercise|body/.test(text)) return "Health & Wellbeing";
  if (/school|study|learn|course|exam/.test(text)) return "Learning";
  return "Everyday English";
}

function levelFor(verb, frequency, extraSense) {
  if (commonA1.has(verb) && !extraSense) return "A1";
  if (commonA2.has(verb) && !extraSense) return "A2";
  if (frequency >= 4 && !extraSense) return "B1";
  if (frequency >= 3) return "B2";
  if (frequency >= 1) return "C1";
  return "C2";
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const source = JSON.parse(await readFile(sourceUrl, "utf8"));
const primary = [];
const additional = [];

for (const [verb, item] of Object.entries(source)) {
  const frequency = Number(item.frequency || 0);
  const essential = Array.isArray(item.tags) && item.tags.includes("ESSENTIAL");
  const seen = new Set();
  const meanings = (item.descriptions || [])
    .map((meaning, sourceIndex) => ({ meaning: String(meaning).trim(), sourceIndex }))
    .filter(({ meaning }) => {
      const key = meaning.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (!meaning || unsafe.test(meaning) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(value => ({
      ...value,
      score:
        frequency * 100 +
        (essential ? 160 : 0) +
        (preferredMeanings.get(verb)?.test(value.meaning) ? 250 : 0) +
        (weakMeaning.test(value.meaning) ? -80 : 0) +
        (chooseExample(value.meaning, item.examples) ? 25 : 0) -
        Math.min(value.meaning.length, 240) / 20,
    }))
    .sort((a, b) => b.score - a.score || a.sourceIndex - b.sourceIndex);

  if (!meanings.length) continue;

  const makeEntry = (candidate, extraSense) => ({
    id: `${slug(verb)}-${candidate.sourceIndex + 1}`,
    verb,
    meaning: candidate.meaning[0].toUpperCase() + candidate.meaning.slice(1).replace(/[.!?]*$/, "."),
    example: chooseExample(candidate.meaning, item.examples),
    level: levelFor(verb, frequency, extraSense),
    category: categoryFor(candidate.meaning),
    frequency,
    sense: candidate.sourceIndex + 1,
    derivatives: (item.derivatives || []).slice(0, 5),
    synonyms: (item.synonyms || []).slice(0, 5),
    score: candidate.score - (extraSense ? 18 : 0),
  });

  primary.push(makeEntry(meanings[0], false));
  for (const candidate of meanings.slice(1)) additional.push(makeEntry(candidate, true));
}

additional.sort((a, b) => b.score - a.score || a.verb.localeCompare(b.verb) || a.sense - b.sense);
const selected = [...primary, ...additional.slice(0, Math.max(0, TARGET - primary.length))]
  .slice(0, TARGET)
  .sort((a, b) => a.verb.localeCompare(b.verb) || b.score - a.score || a.sense - b.sense)
  .map(({ score, ...entry }, index) => ({ ...entry, id: `pv-${String(index + 1).padStart(4, "0")}` }));

if (selected.length !== TARGET) {
  throw new Error(`Expected ${TARGET} entries, created ${selected.length}.`);
}

const payload = {
  title: "Let’s Chat English Phrasal Verbs Library",
  version: 1,
  entryCount: selected.length,
  verbCount: new Set(selected.map(entry => entry.verb)).size,
  note: "Levels are suggested study levels. Pronunciation is provided by the learner's browser voice.",
  entries: selected,
};

await writeFile(outputUrl, `${JSON.stringify(payload)}\n`, "utf8");
console.log(`Created ${payload.entryCount} entries across ${payload.verbCount} phrasal verbs.`);
