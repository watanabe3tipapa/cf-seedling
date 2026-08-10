# DEV-MEMO.md

Cloudflare OS の「Gadget（運用ガイド）」を大量に公開するための Quarto サイト
`cfos-showcase` の開発メモ。設計決定・実装手順・ビルド検証結果を記録する。

## 目的

`cfos-sandbox`（Quarto サイト、ガイド4本）をベースに、**有用な Gadget
（= 1トピック1ページの運用ガイド）を 55 枚**一括公開するサイトとして独立させる。

- **公開先**: https://github.com/watanabe3tipapa/cfos-showcase
- **サイトURL**: https://watanabe3tipapa.github.io/cfos-showcase/
- **方針**: ページ1枚 = 1トピック。共通テンプレで品質を統一し、量産しても揃えやすい形にする。

## 設計決定（PLAN.md での確認結果）

| # | 項目 | 決定 |
|---|---|---|
| 1 | サイト種別 | Quarto `type: website` |
| 2 | 公開方式 | **GitHub Actions Pages 方式**（`deploy-pages` で `_site` を直接デプロイ。cfos-sandbox と同一） |
| 3 | ページ数 | 55 枚（20 枚超え） |
| 8 | 深掘り・裏技シリーズ | Cloudflare 深掘り（34〜43）＋ 裏技シリーズ（44〜53） |
| 4 | PAGE テンプレ | 目的 / 前提条件 / 手順 / よくある失敗 / 確認 / 次に読む |
| 5 | PLAN.md の扱い | `DEV-MEMO.md` に統合のうえ削除 |
| 6 | Python 依存 | CI から uv を省略（Py 依存ゼロのため）。quarto-actions のみで最小化 |
| 7 | ブランド配色 | Cloudflare オレンジ `#f6821f`（styles/custom.scss） |

## リポジトリ構成

```
cfos-showcase/
├── _quarto.yml                  # サイト設定（テーマ / ナビゲーション / リソース）
├── index.qmd                    # LP（トピック一覧表つき）
├── guides/                      # Gadget 本体（00〜54 の 55 ファイル）
├── styles/custom.scss           # Cloudflare オレンジのブランドテーマ
├── images/favicon.svg           # ファビコン
├── .github/workflows/deploy.yml # GitHub Pages デプロイ CI
├── .gitignore
├── README.md
├── DEV-MEMO.md
└── LICENSE                      # CC BY 4.0
```

## Guides 一覧（55 枚）

| # | ファイル | トピック | グループ |
|---|---|---|---|
| 00 | `00-quickstart.qmd` | 起動まで最短（macOS / QNAP 分岐） | 基本セットアップ |
| 01 | `01-macos-setup.qmd` | macOS 前提・権限・罠 | 基本セットアップ |
| 02 | `02-qnap-basics.qmd` | QNAP 前提・永続化・常駐の考え方 | 基本セットアップ |
| 03 | `03-gatekeeper-integration.qmd` | Gatekeeper 連携と“やってはいけない設定” | 連携・アクセス制御 |
| 04 | `04-troubleshoot-guide.qmd` | エラー症状→原因→対処の検索しやすい整理 | トラブル・ログ |
| 05 | `05-logs-cheatsheet.qmd` | ログの場所・読み方・よくある誤読 | トラブル・ログ |
| 06 | `06-updates-strategy.qmd` | 更新タイミング・復旧・戻し方 | 運用・保守 |
| 07 | `07-backup-restore.qmd` | バックアップ対象 / 復元手順 / 検証 | 運用・保守 |
| 08 | `08-access-control-recipes.qmd` | 目的別アクセス制御テンプレ | 連携・アクセス制御 |
| 09 | `09-common-misconfigurations.qmd` | 典型設定ミス一覧（再発防止） | 連携・アクセス制御 |
| 10 | `10-faq.qmd` | 頻出 Q&A（短文で解決） | リファレンス |
| 11 | `11-security-hardening.qmd` | 最小権限・FW・不要機能の切り方 | 連携・アクセス制御 |
| 12 | `12-networking-basics.qmd` | DNS・ポート・プロキシ・NAT/ブリッジ | ネットワーク・TLS |
| 13 | `13-certificates-and-tls.qmd` | 証明書・TLS・期限切れ対策 | ネットワーク・TLS |
| 14 | `14-performance-tuning.qmd` | 遅い/遅延：原因候補と優先度 | 運用・保守 |
| 15 | `15-resource-sizing.qmd` | メモリ/ストレージ見積り | 運用・保守 |
| 16 | `16-storage-persistence.qmd` | 永続化：どこに何を置くべきか | 運用・保守 |
| 17 | `17-startup-and-healthchecks.qmd` | 自動起動・再起動・ヘルスチェック設計 | 監視・障害対応 |
| 18 | `18-monitoring-and-alerting.qmd` | メトリクス・監視項目・閾値・通知 | 監視・障害対応 |
| 19 | `19-incident-playbook.qmd` | 障害対応手順書（状況把握→隔離→復旧→再発防止） | 監視・障害対応 |
| 20 | `20-rollback-procedure.qmd` | 更新失敗時の復帰フロー | 監視・障害対応 |
| 21 | `21-environment-variables.qmd` | 環境変数一覧・意味・落とし穴 | リファレンス |
| 22 | `22-sample-configs.qmd` | コピペ設定例（注意書きつき） | リファレンス |
| 23 | `23-checklists-before-change.qmd` | 変更前チェックリスト | リファレンス |
| 24 | `24-config-management.qmd` | 設定を壊さない運用（差分・管理・レビュー） | 運用・保守 |
| 25 | `25-quotas-and-spend-control.qmd` | 費用・上限を意識した運用チェック | 運用・保守 |
| 26 | `26-automation-scripts.qmd` | 日次・週次の運用タスク自動化 | 運用・保守 |
| 27 | `27-maintenance-schedule.qmd` | 保守カレンダー例 | 運用・保守 |
| 28 | `28-edge-cases.qmd` | 特殊ケース（企業 LAN・VPN・プロキシ） | ネットワーク・TLS |
| 29 | `29-dns-debugging.qmd` | 名前解決が壊れたときの切り分け | ネットワーク・TLS |
| 30 | `30-compatibility-matrix.qmd` | macOS / QNAP / バージョン差の互換性 | リファレンス |
| 31 | `31-checklists-after-change.qmd` | 変更後チェックリスト | リファレンス |
| 32 | `32-template-bug-report.qmd` | 切り分け用のバグ報告フォーマット | リファレンス |
| 33 | `33-upgrade-notes-styleguide.qmd` | 更新ログ（CHANGELOG）の書き方 | リファレンス |
| 34 | `34-cloudflare-overview.qmd` | Cloudflare 全体像・製品マップ | Cloudflare 深掘り |
| 35 | `35-workers-basics.qmd` | Workers ランタイム・バインディングの基本 | Cloudflare 深掘り |
| 36 | `36-durable-objects.qmd` | 強整合の状態を持つ Durable Objects | Cloudflare 深掘り |
| 37 | `37-workers-ai.qmd` | Workers AI の活用法（推論・Embedding） | Cloudflare 深掘り |
| 38 | `38-d1-database.qmd` | サーバーレス SQLite（D1） | Cloudflare 深掘り |
| 39 | `39-r2-storage.qmd` | S3 互換の R2 オブジェクトストレージ | Cloudflare 深掘り |
| 40 | `40-kv-and-cache.qmd` | KV と CDN キャッシュの使い分け | Cloudflare 深掘り |
| 41 | `41-tunnel-and-access.qmd` | Tunnel＋Access で安全に公開 | Cloudflare 深掘り |
| 42 | `42-dns-and-security.qmd` | DNS のフル活用と WAF | Cloudflare 深掘り |
| 43 | `43-vectorize-and-ai.qmd` | Vectorize で RAG を構成 | Cloudflare 深掘り |
| 44 | `44-pro-tips-catalog.qmd` | 裏技カタログ（入口） | 裏技シリーズ |
| 45 | `45-internals-run-local.qmd` | `run-local` を解剖して挙動を操る | 裏技シリーズ |
| 46 | `46-custom-gatekeeper.qmd` | 自作 Gatekeeper で外部サービスを拡張 | 裏技シリーズ |
| 47 | `47-blueprint-crafting.qmd` | Gadget を Blueprint 化・配布 | 裏技シリーズ |
| 48 | `48-data-mining-wrangler.qmd` | `.wrangler` を直接読んで調査 | 裏技シリーズ |
| 49 | `49-multi-instance.qmd` | 本番/検証を分離して同時運用 | 裏技シリーズ |
| 50 | `50-dev-vars-mastery.qmd` | `.dev.vars` を極める | 裏技シリーズ |
| 51 | `51-headless-automation.qmd` | CLI / cron でヘッドレス運用 | 裏技シリーズ |
| 52 | `52-debugging-hacks.qmd` | DevTools / tail でデバッグ上級 | 裏技シリーズ |
| 53 | `53-workerd-runtime.qmd` | workerd ランタイムを素振り | 裏技シリーズ |
| 54 | `54-chrome-v8.qmd` | What is Chrome V8?（JS エンジン深掘り） | 裏技シリーズ |

## 共通ページ・テンプレ（全 Gadget で統一）

```
---
title: ...
description: ...
---
# ページ名
- リード文（1〜3行で「誰が/いつ使うか」）

## 目的
## 前提条件（必要なもの / バージョン / 権限）
## 手順（番号付き）
## よくある失敗（症状→原因→対処）
## 確認（動作確認項目）
## 次に読む（関連ページへのリンク）
```

品質ノウハウ:
- コマンドは必ずコードブロック（```bash）で、コピペで動く形にする
- 危険操作は `::: {.callout-warning}`、代替案は `::: {.callout-tip}` で明示
- 表は Markdown 表で、項目・確認結果が一瞥できる形式にする
- ページ末尾に必ず「次に読む」で関連 Guide へ導線を張る

## ナビゲーション（グループ）

- **基本セットアップ**: 00 / 01 / 02
- **連携・アクセス制御**: 03 / 08 / 09 / 11
- **ネットワーク・TLS**: 12 / 13 / 28 / 29
- **トラブル・ログ**: 04 / 05
- **運用・保守**: 06 / 07 / 14 / 15 / 16 / 24 / 25 / 26 / 27
- **監視・障害対応**: 17 / 18 / 19 / 20
- **リファレンス**: 21 / 22 / 23 / 30 / 31 / 32 / 33 / 10
- **Cloudflare 深掘り**: 34 / 35 / 36 / 37 / 38 / 39 / 40 / 41 / 42 / 43
- **裏技シリーズ**: 44 / 45 / 46 / 47 / 48 / 49 / 50 / 51 / 52 / 53 / 54

## デプロイ方式（GitHub Actions Pages）

- `.github/workflows/deploy.yml` が `quarto render` で `_site/` を生成し、
  `actions/configure-pages` / `upload-pages-artifact` / `deploy-pages` で公開。
- Pages 設定はソース「GitHub Actions」方式（`build_type=workflow`）。
- CI に uv は不要（Python 依存ゼロ）のため、`quarto-dev/quarto-actions/setup` のみ。

```bash
quarto preview    # ローカルプレビュー
quarto render     # _site/ を生成
```

## 実装手順

1. DEV-MEMO.md 作成（本ファイル）
2. サイト骨格一式（`_quarto.yml` / `index.qmd` / styles / images / .gitignore / LICENSE / CI）
3. guides 00〜10 を作成
4. guides 11〜23 を作成
5. `quarto render --clean` でビルド・リンク整合を検証
6. `git init` → `gh repo create watanabe3tipapa/cfos-showcase --public --source .` → push
7. Pages 設定（`build_type=workflow`）→ デプロイ確認
8. README.md 整備、PLAN.md 削除（内容は本ファイルへ統合済み）

## 実装チェックリスト

- [x] Quarto サイト（LP ＋ guide 55 枚）
- [x] `_quarto.yml` / styles / favicon
- [x] `quarto render --clean` で全ページ生成（警告・エラーなし）
- [x] 内部リンクの整合（相対リンク実ファイル存在を確認）
- [x] リポジトリ作成 → push → Pages デプロイ成功（全ページ HTTP 200）

## ビルド検証ノート（2026-08-10）

### 検証方法

```bash
quarto render --clean     # _site を消してゼロからビルド（警告・エラーの有無を確認）
```

### チェック項目と結果

| # | トピック | 確認結果 |
|---|---|---|
| 1 | **クリーンビルドで警告ゼロ** | `quarto render --clean` で index＋guide 55 枚の計 56 ファイルを生成、警告・エラーなし |
| 2 | **全ページ生成** | `_site/index.html` と `_site/guides/*.html`（55 枚）の存在を確認 |
| 3 | **内部リンク整合性** | 全 HTML の相対リンク（href/src）を実ファイル存在で検証 → 壊れ 0 件 |
| 4 | **SCSS テーマ反映** | `styles/custom.scss` は HTML 生成時にコンパイルされ、navbar・リンクに `#f6821f` が反映される |

### 発見事項・注意点

- `_site/` は gitignored（デプロイは CI が生成）。
- `_quarto.yml` の `site-url` は `https://watanabe3tipapa.github.io/cfos-showcase/`。
- CI は uv 不要（Python 依存ゼロ）のため `quarto-dev/quarto-actions/setup@v2` ＋ `quarto render` に最小化。

## 更新履歴

- 2026-08-10: 初版作成（設計決定・構成・guide 一覧・実装手順を記録）。
- 2026-08-10: 全 24 guide 実装、`quarto render --clean` ビルド検証（警告・エラーなし、リンク整合 0 件）。
- 2026-08-10: `gh repo create` で公開、Pages を workflow 方式に設定しデプロイ成功（index＋guide 24 枚を HTTP 200 確認）。
- 2026-08-10: guide 24〜33 の 10 枚を追加して計 34 枚へ拡充（config 管理 / 費用 / 自動化 / 保守カレンダー / 特殊ケース / DNS / 互換性 / 変更後チェック / バグ報告 / 更新ログ）。
- 2026-08-10: 「Cloudflare 深掘り」シリーズ guide 34〜43 の 10 枚を追加して計 44 枚へ拡充（全体像 / Workers / DO / Workers AI / D1 / R2 / KV・CDN / Tunnel・Access / DNS・WAF / Vectorize）。
- 2026-08-10: 「裏技シリーズ」guide 44〜53 の 10 枚を追加して計 54 枚へ拡充（カタログ / run-local 解剖 / 自作 Gatekeeper / Blueprint / データ調査 / マルチインスタンス / dev.vars / ヘッドレス / デバッグ / workerd）。
- 2026-08-10: guide 54「What is Chrome V8?」を追加して計 55 枚へ拡充（JS エンジン・workerd との関係・isolate / JIT / GC の深掘り）。