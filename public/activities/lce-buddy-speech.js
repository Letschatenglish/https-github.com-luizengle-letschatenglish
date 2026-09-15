(function () {
  const VOICE_ID = "db6b0ed5-d5d3-463d-ae85-518a07d3c2b4";

  let modulePromise = null;
  let session = null;
  let player = null;
  let connectPromise = null;

  function loadLibrary() {
    if (!modulePromise) {
      modulePromise = import(
        "/activities/deepgram-agents.bundle.js"
      );
    }
    return modulePromise;
  }

  async function connect() {
    if (session && session.state === "connected") return session;
    if (connectPromise) return connectPromise;

    connectPromise = (async function () {
      const { AgentSession, AgentPlayer } = await loadLibrary();

      const response = await fetch("/api/deepgram-token", {
        method: "POST",
        cache: "no-store"
      });

      const token = await response.text();

      if (!response.ok) {
        throw new Error(token || "LCE Buddy connection failed.");
      }

      player = new AgentPlayer({ sampleRate: 24000 });

      session = new AgentSession({
        auth: {
          tokenFactory: async function () {
            return token;
          }
        },

        agent: {
          listen: {
            provider: {
              type: "deepgram",
              version: "v2",
              model: "flux-general-multi"
            }
          },

          think: {
            provider: {
              type: "google",
              model: "gemini-3.1-flash-lite"
            },
            prompt:
              "You are LCE Buddy. For these learning activities, only speak injected activity text exactly as supplied."
          },

          speak: {
            provider: {
              type: "cartesia",
              model_id: "sonic-2",
              language: "en",
              voice: {
                mode: "id",
                id: VOICE_ID
              },
              speed: "normal"
            }
          }
        },

        audio: {
          input: {
            encoding: "linear16",
            sampleRate: 48000
          },
          output: {
            encoding: "linear16",
            sampleRate: 24000
          }
        },

        tags: [
          "lets-chat-english",
          "standalone-activity-speech"
        ]
      });

      session.on("audio", function (chunk) {
        player.queue(chunk);
      });

      const readyPromise = new Promise(function (resolve, reject) {
        let finished = false;

        const timer = setTimeout(function () {
          if (finished) return;
          finished = true;
          reject(new Error("LCE Buddy settings timed out."));
        }, 15000);

        session.on("settings-applied", function () {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          console.log("LCE Buddy is ready.");
          resolve();
        });

        session.on("sdk-error", function (error) {
          console.error("LCE Buddy SDK error:", error);
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          reject(error instanceof Error ? error : new Error(String(error)));
        });

        session.on("error", function (error) {
          console.error("LCE Buddy agent error:", error);
        });
      });

      await session.connect();
      await readyPromise;

      return session;
    })();

    try {
      return await connectPromise;
    } finally {
      connectPromise = null;
    }
  }

  async function speak(text) {
    const clean = String(text || "").trim();
    if (!clean) return;

    const currentSession = await connect();

    if (player) {
      player.interrupt();
    }

    currentSession.injectAgentMessage(clean);
  }

  function cancel() {
    if (player) {
      player.interrupt();
    }
  }

  window.LCEBuddySpeech = {
    speak,
    cancel,
    connect
  };
})();
