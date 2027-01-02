# experiments/

cf CLI 1.0 や Cloudflare プラットフォームを試すための、サイト本体から独立した実験用プロジェクト置き場です。
Quarto のレンダリング対象には含めていません。

| ディレクトリ | 内容 |
|---|---|
| `hello-worker/` | `cloudflare.config.ts` と Vite プラグインの最小構成 |
| `kv-counter/` | `bindings.kv()` で KV を使うカウンタ（自動プロビジョンの実例） |
| `d1-memo/` | `bindings.d1()` で D1 を使うメモ（自動プロビジョンの実例） |
| `do-counter/` | Durable Objects（`exports.durableObject` + `ctx.exports`）の厳密カウンタ |
| `r2-files/` | R2 ファイル保存の実験（ローカル検証済み。本番は要有効化） |
| `queue-jobs/` | Queues の producer/consumer（結果は KV） |
| `cron-ping/` | Cron の定期実行（結果を KV へ） |
| `assets-only/` | コードなしの assets-only Worker |
| `ai-chat/` | Workers AI と KV 履歴のチャット |
| `workflow-hello/` | Workflows のライフサイクル（`exports.workflow`） |
| `computer-fs/` | Cloudflare Computer の fs のみ実験（exec なし） |
| `x402-gate/` | x402 課金ゲート（402チャレンジの実測） |
| `computer-codemode/` | Codemode バックエンドの実験（ローカル検証済み・本番は有料プラン要） |
| `mercury-editor/` | Mercury Editor の公開実験（専用ワークフローでビルド確認） |
| `carousel-navi/` | cf 1.0 + Vite で公開中の実践例。Wrangler からの移行記録も兼ねる |

## 動作確認済み環境と CI

2026-12-12 時点の確認環境です（個別の詳細は各プロジェクトの README を参照）。

| 項目 | バージョン |
|---|---|
| OS | macOS（Apple silicon） |
| Node.js | v26.13.1 |
| pnpm | 10.33.2 |
| cf | 1.0.0 |
| Vite | 8.4.2 |

GitHub Actions（`.github/workflows/experiments.yml`）で、`hello-worker` / `kv-counter` / `d1-memo` / `do-counter` /
`r2-files` / `queue-jobs` / `cron-ping` / `assets-only` /
`ai-chat` / `workflow-hello` / `computer-fs` / `x402-gate` / `carousel-navi` の
`pnpm install --frozen-lockfile` / `pnpm run check` / `pnpm run build` / `cf deploy --dry-run`
を自動確認しています。`cf deploy` 本体は認証が必要なため CI では dry-run までを確認します。

## 方針

- 実験は小さく始め、`cf deploy --dry-run` までで確認してからデプロイする
- 認証情報はコミットしない（`.dev.vars*` / `.env*` は gitignore）
- Cloudflare OS 本体には `cf migrate` を適用しない
- 実験で得た知見は `guides/` の該当ページに還元する
- 設定ファイルの読み方・書き方は [config.ts 特集](../config/index.qmd) にまとめる
