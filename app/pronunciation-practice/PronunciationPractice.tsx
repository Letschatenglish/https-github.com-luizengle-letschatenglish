"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useRef, useState } from "react";
import { PRONUNCIATION_SLUG } from "../../lib/audio-practice";
import { getExerciseProgress, saveExerciseResult } from "../../lib/device-id";

type Prompt = { id: string; phrase: string; guide: string; focus: string; tip: string };

export default function PronunciationPractice({ prompts }: { prompts: Prompt[] }) {
  const [index, setIndex] = useState(0);
  const [ratings, setRatings] = useState<number[]>(() => Array(prompts.length).fill(0));
  const [best, setBest] = useState(0);
  const [finished, setFinished] = useState(false);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const audioUrlRef = useRef("");

  useEffect(() => {
    queueMicrotask(() => setBest(getExerciseProgress()[PRONUNCIATION_SLUG]?.best ?? 0));
    return () => { stream.current?.getTracks().forEach((track) => track.stop()); if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current); };
  }, []);

  function hearModel() {
    if (!("speechSynthesis" in window)) { setStatus("Model audio is not available in this browser."); return; }
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(prompts[index].phrase);
    voice.lang = "en-US";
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
      nextRecorder.ondataavailable = (event) => { if (event.data.size) chunks.current.push(event.data); };
      nextRecorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(chunks.current, { type: nextRecorder.mimeType || "audio/webm" }));
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = url;
        setAudioUrl(url);
        stream.current?.getTracks().forEach((track) => track.stop());
        stream.current = null;
        setStatus("Recording ready. Replay it and compare with the model.");
      };
      nextRecorder.start();
      setRecording(true);
      setStatus("Recording… say the phrase, then press Stop.");
    } catch { setStatus("Microphone access was not granted. You can still listen and practice aloud."); }
  }

  function stopRecording() { if (recorder.current?.state === "recording") recorder.current.stop(); setRecording(false); }

  function playRecording() {
    if (!audioUrl) return;
    const playback = new Audio(audioUrl);
    playback.onplay = () => setStatus("Playing your recording…");
    playback.onended = () => setStatus("Compare your recording with the model, then rate your attempt.");
    void playback.play().catch(() => setStatus("Your recording could not play. Please record another attempt."));
  }

  function rate(value: number) {
    setRatings((current) => current.map((rating, ratingIndex) => ratingIndex === index ? value : rating));
  }

  function clearRecording() {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = "";
    setAudioUrl("");
    setStatus("");
  }

  function next() {
    if (!ratings[index]) return;
    if (index < prompts.length - 1) { clearRecording(); setIndex((current) => current + 1); return; }
    const score = ratings.reduce((total, rating) => total + rating, 0);
    setBest(saveExerciseResult(PRONUNCIATION_SLUG, score));
    clearRecording();
    setFinished(true);
  }

  function restart() { setIndex(0); setRatings(Array(prompts.length).fill(0)); setFinished(false); setStatus(""); }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  if (finished) return <><PronunciationHero best={`${best}/15`} /><section className="section learning-section"><div className="shell audio-result"><span aria-hidden="true">🎙️</span><h2>{total}/15 confidence points</h2><p>{total >= 13 ? "Clear and confident—excellent work!" : total >= 9 ? "Strong progress. Repeat the most difficult phrases once more." : "A good beginning. Listen slowly, copy the stressed words, and try again."}</p><div><button className="button" type="button" onClick={restart}>Practice again</button><a className="button button-secondary" href="/listening-practice">Try listening →</a></div></div></section></>;

  const prompt = prompts[index];
  const rating = ratings[index];
  return <><PronunciationHero best={`${best}/15`} /><section className="section learning-section"><div className="shell audio-practice"><div className="exercise-progress" aria-label={`${index + 1} of ${prompts.length}`}><span style={{ width: `${(index + 1) / prompts.length * 100}%` }} /></div><article className="audio-card pronunciation-card"><div className="practice-counter"><span>Phrase {index + 1} of {prompts.length}</span><strong>Pronunciation · American English</strong></div><h2>{prompt.phrase}</h2><p className="pronunciation-guide">{prompt.guide}</p><p className="pronunciation-focus">{prompt.focus}</p><div className="pronunciation-controls"><button className="listen-button" type="button" onClick={hearModel}><span aria-hidden="true">🔊</span><strong>Hear the model</strong><small>Listen for stress and rhythm</small></button>{!recording ? <button className="record-button" type="button" onClick={startRecording}><span aria-hidden="true">●</span><strong>Record myself</strong><small>Your audio stays on this device</small></button> : <button className="record-button recording" type="button" onClick={stopRecording}><span aria-hidden="true">■</span><strong>Stop recording</strong><small>Finish this attempt</small></button>}</div><p className="audio-status" aria-live="polite">{status}</p>{audioUrl && <div className="local-playback"><strong>My recording is ready</strong><button type="button" onClick={playRecording}>▶ Play my recording</button></div>}<div className="pronunciation-tip"><strong>Coach’s tip</strong><p>{prompt.tip}</p></div><fieldset className="self-rating"><legend>How did that attempt feel?</legend><div>{[[1,"Needs practice"],[2,"Almost there"],[3,"Clear and confident"]].map(([value, label]) => <label key={value} className={rating === value ? "selected" : ""}><input type="radio" name="confidence-rating" checked={rating === value} onChange={() => rate(Number(value))} /><span><b>{value}/3</b>{label}</span></label>)}</div></fieldset>{rating > 0 && <div className={rating === 3 ? "practice-feedback correct" : "practice-feedback retry"} aria-live="polite"><strong>{rating === 3 ? "Excellent—keep that rhythm." : "Good reflection—one more careful repetition will help."}</strong></div>}<button className="button" type="button" disabled={!rating || recording} onClick={next}>{index === prompts.length - 1 ? "See my result" : "Next phrase"} →</button><p className="privacy-note">🔒 Recordings stay in this browser session and are never uploaded.</p></article></div></section></>;
}

function PronunciationHero({ best }: { best: string }) {
  return <section className="exercise-hero audio-hero"><div className="shell"><a href="/exercises">← Practice library</a><p>Pronunciation · Beginner–Intermediate · About 8 minutes</p><h1>Pronunciation Practice</h1><p>Hear a useful phrase, record yourself, replay it, and compare your stress and rhythm.</p><div><span>🎙️ Private local recording</span><span>American-English model</span><span>Best: {best}</span></div></div></section>;
}
