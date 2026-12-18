import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "cf-vicode-app",
    entrypoint: "./src/index.ts",
    compatibilityDate: "2026-12-01",
  },
});
