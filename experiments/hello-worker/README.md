# hello-worker

cf CLI 1.0 で動かす最小の Worker です。サイト本体（Quarto）とは独立した実験用プロジェクトで、
`cloudflare.config.ts` と Vite プラグインの基本形を確認するために置いています。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上（`packageManager` は指定していません）
- cf 1.0 系

```bash
node --version
pnpm --version
cf --version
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

## 注意

- このプロジェクトは **Cloudflare OS ではありません**。Cloudflare OS には `cf migrate` を適用しません。
- `.cloudflare/` は生成物なのでコミットしません。
- デプロイすると Cloudflare アカウントに Worker が作成されます。不要になったら削除してください。

## 参考

- [Gadget 55：cf CLI 1.0 概要](../../guides/55-cf-cli-1.0.qmd)
- [Gadget 56：cloudflare.config.ts](../../guides/56-cloudflare-config-ts.qmd)
- [cf: Deploy your first Worker](https://developers.cloudflare.com/cf/get-started/first-worker/)
