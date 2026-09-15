import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const activityUrl = new URL(
  "../public/activities/real-life-phone-calls.html",
  import.meta.url,
);

async function loadActivity() {
  const html = await readFile(activityUrl, "utf8");
  const bankSource = await readFile(
    new URL("../public/activities/real-life-phone-calls-bank.js", import.meta.url),
    "utf8",
  );
  const match = html.match(/const CALLS = (\[[\s\S]*?\n\]);/);
  assert.ok(match, "The phone-call question bank must remain readable");
  const context = { window: {} };
  vm.runInNewContext(bankSource, context);
  const coreCalls = vm.runInNewContext(match[1]);
  const calls = [...coreCalls, ...context.window.LCE_PHONE_CALL_EXPANSION];
  return { html, calls };
}

test("every phone call has one complete answer key and an explicit evidence cue", async () => {
  const { calls } = await loadActivity();

  assert.equal(calls.length, 300);
  for (const [index, call] of calls.entries()) {
    assert.equal(call.answers.length, 4, `Call ${index + 1} must have four answers`);
    assert.equal(
      new Set(call.answers).size,
      4,
      `Call ${index + 1} must not repeat an answer`,
    );
    assert.ok(
      Number.isInteger(call.correct) && call.correct >= 0 && call.correct < 4,
      `Call ${index + 1} must have one valid correct-answer index`,
    );
    assert.ok(call.feedback.trim(), `Call ${index + 1} must explain its answer`);
  }

  const auditedCues = [
    [0, /existing reservation[\s\S]*day/i, /reservation for Friday/i],
    [1, /how many people/i, /table for two/i],
    [2, /new appointment/i, /make an appointment/i],
    [3, /few minutes[\s\S]*right now/i, /have a few minutes/i],
    [4, /flight number/i, /flight two four seven/i],
    [5, /stopped completely on every device/i, /internet isn't working/i],
    [6, /move check-in from Friday to Saturday/i, /change the arrival date/i],
    [7, /what time/i, /seven thirty/i],
    [8, /updated departure time/i, /new departure time/i],
    [9, /finished the report/i, /not yet[\s\S]*finish it/i],
    [10, /move your appointment from Tuesday to Wednesday/i, /Wednesday works/i],
    [11, /approximate delivery time/i, /approximate delivery time/i],
    [12, /which section/i, /which part/i],
    [13, /earliest appointment/i, /earliest appointment/i],
    [14, /another room tonight[\s\S]*available/i, /another room available tonight/i],
    [15, /rebook[\s\S]*later connecting flight/i, /later connecting flight/i],
    [16, /appointment is regarding/i, /sore throat/i],
    [17, /eight people/i, /eight people/i],
    [18, /protect the date/i, /protect the launch date/i],
    [19, /verifying your identity/i, /verify it/i],
    [20, /rate will stay the same/i, /rate will remain the same/i],
    [21, /exact time next/i, /what time/i],
    [22, /assumptions behind your recommendation/i, /based primarily on/i],
    [23, /additional volume/i, /additional volume would be priced/i],
    [24, /identify the specific dependencies/i, /identify which dependencies/i],
    [25, /how likely[\s\S]*earlier standby seat/i, /likelihood[\s\S]*earlier seat on standby/i],
    [26, /weigh[\s\S]*savings against resilience/i, /savings[\s\S]*weighed against[\s\S]*resilience/i],
    [27, /how sensitive[\s\S]*assumptions/i, /sensitive[\s\S]*demand growth or implementation costs/i],
    [28, /immediate failure[\s\S]*systemic weaknesses/i, /immediate failure[\s\S]*systemic weaknesses/i],
    [29, /don't think[\s\S]*strong enough[\s\S]*definitive conclusion/i, /limits of the evidence/i],
  ];

  assert.equal(auditedCues.length, 30);
  for (const [index, audioCue, answerCue] of auditedCues) {
    assert.match(calls[index].audio, audioCue, `Call ${index + 1} lost its audio cue`);
    assert.match(
      calls[index].answers[calls[index].correct],
      answerCue,
      `Call ${index + 1} no longer aligns its key with the audio cue`,
    );
  }
});

test("the 300-call bank is unique and balanced at 50 calls per level", async () => {
  const { calls } = await loadActivity();
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

  assert.equal(new Set(calls.map((call) => call.audio)).size, 300);
  const ids = calls.map((call, index) => call.id || `core-${index + 1}`);
  assert.equal(new Set(ids).size, 300);
  for (const level of levels) {
    assert.equal(
      calls.filter((call) => call.level === level).length,
      50,
      `${level} must have exactly 50 calls`,
    );
  }
});

test("unseen calls are exhausted before the 300-call cycle repeats", async () => {
  const cycleSource = await readFile(
    new URL("../public/activities/non-repeating-pool.js", import.meta.url),
    "utf8",
  );
  const values = new Map();
  const localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  const context = { localStorage, window: {} };
  vm.runInNewContext(cycleSource, context);

  const cycle = context.window.LCEQuestionCycle.create({
    storageKey: "phone-call-regression",
    poolSize: 50,
    shuffle: (items) => [...items],
  });
  const firstCycle = [];
  for (let session = 0; session < 10; session += 1) {
    firstCycle.push(...cycle.select(5));
  }

  assert.equal(new Set(firstCycle).size, 50);
  assert.deepEqual(firstCycle, Array.from({ length: 50 }, (_, index) => index));
  assert.deepEqual(Array.from(cycle.select(5)), [0, 1, 2, 3, 4]);
});

test("Hotel Reception establishes arrival-date evidence and keeps other changes as distractors", async () => {
  const { calls } = await loadActivity();
  const hotel = calls.find(
    (call) => call.level === "A2" && call.category === "Hotel",
  );

  assert.ok(hotel);
  assert.match(hotel.audio, /move check-in from Friday to Saturday/i);
  assert.equal(hotel.answers[hotel.correct], "I'd like to change the arrival date.");
  assert.deepEqual(Array.from(hotel.answers.slice(1)), [
    "I would like to change the number of guests.",
    "I would like to change the room type.",
    "I would like to change the departure date.",
  ]);
  assert.match(hotel.feedback, /does not mention changing the guests, room type, or departure date/i);
});

test("phone calls stay transcript-free first and retain replay and slow controls", async () => {
  const { html } = await loadActivity();

  assert.match(html, /<button class="primary" id="play"[^>]*>/);
  assert.match(html, /<button class="secondary" id="slow"[^>]*>/);
  assert.match(html, /300-call no-repeat pool/);
  assert.match(html, /<script src="non-repeating-pool\.js"><\/script>/);
  assert.match(html, /<script src="real-life-phone-calls-bank\.js"><\/script>/);
  assert.match(html, /lcePhoneCallsCycleV2:\$\{level\}:\$\{category\}/);
  assert.match(html, /window\.LCEQuestionCycle\.create/);
  assert.match(html, /randomizeAnswers\(pool\[poolIndex\]\)/);
  assert.match(html, /questionId:call\.id/);
  assert.match(html, /\$\("transcript"\)\.className="transcript";/);
  assert.match(html, /\/\/ Transcript deliberately remains hidden\./);
  assert.match(
    html,
    /\$\("transcriptText"\)\.textContent=call\.audio;[\s\S]*\$\("transcript"\)\.className="transcript show";/,
  );
  assert.match(html, /\$\("play"\)\.addEventListener\("click",[\s\S]*speak\(session\[index\]\.audio,false\);/);
  assert.match(html, /\$\("replay"\)\.addEventListener\("click",[\s\S]*speak\(session\[index\]\.audio,false\);/);
  assert.match(html, /\$\("slow"\)\.addEventListener\("click",[\s\S]*speak\(session\[index\]\.audio,true\);/);
});
