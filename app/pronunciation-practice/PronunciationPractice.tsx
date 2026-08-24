"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useRef, useState } from "react";
import { PRONUNCIATION_SLUG, selectPronunciationPrompts } from "../../lib/audio-practice";
import { getExerciseProgress, saveExerciseResult } from "../../lib/device-id";

type Prompt = { id: string; phrase: string; guide: string; focus: string; tip: string };
type SpeechResultEvent = { results: ArrayLike<{ 0: { transcript: string } }> };
type SpeechRecognizer = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognizerConstructor = new () => SpeechRecognizer;
type SpeechScore = { score: number; heard: string; missing: string[]; extra: string[] };
const SESSION_SIZE = 5;
const HISTORY_KEY = "lcePronunciationQuestionHistoryV1";
const VOICE_KEY = "lcePronunciationVoiceV1";

function words(value: string) {
  return value.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
}

function scoreSpeech(expectedText: string, heardText: string): SpeechScore {
  const expected = words(expectedText);
  const heard = words(heardText);
  const rows = Array.from({ length: expected.length + 1 }, () => Array(heard.length + 1).fill(0));
  for (let i = 0; i <= expected.length; i += 1) rows[i][0] = i;
  for (let j = 0; j <= heard.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= expected.length; i += 1) {
    for (let j = 1; j <= heard.length; j += 1) {
      rows[i][j] = expected[i - 1] === heard[j - 1]
        ? rows[i - 1][j - 1]
        : 1 + Math.min(rows[i - 1][j], rows[i][j - 1], rows[i - 1][j - 1]);
    }
  }
  const expectedCounts = new Map<string, number>();
  const heardCounts = new Map<string, number>();
  expected.forEach((word) => expectedCounts.set(word, (expectedCounts.get(word) ?? 0) + 1));
  heard.forEach((word) => heardCounts.set(word, (heardCounts.get(word) ?? 0) + 1));
  const missing = expected.filter((word) => {
    const count = heardCounts.get(word) ?? 0;
    if (count > 0) { heardCounts.set(word, count - 1); return false; }
    return true;
  });
  const extra = heard.filter((word) => {
    const count = expectedCounts.get(word) ?? 0;
    if (count > 0) { expectedCounts.set(word, count - 1); return false; }
    return true;
  });
  return { score: Math.max(0, Math.round((1 - rows[expected.length][heard.length] / Math.max(1, expected.length)) * 100)), heard: heardText.trim(), missing, extra };
}

export default function PronunciationPractice({ prompts }: { prompts: Prompt[] }) {
  const [sessionPrompts, setSessionPrompts] = useState<Prompt[]>(() => prompts.slice(0, SESSION_SIZE));
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>(() => Array(SESSION_SIZE).fill(-1));
  const [remaining, setRemaining] = useState(Math.max(0, prompts.length - SESSION_SIZE));
  const [best, setBest] = useState(0);
  const [finished, setFinished] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState("");
  const [transcript, setTranscript] = useState("");
  const [speechScore, setSpeechScore] = useState<SpeechScore | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const audioUrlRef = useRef("");
  const recognition = useRef<SpeechRecognizer | null>(null);
  const sessionReady = useRef(false);

  function loadNewSession() {
    let history: string[] = [];
    try {
      const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (Array.isArray(stored)) history = stored.filter((value): value is string => typeof value === "string");
    } catch { history = []; }
    const result = selectPronunciationPrompts(prompts, history, SESSION_SIZE);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(result.history)); } catch { /* storage unavailable */ }
    setSessionPrompts(result.selected);
    setRemaining(result.remaining);
  }

  useEffect(() => {
    if (!sessionReady.current) {
      sessionReady.current = true;
      queueMicrotask(() => { setBest(getExerciseProgress()[PRONUNCIATION_SLUG]?.best ?? 0); loadNewSession(); });
    }
    return () => { try { recognition.current?.stop(); } catch { /* already stopped */ } stream.current?.getTracks().forEach((track) => track.stop()); if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current); };
    // The complete pool is fixed for the lifetime of this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const allEnglish = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("en"));
      const american = allEnglish.filter((voice) => /^en[-_]us$/i.test(voice.lang));
      const available = american.length ? american : allEnglish;
      let saved = "";
      try { saved = localStorage.getItem(VOICE_KEY) || ""; } catch { /* storage unavailable */ }
      const preferred = available.find((voice) => /samantha|google us english|microsoft (aria|jenny)|ava|zira|alex/i.test(voice.name));
      const selected = available.find((voice) => voice.voiceURI === saved) || preferred || available.find((voice) => voice.default) || available[0];
      setVoices(available);
      if (selected) setVoiceUri(selected.voiceURI);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  function hearModel() {
    if (!("speechSynthesis" in window)) { setStatus("Model audio is not available in this browser."); return; }
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(sessionPrompts[index].phrase);
    const selectedVoice = voices.find((option) => option.voiceURI === voiceUri);
    if (selectedVoice) voice.voice = selectedVoice;
    voice.lang = selectedVoice?.lang || "en-US";
    voice.rate = 0.78;
    voice.onstart = () => setStatus("Playing the model…");
    voice.onend = () => setStatus("Now say the phrase yourself.");
    window.speechSynthesis.speak(voice);
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !("MediaRecorder" in window)) { setStatus("Recording is not available in this browser. You can still listen and practice aloud."); return; }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks.current = [];
      const nextRecorder = new MediaRecorder(stream.current);
      recorder.current = nextRecorder;
      setTranscript("");
      setSpeechScore(null);
      const browserWindow = window as typeof window & { SpeechRecognition?: SpeechRecognizerConstructor; webkitSpeechRecognition?: SpeechRecognizerConstructor };
      const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
      if (Recognition) {
        const nextRecognition = new Recognition();
        recognition.current = nextRecognition;
        nextRecognition.lang = "en-US";
        nextRecognition.continuous = true;
        nextRecognition.interimResults = true;
        nextRecognition.onresult = (event) => {
          let heard = "";
          for (let resultIndex = 0; resultIndex < event.results.length; resultIndex += 1) heard += `${event.results[resultIndex][0].transcript} `;
          setTranscript(heard.trim());
        };
        nextRecognition.onerror = () => setStatus("The recording is ready, but automatic transcription needs help. Type what you said below, then grade it.");
        try { nextRecognition.start(); } catch { recognition.current = null; }
      }
      nextRecorder.ondataavailable = (event) => { if (event.data.size) chunks.current.push(event.data); };
      nextRecorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(chunks.current, { type: nextRecorder.mimeType || "audio/webm" }));
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = url;
        setAudioUrl(url);
        stream.current?.getTracks().forEach((track) => track.stop());
        stream.current = null;
        setStatus(Recognition ? "Recording ready. Check what the browser heard, then grade it." : "Recording ready. Type what you said below, then grade it.");
      };
      nextRecorder.start();
      setRecording(true);
      setStatus("Recording… say the phrase, then press Stop.");
    } catch { setStatus("Microphone access was not granted. You can still listen and practice aloud."); }
  }

  function stopRecording() { if (recorder.current?.state === "recording") recorder.current.stop(); try { recognition.current?.stop(); } catch { /* already stopped */ } setRecording(false); }

  function playRecording() {
    if (!audioUrl) return;
    const playback = new Audio(audioUrl);
    playback.onplay = () => setStatus("Playing your recording…");
    playback.onended = () => setStatus("Check the transcript, then press Grade what I said.");
    void playback.play().catch(() => setStatus("Your recording could not play. Please record another attempt."));
  }

  function gradeSpeech() {
    if (!transcript.trim()) { setStatus("Please record again or type the words you said before grading."); return; }
    const result = scoreSpeech(sessionPrompts[index].phrase, transcript);
    setSpeechScore(result);
    setScores((current) => current.map((score, scoreIndex) => scoreIndex === index ? result.score : score));
    setStatus(`Speech match score: ${result.score} out of 100.`);
  }

  function clearRecording() {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = "";
    setAudioUrl("");
    setStatus("");
    setTranscript("");
    setSpeechScore(null);
  }

  function next() {
    if (scores[index] < 0) return;
    if (index < sessionPrompts.length - 1) { clearRecording(); setIndex((current) => current + 1); return; }
    const score = Math.round(scores.reduce((total, itemScore) => total + itemScore, 0) / sessionPrompts.length);
    setBest(saveExerciseResult(PRONUNCIATION_SLUG, score));
    clearRecording();
    setFinished(true);
  }

  function restart() { loadNewSession(); setIndex(0); setScores(Array(SESSION_SIZE).fill(-1)); setFinished(false); setStatus(""); setTranscript(""); setSpeechScore(null); }

  const total = scores.filter((score) => score >= 0).reduce((sum, score) => sum + score, 0);
  const average = Math.round(total / sessionPrompts.length);
  if (finished) return <><PronunciationHero best={`${best}%`} remaining={remaining} /><section className="section learning-section"><div className="shell audio-result"><span aria-hidden="true">🎙️</span><h2>{average}% average speech match</h2><p>{average >= 90 ? "Excellent accuracy—the browser heard nearly every target word." : average >= 75 ? "Strong work. Repeat the phrases with missing or changed words." : "Keep practicing. Listen to the model, speak clearly, and check which words the browser hears."}</p><div><button className="button" type="button" onClick={restart}>Practice five new phrases</button><a className="button button-secondary" href="/listening-practice">Try listening →</a></div></div></section></>;

  const prompt = sessionPrompts[index];
  const score = scores[index];
  return <><PronunciationHero best={`${best}%`} remaining={remaining} /><section className="section learning-section"><div className="shell audio-practice"><div className="exercise-progress" aria-label={`${index + 1} of ${sessionPrompts.length}`}><span style={{ width: `${(index + 1) / sessionPrompts.length * 100}%` }} /></div><article className="audio-card pronunciation-card"><div className="practice-counter"><span>Phrase {index + 1} of {sessionPrompts.length}</span><strong>{remaining} unseen phrases remain</strong></div><h2>{prompt.phrase}</h2><p className="pronunciation-guide">{prompt.guide}</p><p className="pronunciation-focus">{prompt.focus}</p><div className="voice-settings"><label htmlFor="computer-voice"><strong>Computer voice</strong><span>Choose the American-English model you prefer.</span></label><select id="computer-voice" value={voiceUri} onChange={(event) => { setVoiceUri(event.target.value); try { localStorage.setItem(VOICE_KEY, event.target.value); } catch { /* storage unavailable */ } }} disabled={!voices.length}>{voices.length ? voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>) : <option value="">Browser default (U.S. English)</option>}</select></div><div className="pronunciation-controls"><button className="listen-button" type="button" onClick={hearModel}><span aria-hidden="true">🔊</span><strong>Hear the model</strong><small>Preview the selected voice</small></button>{!recording ? <button className="record-button" type="button" onClick={startRecording}><span aria-hidden="true">●</span><strong>Record myself</strong><small>Your audio stays on this device</small></button> : <button className="record-button recording" type="button" onClick={stopRecording}><span aria-hidden="true">■</span><strong>Stop recording</strong><small>Finish this attempt</small></button>}</div><p className="audio-status" aria-live="polite">{status}</p>{audioUrl && <div className="local-playback"><strong>My recording is ready</strong><button type="button" onClick={playRecording}>▶ Play my recording</button></div>}<div className="speech-grader"><label htmlFor="speech-transcript"><strong>What the browser heard</strong><span>Check or correct the words before grading.</span></label><textarea id="speech-transcript" value={transcript} onChange={(event) => { setTranscript(event.target.value); setSpeechScore(null); setScores((current) => current.map((itemScore, scoreIndex) => scoreIndex === index ? -1 : itemScore)); }} placeholder="Your spoken words will appear here. You can also type what you said." rows={3} /><button className="button" type="button" disabled={recording || !transcript.trim()} onClick={gradeSpeech}>Grade what I said</button></div>{speechScore && <div className={`speech-score ${speechScore.score >= 80 ? "strong" : speechScore.score >= 55 ? "developing" : "retry"}`} aria-live="polite"><div><strong>{speechScore.score}%</strong><span>speech match</span></div><p><b>Heard:</b> {speechScore.heard}</p>{speechScore.missing.length > 0 && <p><b>Practice these words:</b> {speechScore.missing.join(", ")}</p>}{speechScore.extra.length > 0 && <p><b>Different words heard:</b> {speechScore.extra.join(", ")}</p>}<p>{speechScore.score >= 90 ? "Excellent—the words matched the model very closely." : speechScore.score >= 75 ? "Good accuracy. Repeat the phrase and focus on the listed words." : "Listen once more, speak a little more slowly, and try again."}</p></div>}<div className="pronunciation-tip"><strong>Coach’s tip</strong><p>{prompt.tip}</p></div><button className="button" type="button" disabled={score < 0 || recording} onClick={next}>{index === sessionPrompts.length - 1 ? "See my result" : "Next phrase"} →</button><p className="privacy-note">🔒 Audio stays in this browser session and is never uploaded. The automatic score checks the words recognized by your browser; it is practice feedback, not a professional accent assessment.</p></article></div></section></>;
}

function PronunciationHero({ best, remaining }: { best: string; remaining: number }) {
  return <section className="exercise-hero audio-hero"><div className="shell"><a href="/exercises">← Practice library</a><p>Pronunciation · Beginner–Intermediate · About 8 minutes</p><h1>Pronunciation Practice</h1><p>Practice five unseen phrases from a 300-phrase pool, record yourself, see what the browser heard, and receive an automatic speech-match score.</p><div><span>🎙️ Private local recording</span><span>300 phrases · no repeats</span><span>{remaining} unseen remain</span><span>Best: {best}</span></div></div></section>;
}
