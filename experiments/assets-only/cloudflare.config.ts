import { defineConfig } from "cf/config";

// entrypoint を持たない assets-only Worker。
// 静的アセットの置き場所は Vite のビルド出力が決める。
export default defineConfig({
  worker: {
    name: "cf-seedling-assets-only",
    compatibilityDate: "2026-12-09",
  },
});
