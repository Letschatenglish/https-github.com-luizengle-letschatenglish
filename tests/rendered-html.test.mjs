import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import test from "node:test";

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
  assert.match(html, /Speak English Confidently at Work and/);
  assert.match(html, /Currently listed among the/);
  assert.match(html, /Top 10%/);
  assert.match(html, /2,500\+/);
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

test("device analytics loads across the main site and every active public HTML experience", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /<script src="\/app-device-tracker\.js" defer=""><\/script>/i);

  const activityRoot = new URL("../public/activities/", import.meta.url);
  const activityFiles = (await readdir(activityRoot))
    .filter((name) => name.endsWith(".html") && !name.includes(".before-") && !name.includes(".backup."));
  const starterRoot = new URL("beginner-bridge/", activityRoot);
  const starterFiles = (await readdir(starterRoot))
    .filter((name) => name.endsWith(".html") && !name.includes(".before-") && !name.includes(".backup."));
  const publicPages = [
    new URL("../public/academy/index.html", import.meta.url),
    ...activityFiles.map((name) => new URL(name, activityRoot)),
    ...starterFiles.map((name) => new URL(name, starterRoot)),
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

  assert.match(patientHistory, /src="vocabulary-highlighter\.js\?v=20260829-1"/);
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
  assert.match(game, /new SpeechSynthesisUtterance\(word\)/);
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
  assert.match(route, /ttl_seconds: 30/);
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
  assert.match(html, /href="https:\/\/lets-chat-english-jeopardy\.lets-chatenglish\.chatgpt\.site\/"/);
  assert.match(html, /More student games are coming/);
});

test("Simulators navigation opens the professional simulator library", async () => {
  const homepage = await (await render("/")).text();
  assert.match(homepage, /href="\/simulators">Simulators<\/a>/);
  const response = await render("/simulators");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /IT Meeting Simulator/);
  assert.match(html, /International Trade Simulator/);
  assert.match(html, /Business English Simulator/);
  assert.match(html, /Portuguese Spirits Business English Voice Lab/);
  assert.match(html, /href="\/activities\/it-meeting-simulator\.html"/);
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

test("Academy app is packaged as a public teen and adult learning experience", async () => {
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const manifest = JSON.parse(await readFile(new URL("../public/academy/manifest.webmanifest", import.meta.url), "utf8"));
  const serviceWorker = await readFile(new URL("../public/academy/sw.js", import.meta.url), "utf8");
  assert.match(academy, /Let’s Chat English Academy/);
  assert.match(academy, /Teen English/);
  assert.match(academy, /Adult English/);
  assert.match(academy, /English Placement Check/);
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
  assert.match(academy, /US Visa Interview Practice/);
  assert.match(academy, /Patient History Taking Lab/);
  assert.match(academy, /Portuguese Spirits Business English Voice Lab/);
  assert.match(academy, /href:'\/activities\/patient-history-taking-class-activity\.html'/);
  assert.match(academy, /Reading Lab A1–C2/);
  assert.match(academy, /data-activity-filter/);
  const fullActivityLinks = [...academy.matchAll(/\{category:'[^']+',icon:'[^']+',title:'[^']+',href:'(\/activities\/[^']+)'/g)]
    .map((match) => match[1]);
  assert.equal(fullActivityLinks.length, 28);
  assert.equal(new Set(fullActivityLinks).size, 28);
  for (const href of fullActivityLinks) {
    const linkedFile = new URL(`../public${href}`, import.meta.url);
    assert.equal((await stat(linkedFile)).isFile(), true, `${href} should point to a public activity file`);
  }
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/academy/");
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes), ["192x192", "512x512"]);
  assert.match(serviceWorker, /caches\.open\(CACHE\)/);
  const externalLinks = [...academy.matchAll(/href="(https?:\/\/[^\"]+)"/g)]
    .map((match) => match[1])
    .sort();
  assert.deepEqual(externalLinks, [
    "https://lets-chat-english-jeopardy.lets-chatenglish.chatgpt.site",
    "https://preply.com/en/tutor/6545992"
  ]);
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

test("ESL Millionaire and English Idioms activities are included in the public website files", async () => {
  const millionaire = new URL("../public/activities/esl-millionaire.html", import.meta.url);
  const idioms = new URL("../public/activities/english-idioms-challenge.html", import.meta.url);
  assert.ok((await stat(millionaire)).size > 30_000);
  assert.ok((await stat(idioms)).size > 30_000);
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
  const questions = [...activity.matchAll(/question:"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(questions.length, 12);
  assert.equal(new Set(questions).size, 12);
  assert.match(activity, /SpeechRecognition/);
  assert.match(activity, /SpeechSynthesisUtterance/);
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
    assert.match(html, /Return to Games/);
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

test("TOEFL all-skills activity and upload ZIP are published in the Practice library", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.match(html, /TOEFL Interactive Practice — All Skills/);
  assert.match(html, /href="\/activities\/toefl-interactive-practice-test\.html"/);
  assert.match(html, /href="\/downloads\/Lets_Chat_English_TOEFL_Page_Upload\.zip" download/);
  const activity = await readFile(new URL("../public/activities/toefl-interactive-practice-test.html", import.meta.url), "utf8");
  assert.match(activity, /TOEFL-style interactive test/);
  assert.match(activity, /Task 1 of 20/);
  assert.match(activity, /POOL_SIZE=300/);
  assert.match(activity, /lceToeflQuestionHistoryV2/);
  assert.match(activity, /No repeats before the full 300-question cycle is complete/);
  assert.match(activity, /taskPool\.length!==POOL_SIZE/);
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
  assert.doesNotMatch(activity, /To provide instructions for applying to a university/);
  assert.ok((await stat(new URL("../public/downloads/Lets_Chat_English_TOEFL_Page_Upload.zip", import.meta.url))).size > 100000);
});

test("Job Interview Speaking Lab records and grades structured answers", async () => {
  const response = await render("/exercises");
  const html = await response.text();
  assert.match(html, /Job Interview Speaking Lab/);
  assert.match(html, /href="\/activities\/job-interview-speaking-practice\.html"/);
  const activity = await readFile(new URL("../public/activities/job-interview-speaking-practice.html", import.meta.url), "utf8");
  assert.match(activity, /Professional English · B2–C1/);
  assert.match(activity, /function scoreAnswer/);
  assert.match(activity, /STAR structure/);
  assert.match(activity, /Teacher review \(optional override\)/);
  assert.match(activity, /lceJobInterviewSpeakingResultsV1/);
  assert.match(activity, /MediaRecorder/);
  assert.match(activity, /POOL_SIZE=300/);
  assert.match(activity, /QUESTIONS\.length!==POOL_SIZE/);
  assert.match(activity, /No repeats before the pool is complete/);
  assert.match(activity, /lceJobInterviewSpeakingV2/);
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
  assert.match(activity, /new SpeechSynthesisUtterance\(text\)/);
  assert.match(activity, /const voiceProfiles=\{/);
  assert.match(activity, /Microphone privacy:/);
  assert.match(activity, /<script src="\/app-device-tracker\.js" defer><\/script>/);
  assert.match(activity, /<script src="activity-back\.js"><\/script>/);
});

test("patient history lab has 47 filterable patients and a confidence speaking ladder", async () => {
  const activity = await readFile(new URL("../public/activities/patient-history-taking-class-activity.html", import.meta.url), "utf8");
  const addedCases = activity.match(/const additionalCaseSpecs=\[([\s\S]*?)\];\s*function profileFromCore/);
  assert.ok(addedCases, "additional patient case data should be present");
  assert.equal((addedCases[1].match(/\{m:\[/g) || []).length, 43);
  assert.match(activity, /Choose from 47 fictional patients/);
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
  assert.match(html, /9 printable resources/);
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
    const activity = await readFile(new URL(`../public/activities/${file}`, import.meta.url), "utf8");
    assert.match(activity, /<script src="voice-selector\.js"><\/script>/, file);
    assert.match(activity, /LCEVoice\.mount\(/, file);
    assert.match(activity, /LCEVoice\.apply\(/, file);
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
