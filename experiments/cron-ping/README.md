# cron-ping

`cloudflare.config.ts` の `triggers.scheduled()` で定期実行し、
実行結果を KV に残す最小の実践例です（5分間隔）。

- 公開 URL: <https://cf-seedling-cron-ping.watanabe3ti.workers.dev/>
- 解説ページ: [`works/cron-ping.qmd`](../../works/cron-ping.qmd)
- ガイド: [Gadget 62：Cron で定期実行する](../../guides/62-cron-scheduled.qmd)

## 構成

```text
cron-ping/
├── src/index.ts          # scheduled ハンドラと確認用 fetch
├── cloudflare.config.ts  # Cron トリガー + KV
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /` — 最後の実行結果を表示
- `GET /api/last` — 最後の実行レコード（cron / scheduledTime / executedAt）

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0）

## 動かす

```bash
pnpm install
pnpm run dev
pnpm run check
pnpm run build
pnpm exec cf deploy --dry-run
pnpm run deploy
```

ローカルでの手動発火（Local Explorer API）はこの環境では通りませんでした
（`owner unavailable`）。本番では時刻境界を待って確認します。

## 注意

- KV は結果整合のため、書いた直後の読み取りが古いことがあります。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：Cron Ping](../../works/cron-ping.qmd)
- [Gadget 62：Cron で定期実行する](../../guides/62-cron-scheduled.qmd)
