export interface Env {
  // Cloudflare Free Tier Bindings
  // DB: D1Database;
  // KV: KVNamespace;
  // BUCKET: R2Bucket;

  // Encrypted Secrets
  JWT_SECRET: string;
  PASSWORD_PEPPER: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}
