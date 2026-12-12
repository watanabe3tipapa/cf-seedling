# carousel-navi

国立国会図書館「リサーチ・ナビ」の調べ方案内・特別コレクションを
carousel でめぐる小さなビューアです。cf CLI 1.0 の `cloudflare.config.ts` と
Vite バンドラを使う実践例として、サイト本体（Quarto）とは独立して動かします。

- 公開 URL: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/>
- 解説ページ: [`works/carousel-navi.qmd`](../../works/carousel-navi.qmd)
- データ: [レファレンス協同データベース API 2.0](https://crd.ndl.go.jp/jp/help/general/help_07.html)

## 構成

```text
carousel-navi/
├── index.html            # Vite の入口。画面の HTML
├── public/
│   ├── styles.css        # carousel / レスポンシブ
│   └── app.js            # 検索・お気に入り・ドラッグ操作
├── src/index.ts          # Worker（/api/search と /api/health）
├── cloudflare.config.ts  # Worker・静的アセット・バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `/api/search?q=地図&type=manual&limit=20`
  - `type`: `manual`（調べ方案内）または `collection`（特別コレクション）
  - NDL API の XML を JSON に正規化
  - Cache API で 1 時間キャッシュ
- `/api/health` で稼働確認
- `/api/favorites`（GET/PUT/DELETE）でお気に入りを KV へ同期（クライアント ID 単位）
- `/api/summarize`（POST）で Workers AI による要約（使えない場合は要約なしで返す）
- `/api/*` だけ Worker を先に通し、画面は Vite の静的アセットを優先
- お気に入りは `localStorage` に保存し、クライアント ID 単位で KV へ同期する（アカウントなし）

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0、lockfile で 1.1.0）

```bash
node --version
pnpm --version
pnpm exec cf --version
```

## 動かす

```bash
pnpm install
pnpm run dev        # cf dev（既定は http://localhost:5173/）
```

## 型チェックとビルド

```bash
pnpm run types      # cf workers types → .cloudflare/types/
pnpm run check      # 型チェック
pnpm run build      # cf build → .cloudflare/output/v1/
```

## デプロイ

対話環境では cf にログインしてからデプロイします。

```bash
pnpm exec cf auth login
pnpm run deploy     # cf deploy
```

CI やスクリプトでは API トークンを使います。

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... pnpm run deploy
```

`cf deploy --dry-run` は認証なしで、アップロードせずに内容を検証できます。

```bash
pnpm exec cf deploy --dry-run
```

## 注意

- このプロジェクトは **Cloudflare OS ではありません**。Cloudflare OS には `cf migrate` を適用しません。
- レファ協 API は無認証・オープンアクセスですが、過度なリクエストは避けてください。
- 取得データの再利用条件はレファ協の利用規約に従います。
- 本ツールは非公式です。国立国会図書館および Cloudflare, Inc. とは関係ありません。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：Carousel Navi を cf 1.0 へ移行する](../../works/carousel-navi.qmd)
- [Gadget 57：cloudflare.config.ts](../../guides/57-cloudflare-config-ts.qmd)
- [Gadget 58：cf migrate](../../guides/58-cf-migrate-wrangler.qmd)
- [Gadget 59：cf のビルド・デプロイと CI](../../guides/59-cf-build-deploy-ci.qmd)
