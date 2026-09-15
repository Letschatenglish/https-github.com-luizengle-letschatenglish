import fs from "node:fs";
import vm from "node:vm";

const file = "public/activities/reading-bank-400.js";
const code = fs.readFileSync(file, "utf8");

let errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

// Basic structure
check(code.includes('if(level==="C1")'), "C1 generator missing");
check(code.includes('if(level==="C2")'), "C2 generator missing");

check(
  code.includes('if(level==="C1"){') || code.includes('if(level==="C1") {'),
  "Advanced C1 reading block missing"
);

check(
  code.includes('if(level==="C2"){') || code.includes('if(level==="C2") {'),
  "Advanced C2 reading block missing"
);

// Advanced question systems
check(
  code.includes('if(level==="C1"){') && code.includes('const set=i%3'),
  "C1 rotating question system missing"
);

check(
  code.match(/const set=i%3/g)?.length >= 2,
  "C1/C2 question rotation may be incomplete"
);

// Prevent beginner questions from leaking into advanced blocks
const c1QuestionStart = code.indexOf('if(level==="C1"){', code.indexOf("let questions"));
const c2QuestionStart = code.indexOf('if(level==="C2"){', c1QuestionStart + 1);

if (c1QuestionStart >= 0 && c2QuestionStart >= 0) {
  const c1Questions = code.slice(c1QuestionStart, c2QuestionStart);

  check(
    !c1Questions.includes("Who is mentioned in the reading?"),
    'Beginner question leaked into C1'
  );
}

if (c2QuestionStart >= 0) {
  const c2Questions = code.slice(c2QuestionStart);

  check(
    !c2Questions.includes("Who is mentioned in the reading?"),
    'Beginner question leaked into C2'
  );
}

// Advanced concepts
for (const concept of [
  "evidence",
  "assumptions",
  "uncertainty",
  "interpretation"
]) {
  check(
    code.toLowerCase().includes(concept),
    `Advanced concept missing: ${concept}`
  );
}

// Speaking prompts
check(
  code.includes("two different perspectives"),
  "C1 advanced discussion prompt missing"
);

check(
  code.includes("competing interpretations"),
  "C2 advanced discussion prompt missing"
);

// Syntax test
try {
  new vm.Script(code);
} catch (err) {
  errors.push("JavaScript syntax error: " + err.message);
}

if (errors.length) {
  console.error("\n❌ READING LAB QA FAILED\n");
  errors.forEach(e => console.error(" • " + e));
  process.exit(1);
}

console.log("✅ READING LAB AUTOMATIC QA PASSED");
console.log("✅ C1/C2 advanced readings detected");
console.log("✅ Rotating advanced questions detected");
console.log("✅ Beginner-question leakage check passed");
console.log("✅ Advanced reasoning concepts detected");
console.log("✅ Advanced speaking prompts detected");
console.log("✅ JavaScript syntax passed");
