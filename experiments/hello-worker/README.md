# hello-worker

cf CLI 1.0 で動かす最小の Worker です。サイト本体（Quarto）とは独立した実験用プロジェクトで、
`cloudflare.config.ts` と Vite プラグインの基本形を確認するために置いています。

- 公開 URL: <https://cf-seedling-hello-worker.watanabe3ti.workers.dev/>
- 解説ページ: [`works/hello-worker.qmd`](../../works/hello-worker.qmd)

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上（`packageManager` は指定していません）
- cf 1.0 系

```bash
node --version
pnpm --version
pnpm install
pnpm exec cf --version
```

## 動かす

```bash
pnpm install
pnpm dev
```

`cf dev` が表示する URL（既定は `http://localhost:5173/`）を開くと
`Hello World!` が返ります。

## ビルドとデプロイ

```bash
# ビルドのみ（.cloudflare/output/v1/ に出力）
pnpm build

# 認証なしでデプロイ内容を検証
pnpm exec cf deploy --dry-run

# 実際にデプロイ（要ログイン）
pnpm exec cf auth login
pnpm deploy
```

## 型チェック

```bash
pnpm check
```

`cf workers types` が `.cloudflare/types/index.d.ts` を生成し、
`tsc --noEmit` が型チェックします。

## 動作確認済み環境

2026-12-12 時点で確認しています。CI（`.github/workflows/experiments.yml`）でも
`cf workers types` / `tsc --noEmit` / `cf build` / `cf deploy --dry-run` を自動確認します。

| 項目 | バージョン |
|---|---|
| OS | macOS（Apple silicon） |
| Node.js | v26.13.1 |
| pnpm | 10.33.2 |
| cf | 1.1.0（`package.json` の `^1.1.0`、lockfile で固定） |
| Vite | 8.4.2 |
| `@cloudflare/vite-plugin` | 2.0.1 系 |
| TypeScript | 7.0.2 |

## 注意

- このプロジェクトは **Cloudflare OS ではありません**。Cloudflare OS には `cf migrate` を適用しません。
- `src/index.ts` は handler の `env` 引数と明示的な `Env` 型を使います。
  `cloudflare:workers` の `env` を直接参照する書き方は、生成型（`.cloudflare/types/`）との循環参照で
  `tsc --noEmit` が失敗することがあります（2026-12-12 に実機で確認）。
- `.cloudflare/` は生成物なのでコミットしません。
- デプロイすると Cloudflare アカウントに Worker が作成されます。不要になったら削除してください。

## 参考

- [実践例：最小の cf Worker（hello-worker）](../../works/hello-worker.qmd)
- [Gadget 56：cf CLI 1.0 概要](../../guides/56-cf-cli-1.0.qmd)
- [Gadget 57：cloudflare.config.ts](../../guides/57-cloudflare-config-ts.qmd)
- [cf: Deploy your first Worker](https://developers.cloudflare.com/cf/get-started/first-worker/)
