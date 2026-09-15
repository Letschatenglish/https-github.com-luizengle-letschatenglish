import fs from "node:fs";
import vm from "node:vm";

const file = "public/activities/reading-bank-400.js";
const code = fs.readFileSync(file, "utf8");

const sandbox = {
  console,
  Math,
  globalThis: {}
};

sandbox.window = sandbox;
sandbox.globalThis = sandbox;

try {
  vm.createContext(sandbox);

  vm.runInContext(
    code + `
      ;globalThis.__LCE_READINGS__ =
        typeof EXTRA_READINGS !== "undefined"
          ? EXTRA_READINGS
          : [];
    `,
    sandbox
  );
} catch (err) {
  console.error("❌ Could not execute reading bank:");
  console.error(err.message);
  process.exit(1);
}

const readings = sandbox.__LCE_READINGS__ || [];
const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

if (!Array.isArray(readings)) {
  fail("Generated reading bank is not an array.");
}

if (!readings.length) {
  fail("No generated readings were found.");
}

const ids = new Set();

for (const r of readings) {
  if (!r?.id) {
    fail("A reading is missing an ID.");
    continue;
  }

  if (ids.has(r.id)) {
    fail(`Duplicate reading ID: ${r.id}`);
  }

  ids.add(r.id);

  if (!r.level) fail(`${r.id}: missing level`);
  if (!r.topic) fail(`${r.id}: missing topic`);
  if (!r.title) fail(`${r.id}: missing title`);

  const minimumParagraphs =
    ["A0","A1","A2"].includes(r.level) ? 1 :
    ["B1","B2"].includes(r.level) ? 2 : 3;

  if (!Array.isArray(r.paragraphs) || r.paragraphs.length < minimumParagraphs) {
    fail(`${r.id}: too few reading paragraphs for ${r.level} (expected at least ${minimumParagraphs})`);
  }

  if (!Array.isArray(r.questions) || r.questions.length !== 5) {
    fail(
      `${r.id}: expected 5 questions, found ${
        Array.isArray(r.questions) ? r.questions.length : 0
      }`
    );
  }

  if (!r.speaking || String(r.speaking).trim().length < 20) {
    fail(`${r.id}: speaking prompt missing or too short`);
  }

  const questionText = JSON.stringify(r.questions || []).toLowerCase();

  if (
    (r.level === "C1" || r.level === "C2") &&
    questionText.includes("who is mentioned in the reading")
  ) {
    fail(`${r.id}: beginner comprehension question leaked into ${r.level}`);
  }

  if (
    (r.level === "C1" || r.level === "C2") &&
    questionText.includes("where does the situation happen")
  ) {
    fail(`${r.id}: basic location question leaked into ${r.level}`);
  }

  if (r.level === "C1") {
    const text = (
      (r.paragraphs || []).join(" ") +
      " " +
      questionText +
      " " +
      r.speaking
    ).toLowerCase();

    const advancedSignals = [
      "evidence",
      "condition",
      "limitation",
      "interpret",
      "uncertain",
      "variable"
    ];

    if (!advancedSignals.some(x => text.includes(x))) {
      warn(`${r.id}: C1 may lack advanced reasoning language`);
    }
  }

  if (r.level === "C2") {
    const text = (
      (r.paragraphs || []).join(" ") +
      " " +
      questionText +
      " " +
      r.speaking
    ).toLowerCase();

    const c2Signals = [
      "assumption",
      "evidence",
      "caus",
      "interpret",
      "uncertain",
      "prediction",
      "explanation",
      "risk"
    ];

    if (c2Signals.filter(x => text.includes(x)).length < 2) {
      warn(`${r.id}: C2 may not contain enough abstract reasoning signals`);
    }
  }
}

const counts = {};

for (const r of readings) {
  counts[r.level] = (counts[r.level] || 0) + 1;
}

console.log("");
console.log("📚 GENERATED READING BANK");
console.log("-------------------------");

for (const level of ["A0","A1","A2","B1","B2","C1","C2"]) {
  console.log(`${level}: ${counts[level] || 0}`);
}

console.log(`TOTAL: ${readings.length}`);

if (warnings.length) {
  console.log("");
  console.log(`⚠️ Warnings: ${warnings.length}`);

  for (const w of warnings.slice(0, 10)) {
    console.log(" • " + w);
  }

  if (warnings.length > 10) {
    console.log(` • ...plus ${warnings.length - 10} more`);
  }
}

if (errors.length) {
  console.error("");
  console.error(`❌ QA FAILED: ${errors.length} problem(s)`);

  for (const e of errors) {
    console.error(" • " + e);
  }

  process.exit(1);
}

console.log("");
console.log("✅ RUNTIME READING-BANK QA PASSED");
console.log("✅ Unique IDs confirmed");
console.log("✅ Five questions per reading confirmed");
console.log("✅ Speaking prompts confirmed");
console.log("✅ C1/C2 beginner-question leakage blocked");
console.log("✅ Advanced reasoning language inspected");
