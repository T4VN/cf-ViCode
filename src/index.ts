import { handleApiRequest } from "./api/router.ts";
import { requireAdmin } from "./api/admin.ts";
import type { Env } from "./config/env.ts";
import { createLocaleCookie, resolveLocale } from "./config/i18n.ts";
import { getActiveSitemapPaths, SITE_CONFIG } from "./config/site.ts";
import {
  renderEcommercePolicyPage,
  renderPrivacyPage,
  renderTermsPage,
} from "./utils/compliance.ts";
import {
  escapeHtml,
  htmlResponse,
  renderRobotsTxt,
  renderSitemapXml,
  SYSTEM_FONT_STACK,
  withSecurityHeaders,
} from "./utils/seo.ts";

function renderAdminStatusPage(email: string | undefined, authMethod: "zero-trust" | "jwt"): string {
  const safeEmail = escapeHtml(email ?? "admin");
  const safeMethod = escapeHtml(authMethod);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Admin — ${escapeHtml(SITE_CONFIG.name)}</title>
  <style>body{font-family:${SYSTEM_FONT_STACK};max-width:44rem;margin:2rem auto;padding:0 1rem;color:#111827;line-height:1.6;}</style>
</head>
<body>
  <main>
    <h1>Admin Dashboard</h1>
    <p>Authenticated as <strong>${safeEmail}</strong> via <code>${safeMethod}</code>.</p>
    <p>Protected by RBAC + Cloudflare Zero Trust guidance.</p>
  </main>
</body>
</html>`;
}

function getLocaleHeaders(request: Request, locale: "vi" | "en"): HeadersInit | undefined {
  const url = new URL(request.url);
  if (!url.searchParams.has("lang")) {
    return undefined;
  }
  return {
    "Set-Cookie": createLocaleCookie(locale),
  };
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/api/")) {
      return handleApiRequest(request, env, ctx);
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const auth = await requireAdmin(request, env);
      if (!auth.ok) {
        return auth.response;
      }
      return htmlResponse(
        renderAdminStatusPage(auth.identity.email, auth.identity.authMethod),
        200,
      );
    }

    if (pathname === "/robots.txt") {
      return new Response(renderRobotsTxt(url.origin), {
        status: 200,
        headers: withSecurityHeaders({
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        }),
      });
    }

    if (pathname === "/sitemap.xml") {
      return new Response(renderSitemapXml(url.origin, getActiveSitemapPaths()), {
        status: 200,
        headers: withSecurityHeaders({
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        }),
      });
    }

    if (pathname === "/privacy") {
      const locale = resolveLocale(request);
      return htmlResponse(
        renderPrivacyPage(url.origin, locale),
        200,
        getLocaleHeaders(request, locale),
      );
    }

    if (pathname === "/terms") {
      const locale = resolveLocale(request);
      return htmlResponse(
        renderTermsPage(url.origin, locale),
        200,
        getLocaleHeaders(request, locale),
      );
    }

    if (
      SITE_CONFIG.features.ecommercePolicies &&
      (pathname === "/payment-policy" ||
        pathname === "/shipping-policy" ||
        pathname === "/refund-policy")
    ) {
      const kind =
        pathname === "/payment-policy"
          ? "payment"
          : pathname === "/shipping-policy"
            ? "shipping"
            : "refund";
      const locale = resolveLocale(request);
      return htmlResponse(
        renderEcommercePolicyPage(kind, url.origin, locale),
        200,
        getLocaleHeaders(request, locale),
      );
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", {
      status: 404,
      headers: withSecurityHeaders(),
    });
  },
};
