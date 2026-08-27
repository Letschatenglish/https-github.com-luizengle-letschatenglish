import { env } from "cloudflare:workers";
import {
  clearSessionCookie,
  hashSecret,
  json,
  makeRecoveryCode,
  makeSalt,
  normalizeRecoveryCode,
  normalizeUsername,
  validatePassword,
  verifySecret,
} from "../_lib";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const username = normalizeUsername((body as any).username);
    const recoveryCode = normalizeRecoveryCode((body as any).recoveryCode);
    const newPassword = (body as any).newPassword;

    if (!username || !recoveryCode) {
      return json({ ok: false, error: "Enter your nickname and recovery code." }, 400);
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) return json({ ok: false, error: passwordError }, 400);

    const user = await env.DB.prepare(
      `SELECT id, recovery_hash, recovery_salt
       FROM users
       WHERE username = ? COLLATE NOCASE
       LIMIT 1`,
    )
      .bind(username)
      .first<{
        id: string;
        recovery_hash: string;
        recovery_salt: string;
      }>();

    if (
      !user ||
      !(await verifySecret(recoveryCode, user.recovery_salt, user.recovery_hash))
    ) {
      return json({ ok: false, error: "Nickname or recovery code is incorrect." }, 401);
    }

    const passwordSalt = makeSalt();
    const passwordHash = await hashSecret(newPassword, passwordSalt);

    // Rotate the recovery code after it is used.
    const nextRecoveryCode = makeRecoveryCode();
    const recoverySalt = makeSalt();
    const recoveryHash = await hashSecret(
      nextRecoveryCode.replace(/-/g, ""),
      recoverySalt,
    );

    await env.DB.batch([
      env.DB.prepare(
        `UPDATE users
         SET password_hash = ?,
             password_salt = ?,
             recovery_hash = ?,
             recovery_salt = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      ).bind(
        passwordHash,
        passwordSalt,
        recoveryHash,
        recoverySalt,
        user.id,
      ),
      env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
    ]);

    return json(
      {
        ok: true,
        recoveryCode: nextRecoveryCode,
        message: "Password changed. Your old recovery code has been replaced.",
      },
      200,
      { "set-cookie": clearSessionCookie() },
    );
  } catch (error) {
    console.error("recover error", error);
    return json({ ok: false, error: "Could not reset the password. Please try again." }, 500);
  }
}
