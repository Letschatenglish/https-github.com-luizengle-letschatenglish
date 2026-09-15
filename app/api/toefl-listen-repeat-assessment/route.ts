import { env } from "cloudflare:workers";

const LISTEN_URL =
  "https://api.deepgram.com/v1/listen?model=nova-3&language=en-US&smart_format=true&punctuate=true&utterances=true";

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  return origin === url.origin;
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) {
    return Response.json(
      { error: "Assessment request rejected." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const apiKey = env.DEEPGRAM_API_KEY?.trim()
    .replace(/^(["'])(.*)\1$/, "$2")
    .replace(/^Token\s+/i, "");

  if (!apiKey) {
    return Response.json(
      { error: "Speech assessment is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const form = await request.formData();
  const audio = form.get("audio");

  if (!(audio instanceof File) || audio.size === 0) {
    return Response.json(
      { error: "No recording received." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (audio.size > 8_000_000) {
    return Response.json(
      { error: "Recording is too large." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const response = await fetch(LISTEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": audio.type || "audio/webm",
      },
      body: await audio.arrayBuffer(),
      signal: AbortSignal.timeout(20_000),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Deepgram TOEFL assessment failed:", response.status);
      return Response.json(
        { error: "Speech assessment is temporarily unavailable." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const alternative = data?.results?.channels?.[0]?.alternatives?.[0];

    return Response.json(
      {
        transcript: alternative?.transcript || "",
        confidence:
          typeof alternative?.confidence === "number"
            ? alternative.confidence
            : null,
        words: Array.isArray(alternative?.words)
          ? alternative.words.map((word: any) => ({
              word: word.word,
              confidence: word.confidence,
              start: word.start,
              end: word.end,
            }))
          : [],
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("TOEFL Listen & Repeat assessment error:", error);
    return Response.json(
      { error: "Speech assessment is temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
