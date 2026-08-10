# DEV-MEMO.md

Cloudflare OS の「Gadget（運用ガイド）」を大量に公開するための Quarto サイト
`cfos-showcase` の開発メモ。設計決定・実装手順・ビルド検証結果を記録する。

## 目的

`cfos-sandbox`（Quarto サイト、ガイド4本）をベースに、**有用な Gadget
（= 1トピック1ページの運用ガイド）を 24 枚**一括公開するサイトとして独立させる。

- **公開先**: https://github.com/watanabe3tipapa/cfos-showcase
- **サイトURL**: https://watanabe3tipapa.github.io/cfos-showcase/
- **方針**: ページ1枚 = 1トピック。共通テンプレで品質を統一し、量産しても揃えやすい形にする。

## 設計決定（PLAN.md での確認結果）

| # | 項目 | 決定 |
|---|---|---|
| 1 | サイト種別 | Quarto `type: website` |
| 2 | 公開方式 | **GitHub Actions Pages 方式**（`deploy-pages` で `_site` を直接デプロイ。cfos-sandbox と同一） |
| 3 | ページ数 | 24 枚（20 枚超え） |
| 4 | PAGE テンプレ | 目的 / 前提条件 / 手順 / よくある失敗 / 確認 / 次に読む |
| 5 | PLAN.md の扱い | `DEV-MEMO.md` に統合のうえ削除 |
| 6 | Python 依存 | CI から uv を省略（Py 依存ゼロのため）。quarto-actions のみで最小化 |
| 7 | ブランド配色 | Cloudflare オレンジ `#f6821f`（styles/custom.scss） |

## リポジトリ構成

```
cfos-showcase/
├── _quarto.yml                  # サイト設定（テーマ / ナビゲーション / リソース）
├── index.qmd                    # LP（トピック一覧表つき）
├── guides/                      # Gadget 本体（00〜23 の 24 ファイル）
├── styles/custom.scss           # Cloudflare オレンジのブランドテーマ
├── images/favicon.svg           # ファビコン
├── .github/workflows/deploy.yml # GitHub Pages デプロイ CI
├── .gitignore
├── README.md
├── DEV-MEMO.md
└── LICENSE                      # CC BY 4.0
```

## Guides 一覧（24 枚）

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
- **ネットワーク・TLS**: 12 / 13
- **トラブル・ログ**: 04 / 05
- **運用・保守**: 06 / 07 / 14 / 15 / 16
- **監視・障害対応**: 17 / 18 / 19 / 20
- **リファレンス**: 21 / 22 / 23 / 10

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

- [x] Quarto サイト（LP ＋ guide 24 枚）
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
| 1 | **クリーンビルドで警告ゼロ** | `quarto render --clean` で index＋guide 24 枚の計 25 ファイルを生成、警告・エラーなし |
| 2 | **全ページ生成** | `_site/index.html` と `_site/guides/*.html`（24 枚）の存在を確認 |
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