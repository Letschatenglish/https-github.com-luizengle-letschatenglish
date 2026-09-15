import { env } from "cloudflare:workers";
import { handleITMeetingPractice } from "../../../lib/it-meeting-practice.mjs";

export async function POST(request: Request) {
  const bindings = env as typeof env & {
    IELTS_GEMINI_API_KEY?: string;
    IELTS_GEMINI_MODEL?: string;
  };

  return handleITMeetingPractice(request, {
    apiKey: bindings.IELTS_GEMINI_API_KEY,
    model: bindings.IELTS_GEMINI_MODEL,
  });
}
