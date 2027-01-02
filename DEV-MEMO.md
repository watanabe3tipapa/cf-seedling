# DEV-MEMO.md

cf-seedling の設計・実装・検証の記録です。
「なぜこの構成にしたか」「何を確認済みで、何が未検証か」を残すことを目的にしています。

## 目的

Cloudflare OS と Cloudflare プラットフォームの「使い方」「自分なりの付き合い方」を、
Quarto の静的サイトと実験プロジェクトとして育てる。

- **対象**: Cloudflare OS（macOS / QNAP NAS でのセルフホスト）と Cloudflare の各製品
- **形式**: 1 トピック 1 ページの Gadget ＋ 通しで読める入門チュートリアル
- **方針**: 公式の写経ではなく、実際に動かした記録・失敗・判断理由を残す
- **現在地**: v0.1.0 の内容を GitHub Pages で公開中。v0.2.0 で品質を上げる

## 統合の経緯

cf-seedling は、次の 2 リポジトリを統合したものです。

| リポジトリ | 役割 | 統合方法 |
|---|---|---|
| `cfos-showcase` | 55 本の Gadget を持つ Quarto サイト（主系列） | そのまま base として取り込み |
| `cfos-sandbox` | 4 本の入門チュートリアルを持つ Quarto サイト（前身） | `tutorials/` に subtree merge（履歴保持） |

- showcase の履歴を `main` の土台にした
- sandbox は `git merge -s ours` ＋ `git read-tree --prefix=tutorials/` で履歴ごと取り込んだ
- sandbox 側の `_quarto.yml` / CI / styles / images は重複するため削除し、showcase 側に一本化した
- 除外したガイド: `17-startup-and-healthchecks.qmd` / `18-monitoring-and-alerting.qmd`
  - 番号は再利用せず、意図的な欠番として残す
  - 参照していた 22 箇所は、ログ・障害対応・保守の既存ガイドへ張り替えた
- 移行元の 2 リポジトリは、2026-12-09 に **Private + Archived** へ変更した
  - `watanabe3tipapa/cfos-showcase`
  - `watanabe3tipapa/cfos-sandbox`
  - 説明欄に cf-seedling へ統合済みであることを明記

## v0.1.0 の決定事項

| # | 項目 | 決定 |
|---|---|---|
| 1 | サイト名 | **Cloudflare Seedling — 使い方と付き合い方** |
| 2 | キャッチコピー | **Cloudflare の使い方は、覚えるものではなく、付き合いながら育てるもの。** |
| 3 | 構成 | リポジトリ直下の Quarto サイト ＋ `experiments/` ＋ `scripts/` |
| 4 | ガイド数 | 53（継承）＋ 5（cf CLI 1.0）＝ **58** |
| 5 | 入門 | Cloudflare OS 入門 4 本を `tutorials/`、cf CLI 1.0 の CLI 入門 5 本を `cli/` に配置 |
| 6 | 図鑑 | archify で生成した 6 枚のインタラクティブ図を `zukan/` に配置 |
| 7 | 公開範囲 | v0.1.0 の内容を公開。品質改善は v0.2.0 以降 |
| 8 | Cloudflare OS | Wrangler + `pnpm run-local` のまま。`cf migrate` は適用しない |
| 9 | cf CLI 1.0 | 自前の Worker / Gadget 実験でのみ使う |
| 10 | README | okf-seedling の構成・文体を踏襲した日英 2 版。連絡先 / 公開サイト / コントリビューションは載せない |
| 11 | ライセンス | 本文 CC BY 4.0、コード Apache-2.0 |
| 12 | config.ts 特集 | `cloudflare.config.ts` を基本形・バインディング・モード・移行・レシピの 5 本で掘り下げる |

## Cloudflare OS と cf CLI 1.0 の切り分け

もっとも混同しやすいポイントなので、明示的に分けて扱う。

| 観点 | Cloudflare OS | cf CLI 1.0 |
|---|---|---|
| 正体 | Workers 上に構築された AI 生産性環境 | Cloudflare 全体を扱う CLI |
| 設定 | `wrangler.jsonc` / `wrangler.toml` | `cloudflare.config.ts` |
| ビルド | Wrangler + Vite 7 系 | Vite 8 / Vite+、または Wrangler バンドラ |
| 起動 | `pnpm run-local` | `cf dev` |
| バージョン管理 | 上流の `pnpm@11.17.0` に従う | `cf@1.0.0` |
| このリポジトリでの扱い | 触らずに観察・運用 | `experiments/` で試す |

**禁止事項**: `cloudflare-os` に対して `cf migrate` を実行しない。
cf のプロジェクトコマンドは `cloudflare.config.ts` を読むため、Wrangler 設定を無視した
生成が起こり得る。既存 Wrangler プロジェクトを移行する場合も、必ず `cf migrate --dry-run`
から始める。

## リポジトリ構成

```
cf-seedling/
├── _quarto.yml                  # サイト設定（テーマ / ナビ / リソース）
├── index.qmd                    # LP（ヒーロー＋全 Gadget 一覧）
├── tutorials/                   # Cloudflare OS 入門
│   ├── index.qmd
│   ├── 02-macos.qmd
│   ├── 03-qnap.qmd
│   ├── 04-gatekeeper.qmd
│   └── 05-troubleshoot.qmd
├── cli/                          # CLI 入門（cf CLI 1.0、5 本）
│   ├── index.qmd
│   ├── 02-install.qmd
│   ├── 03-explore.qmd
│   ├── 04-first-worker.qmd
│   ├── 05-deploy.qmd
│   └── 06-ci-agents.qmd
├── config/                       # config.ts 特集（cloudflare.config.ts、5 本）
│   ├── index.qmd
│   ├── 02-anatomy.qmd
│   ├── 03-bindings.qmd
│   ├── 04-modes.qmd
│   ├── 05-migration.qmd
│   └── 06-recipes.qmd
├── zukan/                        # Cloudflare 図鑑（6 枚）
│   ├── index.qmd
│   ├── 01-platform.qmd
│   ├── 02-request-sequence.qmd
│   ├── 03-cloudflare-os.qmd
│   ├── 04-cf-deploy.qmd
│   ├── 05-worker-lifecycle.qmd
│   ├── 06-data-services.qmd
│   ├── diagrams/                 # archify 生成のインタラクティブ HTML
│   └── specs/                    # 図の仕様 JSON
├── guides/                      # Gadget 本体（64 本、01〜66・欠番2）
├── experiments/
│   ├── README.md
│   ├── hello-worker/            # cf 1.0 の最小 Worker
│   ├── kv-counter/              # bindings.kv() のカウンタ
│   ├── d1-memo/                 # bindings.d1() のメモ
│   ├── do-counter/              # Durable Objects の厳密カウンタ
│   ├── r2-files/                # R2 ファイル保存（ローカル検証済み）
│   ├── queue-jobs/              # Queues の非同期ジョブ
│   └── carousel-navi/           # cf 1.0 + Vite の公開アプリ
├── scripts/
│   ├── README.md
│   └── check-content.py         # コンテンツ検査
├── styles/custom.scss           # Cloudflare オレンジのテーマ
├── images/                      # favicon / hero
├── .github/workflows/deploy.yml # GitHub Pages デプロイ
├── .gitignore
├── README.md
├── README_en.md                 # 英語版 README
├── DEV-MEMO.md
└── LICENSE                      # CC BY 4.0（本文）＋ Apache-2.0（コード）
```

## Gadget 一覧（64 本）

### Cloudflare OS 入門（tutorials）

| # | ファイル | 内容 |
|---|---|---|
| — | `index.qmd` | Cloudflare OS とは何か、読み進め方 |
| 1 | `02-macos.qmd` | macOS でのローカル実行と `run-local` の内部 |
| 2 | `03-qnap.qmd` | QNAP NAS での常時稼働と制約 |
| 3 | `04-gatekeeper.qmd` | Gatekeeper 連携と承認・監査 |
| 4 | `05-troubleshoot.qmd` | 起動・ポート・永続化のトラブル対処 |

### CLI 入門（cli）

| # | ファイル | 内容 |
|---|---|---|
| — | `index.qmd` | cf CLI 1.0 とは何か、Cloudflare OS との違い |
| 1 | `02-install.qmd` | インストール、サインイン、最初の API コマンド |
| 2 | `03-explore.qmd` | コマンド検索、スキーマ、DNS 操作、dry-run |
| 3 | `04-first-worker.qmd` | `cf init`、`cloudflare.config.ts`、`cf dev` |
| 4 | `05-deploy.qmd` | `cf deploy`、ログ、シークレット、バージョン |
| 5 | `06-ci-agents.qmd` | API トークン、GitHub Actions、エージェント向けルール |

### Cloudflare 図鑑（zukan）

| # | ファイル | 図の種類 | 内容 |
|---|---|---|---|
| — | `index.qmd` | — | 図鑑の入口、読み方、再生成方法 |
| 1 | `01-platform.qmd` | architecture | エッジ、Workers、データ、AI の全体像 |
| 2 | `02-request-sequence.qmd` | sequence | DNS、キャッシュ、Worker、オリジンの流れ |
| 3 | `03-cloudflare-os.qmd` | architecture | Cloudflare OS、Gadget、Gatekeeper の関係 |
| 4 | `04-cf-deploy.qmd` | workflow | `cf build`、dry-run、deploy、観測 |
| 5 | `05-worker-lifecycle.qmd` | lifecycle | 公開、検証失敗、ロールバック |
| 6 | `06-data-services.qmd` | dataflow | KV、R2、Vectorize、Workers AI |

図の HTML は `zukan/diagrams/`、仕様 JSON は `zukan/specs/` に置く。
`_quarto.yml` の `resources` に HTML を登録し、各ページから iframe で埋め込む。
archify の Viewer UI は英語のため、図鑑の入口にその旨を明記する。

### 基本セットアップ

| # | ファイル | 内容 |
|---|---|---|
| 00 | `01-quickstart.qmd` | 起動まで最短（macOS / QNAP 分岐） |
| 01 | `02-macos-setup.qmd` | macOS 前提・権限・罠 |
| 02 | `03-qnap-basics.qmd` | QNAP 前提・永続化・常駐 |

### 連携・アクセス制御

| # | ファイル | 内容 |
|---|---|---|
| 03 | `04-gatekeeper-integration.qmd` | Gatekeeper 連携と禁止設定 |
| 08 | `09-access-control-recipes.qmd` | 目的別アクセス制御レシピ |
| 09 | `10-common-misconfigurations.qmd` | 典型設定ミス一覧 |
| 11 | `12-security-hardening.qmd` | 最小権限・FW・不要機能の切り方 |

### ネットワーク・TLS

| # | ファイル | 内容 |
|---|---|---|
| 12 | `13-networking-basics.qmd` | DNS・ポート・プロキシ・NAT/ブリッジ |
| 13 | `14-certificates-and-tls.qmd` | 証明書・TLS・期限切れ対策 |
| 28 | `29-edge-cases.qmd` | 企業 LAN・VPN・プロキシ |
| 29 | `30-dns-debugging.qmd` | 名前解決の切り分け |

### トラブル・ログ

| # | ファイル | 内容 |
|---|---|---|
| 04 | `05-troubleshoot-guide.qmd` | 症状 → 原因 → 対処 |
| 05 | `06-logs-cheatsheet.qmd` | ログの場所・読み方 |

### 運用・保守

| # | ファイル | 内容 |
|---|---|---|
| 06 | `07-updates-strategy.qmd` | 更新タイミング・復旧 |
| 07 | `08-backup-restore.qmd` | バックアップと復元 |
| 14 | `15-performance-tuning.qmd` | 性能チューニング |
| 15 | `16-resource-sizing.qmd` | リソース見積り |
| 16 | `17-storage-persistence.qmd` | 永続化の設計 |
| 24 | `25-config-management.qmd` | 設定管理 |
| 25 | `26-quotas-and-spend-control.qmd` | クォータと支出 |
| 26 | `27-automation-scripts.qmd` | 運用タスクの自動化 |
| 27 | `28-maintenance-schedule.qmd` | 保守カレンダー |

### 障害対応

| # | ファイル | 内容 |
|---|---|---|
| 19 | `20-incident-playbook.qmd` | 障害対応手順書 |
| 20 | `21-rollback-procedure.qmd` | ロールバック手順 |

### リファレンス

| # | ファイル | 内容 |
|---|---|---|
| 21 | `22-environment-variables.qmd` | 環境変数一覧 |
| 22 | `23-sample-configs.qmd` | コピペ設定例 |
| 23 | `24-checklists-before-change.qmd` | 変更前チェックリスト |
| 30 | `31-compatibility-matrix.qmd` | 互換性マトリクス |
| 31 | `32-checklists-after-change.qmd` | 変更後チェックリスト |
| 32 | `33-template-bug-report.qmd` | バグ報告テンプレート |
| 33 | `34-upgrade-notes-styleguide.qmd` | 更新ログの書き方 |
| 10 | `11-faq.qmd` | 頻出 Q&A |

### Cloudflare プラットフォーム

| # | ファイル | 内容 |
|---|---|---|
| 34 | `35-cloudflare-overview.qmd` | Cloudflare 全体像 |
| 35 | `36-workers-basics.qmd` | Workers の基本 |
| 36 | `37-durable-objects.qmd` | Durable Objects |
| 37 | `38-workers-ai.qmd` | Workers AI |
| 38 | `39-d1-database.qmd` | D1 |
| 39 | `40-r2-storage.qmd` | R2 |
| 40 | `41-kv-and-cache.qmd` | KV とキャッシュ |
| 41 | `42-tunnel-and-access.qmd` | Tunnel と Access |
| 42 | `43-dns-and-security.qmd` | DNS と WAF |
| 43 | `44-vectorize-and-ai.qmd` | Vectorize と RAG |

### cf CLI 1.0（新規）

| # | ファイル | 内容 |
|---|---|---|
| 55 | `56-cf-cli-1.0.qmd` | cf 1.0 の全体像と Wrangler との関係 |
| 56 | `57-cloudflare-config-ts.qmd` | `cloudflare.config.ts` |
| 57 | `58-cf-migrate-wrangler.qmd` | Wrangler からの移行 |
| 58 | `59-cf-build-deploy-ci.qmd` | ビルド・デプロイ・CI |
| 59 | `60-cf-for-agents.qmd` | コーディングエージェントと cf |
| 60 | `61-queues.qmd` | Queues（producer/consumer） |
| 61 | `62-cron-scheduled.qmd` | Cron で定期実行する |
| 62 | `63-pages-vs-assets.qmd` | Pages と Workers Assets の使い分け |
| 63 | `64-versions-and-rollback.qmd` | バージョンとロールバック |
| 64 | `65-workflows-and-containers.qmd` | Workflows と Containers の概観 |
| 65 | `66-vinext.qmd` | vinext とラチェット |

### 裏技シリーズ

| # | ファイル | 内容 |
|---|---|---|
| 44 | `45-pro-tips-catalog.qmd` | 裏技カタログ |
| 45 | `46-internals-run-local.qmd` | `run-local` の解剖 |
| 46 | `47-custom-gatekeeper.qmd` | 自作 Gatekeeper |
| 47 | `48-blueprint-crafting.qmd` | Blueprint 化 |
| 48 | `49-data-mining-wrangler.qmd` | `.wrangler` の直接調査 |
| 49 | `50-multi-instance.qmd` | 本番 / 検証の分離 |
| 50 | `51-dev-vars-mastery.qmd` | `.dev.vars` |
| 51 | `52-headless-automation.qmd` | ヘッドレス運用 |
| 52 | `53-debugging-hacks.qmd` | デバッグ上級 |
| 53 | `54-workerd-runtime.qmd` | workerd ランタイム |
| 54 | `55-chrome-v8.qmd` | Chrome V8 |

## 共通ページ・テンプレート

```
---
title: ...
description: ...
---
# ページ名

- リード文（1〜3 行で「誰が / いつ使うか」）

## 目的
## 前提条件（必要なもの / バージョン / 権限）
## 手順（番号付き）
## よくある失敗（症状 → 原因 → 対処）
## 確認（動作確認項目）
## 次に読む（関連ページへのリンク）
```

品質ノウハウ:

- コマンドはコードブロック（` ```bash `）で、コピペできる形にする
- 危険操作は `::: {.callout-warning}`、補足は `::: {.callout-note}` / `{.callout-tip}` で明示する
- 表は Markdown 表で、一瞥できる形にする
- ページ末尾に必ず「次に読む」を置く
- バージョン依存の主張には「時点」と「検証状態」を添える

## ナビゲーション（グループ）

- **Cloudflare OS 入門**: tutorials/index, 01, 02, 03, 04 ＋ guides 00, 01, 02
- **連携・アクセス制御**: 03, 08, 09, 11
- **ネットワーク・TLS**: 12, 13, 28, 29
- **トラブル・ログ**: 04, 05
- **運用・保守**: 06, 07, 14, 15, 16, 24, 25, 26, 27
- **障害対応**: 19, 20
- **リファレンス**: 21, 22, 23, 30, 31, 32, 33, 10
- **Cloudflare プラットフォーム**: 34〜43
- **cf CLI 1.0**: 56〜60
- **裏技シリーズ**: 44〜54

## Cloudflare OS の運用メモ（sandbox から継承）

### `pnpm run-local` の内部

`pnpm run-local` は `node scripts/run-local.ts` を実行する。大まかな流れ:

1. 依存が未導入ならインストール
2. `@gadgets/typed-storage` とフロントエンドをビルド
3. 開発用の Worker 設定（`wrangler.dev.jsonc`、gitignored）を生成
4. `packages/` 下の `gatekeeper-*` を探索し、service binding を注入
5. `ADMINS=["admin"]` を挿入
6. `--serve-frontend-assets` を渡して `wrangler dev` を起動

`http://localhost:8787` で UI が表示される。
`--use-workers-ai-binding` を使う場合だけ `wrangler login` が必要。

### データの保存場所

- `.wrangler/` に Durable Objects のローカル永続化が置かれる
- 消すとワークスペース・Gadget がリセットされるため、バックアップ対象にする

### QNAP 運用の制約

- 本番用 workerd デプロイの公式手順は、記事時点では「COMING SOON」
- QNAP では Container Station の Node コンテナで `pnpm run-local` を常駐させるのが現実解
- x86_64 前提。ARM（arm64）は未検証
- LAN 公開でも、既定の username/password と signup の扱いを確認する
- 外部公開する場合は Cloudflare Tunnel / Access と TLS をセットで設計する

### 認証まわり

- `ADMINS` は JSON 配列（例: `ADMINS=["you@example.com"]`）。`ADMINS="<ID>"` では動かない
- 既定の `ADMINS=["admin"]` は開発用。外部公開前に自分のアカウントへ置き換える
- username/password を無効化するなら `DISABLE_PASSWORD_AUTH=true` と
  `AUTH_GATEKEEPERS=...` をセットで設定する（空だとロックアウト防止のため無視される）
- `.dev.vars` は gitignored。OAuth の Client ID / Secret をコミットしない

## デプロイ方式（GitHub Actions Pages）

- `.github/workflows/deploy.yml` が `quarto render` で `_site/` を生成し、
  `actions/configure-pages` / `upload-pages-artifact` / `deploy-pages` で公開する
- Pages 設定はソース「GitHub Actions」方式（`build_type=workflow`）
- Python 依存は検査スクリプトのみで、ビルドには不要
- 公開リポジトリ `watanabe3tipapa/cf-seedling` と GitHub Pages（Actions）を有効化済み
- 初回デプロイは 2026-12-09 に成功し、`https://watanabe3tipapa.github.io/cf-seedling/` で公開中

### GitHub リポジトリ設定

- **About**: Cloudflare OS と Cloudflare プラットフォームの「使い方」「自分なりの付き合い方」を育てる知識ベース＋実装環境。58 の Gadget、CLI 入門、config.ts 特集、インタラクティブ図鑑。
- **Homepage**: `https://watanabe3tipapa.github.io/cf-seedling/`
- **Topics**: `cf-cli`, `cloudflare`, `cloudflare-os`, `cloudflare-workers`, `d1`,
  `durable-objects`, `edge-computing`, `github-pages`, `homelab`, `japanese`,
  `knowledge-base`, `qnap`, `quarto`, `r2`, `self-hosted`, `static-site`, `tutorial`, `wrangler`

```bash
quarto preview        # ローカルプレビュー
quarto render --clean # _site/ をゼロから生成
python3 scripts/check-content.py
```

## ビルド検証ノート

### 2026-12-09（v0.1.0 統合時）

| # | 項目 | 結果 |
|---|---|---|
| 1 | showcase の履歴を取り込み | 完了 |
| 2 | sandbox を `tutorials/` に subtree merge | 完了（履歴保持） |
| 3 | 17 / 18 の削除と参照張り替え | 完了 |
| 4 | ガイド 56〜60 の追加 | 完了（計 58 本） |
| 5 | `tutorials/index.qmd` の追加 | 完了 |
| 6 | `experiments/hello-worker` の追加 | 完了（実機ビルドは未検証） |
| 7 | `scripts/check-content.py` の追加 | 完了 |
| 8 | README / DEV-MEMO の更新 | 完了 |
| 9 | `quarto render --clean` | 下記の実行結果を参照 |

### 2026-12-09（GitHub Pages 初回公開）

| # | 項目 | 結果 |
|---|---|---|
| 1 | 公開リポジトリ `watanabe3tipapa/cf-seedling` の作成 | 完了（public） |
| 2 | GitHub Actions の Pages デプロイ | 成功（build 1m23s / deploy 9s） |
| 3 | `scripts/check-content.py`（CI） | 通過 |
| 4 | 公開 URL の主要ページ | トップ / CLI / config.ts / 図鑑 / Gadget すべて HTTP 200 |
| 5 | タグ `v0.1.0` の push | 完了 |

### 2026-12-09（config.ts 特集追加時）

| # | 項目 | 結果 |
|---|---|---|
| 1 | `config/` の 6 ページを追加 | 完了 |
| 2 | `_quarto.yml` のナビ・サイドバー・render に追加 | 完了 |
| 3 | LP / 日英 README / DEV-MEMO に導線を追加 | 完了 |
| 4 | `scripts/check-content.py` の検査対象に `cli/`、`config/`、`zukan/` を追加 | 完了 |
| 5 | `quarto render --clean` と内部リンク検査 | 下記の実行結果を参照 |

`quarto render --clean` で 89 HTML（Quarto 83 ページ＋図鑑 6 図）を生成し、
内部リンク切れは 0 件だった。

### 2026-12-09（図鑑追加時）

| # | 項目 | 結果 |
|---|---|---|
| 1 | `zukan/` の 6 ページを追加 | 完了 |
| 2 | archify の architecture / sequence / workflow / lifecycle / dataflow を生成 | 完了（各 9/9 チェック） |
| 3 | `zukan/diagrams/*.html` を `resources` に登録 | 完了 |
| 4 | `visual-check`（1440x900 / 1600x1000 / 1920x1080 / 2048x1320） | 6 枚とも pass |
| 5 | `quarto render --clean` | 完了 |
| 6 | 内部リンク検査 | 壊れ 0 件 |

### 2026-08-10（showcase 時点）

- `quarto render --clean` で index ＋ guide 55 枚を生成、警告・エラーなし
- 全 HTML の相対リンクを実ファイル存在で検証し、壊れ 0 件
- SCSS テーマ（Cloudflare オレンジ）の反映を確認

### 2026-12-10（v0.2.0 P0 正確性・安全性）

| # | 項目 | 結果 |
|---|---|---|
| 1 | `ADMINS` を JSON 配列の実例へ統一 | 完了（`guides/11` / `21` / `09` / `08` / `02` / `tutorials/02` / `04`） |
| 2 | `DISABLE_PASSWORD_AUTH` を `AUTH_GATEKEEPERS` とのセット条件に修正 | 完了 |
| 3 | サインアップ既定 ON と LAN 公開時の危険を明記 | 完了 |
| 4 | 外部公開を HTTPS だけでなく Access / VPN まで記載 | 完了 |
| 5 | 本番 workerd デプロイの説明を「3 つの選択肢」に修正 | 完了（`tutorials/02` / `guides/02`） |
| 6 | 検証状態 / 最終確認日 / 対象バージョンを各ページへ追加 | 完了（64 ファイル） |
| 7 | 旧リポジトリ URL（cfos-showcase / sandbox）の残存を修正 | 完了 |
| 8 | `scripts/check-content.py` | 通過（警告のみ） |
| 9 | `quarto render --clean` / 内部リンク検査 | 89 HTML / 壊れ 0 件 |

### 2026-12-10（実践例 Carousel Navi）

| # | 項目 | 結果 |
|---|---|---|
| 1 | `experiments/carousel-navi/` を追加 | 完了（Worker + Static Assets） |
| 2 | NDL レファ協 API 2.0 の XML → JSON プロキシ | 完了（Cache API 1 時間） |
| 3 | carousel UI / 検索 / お気に入り（localStorage） | 完了 |
| 4 | Cloudflare へデプロイ | 成功: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/> |
| 5 | `works/`（実践例）を新設し、ナビ・サイドバー・LP・README 日英へ追加 | 完了 |
| 6 | `carousel-navi-plan.html` を実装後に削除 | 完了 |
| 7 | `scripts/check-content.py` の対象に `works/` を追加 | 完了 |
| 8 | `quarto render --clean` / 内部リンク検査 | 91 HTML / 壊れ 0 件 |

デプロイは `cf` 1.0 ではなく wrangler 4.77.0 を使用。`compatibility_date` は
インストール済み workerd に合わせて `2026-03-17`。cf 1.0 への移行は今後の課題。

### 2026-12-10（Carousel Navi を cf 1.0 へ移行）

| # | 項目 | 結果 |
|---|---|---|
| 1 | Vite バンドラの準備（`@cloudflare/vite-plugin` / `vite.config.ts`） | 完了 |
| 2 | `cf migrate --dry-run` / `cf migrate` | 完了（Vite バンドラを選択） |
| 3 | 生成された `cloudflare.config.ts` の整形 | 完了（entrypoint import / assets / env） |
| 4 | `public/index.html` を root へ移動 | 完了 |
| 5 | Worker を `env` バインディング経由に変更 | 完了 |
| 6 | `cf workers types` / `tsc --noEmit` | 通過 |
| 7 | `cf build` | 成功（SSR + client） |
| 8 | `cf deploy --dry-run` | 成功（ASSETS / CRD_API_ORIGIN / NDL_LIB_ID） |
| 9 | `cf dev` で画面・API・キャッシュを確認 | 成功 |
| 10 | `cf deploy` | 成功（Version ID `f3c05d55-b7ba-468e-927b-23cc8a2f58a9`） |
| 11 | 公開 URL の `/` / CSS / JS / API | すべて 200 |
| 12 | `wrangler.jsonc` を削除 | 完了（git 履歴には残る） |
| 13 | `works/carousel-navi.qmd` / README を cf 1.0 版に更新 | 完了 |

## cf 1.0 移行メモ（Carousel Navi）

2026-12-10 に移行を実行し、`cf deploy` まで完了した。
移行前は wrangler 4.77.0、移行後は `cf` 1.0.0 + Vite 8.4.2。
Worker 名を変えなかったため、公開 URL は移行前と同じ。

- 公開 URL: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/>
- デプロイ Version ID: `f3c05d55-b7ba-468e-927b-23cc8a2f58a9`

### 確認した事実

| 項目 | 結果 |
|---|---|
| `cf` | npm の `cf@1.0.0`。`npx --yes cf@1.0.0 --version` で `1.0.0` |
| Node | v26.13.1（cf の engines は `^22.23.0 \|\| ^24.22.0 \|\| ^26.12.0`） |
| `cf/config` | `cf` パッケージの export。`defineConfig` / `bindings` を import する |
| Vite | 8.4.2 |
| `@cloudflare/vite-plugin` | 2.0.1（peer: vite `^7.0.0 \|\| ^8.0.0`） |
| `cf init` の既定 | compatibilityDate `2026-12-07`、Vite+ 1.4.0、`@cloudflare/vite-plugin ^2.0.0` |
| 移行前の Carousel Navi | wrangler 4.77.0 / compatibility_date `2026-03-17` / `assets.directory=./public` |

`cf init` を一時ディレクトリで実行して生成物を確認した。
`cloudflare.config.ts` は次の形で、`entrypoint` に `with { type: "cf-worker" }` が付く。

```ts
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-probe",
    compatibilityDate: "2026-12-07",
    entrypoint,
    env: {
      WORLD: bindings.text("World"),
    },
  },
});
```

### 実際の移行結果

`cf migrate` は Vite バンドラを選び、次のファイルを変更した。

| ファイル | 変更 |
|---|---|
| `cloudflare.config.ts` | 新規作成。`entrypoint: "src/index.ts"`、`ASSETS: bindings.assets()`、`observability` を含む |
| `package.json` | `cf` と `@cloudflare/vite-plugin` を追加。`build` を `cf build` に変更 |
| `pnpm-workspace.yaml` | `esbuild` / `workerd` の `allowBuilds` を追加 |
| `.gitignore` | `.dev.vars.example` / `.env.example` の例外を追加 |

`cf migrate` は `dev` / `deploy` / `types` スクリプトまでは書き換えなかったため、手で cf に変更した。
`wrangler` と `@cloudflare/workers-types` は最終的に削除した。

`cloudflare.config.ts` は、生成物を次のように整えた。

```ts
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "cf-seedling-carousel-navi",
    compatibilityDate: "2026-03-17",
    entrypoint,
    observability: {
      enabled: true,
    },
    assets: {
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      CRD_API_ORIGIN: bindings.text("https://crd.ndl.go.jp"),
      NDL_LIB_ID: bindings.text("1110001"),
    },
  },
});
```

手動で行った主な変更:

- `entrypoint` を文字列から `with { type: "cf-worker" }` 付き import に変更
- `assets.runWorkerFirst: ["/api/*"]` を追加
- `CRD_API_ORIGIN` / `NDL_LIB_ID` を `bindings.text()` で追加
- `public/index.html` を root の `index.html` へ移動（CSS / JS は `public/` に残す）
- Worker を `env.CRD_API_ORIGIN` / `env.NDL_LIB_ID` / `env.ASSETS` 経由に変更
- `package.json` の scripts を cf に変更し、wrangler / workers-types を削除
- `tsconfig.json` に `.cloudflare/types` と `vite/client` を追加
- デプロイ成功後に `wrangler.jsonc` を削除

`cf build` の出力:

```text
.cloudflare/output/v1/workers/default/bundle/index.js
.cloudflare/output/v1/workers/default/assets/index.html
.cloudflare/output/v1/workers/default/assets/styles.css
.cloudflare/output/v1/workers/default/assets/app.js
```

`cf deploy --dry-run` では、次のバインディングが表示された。

```text
env.ASSETS                                        Assets
env.CRD_API_ORIGIN ("https://crd.ndl.go.jp")      Environment Variable
env.NDL_LIB_ID ("1110001")                        Environment Variable
```

### 重要: 静的アセットの扱い

公式ドキュメント（2026-12-09 更新）と実機で確認した点:

- `cloudflare.config.ts` に **`assets.directory` は存在しない**
- Vite プロジェクトでは、Vite の client build 出力（`publicDir` を含む）が静的アセットになる
- `worker.assets` は HTML の扱い、404、`runWorkerFirst` など **実行時挙動だけ** を設定する
- `env.ASSETS` を使いたい場合は `ASSETS: bindings.assets()` を宣言する
- Wrangler バンドラを使う場合だけ、`cf migrate` が `wrangler.config.ts` を生成し、
  そこに `assetsDirectory` を置く

Carousel Navi では、`assets.directory` を捨てて Vite の `public/` を使い、
`ASSETS` バインディングは Worker からのフォールバックに残した。

### 移行手順（再現用）

1. 作業ブランチを切る（`cf migrate` は clean worktree を要求する）
2. `@cloudflare/vite-plugin` と `vite` を追加し、`vite.config.ts` を作る
3. `cf migrate --dry-run` → `cf migrate`
4. 生成された `cloudflare.config.ts` を読み、entrypoint / assets / env を整える
5. `public/index.html` を root の `index.html` へ移す
   - CSS / JS は `public/` に残し、`/styles.css` `/app.js` で参照する
6. Worker を `env` バインディング経由に書き換える
7. `package.json` の scripts と `tsconfig.json` を cf 用に更新する
8. `cf workers types` / `cf build` / `cf deploy --dry-run` / `cf dev` で確認する
9. `cf deploy` で同一 Worker 名 `cf-seedling-carousel-navi` にデプロイする
10. 公開 URL と画面を確認してから `wrangler.jsonc` を削除する
11. `works/carousel-navi.qmd` と README を「cf 1.0 版」に更新する

### 移行時の注意点

- `cf migrate` は必須項目が残ると exit 1。失敗ではなく follow-up 待ち
- `--dry-run` の設定プレビューは、実際の生成物と完全には一致しない
  （今回は dry-run が assets-only 風、実際は `entrypoint` と `ASSETS` を生成した）
- `assets.directory` は `cloudflare.config.ts` に書けない。Vite の `public/` と root `index.html` に寄せる
- `public/index.html` を残すと Vite の入口と衝突する。root へ移す
- `cf deploy` の認証は `cf auth login`、または `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`
- 今回はセッション中だけ、既存の wrangler OAuth トークンを `CLOUDFLARE_API_TOKEN` として利用した
- `cf deploy --dry-run` は認証不要
- pnpm 10 のビルド許可は `pnpm-workspace.yaml` の `allowBuilds` に入れる
- 既存の workers.dev URL を維持するため、Worker 名は変えない
- Cloudflare OS 本体は Wrangler + `pnpm run-local` のまま。`cf migrate` は適用しない

## 外部査読への対応（2026-12-12）

2026-12-10 付の査読レポート（`cf-seedling-review.md`、外部査読）への対応。
すべてをそのまま実施するのではなく、項目ごとに判断した。

| # | 指摘 | 判断と対応 |
|---|---|---|
| 1 | 対象バージョン・最終検証日の明示 | 対応済み（v0.2.0 で Gadget 59 本すべてに「検証状態」callout を付与）。今回は追加対応なし |
| 2 | 読者対象と学習順序の分岐 | 対応。LP に「Cloudflare OS と cf CLI 1.0 は別物です」callout を追加し、両方やる必要がないことと、どちらから入るかを明記 |
| 3 | Gadget 番号体系の不規則性 | 当初は振り直さない判断だったが、その後の指示により 1 始まりへ振り直しを実施した（更新履歴の同日エントリ参照）。欠番（旧 17/18 の除外 → 現 18/19）は繰り上げ後も保持する |
| 4 | 実践例の不足 | 今後の課題。今回は土台として `experiments/` の CI 検証を追加した。実践例の量産は別作業 |
| 5 | QNAP NAS の配置 | 対応（順序は変えず）。LP と Cloudflare OS 入門に「QNAP NAS を持っている人向け。持っていない場合は飛ばして 3 へ」と明記 |
| 6 | 「裏技シリーズ」のスコープ | 移動しない。個人の知識ベースとして基盤技術も含める方針を維持し、検証状態の明記で切り分ける |
| 7 | `okf-seedling` とのブランド混同 | 対応。LP の「このサイトの裏側」に、okf-seedling は別プロジェクトであることと、どちらも公式ではないことを明記 |
| 8 | セキュリティ関連 Gadget の責任範囲 | 対応。Gadget 04 / 11 / 41 にリスク警告 callout を追加（秘密情報、外部公開、Tunnel の公開範囲） |
| 9 | 図鑑のインタラクティブ性の伝わりにくさ | 対応。図鑑の各図ページ（6 本）の iframe の前に「この図はインタラクティブです」注記を追加 |
| 10 | 実験環境の検証可能性 | 対応。`.github/workflows/experiments.yml` を追加し、`hello-worker` / `carousel-navi` の `pnpm install --frozen-lockfile` / `check` / `build` / `cf deploy --dry-run` を自動確認。検証環境（OS / Node / pnpm / cf バージョン）を `experiments/README.md` と各 README に明記 |

対応中に見つけた不具合（#10 関連）:

- `experiments/hello-worker` の `pnpm run check`（`cf workers types` + `tsc --noEmit`）が失敗していた。
  原因は `cloudflare:workers` の `env` を直接参照する `src/index.ts` の書き方が、生成型との循環参照を起こしていたこと
  （cf 1.0.0 / TypeScript 7.0.2 と 5.9.3 の両方で再現を確認）。
  handler の `env` 引数と明示的な `Env` 型に書き換えて修正し、`pnpm-workspace.yaml`（allowBuilds）と
  `pnpm-lock.yaml` を追加して CI で凍結インストールできるようにした。

査読レポート自体は修正作業の完了後に削除する（作業用ファイルであり、サイトの成果物ではない）。

## 公開前に直すこと（v0.2.0 以降）

v0.1.0 は公開プレビューとして公開済み。以下は v0.2.0 以降で対応する。

### P0（正確性・安全性）

- [x] `tutorials/01` と `guides/45` の `scripts/run-local.mjs` 表記を現行の `.ts` に合わせる（v0.1.0 で修正）
- [x] `ADMINS` の説明を JSON 配列の実例に統一する（2026-12-10）
- [x] `DISABLE_PASSWORD_AUTH` の説明を、`AUTH_GATEKEEPERS` とのセット条件に直す（2026-12-10）
- [x] QNAP の LAN 公開時に、signup と既定認証の危険を明記する（2026-12-10）
- [x] 外部公開は「HTTPS にすれば安全」ではなく、認証・認可・公開範囲まで書く（2026-12-10）
- [x] 未検証の断定（ARM、性能値、本番 workerd デプロイ）を整理する（2026-12-10）
- [x] 各ガイドに「検証状態 / 最終確認日 / 対象バージョン」を追加する（2026-12-10）
- [x] 非公式・商標の表明を README とフッターに明記する（v0.1.0 で対応）

### P1（公開品質）

- [x] 出典リンクを各ガイドに付ける（2026-12-12）。`guides/`・`tutorials/`・`cli/`・`config/` の全75ページに「出典」セクションを追加（本文の既存外部リンクを抽出・集約し、無かったページはカテゴリの公式リンクを置いた）
- [x] 薄いガイドを 2,500〜4,000 文字程度まで加筆する（2026-12-12 完了）。全58本で2,500字以上（最小2,502字・中央値2,551字）になった。加筆は各ガイドの実務セクション追加が中心
- [x] コードフェンスの言語指定を揃える（2026-12-12）。併せて仮値プレースホルダと「未確認」表記を整理し、コンテンツ検査の警告はゼロになった
- [x] OGP、404、検索、パンくず、前後ナビを確認する（2026-12-12）。OGP はサイト共通タグ（`styles/og-header.html`。ページ別変数は Quarto で置換されないため静的値）、404 は静的 `404.html`（プロジェクトサブパス配下でも壊れない絶対 URL）、検索は Quarto 内蔵（`search.json` を確認）、前後ナビは `page-navigation`、パンくずは標準機能が無いためサイドバーと前後ナビで代替する判断
- [x] リンクチェックを CI に追加する（2026-12-12、`scripts/check-links.py` を `deploy.yml` で実行）。モバイルは実機スクリーンショットで確認（LP と D1 Memo）。Lighthouse は CI 自動化せず手動確認に留める判断
- [x] GitHub Actions の SHA ピン留め（2026-12-12）。両ワークフローの全 `uses` をコミット SHA + `# vX` 表記に更新

### P2（継続運用）

- [ ] Cloudflare OS の上流追従を四半期ごとに行う（継続運用）。2026-12-12 に初回確認し、`CF_ACCESS_AUD` のカンマ区切り複数指定（#1413）をガイド12/42へ反映済み。以降は四半期ごとの確認を続ける
- [ ] cf CLI 1.x の変更（コマンド改名、設定形式）を追う（継続運用）。基準は1.1.0から1.4.0へ繰り上げ済み（2026-12-31、全実験でcheck/build/dry-runと再デプロイを確認）。以降の変更は四半期ごとに追う
- [x] 事例・ベンチマーク・構成図を追加する（2026-12-12）。事例は5本、ベンチマーク1本（`works/benchmark.qmd`、実測スクリプト `scripts/measure-latency.py`）を追加。構成図は図鑑6枚のまま
- [x] 英語版サイトは当面作らない判断（2026-12-12）。README 英版のみとし、サイト全体の英訳は保守コストに見合わないため見送る

## 更新履歴

- 2026-08-08: `cfos-sandbox` 初版（Quarto サイト、ガイド 4 本）。
- 2026-08-10: `cfos-showcase` を 55 ガイドで構築、Pages デプロイ成功。
- 2026-12-09: `cfos-showcase` を base に `cfos-sandbox` を `tutorials/` へ統合。
  - 17 / 18 を除外し、参照を張り替え
  - cf CLI 1.0 のガイド 56〜60 を追加（計 58 本）
  - `experiments/hello-worker` と `scripts/check-content.py` を追加
  - README / README_en / DEV-MEMO / `_quarto.yml` / index を cf-seedling 向けに更新
  - v0.1.0（個人用）としてタグ付け
- 2026-12-09: 英語版 README（`README_en.md`）を追加し、日英の相互リンクを設定。
- 2026-12-09: CLI 入門（`cli/`、5 本）を新設。
  - cf CLI 1.0 のインストール、コマンド探索、最初の Worker、デプロイ、CI・エージェント連携
  - `_quarto.yml` のナビ・サイドバー、`index.qmd`、README 日英、DEV-MEMO を更新
- 2026-12-09: Cloudflare 図鑑（`zukan/`、6 枚）を新設。
  - archify で architecture / sequence / workflow / lifecycle / dataflow を生成
  - 仕様 JSON を `zukan/specs/`、HTML を `zukan/diagrams/` に保存
  - 各図を iframe で埋め込むページと、図鑑の入口を追加
- 2026-12-10: v0.2.0 P0（正確性・安全性）を反映。
  - `ADMINS` を JSON 配列、`DISABLE_PASSWORD_AUTH` を `AUTH_GATEKEEPERS` とのセット条件に修正
  - サインアップ既定 ON と LAN 公開時の危険、外部公開時の Access / VPN を明記
  - 本番 workerd デプロイの説明を「3 つの選択肢」に修正
  - 64 ファイルへ「検証状態 / 最終確認日 / 対象バージョン」を追加
  - 旧リポジトリ URL の残存を修正
  - `quarto render --clean` で 89 HTML、内部リンク壊れ 0 件
- 2026-12-10: 実践例 Carousel Navi を追加。
  - `experiments/carousel-navi/` に Workers + Static Assets のアプリを実装
  - NDL レファ協 API 2.0 を XML → JSON に変換し、Cache API で 1 時間キャッシュ
  - Cloudflare へデプロイ: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/>
  - `works/`（実践例）を新設し、ナビ・サイドバー・LP・README 日英・DEV-MEMO を更新
  - 実装後に `carousel-navi-plan.html` を削除
- 2026-12-10: Carousel Navi を cf 1.0 へ移行。
  - `cf@1.0.0`、Vite 8.4.2、`@cloudflare/vite-plugin` 2.0.1 の組み合わせを確認
  - `cf migrate` で `cloudflare.config.ts` を生成し、`entrypoint` / `assets` / `env` を手動で整備
  - `public/index.html` を root へ移し、Vite の `public/` を静的アセットに変更
  - `cf build` / `cf deploy --dry-run` / `cf dev` / `cf deploy` を実行
  - 公開 URL は移行前と同じ: <https://cf-seedling-carousel-navi.watanabe3ti.workers.dev/>
  - `wrangler.jsonc` を削除し、`works/carousel-navi.qmd` を移行教材として更新
- 2026-12-12: 外部査読レポートへの対応。
  - LP に「Cloudflare OS と cf CLI 1.0 は別物です」の分岐注記と、okf-seedling との関係の明記を追加
  - QNAP NAS は任意ステップであることを LP と Cloudflare OS 入門に明記
  - Gadget 04 / 11 / 41 にリスク警告を追加。図鑑 6 本にインタラクティブ注記を追加
  - `experiments/` 用 GitHub Actions（`experiments.yml`）を追加し、検証環境を README に明記
  - `hello-worker` の `pnpm run check` 失敗（生成型との循環参照）を修正。番号の振り直しと裏技シリーズの移動はしない判断を記録
- 2026-12-12: 連番を 1 始まりに振り直し（旧 0 始まりを廃止）。
  - 直前の査読対応では「振り直さない」判断だったが、指示により方針を変更した。
  - `guides/` は 00〜59 を 01〜60 へ、`tutorials/`・`cli/`・`config/` は 01〜05 を 02〜06 へ繰り上げ（計 72 ファイルをリネーム）
  - 各章テーブルの「はじめに」を 1 とし、本文の章番号はファイル名の番号と一致させた（`zukan/` は既に 1 始まりのため変更なし）
  - 欠番（旧 17/18 の除外）は繰り上げ後も 18/19 の欠番として保持。旧来の参照番号は読み替える（例: 旧 Gadget 00 → 現 Gadget 01、旧 55〜59 → 56〜60）
  - 公開 URL が変わるため、外部からの旧リンクは切れる（リダイレクトは付けていない）

- 2026-12-12: 実践例を 2 本追加（計 3 本）。
  - `works/hello-worker.qmd`: 最小 Worker を実デプロイ（Version ID `d32ff8f9-7642-4f34-a982-7e1984bd589f`）。`cloudflare:workers` の env 直接参照が生成型との循環で型チェック失敗になる実例を記録
  - `experiments/kv-counter/` と `works/kv-counter.qmd`: `bindings.kv()`（ID なし）が `cf deploy` 時に namespace を自動プロビジョンすることを確認（Version ID `270a61df-bb99-4e0b-8e10-fd7b98239724`）。cf は検証基準に合わせ 1.0.0 で固定
  - `_quarto.yml` サイドバー、LP、README 日英、experiments README、CI マトリクス（kv-counter 追加）へ配線
- 2026-12-12: 残作業（P1/P2）の対応。
  - コンテンツ検査の警告をゼロ化（フェンス言語指定7件、仮値 `xxxx`・未確認表記の整理、出典セクションを75ページに追加）
  - 静的 `404.html` と OGP 共通タグ（`styles/og-header.html`）を追加。内部リンク検査スクリプトを CI 化し、Actions は SHA ピン留めに変更
  - 最も薄いガイド6本を加筆（約2,300〜2,600字）。残り45本の加筆は継続課題
  - 実践例をあと2本追加（計5本）: `experiments/d1-memo/` + `works/d1-memo.qmd`（`bindings.d1()` 自動プロビジョンを実測）、`works/previews.qmd`（previews deploy と `--prebuilt` の実験。Carousel の「これから」から完了分を移行）
  - 上流スナップショット（2026-12-12）: cf 最新 1.1.0（基準は 1.0.0 で据置）、Cloudflare OS は 2026-12-11 まで pushes あり（`CF_ACCESS_AUD` 複数指定対応 #1413 を要追跡）
  - 英語版サイトは当面作らない判断を記録。Lighthouse の CI 自動化は見送り、リンク検査の CI 化とモバイル実機確認で代替
- 2026-12-12: 残作業（薄いガイド・ベンチマーク・上流追従・Carousel機能）の対応。
  - 薄いガイド全58本を2,500字以上へ加筆（最小2,502字・中央値2,551字）。振り直しでずれたリンク省略形 `[NN](...)` も全て揃えた
  - ベンチマークを実測: 公開中4 Worker で中央値約120〜145ms、上流API込みの検索は約410〜450msでキャッシュにより約122〜127msへ（`works/benchmark.qmd`、計測時の403落とし穴も記録）
  - 上流追従: `CF_ACCESS_AUD` のカンマ区切り複数指定（上流 access.ts で確認）をガイド12/42へ反映。cf は全実験を1.1.0へ繰り上げ再検証・再デプロイ（KV/D1 の値は継承保持）
  - Carousel Navi 機能追加: お気に入りKV同期（`bindings.kv()` 自動プロビジョン、本番でPUT/GET/DELETE確認）、検索履歴チップ、Workers AI要約（無料枠で使える `@cf/meta/llama-3.2-3b-instruct` を採用。本番で要約取得を確認。ローカルではリモート実行が必要な点も記録）
- 2026-12-13: コンテンツ追加プラン Phase 1を実施。
  - 実践例を追加: DO Counter（`exports.durableObject` + `ctx.exports`、本番確認済み）、R2 Files（ローカル検証済み。本番はR2の有効化とバケット事前作成が必要で未デプロイ）、Queue Jobs（producer/consumer、本番でpending→done確認）
  - Gadget 61「Queues」を新設（計59本）し、CLI入門7「プレビューとバージョンで確かめる」を追加（previews deploy / versions create / deployments create での公開とロールバックを実測）
  - experiments のCIマトリクスに3プロジェクトを追加
- 2026-12-13: コンテンツ追加プラン Phase 2を実施（Cron / Pagesとの使い分け / バージョンとロールバック / AIチャット）。
  - 実験と実践例を追加: Cron Ping（`triggers.scheduled`、本番で実行確認）、Assets Only（entrypointなしの静的公開）、AI Chat（Workers AI + KV履歴）
  - Gadget 62「Cron で定期実行する」、63「Pages と Workers Assets の使い分け」、64「バージョンとロールバック」を新設（計62本）
  - ローカルでの scheduled 手動発火（Local Explorer API）はこの環境では owner unavailable で失敗したため、本番の時刻境界で確認する形にした
- 2026-12-13: LPとドキュメント類のタイポチェックと能動態スタイルの徹底を再実施。
  - タイポスキャン（重複語・助詞、綴り変種、半角カタカナ、URL切れ）を全ファイルで実施し、README の旧番号（入門番号・欠番18/19・cf表記・最終更新日）とガイド51の英単語混入（`Now`）などを修正
  - 受動態（〜される／〜されます／〜できます）を全86件＋α洗い出し、LP・README・ガイド群・入門・特集・実践例・図鑑を能動態へ書き換えた（残る「〜ことがあります」は KV の結果整合など不確定な事象3件のみ）
  - 残作業として次に控えるもの: config.ts特集7「実践例の設定を読む」、Gadget 65（Workflows/Containers概観）、図鑑2枚の追加、Cloudflare OS入門「Linuxで動かす」、R2 Files の本番デプロイ（アカウントでR2有効化が必要）
- 2026-12-31: 冒険コーナー「Cloudflare（cloudflare-cli）を冒険する」を新設し、cf基準を1.4.0へ繰り上げ。
  - 全実験プロジェクト（11件）の cf を1.4.0へ更新し、check/build/dry-runと再デプロイを確認（R2 FilesはアカウントでR2未有効化のためデプロイのみ見送り）
  - 冒険1「流量分割の冒険」: hello-worker で版A/Bを作り90/10分割（30回で29対1）、ロールバックまで実測
  - 冒険2「AIモデル探しの冒険」: llama-3.2-3b の廃止（2026-11-20、410エラー）を確認し、AI ChatとCarousel要約を mistral-7b-instruct-v0.1 へ差し替え
  - 上流スナップショット（2026-12-31）: Cloudflare OS の pushes は2026-12-24まで進展（UI・共有まわり中心）。設定まわりの破壊的変更は見当たらず、ガイドへの反映は不要と判断
- 2026-12-31: 冒険コーナーの起点として「冒険 1：brew install cloudflare-cli から始める」を追加。
  - Homebrew の `cloudflare-cli` 1.4.0（`cf` バイナリ／node・workerd依存／cf・cloudfoundry-cli と衝突）を実測し、グローバルcfとプロジェクト固定cfの使い分けを記録
  - 既存の冒険2件を繰り上げ（流量分割→冒険2、AIモデル探し→冒険3）
- 2026-12-31: 冒険4「線形と非線形をレンダリングする」を追加。Radar の時系列（167点）と異常検知（5件）を実測し、線形（percentage・周期・ベクトル内積）と非線形（波・跳び・状態遷移）の見え方を整理した
- 2026-12-31: Computer コーナーを新設した。
  - `computer/` に index・01（fs のみの最小実験）・02（3バックエンドの比較）を追加
  - 実験 `experiments/computer-fs/` を本番デプロイし、書き込み・読み出しを確認（Version ID `c8a47f45-73ed-415c-b8ec-8d3477edb4e3`）。型は `ctx.exports` 経由でそろえた
  - R2 Files の本番デプロイは未実施のまま（アカウントでR2未有効化・10042を再確認）
- 2026-12-31: Pay コーナー（cloudflare.pay / Wallets / x402）を新設した。
  - `pay/` に index・01（x402課金ゲートの実測）・02（Walletsの現在地）を追加
  - 実験 `experiments/x402-gate/` をテストネットでデプロイし、402チャレンジ発行と署名検証（残高不足エラー）まで確認（Version ID `51bd4ef2-4d2a-4db2-abfd-33b777067505`）。決済完了（settle）はテスト用USDC未調達のため未実施
  - クライアントはサーバーと世代をそろえる必要があることを記録（v2系では支払いペイロード作成に失敗し、v1系 `x402-fetch` で検証まで進行）
- 2027-01-02: 残作業の再開（スナップショット・Codemode実測・要約キャッシュ）。
  - スナップショット: cf 最新は1.4.0のまま。Cloudflare OS の pushes は2027-01-02まで進展（gatekeeper-confluence のテスト日付修正のみで、大きな変更ではなく、ガイド反映は不要と判断）
  - Computer: Codemode バックエンドをローカルで実測（default export 規約・`/workspace` ルート・結果の形を確認）。本番デプロイは10195（Dynamic Workersは有料プラン必須）で停止
  - Carousel Navi: 要約結果を KV（SHA-256キー・TTL 7日）にキャッシュし、2回目から `cached: true` を本番で確認
  - NAS-Be1（192.168.11.21）への搭載と R2 Files の本番デプロイは、ユーザーのダッシュボード操作待ちのため保留中
- 2027-01-02: README をリッチ化し、マスコットへ控えめなアニメーションを付けた。
  - `images/readme/hero-pc.svg` / `hero-mobile.svg` の2種を用意し、`<picture>` で画面幅を切り替える。ライト／ダークは SVG 内部の `prefers-color-scheme` CSS で適応させ、ファイル数を抑えた
  - アニメーションは控えめに留めた（星の明滅・小さな上下動のみ）。`prefers-reduced-motion` 時は止まる
  - 本文のテキスト情報とリンクは Markdown のまま残し、画像化は見出しバナーに限る（検索性・コピー性を維持）
- 2027-01-02: OGPテストを継承した（mercury-editor / cloudflare.pay のOGP整合テストの作法）。
  - OGP画像を `images/og-image.jpg`（1200×630 JPEG・72KB）へ差し替え、幅・高さ・種別を明示した
  - `scripts/check-ogp.py` を追加し、デプロイ前の検査に組み込んだ（必須メタ・画像の存在・寸法一致・1MB上限）
- 2027-01-02: Mercury専用CIのclone失敗を修正した。原因は mercury-editor が非公開リポジトリ（CIから読めない）こと。ワークフローのcloneに `MERCURY_TOKEN` シークレットを使う形へ変更（設定はユーザーのダッシュボード操作待ち）
- 2027-01-02: OGPは前版（hero.svg方式）へ戻した。JPEG化と専用テストは取り下げ、OGPは従来の静的メタのみに戻す
- 2027-01-02: 全体タイポチェックを実施した。
  - 重複語・助詞、綴り変種、全角英字、固有名詞の表記ゆれを全141ファイルで走査し、実タイポはガイド49の「おおきな」→「大きな」の1件のみ（他は正常な語に対する誤検出を確認）
  - DEV-MEMO の古い部数表記（62本・01〜64）を現行（64本・01〜66）へ修正
- 2027-01-02: `MERCURY_TOKEN` シークレットを登録し、Mercury専用CI（attempt 2）が成功した。clone・ビルド・dry-runまで通過
