import { PRONUNCIATION_PROMPTS } from "./audio-practice.ts";
import { getDailyQuestions, getQuestionById, QUESTION_BANK, todayUtc, type ChallengeQuestion } from "./daily-challenge.ts";
import {
  getDailyPhrasalVerbs,
  getPhrasalChallengeQuestion,
  getPhrasalVerb,
  type AlexaPhrasalVerb,
  type AlexaPhrasalChallengeQuestion,
} from "./alexa-phrasal-verbs.ts";

type AlexaSlot = {
  value?: string;
  resolutions?: { resolutionsPerAuthority?: Array<{ values?: Array<{ value?: { name?: string } }> }> };
};

export type AlexaEnvelope = {
  context?: { System?: { application?: { applicationId?: string } } };
  request?: {
    type?: string;
    requestId?: string;
    locale?: string;
    timestamp?: string;
    intent?: { name?: string; slots?: Record<string, AlexaSlot> };
  };
  session?: {
    application?: { applicationId?: string };
    attributes?: Record<string, unknown>;
  };
};

type SkillState = {
  guidance: "en";
  locale?: "en-US" | "pt-BR";
  mode?: "daily" | "vocabulary" | "pronunciation" | "phrasal-review" | "phrasal-challenge";
  questionIds?: string[];
  questionIndex?: number;
  score?: number;
  pronunciationIndex?: number;
  calendarDate?: string;
};

const WEBSITE = "letschatenglish.net";
const ANSWER_WORDS: Record<string, number> = {
  "1": 0, one: 0, first: 0, a: 0,
  "2": 1, two: 1, second: 1, b: 1,
  "3": 2, three: 2, third: 2, c: 2,
  "4": 3, four: 3, fourth: 3, d: 3,
  um: 0, uma: 0, primeiro: 0, primeira: 0,
  dois: 1, duas: 1, segundo: 1, segunda: 1,
  tres: 2, "três": 2, terceiro: 2, terceira: 2,
  quatro: 3, quarto: 3, quarta: 3,
};

function escapeSsml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function spokenDefinition(value: string) {
  const trimmed = value.trim().replace(/[.!?]+$/, "");
  return trimmed ? `${trimmed[0].toLocaleLowerCase("en-US")}${trimmed.slice(1)}` : trimmed;
}

function response(speech: string, state: SkillState, options: { reprompt?: string; end?: boolean; title?: string; content?: string } = {}) {
  const outputSpeech = `<speak>${speech}</speak>`;
  return {
    version: "1.0",
    sessionAttributes: state,
    response: {
      outputSpeech: { type: "SSML", ssml: outputSpeech },
      ...(options.reprompt ? { reprompt: { outputSpeech: { type: "SSML", ssml: `<speak>${options.reprompt}</speak>` } } } : {}),
      ...(options.title && options.content ? { card: { type: "Simple", title: options.title, content: options.content } } : {}),
      shouldEndSession: options.end ?? false,
    },
  };
}

function welcome(state: SkillState) {
  return response(
    state.locale === "pt-BR"
      ? "Welcome to Let's Chat English. Let's practice. Say daily practice, daily phrasal verbs, vocabulary, or pronunciation."
      : "Welcome to Let's Chat English. What would you like to practice? Say daily practice, daily phrasal verbs, vocabulary, or pronunciation.",
    state,
    { reprompt: "Say daily practice, daily phrasal verbs, vocabulary, or pronunciation." },
  );
}

type MultipleChoiceQuestion = ChallengeQuestion | AlexaPhrasalChallengeQuestion;

function optionSpeech(question: MultipleChoiceQuestion) {
  return question.options.map((option, index) => `Option ${index + 1}. ${escapeSsml(option)}.<break time="350ms"/>`).join(" ");
}

function currentQuestion(state: SkillState): MultipleChoiceQuestion | undefined {
  const index = state.questionIndex ?? 0;
  const ids = state.questionIds ?? [];
  return state.mode === "phrasal-challenge"
    ? getPhrasalChallengeQuestion(ids, index)
    : getQuestionById(ids[index]);
}

function askQuestion(state: SkillState) {
  const index = state.questionIndex ?? 0;
  const ids = state.questionIds ?? [];
  const question = currentQuestion(state);
  if (!question) return welcome({ guidance: state.guidance, locale: state.locale });
  const count = ids.length;
  const guidance = `Question ${index + 1} of ${count}. Say option one, two, three, or four.`;
  const speech = `${guidance}<break time="350ms"/>${escapeSsml(question.prompt)}<break time="450ms"/>${optionSpeech(question)}`;
  return response(speech, state, { reprompt: `${escapeSsml(question.prompt)} ${optionSpeech(question)}` });
}

function rotate<T>(values: readonly T[], seed: number, count: number) {
  if (!values.length) return [];
  return Array.from({ length: Math.min(count, values.length) }, (_, offset) => values[(seed + offset) % values.length]);
}

function daySeed() {
  return Math.floor(Date.parse(`${todayUtc()}T00:00:00Z`) / 86_400_000);
}

function calendarDate(envelope: AlexaEnvelope, state: SkillState) {
  if (state.calendarDate) return state.calendarDate;
  const timestamp = envelope.request?.timestamp ?? "";
  const parsed = Date.parse(timestamp);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString().slice(0, 10) : todayUtc();
}

function startQuiz(state: SkillState, mode: "daily" | "vocabulary", date = todayUtc()) {
  const questions = mode === "daily"
    ? [...getDailyQuestions(date)]
    : rotate(QUESTION_BANK.filter((question) => question.topic === "Vocabulary"), daySeed(), 3);
  return askQuestion({ ...state, mode, questionIds: questions.map((question) => question.id), questionIndex: 0, score: 0, calendarDate: date });
}

function currentPhrasalVerb(state: SkillState): AlexaPhrasalVerb | undefined {
  const id = state.questionIds?.[state.questionIndex ?? 0];
  return id ? getPhrasalVerb(id) : undefined;
}

function phrasalCard(state: SkillState) {
  return (state.questionIds ?? [])
    .map((id, index) => {
      const item = getPhrasalVerb(id);
      return item ? `${index + 1}. ${item.verb}: ${item.meaning}\n${item.example}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
}

function speakCurrentPhrasalVerb(state: SkillState, intro = "") {
  const item = currentPhrasalVerb(state);
  if (!item) return welcome({ guidance: state.guidance, locale: state.locale });
  const number = (state.questionIndex ?? 0) + 1;
  const total = state.questionIds?.length ?? 7;
  const instruction = number < total
    ? "Say next phrasal verb, repeat, meaning, or example."
    : "That's the last one. Say start daily challenge, or repeat.";
  return response(
    `${intro}${intro ? '<break time="450ms"/>' : ""}`
      + `${number} of ${total}. ${escapeSsml(item.verb)}. `
      + `It means ${escapeSsml(spokenDefinition(item.meaning))}. Listen first.<break time="400ms"/>${escapeSsml(item.example)}<break time="450ms"/>${instruction}`,
    state,
    {
      reprompt: instruction,
      title: "Let’s Chat English - Daily Phrasal Verbs",
      content: phrasalCard(state),
    },
  );
}

function dailyPhrasalLesson(state: SkillState, date = todayUtc()) {
  const items = getDailyPhrasalVerbs(date);
  const nextState: SkillState = {
    ...state,
    mode: "phrasal-review",
    questionIds: items.map((item) => item.id),
    questionIndex: 0,
    score: 0,
    calendarDate: date,
  };
  return speakCurrentPhrasalVerb(nextState, "Let's learn seven phrasal verbs, one at a time.");
}

function nextPhrasalVerb(state: SkillState) {
  if (state.mode !== "phrasal-review" || !state.questionIds?.length) {
    return response("First say start phrasal verbs.", state, { reprompt: "Say start phrasal verbs." });
  }
  const currentIndex = state.questionIndex ?? 0;
  if (currentIndex >= state.questionIds.length - 1) {
    return response(
      "You finished all seven. Nice work! Say start daily challenge, or repeat.",
      state,
      { reprompt: "Say start daily challenge, or repeat." },
    );
  }
  return speakCurrentPhrasalVerb({ ...state, questionIndex: currentIndex + 1 });
}

function phrasalMeaning(state: SkillState) {
  const item = state.mode === "phrasal-review" ? currentPhrasalVerb(state) : undefined;
  if (!item) return response("First say start phrasal verbs.", state, { reprompt: "Say start phrasal verbs." });
  return response(
    `${escapeSsml(item.verb)} means ${escapeSsml(spokenDefinition(item.meaning))}. Say example, repeat, or next phrasal verb.`,
    state,
    { reprompt: "Say example, repeat, or next phrasal verb." },
  );
}

function phrasalExample(state: SkillState) {
  const item = state.mode === "phrasal-review" ? currentPhrasalVerb(state) : undefined;
  if (!item) return response("First say start phrasal verbs.", state, { reprompt: "Say start phrasal verbs." });
  return response(
    `Here is an example. Listen first.<break time="400ms"/>${escapeSsml(item.example)}<break time="500ms"/>Now you try.<break time="3s"/>Say repeat, or next phrasal verb.`,
    state,
    { reprompt: "Say meaning, repeat, or next phrasal verb." },
  );
}

function startPhrasalChallenge(state: SkillState, date = todayUtc()) {
  const ids = state.mode === "phrasal-review" && state.questionIds?.length === 7
    ? state.questionIds
    : getDailyPhrasalVerbs(date).map((item) => item.id);
  return askQuestion({ ...state, mode: "phrasal-challenge", questionIds: ids, questionIndex: 0, score: 0, calendarDate: date });
}

function resolvedSlot(slot?: AlexaSlot) {
  const resolved = slot?.resolutions?.resolutionsPerAuthority?.flatMap((entry) => entry.values ?? [])[0]?.value?.name;
  return resolved ?? slot?.value ?? "";
}

function parseAnswer(slot?: AlexaSlot) {
  const clean = resolvedSlot(slot).trim().toLocaleLowerCase("en-US").replace(/[.]/g, "");
  if (clean in ANSWER_WORDS) return ANSWER_WORDS[clean];
  const match = clean.match(/(?:option|answer|opção|resposta)\s+(\S+)/u);
  return match ? ANSWER_WORDS[match[1]] : undefined;
}

function answerQuestion(envelope: AlexaEnvelope, state: SkillState) {
  if (!state.questionIds?.length || state.questionIndex === undefined) {
    return response(
      "First say daily practice, vocabulary, or phrasal verb challenge.",
      state,
      { reprompt: "Say daily practice, vocabulary, or phrasal verb challenge." },
    );
  }
  const selected = parseAnswer(envelope.request?.intent?.slots?.answerChoice);
  if (selected === undefined) {
    return response(
      "I didn't catch that. That's okay. Try again a little more slowly. Say option one, two, three, or four.",
      state,
      { reprompt: "Which option?" },
    );
  }
  const question = currentQuestion(state);
  if (!question) return welcome({ guidance: state.guidance, locale: state.locale });
  const correct = selected === question.correct;
  const nextIndex = state.questionIndex + 1;
  const nextState = { ...state, questionIndex: nextIndex, score: (state.score ?? 0) + (correct ? 1 : 0) };
  const feedback = correct
    ? "Correct!"
    : `Not quite. The correct answer is option ${question.correct + 1}.`;
  const explanation = escapeSsml(question.explanation);
  if (nextIndex < state.questionIds.length) {
    const next = askQuestion(nextState);
    next.response.outputSpeech.ssml = next.response.outputSpeech.ssml.replace("<speak>", `<speak>${feedback} ${explanation}<break time="650ms"/>`);
    return next;
  }
  const total = state.questionIds.length;
  const score = nextState.score ?? 0;
  const closing = `${feedback} ${explanation}<break time="500ms"/>You got ${score} out of ${total}. For more practice, visit ${WEBSITE}.`;
  return response(closing, nextState, {
    end: true,
    title: "Let’s Chat English",
    content: `Score: ${score}/${total}\nMore practice: https://${WEBSITE}/exercises`,
  });
}

function pronunciationPrompt(state: SkillState, offset = 0) {
  const index = ((state.pronunciationIndex ?? daySeed()) + offset) % PRONUNCIATION_PROMPTS.length;
  const item = PRONUNCIATION_PROMPTS[index];
  const nextState: SkillState = { ...state, mode: "pronunciation", pronunciationIndex: index };
  const intro = "Listen first.";
  const instruction = "Say next phrase, repeat, or stop.";
  return response(
    `${intro}<break time="400ms"/><prosody rate="85%">${escapeSsml(item.phrase)}</prosody><break time="500ms"/>Now you try.<break time="3s"/>${state.locale === "pt-BR" ? "" : escapeSsml(item.tip) + " "}${instruction}`,
    nextState,
    { reprompt: `Listen first.<break time="400ms"/><prosody rate="85%">${escapeSsml(item.phrase)}</prosody><break time="500ms"/>Now you try. Then say next phrase, or repeat.` },
  );
}

function repeatCurrent(state: SkillState) {
  if (state.mode === "pronunciation") return pronunciationPrompt(state);
  if (state.mode === "phrasal-review") return speakCurrentPhrasalVerb(state);
  if (state.questionIds?.length && state.questionIndex !== undefined) return askQuestion(state);
  return welcome(state);
}

function handleRequest(envelope: AlexaEnvelope) {
  const state: SkillState = {
    ...(envelope.session?.attributes as SkillState | undefined),
    guidance: "en",
    locale: envelope.request?.locale === "pt-BR" ? "pt-BR" : "en-US",
  };
  const type = envelope.request?.type;
  if (type === "LaunchRequest") return welcome(state);
  if (type === "SessionEndedRequest") return { version: "1.0", response: {} };
  if (type !== "IntentRequest") return welcome(state);
  const date = calendarDate(envelope, state);

  switch (envelope.request?.intent?.name) {
    case "DailyPracticeIntent":
      return startQuiz(state, "daily", date);
    case "AMAZON.YesIntent":
      return state.mode === "phrasal-review" ? startPhrasalChallenge(state, date) : startQuiz(state, "daily", date);
    case "VocabularyIntent":
      return startQuiz(state, "vocabulary");
    case "DailyPhrasalVerbsIntent":
      return dailyPhrasalLesson(state, date);
    case "PhrasalVerbChallengeIntent":
      return startPhrasalChallenge(state, date);
    case "NextPhrasalVerbIntent":
      return nextPhrasalVerb(state);
    case "PhrasalVerbMeaningIntent":
      return phrasalMeaning(state);
    case "PhrasalVerbExampleIntent":
      return phrasalExample(state);
    case "PronunciationIntent":
      return pronunciationPrompt(state);
    case "NextPronunciationIntent":
      return pronunciationPrompt(state, 1);
    case "AMAZON.NextIntent":
      return state.mode === "pronunciation" ? pronunciationPrompt(state, 1) : nextPhrasalVerb(state);
    case "AnswerIntent":
      return answerQuestion(envelope, state);
    case "PortugueseHelpIntent":
      return welcome(state);
    case "EnglishOnlyIntent":
      return welcome({ ...state, guidance: "en" });
    case "AMAZON.RepeatIntent":
      return repeatCurrent(state);
    case "AMAZON.NavigateHomeIntent":
      return welcome(state);
    case "AMAZON.HelpIntent":
      return response(
        state.mode === "pronunciation"
          ? "Listen to the phrase. Try it yourself. Say next phrase to continue, or repeat to hear it again."
          : state.mode === "phrasal-review"
            ? "Say meaning, example, or next phrasal verb. To take a quiz, say start daily challenge."
            : "Say daily practice for a quiz. Or say vocabulary, daily phrasal verbs, or pronunciation. Say repeat to hear something again. Say stop to finish.",
        state,
        { reprompt: "What would you like to practice?" },
      );
    case "AMAZON.NoIntent":
    case "AMAZON.CancelIntent":
    case "AMAZON.StopIntent":
      return response("See you next time!", state, { end: true });
    default:
      return response(
        "I didn't catch that. That's okay. Try again a little more slowly. " + (state.mode === "pronunciation"
          ? "Say next phrase, or repeat."
          : state.mode === "phrasal-review"
            ? "Say next phrasal verb, meaning, example, or repeat."
            : state.questionIds?.length ? "Say option one, two, three, or four. Or say repeat."
              : "Say daily practice, daily phrasal verbs, vocabulary, or pronunciation."),
        state,
        { reprompt: "What would you like to practice?" },
      );
  }
}

// Apply the voice to the complete response, including quiz feedback and reprompts.
// The request locale selects delivery; it never changes the teaching language.
export function handleAlexaRequest(envelope: AlexaEnvelope) {
  const result = handleRequest(envelope);
  const wrap = (ssml: string) => {
    const body = ssml.slice("<speak>".length, -"</speak>".length);
    return envelope.request?.locale === "pt-BR"
      ? `<speak><voice name="Joanna"><lang xml:lang="en-US"><prosody rate="90%">${body}</prosody></lang></voice></speak>`
      : `<speak><lang xml:lang="en-US">${body}</lang></speak>`;
  };
  if ("outputSpeech" in result.response && result.response.outputSpeech) {
    result.response.outputSpeech.ssml = wrap(result.response.outputSpeech.ssml);
  }
  if ("reprompt" in result.response && result.response.reprompt) {
    result.response.reprompt.outputSpeech.ssml = wrap(result.response.reprompt.outputSpeech.ssml);
  }
  return result;
}
