(function () {
  "use strict";
  var KEY = "lcePreferredEnglishVoiceV2";
  var LEGACY_KEY = "lcePronunciationVoiceV1";
  var voices = [];
  var selectedUri = "";
  var mounts = [];
  var nativeSpeak = ("speechSynthesis" in window) ? window.speechSynthesis.speak.bind(window.speechSynthesis) : null;
  var nativeCancel = ("speechSynthesis" in window) ? window.speechSynthesis.cancel.bind(window.speechSynthesis) : null;

  function readSaved() {
    try { return localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || ""; } catch (error) { return ""; }
  }

  function save(value) {
    selectedUri = value;
    try { localStorage.setItem(KEY, value); } catch (error) { /* storage unavailable */ }
    mounts.forEach(function (mount) { mount.select.value = value; });
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    var english = window.speechSynthesis.getVoices().filter(function (voice) { return voice.lang.toLowerCase().indexOf("en") === 0; });
    var american = english.filter(function (voice) { return /^en[-_]us$/i.test(voice.lang); });
    voices = american.length ? american : english;
    var saved = readSaved();

    var google = voices.find(function (voice) {
      return /google us english/i.test(voice.name) ||
        (/google/i.test(voice.name) && /^en-us$/i.test(voice.lang));
    });

    var savedVoice = voices.find(function (voice) {
      return voice.voiceURI === saved && !/samantha/i.test(voice.name);
    });

    var americanNonSamantha = voices.find(function (voice) {
      return /^en-us$/i.test(voice.lang) && !/samantha/i.test(voice.name);
    });

    var preferredNonSamantha = voices.find(function (voice) {
      return /microsoft (aria|jenny)|ava|zira|alex/i.test(voice.name) &&
        !/samantha/i.test(voice.name);
    });

    var selected =
      google ||
      savedVoice ||
      preferredNonSamantha ||
      americanNonSamantha ||
      voices.find(function (voice) {
        return voice.default && !/samantha/i.test(voice.name);
      }) ||
      voices.find(function (voice) {
        return !/samantha/i.test(voice.name);
      }) ||
      voices[0];
    selectedUri = selected ? selected.voiceURI : "";
    if (selected) save(selectedUri);
    mounts.forEach(populate);
  }

  function populate(mount) {
    mount.select.innerHTML = "";
    if (!voices.length) {
      var fallback = document.createElement("option");
      fallback.value = "";
      fallback.textContent = "Browser default (U.S. English)";
      mount.select.appendChild(fallback);
      mount.select.disabled = true;
      return;
    }
    voices.forEach(function (voice) {
      var option = document.createElement("option");
      option.value = voice.voiceURI;
      option.textContent = voice.name + " (" + voice.lang + ")";
      mount.select.appendChild(option);
    });
    mount.select.disabled = false;
    mount.select.value = selectedUri;
  }

  function mount(id) {
    var host = document.getElementById(id);
    if (!host || host.dataset.voiceReady) return;
    host.dataset.voiceReady = "true";
    host.className = (host.className ? host.className + " " : "") + "lce-voice-settings";
    host.style.display = "none";
    var label = document.createElement("label");
    var select = document.createElement("select");
    select.id = id + "-select";
    label.htmlFor = select.id;
    label.innerHTML = "<strong>Computer voice</strong><span>Choose the American-English model you prefer.</span>";
    select.setAttribute("aria-label", "Computer voice");
    select.addEventListener("change", function () { save(select.value); });
    host.appendChild(label);
    host.appendChild(select);
    var record = { host: host, select: select };
    mounts.push(record);
    populate(record);
    loadVoices();
  }

  function apply(utterance) {
    var selected = voices.find(function (voice) { return voice.voiceURI === selectedUri; });
    if (selected) utterance.voice = selected;
    utterance.lang = selected ? selected.lang : "en-US";
    return utterance;
  }

  var style = document.createElement("style");
  style.textContent = ".lce-voice-settings{display:grid;grid-template-columns:minmax(150px,.8fr) minmax(220px,1.2fr);gap:12px;align-items:center;margin:14px 0;padding:13px 15px;border:1px solid #dce4ed;border-radius:12px;background:#f4f7fb}.lce-voice-settings label{display:grid;gap:2px;margin:0;color:#061f55}.lce-voice-settings label span{color:#66788b;font-size:.78rem;font-weight:600}.lce-voice-settings select{width:100%;min-height:44px;padding:8px 10px;border:2px solid #c8d4e3;border-radius:9px;background:#fff;color:#17324d;font:inherit}.lce-voice-settings select:focus-visible{outline:3px solid #ffcb16;outline-offset:2px}@media(max-width:620px){.lce-voice-settings{grid-template-columns:1fr}}";
  document.head.appendChild(style);

  var activeAudio = null;
  var speechRequest = 0;
  var audioCache = new Map();

  function audioKey(text, options) {
    options = options || {};
    var speed = Number(options.speed || options.rate || 0.9);
    return JSON.stringify([text, speed, options.voice || ""]);
  }

  function getAudioBlob(text, options) {
    options = options || {};
    var speed = Number(options.speed || options.rate || 0.9);
    var key = audioKey(text, options);

    if (!audioCache.has(key)) {
      var promise = fetch("/api/pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, speed: speed, voice: options.voice })
      }).then(function (response) {
        if (!response.ok) throw new Error("Thalia unavailable");
        return response.blob();
      }).catch(function (error) {
        audioCache.delete(key);
        throw error;
      });

      audioCache.set(key, promise);
    }

    return audioCache.get(key);
  }

  function preload(text, options) {
    if (!text) return;
    getAudioBlob(text, options).catch(function () {});
  }

  function cancel() {
    speechRequest++;
    if (activeAudio) {
      try { activeAudio.pause(); } catch (e) {}
      activeAudio = null;
    }
    if (nativeCancel) nativeCancel();
  }

  async function speak(text, options) {
    options = options || {};
    var speed = Number(options.speed || options.rate || 0.9);
    cancel();
    var request = speechRequest;

    try {
      var blob = await getAudioBlob(text, options);
      if (request !== speechRequest) return null;
      var url = URL.createObjectURL(blob);
      var audio = new Audio(url);
      // Opt-in child character effect; adult and legacy activity playback is unchanged.
      if (options.childStyle === true) {
        audio.preservesPitch = false;
        if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = false;
        audio.playbackRate = 1.18;
      }
      activeAudio = audio;

      audio.addEventListener("ended", function () {
        URL.revokeObjectURL(url);
        if (activeAudio === audio) activeAudio = null;
      }, { once: true });

      audio.addEventListener("error", function () {
        URL.revokeObjectURL(url);
        if (activeAudio === audio) activeAudio = null;
      }, { once: true });

      await audio.play();
      return audio;
    } catch (error) {
      if (request !== speechRequest || options.noFallback) return null;
      if (!("speechSynthesis" in window)) return null;

      if (nativeCancel) nativeCancel();

      var utterance = new SpeechSynthesisUtterance(text);
      apply(utterance);
      utterance.rate = speed;

      if (nativeSpeak) nativeSpeak(utterance);
      return utterance;
    }
  }

  function speakBrowser(text, options) {
    options = options || {};
    if (!nativeSpeak || !("speechSynthesis" in window)) return null;
    if (nativeCancel) nativeCancel();
    var utterance = new SpeechSynthesisUtterance(text);
    apply(utterance);
    if (options.voice) utterance.voice = options.voice;
    utterance.rate = Number(options.speed || options.rate || 0.9);
    nativeSpeak(utterance);
    return utterance;
  }

  function installLegacyBridge() {
    if (!("speechSynthesis" in window) || !nativeSpeak) return;
    if (window.speechSynthesis.__lceThaliaBridge) return;

    window.speechSynthesis.__lceThaliaBridge = true;
    window.speechSynthesis.cancel = cancel;

    window.speechSynthesis.speak = function (utterance) {
      if (!utterance || !utterance.text) {
        return nativeSpeak(utterance);
      }

      var rate = Number(utterance.rate || 0.9);

      speak(utterance.text, { rate: rate }).then(function (result) {
        if (result instanceof Audio) {
          result.addEventListener("ended", function () {
            if (typeof utterance.onend === "function") {
              utterance.onend(new Event("end"));
            }
          }, { once: true });

          result.addEventListener("error", function () {
            if (typeof utterance.onerror === "function") {
              utterance.onerror(new Event("error"));
            }
          }, { once: true });
        }
      });
    };
  }

  window.LCEVoice = { mount: mount, apply: apply, speak: speak, preload: preload, speakBrowser: speakBrowser, cancel: cancel, installLegacyBridge: installLegacyBridge, key: KEY };
  installLegacyBridge();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    loadVoices();
  }
})();
