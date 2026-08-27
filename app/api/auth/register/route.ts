import { env } from "cloudflare:workers";
import {
  cleanupExpiredSessions,
  createSession,
  hashSecret,
  json,
  makeRecoveryCode,
  makeSalt,
  normalizeUsername,
  sessionCookie,
  validatePassword,
  validateUsername,
} from "../_lib";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const username = normalizeUsername((body as any).username);
    const password = (body as any).password;

    const usernameError = validateUsername(username);
    if (usernameError) return json({ ok: false, error: usernameError }, 400);

    const passwordError = validatePassword(password);
    if (passwordError) return json({ ok: false, error: passwordError }, 400);

    const existing = await env.DB.prepare(
      "SELECT id FROM users WHERE username = ? COLLATE NOCASE LIMIT 1",
    )
      .bind(username)
      .first();

    if (existing) {
      return json(
        { ok: false, error: "That nickname is already being used. Please choose another one." },
        409,
      );
    }

    const userId = crypto.randomUUID();
    const passwordSalt = makeSalt();
    const recoverySalt = makeSalt();
    const recoveryCode = makeRecoveryCode();

    const [passwordHash, recoveryHash] = await Promise.all([
      hashSecret(password, passwordSalt),
      hashSecret(recoveryCode.replace(/-/g, ""), recoverySalt),
    ]);

    await env.DB.prepare(
      `INSERT INTO users
       (id, username, password_hash, password_salt, recovery_hash, recovery_salt)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        userId,
        username,
        passwordHash,
        passwordSalt,
        recoveryHash,
        recoverySalt,
      )
      .run();

    await cleanupExpiredSessions();
    const token = await createSession(userId);

    return json(
      {
        ok: true,
        user: { id: userId, username },
        recoveryCode,
        privacy:
          "No email, phone number, address, or legal name is required. This account is only for saving learning progress.",
      },
      201,
      { "set-cookie": sessionCookie(token) },
    );
  } catch (error) {
    console.error("register error", error);
    return json({ ok: false, error: "Could not create the account. Please try again." }, 500);
  }
}
