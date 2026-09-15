import { env } from 'cloudflare:workers';
import { currentUser } from '../auth/_lib';
import { handleProfessionalPractice } from '../../../lib/professional-practice.mjs';

export async function POST(request: Request) {
  const bindings = env as typeof env & { IELTS_GEMINI_API_KEY?: string; IELTS_GEMINI_MODEL?: string };
  return handleProfessionalPractice(request, {
    apiKey: bindings.IELTS_GEMINI_API_KEY,
    model: bindings.IELTS_GEMINI_MODEL,
    async saveReport(result: { sessionId: string; kind: string; report: { score: number | null }; profile: unknown; history: unknown[] }) {
      const user = await currentUser(request);
      if (!user) return false;
      // Subjective rubric scores must not inflate objective-question accuracy.
      await env.DB.prepare(`INSERT INTO activity_attempts
        (id, user_id, activity_id, score, total_questions, correct_answers, metadata_json)
        VALUES (?, ?, ?, ?, 0, 0, ?)
        ON CONFLICT(id) DO UPDATE SET score = excluded.score, metadata_json = excluded.metadata_json
        WHERE activity_attempts.user_id = excluded.user_id`)
        .bind(user.id + ':' + result.sessionId, user.id, 'professional-' + result.kind,
          result.report.score ?? 0, JSON.stringify({ ...result, at: Date.now(), assessment: 'Estimated practice score' })).run();
      return true;
    }
  });
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return Response.json({ reports: [], loggedIn: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    const rows = await env.DB.prepare(`SELECT metadata_json FROM activity_attempts
      WHERE user_id = ? AND activity_id IN ('professional-interview', 'professional-exam')
      ORDER BY completed_at DESC LIMIT 20`).bind(user.id).all<{ metadata_json: string }>();
    return Response.json({ reports: rows.results.map(row => JSON.parse(row.metadata_json)), loggedIn: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Account reports are temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
