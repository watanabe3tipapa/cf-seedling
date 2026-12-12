import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-r2-files",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
    env: {
      FILES: bindings.r2({ name: "cf-seedling-r2-files" }),
    },
  },
});
