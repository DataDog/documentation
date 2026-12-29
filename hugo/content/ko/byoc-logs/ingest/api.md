---
aliases:
- /ko/cloudprem/ingest_logs/rest_api/
- /ko/cloudprem/ingest/api/
description: 직접 API 호출을 통한 로그용 BYOC 통합 방법
further_reading:
- link: /byoc-logs/ingest_logs/datadog_agent/
  tag: 설명서
  text: Datadog Agent 통합
- link: /byoc-logs/ingest_logs/observability_pipelines/
  tag: 설명서
  text: Observability Pipelines 통합
title: REST API를 통한 로그용 BYOC로의 로그 전송
---
## 개요 {#overview}

직접 REST API 호출을 사용하여 로그용 BYOC(Bring Your Own Cloud)로 로그를 전송할 수 있습니다. 이 방법은 Datadog Agent나 Observability Pipelines를 사용할 수 없는 사용자 지정 통합 또는 스크립트에 유용합니다.

## Datadog Logs API {#datadog-logs-api}

**엔드포인트**: `POST /api/v2/logs`<br>
**Content-Type**: `application/json`<br>
**인증**: Datadog API 키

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

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}