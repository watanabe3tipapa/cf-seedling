# cf-seedling

**Cloudflare の使い方は、覚えるものではなく、付き合いながら育てるもの。**

<picture>
  <source media="(max-width: 640px)" srcset="images/readme/hero-mobile.svg">
  <img src="images/readme/hero-pc.svg" alt="cf-seedling — Cloudflare の使い方と付き合い方。直線の妖精センリと波うさぎの妖精ノンリ">
</picture>

cf-seedling は、Cloudflare OS と Cloudflare プラットフォームの「使い方」「自分なりの付き合い方」を、
実践ガイドと実験環境として育てていく個人の知識ベースです。
公式ドキュメントの写経ではなく、実際に動かしたときに何が起きたかを残すことを大切にしています。

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](LICENSE)
[![Quarto](https://img.shields.io/badge/Quarto-1.9%2B-F6821F.svg)](https://quarto.org/)
[![Cloudflare CLI](https://img.shields.io/badge/Cloudflare%20CLI-1.0-F38020.svg)](https://developers.cloudflare.com/cf/)
[![Version](https://img.shields.io/badge/version-v0.1.0-blue.svg)](#開発保守状態)

[English](README_en.md) | [日本語](README.md)

> 本リポジトリは個人の学習・検証記録です。Cloudflare, Inc. とは関係ありません。

---

## 概要

cf-seedling は、Quarto（`type: website`）で作られた静的サイトと、そのサイトを支える
実践ガイド・実験プロジェクトの集合です。1 トピック 1 ページの Gadget（実践ガイド）と、
Cloudflare OS を一通り動かすための入門チュートリアルを同居させています。

現在の構成:

- **Cloudflare OS 入門**: macOS / QNAP で起動し、Gatekeeper と連携し、トラブルに対処するまで
- **CLI 入門**: cf CLI 1.0 の導入から最初の Worker、デプロイ、CI・エージェント連携まで
- **config.ts 特集**: `cloudflare.config.ts` の基本形、バインディング、モード分離、移行、レシピ
- **Cloudflare 図鑑**: 全体像、リクエスト、Cloudflare OS、cf CLI、ライフサイクル、データを図で眺める
- **Pay コーナー**: cloudflare.pay と x402 によるエージェント決済の実測
- **Computer コーナー**: Durable Object 内の仮想ファイルシステムと実行バックエンドの実測
- **冒険コーナー**: cf CLI で機能を実際に掘る探索記録（流量分割・AIモデル探し）
- **実践例**: Cloudflare に実際に置いて動かした小さなプロダクト（最小の cf Worker、KV Counter、D1 Memo、プレビュー実験、ベンチマーク、DO Counter、R2 Files、Queue Jobs、Cron Ping、Assets Only、AI Chat、Workflow Hello、Carousel Navi）
- **Gadget 64 本**: セットアップ、運用、障害対応、Cloudflare プラットフォーム、cf CLI 1.0、裏技
- **experiments/**: cf 1.1 の最小 Worker から公開中の実践例プロジェクトまで
- **scripts/**: リンク・frontmatter・画像 alt などのコンテンツ検査

## コンセプト（なぜ Seedling か）

Seedling は「苗木」です。苗木は、植えた瞬間に完成するものではなく、水をやり、日照を見て、
ときには植え替えながら育ちます。Cloudflare の使い方も同じで、一度覚えたコマンドや設定は、
アップデートや前提の変化で少しずつ変わっていきます。

このリポジトリは、完成した教科書ではなく、**育てている途中の記録**を公開する場所です。
「公式にはこう書いてある」「実際にはこうだった」「自分はこう付き合うことにした」を
分けて残すことで、あとから読み返す自分と、同じところでつまずく誰かの役に立ちます。

## 主な特徴

- **1 トピック 1 ページ** の Gadget 形式で、知りたいことだけを最短で読める
- **症状 → 原因 → 対処** でトラブル対応を整理し、検索しやすく分類
- 共通テンプレート（目的 / 前提条件 / 手順 / よくある失敗 / 確認 / 次に読む）で品質を揃える
- Cloudflare OS と cf CLI 1.0 を **別系統として扱い**、混同しない方針を明記
- ガイドの知見を `experiments/` の実プロジェクトで試せる
- 実際に Cloudflare へデプロイした実践例（最小の cf Worker、KV Counter、D1 Memo、プレビュー実験、ベンチマーク、DO Counter、Queue Jobs、Carousel Navi）を公開
- 内部リンク・frontmatter・画像 alt を検査するスクリプトを同梱

## 前提条件

| ツール | 必要バージョン | 確認コマンド |
|---|---:|---|
| Quarto | >= 1.9 | `quarto --version` |
| Python | >= 3.9（検査スクリプト用） | `python3 --version` |
| Git | 任意（履歴・公開時） | `git --version` |
| Node.js | 22 LTS 以上（実験環境用） | `node --version` |
| cf | 1.4 系（実験環境用） | `cf --version` |

macOS では `brew install quarto python git node` で主要ツールを導入します。
Node.js はバージョン管理ツール（nvm / mise など）の利用を推奨します。

## 開始手順（確認できる事実のみ）

1. リポジトリを取得:

```bash
git clone https://github.com/watanabe3tipapa/cf-seedling.git
cd cf-seedling
```

2. コンテンツを検査:

```bash
python3 scripts/check-content.py
```

3. サイトをレンダリング:

```bash
quarto render --clean
```

出力先は `_site/` です。ローカルで確認する場合はプレビューを使います。

```bash
quarto preview
```

4. 実験プロジェクトを動かす（任意）:

```bash
cd experiments/hello-worker
pnpm install
pnpm dev
```

## リポジトリ構成

```
cf-seedling/
├── _quarto.yml                  # サイト設定（ナビ・テーマ・リソース）
├── index.qmd                    # LP（ヒーロー＋全 Gadget 一覧）
├── tutorials/                   # Cloudflare OS 入門（5 本）
│   ├── index.qmd
│   ├── 02-macos.qmd
│   ├── 03-linux.qmd
│   ├── 04-qnap.qmd
│   ├── 05-gatekeeper.qmd
│   └── 06-troubleshoot.qmd
├── cli/                         # CLI 入門（cf CLI 1.1、6 本）
│   ├── index.qmd
│   ├── 02-install.qmd
│   ├── 03-explore.qmd
│   ├── 04-first-worker.qmd
│   ├── 05-deploy.qmd
│   ├── 06-ci-agents.qmd
│   └── 07-previews-and-versions.qmd
├── config/                      # config.ts 特集（cloudflare.config.ts、5 本）
│   ├── index.qmd
│   ├── 02-anatomy.qmd
│   ├── 03-bindings.qmd
│   ├── 04-modes.qmd
│   ├── 05-migration.qmd
│   └── 06-recipes.qmd
├── zukan/                       # Cloudflare 図鑑（6 枚）
│   ├── index.qmd
│   ├── 01-platform.qmd
│   ├── 02-request-sequence.qmd
│   ├── 03-cloudflare-os.qmd
│   ├── 04-cf-deploy.qmd
│   ├── 05-worker-lifecycle.qmd
│   ├── 06-data-services.qmd
│   ├── diagrams/                # archify が生成したインタラクティブ HTML
│   └── specs/                   # 図の仕様 JSON
├── adventure/                   # 冒険コーナー（cf CLI の探索記録）
├── computer/                    # Cloudflare Computer のコーナー
├── pay/                         # Pay コーナー（Wallets と x402）
├── works/                       # 実践例（実際に Cloudflare へデプロイ）
│   ├── index.qmd
│   ├── hello-worker.qmd
│   ├── kv-counter.qmd
│   ├── d1-memo.qmd
│   ├── previews.qmd
│   ├── benchmark.qmd
│   ├── do-counter.qmd
│   ├── r2-files.qmd
│   ├── queue-jobs.qmd
│   ├── cron-ping.qmd
│   ├── assets-only.qmd
│   ├── ai-chat.qmd
│   ├── workflow-hello.qmd
│   └── carousel-navi.qmd
├── guides/                      # Gadget 本体（64 本、01〜66・欠番2）
├── experiments/                 # 実験・公開プロジェクト
│   ├── hello-worker/            # cf 1.1 の最小 Worker
│   ├── kv-counter/              # bindings.kv() のカウンタ
│   ├── d1-memo/                 # bindings.d1() のメモ
│   ├── do-counter/              # Durable Objects の厳密カウンタ
│   ├── r2-files/                # R2 ファイル保存（ローカル検証済み）
│   ├── queue-jobs/              # Queues の非同期ジョブ
│   ├── cron-ping/               # Cron の定期実行
│   ├── assets-only/             # コードなしの静的公開
│   ├── ai-chat/                 # Workers AI チャット
│   ├── workflow-hello/          # Workflows のライフサイクル
│   └── carousel-navi/           # cf 1.1 + Vite の公開アプリ
├── scripts/                     # コンテンツ・リンク検査と計測
│   ├── check-content.py
│   ├── check-links.py
│   └── measure-latency.py
├── styles/custom.scss           # Cloudflare オレンジのテーマ
├── images/                      # favicon / hero
├── .github/workflows/deploy.yml # GitHub Pages デプロイ
├── .github/workflows/experiments.yml # 実験プロジェクトの自動確認
├── README.md
├── README_en.md                 # English README
├── DEV-MEMO.md                  # 設計・実装・検証の記録
└── LICENSE
```

`guides/` の番号には欠番（18 / 19）があります。これは統合時に除外したガイドの番号を
再利用しないための意図的な欠番です。

## ドキュメントと学習順序

まずは次の順で読むと、全体像をつかみやすいです。

1. [Cloudflare OS 入門](tutorials/index.qmd) — Cloudflare OS とは何か
2. [入門 2：macOS で動かす](tutorials/02-macos.qmd) — ローカル実行の最短手順
3. [入門 3：Linux / Docker で動かす](tutorials/03-linux.qmd) — 汎用 Linux と Docker での起動
4. [入門 4：QNAP NAS で運用](tutorials/04-qnap.qmd) — 常時稼働の現実的な構成
5. [入門 5：Gatekeeper 連携](tutorials/05-gatekeeper.qmd) — 外部サービス接続
6. [入門 6：トラブルシューティング](tutorials/06-troubleshoot.qmd) — つまずき対処

cf CLI 1.0 を触る場合は、別系統の [CLI 入門](cli/index.qmd) から始めます。
インストール、コマンド探索、最初の Worker、デプロイ、CI・エージェント連携、プレビューとバージョンの 6 本です。
設定ファイルを深く知りたいときは、[config.ts 特集](config/index.qmd) が
基本形から移行までを 5 本で掘り下げます。

全体像を先に眺めたい場合は [Cloudflare 図鑑](zukan/index.qmd) を使います。
プラットフォーム、リクエスト、Cloudflare OS、cf CLI、ライフサイクル、データサービスの
6 枚の図を、インタラクティブ HTML で見ます。

実際に Cloudflare で動いているものを見たい場合は [実践例](works/index.qmd) へ。
[Carousel Navi](works/carousel-navi.qmd) は cf 1.1 + Vite + Workers + Cache API で
公開中の小さなビューアです。Wrangler からの移行手順も教材として残しています。

目的別の入口:

- 今日中に起動する → [Gadget 01：クイックスタート](guides/01-quickstart.qmd)
- 壊しても戻せるようにする → [Gadget 08：バックアップと復元](guides/08-backup-restore.qmd)
- Cloudflare 全体を知る → [Gadget 35：Cloudflare 概観](guides/35-cloudflare-overview.qmd)
- 全体像を図で眺める → [Cloudflare 図鑑](zukan/index.qmd)
- 実際に動くものを見る → [実践例：Carousel Navi](works/carousel-navi.qmd)
- cf CLI 1.0 を一通り試す → [CLI 入門](cli/index.qmd)
- `cloudflare.config.ts` を深く知る → [config.ts 特集](config/index.qmd)
- cf CLI 1.0 を使う → [Gadget 56：cf CLI 1.0 概要](guides/56-cf-cli-1.0.qmd)
- もっと使い倒す → [Gadget 45：裏技カタログ](guides/45-pro-tips-catalog.qmd)

## 実験環境

`experiments/` には、サイト本体（Quarto）とは独立したプロジェクトを置いています。

`experiments/hello-worker/` は、cf CLI 1.0 の `cloudflare.config.ts` と
Vite プラグインの最小構成を確認するための Worker です。
公開中の [最小の cf Worker](works/hello-worker.qmd) の本体でもあります。

```bash
cd experiments/hello-worker
pnpm install
pnpm dev                  # cf dev
pnpm build                # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy（要 cf auth login）
```

`experiments/kv-counter/` は、`bindings.kv()` で Workers KV を使うカウンタです。
公開中の [KV Counter](works/kv-counter.qmd) の本体で、namespace ID を書かずに
自動プロビジョンする様子を確認します。

```bash
cd experiments/kv-counter
pnpm install
pnpm dev                  # cf dev
pnpm run check            # cf workers types + tsc
pnpm run build            # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy（要 cf auth login）
```

`experiments/carousel-navi/` は、cf 1.0 + Vite で公開中の
[Carousel Navi](works/carousel-navi.qmd) 本体です。
`cloudflare.config.ts`、静的アセット、バインディング、デプロイまでの実例になっています。

```bash
cd experiments/carousel-navi
pnpm install
pnpm dev                  # cf dev
pnpm run types            # cf workers types
pnpm run build            # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy（要 cf auth login）
```

**Cloudflare OS 本体には `cf migrate` を適用しません。** Cloudflare OS は
Wrangler + `pnpm run-local` のまま運用し、cf 1.0 は自前の Worker 実験でのみ使います。
理由と判断基準は [Gadget 56](guides/56-cf-cli-1.0.qmd) にまとめています。

## 開発メモ

設計決定、実装手順、ビルド検証の記録は [DEV-MEMO.md](DEV-MEMO.md) にあります。
サイトを更新するときは、次の流れを推奨します。

1. `guides/`、`tutorials/`、`cli/`、`config/`、`zukan/`、`works/` のいずれかを編集
2. `python3 scripts/check-content.py`
3. `quarto render --clean`
4. 必要に応じて `_quarto.yml` のサイドバーと `index.qmd` の一覧を更新
5. コミット

## ライセンス

- 本文（ドキュメント）: [CC BY 4.0](LICENSE)
- コード（`experiments/` など）: Apache-2.0
- Cloudflare OS 本体: [cloudflare/cloudflare-os](https://github.com/cloudflare/cloudflare-os) のライセンスに従います

## 開発・保守状態

- バージョン: **v0.1.0（公開プレビュー）**
- 公開状況: GitHub Pages で公開中
- 最終更新: 2026-12-13
- Cloudflare OS は更新が速いため、ガイドの内容は執筆時点の情報です
- 仕様確認は必ず公式ドキュメントと上流リポジトリを優先してください
