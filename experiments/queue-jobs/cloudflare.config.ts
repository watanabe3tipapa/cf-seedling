import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-queue-jobs",
    compatibilityDate: "2026-12-09",
    entrypoint,
    observability: {
      enabled: true,
    },
    triggers: [
      triggers.queue({
        name: "cf-seedling-queue-jobs",
        maxBatchSize: 5,
        maxBatchTimeout: 5,
      }),
    ],
    env: {
      JOBS: bindings.queue({ name: "cf-seedling-queue-jobs" }),
      RESULTS: bindings.kv(),
    },
  },
});
