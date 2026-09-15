import assert from "node:assert/strict";
import fs from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";
import { selectPhrasalVerbSense } from "../lib/phrasal-verb-senses.ts";
import {
  selectLaunchContextualMeaning,
  selectMatchContextualMeaning,
  selectTurnContextualMeaning,
} from "../lib/vocabulary-contextual-meanings.ts";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);

async function render(path = "/") {
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

test("homepage renders the global SEO structure", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Online English Lessons &amp; Speaking Practice \| Let’s Chat English<\/title>/i);
  assert.match(html, /Your ideas deserve/);
  assert.match(html, /of English Tutors on Preply/);
  assert.match(html, /Top 5%/);
  assert.doesNotMatch(html, /Top 10%|2,500/);
  assert.match(html, /4.9★/);
  assert.match(html, /Professional Tutor/);
  assert.match(html, /Alexa, open Let’s English/);
  assert.match(html, /Live &amp; available on Alexa/);
  const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  assert.equal((visibleHtml.match(/src="\/lets-chat-english-logo.jpg"/g) ?? []).length, 1);
  assert.match(html, /2,800\+/);
  assert.match(html, /The 5C Method/);
  assert.match(html, /Business English/);
  assert.match(html, /Portuguese Spirits Business English Voice Lab/);
  assert.match(html, /href="\/activities\/portuguese-spirits-business-english-voice-lab\.html"/);
  assert.match(html, /English for Engineers/);
  assert.match(html, /english-lessons-brazil/);
  assert.match(html, /english-lessons-europe/);
  assert.match(html, /aria-label="View website in English"/);
  assert.match(html, /aria-label="Ver site em português"/);
  assert.match(html, /src="\/lets-chat-english-logo\.jpg" alt="Let’s Chat English logo with Brazilian and United States flags"/);
  assert.match(html, /🇺🇸/);
  assert.match(html, /🇧🇷/);
  assert.match(html, /\/og\.png/);
  assert.match(html, /meta name="keywords"/i);
  assert.doesNotMatch(html, /Preply[^<]*(logo|badge)/i);
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(styles, /\.site-header \.brand img \{[^}]*object-fit: contain;/);
  assert.match(html, /Previous page/);
  assert.match(styles, /\.page-back-button/);
});


test("all student-facing pages keep return navigation and vocabulary flashcards", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));
  const activitiesRoot = join(projectRoot, "public", "activities");
  const activityFiles = [];

  async function collectActivities(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const rel = relative(activitiesRoot, full).replaceAll("\\", "/");
      const lower = rel.toLowerCase();

      if (entry.isDirectory()) {
        if (lower.includes("backup")) continue;
        await collectActivities(full);
        continue;
      }

      if (
        entry.isFile() &&
        entry.name.endsWith(".html") &&
        !lower.includes(".before-") &&
        !lower.includes(".backup") &&
        !lower.includes("backups-")
      ) {
        activityFiles.push(full);
      }
    }
  }

  await collectActivities(activitiesRoot);
  assert.ok(activityFiles.length > 20, "Expected active standalone activities");

  for (const full of activityFiles) {
    const html = await readFile(full, "utf8");
    const rel = relative(projectRoot, full).replaceAll("\\", "/");

    assert.ok(
      html.includes("activity-back.js") || html.includes("history.back("),
      `${rel} needs Return / Previous Page support`,
    );

    assert.ok(
      [
        "vocabulary-highlighter.js",
        "lceVocabularyFlashcardsV1",
        "/api/vocabulary-flashcards",
        "Add to Flashcards",
        "Add to Vocabulary",
      ].some(marker => html.includes(marker)),
      `${rel} needs Add to Flashcards support`,
    );
  }

  const layout = await readFile(join(projectRoot, "app", "layout.tsx"), "utf8");
  assert.match(
    layout,
    /\/activities\/vocabulary-highlighter\.js/,
    "Main website must load vocabulary highlighting globally",
  );

  const highlighter = await readFile(
    join(projectRoot, "public", "activities", "vocabulary-highlighter.js"),
    "utf8",
  );
  assert.ok(
    highlighter.includes("/api/vocabulary-flashcards") ||
      highlighter.includes("lceVocabularyFlashcardsV1"),
    "Vocabulary highlighter must keep flashcard saving support",
  );

  const siteChrome = await readFile(join(projectRoot, "app", "site-chrome.tsx"), "utf8");
  assert.match(
    siteChrome,
    /PageBackButton/,
    "Shared website header must keep Previous Page support",
  );

  const appRoot = join(projectRoot, "app");
  const appPages = [];

  async function collectAppPages(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);

      if (entry.isDirectory()) {
        await collectAppPages(full);
      } else if (entry.isFile() && entry.name === "page.tsx") {
        appPages.push(full);
      }
    }
  }

  await collectAppPages(appRoot);

  for (const full of appPages) {
    const source = await readFile(full, "utf8");
    const rel = relative(projectRoot, full).replaceAll("\\", "/");

    assert.ok(
      source.includes("<Header") ||
        source.includes("PageBackButton") ||
        source.includes("Return to Games") ||
        source.includes("history.back("),
      `${rel} needs Return / Previous Page navigation`,
    );
  }

  const academy = await readFile(
    join(projectRoot, "public", "academy", "index.html"),
    "utf8",
  );

  assert.match(
    academy,
    /Return to the Let’s Chat English website/,
    "Academy must keep its return-to-website control",
  );

  assert.match(
    academy,
    /\/activities\/vocabulary-highlighter\.js/,
    "Academy must keep vocabulary / flashcard support",
  );
});

test("device analytics loads across the main site and every active public HTML experience", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /<script src="\/app-device-tracker\.js" defer=""><\/script>/i);

  const activityRoot = new URL("../public/activities/", import.meta.url);
  const activityFiles = (await readdir(activityRoot))
    .filter((name) => name.endsWith(".html") && !name.includes(".before-") && !name.includes(".backup."));
  const starterRoot = new URL("beginner-bridge/", activityRoot);
  const starterFiles = (await readdir(starterRoot))
    .filter((name) => name.endsWith(".html") && !name.includes(".before-") && !name.includes(".backup."));
  const beginnerPartTwo = new URL("english-from-zero-part-2/index.html", activityRoot);
  const publicPages = [
    new URL("../public/academy/index.html", import.meta.url),
    ...activityFiles.map((name) => new URL(name, activityRoot)),
    ...starterFiles.map((name) => new URL(name, starterRoot)),
    beginnerPartTwo,
  ];

  assert.ok(publicPages.length >= 54);
  for (const page of publicPages) {
    const html = await readFile(page, "utf8");
    assert.equal((html.match(/app-device-tracker\.js/g) || []).length, 1, `${page.pathname} must load device tracking exactly once`);
  }

  const dashboard = await readFile(new URL("../public/app-device-stats.html", import.meta.url), "utf8");
  assert.doesNotMatch(dashboard, /app-device-tracker\.js/);
});

test("every standalone activity includes the shared previous-page control", async () => {
  const activities = new URL("../public/activities/", import.meta.url);
  const files = (await readdir(activities)).filter((name) => name.endsWith(".html") && !name.includes(".before-") && !name.includes(".backup."));
  assert.ok(files.length >= 13);
  for (const name of files) {
    const html = await readFile(new URL(name, activities), "utf8");
    const sharedControl = /<script src="activity-back\.js"><\/script>/.test(html);
    const ownControl = /href=["']\/(?:exercises|games|activities)?\/?["']/i.test(html) && /(return|back|website|games|practice)/i.test(html);
    assert.ok(sharedControl || ownControl, `${name} is missing a previous-page or site navigation control`);
  }
  const control = await readFile(new URL("activity-back.js", activities), "utf8");
  assert.match(control, /window\.history\.back\(\)/);
  assert.match(control, /window\.location\.assign\("\/exercises"\)/);
  assert.match(control, /dataset\.lceVoiceAssistant/);
  assert.match(control, /\/voice-assistant\?popup=1/);
});

test("Patient History vocabulary saves into Academy flashcards", async () => {
  const patientHistory = await readFile(
    new URL("../public/activities/patient-history-taking-class-activity.html", import.meta.url),
    "utf8",
  );
  const highlighter = await readFile(
    new URL("../public/activities/vocabulary-highlighter.js", import.meta.url),
    "utf8",
  );
  const flashcards = await readFile(
    new URL("../public/activities/my-vocabulary-flashcards.html", import.meta.url),
    "utf8",
  );
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const api = await readFile(new URL("../app/api/vocabulary-flashcards/route.ts", import.meta.url), "utf8");
  const definitionApi = await readFile(new URL("../app/api/vocabulary-definition/route.ts", import.meta.url), "utf8");
  const migration = await readFile(
    new URL("../migrations/20260829_student_vocabulary.sql", import.meta.url),
    "utf8",
  );

  assert.match(patientHistory, /src="vocabulary-highlighter\.js\?v=20260910-hubs-1"/);
  assert.match(highlighter, /fetch\("\/api\/vocabulary-flashcards"/);
  assert.match(highlighter, /Saved to My Vocabulary Flashcards/);
  assert.match(flashcards, /fetch\(\s*"\/api\/vocabulary-flashcards"/);
  assert.match(academy, /href="\/activities\/my-vocabulary-flashcards\.html"/);
  assert.match(api, /export async function POST/);
  assert.match(api, /INSERT INTO vocabulary_flashcards/);
  assert.match(definitionApi, /professionally:\s*\{[\s\S]*In a polite, calm, respectful, and appropriate way, especially at work\./);
  assert.match(flashcards, /CLEAR_MEANINGS\[term\.toLocaleLowerCase\("en"\)\] \|\| storedMeaning/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS vocabulary_flashcards/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS vocabulary_flashcard_reviews/);
});

test("vocabulary definitions preserve grammatical form and reject vague dictionary wording", async () => {
  const definitionApi = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8",
  );
  assert.match(
    definitionApi,
    /professionally:\s*\{[\s\S]*?meaning: "In a polite, calm, respectful, and appropriate way, especially at work\."[\s\S]*?partOfSpeech: "Adverb"/,
  );
  assert.match(definitionApi, /function definitionQualityScore\(/);
  assert.match(definitionApi, /actualPOS === wantedPOS \? 18 : -18/);
  assert.match(definitionApi, /of or relating to\|relating to\|pertaining to/);
  assert.match(definitionApi, /definition\.example/);
  assert.match(definitionApi, /preferredBasePartOfSpeech/);
  assert.match(definitionApi, /const CONTEXTUAL_MEANINGS/);
  assert.match(definitionApi, /contextualLearnerMeaning/);
  assert.match(
    definitionApi,
    /regularly:\s*\{[\s\S]*?meaning: "Often, or at repeated or usual times\."[\s\S]*?partOfSpeech: "Adverb"/,
  );
  assert.match(
    definitionApi,
    /original\.endsWith\("ly"\) && form !== original && !fallback/,
  );
  assert.match(
    definitionApi,
    /rawDefinition[\s\S]{0,500}mw-parser-output/,
  );
  for (const word of [
    "professionally", "respectfully", "gradually", "breathing", "medication",
    "medications", "radiating", "occupation", "severity", "allergy", "allergies",
    "intermittent", "nauseated", "wheezing", "concern", "expectation",
    "expectations", "confidential", "history", "dose", "frequency", "symptom",
    "symptoms",
  ]) {
    assert.match(definitionApi, new RegExp(`\\n  ${word}: \\{`), `${word} needs a curated learner meaning`);
  }

  const flashcards = await readFile(
    new URL("../public/activities/my-vocabulary-flashcards.html", import.meta.url),
    "utf8",
  );
  assert.match(flashcards, /function meaningNeedsHelp\(/);
  assert.match(flashcards, /async function refreshDefinition\(card\)/);
  assert.match(flashcards, /data\.source==="learner" \|\| data\.source==="contextual-learner"/);
  assert.match(flashcards, /if\(signedIn\) await uploadLocalCard\(card\)/);
});

test("phrasal-verb shards are complete, correctly partitioned, and used before WordNet", async () => {
  const dataRoot = new URL("../public/data/phrasal-verbs/", import.meta.url);
  const manifest = JSON.parse(await readFile(new URL("manifest.json", dataRoot), "utf8"));
  const shardFiles = (await readdir(dataRoot)).filter((name) => /^[a-z_]\.json$/.test(name));
  let entries = 0;
  let senses = 0;

  for (const name of shardFiles) {
    const dictionary = JSON.parse(await readFile(new URL(name, dataRoot), "utf8"));
    for (const [phrase, entry] of Object.entries(dictionary)) {
      const expectedShard = /^[a-z]/.test(phrase) ? phrase[0] : "_";
      assert.equal(name, `${expectedShard}.json`, `${phrase} is in the wrong shard`);
      assert.ok(Array.isArray(entry.meanings) && entry.meanings.length > 0, `${phrase} needs meanings`);
      entries += 1;
      senses += entry.meanings.length;
    }
  }

  assert.equal(entries, manifest.entries);
  assert.equal(senses, manifest.senses);
  assert.equal(entries, 3285);

  const definitionApi = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8",
  );
  assert.ok(
    definitionApi.indexOf("const phrasal = await localPhrasalVerb") <
      definitionApi.indexOf("const exactWordNet = await openEnglishWordNet"),
    "Local phrasal verbs must be checked before Open English WordNet",
  );
  assert.match(definitionApi, /`\/data\/phrasal-verbs\/\$\{first\}\.json`/);
});

test("phrasal-verb sense selection follows sentence context", async () => {
  const cases = [
    [
      "look after",
      "I look after my grandmother every weekend.",
      /take care of someone or something.*everything they need/i,
    ],
    [
      "account for",
      "Electronic goods account for 30% of our exports.",
      /form, use, or produce a particular amount or part/i,
    ],
    [
      "work out",
      "I work out at the gym three times a week.",
      /physical exercise.*keeping fit/i,
    ],
    [
      "work out",
      "We need to work out the answer.",
      /solve a problem by considering the facts/i,
    ],
    [
      "take off",
      "Please take off your coat.",
      /remove something.*piece of clothing/i,
    ],
    [
      "take off",
      "The plane took off.",
      /aircraft takes off.*leaves the ground.*starts flying/i,
    ],
  ];

  for (const [phrase, context, expected] of cases) {
    const shard = JSON.parse(
      await readFile(new URL(`../public/data/phrasal-verbs/${phrase[0]}.json`, import.meta.url), "utf8"),
    );
    const selected = selectPhrasalVerbSense(phrase, shard[phrase].meanings, context);
    assert.match(selected || "", expected, `${phrase}: ${context}`);
  }
});

test("personal vocabulary match game uses each student's saved account and device words", async () => {
  const game = await readFile(
    new URL("../public/activities/my-vocabulary-match.html", import.meta.url),
    "utf8",
  );
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const gamesPage = await readFile(new URL("../app/games/page.tsx", import.meta.url), "utf8");

  assert.ok(game.length > 14_000);
  assert.match(game, /const LOCAL_KEY="lceVocabularyFlashcardsV1"/);
  assert.match(game, /fetch\("\/api\/vocabulary-flashcards"/);
  assert.match(game, /function mergeCards\(local,account\)/);
  assert.match(game, /const sizes=\[4,6,8,10\]/);
  assert.match(game, /selectedWord===selectedMeaning/);
  assert.match(game, /fetch\("\/api\/pronunciation"/);
  assert.match(game, /JSON\.stringify\(\{text:word,speed:\.85\}\)/);
  assert.match(game, /Deepgram pronunciation is temporarily unavailable/);
  assert.doesNotMatch(game, /speechSynthesis|SpeechSynthesisUtterance/);
  assert.match(game, /student’s own saved vocabulary/);
  assert.doesNotMatch(game, /const (?:POOL|QUESTIONS|WORDS)=\[/);
  assert.match(game, /<script src="activity-back\.js"><\/script>/);
  assert.match(game, /<script src="\/app-device-tracker\.js"><\/script>/);
  assert.match(academy, /href:'\/activities\/my-vocabulary-match\.html'/);
  assert.match(academy, /href="\/activities\/my-vocabulary-match\.html"/);
  assert.match(gamesPage, /href: "\/activities\/my-vocabulary-match\.html"/);
  const inlineScripts = [...game.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map(match => match[1])
    .filter(Boolean);
  for (const script of inlineScripts) new Function(script);
});

test("voice assistant is available across site pages and has a dedicated activity window", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /Open LCE Buddy/);
  const response = await render("/voice-assistant");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Talk with LCE Buddy/);
  assert.match(html, /Start talking/);
  assert.match(html, /Return to Games/);
  const route = await readFile(new URL("../app/api/deepgram-token/route.ts", import.meta.url), "utf8");
  assert.match(route, /DEEPGRAM_API_KEY/);
  assert.match(route, /ttl_seconds: 60/);
  assert.match(route, /Cache-Control": "no-store/);
  assert.doesNotMatch(route, /[a-f0-9]{40}/i);
});

test("focused service, international, and learning pages render", async () => {
  for (const [path, title] of [["/business-english", "Business English"], ["/english-for-engineers", "English for Engineers"], ["/english-lessons-brazil", "Aulas de Inglês Online para Profissionais"], ["/english-lessons-europe", "Online English Coaching for European Professionals"], ["/resources", "English Learning Resources"], ["/pdfs", "English PDFs &amp; Worksheets"], ["/daily-challenge", "Daily English Challenge"], ["/exercises", "Interactive English Exercises"], ["/games", "English Learning Games"], ["/nfl-pickem", "NFL Pick'em 2026"], ["/exercises/business-meetings", "Business Meetings Exercise"], ["/listening-practice", "English Listening Practice"], ["/pronunciation-practice", "American English Pronunciation Practice"], ["/my-progress", "My English Progress"], ["/practice-mistakes", "Practice My English Mistakes"]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), new RegExp(title), path);
  }
});

test("Games navigation opens a dedicated and expandable student game library", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /href="\/games">Games<\/a>/);
  const response = await render("/games");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /English Learning <em>Games\.<\/em>/);
  assert.match(html, /NFL Pick'em 2026/);
  assert.match(html, /ESL Millionaire/);
  assert.match(html, /100 English Idioms Challenge/);
  assert.match(html, /Let’s Chat English Jeopardy/);
  assert.match(html, /Vocabulary Battle/);
  assert.match(html, /Grammar Speed Challenge/);
  assert.match(html, /Conversation Roulette/);
  assert.match(html, /href="\/activities\/vocabulary-battle\.html"/);
  assert.match(html, /href="\/activities\/grammar-speed-challenge\.html"/);
  assert.match(html, /href="\/activities\/conversation-roulette\.html"/);
  assert.match(html, /href="\/activities\/esl-millionaire\.html"/);
  assert.match(html, /href="\/activities\/english-idioms-challenge\.html"/);
  assert.match(html, /Phrasal Verb Word Search/);
  assert.match(html, /English Word Wheel/);
  assert.match(html, /ESL Movie Challenge/);
  assert.match(html, /href="\/go\/jeopardy"/);
  assert.match(html, /More student games are coming/);
});

test("signed-in Jeopardy launch passes the account nickname to the game", async () => {
  const gamesPage = await readFile(new URL("../app/games/page.tsx", import.meta.url), "utf8");
  const bridge = await readFile(new URL("../app/go/jeopardy/page.tsx", import.meta.url), "utf8");

  assert.match(gamesPage, /href: "\/go\/jeopardy"/);
  assert.match(bridge, /fetch\("\/api\/auth\/me", \{ cache: "no-store" \}\)/);
  assert.match(bridge, /data\?\.user\?\.username/);
  assert.match(bridge, /#player=" \+ encodeURIComponent\(username\)/);
  assert.match(bridge, /Your signed-in nickname will be added automatically\./);
});

test("Simulators navigation opens the professional simulator library", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /href="\/simulators">Simulators<\/a>/);
  const response = await render("/simulators");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /IT Meeting Simulator/);
  assert.match(html, /Project Manager Simulator/);
  assert.match(html, /International Trade Simulator/);
  assert.match(html, /Business English Simulator/);
  assert.match(html, /Portuguese Spirits Business English Voice Lab/);
  assert.match(html, /href="\/activities\/it-meeting-simulator\.html"/);
  assert.match(html, /href="\/activities\/project-manager-simulator\.html"/);
  assert.match(html, /href="\/activities\/international-trade-simulator\.html"/);
  assert.match(html, /href="\/activities\/business-english-simulator"/);
  assert.match(html, /href="\/activities\/portuguese-spirits-business-english-voice-lab\.html"/);
});

test("top navigation includes the NFL Pick'em homepage tab", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /href="\/academy\/">Academy<\/a>/);
  assert.match(homepage, /href="\/daily-challenge">Daily Challenge<\/a>/);
  assert.match(homepage, /href="\/exercises">Practice<\/a>/);
  assert.match(homepage, /href="\/games">Games<\/a>/);
  assert.match(homepage, /href="\/nfl-pickem">NFL Pick(?:'|&#x27;)em<\/a>/);
  assert.match(homepage, /href="\/my-progress">My Progress/);
  assert.match(homepage, /href="\/resources">Resources<\/a>/);
  assert.doesNotMatch(homepage, /href="\/#method"/);
  assert.doesNotMatch(homepage, /href="\/#trust"/);
  assert.doesNotMatch(homepage, /href="\/#services"/);
});

test("the main website and Academy share one persistent full-page theme control", async () => {
  const homepage = await (await render("/")).text();
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  const chrome = await readFile(new URL("../app/site-chrome.tsx", import.meta.url), "utf8");
  const toggle = await readFile(new URL("../app/theme-toggle.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const grammar = await readFile(new URL("../public/exercises/grammar-lab/index.html", import.meta.url), "utf8");

  assert.match(homepage, /site-theme-toggle/);
  assert.match(layout, /lce-theme-v1/);
  assert.match(layout, /prefers-color-scheme: dark/);
  assert.match(chrome, /<ThemeToggle locale=\{locale\}/);
  assert.match(toggle, /localStorage\.setItem\(LCE_THEME_KEY, next\)/);
  assert.match(toggle, /aria-pressed=\{dark\}/);
  assert.match(styles, /html\[data-theme="dark"\]/);
  assert.match(styles, /Shared full-site dark mode/);
  assert.match(academy, /id="academyThemeBtn"/);
  assert.match(academy, /id="mobileThemeBtn"/);
  assert.match(academy, /id="welcomeThemeBtn"/);
  assert.match(academy, /function toggleAcademyTheme\(\)/);
  assert.match(academy, /localStorage\.setItem\(THEME_KEY,next\)/);
  assert.match(academy, /html\[data-theme="dark"\]/);
  assert.match(grammar, /localStorage\.setItem\("lce-theme-v1",next\)/);
});

test("Academy app is packaged as a public teen and adult learning experience", async () => {
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const manifest = JSON.parse(await readFile(new URL("../public/academy/manifest.webmanifest", import.meta.url), "utf8"));
  const serviceWorker = await readFile(new URL("../public/academy/sw.js", import.meta.url), "utf8");
  assert.match(academy, /Let’s Chat English Academy/);
  assert.match(academy, /Teen English/);
  assert.match(academy, /Adult English/);
  assert.match(academy, /English Placement Check/);
  assert.match(academy, /ESL_FLIX_PLACEMENT_URL='https:\/\/student\.eslflix\.com\/placement-test\/\?token=1ae1f3c7'/);
  assert.match(academy, /function useEslFlixPlacementTest\(\)/);
  assert.match(academy, /link\.target='_blank'/);
  assert.match(academy, /link\.rel='noopener noreferrer'/);
  assert.match(academy, /useEslFlixPlacementTest\(\);setInitialLibrarySections\(\)/);
  assert.match(academy, /\/academy\/icons\/new-logo\/lets-chat-english-app-logo\.png/);
  assert.match(academy, /Return to the Let’s Chat English website/);
  assert.match(academy, /localStorage\.setItem\(\s*KEY/);
  assert.match(academy, /Install app/);
  assert.match(academy, /Put Academy on your phone/);
  assert.match(academy, /Install Academy on your phone/);
  assert.match(academy, /Android/);
  assert.match(academy, /iPhone or iPad/);
  assert.match(academy, /Add to Home Screen/);
  assert.match(academy, /Open as Web App/);
  assert.match(academy, /beforeinstallprompt/);
  assert.match(academy, /serviceWorker\.register\('\/academy\/sw\.js'/);
  assert.match(academy, /Full activity library/);
  assert.match(academy, /Professional simulators/);
  assert.match(academy, /Speaking & listening/);
  assert.match(academy, /IT Meeting Simulator/);
  assert.match(academy, /Project Manager Simulator/);
  assert.match(academy, /US Visa Interview Practice/);
  assert.match(academy, /Patient History Taking Lab/);
  assert.match(academy, /Portuguese Spirits Business English Voice Lab/);
  assert.match(academy, /href:'\/activities\/patient-history-taking-class-activity\.html'/);
  assert.match(academy, /Reading Lab A1–C2/);
  assert.match(academy, /data-activity-filter/);
  assert.match(academy, /id="mobileMenuBtn"[^>]+aria-label="Open Academy menu"[^>]+aria-expanded="false"[^>]+aria-controls="mobileNavPanel"/);
  assert.match(academy, /class="mobile-nav-panel hidden" id="mobileNavPanel"/);
  assert.match(academy, /data-mobile-screen="progress"/);
  assert.match(academy, /id="mobileVocabularyLabel">Vocabulary & flashcards/);
  assert.match(academy, /id="mobileInstallApp"/);
  assert.match(academy, /@media\(max-width:720px\)[\s\S]*?\.side\{display:none\}/);
  assert.match(academy, /data-activity-search/);
  assert.match(academy, /data-quick-practice-toggle aria-expanded="false"/);
  assert.match(academy, /\.quick-practice-grid>\.feature:nth-child\(n\+4\)\{display:none\}/);
  assert.match(academy, /class="activity-category-section" data-activity-section=/);
  assert.match(academy, /function setInitialLibrarySections\(\)/);
  assert.match(academy, /function filterActivities\(category='all',query=''\)/);
  assert.match(academy, /search\.oninput=/);
  assert.match(academy, /\.activity-category-section:not\(\[open\]\)>\.full-activity-grid\{display:none\}/);
  assert.match(academy, /\.full-activity-card \.btn\{width:100%;min-height:44px/);
  assert.match(academy, /serviceWorker\.register\('\/academy\/sw\.js'/);
  const fullActivityLinks = [...academy.matchAll(/\{category:'[^']+',icon:'[^']+',title:'[^']+',href:'(\/activities\/[^']+)'/g)]
    .map((match) => match[1]);
  assert.ok(fullActivityLinks.length >= 36, "Existing Academy activities must remain available");
  assert.equal(new Set(fullActivityLinks).size, fullActivityLinks.length);
  for (const href of fullActivityLinks) {
    const linkedFile = new URL(`../public${href}`, import.meta.url);
    assert.equal((await stat(linkedFile)).isFile(), true, `${href} should point to a public activity file`);
  }
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/academy/");
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes), ["192x192", "512x512"]);
  assert.match(serviceWorker, /caches\.open\(CACHE\)/);
  assert.match(serviceWorker, /\/activities\/phrasal-verb-word-search\.html/);
  assert.match(serviceWorker, /\/activities\/essential-grammar-adventure\/index\.html/);
  const externalLinks = [...academy.matchAll(/href="(https?:\/\/[^\"]+)"/g)]
    .map((match) => match[1])
    .sort();
  assert.deepEqual(externalLinks, [
    "https://preply.com/en/tutor/6545992"
  ]);
});

test("Phrasal Verb Word Search stays available in Games, Academy, and the installed PWA", async () => {
  const activity = await readFile(new URL("../public/activities/phrasal-verb-word-search.html", import.meta.url), "utf8");
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../public/academy/sw.js", import.meta.url), "utf8");
  const games = await readFile(new URL("../app/games/page.tsx", import.meta.url), "utf8");

  assert.match(games, /title: "Phrasal Verb Word Search"/);
  assert.match(games, /href: "\/activities\/phrasal-verb-word-search\.html"/);
  assert.match(academy, /<h3>Phrasal Verb Word Search<\/h3>/);
  assert.match(academy, /title:'Phrasal Verb Word Search',href:'\/activities\/phrasal-verb-word-search\.html'/);
  assert.match(academy, /id="academyThemeBtn"/);
  assert.match(academy, /id="mobileThemeBtn"/);
  assert.match(academy, /id="welcomeThemeBtn"/);
  assert.match(activity, /vocabularyPhrase\.dataset\.lceVocabularyTerm=match\.phrase/);
  assert.match(activity, /vocabularyPhrase\.dataset\.lceVocabularyMeaning=match\.meaning/);
  assert.match(activity, /vocabularyPhrase\.dataset\.lceVocabularyContext=match\.example/);
  assert.match(activity, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(activity, /\.panel\{[\s\S]*?min-width:0;/);
  assert.match(serviceWorker, /const CACHE = 'lce-academy-v15-hubs'/);
  assert.match(serviceWorker, /'\/activities\/phrasal-verb-word-search\.html'/);
  assert.match(serviceWorker, /requestUrl\.pathname === '\/activities\/phrasal-verb-word-search\.html'/);
});

test("Essential Grammar Adventure is a complete Academy and PWA activity pack", async () => {
  const activity = await readFile(
    new URL("../public/activities/essential-grammar-adventure/index.html", import.meta.url),
    "utf8",
  );
  const bankSource = await readFile(
    new URL("../public/activities/essential-grammar-adventure/question-bank.js", import.meta.url),
    "utf8",
  );
  const cycleSource = await readFile(
    new URL("../public/activities/non-repeating-pool.js", import.meta.url),
    "utf8",
  );
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../public/academy/sw.js", import.meta.url), "utf8");
  const practice = await readFile(new URL("../app/exercises/page.tsx", import.meta.url), "utf8");

  const ids = [...activity.matchAll(/\{id:"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 15);
  assert.equal(new Set(ids).size, 15);
  for (const id of [
    "subject-pronouns", "object-pronouns", "possessive-adjectives", "possessive-pronouns",
    "reflexive-pronouns", "demonstratives", "place-prepositions", "time-prepositions",
    "movement-prepositions", "articles", "quantifiers", "question-words", "conjunctions",
    "modal-verbs", "final-review",
  ]) assert.ok(ids.includes(id), `Missing grammar mission: ${id}`);

  for (const marker of [
    "Choose the answer", "Meaning match", "Build the sentence", "Fix the error",
    "Listen & choose", "Mini-dialogues", "Listen & speak", "Cumulative challenge",
    "SpeechRecognition", "webkitSpeechRecognition", "Typed practice fallback",
  ]) assert.match(activity, new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  assert.match(activity, /lceEssentialGrammarAdventureV1/);
  assert.match(activity, /const SESSION_SIZE=10/);
  assert.match(activity, /lceEssentialGrammarAdventureGlobalV1/);
  assert.match(activity, /LCEGrammarCycle\.create/);
  assert.match(activity, /GRAMMAR_CYCLE\.present/);
  assert.match(activity, /q\._cycle\.mark\(q\.poolIndex,good\)/);
  assert.match(activity, /essential-grammar-adventure\/question-cycle\.js/);
  assert.match(activity, /essential-grammar-adventure\/question-bank\.js/);
  assert.match(activity, /state\.best\[activity\.id\]/);
  assert.match(activity, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(activity, /activity-back\.js/);
  assert.match(activity, /lets-chat-english-logo\.jpg/);
  assert.match(activity, /\/api\/pronunciation/);
  assert.match(academy, /title:'Essential Grammar Adventure Pack',href:'\/activities\/essential-grammar-adventure\/index\.html'/);
  assert.match(practice, /title: "Essential Grammar Adventure Pack"/);
  assert.match(practice, /href: "\/activities\/essential-grammar-adventure\/index\.html"/);
  assert.match(serviceWorker, /const CACHE = 'lce-academy-v15-hubs'/);
  assert.match(serviceWorker, /'\/activities\/essential-grammar-adventure\/index\.html'/);
  assert.match(serviceWorker, /'\/activities\/essential-grammar-adventure\/question-bank\.js'/);
  assert.match(serviceWorker, /'\/activities\/non-repeating-pool\.js'/);

  const bankSandbox={window:{}};
  vm.runInNewContext(bankSource,bankSandbox);
  const definitionsStart=activity.indexOf("    const choice=");
  const definitionsEnd=activity.indexOf("\n\n    function load",definitionsStart);
  assert.ok(definitionsStart>0&&definitionsEnd>definitionsStart,"grammar mission definitions must remain readable");
  vm.runInNewContext(
    `${activity.slice(definitionsStart,definitionsEnd)};window.__activities=activities;`,
    bankSandbox,
  );
  const bank=bankSandbox.window.LCEEssentialGrammarBank.create(bankSandbox.window.__activities);
  assert.equal(bankSandbox.window.LCEEssentialGrammarBank.total,1000);
  assert.equal(bank.length,1000,"grammar bank must contain exactly 1,000 questions");
  assert.equal(new Set(bank.map(question=>question.id)).size,1000,"all grammar question IDs must be unique");
  assert.equal(new Set(bank.map(question=>question.prompt.trim().toLocaleLowerCase())).size,1000,"all visible grammar prompts must be unique");

  const stored=new Map();
  const cycleSandbox={
    window:{},
    localStorage:{
      getItem:key=>stored.get(key)??null,
      setItem:(key,value)=>stored.set(key,value),
    },
  };
  vm.runInNewContext(cycleSource,cycleSandbox);
  const cycle=cycleSandbox.window.LCEQuestionCycle.create({
    storageKey:"grammarCycleRegression",
    poolSize:bank.length,
    shuffle:items=>[...items],
  });
  const firstCycle=[];
  for(let session=0;session<100;session++){
    const selected=Array.from(cycle.select(10));
    assert.equal(selected.length,10,"every grammar session must contain ten questions");
    firstCycle.push(...selected);
  }
  assert.equal(new Set(firstCycle).size,1000,"no grammar question may repeat before pool exhaustion");
  assert.deepEqual(Array.from(cycle.select(10)),[0,1,2,3,4,5,6,7,8,9],"the next play must begin a fresh cycle");

  const practiceResponse = await render("/exercises");
  const practiceHtml = await practiceResponse.text();
  assert.match(
    practiceHtml,
    /data-overflow="false" data-title="Essential Grammar Adventure Pack"/,
    "The new grammar pack must remain visible before the collapsed Practice overflow",
  );
  assert.ok(
    practiceHtml.indexOf("Essential Grammar Adventure Pack") < practiceHtml.indexOf("American Phrasal Verbs"),
    "The new grammar pack should appear before older grammar activities",
  );
});

test("NFL Pick'em renders weekly picks and the shared leaderboard", async () => {
  const response = await render("/nfl-pickem");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /NFL Pick'em 2026/);
  assert.match(html, /Choose each winner before kickoff/);
  assert.match(html, /Weekly matchups/);
  assert.match(html, /Shared leaderboard/);
  assert.match(html, /Winner of the Week/);
  assert.match(html, /NFL Pick(?:'|&#x27;)em Champion/);
  assert.match(html, /Save Week 1 Picks/);
  assert.match(html, /Your choices are official only after you save them/);
  assert.match(html, /You can select teams first/);
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(styles, /\.pickem-teams \{[^}]*grid-template-columns: repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(styles, /\.pickem-teams button \{[^}]*min-width: 0;[^}]*width: 100%;[^}]*overflow: hidden/);
  assert.match(styles, /\.pickem-save-bar \{[^}]*flex-wrap: wrap/);
  const component = await readFile(new URL("../app/nfl-pickem/NflPickem.tsx", import.meta.url), "utf8");
  assert.match(component, /fetch\("\/api\/auth\/me"/);
  assert.match(component, /credentials: "same-origin"/);
  assert.match(component, /readOnly=\{Boolean\(accountUser\)\}/);
  const api = await readFile(new URL("../app/api/nfl-pickem/route.ts", import.meta.url), "utf8");
  assert.match(api, /currentUser\(request\)/);
});

test("legacy Activities link redirects to the working exercise library", async () => {
  const response = await render("/activities");
  assert.equal(response.status, 308);
  assert.equal(new URL(response.headers.get("location")).pathname, "/exercises");
});

test("daily challenge renders scoring and ranking experience", async () => {
  const response = await render("/daily-challenge");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Daily English Challenge &amp; Leaderboard/);
  assert.match(html, /Five questions\. One daily score\./);
  assert.match(html, /700-question pool/);
  assert.match(html, /No repeats before the full cycle/);
  assert.match(html, /Community ranking/);
  assert.match(html, /No email or real name required/);
  assert.match(html, /See my progress|My Progress/);
});

test("learning library exposes progress, mistakes, badges, and growing practice sets", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Practice My Mistakes/);
  assert.match(html, /My Progress/);
  assert.match(html, /Business Meetings/);
  assert.match(html, /Grammar Foundations/);
  assert.match(html, /Real-World Listening/);
  assert.match(html, /Pronunciation Confidence/);
  assert.match(html, /Medical Terms &amp; Meanings/);
  assert.match(html, /Beginner Zone/);
  assert.match(html, /My Vocabulary Flashcards/);
  assert.match(html, /TOEFL &amp; Exam Preparation/);
  assert.match(html, /href="\/activities\/medical-terms-meaning-exercise\.html"/);
  assert.match(html, /Patient History Taking Lab/);
  assert.match(html, /href="\/activities\/patient-history-taking-class-activity\.html"/);
  assert.match(html, /More exercises are coming/);
  assert.match(html, /Start with A0–A2/);
  assert.match(html, /Hear it\. Say it\. Use it\./);
  assert.match(html, /Start here/);
  assert.match(html, /Continue learning/);
  assert.match(html, /Explore all/);
  assert.match(html, /aria-label="Practice categories"/);
  assert.match(html, /href="#practice-speaking">Speaking<\/a>/);
  assert.match(html, /href="#practice-grammar">Grammar &amp; Vocabulary<\/a>/);
  assert.match(html, /href="\/games">Games<\/a>/);
  assert.match(html, /href="\/simulators">Simulators<\/a>/);
  assert.match(html, /data-collapsible="true"/);
  assert.match(html, /Show all \d+ activities/);
  assert.match(html, /Activity details/);
  assert.match(html, /Start activity/);
});

test("Practice library cleanup preserves saved progress, filters, and accessible expansion controls", async () => {
  const client = await readFile(new URL("../app/exercises/PracticeLibraryClient.tsx", import.meta.url), "utf8");
  const filters = await readFile(new URL("../app/exercises/PracticeFilters.tsx", import.meta.url), "utf8");
  const page = await readFile(new URL("../app/exercises/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(client, /getExerciseProgress\(\)/);
  assert.match(client, /completedAt/);
  assert.match(client, /aria-expanded=\{expanded\}/);
  assert.match(client, /aria-controls=\{`practice-grid-/);
  assert.match(filters, /card\.hidden = !show/);
  assert.match(filters, /group\.dataset\.filtering/);
  assert.match(page, /data-overflow=\{sectionIndex >= 4/);
  assert.match(page, /<details className="exercise-details">/);
  assert.match(page, /downloadUrl/);
  assert.match(styles, /max-width: 1000px/);
  assert.match(styles, /max-width: 700px/);
  assert.match(styles, /max-width: 420px/);
  assert.match(styles, /not\(\[data-filtering="true"\]\)/);
  assert.match(styles, /html\[data-theme="dark"\] :where\(\.continue-learning,\.practice-category-jumps,\.practice-filters\)/);
  assert.match(styles, /\.continue-learning-grid h3/);
  assert.match(styles, /\.practice-filter-search input,\.practice-filter-row select/);
  assert.match(styles, /\.exercise-library \.exercise-grid h3/);
  assert.match(styles, /\.practice-filter-search input::placeholder/);
});

test("Speaking and Listening keeps all six core activities together", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.equal(response.status, 200);

  const section = html.match(
    /<section[^>]*id="practice-speaking"[^>]*>([\s\S]*?)<\/section>/,
  )?.[1];

  assert.ok(section, "Expected the rendered Speaking & Listening section");

  const expectedActivities = [
    ["Confident Conversation", "/exercises/confident-conversation"],
    ["Future Minds: Interactive Video Lesson", "/activities/future-minds-video-lesson.html"],
    ["How to Disagree Politely", "/activities/how-to-disagree-politely.html"],
    ["Job Interview Speaking Lab", "/activities/job-interview-speaking-practice.html"],
    ["U.S. Visa Interview Practice", "/activities/us-visa-interview-practice.html"],
    ["Real-Life Phone Calls", "/activities/real-life-phone-calls.html"],
  ];

  for (const [title, href] of expectedActivities) {
    assert.ok(section.includes(`<h3>${title}</h3>`), `${title} must remain in Speaking & Listening`);
    assert.ok(section.includes(`href="${href}"`), `${title} must keep its activity link`);
  }
});

test("built-in Practice activities use the shared non-repeating question bank", async () => {
  const response = await render("/exercises/business-meetings");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Shared bank: 700 questions|Preparing five unseen questions/);
  const component = await readFile(new URL("../app/exercises/[slug]/ExercisePractice.tsx", import.meta.url), "utf8");
  assert.match(component, /lceSharedPracticeQuestionHistoryV1|PRACTICE_HISTORY_KEY/);
  assert.match(component, /ESL reason:/);
  assert.match(component, /New unseen set/);
});

test("Grammar Lab conditionals use 300 unique unseen-first questions and finish with a mixed review", async () => {
  const bankSource = await readFile(
    new URL("../public/exercises/grammar-lab/conditional-bank-300.js", import.meta.url),
    "utf8",
  );
  const sandbox = { window: {} };
  vm.runInNewContext(bankSource, sandbox);
  const bank = Array.from(sandbox.window.LCEConditionalBank300);

  assert.equal(bank.length, 300);
  assert.equal(new Set(bank.map(item => item.id)).size, 300);
  assert.equal(new Set(bank.map(item => item.q[0])).size, 300);
  for (const type of ["zero", "first", "second", "third"]) {
    const pool = bank.filter(item => item.type === type);
    assert.equal(pool.length, 75, `${type} conditional needs 75 questions`);
    assert.deepEqual(pool.map(item => item.localIndex), Array.from({ length: 75 }, (_, i) => i));
    for (const item of pool) {
      assert.equal(item.q[1].length, 4);
      assert.ok(item.q[2] >= 0 && item.q[2] < 4);
      assert.match(item.q[1][item.q[2]], /^If .+, .+\.$/);
      assert.match(item.q[3], /conditional uses/i);
    }
  }

  const html = await readFile(
    new URL("../public/exercises/grammar-lab/index.html", import.meta.url),
    "utf8",
  );
  assert.match(html, /All 17/);
  assert.match(html, /conditional-bank-300\.js/);
  assert.match(html, /non-repeating-pool\.js/);
  assert.match(html, /conditional-final-review/);
  assert.match(html, /flatMap\(type=>takeConditional\(type,5\)\)/);
  assert.match(html, /takeConditional\(conditionalTypes\[id\],10\)/);
  assert.match(html, /lce-grammar-lab-conditionals-v1-/);
  assert.match(html, /\.cycle\.mark\(q\[4\]\.localIndex,correct\)/);
  assert.match(html, /id="themeBtn"/);
  assert.match(html, /html\[data-theme="dark"\]/);
  assert.match(html, /lce-theme-v1/);
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(html, /document\.documentElement\.dataset\.theme=next/);
  assert.match(html, /aria-pressed/);
  assert.match(html, /background:var\(--panel\)/);
  assert.match(html, /background:var\(--progress-track\)/);
});

test("ESL Millionaire and English Idioms activities are included in the public website files", async () => {
  const millionaire = new URL("../public/activities/esl-millionaire.html", import.meta.url);
  const idioms = new URL("../public/activities/english-idioms-challenge.html", import.meta.url);
  assert.ok((await stat(millionaire)).size > 30_000);
  assert.ok((await stat(idioms)).size > 30_000);
});

test("phrasal-verb data powers the dictionary and stays out of Practice", async () => {
  const route = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8"
  );

  const practice = await render("/exercises");
  const practiceHtml = await practice.text();

  let verbCount = 0;
  let meaningCount = 0;

  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    const data = JSON.parse(
      await readFile(
        new URL(`../public/data/phrasal-verbs/${letter}.json`, import.meta.url),
        "utf8"
      )
    );

    for (const entry of Object.values(data)) {
      verbCount += 1;
      if (Array.isArray(entry.meanings)) {
        meaningCount += entry.meanings.length;
      }
    }
  }

  assert.equal(verbCount, 3285);
  assert.equal(meaningCount, 6513);

  assert.ok(route.includes("`/data/phrasal-verbs/${first}.json`"));

  assert.doesNotMatch(practiceHtml, /4,000 Phrasal Verbs Library/);
  assert.doesNotMatch(practiceHtml, /phrasal-verbs-library\.html/);
});

test("Business English Simulator is included with its 500-scenario pool", async () => {
  const activity = await readFile(new URL("../public/activities/business-english-simulator.html", import.meta.url), "utf8");
  assert.match(activity, /Business English Simulator/);
  assert.match(activity, /scenarios\.length!==500/);
  assert.match(activity, /Each game selects 10 different scenarios from a pool of 500/);
});

test("Portuguese Spirits Voice Lab is integrated into Practice with its complete speaking flow", async () => {
  const response = await render("/exercises");
  const practice = await response.text();
  assert.equal(response.status, 200);
  assert.match(practice, /Portuguese Spirits Business English Voice Lab/);
  assert.match(practice, /href="\/activities\/portuguese-spirits-business-english-voice-lab\.html"/);

  const activity = await readFile(new URL("../public/activities/portuguese-spirits-business-english-voice-lab.html", import.meta.url), "utf8");
  assert.match(activity, /portuguese-sales-bank\.js/);
  assert.match(activity, /400 distinct sales scenarios/);
  assert.match(activity, /picker.select\(count\)/);
  assert.match(activity, /SpeechRecognition/);
  assert.match(activity, /LCEBuddySpeech.speak/);
  assert.doesNotMatch(activity, /speechSynthesis|SpeechSynthesisUtterance/);
  assert.match(activity, /Start voice answer/);
  assert.match(activity, /Check my answer/);
  assert.match(activity, /Your sales-English report/);
  assert.match(activity, /Practise again/);
  assert.match(activity, /script src="activity-back\.js"/);
  assert.equal((activity.match(/app-device-tracker\.js/g) || []).length, 1);
});

test("professional simulators include unique pools, level choices, feedback, and site navigation", async () => {
  const activities = new URL("../public/activities/", import.meta.url);
  const expected = [
    ["it-meeting-simulator.html", "IT Meeting Simulator", "IT Meeting pool must contain 24 unique prompts"],
    ["international-trade-simulator.html", "International Trade Simulator", "International Trade pool must contain 24 unique prompts"],
  ];
  for (const [file, title, guard] of expected) {
    const html = await readFile(new URL(file, activities), "utf8");
    assert.match(html, new RegExp(title));
    assert.match(html, /Mixed B1–C1/);
    assert.match(html, /Return to Simulators/);
    assert.match(html, /Play Again/);
    assert.match(html, /Not this time/);
    assert.match(html, new RegExp(guard));
  }
});

test("new Games achievements connect three activities to My Progress badges", async () => {
  const activities = new URL("../public/activities/", import.meta.url);
  const expected = [
    ["vocabulary-battle.html", "lceVocabularyBattleWinsV1", "Word Warrior"],
    ["grammar-speed-challenge.html", "lceGrammarSpeedWinsV1", "Grammar Sprinter"],
    ["conversation-roulette.html", "lceConversationRouletteWinsV1", "Conversation Champion"],
  ];
  for (const [file, storageKey, badge] of expected) {
    const html = await readFile(new URL(file, activities), "utf8");
    assert.match(html, new RegExp(storageKey));
    assert.match(html, new RegExp(badge));
    assert.match(html, /const SESSION_SIZE=10, PASS_SCORE=8/);
    assert.match(html, /View My Progress/);
    assert.match(html, /Restart Game/);
  }
  const dashboard = await readFile(new URL("../app/my-progress/ProgressDashboard.tsx", import.meta.url), "utf8");
  for (const [, storageKey, badge] of expected) {
    assert.match(dashboard, new RegExp(storageKey));
    assert.match(dashboard, new RegExp(badge));
  }
});

test("TOEFL all-skills activity is published without a student-facing ZIP button", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.match(html, /TOEFL Interactive Practice — All Skills/);
  assert.match(html, /href="\/activities\/toefl-interactive-practice-test\.html"/);
  assert.doesNotMatch(html, /href="\/downloads\/Lets_Chat_English_TOEFL_Page_Upload\.zip" download/);
  const activity = await readFile(new URL("../public/activities/toefl-interactive-practice-test.html", import.meta.url), "utf8");
  assert.match(activity, /TOEFL-style interactive test/);
  assert.match(activity, /Task 1 of 20/);
  assert.match(activity, /POOL_SIZE=300/);
  assert.match(activity, /lceToeflQuestionHistoryV2/);
  assert.match(activity, /No repeats before the full 300-question cycle is complete/);
  assert.match(activity, /function assertTaskPoolIntegrity/);
  assert.match(activity, /SECTION_ORDER=\['Reading','Listening','Writing','Speaking'\]/);
  assert.match(activity, /B2–C1/);
  assert.match(activity, /balanceAnswerPositions/);
  assert.match(activity, /Grade my speaking/);
  assert.match(activity, /function gradeSpeaking/);
  assert.match(activity, /Grade writing/);
  assert.match(activity, /function gradeWriting/);
  assert.match(activity, /function sectionBand/);
  assert.match(activity, /Overall TOEFL-style practice band/);
  assert.match(activity, /practice band/);
  assert.match(activity, /Teacher review \(optional override\)/);
  assert.match(activity, /both its implications and limitations/);

  // Complete-the-word feedback must use the full word and the main dictionary.
  assert.match(activity, /function completionWordDetails/);
  assert.match(activity, /Correct word:/);
  assert.match(activity, /Meaning here:/);
  assert.match(activity, /\/api\/vocabulary-definition\?word=/);
  assert.match(activity, /fullWord/);
  assert.doesNotMatch(activity, /body='ESL reason: '\+t\.explanation/);

  assert.doesNotMatch(activity, /To provide instructions for applying to a university/);
  assert.ok((await stat(new URL("../public/downloads/Lets_Chat_English_TOEFL_Page_Upload.zip", import.meta.url))).size > 100000);
});

test("Job Interview Speaking Lab records and grades structured answers", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.match(html, /Job Interview Speaking Lab/);
  assert.match(html, /href="\/activities\/job-interview-speaking-practice\.html"/);
  const activity = await readFile(new URL("../public/activities/job-interview-speaking-practice.html", import.meta.url), "utf8");
  assert.match(activity, /Interview Simulator/);
  const studio = await readFile(new URL("../public/learning-hubs/professional-practice.js", import.meta.url), "utf8");
  assert.match(studio, /Real Interview/);
  assert.match(studio, /Pressure Interview/);
  assert.match(studio, /STAR guidance/);
  assert.match(studio, /MediaRecorder/);
  assert.match(studio, /\/api\/professional-practice/);
  assert.doesNotMatch(studio, /POOL_SIZE=300|function scoreAnswer/);
});

test("ESL Millionaire saves every victory and unlocks a persistent progress badge", async () => {
  const game = await readFile(new URL("../public/activities/esl-millionaire.html", import.meta.url), "utf8");
  const progress = await readFile(new URL("../app/my-progress/ProgressDashboard.tsx", import.meta.url), "utf8");
  assert.match(game, /lceEslMillionaireWinsV1/);
  assert.match(game, /function recordWin\(\)/);
  assert.match(game, /Millionaire Badge Unlocked/);
  assert.match(game, /Total wins:/);
  assert.match(progress, /id: "esl-millionaire"/);
  assert.match(progress, /millionaire-bill/);
  assert.match(progress, /LET’S CHAT ENGLISH/);
  assert.match(progress, /1 MILLION/);
  assert.match(progress, /Millionaire wins/);
  assert.match(progress, /lceEslMillionaireWinsV1/);
});

test("Jeopardy wins unlock a persistent badge in My Progress", async () => {
  const progress = await readFile(new URL("../app/my-progress/ProgressDashboard.tsx", import.meta.url), "utf8");
  assert.match(progress, /id: "jeopardy-champion"/);
  assert.match(progress, /Jeopardy wins/);
  assert.match(progress, /lceJeopardyWinsV1/);
  assert.match(progress, /jeopardyWins/);
  assert.match(progress, /Score 4,500 points on a completed Jeopardy board/);
  assert.match(progress, /lets-chat-english-jeopardy\.lets-chatenglish\.chatgpt\.site\/api\/scores\?playerName=/);
});

test("NFL Pick'em awards use saved picks and only completed shared results", async () => {
  const progress = await readFile(new URL("../app/my-progress/ProgressDashboard.tsx", import.meta.url), "utf8");
  const pickem = await readFile(new URL("../app/nfl-pickem/NflPickem.tsx", import.meta.url), "utf8");
  const awardsApi = await readFile(new URL("../app/api/nfl-pickem/route.ts", import.meta.url), "utf8");
  assert.match(progress, /id: "nfl-weekly-winner"/);
  assert.match(progress, /id: "nfl-season-champion"/);
  assert.match(pickem, /fetch\("\/api\/nfl-pickem"/);
  assert.match(awardsApi, /weekGames\.every\(\(game\) => game\.status === "final"\)/);
  assert.match(awardsApi, /weeks\.length === 18 && completedWeeks\.length === 18/);
});

test("ESL Millionaire includes a clear return to the main page", async () => {
  const game = await readFile(new URL("../public/activities/esl-millionaire.html", import.meta.url), "utf8");
  assert.match(game, /href="\/"[^>]*>← Back to Main Page<\/a>/);
  assert.match(game, /class="site-logo" src="\/lets-chat-english-logo\.jpg" alt="Let’s Chat English logo"/);
});

test("medical terminology activity is included in the public website files", async () => {
  const activity = new URL("../public/activities/medical-terms-meaning-exercise.html", import.meta.url);
  assert.ok((await stat(activity)).size > 20_000);
});

test("patient history lab is voice-interactive and linked for website and app", async () => {
  const activity = await readFile(new URL("../public/activities/patient-history-taking-class-activity.html", import.meta.url), "utf8");
  assert.ok(activity.length > 80_000);
  assert.match(activity, /Talk to a Voice Patient/);
  assert.match(activity, /window\.SpeechRecognition\|\|window\.webkitSpeechRecognition/);
  assert.match(activity, /noFallback:true/);
  assert.match(activity, /const voiceProfiles=\{/);
  assert.match(activity, /Microphone privacy:/);
  assert.match(activity, /<script src="\/app-device-tracker\.js" defer><\/script>/);
  assert.match(activity, /<script src="activity-back\.js"><\/script>/);
});

test("patient history lab has 77 filterable patients and a confidence speaking ladder", async () => {
  const activity = await readFile(new URL("../public/activities/patient-history-taking-class-activity.html", import.meta.url), "utf8");
  const addedCases = activity.match(/const additionalCaseSpecs=\[([\s\S]*?)\];\s*const pediatricCaseSpecs/);
  assert.ok(addedCases, "additional patient case data should be present");
  assert.equal((addedCases[1].match(/\{m:\[/g) || []).length, 43);
  assert.match(activity, /Choose from 77 fictional patients/);
  assert.match(activity, /Showing \$\{indexes\.length\} of \$\{cases\.length\} fictional patients/);
  assert.match(activity, /id="caseSystem"/);
  assert.match(activity, /id="caseLevel"/);
  assert.match(activity, /id="randomCase"/);
  assert.match(activity, /const confidenceLevels=\[/);
  assert.equal((activity.match(/label:'Level [1-4] ·/g) || []).length, 4);
  assert.match(activity, /Speak for 60 seconds without stopping/);
  assert.match(activity, /0 of 5 spoken\/typed questions completed/);
  assert.match(activity, /additionalCaseSpecs\.forEach\(spec=>/);
  const inlineScripts = [...activity.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match => match[1]).filter(Boolean);
  for (const script of inlineScripts) new Function(script);
});

test("activity corrections are recorded separately from removed mistakes", async () => {
  const store = await readFile(new URL("../public/activities/mistake-store.js", import.meta.url), "utf8");
  const correctionPage = await readFile(new URL("../public/activities/practice-my-mistakes.html", import.meta.url), "utf8");
  assert.match(store, /lceCorrectedMistakesV1/);
  assert.match(store, /function correct\(id\)/);
  assert.match(correctionPage, /LCEMistakes\.correct\(card\.dataset\.id\)/);
  assert.match(correctionPage, /LCEMistakes\.remove\(card\.dataset\.id\)/);
});

test("resources page uses working placement test, Activities, and PDF destinations", async () => {
  const response = await render("/resources");
  const html = await response.text();
  assert.match(html, /href="https:\/\/student\.eslflix\.com\/placement-test\/\?token=1ae1f3c7" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /English Placement Test/);
  assert.match(html, /href="\/exercises"/);
  assert.match(html, /href="\/pdfs"/);
  assert.doesNotMatch(html, /href="\/activities\/?"/);
});

test("homepage links students to the English placement test", async () => {
  const response = await render("/");
  const html = await response.text();
  assert.match(html, /English Placement Test/);
  assert.match(html, /href="https:\/\/student\.eslflix\.com\/placement-test\/\?token=1ae1f3c7" target="_blank" rel="noopener noreferrer"/);
});

test("PDF library lists nine real downloadable files", async () => {
  const response = await render("/pdfs");
  const html = await response.text();
  const files = [
    "lets-chat-english-alphabet-worksheet.pdf",
    "lets-chat-english-pronouns-worksheet.pdf",
    "to-vs-for-esl-activity.pdf",
    "comparatives-superlatives-er-est.pdf",
    "went-gone-been-worksheet.pdf",
    "irregular-verbs-crossword-pack.pdf",
    "prefix-in-vocabulary.pdf",
    "phrasal-verbs-workbook-units-1-5.pdf",
    "phrasal-verbs-workbook-units-6-10.pdf",
  ];
  assert.equal(response.status, 200);
  assert.match(html, /12 learning resources/);
  for (const file of files) {
    assert.match(html, new RegExp(`/pdfs/${file.replaceAll(".", "\\.")}`));
    assert.ok((await stat(new URL(`../public/pdfs/${file}`, import.meta.url))).size > 10_000, file);
  }
});

test("audio practice explains controls and keeps microphone recordings local", async () => {
  const listening = await (await render("/listening-practice")).text();
  assert.match(listening, /Listen to the sentence/);
  assert.match(listening, /Immediate explanations/);
  const pronunciation = await (await render("/pronunciation-practice")).text();
  assert.match(pronunciation, /Hear the model/);
  assert.match(pronunciation, /Record myself/);
  assert.match(pronunciation, /automatic transcript grading/i);
  assert.match(pronunciation, /300 phrases · no repeats/);
  assert.match(pronunciation, /never uploaded/);
});

test("every voice activity uses the same remembered computer voice selector", async () => {
  const helper = await readFile(new URL("../public/activities/voice-selector.js", import.meta.url), "utf8");
  assert.match(helper, /lcePreferredEnglishVoiceV2/);
  assert.match(helper, /!\/samantha\/i/);
  assert.match(helper, /localStorage\.getItem\(LEGACY_KEY\)/);
  assert.match(helper, /fetch\("\/api\/pronunciation"/);
  assert.match(helper, /window\.LCEVoice = \{ mount: mount, apply: apply/);
  for (const file of [
    "job-interview-speaking-practice.html",
    "toefl-interactive-practice-test.html",
    "toefl-speaking-practice-5.html",
    "medical-terms-meaning-exercise.html",
  ]) {
    let activity = await readFile(new URL(`../public/activities/${file}`, import.meta.url), "utf8");
    if (file === "job-interview-speaking-practice.html") activity += await readFile(new URL("../public/learning-hubs/professional-practice.js", import.meta.url), "utf8");
    assert.match(activity, /<script src="voice-selector\.js"><\/script>/, file);
    assert.match(activity, /LCEVoice\??\.mount\(/, file);
    if (file === "toefl-interactive-practice-test.html") {
      assert.match(activity, /LCEVoice\?\.speakBrowser\?\./, file);
      assert.match(activity, /function preloadPromptAudio/, file);
    } else {
      assert.match(activity, /LCEVoice\.apply\(/, file);
    }
  }

  const starterPath = new URL("../public/activities/beginner-bridge/", import.meta.url);
  const starterActivities = (await readdir(starterPath))
    .filter((file) => file.endsWith(".html") && file !== "index.html");
  assert.equal(starterActivities.length, 12);
  for (const file of starterActivities) {
    const activity = await readFile(new URL(file, starterPath), "utf8");
    assert.match(activity, /<script src="\/activities\/voice-selector\.js"><\/script>/, file);
  }
});

test("English From Zero Part 2 is a complete interactive beginner bridge course", async () => {
  const course = await readFile(
    new URL("../public/activities/english-from-zero-part-2/index.html", import.meta.url),
    "utf8",
  );
  const practicePage = await readFile(new URL("../app/exercises/page.tsx", import.meta.url), "utf8");
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const progressApi = await readFile(
    new URL("../app/api/beginner-course-progress/route.ts", import.meta.url),
    "utf8",
  );
  const migration = await readFile(
    new URL("../migrations/0005_beginner_course_progress.sql", import.meta.url),
    "utf8",
  );

  assert.ok(course.length > 45_000, "Part 2 should contain substantial teaching and practice content");
  assert.equal((course.match(/\n\{title:"/g) || []).length, 10, "Part 2 needs exactly ten units");
  for (const heading of [
    "Introduce yourself with confidence",
    "Ask essential questions",
    "Use I, you, he, she, we, they + be",
    "Talk about what you have and like",
    "Use everyday action verbs",
    "Describe your daily routine",
    "Handle numbers, time, and dates",
    "Identify people and things around you",
    "Use survival English in real life",
    "Ready to talk with Luiz",
  ]) assert.ok(course.includes(heading), `Missing unit: ${heading}`);

  for (const alert of [
    "I have 30 years.", "I have a doubt.", "He is a doctor.", "I am agree with you.",
    "normally needs a spoken subject", "Regular -ed", "final consonants", "For TH",
    "Avoid translating Portuguese word by word", "Word-for-word translation slows you down",
  ]) assert.ok(course.includes(alert), `Missing Brazilian Alert coverage: ${alert}`);

  assert.match(course, /support:100[\s\S]*support:90[\s\S]*support:75[\s\S]*support:65[\s\S]*support:50[\s\S]*support:40[\s\S]*support:30[\s\S]*support:20[\s\S]*support:10[\s\S]*support:0/);
  assert.match(course, /1\. Learn/);
  assert.match(course, /2\. Guided practice/);
  assert.match(course, /3\. Listen and respond/);
  assert.match(course, /4\. Speak/);
  assert.match(course, /\. Short checkpoint/);
  assert.match(course, /5\. Graded Voice Test/);
  assert.match(course, /Part A · Self-introduction · 50%/);
  assert.match(course, /Part B · Answer five spoken questions · 50%/);
  assert.equal((course.match(/\n \{say:"/g) || []).length, 10, "Voice test needs ten rotating questions");
  assert.match(course, /function gradeIntroduction\(/);
  assert.match(course, /function gradeVoiceAnswer\(/);
  assert.match(course, /Official Voice Grade/);
  assert.match(course, /Typed practice/);
  assert.match(course, /This does not count for final readiness/);
  assert.match(course, /voiceIntroOfficial&&voiceQuestionResults\.length===5/);
  assert.match(course, /state\.voiceTest\.completed&&state\.voiceTest\.overall>=70/);
  assert.match(course, /Your transcript stays in this browser\. Only your scores are saved/);
  assert.match(course, /SpeechRecognition\|\|window\.webkitSpeechRecognition/);
  assert.match(course, /Type your answer instead/);
  assert.match(course, /new SpeechSynthesisUtterance/);
  assert.match(course, /LCEQuestionCycle\.create/);
  assert.match(course, /Ready for Luiz’s normal lessons/);
  assert.match(course, /lceEnglishFromZeroPart2V1/);
  assert.match(course, /\/api\/beginner-course-progress/);
  assert.match(course, /src="\.\.\/vocabulary-highlighter\.js\?v=20260910-hubs-1"/);
  assert.match(course, /src="\.\.\/activity-back\.js"/);
  assert.match(course, /src="\/app-device-tracker\.js"/);
  assert.match(course, /src="\/lets-chat-english-logo\.jpg"/);

  assert.match(practicePage, /href: "\/activities\/english-from-zero-part-2\/index\.html"/);
  assert.match(academy, /href:'\/activities\/english-from-zero-part-2\/index\.html'/);
  assert.match(progressApi, /currentUser\(request\)/);
  assert.match(progressApi, /function mergeStates/);
  assert.match(progressApi, /voiceTest: \{/);
  assert.match(progressApi, /introduction: integer\(rawVoice\.introduction, 100\)/);
  assert.doesNotMatch(progressApi, /transcript/i);
  assert.match(progressApi, /ON CONFLICT\(user_id, course_id\)/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS beginner_course_progress/);

  const inlineScripts = [...course.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .filter(Boolean);
  for (const script of inlineScripts) new Function(script);
});

test("Brazil page is fully localized for Portuguese searchers", async () => {
  const response = await render("/english-lessons-brazil");
  const html = await response.text();
  assert.match(html, /<main id="main" lang="pt-BR">/i);
  assert.match(html, /<title>Aulas de Inglês Online para Profissionais \| Let’s Chat English<\/title>/i);
  assert.match(html, /hreflang="pt-BR"/i);
  assert.match(html, /hreflang="x-default"/i);
  assert.match(html, /name="twitter:title" content="Aulas de Inglês Online para Profissionais/i);
  assert.match(html, /Agendar uma aula na Preply/i);
  assert.match(html, /Método 5C/i);
  assert.match(html, /href="\/" hreflang="en" lang="en"/i);
  assert.match(html, /href="\/english-lessons-brazil\/" hreflang="pt-BR" lang="pt-BR" aria-current="page"/i);
  assert.doesNotMatch(html, /Book a lesson on Preply/i);
  assert.doesNotMatch(html, /What we can work on/i);
});

test("context-first vocabulary regressions use learner-safe meanings and fallback", async () => {
  const api = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8",
  );
  const cases = [
    ["cost an arm and a leg", "To be very expensive."],
    ["drawn from", "Selected or taken from a larger group or source."],
    ["look after", "To take care of someone or something."],
    ["account for", "To make up or form part of a total."],
    ["work out", "To exercise, especially to improve fitness."],
    ["work out", "To solve or find the answer to something."],
    ["take off", "To remove a piece of clothing."],
    ["take off", "For an aircraft, to leave the ground and start flying."],
    ["small talk", "Friendly, casual conversation about ordinary topics."],
  ];
  for (const [expression, meaning] of cases) {
    assert.ok(api.includes(`word: "${expression}"`), `${expression} needs a curated expression`);
    assert.ok(api.includes(`meaning: "${meaning}"`), `${expression} needs its ESL meaning`);
  }

  const academicCases = [
    ["interpretation", "The way a person or researcher explains what evidence, results, or information mean."],
    ["inference", "A conclusion you reach by using evidence and reasoning rather than direct information."],
    ["implication", "A possible meaning, result, or effect suggested by evidence or an idea."],
    ["significance", "The importance or meaning of a result, event, or piece of evidence."],
    ["findings", "Results or conclusions discovered through research or investigation."],
    ["conclusion", "A judgment or explanation reached after considering evidence or results."],
    ["validity", "The degree to which a claim, test, or conclusion is well supported and trustworthy."],
    ["assumption", "An idea you accept as true even though it has not been fully proven."],
    ["evidence", "Facts or information that help show whether an idea or claim is true."],
    ["limitation", "A condition or weakness that restricts what something can do or prove."],
  ];

  for (const [word, meaning] of academicCases) {
    assert.ok(api.includes(`${word}: {`), `${word} needs a curated academic entry`);
    assert.ok(api.includes(`meaning: "${meaning}"`), `${word} needs its academic ESL meaning`);
  }
  assert.ok(
    api.indexOf("const curatedExpression = curatedContextualExpression") <
      api.indexOf("const contextual = contextualLearnerMeaning"),
    "curated contextual expressions must be checked first",
  );
  assert.match(api, /minimumDefinitionScore\(context\)/);
  assert.match(api, /selectMatchContextualMeaning/);
  assert.match(api, /selectTurnContextualMeaning/);
  assert.match(api, /selectTurnContextualMeaning\(word, context\) \|\|/);
  assert.match(api, /selectMatchContextualMeaning\(word, context\) \|\|/);
  assert.match(
    api,
    /selections: \/\^\(\?:from\|drawn/,
    "selecting only ‘from’ in a drawn-from sentence must resolve the full expression",
  );
  assert.match(api, /Meaning unavailable for this context/);
  assert.doesNotMatch(api, /having the curtains or draperies closed or pulled shut/i);
});

test("match sense selection follows the Academy sentence and preserves other meanings", () => {
  const academyContext = "Match the words saved in your own Academy vocabulary collection with their meanings...";
  const academyResult = selectMatchContextualMeaning("match", academyContext);
  assert.equal(
    academyResult?.meaning,
    "To connect or pair things that belong together or correspond.",
  );
  assert.equal(academyResult?.partOfSpeech, "Verb");

  const inflectedCases = [
    ["match", "Learners match each word with its definition."],
    ["matches", "The learner matches each word with its definition."],
    ["matched", "The learner matched each word with its definition."],
    ["matching", "The learner is matching each word with its definition."],
  ];
  for (const [form, context] of inflectedCases) {
    assert.equal(
      selectMatchContextualMeaning(form, context)?.meaning,
      "To connect or pair things that belong together or correspond.",
      `${form} must use the pairing sense`,
    );
  }

  assert.equal(
    selectMatchContextualMeaning("match", "We watched a football match between the two teams.")?.meaning,
    "A sports contest or game between players or teams.",
  );
  assert.equal(
    selectMatchContextualMeaning("matched", "The organizers matched our team against its strongest rival.")?.meaning,
    "To place people or teams in competition or opposition.",
  );
  assert.equal(
    selectMatchContextualMeaning("match", "Her experience makes her a perfect match for the role.")?.meaning,
    "A person or thing that combines well with or is suitable for another.",
  );
  assert.equal(
    selectMatchContextualMeaning("match", "Please explain match in this sentence."),
    null,
    "ambiguous contexts must continue through the existing dictionary lookup",
  );
});

test("turn into uses the Academy sentence meaning and preserves other turn senses", () => {
  const academyContext = "Let’s turn English into opportunity.";
  const academyResult = selectTurnContextualMeaning("turn", academyContext);
  assert.equal(
    academyResult?.meaning,
    "To change something so that it becomes something different.",
  );
  assert.equal(academyResult?.partOfSpeech, "Verb");

  const inflectedCases = [
    ["turn", "We turn old boxes into useful storage."],
    ["turns", "Practice turns new words into active vocabulary."],
    ["turned", "The class turned the idea into a real project."],
    ["turning", "She is turning her notes into a study guide."],
  ];
  for (const [form, context] of inflectedCases) {
    assert.equal(
      selectTurnContextualMeaning(form, context)?.meaning,
      "To change something so that it becomes something different.",
      `${form} must use the change-into sense`,
    );
  }

  for (const context of [
    "Turn left at the traffic light.",
    "Please turn the page.",
    "The wheel turns slowly.",
    "Her face turned red.",
  ]) {
    assert.equal(
      selectTurnContextualMeaning("turn", context),
      null,
      `Other valid senses must continue through the existing dictionary lookup: ${context}`,
    );
  }
});

test("launch date uses the business-release meaning without replacing literal launches", () => {
  const phoneCallContext = "I'm concerned that the current delay could affect our launch date.";
  const phoneCallResult = selectLaunchContextualMeaning("launch", phoneCallContext);
  assert.equal(
    phoneCallResult?.meaning,
    "The introduction or release of a new product, service, project, or campaign.",
  );
  assert.equal(phoneCallResult?.partOfSpeech, "Noun");

  assert.equal(
    selectLaunchContextualMeaning("launch", "The product launch is planned for September.")?.meaning,
    "The introduction or release of a new product, service, project, or campaign.",
  );
  assert.equal(
    selectLaunchContextualMeaning("launching", "The company is launching a new app next month.")?.meaning,
    "To introduce or release a new product, service, project, or campaign.",
  );

  for (const context of [
    "The rocket launch date depends on the weather.",
    "They launched the satellite into orbit.",
    "We watched the crew launch the lifeboat.",
    "Please explain launch in this sentence.",
  ]) {
    assert.equal(
      selectLaunchContextualMeaning("launch", context),
      null,
      `Literal or ambiguous uses must continue through the dictionary lookup: ${context}`,
    );
  }
});

test("ready to + verb uses the learner preparation sense", async () => {
  const route = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8",
  );

  assert.match(
    route,
    /word === "ready"[\s\S]*?ready\\s\+to\\s\+\[a-z\]\+[\s\S]*?Prepared and able to do something\./,
  );

  assert.doesNotMatch(
    route,
    /ready[\s\S]{0,180}\(of especially money\) immediately available/,
  );
});

test("your uses the learner possessive-determiner meaning", async () => {
  const route = await readFile(
    new URL("../app/api/vocabulary-definition/route.ts", import.meta.url),
    "utf8",
  );

  assert.match(
    route,
    /your:\s*"Belonging to or connected with the person being spoken to\."/,
  );

  assert.match(
    route,
    /partOfSpeech:\s*"Possessive determiner"/,
  );
});

test("vocabulary popup flips, clamps, and keeps mobile controls visible", async () => {
  const popup = await readFile(
    new URL("../public/activities/vocabulary-highlighter.js", import.meta.url),
    "utf8",
  );
  assert.match(popup, /function positionVocabularyPopup\(anchorRect\)/);
  assert.match(popup, /roomBelow>=height \|\| aboveTop<margin \? belowTop : aboveTop/);
  assert.match(popup, /"cost an arm and a leg": "That luxury watch cost an arm and a leg\."/);
  assert.match(popup, /\^\(\?:ESL reason\|Meaning\|Definition\|Explanation\):/);
  assert.match(popup, /Deepgram pronunciation is temporarily unavailable/);
  assert.doesNotMatch(popup, /speechSynthesis|SpeechSynthesisUtterance/);
  assert.match(popup, /Math\.min\(anchorRect\.left,viewportWidth-width-margin\)/);
  assert.match(popup, /@media\(max-width:600px\)/);
  assert.match(popup, /bottom:0!important/);
  assert.match(popup, /\.lce-vocab-scroll\{[\s\S]*overflow:auto/);
  assert.match(popup, /＋ Add to Flashcards/);
  assert.match(popup, /Close vocabulary card/);
  assert.match(popup, /word:cleanTerm\(data\.word\|\|term\)/);
  assert.match(popup, /dictionaryIsExpression \? dictionaryTerm : selected/);
  assert.match(popup, /speakVocabularyWord\(savedTerm\)/);
  assert.match(popup, /saveCardToAccount\(card\)/);
});

test("shared question cycle serves unseen items, then mistakes, then recycled material", async () => {
  const source = await readFile(
    new URL("../public/activities/non-repeating-pool.js", import.meta.url),
    "utf8",
  );
  const values = new Map();
  const sandbox = {
    window: {},
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  };
  vm.runInNewContext(source, sandbox);
  const cycle = sandbox.window.LCEQuestionCycle.create({
    storageKey: "testCycle",
    poolSize: 6,
    shuffle: items => [...items],
  });
  assert.deepEqual(Array.from(cycle.select(3)), [0, 1, 2]);
  cycle.mark(1, false);
  assert.deepEqual(Array.from(cycle.select(3)), [3, 4, 5]);
  assert.deepEqual(Array.from(cycle.select(3)), [1, 0, 2]);
  cycle.mark(1, true);
  assert.equal(cycle.progress().mistakes, 0);

  for (const file of [
    "vocabulary-battle.html",
    "grammar-speed-challenge.html",
    "conversation-roulette.html",
    "speaking-arena.html",
    "english-detective.html",
    "english-escape-room.html",
  ]) {
    const activity = await readFile(new URL(`../public/activities/${file}`, import.meta.url), "utf8");
    assert.match(activity, /non-repeating-pool\.js/, file);
    assert.match(activity, /QUESTION_CYCLE\.select\(SESSION_SIZE\)/, file);
    assert.match(activity, /QUESTION_CYCLE\.mark\(item\.poolIndex,choice\.correct\)/, file);
  }
});

test("main website keeps a visible mobile light and dark theme control", async () => {
  const chrome = await readFile(
    new URL("../app/site-chrome.tsx", import.meta.url),
    "utf8"
  );

  const css = await readFile(
    new URL("../app/globals.css", import.meta.url),
    "utf8"
  );

  assert.match(
    chrome,
    /className="mobile-theme-toggle"/,
    "Main header must keep a visible mobile theme-toggle wrapper"
  );

  assert.match(
    chrome,
    /mobile-theme-toggle">.*ThemeToggle/s,
    "Visible mobile wrapper must render ThemeToggle"
  );

  assert.match(
    css,
    /\.mobile-theme-toggle\s*\{\s*display:\s*none/,
    "Mobile theme toggle should stay hidden on desktop"
  );

  assert.match(
    css,
    /@media\s*\(max-width:\s*720px\)[\s\S]*?\.mobile-theme-toggle\s*\{[\s\S]*?display:\s*flex/,
    "Mobile theme toggle must become visible at the mobile breakpoint"
  );
});

test("every React page keeps a visible return or previous-page path", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));
  const appRoot = join(projectRoot, "app");
  const pages = [];

  async function collectPages(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);

      if (entry.isDirectory()) {
        if (entry.name === "api") continue;
        await collectPages(full);
        continue;
      }

      if (entry.isFile() && entry.name === "page.tsx") {
        pages.push(full);
      }
    }
  }

  await collectPages(appRoot);
  assert.ok(pages.length >= 20, `Expected broad React page coverage, found ${pages.length}`);

  for (const file of pages) {
    const source = await readFile(file, "utf8");
    const rel = relative(projectRoot, file).replaceAll("\\", "/");

    const sharedHeader = /<Header(?:\s|\/|>)/.test(source);
    const sharedBackButton = /PageBackButton/.test(source);
    const explicitReturn =
      /(Return to|Previous page|←\s*(?:Return|Back)|Back to)/i.test(source);

    assert.ok(
      sharedHeader || sharedBackButton || explicitReturn,
      `${rel} needs a visible Return / Previous Page control`,
    );
  }
});

test("Business Opinion & Disagreement Simulator keeps its 300-scenario speaking system", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));

  const simulator = await readFile(
    join(projectRoot, "public/activities/business-opinion-disagreement-simulator.html"),
    "utf8",
  );

  const bankSource = await readFile(
    join(projectRoot, "public/activities/business-opinion-scenarios.js"),
    "utf8",
  );

  const simulatorsPage = await readFile(
    join(projectRoot, "app/simulators/page.tsx"),
    "utf8",
  );

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(bankSource, context);

  const scenarios = context.window.LCEBusinessOpinionScenarios;
  const meta = context.window.LCEBusinessOpinionScenarioMeta;

  assert.equal(scenarios.length, 300);
  assert.equal(meta.areas.length, 12);
  assert.equal(scenarios.filter((scenario) => scenario.type === "disagree").length, 60);

  assert.ok(scenarios.every((scenario) => scenario.situation));
  assert.ok(scenarios.every((scenario) => scenario.question));
  assert.ok(scenarios.every((scenario) => scenario.counterargument));
  assert.ok(scenarios.every((scenario) => scenario.challenge));
  assert.ok(
    scenarios.every(
      (scenario) =>
        Array.isArray(scenario.businessVocabulary) &&
        scenario.businessVocabulary.length >= 5,
    ),
  );

  assert.match(simulator, /business-opinion-scenarios\.js/);
  assert.match(simulator, /SpeechRecognition/);
  assert.match(simulator, /recognition\.interimResults=true/);
  assert.match(simulator, /recognition\.continuous=true/);
  assert.match(simulator, /startMic\("opinionText","opinionStatus","opinionMic"\)/);
  assert.match(simulator, /startMic\("responseText","responseStatus","responseMic"\)/);
  assert.doesNotMatch(simulator, /button\.onclick/);
  assert.match(simulator, /Grade my response \/100/);
  assert.match(simulator, /Counterargument response/);
  assert.match(simulator, /Your opinion itself is never graded/);
  assert.match(simulator, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(simulator, /activity-back\.js/);
  assert.match(simulator, /app-device-tracker\.js/);
  assert.doesNotMatch(simulator, /project-manager-scenarios\.js/);

  const projectManagerPosition = simulatorsPage.indexOf(
    'title: "Project Manager Simulator"',
  );
  const opinionSimulatorPosition = simulatorsPage.indexOf(
    'title: "Business Opinion & Disagreement Simulator"',
  );
  const itMeetingPosition = simulatorsPage.indexOf(
    'title: "IT Meeting Simulator"',
  );

  assert.ok(projectManagerPosition >= 0);
  assert.ok(opinionSimulatorPosition > projectManagerPosition);
  assert.ok(itMeetingPosition > opinionSimulatorPosition);

  assert.match(
    simulatorsPage,
    /href: "\/activities\/business-opinion-disagreement-simulator\.html"/,
  );
  assert.match(simulatorsPage, /300 real-life workplace scenarios/);
});


test("Accounting Workplace Simulator keeps its 300-scenario accounting system", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));

  const simulator = await readFile(
    join(projectRoot, "public/activities/accounting-workplace-simulator.html"),
    "utf8",
  );

  const bankSource = await readFile(
    join(
      projectRoot,
      "public/activities/accounting-workplace-simulator/scenario-bank.js",
    ),
    "utf8",
  );

  const simulatorsPage = await readFile(
    join(projectRoot, "app/simulators/page.tsx"),
    "utf8",
  );

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(bankSource, context);

  const scenarios = context.window.LCEAccountingScenarios;
  const meta = context.window.LCEAccountingScenarioMeta;

  assert.equal(scenarios.length, 300);
  assert.equal(meta.areas.length, 12);

  assert.equal(
    scenarios.filter((scenario) => scenario.type === "calculate").length,
    60,
  );

  assert.equal(
    scenarios.filter((scenario) => scenario.type === "disagree").length,
    60,
  );

  assert.ok(
    scenarios
      .filter((scenario) => scenario.type === "calculate")
      .every(
        (scenario) =>
          scenario.technicalAnswer &&
          Number.isFinite(scenario.technicalAnswer.expected),
      ),
  );

  assert.ok(
    scenarios.every(
      (scenario) =>
        scenario.title &&
        scenario.situation &&
        scenario.question &&
        scenario.counterargument &&
        scenario.challenge,
    ),
  );

  assert.ok(
    scenarios.every(
      (scenario) =>
        Array.isArray(scenario.accountingVocabulary) &&
        scenario.accountingVocabulary.length === 5,
    ),
  );

  assert.match(
    simulator,
    /accounting-workplace-simulator\/scenario-bank\.js/,
  );

  assert.match(simulator, /SpeechRecognition/);
  assert.match(simulator, /recognition\.interimResults=true/);
  assert.match(simulator, /recognition\.continuous=true/);

  assert.match(
    simulator,
    /startMic\("opinionText","opinionStatus","opinionMic"\)/,
  );

  assert.match(
    simulator,
    /startMic\("responseText","responseStatus","responseMic"\)/,
  );

  assert.doesNotMatch(simulator, /button\.onclick/);

  assert.match(simulator, /Grade my response \/100/);
  assert.match(simulator, /evaluateCalculation/);
  assert.match(simulator, /Professional disagreement/);
  assert.match(simulator, /currentScoreRecorded/);

  assert.match(
    simulator,
    /vocabulary-highlighter\.js\?v=20260910-hubs-1/,
  );

  assert.match(simulator, /<script src="activity-back\.js"><\/script>/);
  assert.match(simulator, /app-device-tracker\.js/);

  const projectManagerPosition = simulatorsPage.indexOf(
    'title: "Project Manager Simulator"',
  );

  const businessOpinionPosition = simulatorsPage.indexOf(
    'title: "Business Opinion & Disagreement Simulator"',
  );

  const accountingPosition = simulatorsPage.indexOf(
    'title: "Accounting Workplace Simulator"',
  );

  const itMeetingPosition = simulatorsPage.indexOf(
    'title: "IT Meeting Simulator"',
  );

  assert.ok(projectManagerPosition >= 0);
  assert.ok(businessOpinionPosition > projectManagerPosition);
  assert.ok(accountingPosition > businessOpinionPosition);
  assert.ok(itMeetingPosition > accountingPosition);

  assert.match(
    simulatorsPage,
    /href: "\/activities\/accounting-workplace-simulator\.html"/,
  );

  assert.match(
    simulatorsPage,
    /300 realistic accounting workplace scenarios/,
  );
});


test("Accounting English workbook stays connected to the Accounting simulator", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));

  const workbookHtml = await readFile(
    join(projectRoot, "public/workbooks/accounting-english/index.html"),
    "utf8",
  );

  const workbookData = await readFile(
    join(projectRoot, "public/workbooks/accounting-english/workbook-data.js"),
    "utf8",
  );

  const simulator = await readFile(
    join(projectRoot, "public/activities/accounting-workplace-simulator.html"),
    "utf8",
  );

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(workbookData, context);

  const workbook = context.window.LCEAccountingWorkbook;
  const units = workbook.units;

  assert.equal(units.length, 12);

  assert.equal(
    units.reduce((total, unit) => total + unit.vocabulary.length, 0),
    96,
  );

  assert.ok(
    units.every(
      (unit) =>
        unit.objectives.length >= 3 &&
        unit.vocabulary.length === 8 &&
        unit.reading &&
        unit.comprehension.length === 3 &&
        unit.dialogue.length >= 6 &&
        unit.writing &&
        unit.speaking &&
        unit.calculation,
    ),
  );

  assert.equal(
    new Set(units.map((unit) => unit.simulatorArea)).size,
    12,
  );

  assert.match(
    workbookHtml,
    /workbooks\/accounting-english\/workbook-data\.js/,
  );

  assert.match(workbookHtml, /Print \/ Save PDF/);
  assert.match(workbookHtml, /window\.print\(\)/);
  assert.match(workbookHtml, /@media print/);
  assert.match(workbookHtml, /Professional Vocabulary/);
  assert.match(workbookHtml, /Workplace Reading/);
  assert.match(workbookHtml, /Accounting Calculation/);
  assert.match(workbookHtml, /Communication Practice/);

  assert.match(
    workbookHtml,
    /accounting-workplace-simulator\.html\?area=/,
  );

  assert.match(
    workbookHtml,
    /encodeURIComponent\(unit\.simulatorArea\)/,
  );

  assert.match(
    workbookHtml,
    /vocabulary-highlighter\.js\?v=20260910-hubs-1/,
  );

  assert.match(workbookHtml, /app-device-tracker\.js/);

  assert.match(
    simulator,
    /new URLSearchParams\(window\.location\.search\)/,
  );

  assert.match(simulator, /params\.get\("area"\)/);

  assert.match(
    simulator,
    /meta\.areas\.some\(area=>area\.id===requested\)/,
  );

  assert.match(
    simulator,
    /\$\("areaSelect"\)\.value=requestedArea/,
  );

  assert.match(
    simulator,
    /if\(requestedArea\)\{[\s\S]*?buildSession\(\);[\s\S]*?renderScenario\(\);/,
  );
});


test("Learning Library keeps the Accounting English workbook and original PDFs", async () => {
  const projectRoot = fileURLToPath(new URL("..", import.meta.url));

  const pdfPage = await readFile(
    join(projectRoot, "app/pdfs/page.tsx"),
    "utf8",
  );

  assert.match(
    pdfPage,
    /title: "Accounting English: Real-World Workbook"/,
  );

  assert.match(
    pdfPage,
    /href: "\/workbooks\/accounting-english\/"/,
  );

  assert.match(
    pdfPage,
    /Professional English · B1–C1/,
  );

  assert.match(
    pdfPage,
    /Open Workbook/,
  );

  assert.match(
    pdfPage,
    /12 learning resources · 9 PDFs \+ 3 interactive workbooks/,
  );

  const originalPdfs = pdfPage.match(
    /href: "\/pdfs\/[^"]+\.pdf"/g,
  ) || [];

  assert.equal(originalPdfs.length, 9);

  assert.match(
    pdfPage,
    /300 interactive accounting scenarios/,
  );
});

test("Corporate Loss Prevention Simulator keeps its 300-scenario investigation system", () => {
  const html = fs.readFileSync(
    "public/activities/corporate-loss-prevention-investigation-simulator.html",
    "utf8"
  );

  const bankSource = fs.readFileSync(
    "public/activities/corporate-loss-prevention-investigation/scenario-bank.js",
    "utf8"
  );

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(bankSource, context);

  const scenarios = context.window.LCECorporateInvestigationScenarios;
  const meta = context.window.LCECorporateInvestigationScenarioMeta;

  assert.equal(scenarios.length, 300);
  assert.equal(meta.areas.length, 12);
  assert.equal(scenarios.filter(s => s.type === "calculate").length, 60);
  assert.equal(scenarios.filter(s => s.mustDisagree).length, 60);

  assert.ok(
    scenarios.every(s =>
      s.id &&
      s.area &&
      s.areaLabel &&
      s.role &&
      s.level &&
      s.type &&
      s.title &&
      s.situation &&
      s.question &&
      s.counterargument &&
      s.challenge
    )
  );

  assert.ok(scenarios.every(s => s.vocabulary?.length === 5));

  assert.match(
    html,
    /corporate-loss-prevention-investigation\/scenario-bank\.js/
  );

  assert.match(html, /params\.get\("area"\)/);
  assert.match(html, /recognition\.interimResults\s*=\s*true/);
  assert.match(html, /recognition\.continuous\s*=\s*true/);

  assert.match(
    html,
    /startMic\("opinionText","opinionStatus","opinionMic"\)/
  );

  assert.match(
    html,
    /startMic\("responseText","responseStatus","responseMic"\)/
  );

  assert.doesNotMatch(html, /button\.onclick/);
  assert.match(html, /Grade Response \/100/);
  assert.match(html, /evaluateCalculation/);
  assert.match(html, /currentScoreRecorded/);
  assert.match(html, /<script src="activity-back\.js"><\/script>/);
  assert.match(html, /activity-account-tracker\.js/);
  assert.match(html, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(html, /app-device-tracker\.js/);

  const simulatorsPage = fs.readFileSync(
    "app/simulators/page.tsx",
    "utf8"
  );

  assert.match(
    simulatorsPage,
    /Corporate Loss Prevention & Crime Investigation Simulator/
  );

  assert.match(
    simulatorsPage,
    /\/activities\/corporate-loss-prevention-investigation-simulator\.html/
  );

  assert.match(
    simulatorsPage,
    /Practice 300 realistic corporate loss-prevention and crime-investigation scenarios/
  );
});

test("Corporate Loss Prevention workbook stays connected to the investigation simulator", () => {
  const workbookSource = fs.readFileSync(
    "public/workbooks/corporate-loss-prevention-investigation/workbook-data.js",
    "utf8"
  );

  const bankSource = fs.readFileSync(
    "public/activities/corporate-loss-prevention-investigation/scenario-bank.js",
    "utf8"
  );

  const html = fs.readFileSync(
    "public/workbooks/corporate-loss-prevention-investigation/index.html",
    "utf8"
  );

  const simulatorHtml = fs.readFileSync(
    "public/activities/corporate-loss-prevention-investigation-simulator.html",
    "utf8"
  );

  const context = { window: {} };
  vm.createContext(context);

  vm.runInContext(workbookSource, context);
  vm.runInContext(bankSource, context);

  const workbook = context.window.LCECorporateInvestigationWorkbook;
  const scenarios = context.window.LCECorporateInvestigationScenarios;

  assert.equal(workbook.units.length, 12);

  assert.equal(
    workbook.units.reduce(
      (total, unit) => total + unit.vocabulary.length,
      0
    ),
    96
  );

  assert.ok(
    workbook.units.every(unit =>
      unit.objectives?.length >= 3 &&
      unit.vocabulary?.length === 8 &&
      unit.reading?.title &&
      unit.reading?.text &&
      unit.comprehension?.length === 3 &&
      unit.dialogue?.length >= 6 &&
      unit.writing &&
      unit.speaking &&
      unit.calculation?.prompt &&
      unit.calculation?.answer
    )
  );

  const areas = new Set(workbook.units.map(unit => unit.simulatorArea));
  assert.equal(areas.size, 12);

  for (const unit of workbook.units) {
    assert.equal(
      scenarios.filter(s => s.area === unit.simulatorArea).length,
      25
    );
  }

  assert.match(
    html,
    /workbooks\/corporate-loss-prevention-investigation\/workbook-data\.js/
  );

  assert.match(html, /Print \/ Save PDF/);
  assert.match(html, /window\.print/);
  assert.match(html, /@media print/);
  assert.match(html, /Core Vocabulary/);
  assert.match(html, /Workplace Reading/);
  assert.match(html, /Reading Comprehension/);
  assert.match(html, /Professional Dialogue/);
  assert.match(html, /Investigation Calculation/);
  assert.match(html, /Writing Task/);
  assert.match(html, /Speaking Task/);
  assert.match(html, /\?area=\$\{encodeURIComponent\(unit\.simulatorArea\)\}/);
  assert.match(html, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(html, /app-device-tracker\.js/);

  assert.match(simulatorHtml, /new URLSearchParams/);
  assert.match(simulatorHtml, /params\.get\("area"\)/);
  assert.match(simulatorHtml, /meta\.areas\.some/);
  assert.match(simulatorHtml, /\$\("areaSelect"\)\.value = requestedArea/);
  assert.match(simulatorHtml, /buildSession\(\)/);
  assert.match(simulatorHtml, /renderScenario\(\)/);
});

test("Learning Library keeps both interactive workbooks and original PDFs", () => {
  const source = fs.readFileSync(
    "app/pdfs/page.tsx",
    "utf8"
  );

  assert.match(
    source,
    /Accounting English: Real-World Workbook/
  );

  assert.match(
    source,
    /Corporate Loss Prevention & Crime Investigation English/
  );

  assert.match(
    source,
    /\/workbooks\/accounting-english\//
  );

  assert.match(
    source,
    /\/workbooks\/corporate-loss-prevention-investigation\//
  );

  assert.match(
    source,
    /12 learning resources · 9 PDFs \+ 3 interactive workbooks/
  );

  assert.match(source, /featuredWorkbooks\.map/);

  const pdfLinks =
    source.match(/href:\s*"\/pdfs\/[^"]+\.pdf"/g) || [];

  assert.equal(pdfLinks.length, 9);
});

test("Subordinating Conjunctions workbook stays connected to TOEFL and meeting practice", async () => {
  const workbookHtml = await readFile(
    "public/workbooks/subordinating-conjunctions-toefl/index.html",
    "utf8"
  );

  const workbookData = await readFile(
    "public/workbooks/subordinating-conjunctions-toefl/workbook-data.js",
    "utf8"
  );

  assert.match(
    workbookHtml,
    /Subordinating Conjunctions: TOEFL & Professional English/
  );

  assert.match(
    workbookHtml,
    /TOEFL Reading/
  );

  assert.match(
    workbookHtml,
    /Professional Meeting Dialogue/
  );

  assert.match(
    workbookHtml,
    /Sentence Combining/
  );

  assert.match(
    workbookHtml,
    /Error Correction/
  );

  assert.match(
    workbookHtml,
    /Print \/ Save PDF/
  );

  assert.match(
    workbookHtml,
    /vocabulary-highlighter\.js\?v=20260910-hubs-1/
  );

  assert.match(
    workbookData,
    /LCESubordinatingConjunctionsWorkbook/
  );

  assert.match(
    workbookData,
    /"title": "Integrated TOEFL & Meeting Mastery"/
  );
});

test("Subordinating Conjunctions interactive lesson keeps TOEFL, meetings, scoring, and microphone support", async () => {
  const html = await readFile(
    "public/activities/subordinating-conjunctions-toefl/index.html",
    "utf8"
  );

  assert.match(
    html,
    /Subordinating Conjunctions Practice/
  );

  assert.match(
    html,
    /params\.get\("unit"\)/
  );

  assert.match(
    html,
    /TOEFL Reading/
  );

  assert.match(
    html,
    /Professional Meeting Challenge/
  );

  assert.match(
    html,
    /TOEFL Writing Challenge/
  );

  assert.match(
    html,
    /Grade Practice \/100/
  );

  assert.match(
    html,
    /recognition\.interimResults = true/
  );

  assert.match(
    html,
    /recognition\.continuous = true/
  );

  assert.match(
    html,
    /meetingMic"\)\.addEventListener\("click"/
  );

  assert.match(
    html,
    /vocabulary-highlighter\.js\?v=20260910-hubs-1/
  );
});

test("Learning Library keeps three interactive workbooks and nine PDFs", async () => {
  const html = await readFile(
    "app/pdfs/page.tsx",
    "utf8"
  );

  assert.match(
    html,
    /12 learning resources · 9 PDFs \+ 3 interactive workbooks/
  );

  assert.match(
    html,
    /Accounting English: Real-World Workbook/
  );

  assert.match(
    html,
    /Corporate Loss Prevention & Crime Investigation English/
  );

  assert.match(
    html,
    /Subordinating Conjunctions: TOEFL & Professional English/
  );

  assert.match(
    html,
    /\/workbooks\/subordinating-conjunctions-toefl\//
  );
});
