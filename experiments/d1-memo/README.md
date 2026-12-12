# d1-memo

`cloudflare.config.ts` の `bindings.d1()` で Cloudflare D1 を使う最小の実践例です。
メモを SQL テーブルに保存し、一覧・追加・削除ができます。

- 公開 URL: <https://cf-seedling-d1-memo.watanabe3ti.workers.dev/>
- 解説ページ: [`works/d1-memo.qmd`](../../works/d1-memo.qmd)

## 構成

```text
d1-memo/
├── src/index.ts          # 画面 HTML と /api/memos
├── cloudflare.config.ts  # Worker + D1 バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /` — 画面（Worker が HTML を返す）
- `GET /api/memos` — メモ一覧を JSON で返す
- `POST /api/memos` — `{ "body": "..." }` を保存する（空は 400）
- `DELETE /api/memos?id=...` — 指定行を削除する

テーブルは初回リクエスト時に `CREATE TABLE IF NOT EXISTS` で用意します。
`bindings.d1({ name: "cf-seedling-d1-memo" })` は ID を書きません。
`cf deploy` 時に D1 データベースが自動プロビジョンされます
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

ローカルでは D1 はシミュレーションされます（公開環境のデータとは共有されません）。

## 型チェックとビルド

```bash
pnpm run check      # cf workers types + tsc --noEmit
pnpm run build      # cf build
pnpm exec cf deploy --dry-run
```

## デプロイ

```bash
pnpm exec cf auth login
pnpm run deploy     # cf deploy（初回は D1 データベースを自動作成する）
```

CI やスクリプトでは `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を使います。

## 注意

- このメモは認証なしです。誰でも読み書き・削除できます。公開範囲に注意してください。
- スキーマは初回リクエストで作る最小構成です。本格運用では migration で管理してください。
- このプロジェクトは **Cloudflare OS ではありません**。Cloudflare OS には `cf migrate` を適用しません。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：D1 Memo（bindings.d1() の自動プロビジョン）](../../works/d1-memo.qmd)
- [config.ts 特集：バインディング](../../config/03-bindings.qmd)
- [Gadget 39：D1 データベース](../../guides/39-d1-database.qmd)
