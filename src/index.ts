import type { Env } from "./config/env";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Xử lý Backend API trên Cloudflare Worker
    if (url.pathname.startsWith("/api/")) {
      if (url.pathname === "/api/health") {
        return Response.json({
          status: "ok",
          runtime: "Cloudflare Workers + Vite",
          timestamp: new Date().toISOString(),
        });
      }

      return Response.json({ error: "API endpoint not found" }, { status: 404 });
    }

    return new Response("Not Found", { status: 404 });
  },
};
