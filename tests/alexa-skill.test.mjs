import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { processAlexaPost } from "../lib/alexa-endpoint.ts";
import { verifyAlexaRequest } from "../lib/alexa-request-verifier.ts";
import { handleAlexaRequest } from "../lib/alexa-skill.ts";
import { getQuestionById } from "../lib/daily-challenge.ts";
import {
  ALEXA_PHRASAL_VERBS,
  getDailyPhrasalVerbs,
  getPhrasalChallengeQuestion,
  getPhrasalVerb,
  getPhrasalVerbSequence,
} from "../lib/alexa-phrasal-verbs.ts";

const SKILL_ID = "amzn1.ask.skill.test-skill";

function launch(locale = "en-US") {
  return handleAlexaRequest({ request: { type: "LaunchRequest", locale }, session: { attributes: {} } });
}

function intent(name, attributes = {}, slots = {}, locale = "en-US", timestamp = "2026-09-04T12:00:00Z") {
  return handleAlexaRequest({
    request: { type: "IntentRequest", locale, timestamp, intent: { name, slots } },
    session: { attributes },
  });
}

function endpointEnvelope(overrides = {}) {
  return {
    context: { System: { application: { applicationId: SKILL_ID } } },
    request: {
      requestId: "amzn1.echo-api.request.12345678-abcd-4321-abcd-123456789012",
      timestamp: "2026-09-04T12:00:00Z",
      type: "LaunchRequest",
    },
    session: { application: { applicationId: SKILL_ID }, attributes: {} },
    ...overrides,
  };
}

function endpointRequest(body, headers = {}) {
  return new Request("https://example.test/api/alexa", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const acceptSignature = async () => {};

test("Alexa launch speaks the Let’s Chat English brand and offers all existing modes", () => {
  assert.match(launch().response.outputSpeech.ssml, /Welcome to Let's Chat English/);
  assert.match(launch().response.outputSpeech.ssml, /daily practice, daily phrasal verbs, vocabulary, or pronunciation/i);
  assert.match(launch("pt-BR").response.outputSpeech.ssml, /<voice name="Joanna"><lang xml:lang="en-US"><prosody rate="90%">/);
});

test("both locales speak English and Brazil gets slower American English delivery", () => {
  for (const name of [
    "DailyPracticeIntent", "VocabularyIntent", "DailyPhrasalVerbsIntent", "PhrasalVerbChallengeIntent",
    "PronunciationIntent", "PortugueseHelpIntent", "EnglishOnlyIntent", "AMAZON.HelpIntent",
    "AMAZON.StopIntent", "AMAZON.FallbackIntent",
  ]) {
    const english = intent(name, {}, {}, "en-US");
    const brazilian = intent(name, {}, {}, "pt-BR");
    assert.match(brazilian.response.outputSpeech.ssml, /<voice name="Joanna"><lang xml:lang="en-US"><prosody rate="90%">/, name);
    assert.match(english.response.outputSpeech.ssml, /<lang xml:lang="en-US">/, name);
    assert.doesNotMatch(brazilian.response.outputSpeech.ssml, /bem-vindo|ouça|repita|não entendi|você/i, name);
    if (brazilian.response.reprompt) assert.match(brazilian.response.reprompt.outputSpeech.ssml, /<voice name="Joanna">/);
    assert.equal(brazilian.sessionAttributes.guidance, "en", name);
  }
});

test("Alexa verifier requires a fresh timestamp, approved certificate URL, and Signature-256", async () => {
  await assert.rejects(
    verifyAlexaRequest(JSON.stringify({ request: { timestamp: "2020-01-01T00:00:00Z" } }), new Headers()),
    /timestamp is invalid/,
  );
  const freshBody = JSON.stringify({ request: { timestamp: new Date().toISOString() } });
  await assert.rejects(verifyAlexaRequest(freshBody, new Headers()), /signing certificate URL/);
  await assert.rejects(
    verifyAlexaRequest(freshBody, new Headers({
      signaturecertchainurl: "https://example.com/echo.api/cert.pem",
      "signature-256": "dGVzdA==",
    })),
    /signing certificate URL/,
  );
  await assert.rejects(
    verifyAlexaRequest(freshBody, new Headers({
      signaturecertchainurl: "https://s3.amazonaws.com/echo.api/cert.pem",
      signature: "dGVzdA==",
    })),
    /signature is missing/,
  );
});

test("daily practice reuses the five-question website challenge and advances", () => {
  const started = intent("DailyPracticeIntent");
  assert.equal(started.sessionAttributes.mode, "daily");
  assert.equal(started.sessionAttributes.calendarDate, "2026-09-04");
  assert.equal(started.sessionAttributes.questionIds.length, 5);
  assert.equal(new Set(started.sessionAttributes.questionIds).size, 5);
  assert.match(started.response.outputSpeech.ssml, /Question 1 of 5/);

  const answered = intent("AnswerIntent", started.sessionAttributes, { answerChoice: { value: "one" } });
  assert.equal(answered.sessionAttributes.questionIndex, 1);
  assert.match(answered.response.outputSpeech.ssml, /Question 2 of 5/);
});

test("a complete daily challenge reports its score and closes cleanly", () => {
  let current = intent("DailyPracticeIntent");
  for (let index = 0; index < 5; index += 1) {
    const question = getQuestionById(current.sessionAttributes.questionIds[index]);
    current = intent("AnswerIntent", current.sessionAttributes, { answerChoice: { value: String(question.correct + 1) } });
  }
  assert.equal(current.sessionAttributes.score, 5);
  assert.equal(current.response.shouldEndSession, true);
  assert.match(current.response.outputSpeech.ssml, /5 out of 5/);
  assert.match(current.response.card.content, /https:\/\/letschatenglish\.net\/exercises/);
});

test("vocabulary and pronunciation regressions remain available", () => {
  const vocabulary = intent("VocabularyIntent");
  assert.equal(vocabulary.sessionAttributes.mode, "vocabulary");
  assert.equal(vocabulary.sessionAttributes.questionIds.length, 3);

  const pronunciation = intent("PronunciationIntent");
  assert.equal(pronunciation.sessionAttributes.mode, "pronunciation");
  assert.match(pronunciation.response.outputSpeech.ssml, /Listen first/);
  assert.doesNotMatch(pronunciation.response.outputSpeech.ssml, /score|accuracy|percent/i);
  const next = intent("AMAZON.NextIntent", pronunciation.sessionAttributes);
  assert.notEqual(next.sessionAttributes.pronunciationIndex, pronunciation.sessionAttributes.pronunciationIndex);
});

test("Alexa phrasal verbs reuse stable IDs and content from the existing library", async () => {
  const library = JSON.parse(await readFile(new URL("../public/data/phrasal-verbs-library.json", import.meta.url), "utf8"));
  const sourceById = new Map(library.entries.map((item) => [item.id, item]));
  assert.ok(ALEXA_PHRASAL_VERBS.length >= 30);
  assert.equal(new Set(ALEXA_PHRASAL_VERBS.map((item) => item.id)).size, ALEXA_PHRASAL_VERBS.length);
  assert.equal(new Set(ALEXA_PHRASAL_VERBS.map((item) => item.verb)).size, ALEXA_PHRASAL_VERBS.length);
  for (const item of ALEXA_PHRASAL_VERBS) {
    const { id, verb, meaning, example } = sourceById.get(item.id);
    assert.deepEqual(item, { id, verb, meaning, example });
  }
});

test("daily phrasal selection is deterministic and contains exactly seven unique entries", () => {
  const first = getDailyPhrasalVerbs("2026-09-04");
  const repeated = getDailyPhrasalVerbs("2026-09-04");
  const nextDay = getDailyPhrasalVerbs("2026-09-05");
  assert.deepEqual(repeated, first);
  assert.equal(first.length, 7);
  assert.equal(new Set(first.map((item) => item.id)).size, 7);
  assert.notDeepEqual(nextDay.map((item) => item.id), first.map((item) => item.id));

  for (let day = 0; day < 365; day += 1) {
    const date = new Date(Date.UTC(2026, 8, 1 + day)).toISOString().slice(0, 10);
    const daily = getDailyPhrasalVerbs(date);
    assert.equal(daily.length, 7, date);
    assert.equal(new Set(daily.map((item) => item.id)).size, 7, date);
    assert.equal(new Set(daily.map((item) => item.verb)).size, 7, date);
  }

  const fullCycle = getPhrasalVerbSequence(0, ALEXA_PHRASAL_VERBS.length);
  assert.equal(new Set(fullCycle.map((item) => item.id)).size, ALEXA_PHRASAL_VERBS.length);
});

test("phrasal lesson maintains current-item state for next, repeat, meaning, and example", () => {
  const lesson = intent("DailyPhrasalVerbsIntent");
  assert.equal(lesson.sessionAttributes.mode, "phrasal-review");
  assert.equal(lesson.sessionAttributes.questionIds.length, 7);
  assert.equal(lesson.sessionAttributes.questionIndex, 0);
  assert.match(lesson.response.outputSpeech.ssml, /one at a time/i);
  const first = getPhrasalVerb(lesson.sessionAttributes.questionIds[0]);
  assert.match(lesson.response.outputSpeech.ssml, new RegExp(first.verb, "i"));

  const meaning = intent("PhrasalVerbMeaningIntent", lesson.sessionAttributes);
  assert.match(meaning.response.outputSpeech.ssml, new RegExp(first.meaning.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  assert.equal(meaning.sessionAttributes.questionIndex, 0);

  const example = intent("PhrasalVerbExampleIntent", lesson.sessionAttributes);
  assert.match(example.response.outputSpeech.ssml, /Here is an example/);
  assert.equal(example.sessionAttributes.questionIndex, 0);

  const repeated = intent("AMAZON.RepeatIntent", lesson.sessionAttributes);
  assert.match(repeated.response.outputSpeech.ssml, new RegExp(first.verb, "i"));
  assert.equal(repeated.sessionAttributes.questionIndex, 0);

  const next = intent("NextPhrasalVerbIntent", lesson.sessionAttributes);
  assert.equal(next.sessionAttributes.questionIndex, 1);
  assert.match(next.response.outputSpeech.ssml, /2 of 7/);
  assert.match(next.response.outputSpeech.ssml, new RegExp(getPhrasalVerb(next.sessionAttributes.questionIds[1]).verb, "i"));
});

test("today's seven phrasal verbs route into the seven-question challenge", () => {
  const lesson = intent("DailyPhrasalVerbsIntent");
  let current = intent("PhrasalVerbChallengeIntent", lesson.sessionAttributes);
  assert.equal(current.sessionAttributes.mode, "phrasal-challenge");
  assert.deepEqual(current.sessionAttributes.questionIds, lesson.sessionAttributes.questionIds);
  assert.match(current.response.outputSpeech.ssml, /Question 1 of 7/);
  for (let index = 0; index < 7; index += 1) {
    const question = getPhrasalChallengeQuestion(current.sessionAttributes.questionIds, index);
    current = intent("AnswerIntent", current.sessionAttributes, { answerChoice: { value: String(question.correct + 1) } });
  }
  assert.equal(current.sessionAttributes.score, 7);
  assert.equal(current.response.shouldEndSession, true);
});

test("help, fallback, navigation, and stop retain sensible behavior", () => {
  assert.match(intent("AMAZON.HelpIntent").response.outputSpeech.ssml, /daily practice/i);
  assert.match(intent("AMAZON.FallbackIntent").response.outputSpeech.ssml, /didn't catch that/i);
  assert.match(intent("AMAZON.NavigateHomeIntent").response.outputSpeech.ssml, /daily practice/i);
  assert.equal(intent("AMAZON.StopIntent").response.shouldEndSession, true);
  assert.match(intent("PhrasalVerbMeaningIntent").response.outputSpeech.ssml, /First say start phrasal verbs/);
});

test("interaction models preserve the live invocation and cover required phrasal and challenge utterances", async () => {
  for (const locale of ["en-US", "pt-BR"]) {
    const source = await readFile(new URL(`../alexa-skill/skill-package/interactionModels/custom/${locale}.json`, import.meta.url), "utf8");
    const model = JSON.parse(source).interactionModel.languageModel;
    assert.equal(model.invocationName, "lets chat english");
    const intents = new Map(model.intents.map((entry) => [entry.name, entry]));
    for (const required of [
      "DailyPracticeIntent", "DailyPhrasalVerbsIntent", "PhrasalVerbChallengeIntent", "NextPhrasalVerbIntent",
      "PhrasalVerbMeaningIntent", "PhrasalVerbExampleIntent", "VocabularyIntent", "PronunciationIntent",
      "AnswerIntent", "AMAZON.RepeatIntent", "AMAZON.HelpIntent", "AMAZON.StopIntent",
    ]) assert.ok(intents.has(required), `${locale} is missing ${required}`);

    const allSamples = model.intents.flatMap((entry) => entry.samples ?? []).map((sample) => sample.toLowerCase());
    const expected = locale === "en-US"
      ? ["today's phrasal verbs", "start phrasal verbs", "next phrasal verb", "what does that mean", "give me an example", "start daily challenge"]
      : ["verbos frasais de hoje", "começar verbos frasais", "próximo verbo frasal", "o que isso significa", "me dê um exemplo", "começar desafio diário"];
    for (const sample of expected) assert.ok(allSamples.includes(sample), `${locale} is missing sample: ${sample}`);
    assert.equal(new Set(allSamples).size, allSamples.length, `${locale} has duplicate samples`);
  }

  const manifest = JSON.parse(await readFile(new URL("../alexa-skill/skill-package/skill.json", import.meta.url), "utf8")).manifest;
  assert.equal(manifest.apis.custom.endpoint.uri, "https://letschatenglish.net/api/alexa");
  for (const locale of ["en-US", "pt-BR"]) {
    assert.ok(manifest.publishingInformation.locales[locale].examplePhrases.every((phrase) => /Let’s Chat English/.test(phrase)));
  }
});

test("endpoint returns a valid Alexa response after verification", async () => {
  const response = await processAlexaPost(endpointRequest(endpointEnvelope()), SKILL_ID, acceptSignature);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  const body = await response.json();
  assert.equal(body.version, "1.0");
  assert.match(body.response.outputSpeech.ssml, /Let's Chat English/);
});

test("endpoint rejects malformed, oversized, unconfigured, and unauthorized requests", async () => {
  assert.equal((await processAlexaPost(endpointRequest("{"), SKILL_ID, acceptSignature)).status, 400);
  assert.equal((await processAlexaPost(endpointRequest(endpointEnvelope(), { "content-type": "text/plain" }), SKILL_ID, acceptSignature)).status, 415);
  assert.equal((await processAlexaPost(endpointRequest(endpointEnvelope(), { "content-length": "100001" }), SKILL_ID, acceptSignature)).status, 413);
  assert.equal((await processAlexaPost(endpointRequest(endpointEnvelope()), undefined, acceptSignature)).status, 503);

  const wrongSkill = endpointEnvelope({
    context: { System: { application: { applicationId: "amzn1.ask.skill.wrong" } } },
  });
  assert.equal((await processAlexaPost(endpointRequest(wrongSkill), SKILL_ID, acceptSignature)).status, 403);

  const mismatchedIds = endpointEnvelope({
    context: { System: { application: { applicationId: SKILL_ID } } },
    session: { application: { applicationId: "amzn1.ask.skill.wrong" }, attributes: {} },
  });
  assert.equal((await processAlexaPost(endpointRequest(mismatchedIds), SKILL_ID, acceptSignature)).status, 403);

  const badRequestId = endpointEnvelope({ request: { type: "LaunchRequest", requestId: "not-alexa" } });
  assert.equal((await processAlexaPost(endpointRequest(badRequestId), SKILL_ID, acceptSignature)).status, 400);
});

test("endpoint does not handle a request when signature verification fails", async () => {
  const rejectSignature = async () => { throw new Error("bad signature"); };
  const response = await processAlexaPost(endpointRequest(endpointEnvelope()), SKILL_ID, rejectSignature);
  assert.equal(response.status, 400);
  assert.equal(await response.text(), "Alexa request rejected.");
});
