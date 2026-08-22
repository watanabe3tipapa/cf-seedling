# cfos-showcase

**Cloudflare OS を自分のデバイス（macOS / QNAP NAS）で運用するための
Gadget（活用ガイド）詰め合わせサイト**

![Pages](https://img.shields.io/github/deployments/watanabe3tipapa/cfos-showcase/github-pages?label=GitHub%20Pages&logo=github)
![Quarto](https://img.shields.io/badge/Quarto-1.9%2B-F6821F)
![License](https://img.shields.io/badge/license-CC%20BY%204.0-lightgrey)

概要

このリポジトリは Quarto（type: website）製の静的サイトで、"1 ページ = 1 トピック" 形式の Gadget（活用ガイド）を集めた公開サイトを構成します。現在 55 枚のガイドを想定した構成で、macOS や QNAP NAS 上で Cloudflare OS を運用・トラブルシュート・保守するための実践メモをまとめています。

- 公開サイト: https://watanabe3tipapa.github.io/cfos-showcase/
- 元ネタ: cfos-sandbox（ガイド 4 本の Quarto サイト）

主な特徴

- 1 トピック = 1 ページで、必要な情報だけを素早く参照可能
- 各ページは目的 / 前提条件 / 手順 / よくある失敗 / 確認 / 次に読む のテンプレで統一
- トラブル対応は「症状 → 原因 → 対処」で整理し、検索しやすく分類
- guides/*.qmd を追加するだけでページが増える構成

目次

- 構成
- 全部の Read 順（おすすめルート）
- ローカルで動かす
- GitHub Pages への公開
- 新しい Gadget を追加する
- ディレクトリ構成
- ライセンス

構成

- Quarto（`type: website`）で構築された静的サイト
- 1 ページ = 1 トピック（Gadget）で構成

主なファイル・役割（README より）

- LP: `index.qmd`（ヒーロー画像＋全 Gadget 一覧）
- Gadget: `guides/*.qmd`（00〜53）
- サイト設定: `_quarto.yml`
- スタイル: `styles/custom.scss`
- 画像: `images/`
- 自動デプロイ設定: `.github/workflows/deploy.yml`
- 開発メモ: `DEV-MEMO.md`

カテゴリ例（README 掲載のグループ）

- 基本セットアップ: quickstart / macOS / QNAP
- 連携・アクセス制御: Gatekeeper / ACL / ミス集 / セキュリティ
- ネットワーク・TLS: ネットワーク基礎 / 証明書 / DNS など
- トラブル・ログ: troubleshoot / logs
- 運用・保守: 更新 / バックアップ / 性能 / 永続化 / 自動化 など
- 監視・障害: 自動起動 / 監視 / 障害対応 / ロールバック
- リファレンス: env / config 集 / チェックリスト / FAQ
- Cloudflare 深掘り: Workers / Durable Objects / D1 / R2 / KV・CDN / Tunnel・Access / DNS・WAF など
- 裏技シリーズ（ギーク向け）: run-local 解剖 / デバッグ / workerd / Chrome V8 など

全部の Read 順（おすすめルート）

（README に掲載されている推奨ルート）

- 今日中に起動する: 00-quickstart
  - https://watanabe3tipapa.github.io/cfos-showcase/guides/00-quickstart.html
- 何かハマったら: 04-troubleshoot-guide
  - https://watanabe3tipapa.github.io/cfos-showcase/guides/04-troubleshoot-guide.html
- 壊しても戻せるように: 07-backup-restore
  - https://watanabe3tipapa.github.io/cfos-showcase/guides/07-backup-restore.html
- Cloudflare 機能を知りたい: 34-cloudflare-overview
  - https://watanabe3tipapa.github.io/cfos-showcase/guides/34-cloudflare-overview.html
- もっと使い倒したい（ギーク向け）: 44-pro-tips-catalog
  - https://watanabe3tipapa.github.io/cfos-showcase/guides/44-pro-tips-catalog.html

ローカルで動かす

編集・ビルドには Quarto のみで動作します。README に記載のコマンド:

```bash
quarto preview   # ローカルプレビュー（http://localhost:8080 など）
quarto render    # _site/ を生成
```

ビルド検証（リリース前に）

```bash
quarto render --clean   # 警告・エラーなし＋内部リンク整合を確認
```

GitHub Pages への公開

- `.github/workflows/deploy.yml` が `quarto render` で `_site/` を生成し、GitHub Pages へデプロイするワークフローを使用しています。
- Pages の公開方式は「GitHub Actions」ベースです。
- README には CI 構成で `quarto-actions/setup` を使う最小構成である旨が記載されています。

新しい Gadget を追加する

README にある手順（要点）:

1. `guides/` に `NN-topic.qmd` を追加（テンプレに沿って作成）
2. サイドバーに追加: `_quarto.yml` の `website.sidebar.contents` を更新
3. 一覧に追加: `index.qmd` の該当グループ表を更新
4. 件数を更新: README / DEV-MEMO.md の「55 枚」表記を反映
5. `quarto render --clean` で検証 → push → CI が自動デプロイ

詳細な記録は `DEV-MEMO.md` にある旨が README に記載されています。

ディレクトリ構成（README に記載の例）

```
cfos-showcase/
├── _quarto.yml                  # サイト設定（ナビ・テーマ・リソース）
├── index.qmd                    # LP（ヒーロー＋全 Gadget 一覧）
├── guides/                      # Gadget 本体（00〜53）
├── styles/custom.scss           # Cloudflare オレンジのブランドテーマ
├── images/                      # favicon / hero 画像
├── .github/workflows/deploy.yml # GitHub Pages へ自動デプロイ
├── README.md
└── DEV-MEMO.md                  # 設計・実装記録
```

ライセンス

- 本文: CC BY 4.0（`LICENSE` を参照）
- コード部分: Apache-2.0（README に記載）

補足

- 本 README はリポジトリ内の既存 README の内容を整理・再構成したものです。実際のガイド本文（guides/*.qmd）や開発メモはリポジトリ内の該当ファイルを参照してください。
