import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-hello-worker",
    entrypoint,
    compatibilityDate: "2026-12-09",
    env: {
      WORLD: bindings.text("World"),
    },
  },
});
