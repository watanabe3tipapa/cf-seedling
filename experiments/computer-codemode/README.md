# computer-codemode

Cloudflare Computer の Codemode バックエンド（Dynamic Worker で
ECMAScript モジュールを実行する）を試す実験です。

- ローカル動作: 確認済み（`cf dev` で fs 書き込み→exec で読み出し）
- 本番デプロイ: **未デプロイ**。Dynamic Workers には有料プランが必要です（エラー 10195）
- 解説ページ: [`computer/02-backends.qmd`](../../computer/02-backends.qmd)

## 構成

```text
computer-codemode/
├── src/index.ts          # Agent（CodemodeBackend）と /api/files・/api/exec
├── cloudflare.config.ts  # DO export + Worker Loader バインディング
├── vite.config.ts        # Cloudflare Vite plugin
├── pnpm-workspace.yaml   # esbuild / workerd のビルド許可
└── package.json
```

- `POST /api/files` — `{path, content}` を書き込みます
- `GET /api/files?path=...` — ファイルを読み出します
- `POST /api/exec` — `{code}` を Codemode で実行し、結果（`value`）を返します

実行コードは default export 関数を持つ ES モジュールとして書きます
（`return` のトップレベル使用はできません）。

```js
import { readFile } from "node:fs/promises";

export default async function main() {
  const text = await readFile("/workspace/notes.md", "utf8");
  return { text, length: text.length };
}
```

## 前提条件

- Node.js: cf が対応する LTS / active release
- pnpm: 10.x 以上
- `cf`: `package.json` で固定（^1.4.0）

## 動かす（ローカル）

```bash
pnpm install
pnpm run dev
pnpm run check
pnpm run build
pnpm exec cf deploy --dry-run
```

## 本番デプロイについて

Dynamic Workers（Worker Loader）は有料プランが必要です。
無料アカウントではデプロイが次で止まります（2027-01-02 に確認）。

```text
[10195] In order to use Dynamic Workers, you must switch to a paid plan
```

プラン変更後に `pnpm run deploy` するだけです（設定の追加変更は不要でした）。

## 注意

- 認証なしの実験です。実行コードは任意のモジュールを走らせるため、公開時は認証を付けてください。
- このプロジェクトは **Cloudflare OS ではありません**。
- `.cloudflare/` は生成物なのでコミットしません。

## 参考

- [Computer コーナー：3つのバックエンドを選ぶ](../../computer/02-backends.qmd)
- [Cloudflare Computer リポジトリ](https://github.com/cloudflare/computer)
