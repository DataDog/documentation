---
aliases:
- /ja/cloudprem/quickstart/
description: 5 分以内にローカルで BYOC Logs を使い始める
further_reading:
- link: /byoc-logs/install/docker/
  tag: ドキュメント
  text: BYOC Logs の Docker インストール
- link: /byoc-logs/ingest_logs/rest_api/
  tag: ドキュメント
  text: BYOC Logs REST API
title: BYOC Logs クイックスタート
---
## 概要 {#overview}

5 分以内に BYOC (Bring Your Own Cloud) Logs をローカルで使い始めます。このクイックスタートでは、以下の内容を扱います。
1. Docker を使用して BYOC Logs をローカルで起動します。
2. クラスターのステータスを確認します。
3. 「Hello World」ログを送信します。
4. Datadog Log Explorer でログを表示します。

## 前提条件 {#prerequisites}

- BYOC Logs へのアクセス権アクセス権をリクエストするには、Datadog アカウントチームにお問い合わせください。
- **Datadog API キー**: [API キーを取得][2]。
- **Docker**: [Docker をインストール][3]。

## ステップ 1: BYOC Logs の起動 {#step-1-start-byoc-logs}

ターミナルで次のコマンドを実行し、ローカルの BYOC Logs インスタンスを起動します。`<YOUR_API_KEY>` を実際の Datadog API キーに置き換えます。

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## ステップ 2: BYOC Logs コンソールでステータスを確認 {#step-2-verify-status-in-the-byoc-logs-console}

Datadog で [BYOC Logs console][4] に移動し、クラスターが接続されていることを確認します。`connected` ステータスが表示されます。

{{< img src="/cloudprem/quickstart/clouprem_console.png" alt="クラスターの接続状態を示す BYOC Logs コンソールのスクリーンショット" style="width:100%;" >}}

## ステップ 3: ログの送信 {#step-3-send-a-log}

ターミナルで、API を使用して「Hello World」ログエントリをローカルの BYOC Logs インスタンスに直接送信します。

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC Logs",
      "level": "info",
      "service": "demo"
    }
  ]'
```

## ステップ 4: ログの確認 {#step-4-explore-logs}

1. [Datadog Log Explorer][5] に移動します。
2. 左側のファセットパネルで、{{< ui >}}BYOC INDEXES{{< /ui >}} の下にあるインデックスのチェックボックスを選択します。
3. 「Hello world from BYOC Logs」というログエントリが表示されます。

{{< img src="/cloudprem/quickstart/cloudprem_indexes.png" alt="Datadog Log Explorer での BYOC Logs インデックスの選択" style="width:100%;" >}}

## 次のステップ {#next-steps}

BYOC Logs が稼働していれば、以下のことができます。
- [Datadog Agent でログを送信する][6] ことで、コンテナからログを自動的に収集できます。
- [Observability Pipelines でログを送信する][7]。

[2]: /ja/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: https://docs.docker.com/get-docker/
[4]: https://app.datadoghq.com/byoc-logs
[5]: https://app.datadoghq.com/logs
[6]: /ja/byoc-logs/ingest/agent/
[7]: /ja/byoc-logs/ingest/observability_pipelines/