import { t, type Locale } from "../config/i18n.ts";
import { SITE_CONFIG, type GameAgeRating } from "../config/site.ts";
import { escapeHtml, renderSeoHead, SYSTEM_FONT_STACK } from "./seo.ts";

export function renderPrivacyConsentCheckbox(
  locale: Locale = "vi",
  inputName = "privacyConsent",
): string {
  const dict = t(locale);
  const safeName = escapeHtml(inputName);
  const privacyHref = `/privacy?lang=${locale}`;
  const termsHref = `/terms?lang=${locale}`;

  return `<label class="cfv-consent" style="display:flex;align-items:flex-start;gap:.5rem;font-size:.9375rem;line-height:1.5;cursor:pointer;">
  <input type="checkbox" name="${safeName}" value="accepted" required style="margin-top:.25rem;flex:0 0 auto;" />
  <span>${escapeHtml(dict.consent.checkboxPrefix)} <a href="${privacyHref}">${escapeHtml(dict.nav.privacy)}</a> ${escapeHtml(dict.consent.andWord)} <a href="${termsHref}">${escapeHtml(dict.nav.terms)}</a> ${escapeHtml(dict.consent.checkboxSuffix)}</span>
</label>`;
}

export function renderPersonalDataControls(locale: Locale = "vi"): string {
  const dict = t(locale);
  return `<section aria-labelledby="personal-data-heading" style="margin-top:2rem;padding:1.25rem;border:1px solid #d1d5db;border-radius:.75rem;background:#f9fafb;">
  <h2 id="personal-data-heading" style="margin:0 0 .5rem;font-size:1.125rem;">${escapeHtml(dict.personalData.heading)}</h2>
  <p style="margin:0 0 1rem;color:#374151;">${escapeHtml(dict.personalData.description)}</p>
  <div style="display:flex;flex-wrap:wrap;gap:.75rem;">
    <button type="button" id="cfv-view-data-btn" style="padding:.625rem 1rem;border:1px solid #155a97;border-radius:.5rem;background:#155a97;color:#fff;font-weight:600;cursor:pointer;">${escapeHtml(dict.personalData.viewButton)}</button>
    <button type="button" id="cfv-delete-data-btn" style="padding:.625rem 1rem;border:1px solid #b91c1c;border-radius:.5rem;background:#fff;color:#b91c1c;font-weight:600;cursor:pointer;">${escapeHtml(dict.personalData.deleteButton)}</button>
  </div>
  <pre id="cfv-personal-data-output" aria-live="polite" style="margin:1rem 0 0;padding:.75rem;border-radius:.5rem;background:#111827;color:#f3f4f6;font-size:.875rem;overflow:auto;display:none;"></pre>
  <script>
    (() => {
      const viewBtn = document.getElementById("cfv-view-data-btn");
      const delBtn = document.getElementById("cfv-delete-data-btn");
      const output = document.getElementById("cfv-personal-data-output");
      if (!viewBtn || !delBtn || !output) return;
      const show = (text) => {
        output.style.display = "block";
        output.textContent = text;
      };
      viewBtn.addEventListener("click", async () => {
        show(${JSON.stringify(dict.personalData.loading)});
        try {
          const res = await fetch("/api/me/personal-data", { credentials: "same-origin" });
          if (res.status === 401) { show(${JSON.stringify(dict.personalData.unauthenticated)}); return; }
          const data = await res.json();
          show(JSON.stringify(data, null, 2));
        } catch (err) {
          show(${JSON.stringify(dict.personalData.errorPrefix)} + " " + String(err));
        }
      });
      delBtn.addEventListener("click", async () => {
        if (!window.confirm(${JSON.stringify(dict.personalData.confirmDelete)})) return;
        show(${JSON.stringify(dict.personalData.loading)});
        try {
          const res = await fetch("/api/me/personal-data", { method: "DELETE", credentials: "same-origin" });
          if (res.status === 401) { show(${JSON.stringify(dict.personalData.unauthenticated)}); return; }
          const data = await res.json();
          show(res.ok ? ${JSON.stringify(dict.personalData.deleteSuccess)} : JSON.stringify(data, null, 2));
        } catch (err) {
          show(${JSON.stringify(dict.personalData.errorPrefix)} + " " + String(err));
        }
      });
    })();
  </script>
</section>`;
}

export function renderAiDisclosureBadge(
  kind: "content" | "assistant" = "content",
  locale: Locale = "vi",
): string {
  const dict = t(locale);
  const label = kind === "assistant" ? dict.ai.assistantBadge : dict.ai.contentBadge;
  return `<div class="cfv-ai-badge" role="note" aria-label="${escapeHtml(label)}" style="display:inline-flex;align-items:center;gap:.5rem;padding:.375rem .75rem;border:1px solid #d98a0c;border-radius:9999px;background:#fffbeb;color:#92400e;font-size:.875rem;font-weight:600;">
  <span aria-hidden="true">AI</span>
  <span>${escapeHtml(label)}</span>
</div>
<p style="margin:.375rem 0 0;font-size:.8125rem;color:#4b5563;">${escapeHtml(dict.ai.disclaimer)}</p>`;
}

export function renderGameComplianceBanner(
  rating: GameAgeRating,
  options?: { readonly locale?: Locale; readonly enforceUnder18Timer?: boolean },
): string {
  const locale = options?.locale ?? "vi";
  const dict = t(locale);
  const timerHtml = options?.enforceUnder18Timer
    ? `<div id="cfv-u18-timer" data-limit-seconds="10800" style="margin-top:.5rem;font-size:.875rem;font-weight:600;">
    ${escapeHtml(dict.game.under18TimerLabel)} <span id="cfv-u18-remaining">180:00</span>
  </div>
  <script>
    (() => {
      const el = document.getElementById("cfv-u18-remaining");
      const wrap = document.getElementById("cfv-u18-timer");
      if (!el || !wrap) return;
      const key = "cfv_u18_played_seconds_" + new Date().toISOString().slice(0, 10);
      const limit = Number(wrap.dataset.limitSeconds || "10800");
      let played = Number(localStorage.getItem(key) || "0");
      const render = () => {
        const left = Math.max(0, limit - played);
        const mins = Math.floor(left / 60);
        const secs = String(left % 60).padStart(2, "0");
        el.textContent = left > 0 ? mins + ":" + secs : ${JSON.stringify(dict.game.under18LimitReached)};
      };
      render();
      setInterval(() => {
        if (document.hidden) return;
        played = Math.min(limit, played + 1);
        localStorage.setItem(key, String(played));
        render();
      }, 1000);
    })();
  </script>`
    : "";

  return `<aside class="cfv-game-compliance" role="region" aria-label="${escapeHtml(dict.game.ageBadgePrefix)} ${escapeHtml(rating)}" style="padding:.875rem 1rem;border:1px solid #c22a23;border-radius:.5rem;background:#fef2f2;color:#7f1d1d;font-size:.875rem;line-height:1.5;">
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:.625rem;">
    <span style="display:inline-block;padding:.125rem .5rem;border-radius:.375rem;background:#c22a23;color:#fff;font-weight:700;">${escapeHtml(rating)}</span>
    <strong>${escapeHtml(dict.game.healthWarning)}</strong>
  </div>
  ${timerHtml}
</aside>`;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))} ₫`;
}

export function renderMoitBadgeSlot(
  verifiedUrl?: string,
  locale: Locale = "vi",
): string {
  const dict = t(locale);
  if (verifiedUrl) {
    const safeUrl = escapeHtml(verifiedUrl);
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:.5rem .75rem;border:1px solid #155a97;border-radius:.5rem;color:#155a97;font-weight:600;text-decoration:none;">${escapeHtml(dict.moit.verifiedAlt)}</a>`;
  }
  return `<div class="cfv-moit-slot" style="padding:.625rem .875rem;border:1px dashed #9ca3af;border-radius:.5rem;font-size:.8125rem;color:#4b5563;">
  <strong>${escapeHtml(dict.moit.badgeText)}</strong> — ${escapeHtml(dict.moit.placeholderNote)}
</div>`;
}

function renderLegalLayout(options: {
  readonly origin: string;
  readonly path: string;
  readonly locale: Locale;
  readonly title: string;
  readonly description: string;
  readonly h1: string;
  readonly bodyHtml: string;
}): string {
  const dict = t(options.locale);
  const cleanOrigin = options.origin.replace(/\/+$/, "");
  const canonicalUrl = `${cleanOrigin}${options.path}`;
  const switchLangHref = `${options.path}?lang=${dict.nav.switchLangTarget}`;

  const seoHead = renderSeoHead({
    title: options.title,
    description: options.description,
    canonicalUrl,
    locale: options.locale,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: options.h1,
      description: options.description,
      url: canonicalUrl,
      inLanguage: options.locale,
    },
  });

  const ecommerceFooterLinks = SITE_CONFIG.features.ecommercePolicies
    ? `<a href="/payment-policy?lang=${options.locale}">${escapeHtml(dict.nav.paymentPolicy)}</a>
        <a href="/shipping-policy?lang=${options.locale}">${escapeHtml(dict.nav.shippingPolicy)}</a>
        <a href="/refund-policy?lang=${options.locale}">${escapeHtml(dict.nav.refundPolicy)}</a>`
    : "";

  return `<!DOCTYPE html>
<html lang="${dict.htmlLang}">
<head>
  ${seoHead}
  <style>
    body{font-family:${SYSTEM_FONT_STACK};margin:0;color:#111827;background:#fff;line-height:1.65;}
    .wrap{max-width:760px;margin:0 auto;padding:1.25rem;}
    header{border-bottom:1px solid #e5e7eb;background:#f9fafb;}
    nav{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;}
    nav a{color:#155a97;text-decoration:none;font-weight:600;}
    nav a:hover{text-decoration:underline;}
    .nav-links{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;}
    main{padding:2rem 1.25rem;max-width:760px;margin:0 auto;}
    h1{font-size:1.875rem;line-height:1.25;margin:0 0 1rem;}
    h2{font-size:1.25rem;margin:1.75rem 0 .5rem;}
    footer{border-top:1px solid #e5e7eb;background:#f9fafb;margin-top:3rem;font-size:.875rem;color:#374151;}
    .footer-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.5rem;}
    .footer-links{display:flex;flex-direction:column;gap:.375rem;}
    .footer-links a{color:#155a97;text-decoration:none;}
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <nav aria-label="Main navigation">
        <a href="/?lang=${options.locale}" style="display:inline-flex;align-items:center;gap:.5rem;color:#111827;">
          <img src="/logo.svg" alt="${escapeHtml(SITE_CONFIG.name)}" width="28" height="28" fetchpriority="high" />
          <span>${escapeHtml(SITE_CONFIG.name)}</span>
        </a>
        <div class="nav-links">
          <a href="/?lang=${options.locale}">${escapeHtml(dict.nav.home)}</a>
          <a href="/privacy?lang=${options.locale}">${escapeHtml(dict.nav.privacy)}</a>
          <a href="/terms?lang=${options.locale}">${escapeHtml(dict.nav.terms)}</a>
          <a href="${switchLangHref}">${escapeHtml(dict.nav.switchLangLabel)}</a>
        </div>
      </nav>
    </div>
  </header>
  <main>
    <article>
      <h1>${escapeHtml(options.h1)}</h1>
      ${options.bodyHtml}
    </article>
  </main>
  <footer>
    <div class="wrap footer-grid">
      <div>
        <strong>${escapeHtml(dict.footer.ownerHeading)}</strong>
        <p style="margin:.5rem 0 0;">${escapeHtml(SITE_CONFIG.ownerName)}</p>
        <p style="margin:.25rem 0 0;">${escapeHtml(dict.footer.emailLabel)}: <a href="mailto:${escapeHtml(SITE_CONFIG.ownerEmail)}">${escapeHtml(SITE_CONFIG.ownerEmail)}</a></p>
        <p style="margin:.25rem 0 0;">${escapeHtml(dict.footer.phoneLabel)}: ${escapeHtml(SITE_CONFIG.ownerPhone)}</p>
        <p style="margin:.25rem 0 0;">${escapeHtml(dict.footer.addressLabel)}: ${escapeHtml(SITE_CONFIG.ownerAddress)}</p>
      </div>
      <div class="footer-links">
        <strong>${escapeHtml(dict.footer.legalLinksHeading)}</strong>
        <a href="/privacy?lang=${options.locale}">${escapeHtml(dict.nav.privacy)}</a>
        <a href="/terms?lang=${options.locale}">${escapeHtml(dict.nav.terms)}</a>
        ${ecommerceFooterLinks}
        <p style="margin:.5rem 0 0;color:#6b7280;">&copy; ${new Date().getUTCFullYear()} ${escapeHtml(SITE_CONFIG.name)}. ${escapeHtml(dict.footer.allRightsReserved)}</p>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

export function renderPrivacyPage(origin: string, locale: Locale = "vi"): string {
  const dict = t(locale);
  const sectionsHtml = dict.privacyPage.sections
    .map(
      (section) =>
        `<section>\n  <h2>${escapeHtml(section.heading)}</h2>\n  <p>${escapeHtml(section.body)}</p>\n</section>`,
    )
    .join("\n");

  const bodyHtml = `<p>${escapeHtml(dict.privacyPage.intro)}</p>
${sectionsHtml}
${renderPersonalDataControls(locale)}`;

  return renderLegalLayout({
    origin,
    path: "/privacy",
    locale,
    title: dict.privacyPage.title,
    description: dict.privacyPage.description,
    h1: dict.privacyPage.h1,
    bodyHtml,
  });
}

export function renderTermsPage(origin: string, locale: Locale = "vi"): string {
  const dict = t(locale);
  const sectionsHtml = dict.termsPage.sections
    .map(
      (section) =>
        `<section>\n  <h2>${escapeHtml(section.heading)}</h2>\n  <p>${escapeHtml(section.body)}</p>\n</section>`,
    )
    .join("\n");

  const bodyHtml = `<p>${escapeHtml(dict.termsPage.intro)}</p>\n${sectionsHtml}`;

  return renderLegalLayout({
    origin,
    path: "/terms",
    locale,
    title: dict.termsPage.title,
    description: dict.termsPage.description,
    h1: dict.termsPage.h1,
    bodyHtml,
  });
}

export function renderEcommercePolicyPage(
  kind: "payment" | "shipping" | "refund",
  origin: string,
  locale: Locale = "vi",
): string {
  const dict = t(locale);
  const page = dict.ecommercePages[kind];
  const path =
    kind === "payment"
      ? "/payment-policy"
      : kind === "shipping"
        ? "/shipping-policy"
        : "/refund-policy";

  const paragraphs = page.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n");
  const bodyHtml = `${paragraphs}\n<div style="margin-top:1.5rem;">${renderMoitBadgeSlot(undefined, locale)}</div>`;

  return renderLegalLayout({
    origin,
    path,
    locale,
    title: page.title,
    description: page.description,
    h1: page.h1,
    bodyHtml,
  });
}
