# cfos-showcase

**Cloudflare OS を自分のデバイス（macOS / QNAP NAS）で運用するための
Gadget（活用ガイド）詰め合わせサイト**です。

![Pages](https://img.shields.io/github/deployments/watanabe3tipapa/cfos-showcase/github-pages?label=GitHub%20Pages&logo=github)
![Quarto](https://img.shields.io/badge/Quarto-1.9%2B-F6821F)
![License](https://img.shields.io/badge/license-CC%20BY%204.0-lightgrey)

```
セットアップ・運用・障害対応・保守を「1 ページ 1 トピック」で切り出した
55 枚の Gadget（活用ガイド）を集めた公開サイトです。
macOS / QNAP NAS で Cloudflare OS を使い倒すための実践メモ集。
```

- **公開サイト**: https://watanabe3tipapa.github.io/cfos-showcase/
- **元ネタ**: [cfos-sandbox](https://github.com/watanabe3tipapa/cfos-sandbox)（ガイド 4 本の Quarto サイト）

## このサイトの特徴

| 特徴 | 説明 |
|---|---|
| **1 トピック = 1 ページ** | 知りたいことだけを最短で読める |
| **共通テンプレ** | 目的 / 前提条件 / 手順 / よくある失敗 / 確認 / 次に読む で統一 |
| **検索しやすい症状整理** | トラブルは「症状 → 原因 → 対処」で分類 |
| **随時ページ増強** | `guides/*.qmd` を足すだけで Gadget が増殖 |

## 目次

- [構成](#構成)
- [全部の Read 順（おすすめルート）](#全部の-read-順おすすめルート)
- [ローカルで動かす](#ローカルで動かす)
- [GitHub Pages への公開](#github-pages-への公開)
- [新しい Gadget を追加する](#新しい-gadget-を追加する)
- [ディレクトリ構成](#ディレクトリ構成)
- [ライセンス](#ライセンス)

## 構成

Quarto（`type: website`）製の静的サイトです。**1 ページ = 1 トピック**で 55 枚の Gadget を公開。

- **LP**: `index.qmd`（ヒーロー画像＋全 Gadget 一覧）
- **Gadget**: `guides/*.qmd`（00〜53）

| グループ | ガイド |
|---|---|
| 基本セットアップ | quickstart / macOS / QNAP |
| 連携・アクセス制御 | Gatekeeper / ACL / ミス集 / セキュリティ |
| ネットワーク・TLS | ネットワーク基礎 / 証明書 / 特殊ケース / DNS |
| トラブル・ログ | troubleshoot / logs |
| 運用・保守 | 更新 / バックアップ / 性能 / リソース / 永続化 / 設定管理 / 費用 / 自動化 / 保守カレンダー |
| 監視・障害 | 自動起動 / 監視 / 障害対応 / ロールバック |
| リファレンス | env / config 集 / チェックリスト / 互換性 / バグ報告 / 更新ログ / FAQ |
| Cloudflare 深掘り | 全体像 / Workers / Durable Objects / Workers AI / D1 / R2 / KV・CDN / Tunnel・Access / DNS・WAF / Vectorize |
| 裏技シリーズ（ギーク向け） | カタログ / run-local 解剖 / 自作 Gatekeeper / Blueprint / データ調査 / マルチインスタンス / .dev.vars / ヘッドレス / デバッグ / workerd / Chrome V8 |

## 全部の Read 順（おすすめルート）

| 目的 | 読むガイド |
|---|---|
| 今日中に起動する | [00-quickstart](https://watanabe3tipapa.github.io/cfos-showcase/guides/00-quickstart.html) |
| 何かハマったら | [04-troubleshoot-guide](https://watanabe3tipapa.github.io/cfos-showcase/guides/04-troubleshoot-guide.html) |
| 壊しても戻せるように | [07-backup-restore](https://watanabe3tipapa.github.io/cfos-showcase/guides/07-backup-restore.html) |
| Cloudflare 機能を知りたい | [34-cloudflare-overview](https://watanabe3tipapa.github.io/cfos-showcase/guides/34-cloudflare-overview.html) |
| もっと使い倒したい（ギーク向け） | [44-pro-tips-catalog](https://watanabe3tipapa.github.io/cfos-showcase/guides/44-pro-tips-catalog.html) |

## ローカルで動かす

編集／ビルドには **quarto のみ**で OK（Python・npm 依存なし）。

```bash
quarto preview   # ローカルプレビュー（http://localhost:8080 など）
quarto render    # _site/ を生成
```

### ビルド検証（リリース前に）

```bash
quarto render --clean   # 警告・エラーなし＋内部リンク整合を確認
```

## GitHub Pages への公開

`.github/workflows/deploy.yml` が `quarto render` で `_site/` を生成し、
GitHub Pages へデプロイします。

- Pages 設定はソース **「GitHub Actions」** 方式
- CI は uv 不要（Python 依存ゼロ）のため `quarto-actions/setup` で最小構成

`main` に push するだけで自動ビルド・デプロイされます。

## 新しい Gadget を追加する

1. `guides/` に `NN-topic.qmd` を追加（テンプレに沿って作成）
2. ナビに追加: `_quarto.yml` の `website.sidebar.contents`
3. 一覧に追加: `index.qmd` の該当グループ表
4. 件数を更新: README / DEV-MEMO.md の「55 枚」表記
5. `quarto render --clean` で検証 → push → CI が自動デプロイ

> 詳細な記録は [`DEV-MEMO.md`](DEV-MEMO.md) にあります。

## ディレクトリ構成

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

## ライセンス

- 本文: **CC BY 4.0**（[`LICENSE`](LICENSE) 参照）
- コード部分: **Apache-2.0**（Cloudflare OS 由来の知見を含む）