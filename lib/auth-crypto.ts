const PBKDF2_ITERATIONS = 100_000;

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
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
  const encoder = new TextEncoder();
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(salt),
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
  for (let index = 0; index < actual.length; index += 1) {
    diff |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return diff === 0;
}

export function makeRecoveryCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(15);
  let raw = "";
  for (const byte of bytes) raw += alphabet[byte % alphabet.length];
  return `${raw.slice(0, 5)}-${raw.slice(5, 10)}-${raw.slice(10, 15)}`;
}

export function normalizeRecoveryCode(value: unknown) {
  if (typeof value !== "string") return "";
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function makeOpaqueToken() {
  return bytesToBase64Url(randomBytes(32));
}

export async function hashOpaqueToken(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToBase64Url(new Uint8Array(digest));
}
