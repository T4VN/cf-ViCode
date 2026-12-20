# 🚀 CF-ViCode — AI-First Vibe-Coding Starter Kit on Cloudflare Free Tier

> 🌐 **Language:** [Tiếng Việt](./README.md) | **English**  
> 🔗 Official Docs & Ecosystem: [https://t4vn.com](https://t4vn.com) | Maintained by [T4VN](https://t4vn.com)

**CF-ViCode** is a 100% open-source starter kit designed for **AI Agents** (Claude Code, Gemini CLI, Cursor, Windsurf, OpenAI Codex...) to build full-stack web applications with **\$0 lifetime infrastructure cost** on Cloudflare, 95–100 Google PageSpeed SEO optimization, edge-grade security, and built-in Vietnam legal compliance.

<img width="2879" height="1408" alt="banner" src="https://github.com/user-attachments/assets/e52719eb-a2c8-4ee6-b8a5-1f22df53b8d7" />

---

## ✨ Why CF-ViCode?

When "vibe-coding" with AI, developers and non-tech creators often face high server costs, exposed API keys/passwords, slow unoptimized pages, and missing legal policies. **CF-ViCode** solves all of these out-of-the-box via strict rules in `AGENTS.md`:

- **💸 \$0 Infrastructure Cost (100% Cloudflare Free Tier):** Full-stack Frontend + Backend API running on a single Cloudflare Worker (`src/index.ts`), paired with D1 (SQLite), KV (Cache/Session), R2 (Zero-egress CDN Storage), and Durable Objects (Realtime).
- **⚡ Next-Gen Cloudflare CLI (`cf`):** Manage your entire project, database migrations, secrets, and DNS records directly through agent-friendly `cf` commands (`cf dev`, `cf deploy`).
- **🚀 SEO & Google PageSpeed Ready (95–100 Score):** Enforces Core Web Vitals (`CLS = 0`, `LCP < 1.5s`, system font stacks, `fetchpriority`, lazy loading), JSON-LD Schema, Open Graph tags, and automated `/robots.txt` & `/sitemap.xml`.
- **🔒 Edge-Native Security:** Enforces password hashing via **Web Crypto API (PBKDF2 + random salt)**, encrypted production secrets (`cf workers secrets`), **Cloudflare Turnstile** bot protection on forms, and **Cloudflare Zero Trust** edge protection for `/admin`.
- **🇻🇳 Built-in Vietnam Legal Compliance (2025–2026 Laws):** Automatically generates Vietnamese legal pages and guides founders through compliance for Personal Data Protection (Law 91/2025/QH15), E-Commerce (Law 122/2025/QH15), AI Transparency (Law 134/2025/QH15), and Online Gaming/Social Media (Decree 147/2024/NĐ-CP).

---

## 📂 Project Structure

```text
cf-vicode/
├── AGENTS.md              # Core architecture, security, SEO & legal rules for AI Agents
├── CLAUDE.md              # Auto-loads AGENTS.md for Claude Code
├── GEMINI.md              # Auto-loads AGENTS.md for Gemini CLI / Google AI Studio
├── .cursorrules           # Auto-loads AGENTS.md for Cursor / Windsurf
├── cloudflare.config.ts   # Typed Cloudflare Worker & Static Assets config
├── package.json           # Quick scripts (cf dev, cf build, cf deploy)
├── .dev.vars.example      # Local environment variables template
└── src/
    ├── index.ts           # Cloudflare Worker entry point (Backend API + Frontend)
    ├── config/            # Environment bindings, site.ts, and bilingual i18n.ts dictionary
    ├── api/               # Backend API routes (/api/*, /api/me/personal-data, /api/admin/*)
    ├── migrations/        # Cloudflare D1 SQL migration files (0001_init.sql)
    ├── public/            # Frontend static assets, favicon.svg (64x64), logo.svg, _headers
    └── utils/             # Security (crypto, jwt, turnstile, storage, realtime), seo.ts, compliance.ts
```

Built-in starter routes: `/privacy`, `/terms`, `/robots.txt`, `/sitemap.xml`, `/api/health`.
Verification scripts: `npm run typecheck`, `npm test`, `npm run build`.

---

## 🛠️ Step 1: One-Time Prerequisites

1. **Create a free Cloudflare account:** Sign up at [https://cloudflare.com](https://cloudflare.com).
2. **Get a domain name (Optional):** Purchase any domain (for Vietnam users, `.io.vn`, `.id.vn`, or `.ai.vn` cost around 400k–500k VND for 5 years) and point its Nameservers to Cloudflare.
3. **Install Node.js:** Download and install the latest **Node.js LTS** from [nodejs.org](https://nodejs.org) *(Note: Do not use Bun)*.
4. **Install Cloudflare CLI (`cf`) & authenticate:**
   ```bash
   npm install --global cf
   cf auth login
   ```

---

## 💻 Step 2: Clone CF-ViCode

```bash
git clone https://github.com/T4VN/cf-ViCode
cd cf-ViCode
npm install
```

---

## 🤖 Step 3: Prompt Your AI Agent

Open the `cf-ViCode` folder in your favorite AI coding tool (**Claude Code**, **Gemini CLI**, **Cursor**, **Windsurf**, **VS Code Copilot**) and describe your website naturally.

### 💡 Example Prompts:

* **Portfolio / Tech Blog:**
  > *"Follow AGENTS.md strictly and build a minimalist personal portfolio and tech blog with 100 Google PageSpeed score, an `/admin` dashboard protected by Zero Trust, D1 database storage for posts, and R2 image uploads."*

* **Digital Store / SaaS Landing Page:**
  > *"Using AGENTS.md rules, create a digital product store with secure Web Crypto user authentication, Turnstile-protected forms, D1 order tracking, and all required e-commerce policy pages."*

---

## 👀 Step 4: Local Preview & One-Command Deploy

1. Once the AI finishes coding, it will automatically start a local preview server and give you the localhost URL printed by `cf dev` (e.g., **`http://localhost:5173`**).
2. Review your website in the browser and ask the AI to tweak anything you want.
3. When ready, simply tell your AI Agent: **"Run `cf deploy` for me"** (and optionally ask it to bind your custom domain via `cf dns records create`).

---

## 📄 License
Released under the **MIT License** — Free for personal and commercial use. Contributions are welcome at [T4VN/cf-vicode](https://github.com).
