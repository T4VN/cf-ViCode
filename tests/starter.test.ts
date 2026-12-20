import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.ts";
import type { Env } from "../src/config/env.ts";
import {
  hashPassword,
  PBKDF2_ITERATIONS,
  verifyPassword,
} from "../src/utils/crypto.ts";
import {
  createSessionCookie,
  signJwt,
  verifyJwt,
} from "../src/utils/jwt.ts";
import {
  resolveTurnstileKeys,
  renderTurnstileWidget,
  TURNSTILE_TEST_SECRET_KEY,
  TURNSTILE_TEST_SITE_KEY,
} from "../src/utils/turnstile.ts";
import {
  clampLimit,
  MAX_UPLOAD_BYTES,
  validateUploadFile,
} from "../src/utils/storage.ts";
import {
  formatVnd,
  renderAiDisclosureBadge,
  renderGameComplianceBanner,
  renderPrivacyConsentCheckbox,
} from "../src/utils/compliance.ts";

const mockCtx = {
  waitUntil() {},
  passThroughOnException() {},
} as unknown as ExecutionContext;

test("PBKDF2 hashPassword & verifyPassword enforce 100k iterations, 16B salt, and pepper", async () => {
  const pepper = "test-pepper-secret";
  const hash = await hashPassword("S3cur3P@ss!", pepper);

  const parts = hash.split("$");
  assert.equal(parts.length, 4);
  assert.equal(parts[0], "pbkdf2_sha256");
  assert.equal(Number(parts[1]), PBKDF2_ITERATIONS);
  assert.ok(PBKDF2_ITERATIONS >= 100_000);
  // 16 bytes base64url encoded without padding is 22 chars
  assert.equal(parts[2].length, 22);

  assert.equal(await verifyPassword("S3cur3P@ss!", hash, pepper), true);
  assert.equal(await verifyPassword("WrongPassword", hash, pepper), false);
  assert.equal(await verifyPassword("S3cur3P@ss!", hash, "wrong-pepper"), false);
});

test("HMAC-SHA256 JWT sign/verify and session cookie flags", async () => {
  const secret = "super-secret-jwt-key-for-tests";
  const token = await signJwt({ sub: "user-1", role: "admin", email: "admin@example.com" }, secret, 3600);

  const verified = await verifyJwt(token, secret);
  assert.ok(verified);
  assert.equal(verified.sub, "user-1");
  assert.equal(verified.role, "admin");

  // Tampered signature must fail
  const tampered = `${token.slice(0, -4)}xxxx`;
  assert.equal(await verifyJwt(tampered, secret), null);
  assert.equal(await verifyJwt(token, "different-secret"), null);

  // HTTPS cookie uses __Host- prefix + Secure + HttpOnly + SameSite=Strict
  const httpsCookie = createSessionCookie(token, "https://example.com/login");
  assert.match(httpsCookie, /^__Host-cfv_session=/);
  assert.match(httpsCookie, /\bHttpOnly\b/);
  assert.match(httpsCookie, /\bSecure\b/);
  assert.match(httpsCookie, /\bSameSite=Strict\b/);

  // Localhost HTTP fallback omits __Host- and Secure
  const localCookie = createSessionCookie(token, "http://localhost:5173/login");
  assert.match(localCookie, /^cfv_session=/);
  assert.match(localCookie, /\bHttpOnly\b/);
  assert.match(localCookie, /\bSameSite=Strict\b/);
  assert.doesNotMatch(localCookie, /\bSecure\b/);
});

test("Turnstile resolveTurnstileKeys and renderTurnstileWidget", () => {
  const localKeys = resolveTurnstileKeys({}, "http://localhost:5173/contact");
  assert.equal(localKeys.siteKey, TURNSTILE_TEST_SITE_KEY);
  assert.equal(localKeys.secretKey, TURNSTILE_TEST_SECRET_KEY);
  assert.equal(localKeys.usingTestKeys, true);

  // Production must fail closed when secret is missing
  const prodKeys = resolveTurnstileKeys({}, "https://example.com/contact");
  assert.equal(prodKeys.secretKey, "");
  assert.equal(prodKeys.usingTestKeys, false);

  const widgetHtml = renderTurnstileWidget(TURNSTILE_TEST_SITE_KEY);
  assert.match(widgetHtml, /class="cf-turnstile"/);
  assert.match(widgetHtml, /data-sitekey="1x00000000000000000000AA"/);
  assert.match(widgetHtml, /\basync\b/);
  assert.match(widgetHtml, /\bdefer\b/);
});

test("Storage guardrails validateUploadFile and clampLimit", () => {
  assert.equal(validateUploadFile({ size: 1024, type: "image/webp" }).ok, true);
  assert.equal(validateUploadFile({ size: MAX_UPLOAD_BYTES + 1, type: "image/webp" }).ok, false);
  assert.equal(validateUploadFile({ size: 1024, type: "application/x-msdownload" }).ok, false);

  assert.equal(clampLimit(undefined), 20);
  assert.equal(clampLimit("500"), 100);
  assert.equal(clampLimit("15"), 15);
  assert.equal(clampLimit("-5"), 20);
});

test("SEO and Vietnam legal compliance HTML builders", () => {
  const consentHtml = renderPrivacyConsentCheckbox("vi");
  assert.match(consentHtml, /type="checkbox"/);
  assert.doesNotMatch(consentHtml, /\bchecked\b/i);

  const aiHtml = renderAiDisclosureBadge("assistant", "vi");
  assert.match(aiHtml, /AI/);

  const gameHtml = renderGameComplianceBanner("12+", { locale: "vi", enforceUnder18Timer: true });
  assert.match(gameHtml, /12\+/);
  assert.match(gameHtml, /180/);

  const formattedVnd = formatVnd(150000);
  assert.match(formattedVnd, /150/);
});

test("worker.fetch end-to-end routes: health, admin RBAC, personal-data, SEO, and legal pages", async () => {
  const jwtSecret = "worker-e2e-jwt-secret";
  const baseEnv: Env = { JWT_SECRET: jwtSecret };

  // 1. GET /api/health
  const healthRes = await worker.fetch(new Request("https://example.com/api/health"), baseEnv, mockCtx);
  assert.equal(healthRes.status, 200);
  const healthBody = (await healthRes.json()) as { status: string };
  assert.equal(healthBody.status, "ok");

  // 2. GET /api/admin/health (401 unauthenticated vs 200 with admin JWT cookie)
  const adminUnauth = await worker.fetch(new Request("https://example.com/api/admin/health"), baseEnv, mockCtx);
  assert.equal(adminUnauth.status, 401);

  const adminToken = await signJwt({ sub: "adm-1", role: "admin", email: "admin@example.com" }, jwtSecret);
  const adminAuth = await worker.fetch(
    new Request("https://example.com/api/admin/health", {
      headers: { Cookie: `__Host-cfv_session=${encodeURIComponent(adminToken)}` },
    }),
    baseEnv,
    mockCtx,
  );
  assert.equal(adminAuth.status, 200);

  // 3. GET /api/me/personal-data (401 unauthenticated, 501 without DB, 200 & DELETE with mock D1)
  const meUnauth = await worker.fetch(new Request("https://example.com/api/me/personal-data"), baseEnv, mockCtx);
  assert.equal(meUnauth.status, 401);

  const userToken = await signJwt({ sub: "usr-1", role: "user", email: "user@example.com" }, jwtSecret);
  const userHeaders = { Cookie: `__Host-cfv_session=${encodeURIComponent(userToken)}` };

  const meNoDb = await worker.fetch(
    new Request("https://example.com/api/me/personal-data", { headers: userHeaders }),
    baseEnv,
    mockCtx,
  );
  assert.equal(meNoDb.status, 501);

  let deletedId = "";
  const mockDb = {
    prepare(sql: string) {
      return {
        bind(id: string) {
          return {
            async first() {
              if (sql.includes("SELECT")) {
                return {
                  id,
                  email: "user@example.com",
                  role: "user",
                  privacy_consented_at: "2026-12-20T00:00:00Z",
                  created_at: "2026-12-20T00:00:00Z",
                  updated_at: "2026-12-20T00:00:00Z",
                };
              }
              return null;
            },
            async run() {
              if (sql.includes("DELETE")) {
                deletedId = id;
              }
              return { success: true };
            },
          };
        },
      };
    },
  } as unknown as D1Database;

  const envWithDb: Env = { ...baseEnv, DB: mockDb };
  const meGet = await worker.fetch(
    new Request("https://example.com/api/me/personal-data", { headers: userHeaders }),
    envWithDb,
    mockCtx,
  );
  assert.equal(meGet.status, 200);
  const meData = (await meGet.json()) as { user: { id: string; email: string } };
  assert.equal(meData.user.id, "usr-1");

  const meDelete = await worker.fetch(
    new Request("https://example.com/api/me/personal-data", {
      method: "DELETE",
      headers: userHeaders,
    }),
    envWithDb,
    mockCtx,
  );
  assert.equal(meDelete.status, 200);
  assert.equal(deletedId, "usr-1");
  assert.match(meDelete.headers.get("Set-Cookie") ?? "", /Max-Age=0/);

  // 4. /robots.txt & /sitemap.xml
  const robotsRes = await worker.fetch(new Request("https://example.com/robots.txt"), baseEnv, mockCtx);
  assert.equal(robotsRes.status, 200);
  const robotsText = await robotsRes.text();
  assert.match(robotsText, /Disallow: \/api\//);
  assert.match(robotsText, /Disallow: \/admin\//);

  const sitemapRes = await worker.fetch(new Request("https://example.com/sitemap.xml"), baseEnv, mockCtx);
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.match(sitemapXml, /https:\/\/example\.com\/privacy/);
  assert.match(sitemapXml, /https:\/\/example\.com\/terms/);

  // 5. /privacy, /privacy?lang=en, /terms
  const privacyVi = await worker.fetch(new Request("https://example.com/privacy"), baseEnv, mockCtx);
  assert.equal(privacyVi.status, 200);
  assert.match(await privacyVi.text(), /<html lang="vi">/);

  const privacyEn = await worker.fetch(new Request("https://example.com/privacy?lang=en"), baseEnv, mockCtx);
  assert.equal(privacyEn.status, 200);
  assert.match(privacyEn.headers.get("Set-Cookie") ?? "", /cfv_lang=en/);
  assert.match(await privacyEn.text(), /<html lang="en">/);

  const termsRes = await worker.fetch(new Request("https://example.com/terms"), baseEnv, mockCtx);
  assert.equal(termsRes.status, 200);
  assert.match(await termsRes.text(), /<html lang="vi">/);
});
