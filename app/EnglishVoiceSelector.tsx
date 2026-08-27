"use client";

import { useEffect, useState } from "react";

export const ENGLISH_VOICE_KEY = "lcePreferredEnglishVoiceV2";
const LEGACY_VOICE_KEY = "lcePronunciationVoiceV1";

export function useEnglishVoice() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUriState] = useState("");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const english = window.speechSynthesis.getVoices().filter((voice) =>
        voice.lang.toLowerCase().startsWith("en")
      );

      const american = english.filter((voice) => /^en[-_]us$/i.test(voice.lang));
      const available = american.length ? american : english;

      let saved = "";
      try {
        saved =
          localStorage.getItem(ENGLISH_VOICE_KEY) ||
          localStorage.getItem(LEGACY_VOICE_KEY) ||
          "";
      } catch {
        /* storage unavailable */
      }

      const savedVoice = available.find(
        (voice) =>
          voice.voiceURI === saved &&
          !/samantha/i.test(voice.name)
      );

      const googleUs = available.find(
        (voice) => /google us english/i.test(voice.name)
      );

      const googleAmerican = available.find(
        (voice) =>
          /google/i.test(voice.name) &&
          /^en[-_]us$/i.test(voice.lang)
      );

      const preferredAmerican = available.find(
        (voice) =>
          /microsoft (aria|jenny)|ava|zira|alex/i.test(voice.name) &&
          !/samantha/i.test(voice.name)
      );

      const nonSamantha = available.find(
        (voice) => !/samantha/i.test(voice.name)
      );

      const selected =
        savedVoice ||
        googleUs ||
        googleAmerican ||
        preferredAmerican ||
        available.find(
          (voice) => voice.default && !/samantha/i.test(voice.name)
        ) ||
        nonSamantha ||
        available[0];

      setVoices(available.filter(
        (voice) =>
          !/samantha/i.test(voice.name) ||
          !available.some((candidate) => !/samantha/i.test(candidate.name))
      ));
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

export function EnglishVoiceSelector() {
  return null;
}
