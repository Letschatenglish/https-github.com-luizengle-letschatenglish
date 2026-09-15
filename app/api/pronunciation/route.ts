import { env } from "cloudflare:workers";

const SPEAK_URL = "https://api.deepgram.com/v1/speak";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: string; speed?: number; voice?: string };
    const text =
      typeof body.text === "string" ? body.text.trim() : "";

    const requestedSpeed =
      typeof body.speed === "number" && Number.isFinite(body.speed)
        ? body.speed
        : 0.9;

    const speed = Math.min(1.5, Math.max(0.7, requestedSpeed));

    const allowedVoices = new Set([
      "aura-2-thalia-en",
      "aura-2-apollo-en",
      "aura-2-draco-en",
      "aura-2-pandora-en",
      "aura-2-theia-en",
      "aura-2-amalthea-en",
    ]);

    const requestedVoice = typeof body.voice === "string" ? body.voice : "";
    const voice = allowedVoices.has(requestedVoice)
      ? requestedVoice
      : "aura-2-thalia-en";

    const speakUrl =
      SPEAK_URL +
      "?model=" + voice + "&speed=" +
      encodeURIComponent(String(speed));

    if (!text || text.length > 2000) {
      return Response.json(
        { ok: false, error: "Invalid pronunciation text." },
        { status: 400 },
      );
    }

    const apiKey = env.DEEPGRAM_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        { ok: false, error: "Pronunciation is temporarily unavailable." },
        { status: 503 },
      );
    }

    const response = await fetch(speakUrl, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      console.error(
        "Deepgram pronunciation failed:",
        response.status,
        await response.text(),
      );

      return Response.json(
        { ok: false, error: "Pronunciation is temporarily unavailable." },
        { status: 502 },
      );
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type":
          response.headers.get("content-type") || "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("pronunciation error", error);

    return Response.json(
      { ok: false, error: "Pronunciation is temporarily unavailable." },
      { status: 500 },
    );
  }
}
