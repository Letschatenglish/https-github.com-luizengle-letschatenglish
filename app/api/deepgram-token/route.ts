import { env } from "cloudflare:workers";

const TOKEN_URL = "https://api.deepgram.com/v1/auth/grant";

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  return origin === url.origin;
}

export async function POST(request: Request) {
  if (!allowedOrigin(request)) {
    return new Response("Voice request rejected.", { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  // Accept surrounding whitespace/quotes from dashboard pastes, and a copied
  // Token header. Never treat a short-lived Bearer token as the server API key.
  const apiKey = env.DEEPGRAM_API_KEY?.trim()
    .replace(/^(["'])(.*)\1$/, "$2")
    .replace(/^Token\s+/i, "").trim();
  if (!apiKey || /\s/.test(apiKey) || apiKey.split(".").length === 3) {
    return new Response("Voice assistant is not configured yet.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { Authorization: `Token ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl_seconds: 60 }),
      signal: AbortSignal.timeout(10_000),
    });
    const responseText = await response.text();

    if (!response.ok) {
      console.error("Deepgram grant failed:", response.status);
      if (response.status === 401 || response.status === 403) {
        return new Response("Voice service configuration needs attention. Please try again later.", {
          status: 503, headers: { "Cache-Control": "no-store" },
        });
      }
      throw new Error("Deepgram token grant failed");
    }

    const payload = JSON.parse(responseText) as { access_token?: unknown };

    if (typeof payload.access_token !== "string" || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(payload.access_token)) {
      console.error("Deepgram response missing a valid access token");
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
