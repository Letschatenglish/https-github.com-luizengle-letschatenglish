import {
  hashOpaqueToken,
  hashSecret,
  makeOpaqueToken,
  makeRecoveryCode,
  makeSalt,
  normalizeRecoveryCode,
  normalizeUsername,
  validatePassword,
  verifySecret,
} from "./auth-crypto.ts";

export const PASSWORD_RESET_MINUTES = 15;

type ResetUser = {
  id: string;
  username: string;
  recovery_hash: string;
  recovery_salt: string;
};

type ResetToken = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: string;
  used_at: string | null;
};

export type PasswordResetDependencies = {
  findUser(username: string): Promise<ResetUser | null>;
  replaceOpenToken(token: ResetToken): Promise<void>;
  findToken(tokenHash: string): Promise<ResetToken | null>;
  commitReset(input: {
    tokenId: string;
    userId: string;
    passwordHash: string;
    passwordSalt: string;
    recoveryHash: string;
    recoverySalt: string;
  }): Promise<boolean>;
};

type Clock = { now?: () => Date };

export async function requestPasswordReset(
  input: { username: unknown; recoveryCode: unknown },
  dependencies: PasswordResetDependencies,
  clock: Clock = {},
) {
  const username = normalizeUsername(input.username);
  const recoveryCode = normalizeRecoveryCode(input.recoveryCode);
  if (!username || !recoveryCode) {
    return { ok: false as const, status: 400, error: "Enter your nickname and recovery code." };
  }

  const user = await dependencies.findUser(username);
  if (
    !user ||
    !(await verifySecret(recoveryCode, user.recovery_salt, user.recovery_hash))
  ) {
    return {
      ok: false as const,
      status: 401,
      error: "Nickname or recovery code is incorrect.",
    };
  }

  const now = (clock.now ?? (() => new Date()))();
  const token = makeOpaqueToken();
  const expiresAt = new Date(
    now.getTime() + PASSWORD_RESET_MINUTES * 60 * 1000,
  ).toISOString();

  await dependencies.replaceOpenToken({
    id: crypto.randomUUID(),
    user_id: user.id,
    token_hash: await hashOpaqueToken(token),
    expires_at: expiresAt,
    used_at: null,
  });

  return { ok: true as const, status: 200, token, expiresAt };
}

export async function completePasswordReset(
  input: { token: unknown; newPassword: unknown },
  dependencies: PasswordResetDependencies,
  clock: Clock = {},
) {
  const token = typeof input.token === "string" ? input.token.trim() : "";
  if (!token) {
    return { ok: false as const, status: 400, error: "This reset link is invalid or expired." };
  }

  const passwordError = validatePassword(input.newPassword);
  if (passwordError) return { ok: false as const, status: 400, error: passwordError };

  const record = await dependencies.findToken(await hashOpaqueToken(token));
  const now = (clock.now ?? (() => new Date()))();
  if (!record || record.used_at || Date.parse(record.expires_at) <= now.getTime()) {
    return { ok: false as const, status: 400, error: "This reset link is invalid or expired." };
  }

  const passwordSalt = makeSalt();
  const recoverySalt = makeSalt();
  const recoveryCode = makeRecoveryCode();
  const [passwordHash, recoveryHash] = await Promise.all([
    hashSecret(input.newPassword as string, passwordSalt),
    hashSecret(normalizeRecoveryCode(recoveryCode), recoverySalt),
  ]);

  const committed = await dependencies.commitReset({
    tokenId: record.id,
    userId: record.user_id,
    passwordHash,
    passwordSalt,
    recoveryHash,
    recoverySalt,
  });
  if (!committed) {
    return { ok: false as const, status: 400, error: "This reset link is invalid or expired." };
  }

  return { ok: true as const, status: 200, recoveryCode };
}
