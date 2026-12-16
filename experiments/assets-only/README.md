# assets-only

Worker コードなしで静的アセットだけを公開する assets-only Worker の実験です。
`cloudflare.config.ts` から `entrypoint` を省略できます。

- 公開 URL: <https://cf-seedling-assets-only.watanabe3ti.workers.dev/>
- 解説ページ: [`works/assets-only.qmd`](../../works/assets-only.qmd)
- ガイド: [Gadget 63：Pages と Workers Assets の使い分け](../../guides/63-pages-vs-assets.qmd)

## 構成

```text
assets-only/
├── index.html            # Vite の入口（画面）
├── public/
│   └── styles.css        # そのまま配信される
├── cloudflare.config.ts  # entrypoint なし
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

Worker のコード（`src/`）はありません。ビルドは client 側だけで、
Worker バンドルは生成されません（`Total Upload: 0.00 KiB`）。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.1.0）

## 動かす

```bash
pnpm install
pnpm run check
pnpm run build
pnpm exec cf deploy --dry-run
pnpm run deploy
```

## 注意

- 動的な処理（API など）はありません。API と同居させたい場合は entrypoint を足します。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：Assets Only](../../works/assets-only.qmd)
- [Gadget 63：Pages と Workers Assets の使い分け](../../guides/63-pages-vs-assets.qmd)
