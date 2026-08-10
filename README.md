# cfos-showcase

Cloudflare OS（[`cloudflare/cloudflare-os`](https://github.com/cloudflare/cloudflare-os)）を
自分のデバイス（macOS / QNAP NAS）で運用するための **Gadget（活用ガイド）詰め合わせサイト**です。

- 公開サイト: https://watanabe3tipapa.github.io/cfos-showcase/
- 元ネタ: [cfos-sandbox](https://github.com/watanabe3tipapa/cfos-sandbox)（ガイド 4 本の Quarto サイト）

## 構成

Quarto（`type: website`）製のサイトです。**1 ページ = 1 トピック**で 54 枚の Gadget を公開。

- **LP**: `index.qmd`
- **Gadget**: `guides/*.qmd`（00〜53）
  - 基本セットアップ: quickstart / macOS / QNAP
  - 連携・アクセス制御: Gatekeeper / ACL / ミス集 / セキュリティ
  - ネットワーク・TLS: ネットワーク基礎 / 証明書 / 特殊ケース / DNS
  - トラブル・ログ: troubleshoot / logs
  - 運用・保守: 更新 / バックアップ / 性能 / リソース / 永続化 / 設定管理 / 費用 / 自動化 / 保守カレンダー
  - 監視・障害: 自動起動 / 監視 / 障害対応 / ロールバック
  - リファレンス: env / config 集 / チェックリスト / 互換性 / バグ報告 / 更新ログ / FAQ
  - Cloudflare 深掘り: 全体像 / Workers / Durable Objects / Workers AI / D1 / R2 / KV・CDN / Tunnel・Access / DNS・WAF / Vectorize
  - 裏技シリーズ（ギーク向け）: カタログ / run-local 解剖 / 自作 Gatekeeper / Blueprint / データ調査 / マルチインスタンス / .dev.vars / ヘッドレス / デバッグ / workerd

## ローカルで動かす

編集／ビルドには **quarto のみ**で OK（依存関係ゼロ）。

quarto preview   # ローカルプレビュー（http://localhost:8080 など）
quarto render    # _site/ を生成

## GitHub Pages 公開

`.github/workflows/deploy.yml` が `quarto render` で `_site/` を生成し、
GitHub Pages にデプロイします。

- サイト: https://watanabe3tipapa.github.io/cfos-showcase/
- Pages 設定はソース「GitHub Actions」方式。
- CI は uv 不要（Python 依存ゼロ）のため `quarto-actions/setup` で最小構成。

## ライセンス

- 本文: CC BY 4.0（`LICENSE` 参照）
- コード部分: Apache-2.0（Cloudflare OS 由来の知見を含む）