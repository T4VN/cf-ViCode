const textEncoder = new TextEncoder();

export const PBKDF2_ITERATIONS = 100_000;
export const PBKDF2_SALT_BYTES = 16;
export const PBKDF2_HASH_BITS = 256;
const HASH_PREFIX = "pbkdf2_sha256";

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function base64UrlDecode(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function derivePbkdf2Bits(
  password: string,
  pepper: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<Uint8Array> {
  const keyMaterialBytes = textEncoder.encode(`${password}\0${pepper}`);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    keyMaterialBytes,
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derivedBuffer = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    PBKDF2_HASH_BITS,
  );
  return new Uint8Array(derivedBuffer);
}

export async function hashPassword(
  password: string,
  pepper: string,
  iterations = PBKDF2_ITERATIONS,
): Promise<string> {
  if (!password) {
    throw new Error("Password must not be empty.");
  }
  if (!pepper) {
    throw new Error("PASSWORD_PEPPER must be configured.");
  }
  if (!Number.isInteger(iterations) || iterations < PBKDF2_ITERATIONS) {
    throw new Error(`PBKDF2 iterations must be at least ${PBKDF2_ITERATIONS}.`);
  }

  const salt = new Uint8Array(new ArrayBuffer(PBKDF2_SALT_BYTES));
  crypto.getRandomValues(salt);

  const hash = await derivePbkdf2Bits(password, pepper, salt, iterations);
  return `${HASH_PREFIX}$${iterations}$${base64UrlEncode(salt)}$${base64UrlEncode(hash)}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  pepper: string,
): Promise<boolean> {
  if (!password || !storedHash || !pepper) {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== HASH_PREFIX) {
    return false;
  }

  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < PBKDF2_ITERATIONS) {
    return false;
  }

  let saltBytes: Uint8Array;
  let expectedHash: Uint8Array;
  try {
    saltBytes = base64UrlDecode(parts[2]);
    expectedHash = base64UrlDecode(parts[3]);
  } catch {
    return false;
  }

  if (saltBytes.length < PBKDF2_SALT_BYTES || expectedHash.length !== PBKDF2_HASH_BITS / 8) {
    return false;
  }

  const salt = new Uint8Array(new ArrayBuffer(saltBytes.length));
  salt.set(saltBytes);

  const actualHash = await derivePbkdf2Bits(password, pepper, salt, iterations);
  return timingSafeEqual(actualHash, expectedHash);
}
