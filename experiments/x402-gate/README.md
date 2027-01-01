# x402-gate

x402 の課金ミドルウェア（`x402-hono`）で有料エンドポイントを作る実験です。
テストネット（`base-sepolia`）で、402チャレンジの発行と署名検証までを確認します。

- 公開 URL: <https://cf-seedling-x402-gate.watanabe3ti.workers.dev/>
- 解説ページ: [`pay/01-first-402.qmd`](../../pay/01-first-402.qmd)

## 構成

```text
x402-gate/
├── src/index.ts          # Hono アプリ（/free と /premium）
├── pay-test.mjs          # クライアント試行スクリプト（一時ウォレットで署名→検証→残高不足エラー）
├── cloudflare.config.ts  # Worker 定義（バインディングなし）
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `GET /free` — 無料で返ります
- `GET /premium` — 支払いなしでは 402 と支払い条件（accepts）を返します

受取先（`payTo`）は実験用のダミーアドレスです。実際のお金は動きません。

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

## クライアント試行

```bash
node pay-test.mjs
# 一時ウォレットを生成し、署名付きで再試行します。
# 資金がないため、サーバー側の検証で invalid_exact_evm_insufficient_balance になります。
```

サーバー側は `x402-hono` 1.2.0、クライアントは世代の合う `x402-fetch` 1.2.0 を使います
（v2系クライアントとは形が合わず失敗します）。

## 注意

- テストネット専用の実験です。本番ネットワークや本番価格にしないでください。
- 秘密鍵はスクリプト内で一時生成するのみで、リポジトリへ保存しません。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [Pay コーナー：最初の402](../../pay/01-first-402.qmd)
- [Agentic Payments（公式）](https://developers.cloudflare.com/agents/tools/payments/)
