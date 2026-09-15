import fs from "node:fs";
import vm from "node:vm";

const labFile = "public/activities/reading-lab-a1-c2.html";
const bankFile = "public/activities/reading-bank-400.js";

const lab = fs.readFileSync(labFile, "utf8");
const bank = fs.readFileSync(bankFile, "utf8");

const errors = [];
const warnings = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function warn(condition, message) {
  if (!condition) warnings.push(message);
}

// --------------------------------------------------
// Reading bank checks
// --------------------------------------------------
check(bank.includes("const COUNTS="), "Reading counts configuration missing.");
check(bank.includes("A0:52"), "A0 count is not 52.");
check(bank.includes("A1:60"), "A1 count is not 60.");
check(bank.includes("A2:60"), "A2 count is not 60.");
check(bank.includes("B1:60"), "B1 count is not 60.");
check(bank.includes("B2:60"), "B2 count is not 60.");
check(bank.includes("C1:54"), "C1 count is not 54.");
check(bank.includes("C2:54"), "C2 count is not 54.");

// Execute bank to verify runtime generation
const sandbox = {
  console,
  Math,
  globalThis: {}
};

sandbox.window = sandbox;
sandbox.globalThis = sandbox;

let readings = [];

try {
  vm.createContext(sandbox);

  vm.runInContext(
    bank + `
      ;globalThis.__AUDIT_READINGS__ =
        typeof EXTRA_READINGS !== "undefined"
          ? EXTRA_READINGS
          : [];
    `,
    sandbox
  );

  readings = sandbox.__AUDIT_READINGS__ || [];
} catch (err) {
  errors.push("Reading bank failed runtime execution: " + err.message);
}

check(Array.isArray(readings), "Generated readings are not an array.");
check(readings.length === 400, `Expected 400 readings, found ${readings.length}.`);

const ids = new Set();

for (const r of readings) {
  check(Boolean(r?.id), "A reading is missing an ID.");

  if (!r?.id) continue;

  check(!ids.has(r.id), `Duplicate reading ID: ${r.id}`);
  ids.add(r.id);

  check(Boolean(r.level), `${r.id}: level missing`);
  check(Boolean(r.topic), `${r.id}: topic missing`);
  check(Boolean(r.title), `${r.id}: title missing`);

  check(
    Array.isArray(r.paragraphs) && r.paragraphs.length > 0,
    `${r.id}: no reading paragraphs`
  );

  check(
    Array.isArray(r.questions) && r.questions.length === 5,
    `${r.id}: expected 5 questions`
  );

  check(
    typeof r.speaking === "string" && r.speaking.trim().length >= 10,
    `${r.id}: speaking prompt missing`
  );

  if (r.level === "C1" || r.level === "C2") {
    const qtext = JSON.stringify(r.questions || []).toLowerCase();

    check(
      !qtext.includes("who is mentioned in the reading"),
      `${r.id}: beginner question leaked into ${r.level}`
    );

    check(
      !qtext.includes("where does the situation happen"),
      `${r.id}: basic location question leaked into ${r.level}`
    );
  }
}

// --------------------------------------------------
// Reading Lab feature checks
// --------------------------------------------------
const repeatProtectionImplemented = [
  'const USED_KEY="lceReadingLabUsedV1"',
  "const used=readUsed();",
  "pool.filter(r=>!usedIds.includes(r.id))",
  "if(!available.length)",
  "usedIds.push(current.id);",
  "saveUsed(used);"
].every(needle => lab.includes(needle));

const requiredFeatures = [
  [lab.includes("missedQuestions"), "Missed-question tracking"],
  [lab.includes("retryMissedQuestions"), "Retry missed questions"],
  [lab.includes("retryMode"), "Retry scoring protection"],
  [repeatProtectionImplemented, "Repeat protection"],
  [lab.includes("LEVEL_PROGRESS_KEY"), "Level progress tracking"],
  [lab.includes("readingProgressDashboard"), "Progress dashboard"],
  [lab.includes("levelReadiness"), "Level guidance"],
  [lab.includes("recentScores"), "Recent mastery tracking"],
  [lab.includes("completedIds"), "Unique-reading mastery"]
];

for (const [present, label] of requiredFeatures) {
  check(present, `${label} is missing.`);
}

// --------------------------------------------------
// Vocabulary integration checks
// --------------------------------------------------
check(
  lab.includes('vocabulary-highlighter.js'),
  "Vocabulary highlighter is not loaded."
);

check(
  lab.includes('activity-account-tracker.js'),
  "Activity tracker is not loaded."
);

// --------------------------------------------------
// Buttons / UI flow checks
// --------------------------------------------------
check(lab.includes('id="start"'), "Start Reading button missing.");
check(lab.includes('id="next"'), "Next Question button missing.");
check(lab.includes('id="another"'), "Next Reading button missing.");
check(lab.includes('id="changeLevel"'), "Change Level button missing.");
check(lab.includes('id="retryMissed"'), "Retry Missed Questions button missing.");

// --------------------------------------------------
// Storage safety checks
// --------------------------------------------------
warn(
  lab.includes("localStorage"),
  "No localStorage usage detected. Progress persistence may be missing."
);

warn(
  lab.includes("JSON.parse"),
  "Stored progress does not appear to be parsed safely."
);

// --------------------------------------------------
// Check inline JS syntax
// --------------------------------------------------
const scripts = [];

for (const match of lab.matchAll(/<script([^>]*)>(.*?)<\/script>/gs)) {
  const attrs = match[1];
  const body = match[2];

  if (!attrs.includes("src=")) {
    scripts.push(body);
  }
}

try {
  new vm.Script(scripts.join("\n"));
} catch (err) {
  errors.push("Reading Lab inline JavaScript syntax error: " + err.message);
}

// --------------------------------------------------
// Summary
// --------------------------------------------------
const counts = {};

for (const r of readings) {
  counts[r.level] = (counts[r.level] || 0) + 1;
}

console.log("");
console.log("📚 LET'S CHAT ENGLISH — FINAL READING LAB AUDIT");
console.log("------------------------------------------------");

for (const level of ["A0","A1","A2","B1","B2","C1","C2"]) {
  console.log(`${level}: ${counts[level] || 0}`);
}

console.log(`TOTAL: ${readings.length}`);

console.log("");
console.log("FEATURE CHECKS");
console.log("--------------");

for (const [present, label] of requiredFeatures) {
  console.log(present ? "✅ " + label : "❌ " + label);
}

if (warnings.length) {
  console.log("");
  console.log(`⚠️ WARNINGS: ${warnings.length}`);

  for (const w of warnings) {
    console.log(" • " + w);
  }
}

if (errors.length) {
  console.error("");
  console.error(`❌ FINAL AUDIT FAILED: ${errors.length} issue(s)`);

  for (const e of errors) {
    console.error(" • " + e);
  }

  process.exit(1);
}

console.log("");
console.log("✅ FINAL READING LAB AUDIT PASSED");
console.log("✅ 400 readings verified at runtime");
console.log("✅ A0–C2 structure verified");
console.log("✅ Question counts verified");
console.log("✅ Advanced-level leakage checks passed");
console.log("✅ Review + retry verified");
console.log("✅ Repeat protection verified");
console.log("✅ Progress + mastery systems verified");
console.log("✅ Vocabulary integration verified");
console.log("✅ Inline JavaScript syntax verified");
