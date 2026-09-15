import { env } from "cloudflare:workers";
import type { PasswordResetDependencies } from "../../../lib/password-reset";

export const passwordResetStore: PasswordResetDependencies = {
  async findUser(username) {
    return env.DB.prepare(
      `SELECT id, username, recovery_hash, recovery_salt
       FROM users
       WHERE username = ? COLLATE NOCASE
       LIMIT 1`,
    )
      .bind(username)
      .first();
  },

  async replaceOpenToken(token) {
    await env.DB.batch([
      env.DB.prepare(
        "DELETE FROM password_reset_tokens WHERE datetime(expires_at) <= datetime('now') OR used_at IS NOT NULL",
      ),
      env.DB.prepare("DELETE FROM password_reset_tokens WHERE user_id = ?")
        .bind(token.user_id),
      env.DB.prepare(
        `INSERT INTO password_reset_tokens
         (id, user_id, token_hash, expires_at, used_at)
         VALUES (?, ?, ?, ?, NULL)`,
      ).bind(token.id, token.user_id, token.token_hash, token.expires_at),
    ]);
  },

  async findToken(tokenHash) {
    return env.DB.prepare(
      `SELECT id, user_id, token_hash, expires_at, used_at
       FROM password_reset_tokens
       WHERE token_hash = ?
       LIMIT 1`,
    )
      .bind(tokenHash)
      .first();
  },

  async commitReset(input) {
    const consumedAt = `${new Date().toISOString()}#${crypto.randomUUID()}`;
    const results = await env.DB.batch([
      env.DB.prepare(
        `UPDATE password_reset_tokens
         SET used_at = ?
         WHERE id = ?
           AND user_id = ?
           AND used_at IS NULL
           AND datetime(expires_at) > datetime('now')`,
      ).bind(consumedAt, input.tokenId, input.userId),
      env.DB.prepare(
        `UPDATE users
         SET password_hash = ?,
             password_salt = ?,
             recovery_hash = ?,
             recovery_salt = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?
           AND EXISTS (
             SELECT 1 FROM password_reset_tokens
             WHERE id = ? AND user_id = ? AND used_at = ?
           )`,
      ).bind(
        input.passwordHash,
        input.passwordSalt,
        input.recoveryHash,
        input.recoverySalt,
        input.userId,
        input.tokenId,
        input.userId,
        consumedAt,
      ),
      env.DB.prepare(
        `DELETE FROM sessions
         WHERE user_id = ?
           AND EXISTS (
             SELECT 1 FROM password_reset_tokens
             WHERE id = ? AND user_id = ? AND used_at = ?
           )`,
      ).bind(input.userId, input.tokenId, input.userId, consumedAt),
    ]);

    return Number(results[0]?.meta?.changes || 0) === 1;
  },
};
