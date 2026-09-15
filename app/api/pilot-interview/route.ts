import { env } from 'cloudflare:workers';
import { handlePilotInterview } from '../../../lib/pilot-interview.mjs';
export async function POST(request: Request) {
  const bindings = env as typeof env & { IELTS_GEMINI_API_KEY?: string; IELTS_GEMINI_MODEL?: string };
  return handlePilotInterview(request, { apiKey: bindings.IELTS_GEMINI_API_KEY, model: bindings.IELTS_GEMINI_MODEL });
}

// Save participation separately from subjective English ratings: no accuracy/points inflation.
export async function PUT(request: Request) {
  const { currentUser } = await import('../auth/_lib');
  const { limitedJSON } = await import('../../../lib/ielts-assessment.mjs');
  const headers = { 'Cache-Control': 'no-store' };
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ error: 'Origin rejected' }, { status: 403, headers });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ error: 'JSON required' }, { status: 415, headers });
  try {
    const user = await currentUser(request);
    if (!user) return Response.json({ saved: false, error: 'Sign in to record account participation.' }, { status: 401, headers });
    const b = await limitedJSON(request, 4000);
    if (!b || typeof b.id !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(b.id) || !Number.isInteger(b.responses) || b.responses < 1 || b.responses > 24) return Response.json({ error: 'Invalid session' }, { status: 400, headers });
    await env.DB.prepare(`INSERT INTO activity_attempts (id, user_id, activity_id, score, total_questions, correct_answers, metadata_json)
      VALUES (?, ?, ?, 0, 0, 0, ?) ON CONFLICT(id) DO NOTHING`)
      .bind(user.id + ':pilot:' + b.id, user.id, 'airline-pilot-interview', JSON.stringify({ title: 'Airline Pilot Interviews', responses: b.responses, assessment: 'Practice participation only', reviewUrl: '/learning-hubs/interview/pilot/#review' })).run();
    return Response.json({ saved: true }, { headers });
  } catch { return Response.json({ saved: false, error: 'Account sync unavailable; device review is retained.' }, { status: 503, headers }); }
}
