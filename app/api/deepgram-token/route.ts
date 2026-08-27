import { env } from "cloudflare:workers";

const TOKEN_URL = "https://api.deepgram.com/v1/auth/grant";

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  return origin === url.origin || (url.hostname === "localhost" && origin.startsWith("http://localhost"));
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) {
    return new Response("Voice request rejected.", { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  const apiKey = env.DEEPGRAM_API_KEY?.trim();
  if (!apiKey) {
    return new Response("Voice assistant is not configured yet.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { Authorization: `Token ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl_seconds: 30 }),
    });
    const responseText = await response.text();

    if (!response.ok) {
      console.error("Deepgram grant failed:", response.status, responseText);
      throw new Error("Deepgram token grant failed");
    }

    const payload = JSON.parse(responseText) as { access_token?: unknown };

    if (typeof payload.access_token !== "string") {
      console.error("Deepgram response missing access_token:", responseText);
      throw new Error("Deepgram response missing token");
    }

    return new Response(payload.access_token, {
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch {
    return new Response("Voice assistant is temporarily unavailable.", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
