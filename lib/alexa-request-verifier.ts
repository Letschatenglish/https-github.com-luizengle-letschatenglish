const CERT_HOST = "s3.amazonaws.com";
const CERT_PATH_PREFIX = "/echo.api/";
const CERT_DOMAIN = "echo-api.amazon.com";
const TIMESTAMP_TOLERANCE_MS = 150_000;

type DerValue = {
  tag: number;
  start: number;
  contentStart: number;
  end: number;
};

function derValue(bytes: Uint8Array, start: number): DerValue {
  if (start + 2 > bytes.length) throw new Error("Invalid signing certificate.");
  const tag = bytes[start];
  const firstLength = bytes[start + 1];
  let contentStart = start + 2;
  let length = firstLength;
  if (firstLength & 0x80) {
    const lengthBytes = firstLength & 0x7f;
    if (!lengthBytes || lengthBytes > 4 || contentStart + lengthBytes > bytes.length) {
      throw new Error("Invalid signing certificate length.");
    }
    length = 0;
    for (let index = 0; index < lengthBytes; index += 1) length = (length * 256) + bytes[contentStart + index];
    contentStart += lengthBytes;
  }
  const end = contentStart + length;
  if (end > bytes.length) throw new Error("Truncated signing certificate.");
  return { tag, start, contentStart, end };
}

function firstPemCertificate(pem: string) {
  const match = pem.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
  if (!match) throw new Error("Signing certificate was not returned.");
  const binary = atob(match[1].replace(/\s/g, ""));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function certificateFields(certificate: Uint8Array) {
  const outer = derValue(certificate, 0);
  if (outer.tag !== 0x30 || outer.end !== certificate.length) throw new Error("Invalid signing certificate structure.");
  const tbs = derValue(certificate, outer.contentStart);
  if (tbs.tag !== 0x30) throw new Error("Invalid signing certificate body.");

  let offset = tbs.contentStart;
  if (certificate[offset] === 0xa0) offset = derValue(certificate, offset).end;
  for (let field = 0; field < 3; field += 1) offset = derValue(certificate, offset).end;
  const validity = derValue(certificate, offset);
  offset = validity.end;
  offset = derValue(certificate, offset).end;
  const subjectPublicKeyInfo = derValue(certificate, offset);
  return { validity, subjectPublicKeyInfo };
}

function parseCertificateTime(bytes: Uint8Array, value: DerValue) {
  const text = new TextDecoder().decode(bytes.slice(value.contentStart, value.end));
  const match = value.tag === 0x17
    ? text.match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/)
    : text.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/);
  if (!match) throw new Error("Invalid signing certificate date.");
  const year = value.tag === 0x17
    ? (Number(match[1]) >= 50 ? 1900 : 2000) + Number(match[1])
    : Number(match[1]);
  return Date.UTC(
    year,
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6]),
  );
}

function validateCertificate(certificate: Uint8Array, validity: DerValue) {
  const notBefore = derValue(certificate, validity.contentStart);
  const notAfter = derValue(certificate, notBefore.end);
  const now = Date.now();
  if (now < parseCertificateTime(certificate, notBefore) || now > parseCertificateTime(certificate, notAfter)) {
    throw new Error("Signing certificate is not currently valid.");
  }
  const certificateText = new TextDecoder("latin1").decode(certificate);
  if (!certificateText.includes(CERT_DOMAIN)) throw new Error("Signing certificate is not valid for Alexa.");
}

function validateCertificateUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid Alexa signing certificate URL.");
  }
  if (
    url.protocol !== "https:"
    || url.hostname !== CERT_HOST
    || (url.port && url.port !== "443")
    || !url.pathname.startsWith(CERT_PATH_PREFIX)
    || url.username
    || url.password
    || url.search
    || url.hash
  ) {
    throw new Error("Invalid Alexa signing certificate URL.");
  }
  return url.toString();
}

function decodeBase64(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export async function verifyAlexaRequest(rawBody: string, headers: Headers) {
  const envelope = JSON.parse(rawBody) as { request?: { timestamp?: string } };
  const timestamp = Date.parse(envelope.request?.timestamp ?? "");
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() - timestamp) > TIMESTAMP_TOLERANCE_MS) {
    throw new Error("Alexa request timestamp is invalid.");
  }

  const certificateUrl = validateCertificateUrl(headers.get("signaturecertchainurl") ?? "");
  const signatureHeader = headers.get("signature-256");
  if (!signatureHeader) throw new Error("Alexa request signature is missing.");

  const certificateResponse = await fetch(certificateUrl);
  if (!certificateResponse.ok) throw new Error("Alexa signing certificate could not be loaded.");
  const certificate = firstPemCertificate(await certificateResponse.text());
  const { validity, subjectPublicKeyInfo } = certificateFields(certificate);
  validateCertificate(certificate, validity);

  const publicKey = await crypto.subtle.importKey(
    "spki",
    certificate.slice(subjectPublicKeyInfo.start, subjectPublicKeyInfo.end),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    decodeBase64(signatureHeader),
    new TextEncoder().encode(rawBody),
  );
  if (!valid) throw new Error("Alexa request signature is invalid.");
}
