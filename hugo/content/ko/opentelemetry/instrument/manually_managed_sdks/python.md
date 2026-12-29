---
description: Python용 DDOT SDK 또는 업스트림 Python용 OpenTelemetry SDK를 설치하고, 런처로 애플리케이션을
  시작하고, 환경 변수로 구성한 다음, OTLP를 통해 추적, 메트릭 및 로그를 전송합니다.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: OpenTelemetry API로 사용자 지정 스팬 만들기
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: OpenTelemetry 환경 변수 지원
- link: https://opentelemetry.io/docs/zero-code/python/
  tag: 외부 사이트
  text: OpenTelemetry Python 제로 코드 계측
title: OpenTelemetry로 Python 애플리케이션 계측
---
## Overview {#overview}

Python용 OpenTelemetry SDK를 설치하고 OpenTelemetry SDK의 런처로 애플리케이션을 시작하여 Python 애플리케이션을 계측합니다. OpenTelemetry SDK는 코드 변경 없이 지원되는 프레임워크 및 라이브러리를 계측합니다. OTLP를 통해 추적, 메트릭 및 로그를 OpenTelemetry Collector로 전송합니다.

- **Python용 DDOT SDK** (미리 보기): `ddtrace` 패키지이며, OTLP 내보내기 및 OpenTelemetry 의미 체계 규칙을 활성화하는 환경 변수와 함께 `ddtrace-run`으로 시작합니다. [Datadog 전용 기능](#enable-datadog-specific-capabilities)을 추가합니다.
- **업스트림 Python용 OpenTelemetry SDK**: OpenTelemetry 프로젝트의 `opentelemetry-distro` 패키지로, `opentelemetry-instrument`로 시작합니다.

##  설치 및 실행{#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**전제 조건**

- [지원되는 Python 런타임][30].
- Python용 DDOT SDK:
  - **최소 버전**: v4.17.0. `pip install` 명령으로 최신 버전을 가져옵니다.
  - **지원되는 프로토콜**: `http/protobuf`, `http/json`, `grpc`. 예제와 같이 `OTEL_EXPORTER_OTLP_PROTOCOL` 값을 명시적으로 설정합니다. `ddtrace` 기본값은 추적의 경우 `http/protobuf`이지만 메트릭 및 로그의 경우 `grpc`입니다. `grpc` 프로토콜을 통해 메트릭과 로그를 HTTP 엔드포인트(예: 포트 4318)로 내보내면 오류 메시지 없이 실패합니다.
  <!-- Update when ddtrace 4.18.0 is generally available (the fix is in v4.18.0rc1, as of 2026-12-08): http/protobuf becomes the default for every signal. Then drop the explanation above and the comment on OTEL_EXPORTER_OTLP_PROTOCOL in the example, and consider 4.18.0 as the minimum version. -->
- 애플리케이션이 연결할 수 있는 OTLP 수신기. Datadog은 미리 보기 상태인 [DDOT Collector][31]를 권장합니다. [업스트림 OpenTelemetry Collector][32]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.
- 권장 사항: Live Debugger 및 Continuous Profiler와 같은 [DDOT SDK 추가 기능을 위한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).


[30]: /ko/tracing/trace_collection/compatibility/python/
[31]: /ko/opentelemetry/setup/ddot_collector/
[32]: /ko/opentelemetry/setup/collector_exporter/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 및 `<DATADOG_AGENT_HOST>` 플레이스홀더, `app.py`을 각각 해당 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   # Required: ddtrace exports metrics and logs over grpc by default
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `logging` module's logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. OTLP 메트릭용 OpenTelemetry 패키지와 함께 Python용 DDOT SDK를 설치합니다:

   ```shell
   pip install "ddtrace[opentelemetry]"
   ```

3. DDOT SDK로 애플리케이션을 시작합니다:

   ```shell
   ddtrace-run python app.py
   ```

DDOT SDK를 활성화하는 네 가지 변수를 유지합니다. `opentelemetry` 추가 기능은 Python용 DDOT SDK가 메트릭에 사용하는 OpenTelemetry SDK 및 OTLP 내보내기 패키지를 설치합니다.

`DD_LOGS_INJECTION=true`을 사용하면 DDOT SDK가 애플리케이션에서 작성하는 로그에 추적 및 스팬 ID를 추가합니다. 파일이나 표준 출력에서 수집된 로그는 추적과 연관됩니다. `datadog.log.source` 리소스 속성은 이러한 로그를 구문 분석하는 Datadog [로그 통합 파이프라인][1]을 활성화합니다. Kubernetes에서는 대신 `resource.opentelemetry.io/datadog.log.source` 포드 주석으로 설정할 수 있습니다.

이 예제를 실행하기 전에 [파일 또는 표준 출력에서 수집하도록 구성][90]합니다. OTLP 전용 로그 수집의 경우 대신 `DD_LOGS_OTEL_ENABLED=true`을 설정합니다.

[90]: /ko/opentelemetry/config/log_collection/

[1]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent는 Datadog 전용 기능만 제공합니다. Datadog Agent 배포 여부와 관계없이 추적, 메트릭 및 로그는 OpenTelemetry Collector로 전송됩니다. [추가 기능을 위한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 참조하세요.

**OTLP 메트릭**: 애플리케이션이 처음 OpenTelemetry API를 가져올 때 Python용 DDOT SDK가 이를 설정합니다. 애플리케이션에서 OpenTelemetry API를 사용하지 않는 경우 시작 시 가져옵니다.

```python
import opentelemetry.metrics  # noqa: F401
```


{{% /tab %}}
{{% tab "업스트림 OpenTelemetry SDK" %}}

**전제 조건**

- [업스트림 Python용 OpenTelemetry SDK가 지원하는][33] Python 런타임.
- 애플리케이션이 연결할 수 있는 OTLP 수신기. Datadog은 현재 미리 보기 상태인 [DDOT Collector][34]를 권장합니다. [업스트림 OpenTelemetry Collector][35]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.


[33]: https://github.com/open-telemetry/opentelemetry-python#python-version-support
[34]: /ko/opentelemetry/setup/ddot_collector/
[35]: /ko/opentelemetry/setup/collector_exporter/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 플레이스홀더 및 `app.py`을 각각 해당하는 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export the logs of the Python logging module over OTLP
   export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
   ```

2. Python용 업스트림 OpenTelemetry SDK와 종속성의 계측 라이브러리를 설치합니다.

   ```shell
   pip install opentelemetry-distro opentelemetry-exporter-otlp
   opentelemetry-bootstrap -a install
   ```

3. 업스트림 OpenTelemetry SDK로 애플리케이션을 시작합니다.

   ```shell
   opentelemetry-instrument python app.py
   ```

Python용 업스트림 OpenTelemetry SDK는 기본적으로 `grpc`를 사용합니다. 이 예제는 OTLP HTTP 포트인 4318과 일치하도록 `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`를 설정합니다.

{{% /tab %}}
{{< /tabs >}}

DDOT SDK와 업스트림 OpenTelemetry SDK 간에 전환하려면 설치된 패키지, 런처 및 DDOT SDK 변수를 변경합니다. 핵심 구성과 OpenTelemetry API 계측은 동일하게 유지됩니다.

### Containers {#containers}

Dockerfile 또는 컨테이너 사양에서 `ENV`를 사용하여 동일한 환경 변수를 설정합니다. 빌드 시점에 패키지를 설치하고 시작 명령 앞에 런처를 붙입니다(예: `CMD ["ddtrace-run", "python", "app.py"]`).

## 구성 {#configure}

DDOT SDK와 Python용 업스트림 OpenTelemetry SDK는 모두 `OTEL_PROPAGATORS` 및 `OTEL_TRACES_SAMPLER`와 같은 표준 OpenTelemetry 환경 변수를 읽습니다. 환경 변수를 사용하여 DDOT SDK를 구성합니다. [환경 변수 참조][4]를 확인하세요.

### 런타임 메트릭 {#runtime-metrics}

Python용 DDOT SDK는 런타임 메트릭(`DD_RUNTIME_METRICS_ENABLED=true`)을 OTLP가 아닌 DogStatsD를 통해 UDP 포트 8125의 Datadog Agent로 전송합니다. [OpenTelemetry 런타임 메트릭][92]을 참조하세요.

<!-- Update when ddtrace 4.18.0 is generally available (OTLP runtime metrics are in v4.18.0rc1, as of 2026-12-08): with DD_RUNTIME_METRICS_ENABLED=true and DD_METRICS_OTEL_ENABLED=true, runtime metrics go over OTLP with OpenTelemetry names (cpython.gc.*, process.*). Replace this paragraph like the other language pages. -->

## Datadog 전용 기능 활성화 {#enable-datadog-specific-capabilities}

Python용 DDOT SDK를 사용하면 다음과 같은 Datadog 전용 기능을 사용할 수 있습니다.

- [Continuous Profiler][5]: CPU, 메모리 및 잠금 프로필. Datadog Agent가 필요합니다.
- [SQL 쿼리 수준 Database Monitoring][6]: 데이터베이스 쿼리를 이를 실행하는 추적과 연결합니다.
- [Data Streams Monitoring][7]: 큐 및 스트림의 엔드투엔드 지연 시간 및 처리량. Datadog Agent가 필요합니다.
- [Live Debugger][8] 및 [Dynamic Instrumentation][9]: 재배포 없이 Datadog UI에서 실행 중인 코드를 검사하고 계측합니다. Remote Configuration을 위해서는 Datadog Agent가 필요합니다.

이를 활성화하려면 위의 DDOT SDK 환경 변수에 다음과 같은 변수를 추가합니다.

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

기능, 최소 버전 및 요구 사항에 대한 자세한 내용은 [기능 호환성][10]을 참조하세요.

## 확인 {#verify}

1. OpenTelemetry SDK의 유효 구성을 확인합니다. DDOT SDK의 경우 `ddtrace-run --info`를 실행하고 [시작 로그][11]를 확인합니다.
2. 트래픽을 생성한 다음 [Trace Explorer][12]에서 서비스의 트레이스를, [Metrics Explorer][13]에서 메트릭을, [Log Explorer][14]에서 로그를 찾습니다.

누락된 텔레메트리 및 기타 문제에 대해서는 [애플리케이션 계측 문제 해결][15]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /ko/opentelemetry/instrument/configuration/
[5]: /ko/profiler/enabling/?prog_lang=python
[6]: /ko/database_monitoring/connect_dbm_and_apm/
[7]: /ko/data_streams/
[8]: /ko/tracing/live_debugger/
[9]: /ko/tracing/trace_collection/dynamic_instrumentation/
[10]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[11]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[12]: /ko/tracing/trace_explorer/
[13]: /ko/metrics/explorer/
[14]: /ko/logs/explorer/
[15]: /ko/opentelemetry/instrument/troubleshooting/
[92]: /ko/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp