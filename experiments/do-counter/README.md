# do-counter

`cloudflare.config.ts` の `exports.durableObject()` と `ctx.exports` で
Durable Objects を使う最小の実践例です。厳密に数えるカウンタを公開します。

- 公開 URL: <https://cf-seedling-do-counter.watanabe3ti.workers.dev/>
- 解説ページ: [`works/do-counter.qmd`](../../works/do-counter.qmd)

## 構成

```text
do-counter/
├── src/index.ts          # Counter クラスと画面/API
├── cloudflare.config.ts  # Worker + DO export（sqlite）
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /` — 画面
- `GET /api/count` — 現在の値
- `POST /api/count` — 1 増やす（DO 内で直列化されるため取りこぼしなし）
- `POST /api/reset` — 0 に戻す

DO へのアクセスは `env` バインディングではなく `ctx.exports.Counter` を使います。
クラスは `cloudflare:workers` の `DurableObject` 基底クラスを継承します。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0、lockfile で 1.1.0）

## 動かす

```bash
pnpm install
pnpm run dev
pnpm run check      # cf workers types + tsc --noEmit
pnpm run build      # cf build
pnpm exec cf deploy --dry-run
pnpm run deploy     # cf deploy（初回は Counter クラスを作成する）
```

## 注意

- デプロイ直後は伝播待ちで一時的に 1042 エラーになることがあります（2026-12-12 に観測）。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：DO Counter（ctx.exports と厳密カウンタ）](../../works/do-counter.qmd)
- [Gadget 37：Durable Objects 深掘り](../../guides/37-durable-objects.qmd)
- [実践例：KV Counter](../../works/kv-counter.qmd)
