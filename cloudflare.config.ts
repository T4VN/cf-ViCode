import { defineConfig /* , bindings, exports */ } from "cf/config";

export default defineConfig({
  worker: {
    name: "cf-vicode-app",
    entrypoint: "./src/index.ts",
    compatibilityDate: "2026-12-01",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "none",
      runWorkerFirst: ["/api/*"],
    },
    // Uncomment bindings & exports as you enable Cloudflare Free Tier services:
    // env: {
    //   DB: bindings.d1({ name: "cf-vicode-db" }),
    //   KV: bindings.kv(),
    //   BUCKET: bindings.r2({ name: "cf-vicode-assets" }),
    //   APP_ENV: bindings.text("production"),
    //   // Never hardcode secrets here — manage them via `.dev.vars` (local)
    //   // and `cf workers secrets update <NAME>` (production).
    // },
    // exports: {
    //   RealtimeRoom: exports.durableObject({ storage: "sqlite" }),
    // },
  },
});
