import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-cron-ping",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
    triggers: [
      triggers.scheduled({ schedule: "*/5 * * * *" }),
    ],
    env: {
      RUNS: bindings.kv(),
    },
  },
});
