"use client";

import { AgentMicrophone, AgentPlayer, AgentSession, type AgentSettingsObject } from "@deepgram/agents";
import { useEffect, useRef, useState } from "react";

const ASSISTANT_PROMPT = `
You are the Let's Chat English voice speaking coach.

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
"Hi! I'm your Let's Chat English speaking coach. What would you like to practice today?"

# Ending
Only end the conversation when the learner clearly wants to stop.
Give a short, friendly goodbye without a scripted customer-service closing.
`;

type Status = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error";
type Line = { role: string; content: string };

const statusText: Record<Status, string> = {
  idle: "Ready when you are",
  connecting: "Connecting…",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
  error: "Voice unavailable",
};

export default function VoiceAssistant({ pageMode = false }: { pageMode?: boolean }) {
  const [open, setOpen] = useState(pageMode);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const sessionRef = useRef<AgentSession | null>(null);
  const microphoneRef = useRef<AgentMicrophone | null>(null);
  const playerRef = useRef<AgentPlayer | null>(null);

  function stop() {
    microphoneRef.current?.stop();
    playerRef.current?.dispose();
    sessionRef.current?.disconnect();
    microphoneRef.current = null;
    playerRef.current = null;
    sessionRef.current = null;
    setStatus("idle");
  }

  useEffect(() => () => {
    microphoneRef.current?.stop();
    playerRef.current?.dispose();
    sessionRef.current?.disconnect();
  }, []);

  async function start() {
    if (sessionRef.current) return;
    setError("");
    setLines([]);
    setStatus("connecting");

    try {
      const player = new AgentPlayer({ sampleRate: 24000 });
      const agentSettings = {
        greeting: "Hi! I’m your Let’s Chat English speaking coach. What would you like to practice today?",
        listen: {
      provider: {
        type: "deepgram",
        version: "v2",
        model: "flux-general-en",

        // ESL-friendly turn detection:
        // Wait for stronger evidence that the learner has finished.
        eot_threshold: 0.8,

        // Begin preparing the response a little earlier,
        // but cancel it if the learner continues speaking.
        eager_eot_threshold: 0.6,

        // Give learners extra thinking time during longer pauses.
        eot_timeout_ms: 8000,

        smart_format: true,
        keyterms: [
          "Let's Chat English",
          "phrasal verb",
          "present perfect",
          "past participle",
          "pronunciation",
          "vocabulary",
          "grammar"
        ]
      }
    },
        think: { provider: { type: "google", model: "gemini-3.1-flash-lite" }, prompt: ASSISTANT_PROMPT },
        speak: { provider: { type: "deepgram", version: "v1", model: "aura-2-thalia-en", speed: 0.9 } },
      } as unknown as AgentSettingsObject;
      const session = new AgentSession({
        auth: {
          tokenFactory: async () => {
            const response = await fetch("/api/deepgram-token", { method: "POST", cache: "no-store" });
            const token = await response.text();
            if (!response.ok) throw new Error(token || "Voice connection failed.");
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
      const microphone = new AgentMicrophone((data) => session.sendAudio(data), { sampleRate: 48000 });
      sessionRef.current = session;
      microphoneRef.current = microphone;
      playerRef.current = player;

      session.on("settings-applied", async () => {
        try {
          await microphone.start();
          setStatus("listening");
        } catch {
          setError("Please allow microphone access and try again.");
          setStatus("error");
          stop();
        }
      });
      session.on("audio", (chunk) => player.queue(chunk));
      session.on("user-started-speaking", () => { player.interrupt(); setStatus("listening"); });
      session.on("agent-thinking", () => setStatus("thinking"));
      session.on("agent-started-speaking", () => setStatus("speaking"));
      session.on("agent-audio-done", () => setStatus("listening"));
      session.on("conversation-text", (message) => {
        setLines((current) => [...current.slice(-3), { role: message.role, content: message.content }]);
      });
      session.on("sdk-error", (event) => {
        setError(event.message || "The voice connection stopped.");
        setStatus("error");
      });
      session.on("error", () => {
        setError("The voice connection stopped. Please try again.");
        setStatus("error");
      });
      session.on("disconnected", () => {
        if (sessionRef.current) setStatus("idle");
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
    }
  }

  if (!open && !pageMode) {
    return <button className="voice-assistant-launcher" type="button" onClick={() => setOpen(true)} aria-label="Open voice assistant"><span aria-hidden="true">🎙️</span><span>Voice assistant</span></button>;
  }

  return <aside className={`voice-assistant-panel${pageMode ? " voice-assistant-page-panel" : ""}`} aria-label="Let’s Chat English voice assistant">
    <div className="voice-assistant-head">
      <div><strong>Let’s Chat English</strong><span>{statusText[status]}</span></div>
      {!pageMode && <button type="button" onClick={() => { stop(); setOpen(false); }} aria-label="Close voice assistant">×</button>}
    </div>
    <div className="voice-assistant-body">
      <div className={`voice-orb voice-orb-${status}`} aria-hidden="true">🎙️</div>
      <h2>Talk with your assistant</h2>
      <p>Ask a question or practice speaking English. Your microphone starts only after you press Start.</p>
      {lines.length > 0 && <div className="voice-transcript" aria-live="polite">
        {lines.map((line, index) => <p key={`${index}-${line.content}`}><strong>{line.role === "user" ? "You" : "Assistant"}:</strong> {line.content}</p>)}
      </div>}
      {error && <p className="voice-error" role="alert">{error}</p>}
      {sessionRef.current
        ? <button className="voice-stop" type="button" onClick={stop}>End conversation</button>
        : <button className="voice-start" type="button" onClick={start}>🎙️ Start talking</button>}
      <small>Audio is processed by Deepgram to provide this conversation.</small>
    </div>
  </aside>;
}
