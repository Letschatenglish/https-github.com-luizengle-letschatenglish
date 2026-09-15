import { env } from "cloudflare:workers";
import {
  hashOpaqueToken,
  makeOpaqueToken,
} from "../../../lib/auth-crypto";

export {
  hashSecret,
  makeRecoveryCode,
  makeSalt,
  normalizeRecoveryCode,
  normalizeUsername,
  validatePassword,
  validateUsername,
  verifySecret,
} from "../../../lib/auth-crypto";

const SESSION_COOKIE = "lce_session";
const SESSION_DAYS = 30;

export type PublicUser = {
  id: string;
  username: string;
  isAdmin: boolean;
};

export function makeSessionToken() {
  return makeOpaqueToken();
}

function cookieValue(request: Request, name: string) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

export function sessionCookie(token: string) {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function createSession(userId: string) {
  const token = makeSessionToken();
  const tokenHash = await hashOpaqueToken(token);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, last_seen_at)
     VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
  )
    .bind(id, userId, tokenHash, expiresAt)
    .run();

  return token;
}

export async function deleteSession(request: Request) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return;
  const tokenHash = await hashOpaqueToken(token);
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?")
    .bind(tokenHash)
    .run();
}

export async function currentUser(request: Request): Promise<PublicUser | null> {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;

  const tokenHash = await hashOpaqueToken(token);

  const row = await env.DB.prepare(
    `SELECT u.id, u.username
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
       AND datetime(s.expires_at) > datetime('now')
     LIMIT 1`,
  )
    .bind(tokenHash)
    .first<{ id: string; username: string }>();

  if (!row) return null;

  await env.DB.prepare(
    "UPDATE sessions SET last_seen_at = CURRENT_TIMESTAMP WHERE token_hash = ?",
  )
    .bind(tokenHash)
    .run();

  const adminIds = ((env as unknown as { ADMIN_USER_IDS?: string }).ADMIN_USER_IDS || "").split(",").map(value => value.trim()).filter(Boolean);
  return { id: row.id, username: row.username, isAdmin: adminIds.includes(row.id) };
}

export async function cleanupExpiredSessions() {
  await env.DB.prepare(
    "DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')",
  ).run();
}

export function json(data: unknown, status = 200, extraHeaders?: HeadersInit) {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { status, headers });
}
