# queue-jobs

`cloudflare.config.ts` の `bindings.queue()` と `triggers.queue()` で
Cloudflare Queues の producer/consumer を使う実践例です。
ジョブを投入し、非同期に処理して結果を KV に書きます。

- 公開 URL: <https://cf-seedling-queue-jobs.watanabe3ti.workers.dev/>
- 解説ページ: [`works/queue-jobs.qmd`](../../works/queue-jobs.qmd)
- ガイド: [Gadget 61：Queues](../../guides/61-queues.qmd)

## 構成

```text
queue-jobs/
├── src/index.ts          # fetch（投入）と queue（Consumer）
├── cloudflare.config.ts  # Queue（producer/consumer）+ KV
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `POST /api/jobs` — `{ "label": "..." }` を投入し、id を返す
- `GET /api/jobs/<id>` — 処理前は `pending`、完了後は結果 JSON
- `GET /` — 画面（投入してポーリング表示）

Consumer は `queue` ハンドラでメッセージを受け、結果を KV（`job:<id>`）へ書きます。
初回デプロイ時は Queue と KV namespace が自動プロビジョンされます。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0、lockfile で 1.1.0）

## 動かす

```bash
pnpm install
pnpm run dev
pnpm run check
pnpm run build
pnpm exec cf deploy --dry-run
pnpm run deploy
```

完了までにはバッチ待機（`maxBatchTimeout`）と KV の伝播が入るため、
本番では数十秒かかることがあります（2026-12-12 実測）。

## 注意

- Consumer は最小例です（失敗時のリトライやデッドレターは設定のみ紹介）。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：Queue Jobs（producer/consumer）](../../works/queue-jobs.qmd)
- [Gadget 61：Queues](../../guides/61-queues.qmd)
