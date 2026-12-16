# qnap-cfos

QNAP NAS（NAS-Be1、192.168.11.21）の Container Station で
Cloudflare OS を手動作成する手順です。SSH は使いません（ブラウザ操作のみ）。
`docker-compose.yml` は同じ設定内容の参考資料として置いています。

## 対象

- NAS-Be1（`192.168.11.21`）への搭載を想定しています
- 解説: [入門 4：QNAP NAS で運用](../../tutorials/04-qnap.qmd) / [入門 3：Linux / Docker で動かす](../../tutorials/03-linux.qmd)

## 事前準備（File Station）

1. `Container` 共有フォルダの下に `cfos/repo` と `cfos/data` の2フォルダを作ります
   - `repo` は Cloudflare OS のソース、`data` は `.wrangler`（永続データ）の置き場所です

## 手動作成の手順（Container Station）

1. **Container Station → アプリケーション → 作成** でイメージ `node:22-bookworm` を選択して pull します
1. 基本設定：名前 `cfos`、ネットワークは既定（Bridge）、再起動時に自動開始をオンにします
1. ボリュームマッピングを追加します：
   - NAS 側 `Container/cfos/repo` → コンテナ側 `/app/cfos`
   - NAS 側 `Container/cfos/data` → コンテナ側 `/app/cfos/.wrangler`
1. ポートマッピングを追加します：ホスト `8788` → コンテナ `8788`
   - 理由：`run-local` はコンテナ内の 127.0.0.1:8787 で待ち受けるため、公開ポートへ直接つなぐと接続がリセットされます（Docker Desktop / OrbStack で実測）。同居する小プロキシが `8788 → 127.0.0.1:8787` へ転送します
1. 環境変数に `ADMINS` を設定します（自分のログインIDまたはメールアドレス）
1. コマンド（起動コマンド欄）に次を設定します：

```text
bash -c 'if [ ! -d /app/cfos/.git ]; then git clone --depth 1 https://github.com/cloudflare/cloudflare-os.git /app/cfos; fi; cd /app/cfos; corepack enable; corepack prepare pnpm@11.17.0 --activate; pnpm install --frozen-lockfile; pnpm run-local > /app/cfos/run-local.log 2>&1 & exec node -e "const net=require(\"net\");net.createServer(c=>{const u=net.connect(8787,\"127.0.0.1\");c.pipe(u);u.pipe(c);c.on(\"error\",()=>u.destroy());u.on(\"error\",()=>c.destroy())}).listen(8788,\"0.0.0.0\")"'
```

7. 作成して起動し、ログに `Ready on http://localhost:8787` が出るのを確認します（初回は clone と install で数分）

## 初回アクセスと安全設定

1. ブラウザで `http://192.168.11.21:8788` を開きます
1. ログイン後、**サインアップを無効化**します（既定では有効です。[入門 4](../../tutorials/04-qnap.qmd) 参照）
1. `ADMINS` が自分のアカウントになっているか確認します

## 止め方・更新

- 停止: Container Station でコンテナを停止します（自動開始が有効な場合は NAS 再起動時に戻ります）
- 更新: `repo` フォルダ内のソースを更新し、コンテナを再作成します（`data` はそのまま残ります）

## compose ファイルについて

`docker-compose.yml` は同じ設定を1ファイルにまとめた参考資料です。
Container Station へのインポートではなく、手動作成の項目（ボリューム・ポート・環境変数・コマンド）の対応表として使います。

## 検証状態

- 起動コマンドとポート転送の考え方は Docker Desktop / OrbStack での検証結果に基づきます
- NAS-Be1 実機での起動確認は、作成後に `http://192.168.11.21:8788` への疎通を確認して記録します
