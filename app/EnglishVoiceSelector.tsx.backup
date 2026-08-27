"use client";

import { useEffect, useState } from "react";

export const ENGLISH_VOICE_KEY = "lcePreferredEnglishVoiceV1";
const LEGACY_VOICE_KEY = "lcePronunciationVoiceV1";

export function useEnglishVoice() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUriState] = useState("");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const english = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("en"));
      const american = english.filter((voice) => /^en[-_]us$/i.test(voice.lang));
      const available = american.length ? american : english;
      let saved = "";
      try { saved = localStorage.getItem(ENGLISH_VOICE_KEY) || localStorage.getItem(LEGACY_VOICE_KEY) || ""; } catch { /* storage unavailable */ }
      const preferred = available.find((voice) => /samantha|google us english|microsoft (aria|jenny)|ava|zira|alex/i.test(voice.name));
      const selected = available.find((voice) => voice.voiceURI === saved) || preferred || available.find((voice) => voice.default) || available[0];
      setVoices(available);
      if (selected) {
        setVoiceUriState(selected.voiceURI);
        try { localStorage.setItem(ENGLISH_VOICE_KEY, selected.voiceURI); } catch { /* storage unavailable */ }
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  function setVoiceUri(value: string) {
    setVoiceUriState(value);
    try { localStorage.setItem(ENGLISH_VOICE_KEY, value); } catch { /* storage unavailable */ }
  }

  function applyVoice(utterance: SpeechSynthesisUtterance) {
    const selected = voices.find((voice) => voice.voiceURI === voiceUri);
    if (selected) utterance.voice = selected;
    utterance.lang = selected?.lang || "en-US";
  }

  return { voices, voiceUri, setVoiceUri, applyVoice };
}

export function EnglishVoiceSelector({ id, voices, voiceUri, setVoiceUri }: {
  id: string;
  voices: SpeechSynthesisVoice[];
  voiceUri: string;
  setVoiceUri: (value: string) => void;
}) {
  return <div className="voice-settings"><label htmlFor={id}><strong>Computer voice</strong><span>Choose the American-English model you prefer.</span></label><select id={id} value={voiceUri} onChange={(event) => setVoiceUri(event.target.value)} disabled={!voices.length}>{voices.length ? voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>) : <option value="">Browser default (U.S. English)</option>}</select></div>;
}
