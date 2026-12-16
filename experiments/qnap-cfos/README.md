# qnap-cfos

QNAP NAS の Container Station で Cloudflare OS を動かすための
`docker-compose.yml` です。SSH は使いません（ブラウザ操作のみ）。

## 対象

- NAS-Be1（`192.168.11.21`）への搭載を想定しています
- 解説: [入門 4：QNAP NAS で運用](../../tutorials/04-qnap.qmd) / [入門 3：Linux / Docker で動かす](../../tutorials/03-linux.qmd)

## 取り込み手順（QTS ブラウザのみ）

1. `docker-compose.yml` をダウンロードします（このファイル自体）
1. （推奨）`ADMINS` の値を自分のアカウント名またはメールアドレスに書き換えます
1. QTS 管理画面 → **Container Station** → **アプリケーション** → **作成**
1. docker-compose のインポートでこのファイルを選び、作成します
1. コンテナのログで `Ready on http://localhost:8787` が出るのを確認します（初回は clone と install で数分かかります）
1. ブラウザで `http://192.168.11.21:8788` を開きます
1. 初回ログイン後、**サインアップを無効化**します（[入門 4](../../tutorials/04-qnap.qmd) の注意参照）

## 仕組みの注意

- `run-local` はコンテナ内の `127.0.0.1:8787` で待ち受けます。公開ポートへ素通しすると
  ホストから接続がリセットされるため（Docker Desktop / OrbStack で実測）、
  compose 内の小さなプロキシが `8788 → 127.0.0.1:8787` へ転送します
- ソースは `cfos_repo` ボリューム、永続データは `cfos_data` ボリュームに保存されます
- OAuth 連携（Gatekeeper）を使う場合は、コールバック用の公開 URL の設計が別途必要です
  （まずは LAN 内のログイン確認までを第一歩にします）

## 止め方・更新

- 停止: Container Station でコンテナを停止します（`restart: unless-stopped` のため NAS 再起動時は自動で戻ります）
- 更新: ボリューム内のソースを更新し、コンテナを再作成します（`.wrangler` のボリュームはそのまま残ります）

## 検証状態

- compose の構文と起動コマンドは Docker Desktop / OrbStack の検証結果に基づきます
- NAS-Be1 実機での起動確認は、取り込み後にこのリポジトリ側で `http://192.168.11.21:8788` への疎通を確認して記録します
