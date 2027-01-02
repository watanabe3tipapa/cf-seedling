import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-computer-codemode",
    compatibilityDate: "2026-06-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    exports: {
      Agent: exports.durableObject({ storage: "sqlite" }),
    },
    env: {
      LOADER: bindings.workerLoader(),
      Agent: bindings.durableObject({
        worker: "cf-seedling-computer-codemode",
        exportName: "Agent",
      }),
    },
  },
});
