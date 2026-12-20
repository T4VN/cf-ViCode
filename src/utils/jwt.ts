import { base64UrlDecode, base64UrlEncode } from "./crypto.ts";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export interface JwtPayload {
  sub?: string;
  email?: string;
  role?: string;
  iat?: number;
  nbf?: number;
  exp?: number;
  [key: string]: unknown;
}

async function importHmacKey(secret: string, usages: ("sign" | "verify")[]): Promise<CryptoKey> {
  if (!secret) {
    throw new Error("JWT_SECRET must be configured.");
  }
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usages,
  );
}

export async function signJwt(
  payload: JwtPayload,
  secret: string,
  ttlSeconds = 3600,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: payload.iat ?? now,
    exp: payload.exp ?? now + ttlSeconds,
  };

  const headerPart = base64UrlEncode(
    textEncoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })),
  );
  const payloadPart = base64UrlEncode(textEncoder.encode(JSON.stringify(fullPayload)));
  const signingInput = `${headerPart}.${payloadPart}`;

  const key = await importHmacKey(secret, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(signingInput));
  return `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  if (!token || !secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  let header: { alg?: unknown; typ?: unknown };
  let payload: JwtPayload;
  let signatureBytes: Uint8Array;

  try {
    header = JSON.parse(textDecoder.decode(base64UrlDecode(headerPart))) as {
      alg?: unknown;
      typ?: unknown;
    };
    if (header.alg !== "HS256") {
      return null;
    }
    signatureBytes = base64UrlDecode(signaturePart);
    payload = JSON.parse(textDecoder.decode(base64UrlDecode(payloadPart))) as JwtPayload;
  } catch {
    return null;
  }

  const key = await importHmacKey(secret, ["verify"]);
  const sigBuffer = new Uint8Array(new ArrayBuffer(signatureBytes.length));
  sigBuffer.set(signatureBytes);

  const isValid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBuffer,
    textEncoder.encode(`${headerPart}.${payloadPart}`),
  );
  if (!isValid) {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.nbf === "number" && now < payload.nbf) {
    return null;
  }
  if (typeof payload.exp === "number" && now >= payload.exp) {
    return null;
  }

  return payload;
}

function isHttpsRequest(requestUrl: string | URL): boolean {
  const url = typeof requestUrl === "string" ? new URL(requestUrl) : requestUrl;
  return url.protocol === "https:";
}

export function getSessionCookieName(requestUrl: string | URL): string {
  return isHttpsRequest(requestUrl) ? "__Host-cfv_session" : "cfv_session";
}

export function createSessionCookie(
  token: string,
  requestUrl: string | URL,
  maxAgeSeconds = 3600,
): string {
  const name = getSessionCookieName(requestUrl);
  const parts = [
    `${name}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isHttpsRequest(requestUrl)) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function clearSessionCookie(requestUrl: string | URL): string {
  const name = getSessionCookieName(requestUrl);
  const parts = [
    `${name}=`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];
  if (isHttpsRequest(requestUrl)) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }

  for (const segment of cookieHeader.split(";")) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }
    const key = segment.slice(0, eqIndex).trim();
    const rawValue = segment.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }
  return cookies;
}

export async function getSessionFromRequest(
  request: Request,
  secret: string | undefined,
): Promise<JwtPayload | null> {
  if (!secret) {
    return null;
  }
  const cookies = parseCookies(request.headers.get("Cookie"));
  const cookieName = getSessionCookieName(request.url);
  const token = cookies[cookieName];
  if (!token) {
    return null;
  }
  return verifyJwt(token, secret);
}
