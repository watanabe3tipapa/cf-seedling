# carousel-navi

国立国会図書館「リサーチ・ナビ」の調べ方案内・特別コレクションを
carousel でめぐる小さなビューアです。Cloudflare Workers の実践例として、
サイト本体（Quarto）とは独立して動かします。

- 公開 URL: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/>
- 解説ページ: [`works/carousel-navi.qmd`](../../works/carousel-navi.qmd)
- データ: [レファレンス協同データベース API 2.0](https://crd.ndl.go.jp/jp/help/general/help_07.html)

## 構成

```text
carousel-navi/
├── src/index.ts        # /api/search と静的アセットの入口
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── wrangler.jsonc      # Worker + Static Assets
└── package.json
```

- `/api/search?q=地図&type=manual&limit=20`
  - `type`: `manual`（調べ方案内）または `collection`（特別コレクション）
  - NDL API の XML を JSON に正規化
  - Cache API で 1 時間キャッシュ
- `/api/health` で稼働確認
- お気に入りはブラウザの `localStorage` のみ（サーバー保存なし）

## 前提条件

- Node.js: 22 LTS 以上
- pnpm: 10.x 以上
- wrangler: `package.json` で固定（4.77.0）

## 動かす

```bash
pnpm install
pnpm dev        # http://localhost:8787
```

## デプロイ

```bash
pnpm deploy     # wrangler deploy
```

このプロジェクトは、検証済みの wrangler でデプロイしています。
`cf` 1.0 / `cloudflare.config.ts` への移行は今後の課題です
（[config.ts 特集](../../config/index.qmd) を参照）。

## 注意

- レファ協 API は無認証・オープンアクセスですが、過度なリクエストは避けてください。
- 取得データの再利用条件はレファ協の利用規約に従います。
- 本ツールは非公式です。国立国会図書館および Cloudflare, Inc. とは関係ありません。
