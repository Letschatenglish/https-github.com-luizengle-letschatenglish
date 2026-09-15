import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  cleanVocabularyTerm,
  mergeVocabularyCard,
  vocabularyCardKey,
} from "../lib/vocabulary-card.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

async function collectHtml(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(root, full).replaceAll("\\", "/").toLowerCase();
    if (entry.isDirectory()) {
      if (!rel.includes("backup")) files.push(...await collectHtml(full));
    } else if (
      entry.name.endsWith(".html") &&
      !rel.includes(".before-") &&
      !rel.includes(".backup")
    ) {
      files.push(full);
    }
  }
  return files;
}

test("shared vocabulary popup covers every learner-facing static page", async () => {
  const files = await collectHtml(join(root, "public"));
  const intentionalAdminPages = new Set(["public/app-device-stats.html"]);
  let checked = 0;

  for (const file of files) {
    const rel = relative(root, file).replaceAll("\\", "/");
    if (intentionalAdminPages.has(rel)) continue;
    const html = await readFile(file, "utf8");
    assert.match(html, /vocabulary-highlighter\.js\?v=20260910-hubs-1/, rel);
    checked += 1;
  }

  assert.ok(checked >= 55, `Expected broad static coverage, found ${checked}`);
  const layout = await readFile(join(root, "app", "layout.tsx"), "utf8");
  assert.match(layout, /\/activities\/vocabulary-highlighter\.js\?v=20260910-hubs-1/);
});

test("popup eligibility keeps learning text and excludes interface chrome", async () => {
  const source = await readFile(
    join(root, "public", "activities", "vocabulary-highlighter.js"),
    "utf8",
  );

  for (const selector of [
    "button", "input", "textarea", "select", "nav", "header", "footer",
    "[role=button]", ".score", ".scoreboard", ".timer", ".progress", ".controls",
  ]) assert.ok(source.includes(selector), `Missing UI exclusion: ${selector}`);

  assert.match(source, /document\.addEventListener\("mouseup",selectionFinished\)/);
  assert.match(source, /document\.addEventListener\("touchend",selectionFinished\)/);
  assert.match(source, /data-lce-vocabulary-term/);
});

test("full words, phrasal verbs, and idioms remain complete card terms", async () => {
  const highlighter = await readFile(
    join(root, "public", "activities", "vocabulary-highlighter.js"),
    "utf8",
  );
  const toefl = await readFile(
    join(root, "public", "activities", "toefl-interactive-practice-test.html"),
    "utf8",
  );
  const phrasalLibrary = await readFile(
    join(root, "public", "activities", "phrasal-verbs-library.html"),
    "utf8",
  );

  assert.match(highlighter, /dictionaryIsExpression \? dictionaryTerm : selected/);
  assert.match(highlighter, /pending\.term=savedTerm/);
  assert.doesNotMatch(highlighter, /pending\.term=lookupTerm/);
  assert.doesNotMatch(highlighter, /vocabularyFallbackTerm/);
  assert.match(highlighter, /selected\.length>160/);
  assert.match(toefl, /data-lce-vocabulary-term/);
  assert.ok(toefl.includes("escapeHtml(word.stem+' + ')+correctEnding+' = '+completedWord"));
  assert.match(highlighter, /node\.closest\("\.feedback"\)\?\.querySelector/);
  assert.match(phrasalLibrary, /partOfSpeech:"Phrasal verb"/);
});

test("duplicate cards normalize terms and merge metadata without losing a useful meaning", () => {
  assert.equal(cleanVocabularyTerm("  Give   up  "), "Give up");
  assert.equal(vocabularyCardKey("Give  Up"), vocabularyCardKey("give up"));

  const existing = {
    term: "give up",
    phonics: "GIV UHP",
    meaning: "To stop trying to do something.",
    sentence: "Do not give up.",
    source: "Lesson A",
    partOfSpeech: "Phrasal verb",
  };
  const weakDuplicate = {
    term: " GIVE   UP ",
    meaning: "Review this word in context.",
    sentence: "",
    source: "",
  };
  const mergedWeak = mergeVocabularyCard(existing, weakDuplicate);
  assert.equal(mergedWeak.term, "GIVE UP");
  assert.equal(mergedWeak.meaning, existing.meaning);
  assert.equal(mergedWeak.phonics, existing.phonics);
  assert.equal(mergedWeak.partOfSpeech, "Phrasal verb");
  assert.equal(mergedWeak.sentence, existing.sentence);

  const richUpdate = mergeVocabularyCard(existing, {
    term: "give up",
    meaning: "To stop doing or attempting something.",
    sentence: "She gave up smoking.",
    source: "Health lesson (/activities/health.html)",
  });
  assert.equal(richUpdate.meaning, "To stop doing or attempting something.");
  assert.equal(richUpdate.sentence, "She gave up smoking.");
  assert.equal(richUpdate.partOfSpeech, "Phrasal verb");
});

test("local fallback, account sync, metadata schema, and Academy PWA share one flow", async () => {
  const highlighter = await readFile(join(root, "public", "activities", "vocabulary-highlighter.js"), "utf8");
  const flashcards = await readFile(join(root, "public", "activities", "my-vocabulary-flashcards.html"), "utf8");
  const api = await readFile(join(root, "app", "api", "vocabulary-flashcards", "route.ts"), "utf8");
  const academy = await readFile(join(root, "public", "academy", "index.html"), "utf8");
  const serviceWorker = await readFile(join(root, "public", "academy", "sw.js"), "utf8");
  const migration = await readFile(join(root, "migrations", "20260831_vocabulary_metadata.sql"), "utf8");

  assert.match(highlighter, /lceVocabularyFlashcardsV1/);
  assert.match(highlighter, /saveCardToAccount\(merged\)/);
  assert.match(highlighter, /Log in to sync between devices/);
  assert.match(highlighter, /partOfSpeech:card\.partOfSpeech/);
  assert.match(flashcards, /async function importLocalCards/);
  assert.match(flashcards, /needsMerge/);
  assert.match(flashcards, /partOfSpeech:card\.partOfSpeech/);
  assert.match(api, /mergeVocabularyCard/);
  assert.match(api, /part_of_speech AS partOfSpeech/);
  assert.match(migration, /ADD COLUMN part_of_speech/);
  assert.match(academy, /href="\/activities\/my-vocabulary-flashcards\.html"/);
  assert.match(academy, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(serviceWorker, /lce-academy-v15-hubs/);
  assert.match(serviceWorker, /\/activities\/vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(serviceWorker, /\/activities\/my-vocabulary-flashcards\.html/);
});

test("mobile popup keeps its save controls visible above the safe area", async () => {
  const highlighter = await readFile(join(root, "public", "activities", "vocabulary-highlighter.js"), "utf8");
  assert.match(highlighter, /@media\(max-width:600px\)/);
  assert.match(highlighter, /bottom:0!important/);
  assert.match(highlighter, /max-height:min\(78dvh,680px\)/);
  assert.match(highlighter, /padding:12px 16px max\(14px,env\(safe-area-inset-bottom\)\)/);
  assert.match(highlighter, /position:sticky/);
});
