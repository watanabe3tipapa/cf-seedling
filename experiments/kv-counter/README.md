# kv-counter

`cloudflare.config.ts` の `bindings.kv()` で Workers KV を使う最小の実践例です。
KV に数値を 1 つ保存し、画面のボタンで増やします。

- 公開 URL: <https://cf-seedling-kv-counter.watanabe3ti.workers.dev/>
- 解説ページ: [`works/kv-counter.qmd`](../../works/kv-counter.qmd)

## 構成

```text
kv-counter/
├── src/index.ts          # 画面 HTML と /api/count
├── cloudflare.config.ts  # Worker + KV バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /` — 画面（Worker が HTML を返す）
- `GET /api/count` — 現在の値を JSON で返す
- `POST /api/count` — 値を 1 増やして返す
- 値の保存先キーは `count` の 1 つだけ

`bindings.kv()` は ID を書きません。`cf deploy` 時に namespace
`cf-seedling-kv-counter-counter` が自動プロビジョンされます
（2026-12-12 の実デプロイで確認）。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0、lockfile で 1.1.0）

```bash
node --version
pnpm --version
pnpm install
pnpm exec cf --version
```

## 動かす

```bash
pnpm install
pnpm run dev        # cf dev（既定は http://localhost:5173/）
```

ローカルでは KV はシミュレーションされます（実 namespace の値は共有されません）。

## 型チェックとビルド

```bash
pnpm run check      # cf workers types + tsc --noEmit
pnpm run build      # cf build
pnpm exec cf deploy --dry-run
```

## デプロイ

```bash
pnpm exec cf auth login
pnpm run deploy     # cf deploy（初回は KV namespace を自動作成する）
```

CI やスクリプトでは `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を使います。

## 注意

- KV は結果整合です。書き込み直後の読み取りや、同時書き込みで値が期待とずれることがあります。
  厳密なカウンタが必要なら Durable Objects や D1 を検討してください。
- このプロジェクトは **Cloudflare OS ではありません**。Cloudflare OS には `cf migrate` を適用しません。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：KV Counter（bindings.kv() の自動プロビジョン）](../../works/kv-counter.qmd)
- [config.ts 特集：バインディング](../../config/03-bindings.qmd)
- [Gadget 41：KV とキャッシュ](../../guides/41-kv-and-cache.qmd)
