import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-kv-counter",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
    env: {
      COUNTER: bindings.kv(),
    },
  },
});
