---
aliases:
- /ko/cloudprem/ingest/
description: BYOC for Logs 배포로 데이터를 전송하기 위한 로그 소스 구성
title: 로그 수집 설정하기
---
## 개요 {#overview}

BYOC(Bring Your Own Cloud) for Logs를 설치 및 구성한 후, 애플리케이션과 인프라에서 로그 데이터 전송을 시작하려면 로그 수집을 설정해야 합니다. BYOC는 다양한 아키텍처와 요구 사항을 수용하기 위해 여러 수집 방법을 지원합니다.

## 지원되는 로그 형식 {#supported-log-format}

BYOC는 `/api/v2/logs` 엔드포인트로 전송된 **JSON 객체** 형태의 로그를 허용합니다. 각 요청 본문은 로그 객체의 JSON 배열이어야 합니다.

```json
[
  {"message": "First log entry", "service": "my-app", "level": "info"},
  {"message": "Second log entry", "service": "my-app", "level": "error"}
]
```

<div class="alert alert-info">
<strong>NDJSON(줄 바꿈으로 구분된 JSON)은 지원되지 않습니다.</strong> 로그 소스가 배열로 감싸지 않은 JSON 객체를 한 줄에 하나씩 보내는 경우, Observability Pipelines를 사용하여 BYOC로 보내기 전에 페이로드 형식을 변경하세요.
</div>

## 로그 수집 방법 {#log-ingestion-methods}

{{< whatsnext desc="인프라와 요구 사항에 따라 적절한 수집 방법을 선택하세요.">}}
   {{< nextlink href="/byoc-logs/ingest/agent/" >}}Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/observability_pipelines/" >}}Observability Pipelines{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/ingest/api/" >}}REST API 통합{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 수집 경로 {#additional-ingestion-paths}

### Datadog Lambda Forwarder {#datadog-lambda-forwarder}

[Datadog Lambda Forwarder][1]는 `DD_URL` 환경 변수를 BYOC 엔드포인트로 설정하여 AWS CloudWatch Logs를 BYOC로 보낼 수 있습니다.

```
DD_URL=<BYOC_LOGS_HOST>
```

Forwarder는 `https://<DD_URL>:443/api/v2/logs`로 로그를 보냅니다. 

**참고:** API 키 유효성 검사(`/api/v1/validate`)는 BYOC가 아닌 Datadog SaaS(`DD_API_URL`에 의해 제어됨)로 전송됩니다. 즉, BYOC로 전달할 때도 유효한 Datadog API 키가 필요합니다.

### OpenTelemetry {#opentelemetry}

BYOC는 Observability Pipelines를 통해 OpenTelemetry 수집기에서 로그를 수신할 수 있습니다. 설정 지침은 [Observability Pipelines를 사용하여 OTel 로그를 BYOC로 보내기][2]를 참조하세요.

[1]: /ko/serverless/libraries_integrations/forwarder/
[2]: /ko/byoc-logs/guides/send_otel_logs_observability_pipelines/