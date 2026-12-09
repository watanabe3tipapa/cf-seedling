# scripts/

サイトの保守に使う小さなスクリプト置き場です。

| スクリプト | 用途 |
|---|---|
| `check-content.py` | frontmatter、内部リンク、画像 alt、コードフェンス、要確認マーカーを検査 |

## 使い方

```bash
# 通常検査（リンク切れ・frontmatter 欠落・画像欠落をエラー）
python3 scripts/check-content.py

# 厳格検査（要確認マーカーや言語指定なしフェンスもエラー）
python3 scripts/check-content.py --strict
```

`quarto render --clean` の前に実行すると、レンダリングでは拾いにくい
コンテンツ上の問題を先に見つけられます。
