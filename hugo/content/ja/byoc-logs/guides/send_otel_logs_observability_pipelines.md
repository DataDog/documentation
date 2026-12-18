---
aliases:
- /ja/cloudprem/guides/send_otel_logs_observability_pipelines/
description: Observability Pipelines を使用して 5 分以内に OpenTelemetry ログを BYOC for Logs
  に送信する
further_reading:
- link: /byoc-logs/quickstart/
  tag: ドキュメント
  text: BYOC for Logs クイックスタート
- link: /observability_pipelines/sources/opentelemetry/
  tag: ドキュメント
  text: Observability Pipelines 用 OpenTelemetry ソース
- link: /byoc-logs/ingest/observability_pipelines/
  tag: ドキュメント
  text: Observability Pipelines を使用して BYOC for Logs にログを送信する
title: Observability Pipelines を使用して OpenTelemetry ログを送信する
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs は、Observability Pipelines をインジェストレイヤーとして使用することで、OTEL (OpenTelemetry) コレクターからのログインジェストをサポートします。このガイドでは、既存の OTEL 構成を変更せずに、OTEL ログを BYOC に接続する手順を説明します。

このガイドを読み終えると、以下のことができるようになります。
1. [BYOC をローカルで開始する](#step-1-start-byoc-logs)。
2. [カスタムプロセッサを使用してタグを追加する Observability Pipeline を作成する](#step-2-create-an-observability-pipeline-with-the-api)。
3. [Observability Pipelines Worker を実行する](#step-3-run-the-observability-pipelines-worker)。
4. [Python SDK を使用して OpenTelemetry ログを送信する](#step-4-send-opentelemetry-logs-using-the-python-sdk)。
5. [Datadog でタグ付けされたログを表示する](#step-5-view-tagged-logs-in-datadog)。

## 前提条件 {#prerequisites}

- BYOC へのアクセス権。Datadog アカウントチームに連絡して、アクセス権をリクエストしてください。
- **Datadog API キー**: [API キーを取得][2]。
- **Datadog アプリケーションキー**: [アプリケーションキーを取得][3]。
- **Docker**: [Docker をインストール][4]。
- **Python 3 および pip**: テスト用の OTLP ログを送信するために使用します。

## ステップ 1: BYOC を開始する {#step-1-start-byoc-logs}

ローカルの BYOC インスタンスを開始します。`<YOUR_API_KEY>` を Datadog API キーに置き換えます:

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

## ステップ 2: API を使用して Observability Pipeline を作成する {#step-2-create-an-observability-pipeline-with-the-api}

OpenTelemetry ソース、フィルタプロセッサ、および BYOC for Logs の送信先を使用してパイプラインを作成します。`<YOUR_APP_KEY>` を Datadog アプリケーションキーに置き換えます:

```shell
export DD_APP_KEY="<YOUR_APP_KEY>"

curl -s -X POST "https://api.${DD_SITE}/api/v2/obs-pipelines/pipelines" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "attributes": {
        "name": "OTEL to BYOC Pipeline",
        "config": {
          "sources": [
            {
              "id": "otel-source",
              "type": "opentelemetry"
            }
          ],
          "processor_groups": [
            {
              "id": "main-processors",
              "enabled": true,
              "include": "*",
              "inputs": ["otel-source"],
              "processors": [
                {
                  "id": "add-tags",
                  "display_name": "Add tags",
                  "enabled": true,
                  "type": "custom_processor",
                  "include": "*",
                  "remaps": [
                    {
                      "drop_on_error": false,
                      "enabled": true,
                      "include": "*",
                      "name": "ddtags",
                      "source": ".ddtags = [\"pipeline:observability-pipelines\", \"source:opentelemetry\"]"
                    }
                  ]
                }
              ]
            }
          ],
          "destinations": [
            {
              "id": "cloudprem-dest",
              "type": "cloud_prem",
              "inputs": ["main-processors"]
            }
          ]
        }
      },
      "type": "pipelines"
    }
  }' | jq -r '.data.id'
```

このコマンドは `pipeline_id` を返します。次のステップで使用するために保存します。

**注**: カスタムプロセッサは、`remaps` 設定を通じてすべてのログにカスタムタグ付きの `ddtags` フィールドを追加します。

## ステップ 3: Observability Pipelines Worker を実行する {#step-3-run-the-observability-pipelines-worker}

Docker を使用して Observability Pipelines Worker を開始します。`<PIPELINE_ID>` をステップ 2 の ID に置き換えます:

```shell
export PIPELINE_ID="<PIPELINE_ID>"

docker run -d \
  --name opw \
  -p 4317:4317 \
  -p 4318:4318 \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_OP_PIPELINE_ID=${PIPELINE_ID} \
  -e DD_OP_SOURCE_OTEL_GRPC_ADDRESS="0.0.0.0:4317" \
  -e DD_OP_SOURCE_OTEL_HTTP_ADDRESS="0.0.0.0:4318" \
  -e DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL="http://host.docker.internal:7280" \
  datadog/observability-pipelines-worker run
```

**注**:
- Worker は HTTP 用にポート 4318 を、gRPC 用に 4317 を公開します。
- macOS/Windows では、`host.docker.internal` を使用してホストマシンの BYOC に接続します。
- Linux では、`-p` フラグの代わりに `--network host` を使用し、エンドポイントには `http://localhost:7280` を使用します。

{{< img src="/cloudprem/guides/otel-op-cloudprem/op-config.png" alt="Observability Pipelines の設定" style="width:100%;" >}}

## ステップ 4: Observability Pipelines 経由でログを送信する {#step-4-send-logs-through-observability-pipelines}

OpenTelemetry SDK をインストールし、テストログを Observability Pipelines Worker に送信します:

```shell
pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-http

python3 -c "
import time, logging
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
from opentelemetry.sdk.resources import Resource

exporter = OTLPLogExporter(endpoint='http://localhost:4318/v1/logs')
resource = Resource.create({'service.name': 'otel-demo'})
log_provider = LoggerProvider(resource=resource)
log_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))
handler = LoggingHandler(logger_provider=log_provider)
logging.getLogger().addHandler(handler)
logging.getLogger().setLevel(logging.INFO)
logging.info('Hello from OpenTelemetry via Observability Pipelines!')
time.sleep(2)
log_provider.shutdown()
print('✓ Log sent successfully!')
"
```

本番環境では、OpenTelemetry Collector を設定してログを Worker に転送します:

```yaml
exporters:
  otlphttp:
    endpoint: http://localhost:4318

service:
  pipelines:
    logs:
      receivers: [otlp]
      exporters: [otlphttp]
```

## パイプラインと BYOC の確認 {#verify-the-pipeline-and-byoc-logs}

すべてのコンポーネントが実行されていることを確認します:

```shell
# Check BYOC status
docker logs byoc-logs --tail 20

# Check Observability Pipelines Worker status
docker logs opw --tail 20
```

## ステップ 5: Datadog でログを表示する {#step-5-view-logs-in-datadog}

1. [Datadog Log Explorer][5] に移動します。
2. 左側のファセットパネルで、{{< ui >}}BYOC INDEXES{{< /ui >}} の下にある BYOC インデックスを選択します。
3. カスタムタグ `pipeline:observability-pipelines` および `source:opentelemetry` が付いた `otel-demo` サービスからの OpenTelemetry ログが表示されるはずです。

{{< img src="/cloudprem/guides/otel-op-cloudprem/cloudprem_logs.png" alt="Datadog Log Explorer で利用可能な BYOC データ" style="width:100%;" >}}

## 次のステップ {#next-steps}

- OpenTelemetry Collector またはインストルメント化されたアプリケーションを設定し、ログを Worker に送信します。
- パイプラインにプロセッサ (サンプリング、エンリッチメント、変換) を追加します。
- 本番環境のワークロードに合わせて Worker のデプロイメントをスケーリングします。
- 高度な設定については、[Observability Pipelines のドキュメント][6] を参照してください。

## クリーンアップ {#cleanup}

コンテナを停止および削除するには、以下を実行します:

```shell
docker stop byoc-logs opw
docker rm byoc-logs opw
```

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ja/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: /ja/account_management/api-app-keys/#add-application-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://app.datadoghq.com/logs
[6]: /ja/observability_pipelines/