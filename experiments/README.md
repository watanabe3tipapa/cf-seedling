# experiments/

cf CLI 1.0 や Cloudflare プラットフォームを試すための、サイト本体から独立した実験用プロジェクト置き場です。
Quarto のレンダリング対象には含めていません。

| ディレクトリ | 内容 |
|---|---|
| `hello-worker/` | `cloudflare.config.ts` と Vite プラグインの最小構成 |
| `carousel-navi/` | cf 1.0 + Vite で公開中の実践例。Wrangler からの移行記録も兼ねる |

## 方針

- 実験は小さく始め、`cf deploy --dry-run` までで確認してからデプロイする
- 認証情報はコミットしない（`.dev.vars*` / `.env*` は gitignore）
- Cloudflare OS 本体には `cf migrate` を適用しない
- 実験で得た知見は `guides/` の該当ページに還元する
- 設定ファイルの読み方・書き方は [config.ts 特集](../config/index.qmd) にまとめる
