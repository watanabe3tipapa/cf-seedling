# mercury-editor

mercury-editor（Vite SPA）のビルド成果物を Cloudflare Workers Static Assets
へ公開する実験です。vinext の診断で対象外と判断した経緯も含めます。

- 公開 URL: <https://cf-seedling-mercury-editor.watanabe3ti.workers.dev/>
- 解説ページ: [`works/mercury-editor.qmd`](../../works/mercury-editor.qmd)
- ガイド: [Gadget 66：vinext とラチェット](../../guides/66-vinext.qmd)

## 仕組み

1. `scripts/build-assets.mjs` が固定 SHA（`mercury.sha`）の mercury-editor を
   `vendor/mercury-editor` へ clone し、`npm ci` と `npm run build` を実行します
1. 成果物 `packages/editor/dist` を `cf deploy <dist>` で assets-only Worker へ公開します
1. SPA フォールバックは `cloudflare.config.ts` の `assets.notFoundHandling` で指定します

mercury-editor 側のコードは変更しません。vendor は `.gitignore` 対象です。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- git / npm（vendor の clone とビルドに使います）
- `cf`: `package.json` で固定（^1.4.0）

## 動かす

```bash
pnpm install
pnpm run build    # vendor の clone（初回のみ）＋ npm ci ＋ editor の build
cf deploy vendor/mercury-editor/packages/editor/dist
```

CI では専用ワークフロー（`.github/workflows/mercury-experiment.yml`）が
同じ手順で clone・ビルド・dry-run を行います。mercury-editor は非公開リポジトリのため、
CI の clone には `MERCURY_TOKEN` シークレット（対象リポジトリ読み取り専用のきめ細かいトークン）を使います。

## 注意

- 成果物は sourcemap を含みます（288 ファイル・約35 MB）。公開範囲とサイズに注意してください
- `/api/ollama` 前提のローカル連携機能は本番配信ではそのままでは使えません
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` と `vendor/` は生成物・外部コードのためコミットしません。

## 参考

- [実践例：Mercury Editor を Cloudflare へ公開する](../../works/mercury-editor.qmd)
- [Gadget 66：vinext とラチェット](../../guides/66-vinext.qmd)
