const $ = (id) => document.getElementById(id);

const state = {
  sessionId: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
  profile: {
    destination: "",
    tripType: "Vacation",
    level: "B1",
    traveler: "",
    specialNeeds: "",
    mode: "Full Trip"
  },
  history: [],
  scene: null,
  answer: "",
  busy: false,
  totalScenes: 8
};

let recorder = null;
let stream = null;
let recognition = null;
let audioURL = "";
let recordLimit = null;

function esc(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stopMedia() {
  if (recordLimit) clearTimeout(recordLimit);
  recordLimit = null;

  try {
    recognition?.stop();
  } catch {}

  recognition = null;

  if (recorder?.state === "recording") {
    try {
      recorder.stop();
    } catch {}
  }

  recorder = null;

  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }
}

function notify(message, error = false) {
  const box = $("status");
  if (!box) return;
  box.textContent = message;
  box.className = error ? "travel-status travel-error" : "travel-status";
}

function renderSetup() {
  stopMedia();

  document.getElementById("app").innerHTML = `
    <section class="travel-sim">
      <div class="travel-hero">
        <p class="travel-eyebrow">🌍 REAL-LIFE ENGLISH SIMULATOR</p>
        <h1>Travel English <em>Trip Simulator</em></h1>
        <p>
          Take a complete trip in English. Talk to airline staff, immigration,
          hotel receptionists, waiters, taxi drivers, pharmacists, police,
          rental-car employees and more. Unexpected problems can happen at any time.
        </p>
      </div>

      <section class="travel-panel travel-setup">
        <h2>Plan your trip</h2>

        <div class="travel-form-grid">
          <label>
            Destination
            <input id="destination" maxlength="120"
              placeholder="Example: New York, London, Tokyo, Paris">
          </label>

          <label>
            Trip type
            <select id="tripType">
              <option>Vacation</option>
              <option>Business trip</option>
              <option>Family visit</option>
              <option>Study trip</option>
              <option>Backpacking</option>
              <option>Road trip</option>
              <option>Cruise</option>
              <option>International conference</option>
            </select>
          </label>

          <label>
            English level
            <select id="level">
              <option>A2</option>
              <option selected>B1</option>
              <option>B2</option>
              <option>C1</option>
            </select>
          </label>

          <label>
            Simulator mode
            <select id="mode">
              <option>Full Trip</option>
              <option>Quick Scenario</option>
              <option>Travel Problems</option>
            </select>
          </label>

          <label>
            Traveler details
            <input id="traveler" maxlength="160"
              placeholder="Example: traveling alone, couple, family with children">
          </label>

          <label>
            Important travel details
            <input id="specialNeeds" maxlength="500"
              placeholder="Example: vegetarian, wheelchair, checked luggage, rental car">
          </label>
        </div>

        <div class="travel-possibilities">
          <h3>What can happen?</h3>
          <div class="travel-chip-grid">
            <span>✈️ Airport</span>
            <span>🛂 Immigration</span>
            <span>🧳 Lost luggage</span>
            <span>🏨 Hotel</span>
            <span>🍽️ Restaurant</span>
            <span>🚕 Taxi</span>
            <span>🚆 Trains</span>
            <span>🚗 Rental car</span>
            <span>💳 Payment problems</span>
            <span>🛍️ Shopping</span>
            <span>🗺️ Directions</span>
            <span>💊 Pharmacy</span>
            <span>🏥 Medical help</span>
            <span>👮 Police</span>
            <span>📱 Lost phone</span>
            <span>📘 Lost passport</span>
            <span>🌧️ Weather trouble</span>
            <span>❌ Cancellations</span>
          </div>
        </div>

        <div class="travel-actions">
          <button id="startTrip" class="travel-primary">Start my trip →</button>
          <a class="travel-secondary-link" href="/learning-hubs/">All learning hubs</a>
        </div>

        <p id="status" class="travel-status" role="status"></p>
      </section>
    </section>
  `;

  $("startTrip").onclick = startTrip;
}

async function startTrip() {
  state.profile.destination = $("destination").value.trim() || "an international destination";
  state.profile.tripType = $("tripType").value;
  state.profile.level = $("level").value;
  state.profile.mode = $("mode").value;
  state.profile.traveler = $("traveler").value.trim();
  state.profile.specialNeeds = $("specialNeeds").value.trim();

  state.totalScenes = state.profile.mode === "Quick Scenario" ? 3 : state.profile.mode === "Travel Problems" ? 12 : 8;
  state.history = [];
  state.scene = null;
  state.answer = "";

  await loadScene();
}

async function loadScene() {
  if (state.busy) return;

  state.busy = true;

  document.getElementById("app").innerHTML = `
    <section class="travel-sim">
      <section class="travel-panel travel-loading">
        <div class="travel-plane">✈️</div>
        <h2>Preparing your next travel situation…</h2>
        <p>LCE Buddy is building a realistic situation based on your trip.</p>
        <p id="status" class="travel-status">Please wait a moment.</p>
      </section>
    </section>
  `;

  try {
    const response = await fetch("/api/travel-simulator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "scene",
        sessionId: state.sessionId,
        profile: state.profile,
        history: state.history
      })
    });

    const data = await response.json();

    if (!response.ok || !data.scene) {
      throw new Error(data.error || "The next travel scene could not load.");
    }

    state.scene = data.scene;
    state.answer = "";
    renderScene();
  } catch (error) {
    document.getElementById("app").innerHTML = `
      <section class="travel-sim">
        <section class="travel-panel">
          <h2>We couldn't prepare this scene.</h2>
          <p>${esc(error instanceof Error ? error.message : "Please retry.")}</p>
          <div class="travel-actions">
            <button id="retryScene" class="travel-primary">Retry</button>
            <button id="restartTrip" class="travel-secondary">Start over</button>
          </div>
        </section>
      </section>
    `;

    $("retryScene").onclick = loadScene;
    $("restartTrip").onclick = renderSetup;
  } finally {
    state.busy = false;
  }
}

function renderScene() {
  stopMedia();

  const scene = state.scene;
  const sceneNumber = state.history.length + 1;
  const progress = Math.round((state.history.length / state.totalScenes) * 100);

  document.getElementById("app").innerHTML = `
    <section class="travel-sim">
      <div class="travel-trip-bar">
        <div>
          <strong>✈️ ${esc(state.profile.destination)}</strong>
          <span>${esc(state.profile.tripType)} · ${esc(state.profile.level)}</span>
        </div>
        <div class="travel-progress-label">
          Situation ${sceneNumber} of ${state.totalScenes}
        </div>
      </div>

      <div class="travel-progress">
        <span style="width:${progress}%"></span>
      </div>

      <section class="travel-panel travel-scene">
        <div class="travel-scene-heading">
          <div>
            <p class="travel-eyebrow">${esc(scene.stage)}</p>
            <h1>${esc(scene.location)}</h1>
          </div>
          <div class="travel-character">
            <span>🗣️</span>
            <div>
              <strong>${esc(scene.character)}</strong>
              <small>${esc(scene.characterRole)}</small>
            </div>
          </div>
        </div>

        <div class="travel-situation">
          <h3>What is happening</h3>
          <p>${esc(scene.situation)}</p>
        </div>

        ${scene.problem ? `
          <div class="travel-problem">
            <strong>⚠️ Travel problem</strong>
            <p>${esc(scene.problem)}</p>
          </div>
        ` : ""}

        <div class="travel-dialogue">
          <span class="travel-avatar">💬</span>
          <div>
            <small>${esc(scene.character)}</small>
            <p>${esc(scene.message)}</p>
          </div>
        </div>

        <div class="travel-task">
          <h3>Your task</h3>
          <p>${esc(scene.task)}</p>
        </div>

        ${scene.vocabulary?.length ? `
          <details class="travel-vocab">
            <summary>Need help? Show useful vocabulary</summary>
            <div>
              ${scene.vocabulary.map(item => `
                <p><strong>${esc(item.word)}</strong> · ${esc(item.meaning)}</p>
              `).join("")}
            </div>
          </details>
        ` : ""}

        <div class="travel-voice-zone">
          <p class="travel-voice-label">Your turn</p>
          <button id="recordAnswer" class="travel-mic-button" type="button">
            <span>🎙️</span>
            <strong>Tap to speak</strong>
            <small>Answer naturally in English</small>
          </button>

          <button id="hearCharacter" class="travel-replay-button" type="button">
            🔊 Hear the person again
          </button>

          <div id="playback"></div>
          <textarea id="answer" hidden aria-hidden="true"></textarea>
          <p id="voiceTranscript" class="travel-live-transcript"></p>
        </div>

        <p id="status" class="travel-status" role="status">
          Listen to the person, then tap the microphone and answer aloud.
        </p>
      </section>
    </section>
  `;

  $("hearCharacter").onclick = () => speak(scene.message);
  $("recordAnswer").onclick = recordAnswer;

  window.LCEVoice?.preload?.(scene.message, { rate: 0.95 });

  setTimeout(() => {
    speak(scene.message);
  }, 450);
}

function speak(text) {
  stopMedia();

  if (window.LCEVoice?.speak) {
    void window.LCEVoice.speak(text, { rate: 0.95 });
    return;
  }

  if (!window.speechSynthesis) {
    notify("Audio playback is unavailable in this browser.", true);
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.95;

  if (window.LCEVoice) window.LCEVoice.apply?.(utterance);

  utterance.onerror = () =>
    notify("Audio playback failed. You can continue using the text.", true);

  speechSynthesis.speak(utterance);
}

let activityDelayMs = 650;

fetch("/api/admin-command", { cache: "no-store" })
  .then((response) => response.ok ? response.json() : null)
  .then((data) => {
    const value = Number(data?.settings?.activityDelayMs);
    if (Number.isInteger(value) && value >= 0 && value <= 10000) {
      activityDelayMs = value;
    }
  })
  .catch(() => {});

async function recordAnswer() {
  if (recorder?.state === "recording") {
    stopMedia();

    if ($("recordAnswer")) {
      $("recordAnswer").innerHTML =
        "<span>⏳</span><strong>Sending your answer…</strong><small>Please wait</small>";
      $("recordAnswer").disabled = true;
    }

    setTimeout(() => submitAnswer(), activityDelayMs);
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    notify("Recording is unavailable in this browser. You can type your response.", true);
    return;
  }

  try {
    window.speechSynthesis?.cancel();

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const chunks = [];
    recorder = new MediaRecorder(stream);

    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };

    recorder.onstop = () => {
      if (audioURL) URL.revokeObjectURL(audioURL);

      audioURL = URL.createObjectURL(
        new Blob(chunks, { type: recorder?.mimeType || "audio/webm" })
      );

      if ($("playback")) {
        $("playback").innerHTML = `<audio controls class="travel-audio"></audio>`;
        $("playback").querySelector("audio").src = audioURL;
      }

      if ($("recordAnswer") && !state.busy) {
        $("recordAnswer").innerHTML =
          "<span>🎙️</span><strong>Tap to speak</strong><small>Answer naturally in English</small>";
        $("recordAnswer").disabled = false;
      }
    };

    recorder.start();

    $("recordAnswer").innerHTML =
      "<span>⏹</span><strong>Stop & send</strong><small>Tap when you finish speaking</small>";

    $("recordAnswer").classList.add("travel-mic-listening");
    notify("Listening… speak naturally.");

    recordLimit = setTimeout(stopMedia, 180000);

    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (Speech) {
      recognition = new Speech();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        if (!$("answer")) return;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (!event.results[i].isFinal) continue;

          const transcript = event.results[i][0].transcript.trim();

          if (transcript) {
            state.answer += (state.answer ? " " : "") + transcript;
            $("answer").value = state.answer;

            if ($("voiceTranscript")) {
              $("voiceTranscript").textContent = "I heard: “" + state.answer + "”";
            }
          }
        }
      };

      recognition.onerror = () => {
        notify("Dictation stopped, but your audio recording can continue.");
      };

      try {
        recognition.start();
      } catch {}
    } else {
      notify("Recording started. Automatic dictation is unavailable in this browser.");
    }
  } catch {
    stopMedia();
    notify("Microphone access failed. You can type your response instead.", true);
  }
}

async function submitAnswer() {
  const answer = state.answer.trim();

  if (!answer) {
    if ($("recordAnswer")) {
      $("recordAnswer").disabled = false;
      $("recordAnswer").classList.remove("travel-mic-listening");
      $("recordAnswer").innerHTML =
        "<span>🎙️</span><strong>Try speaking again</strong><small>I did not hear enough to send</small>";
    }

    notify("I couldn't hear your answer clearly. Tap the microphone and try again.", true);
    return;
  }

  stopMedia();

  state.history.push({
    stage: state.scene.stage,
    character: state.scene.character,
    situation: [
      state.scene.situation,
      state.scene.problem ? `Problem: ${state.scene.problem}` : "",
      `${state.scene.character}: ${state.scene.message}`
    ].filter(Boolean).join("\n"),
    learner: answer
  });

  if (state.history.length >= state.totalScenes) {
    await finishTrip();
    return;
  }

  await loadScene();
}

async function finishTrip() {
  document.getElementById("app").innerHTML = `
    <section class="travel-sim">
      <section class="travel-panel travel-loading">
        <div class="travel-plane">🌍</div>
        <h2>Your trip is complete.</h2>
        <p>LCE Buddy is reviewing how you communicated throughout the journey.</p>
        <p id="status" class="travel-status">Preparing your travel report…</p>
      </section>
    </section>
  `;

  try {
    const response = await fetch("/api/travel-simulator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "report",
        sessionId: state.sessionId,
        profile: state.profile,
        history: state.history
      })
    });

    const data = await response.json();

    if (!response.ok || !data.report) {
      throw new Error(data.error || "Your travel report could not be created.");
    }

    renderReport(data.report, data.accountSaved);
  } catch (error) {
    document.getElementById("app").innerHTML = `
      <section class="travel-sim">
        <section class="travel-panel">
          <h2>Your trip responses are still here.</h2>
          <p>${esc(error instanceof Error ? error.message : "The report could not load.")}</p>
          <div class="travel-actions">
            <button id="retryReport" class="travel-primary">Retry report</button>
            <button id="newTrip" class="travel-secondary">Start another trip</button>
          </div>
        </section>
      </section>
    `;

    $("retryReport").onclick = finishTrip;
    $("newTrip").onclick = renderSetup;
  }
}

function scoreCard(icon, label, score) {
  return `
    <article>
      <span>${icon}</span>
      <strong>${Number(score) || 0}</strong>
      <small>${esc(label)}</small>
    </article>
  `;
}

function renderReport(report, accountSaved) {
  document.getElementById("app").innerHTML = `
    <section class="travel-sim">
      <div class="travel-hero travel-report-hero">
        <p class="travel-eyebrow">🏁 TRIP COMPLETE</p>
        <h1>Your Travel English <em>Report</em></h1>
        <p>${esc(report.summary)}</p>
      </div>

      <div class="travel-report-scores">
        ${scoreCard("🗣️", "Communication", report.communicationScore)}
        ${scoreCard("🧩", "Problem solving", report.problemSolvingScore)}
        ${scoreCard("📚", "Vocabulary", report.vocabularyScore)}
        ${scoreCard("✍️", "Grammar", report.grammarScore)}
        ${scoreCard("💪", "Confidence", report.confidenceScore)}
      </div>

      <section class="travel-panel">
        <h2>Trip outcome</h2>
        <p>${esc(report.tripOutcome)}</p>

        <div class="travel-report-grid">
          <div>
            <h3>✅ What you did well</h3>
            <ul>${(report.strengths || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>

          <div>
            <h3>🎯 What to improve</h3>
            <ul>${(report.weakAreas || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>
        </div>

        ${(report.languageCorrections || []).length ? `
          <h3>Language corrections</h3>
          <div class="travel-corrections">
            ${report.languageCorrections.map(item => `
              <article>
                <p><strong>You said:</strong> ${esc(item.original)}</p>
                <p><strong>Natural English:</strong> ${esc(item.improved)}</p>
                <small>${esc(item.explanation)}</small>
              </article>
            `).join("")}
          </div>
        ` : ""}

        <div class="travel-report-grid">
          <div>
            <h3>💬 Useful travel phrases</h3>
            <ul>${(report.usefulPhrases || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>

          <div>
            <h3>📈 Recommended practice</h3>
            <ul>${(report.recommendedPractice || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
          </div>
        </div>

        <p class="travel-save-note">
          ${accountSaved
            ? "✓ This completed trip was saved to your account progress."
            : "Sign in to save completed simulator results to your account progress."}
        </p>

        <div class="travel-actions">
          <button id="anotherTrip" class="travel-primary">Start another trip →</button>
          <a class="travel-secondary-link" href="/my-progress">My Progress</a>
          <a class="travel-secondary-link" href="/learning-hubs/">All learning hubs</a>
        </div>
      </section>
    </section>
  `;

  $("anotherTrip").onclick = () => {
    state.sessionId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    renderSetup();
  };
}

window.addEventListener("pagehide", stopMedia);

renderSetup();
