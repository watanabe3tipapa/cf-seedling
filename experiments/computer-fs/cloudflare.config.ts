import { defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-computer-fs",
    compatibilityDate: "2026-06-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    exports: {
      Agent: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
