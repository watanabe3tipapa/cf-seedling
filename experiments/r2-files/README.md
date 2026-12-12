# r2-files

`cloudflare.config.ts` の `bindings.r2()` で R2 バケットを使う実験です。
ファイルのアップロード・一覧・ダウンロード・削除ができます。

- ローカル動作: 確認済み（`cf dev` でアップロード→一覧→ダウンロード→削除）
- 本番デプロイ: **未デプロイ**。アカウントで R2 を有効化する必要があります（下記）
- 解説ページ: [`works/r2-files.qmd`](../../works/r2-files.qmd)

## 構成

```text
r2-files/
├── src/index.ts          # 画面 HTML と /api/files
├── cloudflare.config.ts  # Worker + R2 バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /` — 画面
- `GET /api/files` — ファイル一覧（key / size / uploaded）
- `POST /api/files` — multipart/form-data の `file` を保存
- `GET /api/files/<key>` — ダウンロード
- `DELETE /api/files?key=<key>` — 削除

## 本番デプロイに必要な事前作業（重要）

KV / D1 と違い、R2 バケットは自動プロビジョンされません。
バインディングで名前を指定しても、バケットが無いとデプロイが失敗します
（`10085 R2 bucket not found`、さらにアカウントで R2 自体が未有効だと `10042`）。

1. Cloudflare ダッシュボードで R2 を有効化する（アカウント所有者の操作）
1. バケットを作成する: `pnpm exec cf r2 buckets create --name cf-seedling-r2-files`
1. `pnpm run deploy` でデプロイする

## 動かす（ローカル）

```bash
pnpm install
pnpm run dev
curl -F file=@./some.txt http://localhost:5173/api/files
curl http://localhost:5173/api/files
```

## 型チェックとビルド

```bash
pnpm run check
pnpm run build
pnpm exec cf deploy --dry-run
```

## 注意

- 認証なしです。公開する場合はアップロード制限と認証を検討してください。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：R2 Files（バケット事前作成が必要）](../../works/r2-files.qmd)
- [Gadget 40：R2 オブジェクトストレージ](../../guides/40-r2-storage.qmd)
