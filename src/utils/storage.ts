export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB Free Tier R2 guard

export const ALLOWED_IMAGE_MIMES: ReadonlySet<string> = new Set([
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "image/png",
  "image/jpeg",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/jpeg": "jpg",
};

export interface UploadValidationOptions {
  maxBytes?: number;
  allowedMimes?: ReadonlySet<string>;
}

export type UploadValidationResult =
  | { ok: true }
  | { ok: false; error: string };

export function validateUploadFile(
  file: { size: number; type: string; name?: string },
  options: UploadValidationOptions = {},
): UploadValidationResult {
  const maxBytes = options.maxBytes ?? MAX_UPLOAD_BYTES;
  const allowedMimes = options.allowedMimes ?? ALLOWED_IMAGE_MIMES;

  if (!file || typeof file.size !== "number" || file.size <= 0) {
    return { ok: false, error: "File is empty or invalid." };
  }
  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `File exceeds maximum allowed size of ${maxBytes} bytes.`,
    };
  }
  const normalizedType = (file.type || "").toLowerCase().trim();
  if (!allowedMimes.has(normalizedType)) {
    return {
      ok: false,
      error: `Unsupported content type "${normalizedType || "unknown"}".`,
    };
  }
  return { ok: true };
}

export interface R2UploadResult {
  key: string;
  size: number;
  contentType: string;
}

export async function uploadImageToR2(
  bucket: R2Bucket,
  file: File,
  keyPrefix = "uploads",
): Promise<R2UploadResult> {
  const validation = validateUploadFile(file);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const normalizedType = file.type.toLowerCase().trim();
  const ext = MIME_TO_EXT[normalizedType] ?? "bin";
  const cleanPrefix = keyPrefix.replace(/^\/+|\/+$/g, "");
  const key = `${cleanPrefix}/${crypto.randomUUID()}.${ext}`;

  await bucket.put(key, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: normalizedType,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return {
    key,
    size: file.size,
    contentType: normalizedType,
  };
}

export function clampLimit(
  value: string | number | null | undefined,
  defaultLimit = 20,
  maxLimit = 100,
): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return defaultLimit;
  }
  return Math.min(Math.floor(parsed), maxLimit);
}

export async function runD1Batch<T = unknown>(
  db: D1Database,
  statements: D1PreparedStatement[],
): Promise<D1Result<T>[]> {
  if (statements.length === 0) {
    return [];
  }
  return db.batch<T>(statements);
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
}

export async function checkKvRateLimit(
  kv: KVNamespace,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const currentRaw = await kv.get(key);
  const current = currentRaw ? Number(currentRaw) : 0;
  const count = Number.isFinite(current) && current > 0 ? current : 0;

  if (count >= limit) {
    return { allowed: false, remaining: 0, limit };
  }

  const next = count + 1;
  // KV requires expirationTtl >= 60 seconds.
  await kv.put(key, String(next), {
    expirationTtl: Math.max(60, Math.floor(windowSeconds)),
  });

  return {
    allowed: true,
    remaining: Math.max(0, limit - next),
    limit,
  };
}
