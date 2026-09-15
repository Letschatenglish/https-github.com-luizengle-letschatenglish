import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const activityUrl = new URL("../public/activities/project-manager-simulator.html", import.meta.url);
const dataUrl = new URL("../public/activities/project-manager-scenarios.js", import.meta.url);
const cycleUrl = new URL("../public/activities/non-repeating-pool.js", import.meta.url);

async function loadScenarioPool() {
  const source = await readFile(dataUrl, "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context);
  return context.window.LCEProjectManagerScenarios;
}

function storageMock() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
}

test("Project Manager Simulator has exactly 200 unique, fully explained scenarios", async () => {
  const scenarios = await loadScenarioPool();
  assert.equal(scenarios.length, 200);
  assert.equal(new Set(scenarios.map(item => item.id)).size, 200);
  assert.equal(new Set(scenarios.map(item => item.question)).size, 200);
  for (const item of scenarios) {
    assert.match(item.id, /^pm-\d{2}-\d{2}$/);
    assert.ok(["B1", "B2", "C1"].includes(item.level));
    assert.ok(item.phase.length > 2);
    assert.ok(item.skill.length > 2);
    assert.equal(item.answers.length, 4);
    assert.equal(item.answers.filter(answer => answer.correct).length, 1);
    assert.equal(new Set(item.answers.map(answer => answer.text)).size, 4);
    for (const answer of item.answers) assert.ok(answer.explanation.length >= 80);
  }
});

test("the 200-scenario bank covers every requested project-management domain", async () => {
  const scenarios = await loadScenarioPool();
  const categories = new Set(scenarios.map(item => item.category));
  const expected = [
    "Construction & Buildings", "IT & Software", "Engineering", "Manufacturing",
    "Logistics & Supply Chain", "Healthcare", "Events", "Operations",
    "Product Launches", "Infrastructure & Public Works", "Other Projects"
  ];
  assert.deepEqual([...categories].sort(), expected.sort());
  for (const category of expected) {
    assert.ok(scenarios.filter(item => item.category === category).length >= 18);
  }
});

test("Project Manager Simulator keeps LCE Buddy, voice fallback, microphone, and vocabulary integration", async () => {
  const html = await readFile(activityUrl, "utf8");
  assert.match(html, /project-manager-scenarios\.js/);
  assert.match(html, /non-repeating-pool\.js/);
  assert.match(html, /lce-buddy-speech\.js/);
  assert.match(html, /voice-selector\.js/);
  assert.match(html, /LCEBuddySpeech\.speak/);
  assert.match(html, /LCEVoice\.speak/);
  assert.match(html, /SpeechRecognition\|\|window\.webkitSpeechRecognition/);
  assert.match(html, /Use typed answer/);
  assert.match(html, /vocabulary-highlighter\.js/);
  assert.match(html, /activity-account-tracker\.js/);
  assert.match(html, /app-device-tracker\.js/);
  assert.match(html, /href="\/simulators\/"/);
  assert.match(html, /href="\/"/);
});

test("shared question cycle serves unseen items, then mistakes, then recycled material", async () => {
  const source = await readFile(cycleUrl, "utf8");
  const localStorage = storageMock();
  const context = { window: {}, localStorage };
  vm.runInNewContext(source, context);
  const cycle = context.window.LCEQuestionCycle.create({
    storageKey: "project-manager-cycle-test",
    poolSize: 200,
    shuffle: items => [...items]
  });

  const first = cycle.select(10);
  cycle.mark(2, false);
  const second = cycle.select(10);
  assert.deepEqual([...first], [0,1,2,3,4,5,6,7,8,9]);
  assert.deepEqual([...second], [10,11,12,13,14,15,16,17,18,19]);
  assert.ok(!second.includes(2), "mistakes must not interrupt the unseen bank");

  const seen = [...first, ...second];
  for (let round = 0; round < 18; round += 1) seen.push(...cycle.select(10));
  assert.equal(seen.length, 200);
  assert.equal(new Set(seen).size, 200);

  cycle.mark(44, false);
  const nextCycle = cycle.select(5);
  assert.deepEqual([...nextCycle].slice(0, 2), [2, 44]);
  assert.equal(new Set(nextCycle).size, 5);
});
