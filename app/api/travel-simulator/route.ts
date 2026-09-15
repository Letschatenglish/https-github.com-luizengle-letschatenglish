import { env } from "cloudflare:workers";
import { currentUser } from "../auth/_lib";
import { handleTravelSimulator } from "../../../lib/travel-simulator.mjs";

export async function POST(request: Request) {
  const bindings = env as typeof env & {
    IELTS_GEMINI_API_KEY?: string;
    IELTS_GEMINI_MODEL?: string;
  };

  return handleTravelSimulator(request, {
    apiKey: bindings.IELTS_GEMINI_API_KEY,
    model: bindings.IELTS_GEMINI_MODEL,

    async saveReport(result: {
      sessionId: string;
      profile: unknown;
      history: unknown[];
      report: {
        communicationScore: number;
        problemSolvingScore: number;
        vocabularyScore: number;
        grammarScore: number;
        confidenceScore: number;
      };
    }) {
      const user = await currentUser(request);
      if (!user) return false;

      const scores = [
        result.report.communicationScore,
        result.report.problemSolvingScore,
        result.report.vocabularyScore,
        result.report.grammarScore,
        result.report.confidenceScore,
      ].filter(Number.isFinite);

      const score = scores.length
        ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
        : 0;

      await env.DB.prepare(
        `INSERT INTO activity_attempts
          (id, user_id, activity_id, score, total_questions, correct_answers, metadata_json)
         VALUES (?, ?, ?, ?, 0, 0, ?)
         ON CONFLICT(id) DO UPDATE SET
           score = excluded.score,
           metadata_json = excluded.metadata_json
         WHERE activity_attempts.user_id = excluded.user_id`
      )
        .bind(
          `${user.id}:travel:${result.sessionId}`,
          user.id,
          "travel-simulator",
          score,
          JSON.stringify({
            ...result,
            assessment: "Estimated travel communication practice score",
            at: Date.now(),
          })
        )
        .run();

      return true;
    },
  });
}
