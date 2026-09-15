import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  hashSecret,
  makeSalt,
  normalizeRecoveryCode,
  verifySecret,
} from "../lib/auth-crypto.ts";
import {
  completePasswordReset,
  requestPasswordReset,
} from "../lib/password-reset.ts";

async function resetFixture() {
  const recoveryCode = "ABCDE-FGHJK-LMNPQ";
  const passwordSalt = makeSalt();
  const recoverySalt = makeSalt();
  const user = {
    id: "student-1",
    username: "Learning Owl",
    password_hash: await hashSecret("old-password", passwordSalt),
    password_salt: passwordSalt,
    recovery_hash: await hashSecret(normalizeRecoveryCode(recoveryCode), recoverySalt),
    recovery_salt: recoverySalt,
  };
  let resetToken = null;
  let sessionsDeleted = false;

  const dependencies = {
    async findUser(username) {
      return username.toLowerCase() === user.username.toLowerCase() ? user : null;
    },
    async replaceOpenToken(token) {
      resetToken = token;
    },
    async findToken(tokenHash) {
      return resetToken?.token_hash === tokenHash ? resetToken : null;
    },
    async commitReset(input) {
      if (
        !resetToken ||
        resetToken.id !== input.tokenId ||
        resetToken.user_id !== input.userId ||
        resetToken.used_at
      ) return false;
      resetToken.used_at = new Date().toISOString();
      user.password_hash = input.passwordHash;
      user.password_salt = input.passwordSalt;
      user.recovery_hash = input.recoveryHash;
      user.recovery_salt = input.recoverySalt;
      sessionsDeleted = true;
      return true;
    },
  };

  return {
    dependencies,
    recoveryCode,
    user,
    getResetToken: () => resetToken,
    sessionsDeleted: () => sessionsDeleted,
  };
}

test("requesting a reset verifies nickname and recovery code and issues a 15-minute token", async () => {
  const fixture = await resetFixture();
  const now = new Date("2026-09-01T12:00:00.000Z");
  const result = await requestPasswordReset(
    { username: " learning owl ", recoveryCode: "abcde fghjk lmnpq" },
    fixture.dependencies,
    { now: () => now },
  );

  assert.equal(result.ok, true);
  assert.equal(result.expiresAt, "2026-09-01T12:15:00.000Z");
  assert.ok(result.token.length >= 40);
  assert.notEqual(fixture.getResetToken().token_hash, result.token);

  const rejected = await requestPasswordReset(
    { username: "Learning Owl", recoveryCode: "WRONG-CODE" },
    fixture.dependencies,
  );
  assert.equal(rejected.status, 401);
});

test("invalid and expired reset tokens are rejected without changing the password", async () => {
  const fixture = await resetFixture();
  const now = new Date("2026-09-01T12:00:00.000Z");
  const requested = await requestPasswordReset(
    { username: fixture.user.username, recoveryCode: fixture.recoveryCode },
    fixture.dependencies,
    { now: () => now },
  );
  assert.equal(requested.ok, true);

  const invalid = await completePasswordReset(
    { token: "not-the-issued-token", newPassword: "new-password" },
    fixture.dependencies,
    { now: () => now },
  );
  assert.equal(invalid.status, 400);
  assert.match(invalid.error, /invalid or expired/i);

  const expired = await completePasswordReset(
    { token: requested.token, newPassword: "new-password" },
    fixture.dependencies,
    { now: () => new Date("2026-09-01T12:16:00.000Z") },
  );
  assert.equal(expired.status, 400);
  assert.match(expired.error, /invalid or expired/i);
  assert.equal(await verifySecret("old-password", fixture.user.password_salt, fixture.user.password_hash), true);
});

test("successful reset rotates recovery credentials, revokes sessions, and allows login only with the new password", async () => {
  const fixture = await resetFixture();
  const requested = await requestPasswordReset(
    { username: fixture.user.username, recoveryCode: fixture.recoveryCode },
    fixture.dependencies,
  );
  assert.equal(requested.ok, true);

  const completed = await completePasswordReset(
    { token: requested.token, newPassword: "brand-new-password" },
    fixture.dependencies,
  );
  assert.equal(completed.ok, true);
  assert.match(completed.recoveryCode, /^[A-Z2-9]{5}(?:-[A-Z2-9]{5}){2}$/);
  assert.equal(fixture.sessionsDeleted(), true);
  assert.equal(await verifySecret("brand-new-password", fixture.user.password_salt, fixture.user.password_hash), true);
  assert.equal(await verifySecret("old-password", fixture.user.password_salt, fixture.user.password_hash), false);

  const reused = await completePasswordReset(
    { token: requested.token, newPassword: "another-password" },
    fixture.dependencies,
  );
  assert.equal(reused.status, 400);
});

test("the rendered flow has separate request and reset routes and collects no email", async () => {
  const [panel, requestRoute, resetRoute, migration] = await Promise.all([
    readFile(new URL("../app/account/AuthPanel.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/auth/request-reset/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/auth/reset-password/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../migrations/0006_password_reset_tokens.sql", import.meta.url), "utf8"),
  ]);
  assert.match(panel, /\/api\/auth\/request-reset/);
  assert.match(panel, /\/api\/auth\/reset-password/);
  assert.doesNotMatch(panel, /type="email"/);
  assert.match(requestRoute, /\/reset-password/);
  assert.match(resetRoute, /clearSessionCookie/);
  assert.match(migration, /token_hash TEXT NOT NULL UNIQUE/);
  assert.match(migration, /expires_at TEXT NOT NULL/);
});
