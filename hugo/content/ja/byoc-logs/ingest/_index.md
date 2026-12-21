---
aliases:
- /ja/cloudprem/ingest/
description: BYOC for Logs デプロイメントにデータを送信するためのログソースの設定
title: ログ取り込みの設定
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) for Logs のインストールと設定が完了したら、アプリケーションやインフラストラクチャからログデータの送信を開始するために、ログ取り込みを設定する必要があります。BYOC は、さまざまなアーキテクチャや要件に対応するために、複数の取り込み方法をサポートしています。

## サポートされているログ形式 {#supported-log-format}

BYOC は、`/api/v2/logs` エンドポイントに送信される **JSON オブジェクト**としてログを受け入れます。各リクエストボディは、ログオブジェクトの JSON 配列である必要があります: 

```json
[
  {"message": "First log entry", "service": "my-app", "level": "info"},
  {"message": "Second log entry", "service": "my-app", "level": "error"}
]
```

<div class="alert alert-info">
<strong>NDJSON (改行区切り JSON) はサポートされていません。</strong>ログソースが配列で囲まずに 1 行に 1 つの JSON オブジェクトを送信する場合は、Observability Pipelines を使用して、BYOC に送信する前にペイロードの形式を変換します。
</div>

## ログ取り込み方法 {#log-ingestion-methods}

{{< whatsnext desc="インフラストラクチャと要件に基づいて、適切な取り込み方法を選択します: ">}}
   {{< nextlink href="/byoc-logs/ingest/agent/" >}}Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/observability_pipelines/" >}}Observability Pipelines{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/api/" >}}REST API 統合{{< /nextlink >}}
{{< /whatsnext >}}

## その他の取り込み経路 {#additional-ingestion-paths}

### Datadog Lambda Forwarder {#datadog-lambda-forwarder}

[Datadog Lambda Forwarder][1] は、`DD_URL` 環境変数を BYOC エンドポイントに設定することで、AWS CloudWatch Logs を BYOC に送信できます。

```
DD_URL=<BYOC_LOGS_HOST>
```

フォワーダーはログを `https://<DD_URL>:443/api/v2/logs` に送信します。

**注:** API キーの検証 (`/api/v1/validate`) は、BYOC ではなく Datadog SaaS (`DD_API_URL` によって制御) に送信されます。つまり、BYOC に転送する場合でも、有効な Datadog API キーが必要です。

### OpenTelemetry {#opentelemetry}

BYOC は、Observability Pipelines を通じて OpenTelemetry コレクターからログを受信できます。セットアップ手順については、[Send OTel logs to BYOC with Observability Pipelines][2] を参照します。

[1]: /ja/serverless/libraries_integrations/forwarder/
[2]: /ja/byoc-logs/guides/send_otel_logs_observability_pipelines/