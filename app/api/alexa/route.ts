import { env } from "cloudflare:workers";
import { processAlexaPost } from "../../../lib/alexa-endpoint";

export async function POST(request: Request) {
  return processAlexaPost(request, env.ALEXA_SKILL_ID);
}
