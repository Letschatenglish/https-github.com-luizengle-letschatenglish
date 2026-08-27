import { env } from "cloudflare:workers";

const SESSION_COOKIE = "lce_session";
const SESSION_DAYS = 30;
const PBKDF2_ITERATIONS = 100_000;

export type PublicUser = {
  id: string;
  username: string;
};

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export function normalizeUsername(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ");
}

export function validateUsername(username: string) {
  if (username.length < 3 || username.length > 30) {
    return "Choose a nickname between 3 and 30 characters.";
  }

  // Unicode letters/numbers plus spaces, underscore and hyphen.
  // Intentionally excludes @ and . to discourage email addresses/contact info.
  if (!/^[\p{L}\p{N} _-]+$/u.test(username)) {
    return "Use letters, numbers, spaces, hyphens, or underscores only.";
  }

  return "";
}

export function validatePassword(password: unknown) {
  if (typeof password !== "string") return "Enter a password.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password is too long.";
  return "";
}

async function deriveHash(secret: string, salt: string) {
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: enc.encode(salt),
      iterations: PBKDF2_ITERATIONS,
    },
    material,
    256,
  );

  return bytesToBase64Url(new Uint8Array(bits));
}

export function makeSalt() {
  return bytesToBase64Url(randomBytes(16));
}

export async function hashSecret(secret: string, salt: string) {
  return deriveHash(secret, salt);
}

export async function verifySecret(secret: string, salt: string, expected: string) {
  const actual = await deriveHash(secret, salt);
  if (actual.length !== expected.length) return false;

  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export function makeRecoveryCode() {
  // Excludes characters that are easy to confuse.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(15);
  let raw = "";
  for (const b of bytes) raw += alphabet[b % alphabet.length];
  return `${raw.slice(0, 5)}-${raw.slice(5, 10)}-${raw.slice(10, 15)}`;
}

export function normalizeRecoveryCode(value: unknown) {
  if (typeof value !== "string") return "";
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function makeSessionToken() {
  return bytesToBase64Url(randomBytes(32));
}

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToBase64Url(new Uint8Array(digest));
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
  const tokenHash = await sha256(token);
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
  const tokenHash = await sha256(token);
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?")
    .bind(tokenHash)
    .run();
}

export async function currentUser(request: Request): Promise<PublicUser | null> {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;

  const tokenHash = await sha256(token);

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

  return { id: row.id, username: row.username };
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
