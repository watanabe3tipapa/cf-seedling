import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-x402-gate",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
  },
});
