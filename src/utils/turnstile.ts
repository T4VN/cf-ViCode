import type { Env } from "../config/env.ts";

export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
export const TURNSTILE_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";
export const TURNSTILE_SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export interface TurnstileKeys {
  siteKey: string;
  secretKey: string;
  usingTestKeys: boolean;
}

export interface TurnstileVerifyResult {
  success: boolean;
  errorCodes: string[];
  usingTestKeys: boolean;
}

function isLocalHost(requestUrl: string | URL): boolean {
  const url = typeof requestUrl === "string" ? new URL(requestUrl) : requestUrl;
  return url.hostname === "localhost" || url.hostname === "127.0.0.1";
}

export function resolveTurnstileKeys(
  env: Pick<Env, "TURNSTILE_SITE_KEY" | "TURNSTILE_SECRET_KEY">,
  requestUrl: string | URL,
): TurnstileKeys {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim() ?? "";
  const secretKey = env.TURNSTILE_SECRET_KEY?.trim() ?? "";

  if (siteKey && secretKey) {
    return {
      siteKey,
      secretKey,
      usingTestKeys:
        siteKey === TURNSTILE_TEST_SITE_KEY || secretKey === TURNSTILE_TEST_SECRET_KEY,
    };
  }

  if (isLocalHost(requestUrl)) {
    return {
      siteKey: siteKey || TURNSTILE_TEST_SITE_KEY,
      secretKey: secretKey || TURNSTILE_TEST_SECRET_KEY,
      usingTestKeys: true,
    };
  }

  // Fail closed in non-local production when Turnstile secret is not configured.
  return {
    siteKey,
    secretKey: "",
    usingTestKeys: false,
  };
}

export async function verifyTurnstileToken(
  token: string | undefined | null,
  env: Pick<Env, "TURNSTILE_SITE_KEY" | "TURNSTILE_SECRET_KEY">,
  request: Request,
  fetchImpl: typeof fetch = fetch,
): Promise<TurnstileVerifyResult> {
  const keys = resolveTurnstileKeys(env, request.url);

  if (!token || !token.trim()) {
    return {
      success: false,
      errorCodes: ["missing-input-response"],
      usingTestKeys: keys.usingTestKeys,
    };
  }

  if (!keys.secretKey) {
    return {
      success: false,
      errorCodes: ["missing-input-secret"],
      usingTestKeys: false,
    };
  }

  const formData = new URLSearchParams();
  formData.set("secret", keys.secretKey);
  formData.set("response", token.trim());

  const remoteIp = request.headers.get("CF-Connecting-IP");
  if (remoteIp) {
    formData.set("remoteip", remoteIp);
  }

  try {
    const response = await fetchImpl(TURNSTILE_SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });
    if (!response.ok) {
      return {
        success: false,
        errorCodes: [`http-${response.status}`],
        usingTestKeys: keys.usingTestKeys,
      };
    }

    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    return {
      success: Boolean(result.success),
      errorCodes: Array.isArray(result["error-codes"]) ? result["error-codes"] : [],
      usingTestKeys: keys.usingTestKeys,
    };
  } catch {
    return {
      success: false,
      errorCodes: ["siteverify-request-failed"],
      usingTestKeys: keys.usingTestKeys,
    };
  }
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function renderTurnstileWidget(siteKey: string): string {
  const safeKey = escapeAttribute(siteKey);
  return [
    `<div class="cf-turnstile" data-sitekey="${safeKey}"></div>`,
    `<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`,
  ].join("\n");
}
