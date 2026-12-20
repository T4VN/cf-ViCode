import type { Env } from "../config/env.ts";
import { getSessionFromRequest } from "../utils/jwt.ts";

export interface AdminIdentity {
  email?: string;
  sub?: string;
  authMethod: "zero-trust" | "jwt";
}

export type AdminAuthResult =
  | { ok: true; identity: AdminIdentity }
  | { ok: false; response: Response };

const ZERO_TRUST_GUIDANCE =
  "Enable Cloudflare Zero Trust (Cloudflare Access) on /admin/* and /api/admin/*, or sign in with an admin JWT session cookie.";

function parseAdminEmails(raw: string | undefined): Set<string> {
  const emails = new Set<string>();
  if (!raw) {
    return emails;
  }
  for (const entry of raw.split(",")) {
    const normalized = entry.trim().toLowerCase();
    if (normalized) {
      emails.add(normalized);
    }
  }
  return emails;
}

export async function requireAdmin(request: Request, env: Env): Promise<AdminAuthResult> {
  const cfAssertion = request.headers.get("Cf-Access-Jwt-Assertion")?.trim();
  const cfEmail = request.headers.get("Cf-Access-Authenticated-User-Email")?.trim().toLowerCase();

  if (cfAssertion) {
    const allowedAdmins = parseAdminEmails(env.ADMIN_EMAILS);
    if (cfEmail && allowedAdmins.has(cfEmail)) {
      return {
        ok: true,
        identity: { email: cfEmail, authMethod: "zero-trust" },
      };
    }
    return {
      ok: false,
      response: Response.json(
        {
          error: "Forbidden: Cloudflare Access identity is not in ADMIN_EMAILS.",
          guidance: ZERO_TRUST_GUIDANCE,
        },
        { status: 403 },
      ),
    };
  }

  const session = await getSessionFromRequest(request, env.JWT_SECRET);
  if (!session) {
    return {
      ok: false,
      response: Response.json(
        {
          error: "Unauthorized: Admin authentication required.",
          guidance: ZERO_TRUST_GUIDANCE,
        },
        { status: 401 },
      ),
    };
  }

  if (session.role !== "admin") {
    return {
      ok: false,
      response: Response.json(
        {
          error: "Forbidden: Admin role required.",
          guidance: ZERO_TRUST_GUIDANCE,
        },
        { status: 403 },
      ),
    };
  }

  return {
    ok: true,
    identity: {
      sub: typeof session.sub === "string" ? session.sub : undefined,
      email: typeof session.email === "string" ? session.email : undefined,
      authMethod: "jwt",
    },
  };
}
