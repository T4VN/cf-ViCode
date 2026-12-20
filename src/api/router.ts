import type { Env } from "../config/env.ts";
import { clearSessionCookie, getSessionFromRequest } from "../utils/jwt.ts";
import { requireAdmin } from "./admin.ts";

interface UserPersonalDataRow {
  id: string;
  email: string;
  role: string;
  privacy_consented_at: string;
  created_at: string;
  updated_at: string;
}

export async function handleApiRequest(
  request: Request,
  env: Env,
  _ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (method === "GET" && pathname === "/api/health") {
    return Response.json({
      status: "ok",
      runtime: "Cloudflare Workers + Vite",
      timestamp: new Date().toISOString(),
    });
  }

  if (method === "GET" && pathname === "/api/admin/health") {
    const auth = await requireAdmin(request, env);
    if (!auth.ok) {
      return auth.response;
    }
    return Response.json({
      status: "ok",
      scope: "admin",
      authMethod: auth.identity.authMethod,
      email: auth.identity.email ?? null,
    });
  }

  if (pathname === "/api/me/personal-data" && (method === "GET" || method === "DELETE")) {
    const session = await getSessionFromRequest(request, env.JWT_SECRET);
    const userId = typeof session?.sub === "string" ? session.sub : "";
    if (!session || !userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!env.DB) {
      return Response.json(
        {
          error: "D1 database binding (DB) is not configured.",
          guidance:
            "Uncomment DB: bindings.d1({ name: \"cf-vicode-db\" }) in cloudflare.config.ts and apply migrations with `npm run db:migrate:local`.",
        },
        { status: 501 },
      );
    }

    if (method === "GET") {
      const user = await env.DB.prepare(
        "SELECT id, email, role, privacy_consented_at, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
      )
        .bind(userId)
        .first<UserPersonalDataRow>();

      if (!user) {
        return Response.json({ error: "User record not found." }, { status: 404 });
      }
      return Response.json({ user });
    }

    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    return Response.json(
      { deleted: true, id: userId },
      {
        status: 200,
        headers: {
          "Set-Cookie": clearSessionCookie(request.url),
        },
      },
    );
  }

  return Response.json({ error: "API endpoint not found" }, { status: 404 });
}
