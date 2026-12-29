---
aliases:
- /ja/cloudprem/ingest_logs/rest_api/
- /ja/cloudprem/ingest/api/
description: 直接 API 呼び出しによる BYOC for Logs との統合方法
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: ドキュメント
  text: Datadog Agent との連携
- link: /byoc-logs/ingest_logs/observability_pipelines/
  tag: ドキュメント
  text: Observability Pipelines との連携
title: REST API を使用した BYOC for Logs へのログ送信
---
## 概要 {#overview}

直接 REST API 呼び出しを使用して、BYOC (Bring Your Own Cloud) for Logs にログを送信できます。この方法は、Datadog Agent や Observability Pipelines を使用できないカスタム統合やスクリプトに役立ちます。

## Datadog Logs API {#datadog-logs-api}

**エンドポイント**: `POST /api/v2/logs`<br>
**Content-Type**: `application/json`<br>
**認証**: Datadog API キー

```shell
curl -X POST "http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: your-datadog-api-key" \
  -d '[
    {
      "message": "User login successful",
      "level": "info",
      "timestamp": "2024-01-15T10:30:00Z",
      "service": "auth-service",
      "host": "web-01",
      "tags": ["authentication", "success"]
    }
  ]'
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}