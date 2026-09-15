import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";

const COURSE_ID = "english-from-zero-part-2";

type CourseState = {
  completed: number[];
  scores: Record<string, number>;
  speaking: number[];
  voiceTest: {
    introduction: number;
    questions: number;
    overall: number;
    completed: boolean;
  };
  updatedAt: number;
};

function integer(value: unknown, max: number) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(max, Math.trunc(number))) : 0;
}

function units(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.map((item) => integer(item, 10)).filter((item) => item >= 1 && item <= 10))].sort((a, b) => a - b)
    : [];
}

function normalizeState(value: unknown): CourseState {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const rawScores = raw.scores && typeof raw.scores === "object" ? raw.scores as Record<string, unknown> : {};
  const rawVoice = raw.voiceTest && typeof raw.voiceTest === "object"
    ? raw.voiceTest as Record<string, unknown>
    : {};
  const scores: Record<string, number> = {};
  for (let unit = 1; unit <= 10; unit += 1) {
    const key = `u${unit}`;
    scores[key] = integer(rawScores[key], unit === 10 ? 8 : 3);
  }
  return {
    completed: units(raw.completed),
    scores,
    speaking: units(raw.speaking),
    voiceTest: {
      introduction: integer(rawVoice.introduction, 100),
      questions: integer(rawVoice.questions, 100),
      overall: integer(rawVoice.overall, 100),
      completed: rawVoice.completed === true,
    },
    updatedAt: Math.min(integer(raw.updatedAt, Number.MAX_SAFE_INTEGER), Date.now() + 300_000),
  };
}

function mergeStates(first: CourseState, second: CourseState): CourseState {
  const scores: Record<string, number> = {};
  for (let unit = 1; unit <= 10; unit += 1) {
    const key = `u${unit}`;
    scores[key] = Math.max(first.scores[key] || 0, second.scores[key] || 0);
  }
  return {
    completed: [...new Set([...first.completed, ...second.completed])].sort((a, b) => a - b),
    scores,
    speaking: [...new Set([...first.speaking, ...second.speaking])].sort((a, b) => a - b),
    voiceTest: second.voiceTest.overall > first.voiceTest.overall ||
      (second.voiceTest.completed && !first.voiceTest.completed)
      ? second.voiceTest
      : first.voiceTest,
    updatedAt: Math.max(first.updatedAt, second.updatedAt, Date.now()),
  };
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ loggedIn: false }, 401);
    const row = await env.DB.prepare(
      `SELECT state_json, updated_at FROM beginner_course_progress
       WHERE user_id = ? AND course_id = ? LIMIT 1`,
    ).bind(user.id, COURSE_ID).first<{ state_json: string; updated_at: string }>();
    return json({
      loggedIn: true,
      username: user.username,
      hasProgress: Boolean(row),
      state: row ? normalizeState(JSON.parse(row.state_json)) : normalizeState({}),
      savedAt: row?.updated_at || null,
    }, 200, { "Cache-Control": "no-store" });
  } catch (error) {
    console.error("Beginner course progress GET failed:", error);
    return json({ error: "Course progress is temporarily unavailable." }, 503);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ loggedIn: false, error: "Log in to sync course progress." }, 401);
    const body = await request.json().catch(() => ({})) as { state?: unknown };
    const incoming = normalizeState(body.state);
    const row = await env.DB.prepare(
      `SELECT state_json FROM beginner_course_progress
       WHERE user_id = ? AND course_id = ? LIMIT 1`,
    ).bind(user.id, COURSE_ID).first<{ state_json: string }>();
    const existing = row ? normalizeState(JSON.parse(row.state_json)) : normalizeState({});
    const state = mergeStates(existing, incoming);
    await env.DB.prepare(
      `INSERT INTO beginner_course_progress (user_id, course_id, state_json, updated_at)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id, course_id) DO UPDATE SET
         state_json = excluded.state_json,
         updated_at = CURRENT_TIMESTAMP`,
    ).bind(user.id, COURSE_ID, JSON.stringify(state)).run();
    return json({ ok: true, loggedIn: true, username: user.username, state });
  } catch (error) {
    console.error("Beginner course progress PUT failed:", error);
    return json({ error: "Course progress could not be saved." }, 503);
  }
}
