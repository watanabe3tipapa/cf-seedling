# computer-fs

Cloudflare Computer のファイルシステム（exec なし）を試す最小実験です。
Durable Object の SQLite を正として、`workspace.fs` で読み書きします。

- 公開 URL: <https://cf-seedling-computer-fs.watanabe3ti.workers.dev/>
- 解説ページ: [`computer/01-first-workspace.qmd`](../../computer/01-first-workspace.qmd)
- ガイド: [Gadget 37：Durable Objects 深掘り](../../guides/37-durable-objects.qmd)

## 構成

```text
computer-fs/
├── src/index.ts          # Agent（withWorkspace）と /api/files
├── cloudflare.config.ts  # DO export（sqlite）+ nodejs_compat
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `POST /api/files` — `{path, content}` を書き込みます
- `GET /api/files?path=...` — ファイルを読み出します
- `GET /api/files` — ルートの一覧を返します
- `DELETE /api/files?path=...` — ファイルを消します

DO へのアクセスは `env` バインディングではなく `ctx.exports.Agent` を使います
（生成型との整合のため）。

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.4.0）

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

- 認証なしの実験です。個人情報や秘密を書かないでください。
- バックエンド（Container / Isolate shell / Codemode）は未搭載です。fs のみの構成です。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [Computer コーナー：最初のワークスペース](../../computer/01-first-workspace.qmd)
- [Cloudflare Computer リポジトリ](https://github.com/cloudflare/computer)
