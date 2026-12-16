# workflow-hello

`cloudflare.config.ts` の `exports.workflow()` で宣言した
Cloudflare Workflows の最小実験です。
インスタンスを起動し、状態の遷移（queued → running → complete）を公開URLで確認できます。

- 公開 URL: <https://cf-seedling-workflow-hello.watanabe3ti.workers.dev/>
- 解説ページ: [`works/workflow-hello.qmd`](../../works/workflow-hello.qmd)
- ガイド: [Gadget 65：Workflows と Containers の概観](../../guides/65-workflows-and-containers.qmd)

## 構成

```text
workflow-hello/
├── src/index.ts          # Greeter Workflow と起動/確認API
├── cloudflare.config.ts  # Worker + Workflow export
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `POST /api/workflows` — `{ "label": "..." }` でインスタンスを起動
- `GET /api/workflows/<id>` — 状態と結果（output）を返す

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

## 注意

- インスタンス取得は `await ctx.exports.Greeter.get(id)` と await が必要です。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：Workflow Hello](../../works/workflow-hello.qmd)
- [Gadget 65：Workflows と Containers の概観](../../guides/65-workflows-and-containers.qmd)
