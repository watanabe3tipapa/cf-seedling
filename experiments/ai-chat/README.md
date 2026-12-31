# ai-chat

Workers AI と KV 履歴で小さなチャットを作る実践例です。
会話履歴を KV に保存し、文脈を持続させます。

- 公開 URL: <https://cf-seedling-ai-chat.watanabe3ti.workers.dev/>
- 解説ページ: [`works/ai-chat.qmd`](../../works/ai-chat.qmd)

## 構成

```text
ai-chat/
├── src/index.ts          # 画面と /api/chat・/api/history
├── cloudflare.config.ts  # AI + KV バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `POST /api/chat` — `{session, message}` に答え、履歴を KV へ保存（24時間TTL）
- `GET /api/history?session=...` — 保存された履歴（直近10往復）

モデルは `@cf/mistral/mistral-7b-instruct-v0.1` を使います
（当初採用した llama-3.2-3b は廃止済みのため差し替えました）。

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

ローカルでは AI バインディングはリモート実行が必要で、
応答が返らない場合はフォールバック（エラー応答）になります。

## 注意

- 認証なしです。セッション ID はブラウザ生成のランダム値です。
- AI の利用には無料枠の消費があります。モデル名は実行前に最新の可否を確認してください。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [実践例：AI Chat](../../works/ai-chat.qmd)
- [Gadget 38：Workers AI 活用法](../../guides/38-workers-ai.qmd)
