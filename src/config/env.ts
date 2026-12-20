export interface Env {
  // Cloudflare Free Tier Bindings (uncomment in cloudflare.config.ts when enabled)
  DB?: D1Database;
  KV?: KVNamespace;
  BUCKET?: R2Bucket;
  ASSETS?: Fetcher;

  // Encrypted Secrets & Config (`.dev.vars` locally, `cf workers secrets update` in prod)
  JWT_SECRET?: string;
  PASSWORD_PEPPER?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  ADMIN_EMAILS?: string;
  APP_ENV?: string;
}
