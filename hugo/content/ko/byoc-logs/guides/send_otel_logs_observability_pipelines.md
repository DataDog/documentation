---
aliases:
- /ko/cloudprem/guides/send_otel_logs_observability_pipelines/
description: 5분 이내에 Observability Pipelines를 통해 OpenTelemetry 로그를 BYOC for Logs로 전송하기
further_reading:
- link: /byoc-logs/quickstart/
  tag: 설명서
  text: BYOC for Logs 퀵스타트
- link: /observability_pipelines/sources/opentelemetry/
  tag: 설명서
  text: Observability Pipelines용 OpenTelemetry 소스
- link: /byoc-logs/ingest/observability_pipelines/
  tag: 설명서
  text: Observability Pipelines를 사용하여 BYOC for Logs로 로그 전송
title: Observability Pipelines를 사용하여 OpenTelemetry 로그 전송
---
## 개요 {#overview}

BYOC(Bring Your Own Cloud) for Logs는 Observability Pipelines를 수집 계층으로 사용하여 OTEL 컬렉터로부터의 로그 수집을 지원합니다. 이 가이드는 기존 OTEL 구성을 방해하지 않고 OTEL 로그를 BYOC에 연결하는 단계별 지침을 제공합니다.

이 가이드를 마치면 다음을 수행할 수 있습니다.
1. [로컬에서 BYOC 시작](#step-1-start-byoc-logs).
2. [사용자 지정 프로세서가 포함된 Observability 파이프라인을 생성하여 태그 추가](#step-2-create-an-observability-pipeline-with-the-api).
3. [Observability Pipelines Worker 실행](#step-3-run-the-observability-pipelines-worker).
4. [Python SDK를 사용하여 OpenTelemetry 로그 전송](#step-4-send-opentelemetry-logs-using-the-python-sdk).
5. [Datadog에서 태그가 지정된 로그 보기](#step-5-view-tagged-logs-in-datadog).

## Prerequisites {#prerequisites}

- BYOC 액세스. 액세스를 요청하려면 Datadog 계정 팀에 문의하세요.
- **Datadog API 키**: [API 키 가져오기][2].
- **Datadog 애플리케이션 키**: [애플리케이션 키 가져오기][3].
- **Docker**: [Docker 설치][4].
- **Python 3 및 pip**: 테스트 OTLP 로그 전송용.

## 1단계: BYOC 시작 {#step-1-start-byoc-logs}

로컬 BYOC 인스턴스를 시작합니다. `<YOUR_API_KEY>`를 사용자의 Datadog API 키로 바꿉니다.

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

## 2단계: API로 Observability 파이프라인 생성 {#step-2-create-an-observability-pipeline-with-the-api}

OpenTelemetry 소스, 필터 프로세서, BYOC for Logs 대상을 포함하는 파이프라인을 생성합니다. `<YOUR_APP_KEY>`를 Datadog 애플리케이션 키로 바꿉니다.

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

이 명령을 실행하면 `pipeline_id` 값이 반환됩니다. 다음 단계를 위해 저장합니다.

**참고**: 사용자 지정 프로세서는 `remaps` 구성을 통해 모든 로그에 사용자 지정 태그가 포함된 `ddtags` 필드를 추가합니다.

## 3단계: Observability Pipelines Worker 실행 {#step-3-run-the-observability-pipelines-worker}

Docker를 사용하여 Observability Pipelines Worker를 시작합니다. `<PIPELINE_ID>`를 2단계에서 얻은 ID로 바꿉니다.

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

**참고**:
- Worker는 HTTP용 포트 4318과 gRPC용 포트 4317을 노출합니다.
- macOS/Windows에서는 `host.docker.internal`를 사용하여 호스트 머신의 BYOC에 연결합니다.
- Linux에서는 `-p` 플래그 대신 `--network host`을 사용하고 엔드포인트로 `http://localhost:7280`를 사용합니다.

{{< img src="/cloudprem/guides/otel-op-cloudprem/op-config.png" alt="Observability Pipelines 구성" style="width:100%;" >}}

## 4단계: Observability Pipelines를 통해 로그 전송 {#step-4-send-logs-through-observability-pipelines}

OpenTelemetry SDK를 설치하고 Observability Pipelines Worker로 테스트 로그를 전송합니다.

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

프로덕션 환경에서는 OpenTelemetry Collector가 로그를 Worker로 전달하도록 구성합니다.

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

## 파이프라인 및 BYOC 확인 {#verify-the-pipeline-and-byoc-logs}

모든 구성 요소가 실행 중인지 확인합니다.

```shell
# Check BYOC status
docker logs byoc-logs --tail 20

# Check Observability Pipelines Worker status
docker logs opw --tail 20
```

## 5단계: Datadog에서 로그 보기 {#step-5-view-logs-in-datadog}

1. [Datadog Log Explorer][5]로 이동합니다.
2. 왼쪽 패싯 패널의 {{< ui >}}BYOC INDEXES{{< /ui >}} 아래에서 BYOC 인덱스를 선택합니다.
3. 사용자 지정 태그 `pipeline:observability-pipelines` 및 `source:opentelemetry`가 포함된 `otel-demo` 서비스의 OpenTelemetry 로그가 표시되어야 합니다.

{{< img src="/cloudprem/guides/otel-op-cloudprem/cloudprem_logs.png" alt="Datadog Log Explorer에서 사용 가능한 BYOC 데이터" style="width:100%;" >}}

## 다음 단계 {#next-steps}

- OpenTelemetry Collector 또는 계측된 애플리케이션이 Worker로 로그를 보내도록 구성하세요.
- 파이프라인에 더 많은 프로세서(샘플링, 보강, 변환)를 추가하세요.
- 프로덕션 워크로드를 위해 Worker 배포를 확장하세요.
- 고급 구성은 [Observability Pipelines 설명서][6]를 참조하세요.

## 정리 {#cleanup}

컨테이너 중지 및 제거:

```shell
docker stop byoc-logs opw
docker rm byoc-logs opw
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ko/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: /ko/account_management/api-app-keys/#add-application-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://app.datadoghq.com/logs
[6]: /ko/observability_pipelines/