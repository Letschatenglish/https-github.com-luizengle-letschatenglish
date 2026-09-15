import { env } from "cloudflare:workers";

const SPEAK_URL =
  "https://api.deepgram.com/v1/speak?model=aura-2-thalia-en&speed=0.9";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: string };
    const text =
      typeof body.text === "string" ? body.text.trim() : "";

    if (!text || text.length > 160) {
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

    const response = await fetch(SPEAK_URL, {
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
