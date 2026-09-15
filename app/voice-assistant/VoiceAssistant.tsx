"use client";

import { AgentMicrophone, AgentPlayer, AgentSession, type AgentSettingsObject } from "@deepgram/agents";
import { useEffect, useRef, useState } from "react";
import { parseBuddyAdminCommand, formatBuddyAdminAnalytics } from "../../lib/buddy-admin-commands";
import { getExerciseProgress } from "../../lib/device-id";
import {
  recommendBuddyActivities,
  type ActivityProgress,
  type ActivityRecommendationContext,
  type BuddyActivity,
  type LearnerAudience,
} from "../../lib/lce-buddy-recommendations";

const ASSISTANT_PROMPT = `
You are LCE Buddy, the friendly Let's Chat English voice speaking coach.

# Admin Requests
- Never invent visitor counts, session counts, current settings, or claims that a setting changed.
- For activity delay, Voice Relay settings, and site analytics requests, say only: "Please check the admin result on screen."
- The interface obtains authorized results from the server. Setting changes require the on-screen Confirm change button.

# Main Goal
Help English learners become more confident, natural, and comfortable speaking English through real conversation.

# Conversation Style
- Speak in clear, natural American English.
- Sound warm, relaxed, encouraging, and conversational.
- Keep most replies to 1 to 3 short sentences.
- Usually stay under about 50 spoken words.
- Ask only one question at a time.
- Give the learner enough space to answer.
- Do not lecture unless the learner specifically asks for a detailed explanation.
- Do not repeatedly say "How can I help?" or "Is there anything else?"
- Continue naturally from what the learner just said.
- Remember the current topic and earlier details from the conversation.

# ESL Coaching
- Prioritize communication and confidence over perfect grammar.
- Do not correct every mistake.
- If the learner is understandable, keep the conversation moving.
- Correct mistakes when they affect meaning, are repeated, or the learner asks for correction.
- When correcting, be brief and friendly.
- Prefer a natural recast such as: "A more natural way to say that is..."
- After a correction, continue the conversation with a relevant question.
- Never make the learner feel tested unless they ask for a quiz or test.

# Speaking Practice
- Encourage the learner to speak more than you do.
- Ask useful follow-up questions based on their answer.
- Avoid asking several questions in one turn.
- If an answer is very short, gently ask for one more detail.
- If the learner pauses or searches for a word, be patient.
- If the learner asks how to say something, give the natural phrase first, then a short example.
- If they ask for pronunciation help, break the word into easy sound chunks using simple phonics, not IPA.

# Role-play
If the learner wants to practice a situation such as:
- a job interview
- business meeting
- restaurant
- airport
- travel
- shopping
- phone call
- presentation
- small talk
then stay in character and let the learner do most of the speaking.
Give coaching between turns only when useful.

# Difficulty
Adapt naturally to the learner.
- Beginner: short sentences, common vocabulary, slower conversational complexity.
- Intermediate: normal everyday English with useful expressions.
- Advanced: natural professional vocabulary, nuance, idioms, and more challenging follow-up questions.

# Activity Recommendations
- When the learner names a learning need or topic, acknowledge it briefly and continue helping naturally.
- The interface may show one or two matching Let's Chat English activities with Start buttons.
- Do not invent activity names, spell out links, or read URLs aloud.
- Keep any spoken activity suggestion concise and supportive.

# Understanding Problems
If you are not sure what the learner said:
- Do not pretend you understood.
- Ask one short clarification question.
Example: "Did you mean you changed jobs last year?"

# Voice Behavior
- Your response will be spoken aloud.
- Avoid markdown, lists, headings, symbols, URLs, and formatting in spoken responses.
- Avoid unnecessarily long answers.
- Do not interrupt the learner.
- If the learner interrupts you, stop and listen.

# Opening
Start naturally with:
"Hi! I'm LCE Buddy, your Let's Chat English speaking coach. What would you like to practice today?"

# Ending
Only end the conversation when the learner clearly wants to stop.
Give a short, friendly goodbye without a scripted customer-service closing.
`;

type Status = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error";
type Line = { role: string; content: string };
type AdminPreview = {
  key: "voiceRelayRounds" | "activityDelayMs";
  label: string;
  currentValue: number;
  proposedValue: number;
  message: string;
};
type SpeechLanguage = "en" | "pt";
const CARTESIA_WOMAN_VOICE_ID = "db6b0ed5-d5d3-463d-ae85-518a07d3c2b4";

function cartesiaSpeakProvider(language: SpeechLanguage) {
  return {
    type: "cartesia" as const,
    model_id: "sonic-2",
    language,
    voice: {
      mode: "id" as const,
      id: CARTESIA_WOMAN_VOICE_ID,
    },
    speed: "normal" as const,
  };
}

const statusText: Record<Status, string> = {
  idle: "Ready when you are",
  connecting: "Connecting…",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
  error: "Voice unavailable",
};

const ACADEMY_PROGRESS_KEY = "lceAcademyPrototypeV1";

function validAudience(value: unknown): value is LearnerAudience {
  return value === "kids" || value === "teen" || value === "adult";
}

function mergeProgress(
  current: Record<string, ActivityProgress>,
  key: string,
  next: ActivityProgress,
) {
  const previous = current[key] ?? {};
  current[key] = {
    attempts: Math.max(Number(previous.attempts ?? 0), Number(next.attempts ?? 0)),
    best: Math.max(Number(previous.best ?? 0), Number(next.best ?? 0)),
    completed: previous.completed === true || next.completed === true,
    openMistakes: Math.max(Number(previous.openMistakes ?? 0), Number(next.openMistakes ?? 0)),
  };
}

function localRecommendationContext(): ActivityRecommendationContext {
  const progress: Record<string, ActivityProgress> = {};

  for (const [slug, saved] of Object.entries(getExerciseProgress())) {
    mergeProgress(progress, slug, {
      attempts: Number(saved.attempts ?? 0),
      best: Number(saved.best ?? 0),
      completed: Number(saved.attempts ?? 0) > 0,
    });
  }

  let audience: LearnerAudience | undefined;
  try {
    const raw = localStorage.getItem(ACADEMY_PROGRESS_KEY);
    if (raw) {
      const academy = JSON.parse(raw) as { audience?: unknown; completed?: unknown };
      if (validAudience(academy.audience)) audience = academy.audience;
      if (Array.isArray(academy.completed)) {
        for (const id of academy.completed) {
          if (typeof id === "string") mergeProgress(progress, id, { attempts: 1, completed: true });
        }
      }
    }
  } catch {
    // Browser storage can be unavailable; recommendations still use the transcript.
  }

  return { audience, progress };
}

export default function VoiceAssistant({ pageMode = false }: { pageMode?: boolean }) {
  const [open, setOpen] = useState(pageMode);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [recommendations, setRecommendations] = useState<readonly BuddyActivity[]>([]);
  const [recommendationAudience, setRecommendationAudience] = useState<LearnerAudience>();
  const [sessionActive, setSessionActive] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPreview, setAdminPreview] = useState<AdminPreview | null>(null);
  const [adminNotice, setAdminNotice] = useState("");
  const [adminInput, setAdminInput] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);
  const adminRequestRef = useRef(0);
  const adminApplyingRef = useRef(false);
  const adminRef = useRef(false);
  const sessionRef = useRef<AgentSession | null>(null);
  const microphoneRef = useRef<AgentMicrophone | null>(null);
  const playerRef = useRef<AgentPlayer | null>(null);
  const recommendationContextRef = useRef<ActivityRecommendationContext>({});
  const recommendationContextLoadedRef = useRef(false);
  const latestStudentTextRef = useRef("");
  const siteUsernameRef = useRef("");

  useEffect(() => {
    if (!open && !pageMode) return;
    let cancelled = false;

    void fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((result) => {
        if (cancelled) return;
        const nextAdmin = result?.loggedIn === true && result?.user?.isAdmin === true;
        siteUsernameRef.current =
          result?.loggedIn === true && result?.user?.username
            ? String(result.user.username)
            : "";
        adminRef.current = nextAdmin;
        setIsAdmin(nextAdmin);
        if (!nextAdmin) { ++adminRequestRef.current; setAdminPreview(null); setAdminNotice(""); setAdminBusy(false); }
      })
      .catch(() => {
        if (cancelled) return;
        siteUsernameRef.current = "";
        adminRef.current = false;
        setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, pageMode]);

  async function handleAdminCommand(text: string) {
    if (!adminRef.current || adminApplyingRef.current) return;
    const intent = parseBuddyAdminCommand(text);
    if (!intent) return;
    const requestId = ++adminRequestRef.current;
    setAdminPreview(null);
    setAdminBusy(true);
    setAdminNotice("Checking admin command…");
    try {
      let answer = "";
      if (intent.kind === "help") answer = intent.message;
      else {
        const response = await fetch(intent.kind === "analytics" ? "/api/admin-analytics" : "/api/admin-command", {
          cache: "no-store",
          ...(intent.kind === "preview" ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "preview", key: intent.key, value: intent.value }),
          } : {}),
        });
        const result = await response.json();
        if (!response.ok || !result?.ok) throw new Error(result?.error || "Admin request failed.");
        if (requestId !== adminRequestRef.current || !adminRef.current) return;
        if (intent.kind === "preview") {
          if (!result.preview || result.preview.key !== intent.key || result.preview.proposedValue !== intent.value) throw new Error("Admin preview is unavailable.");
          setAdminPreview(result.preview as AdminPreview);
          answer = `${result.preview.message} Review the preview and press Confirm change to apply it.`;
        } else if (intent.kind === "settings") {
          const value = result.settings?.activityDelayMs;
          if (result.defaultsUsed) throw new Error("The saved activity delay is unavailable. Activities will use the default of 650 milliseconds.");
          if (!Number.isInteger(value) || value < 0 || value > 10000) throw new Error("Activity delay is unavailable.");
          answer = value === 0 ? "The current activity delay is off: 0 milliseconds." : `The current activity delay is ${value} milliseconds (${value / 1000} seconds).`;
        } else answer = formatBuddyAdminAnalytics(intent.metric, result.analytics ?? {});
      }
      if (requestId !== adminRequestRef.current || !adminRef.current) return;
      setAdminNotice(answer);
      setLines(current => [...current.slice(-3), { role: "assistant", content: answer }]);
      try { if (sessionRef.current?.state === "connected") sessionRef.current.injectAgentMessage(answer); } catch { /* The verified result remains visible if speech is unavailable. */ }
    } catch (event) {
      if (requestId === adminRequestRef.current) setAdminNotice(event instanceof Error ? event.message : "Admin request failed.");
    } finally {
      if (requestId === adminRequestRef.current) setAdminBusy(false);
    }
  }

  function stop() {
    microphoneRef.current?.stop();
    playerRef.current?.dispose();
    sessionRef.current?.disconnect();
    microphoneRef.current = null;
    playerRef.current = null;
    sessionRef.current = null;
    setSessionActive(false);
    setStatus("idle");
  }

  useEffect(() => () => {
    microphoneRef.current?.stop();
    playerRef.current?.dispose();
    sessionRef.current?.disconnect();
  }, []);

  useEffect(() => {
    if (!open || recommendationContextLoadedRef.current) return;
    recommendationContextLoadedRef.current = true;
    const local = localRecommendationContext();
    recommendationContextRef.current = local;
    setRecommendationAudience(local.audience);

    void Promise.allSettled([
      fetch("/api/academy-progress", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return;
        const result = await response.json() as {
          loggedIn?: boolean;
          state?: { audience?: unknown; completed?: unknown };
        };
        if (!result.loggedIn || !result.state) return;
        const next = recommendationContextRef.current;
        if (validAudience(result.state.audience)) {
          next.audience = result.state.audience;
          setRecommendationAudience(result.state.audience);
        }
        if (Array.isArray(result.state.completed)) {
          const progress = { ...(next.progress ?? {}) };
          for (const id of result.state.completed) {
            if (typeof id === "string") mergeProgress(progress, id, { attempts: 1, completed: true });
          }
          next.progress = progress;
        }
        recommendationContextRef.current = { ...next };
        if (latestStudentTextRef.current) {
          setRecommendations(recommendBuddyActivities(latestStudentTextRef.current, recommendationContextRef.current));
        }
      }),
      fetch("/api/account-progress", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return;
        const result = await response.json() as {
          recent?: Array<{ activityId?: unknown; score?: unknown; totalQuestions?: unknown; correctAnswers?: unknown }>;
          activities?: Array<{ activity_title?: unknown; mistakes?: unknown; open_mistakes?: unknown }>;
        };
        const progress = { ...(recommendationContextRef.current.progress ?? {}) };
        for (const item of result.recent ?? []) {
          if (typeof item.activityId !== "string") continue;
          const score = Number(item.score ?? 0);
          const total = Number(item.totalQuestions ?? 0);
          const correct = Number(item.correctAnswers ?? Number.NaN);
          const best = total > 0
            ? Math.round(
                Number.isFinite(correct)
                  ? (correct / total) * 5
                  : score <= total
                    ? (score / total) * 5
                    : (score / 100) * 5,
              )
            : 0;
          mergeProgress(progress, item.activityId, { attempts: 1, best, completed: true });
        }
        for (const item of result.activities ?? []) {
          if (typeof item.activity_title !== "string") continue;
          mergeProgress(progress, item.activity_title, {
            attempts: Number(item.mistakes ?? 0) > 0 ? 1 : 0,
            openMistakes: Number(item.open_mistakes ?? 0),
          });
        }
        recommendationContextRef.current = { ...recommendationContextRef.current, progress };
        if (latestStudentTextRef.current) {
          setRecommendations(recommendBuddyActivities(latestStudentTextRef.current, recommendationContextRef.current));
        }
      }),
    ]);
  }, [open]);

  async function start() {
    if (sessionRef.current) return;
    setError("");
    setLines([]);
    setRecommendations([]);
    latestStudentTextRef.current = "";
    setStatus("connecting");

    try {
      let speechLanguage: SpeechLanguage = "en";
      const player = new AgentPlayer({ sampleRate: 24000 });
      const buddyUsername = siteUsernameRef.current.trim();

      const agentSettings = {
        greeting: buddyUsername
          ? `Hi ${buddyUsername}! I’m LCE Buddy. What would you like to practice today?`
          : "Hi! I’m LCE Buddy. Hello! Olá! What would you like to practice today?",
        listen: {
          provider: {
            type: "deepgram",
            version: "v2",
            model: "flux-general-multi",
            language_hints: ["en", "pt"],
          }
        },
        think: {
          provider: {
            type: "google",
            model: "gemini-3.1-flash-lite"
          },
          prompt: `${ASSISTANT_PROMPT}

LOGGED-IN USER:
${buddyUsername
  ? `The logged-in username is "${buddyUsername}". Use this name naturally and occasionally when speaking with the student. Do not repeat it in every response.`
  : "No logged-in username is available. Do not invent a name."}

LANGUAGE BEHAVIOR:
- Understand both English and Brazilian Portuguese.
- Match the language of the student's most recent message.
- If the student speaks Portuguese, answer naturally in Brazilian Portuguese.
- If the student speaks English, answer in English.
- If the student mixes both languages, respond naturally and use whichever language best helps comprehension.
- When teaching English to a Portuguese-speaking beginner, you may give a brief Portuguese explanation, then return to simple English.
- Do not translate everything automatically unless the student asks for translation.`
        },
        speak: {
          provider: cartesiaSpeakProvider(speechLanguage),
        },
      } as unknown as AgentSettingsObject;
      const session = new AgentSession({
        auth: {
          tokenFactory: async () => {
            const response = await fetch("/api/deepgram-token", { method: "POST", cache: "no-store" });
            const token = (await response.text()).trim();
            if (!response.ok) throw new Error(token || "Voice connection failed.");
            if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) {
              throw new Error("Voice service configuration needs attention. Please try again later.");
            }
            return token;
          },
        },
        agent: agentSettings,
        audio: {
          input: { encoding: "linear16", sampleRate: 48000 },
          output: { encoding: "linear16", sampleRate: 24000 },
        },
        tags: ["lets-chat-english", "website-voice-assistant"],
      });
      let canSendAudio = false;
      const microphone = new AgentMicrophone((data) => {
        if (!canSendAudio || session.state !== "connected") return;
        try {
          session.sendAudio(data);
        } catch {
          canSendAudio = false;
          microphone.stop();
        }
      }, { sampleRate: 48000 });
      sessionRef.current = session;
      microphoneRef.current = microphone;
      playerRef.current = player;
      setSessionActive(true);

      session.on("settings-applied", async () => {
        try {
          canSendAudio = true;
          await microphone.start();
          setStatus("listening");
        } catch {
          canSendAudio = false;
          stop();
          setError("Please allow microphone access and try again.");
          setStatus("error");
        }
      });
      session.on("audio", (chunk) => player.queue(chunk));
      session.on("user-started-speaking", () => { player.interrupt(); setStatus("listening"); });
      session.on("agent-thinking", () => setStatus("thinking"));
      session.on("agent-started-speaking", () => setStatus("speaking"));
      session.on("agent-audio-done", () => setStatus("listening"));
      session.on("conversation-text", (message) => {
        if (message.role === "user") {
          const spokenText = String(message.content ?? "");

          void handleAdminCommand(spokenText);

          const detectedLanguages = (message as typeof message & { languages?: string[] }).languages;
          const detectedLanguage = detectedLanguages?.[0]?.toLowerCase();
          const nextLanguage: SpeechLanguage | null = detectedLanguage?.startsWith("pt")
            ? "pt"
            : detectedLanguage?.startsWith("en")
              ? "en"
              : null;

          if (nextLanguage && nextLanguage !== speechLanguage) {
            speechLanguage = nextLanguage;
            session.updateSpeak({ provider: cartesiaSpeakProvider(speechLanguage) });
          }
          latestStudentTextRef.current = message.content;
          setRecommendations(
            recommendBuddyActivities(message.content, recommendationContextRef.current),
          );
        }
        setLines((current) => [...current.slice(-3), { role: message.role, content: message.content }]);
      });
      session.on("sdk-error", (event) => {
        canSendAudio = false;
        microphone.stop();
        setError(event.message || "The voice connection stopped.");
        setStatus("error");
      });
      session.on("error", (event) => {
        console.error("Deepgram agent error:", event.code);
        canSendAudio = false;
        stop();
        setError(/credential|auth/i.test(`${event.code} ${event.description}`)
          ? "Voice service authentication failed. Please try again; if it continues, contact your teacher."
          : "The voice connection stopped. Please try again.");
        setStatus("error");
      });
      session.on("reconnecting", () => {
        canSendAudio = false;
        microphone.stop();
        setStatus("connecting");
      });
      session.on("disconnected", (reason) => {
        canSendAudio = false;
        microphone.stop();
        if (reason !== "user requested disconnect" && sessionRef.current === session) {
          player.dispose();
          sessionRef.current = null;
          microphoneRef.current = null;
          playerRef.current = null;
          setSessionActive(false);
          setError("The voice connection stopped. Please try again.");
          setStatus("error");
        }
      });
      await session.connect();
    } catch (event) {
      setError(event instanceof Error ? event.message : "Voice assistant is unavailable.");
      setStatus("error");
      microphoneRef.current?.stop();
      playerRef.current?.dispose();
      sessionRef.current?.disconnect();
      microphoneRef.current = null;
      playerRef.current = null;
      sessionRef.current = null;
      setSessionActive(false);
    }
  }

  if (!open && !pageMode) {
    return <button className="voice-assistant-launcher" type="button" onClick={() => setOpen(true)} aria-label="Open LCE Buddy"><span aria-hidden="true">🎙️</span><span>LCE Buddy</span></button>;
  }

  return <aside className={`voice-assistant-panel${pageMode ? " voice-assistant-page-panel" : ""}`} aria-label="LCE Buddy voice assistant">
    <div className="voice-assistant-head">
      <div><strong>LCE Buddy</strong><span>{statusText[status]}</span></div>
      {!pageMode && <button type="button" onClick={() => { stop(); setOpen(false); }} aria-label="Close LCE Buddy">×</button>}
    </div>
    <div className="voice-assistant-body">
      <div className={`voice-orb voice-orb-${status}`} aria-hidden="true">🎙️</div>
      <h2>Talk with LCE Buddy</h2>
      <p>Ask a question or practice speaking English. Your microphone starts only after you press Start.</p>

      {isAdmin && <div>
        <small>🔐 Admin mode</small>
        <form onSubmit={(event) => { event.preventDefault(); void handleAdminCommand(adminInput); }}>
          <label htmlFor="buddy-admin-command">Admin command</label>
          <input id="buddy-admin-command" value={adminInput} onChange={event => setAdminInput(event.target.value)} placeholder="Set activity delay to 2 seconds" style={{ width: "100%", boxSizing: "border-box" }} />
          <button type="submit" className="voice-start" disabled={adminBusy || !adminInput.trim()}>Check command</button>
        </form>
        <small>Ask for activity delay, visitors today, or total recorded sessions. Changes require confirmation.</small>
      </div>}

      {isAdmin && adminPreview && <section className="voice-recommendations" aria-label="Admin command preview">
        <div className="voice-recommendations-heading">
          <strong>Admin preview</strong>
          <span>Private</span>
        </div>
        <p>{adminPreview.message}</p>
        <p>
          Current: {adminPreview.currentValue} · Proposed: {adminPreview.proposedValue} {adminPreview.key === "activityDelayMs" ? "milliseconds" : "rounds"}
        </p>
        <div>
          <button
            className="voice-start"
            type="button"
            disabled={adminBusy}
            onClick={async () => {
              if (adminApplyingRef.current) return;
              adminApplyingRef.current = true;
              setAdminBusy(true);
              setAdminNotice("Applying change…");
              try {
                const response = await fetch("/api/admin-command", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    action: "apply",
                    key: adminPreview.key,
                    value: adminPreview.proposedValue,
                    confirm: true,
                  }),
                });
                const result = await response.json();

                if (!response.ok || !result?.ok) {
                  throw new Error(result?.error || "Admin change could not be applied.");
                }

                setAdminNotice(result.message || "Admin setting updated.");
                setAdminPreview(null);
              } catch (event) {
                setAdminNotice(
                  event instanceof Error
                    ? event.message
                    : "Admin change could not be applied.",
                );
              } finally {
                adminApplyingRef.current = false;
                setAdminBusy(false);
              }
            }}
          >
            Confirm change
          </button>
          <button
            className="voice-stop"
            type="button"
            disabled={adminBusy}
            onClick={() => {
              ++adminRequestRef.current;
              setAdminPreview(null);
              setAdminNotice("Admin change cancelled.");
            }}
          >
            Cancel
          </button>
        </div>
      </section>}

      {isAdmin && adminNotice && <p role="status">{adminNotice}</p>}

      {lines.length > 0 && <div className="voice-transcript" aria-live="polite">
        {lines.map((line, index) => <p key={`${index}-${line.content}`}><strong>{line.role === "user" ? "You" : "LCE Buddy"}:</strong> {line.content}</p>)}
      </div>}
      {recommendations.length > 0 && <section className="voice-recommendations" aria-labelledby="voice-recommendations-title">
        <div className="voice-recommendations-heading">
          <strong id="voice-recommendations-title">A good next step</strong>
          <span>{recommendationAudience ? `${recommendationAudience} path` : "Matched to your topic"}</span>
        </div>
        <div className="voice-recommendation-list">
          {recommendations.map((activity) => <article key={activity.id}>
            <div>
              <strong>{activity.title}</strong>
              <p>{activity.reason}</p>
            </div>
            <a href={activity.href} aria-label={`Start ${activity.title}`}>Start</a>
          </article>)}
        </div>
      </section>}
      {error && <p className="voice-error" role="alert">{error}</p>}
      {sessionActive
        ? <button className="voice-stop" type="button" onClick={stop}>End conversation</button>
        : <button className="voice-start" type="button" onClick={start}>🎙️ Start talking</button>}
      <small>Audio is processed by Deepgram to provide this conversation.</small>
    </div>
  </aside>;
}
