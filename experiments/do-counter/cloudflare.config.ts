import { defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-do-counter",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
    exports: {
      Counter: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
