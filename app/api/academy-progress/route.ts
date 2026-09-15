import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";

const AUDIENCES = new Set(["kids", "teen", "adult"]);
const GOALS = new Set(["conversation", "career"]);
const LEVELS = new Set(["A1", "A2", "B1", "B2", "C1"]);
const ACTIVITIES = new Set([
  "placement",
  "conversation",
  "grammar",
  "listening",
  "travel",
  "career",
  "culture",
]);

type AcademyState = {
  audience: string;
  goal: string;
  level: string;
  xp: number;
  streak: number;
  completed: string[];
  correct: number;
  answered: number;
  lastVisit: string | null;
  updatedAt: number;
};

function integer(value: unknown, max: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(max, Math.trunc(number)));
}

function normalizeState(value: unknown): AcademyState {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const audience = typeof raw.audience === "string" && AUDIENCES.has(raw.audience) ? raw.audience : "teen";
  const goal = typeof raw.goal === "string" && GOALS.has(raw.goal) ? raw.goal : "conversation";
  const level = typeof raw.level === "string" && LEVELS.has(raw.level) ? raw.level : "A1";
  const completed = Array.isArray(raw.completed)
    ? [...new Set(raw.completed.filter((item): item is string => typeof item === "string" && ACTIVITIES.has(item)))]
    : [];
  const lastVisit =
    typeof raw.lastVisit === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastVisit)
      ? raw.lastVisit
      : null;

  return {
    audience,
    goal,
    level,
    xp: integer(raw.xp, 10_000_000),
    streak: integer(raw.streak, 10_000),
    completed,
    correct: integer(raw.correct, 10_000_000),
    answered: integer(raw.answered, 10_000_000),
    lastVisit,
    updatedAt: Math.min(integer(raw.updatedAt, Number.MAX_SAFE_INTEGER), Date.now() + 300_000),
  };
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ loggedIn: false }, 401);

    const row = await env.DB.prepare(
      `SELECT state_json, updated_at
       FROM academy_progress
       WHERE user_id = ?
       LIMIT 1`,
    )
      .bind(user.id)
      .first<{ state_json: string; updated_at: string }>();

    if (!row) {
      return json({ loggedIn: true, username: user.username, hasProgress: false, state: null });
    }

    return json({
      loggedIn: true,
      username: user.username,
      hasProgress: true,
      state: normalizeState(JSON.parse(row.state_json)),
      savedAt: row.updated_at,
    });
  } catch (error) {
    console.error("Academy progress GET failed:", error);
    return json({ error: "Academy progress is temporarily unavailable." }, 503);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ loggedIn: false, error: "Log in to sync Academy progress." }, 401);

    const body = (await request.json().catch(() => ({}))) as { state?: unknown };
    const state = normalizeState(body.state);

    await env.DB.prepare(
      `INSERT INTO academy_progress (user_id, state_json, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id)
       DO UPDATE SET
         state_json = excluded.state_json,
         updated_at = CURRENT_TIMESTAMP`,
    )
      .bind(user.id, JSON.stringify(state))
      .run();

    return json({ ok: true, loggedIn: true, username: user.username, state });
  } catch (error) {
    console.error("Academy progress PUT failed:", error);
    return json({ error: "Academy progress could not be saved." }, 503);
  }
}
