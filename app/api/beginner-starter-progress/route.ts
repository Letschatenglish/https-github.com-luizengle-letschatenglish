import { env } from "cloudflare:workers";
import { currentUser, json } from "../auth/_lib";

const COURSE_ID = "english-from-zero-part-1";

type StarterState = {
  completed: boolean;
  score: number;
  ready: boolean;
  updatedAt: number;
};

function normalizeState(value: unknown): StarterState {
  const raw = value && typeof value === "object"
    ? value as Record<string, unknown>
    : {};

  const score = Math.max(
    0,
    Math.min(15, Math.trunc(Number(raw.score) || 0))
  );

  return {
    completed: raw.completed === true,
    score,
    ready: raw.ready === true && score >= 12,
    updatedAt: Math.min(
      Math.max(0, Math.trunc(Number(raw.updatedAt) || 0)),
      Date.now() + 300000
    )
  };
}

export async function GET(request: Request) {
  try {
    const user = await currentUser(request);
    if (!user) return json({ loggedIn: false }, 401);

    const row = await env.DB.prepare(
      `SELECT state_json, updated_at
       FROM beginner_course_progress
       WHERE user_id = ? AND course_id = ?
       LIMIT 1`
    ).bind(user.id, COURSE_ID).first<{
      state_json: string;
      updated_at: string;
    }>();

    return json({
      loggedIn: true,
      username: user.username,
      hasProgress: Boolean(row),
      state: row
        ? normalizeState(JSON.parse(row.state_json))
        : normalizeState({}),
      savedAt: row?.updated_at ?? null
    }, 200, { "Cache-Control": "no-store" });
  } catch (error) {
    console.error("Beginner starter progress GET failed:", error);
    return json(
      { error: "Starter progress is temporarily unavailable." },
      503
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await currentUser(request);

    if (!user) {
      return json(
        { loggedIn: false, error: "Log in to sync starter progress." },
        401
      );
    }

    const body = await request.json().catch(() => ({})) as {
      state?: unknown;
    };

    const incoming = normalizeState(body.state);

    const row = await env.DB.prepare(
      `SELECT state_json
       FROM beginner_course_progress
       WHERE user_id = ? AND course_id = ?
       LIMIT 1`
    ).bind(user.id, COURSE_ID).first<{ state_json: string }>();

    const existing = row
      ? normalizeState(JSON.parse(row.state_json))
      : normalizeState({});

    const state: StarterState = {
      completed: existing.completed || incoming.completed,
      score: Math.max(existing.score, incoming.score),
      ready: existing.ready || incoming.ready,
      updatedAt: Date.now()
    };

    await env.DB.prepare(
      `INSERT INTO beginner_course_progress
       (user_id, course_id, state_json, updated_at)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id, course_id) DO UPDATE SET
         state_json = excluded.state_json,
         updated_at = CURRENT_TIMESTAMP`
    ).bind(
      user.id,
      COURSE_ID,
      JSON.stringify(state)
    ).run();

    return json({
      ok: true,
      loggedIn: true,
      username: user.username,
      state
    });
  } catch (error) {
    console.error("Beginner starter progress PUT failed:", error);
    return json(
      { error: "Starter progress could not be saved." },
      503
    );
  }
}
