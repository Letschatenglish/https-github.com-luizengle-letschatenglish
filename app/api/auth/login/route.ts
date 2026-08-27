import { env } from "cloudflare:workers";
import {
  cleanupExpiredSessions,
  createSession,
  json,
  normalizeUsername,
  sessionCookie,
  verifySecret,
} from "../_lib";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const username = normalizeUsername((body as any).username);
    const password = typeof (body as any).password === "string" ? (body as any).password : "";

    if (!username || !password) {
      return json({ ok: false, error: "Enter your nickname and password." }, 400);
    }

    const user = await env.DB.prepare(
      `SELECT id, username, password_hash, password_salt
       FROM users
       WHERE username = ? COLLATE NOCASE
       LIMIT 1`,
    )
      .bind(username)
      .first<{
        id: string;
        username: string;
        password_hash: string;
        password_salt: string;
      }>();

    if (
      !user ||
      !(await verifySecret(password, user.password_salt, user.password_hash))
    ) {
      return json({ ok: false, error: "Nickname or password is incorrect." }, 401);
    }

    await cleanupExpiredSessions();
    const token = await createSession(user.id);

    return json(
      { ok: true, user: { id: user.id, username: user.username } },
      200,
      { "set-cookie": sessionCookie(token) },
    );
  } catch (error) {
    console.error("login error", error);
    return json({ ok: false, error: "Could not log in. Please try again." }, 500);
  }
}
