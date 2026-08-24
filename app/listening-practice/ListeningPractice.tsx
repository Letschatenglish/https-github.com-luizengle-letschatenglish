"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useState } from "react";
import { LISTENING_SLUG } from "../../lib/audio-practice";
import { getExerciseProgress, saveExerciseResult } from "../../lib/device-id";
import { EnglishVoiceSelector, useEnglishVoice } from "../EnglishVoiceSelector";

type Item = { id: string; speech: string; prompt: string; options: string[]; correct: number; explanation: string };

export default function ListeningPractice({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [finished, setFinished] = useState(false);
  const [audioStatus, setAudioStatus] = useState("");
  const { voices, voiceUri, setVoiceUri, applyVoice } = useEnglishVoice();

  useEffect(() => { queueMicrotask(() => setBest(getExerciseProgress()[LISTENING_SLUG]?.best ?? 0)); }, []);

  function listen() {
    if (!("speechSynthesis" in window)) { setAudioStatus("Audio is not available in this browser."); return; }
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(items[index].speech);
    applyVoice(voice);
    voice.rate = 0.86;
    voice.onstart = () => setAudioStatus("Playing the sentence…");
    voice.onend = () => setAudioStatus("Audio finished. You can listen again.");
    window.speechSynthesis.speak(voice);
  }

  function check() {
    if (selected < 0 || checked) return;
    if (selected === items[index].correct) setScore((current) => current + 1);
    setChecked(true);
  }

  function next() {
    if (index < items.length - 1) { setIndex((current) => current + 1); setSelected(-1); setChecked(false); setAudioStatus(""); return; }
    setBest(saveExerciseResult(LISTENING_SLUG, score));
    setFinished(true);
  }

  function restart() { setIndex(0); setSelected(-1); setChecked(false); setScore(0); setFinished(false); setAudioStatus(""); }

  if (finished) return <><AudioHero title="Listening Practice" description="Short, practical listening for work and everyday conversations." best={`${best}/5`} /><section className="section learning-section"><div className="shell audio-result"><span aria-hidden="true">{score === 5 ? "🎧" : "👏"}</span><h2>{score}/5 correct</h2><p>{score === 5 ? "Excellent listening—every detail was clear." : "Good practice. Replay the sentences and notice the key words."}</p><div><button className="button" type="button" onClick={restart}>Practice again</button><a className="button button-secondary" href="/pronunciation-practice">Try pronunciation →</a></div></div></section></>;

  const item = items[index];
  return <><AudioHero title="Listening Practice" description="Listen first. Choose the meaning. Then check the transcript and explanation." best={`${best}/5`} /><section className="section learning-section"><div className="shell audio-practice"><div className="exercise-progress" aria-label={`${index + 1} of ${items.length}`}><span style={{ width: `${(index + 1) / items.length * 100}%` }} /></div><article className="audio-card"><div className="practice-counter"><span>Question {index + 1} of {items.length}</span><strong>Listening · American English</strong></div><EnglishVoiceSelector id="listening-computer-voice" voices={voices} voiceUri={voiceUri} setVoiceUri={setVoiceUri} /><button className="listen-button" type="button" onClick={listen}><span aria-hidden="true">▶</span><strong>Listen to the sentence</strong><small>Preview the selected voice</small></button><p className="audio-status" aria-live="polite">{audioStatus}</p><h2>{item.prompt}</h2><div className="audio-options">{item.options.map((option, optionIndex) => <label className={checked ? optionIndex === item.correct ? "answer-correct" : optionIndex === selected ? "answer-wrong" : "" : ""} key={option}><input type="radio" name="listening-answer" checked={selected === optionIndex} disabled={checked} onChange={() => setSelected(optionIndex)} /><span>{option}</span></label>)}</div>{checked && <div className={selected === item.correct ? "practice-feedback correct" : "practice-feedback retry"} aria-live="polite"><strong>{selected === item.correct ? "Correct!" : "Listen for the key idea."}</strong><p><b>Transcript:</b> “{item.speech}”</p><p><b>ESL reason:</b> {item.explanation}</p></div>}{!checked ? <button className="button" type="button" disabled={selected < 0} onClick={check}>Check my answer</button> : <button className="button" type="button" onClick={next}>{index === items.length - 1 ? "See my result" : "Next question"} →</button>}</article></div></section></>;
}

function AudioHero({ title, description, best }: { title: string; description: string; best: string }) {
  return <section className="exercise-hero audio-hero"><div className="shell"><a href="/exercises">← Practice library</a><p>Listening · Beginner–Intermediate · About 6 minutes</p><h1>{title}</h1><p>{description}</p><div><span>🔊 Browser audio</span><span>Immediate explanations</span><span>Best: {best}</span></div></div></section>;
}
