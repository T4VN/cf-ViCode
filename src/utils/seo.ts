import type { Locale } from "../config/i18n.ts";

export const SYSTEM_FONT_STACK =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export interface SeoHeadOptions {
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly locale: Locale;
  readonly ogImage?: string;
  readonly ogType?: string;
  readonly jsonLd?: Record<string, unknown>;
  readonly noindex?: boolean;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderJsonLd(schema: Record<string, unknown>): string {
  const safeJson = JSON.stringify(schema).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${safeJson}</script>`;
}

function withLangParam(canonicalUrl: string, lang: Locale): string {
  const url = new URL(canonicalUrl);
  url.searchParams.set("lang", lang);
  return url.toString();
}

export function renderSeoHead(options: SeoHeadOptions): string {
  const title = escapeHtml(options.title);
  const description = escapeHtml(options.description);
  const canonical = escapeHtml(options.canonicalUrl);
  const viUrl = escapeHtml(withLangParam(options.canonicalUrl, "vi"));
  const enUrl = escapeHtml(withLangParam(options.canonicalUrl, "en"));
  const origin = new URL(options.canonicalUrl).origin;
  const ogImage = escapeHtml(options.ogImage ?? `${origin}/logo.svg`);
  const ogType = escapeHtml(options.ogType ?? "website");
  const ogLocale = options.locale === "vi" ? "vi_VN" : "en_US";

  const lines = [
    `<meta charset="UTF-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<link rel="alternate" hreflang="vi" href="${viUrl}" />`,
    `<link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="x-default" href="${canonical}" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:locale" content="${ogLocale}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
  ];

  if (options.noindex) {
    lines.push(`<meta name="robots" content="noindex, nofollow" />`);
  }

  if (options.jsonLd) {
    lines.push(renderJsonLd(options.jsonLd));
  }

  return lines.join("\n  ");
}

export function renderRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin/",
    "",
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    "",
  ].join("\n");
}

export function renderSitemapXml(origin: string, paths: readonly string[]): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const urls = paths
    .map((path) => {
      const normalized = path.startsWith("/") ? path : `/${path}`;
      const loc = escapeHtml(`${cleanOrigin}${normalized}`);
      return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function withSecurityHeaders(headers?: HeadersInit): Headers {
  const merged = new Headers(headers);
  if (!merged.has("X-Content-Type-Options")) {
    merged.set("X-Content-Type-Options", "nosniff");
  }
  if (!merged.has("X-Frame-Options")) {
    merged.set("X-Frame-Options", "DENY");
  }
  if (!merged.has("Referrer-Policy")) {
    merged.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  return merged;
}

export function htmlResponse(
  html: string,
  status = 200,
  extraHeaders?: HeadersInit,
): Response {
  const headers = withSecurityHeaders(extraHeaders);
  headers.set("Content-Type", "text/html; charset=UTF-8");
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  }
  return new Response(html, { status, headers });
}
