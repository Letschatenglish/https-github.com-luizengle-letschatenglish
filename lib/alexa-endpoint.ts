import { handleAlexaRequest, type AlexaEnvelope } from "./alexa-skill.ts";
import { verifyAlexaRequest } from "./alexa-request-verifier.ts";

const MAX_REQUEST_BYTES = 100_000;
const ALEXA_REQUEST_ID = /^amzn1\.echo-api\.request\.[A-Za-z0-9-]+$/;

type AlexaVerifier = (rawBody: string, headers: Headers) => Promise<void>;

function rejection(status = 400) {
  return new Response("Alexa request rejected.", {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export async function processAlexaPost(
  request: Request,
  expectedSkillId: string | undefined,
  verifier: AlexaVerifier = verifyAlexaRequest,
) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_REQUEST_BYTES) return new Response("Request too large.", { status: 413 });

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) return rejection(415);

  const rawBody = await request.text();
  if (!rawBody || new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) return rejection();

  try {
    await verifier(rawBody, request.headers);
    const envelope = JSON.parse(rawBody) as AlexaEnvelope;
    const requestId = envelope.request?.requestId ?? "";
    if (!envelope.request?.type || !ALEXA_REQUEST_ID.test(requestId)) return rejection();

    const configuredSkillId = expectedSkillId?.trim();
    if (!configuredSkillId) {
      return new Response("Alexa integration is not configured.", {
        status: 503,
        headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
      });
    }

    const applicationIds = [
      envelope.context?.System?.application?.applicationId,
      envelope.session?.application?.applicationId,
    ].filter((value): value is string => Boolean(value));
    if (!applicationIds.length || applicationIds.some((value) => value !== configuredSkillId)) return rejection(403);

    return Response.json(handleAlexaRequest(envelope), {
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    console.warn("Alexa request rejected:", error instanceof Error ? error.message : "verification failed");
    return rejection();
  }
}
