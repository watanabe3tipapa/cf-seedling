import { defineConfig } from "cf/config";

// assets-only Worker（コードなし）。
// 静的アセットの中身は vendor の mercury-editor ビルド出力が決めます。
export default defineConfig({
  worker: {
    name: "cf-seedling-mercury-editor",
    compatibilityDate: "2026-12-09",
    assets: {
      // /editor への直接アクセスを index.html へ戻す（SPA フォールバック）
      notFoundHandling: "single-page-application",
    },
  },
});
