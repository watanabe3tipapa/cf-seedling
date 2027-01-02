import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-carousel-navi",
    compatibilityDate: "2026-03-17",
    entrypoint,
    observability: {
      enabled: true,
    },
    assets: {
      // API だけ Worker を先に通し、画面は Vite の静的アセットを優先する。
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      FAVORITES: bindings.kv(),
      SUMMARIES: bindings.kv(),
      AI: bindings.ai(),
      CRD_API_ORIGIN: bindings.text("https://crd.ndl.go.jp"),
      NDL_LIB_ID: bindings.text("1110001"),
    },
  },
});
