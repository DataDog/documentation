---
description: DDOT SDK for Go (Orchestrion) 또는 업스트림 OpenTelemetry Go 컴파일 타임 계측(otelc)을
  사용하여 Go 애플리케이션을 빌드하고, 환경 변수로 구성한 다음, OTLP를 통해 트레이스, 메트릭 및 로그를 전송합니다.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: OpenTelemetry API로 사용자 지정 스팬 생성
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: OpenTelemetry 환경 변수 지원
- link: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation
  tag: 소스 코드
  text: OpenTelemetry Go 컴파일 타임 계측
title: OpenTelemetry로 Go 애플리케이션 계측
---
## Overview {#overview}

Go 애플리케이션은 빌드 시점에 OpenTelemetry SDK와 해당 계측을 포함합니다. 컴파일 타임 계측 도구를 사용하면 소스 코드를 변경하지 않고도 바이너리에 이를 추가할 수 있습니다. 바이너리는 환경 변수에서 구성을 읽습니다. 트레이스, 메트릭 및 로그를 OTLP를 통해 OpenTelemetry Collector로 전송합니다.

- **DDOT SDK for Go** (미리 보기): OTLP 내보내기와 OpenTelemetry 의미 체계 규칙을 활성화하는 환경 변수가 포함된 `dd-trace-go`. [Datadog 전용 기능](#enable-datadog-specific-capabilities)을 추가합니다. Datadog은 컴파일 타임 계측 도구인 [Orchestrion][1]을 사용하여 빌드 시점에 추가할 것을 권장합니다. 수동 계측을 사용하여 코드에 `dd-trace-go` 및 해당 통합 패키지를 설정할 수도 있습니다.
- **업스트림 OpenTelemetry SDK for Go**: OpenTelemetry Go SDK. OpenTelemetry Go 컴파일 타임 계측 도구인 `otelc`을 사용하여 빌드 시점에 추가하거나, 수동 계측을 사용하여 코드에 설정합니다.

## 빌드 및 실행 {#build-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**전제 조건**

- [지원되는 Go 버전][30].
- DDOT SDK for Go:
  - **최소 버전**: v2.12.0. `orchestrion pin`을 실행하면 `go.mod`에 최신 버전이 추가됩니다.
  - **지원되는 프로토콜**: `http/protobuf`
- 애플리케이션이 도달할 수 있는 OTLP 수신기. Datadog은 현재 미리 보기 상태인 [DDOT Collector][31]를 권장합니다. [업스트림 OpenTelemetry Collector][32]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.
- 권장 사항: Live Debugger 및 Continuous Profiler와 같은 [DDOT SDK 애드온용 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

Go 모듈 디렉터리에서 명령을 실행합니다.


[30]: /ko/tracing/trace_collection/compatibility/go/
[31]: /ko/opentelemetry/setup/ddot_collector/
[32]: /ko/opentelemetry/setup/collector_exporter/

Datadog은 [Orchestrion][38]을 사용한 컴파일 타임 계측을 권장합니다. Orchestrion은 소스 코드 변경 없이 Go 표준 라이브러리를 포함한 코드와 모든 종속성을 계측합니다.

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 및 `<DATADOG_AGENT_HOST>` 플레이스홀더, 그리고 `my-app`을 각각 해당 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Orchestrion을 설치하고 go.mod에 Orchestrion과 DDOT SDK for Go를 등록합니다.

   ```shell
   go install github.com/DataDog/orchestrion@latest
   orchestrion pin
   ```

3. DDOT SDK로 애플리케이션을 빌드한 다음 시작합니다.

   ```shell
   orchestrion go build -o my-app .
   ./my-app
   ```

DDOT SDK와 `DD_LOGS_OTEL_ENABLED=true`을 활성화하는 네 가지 변수를 유지합니다. `orchestrion pin`로 인한 `go.mod`, `go.sum` 및 `orchestrion.tool.go`의 변경 사항을 커밋하여 모든 빌드가 동일한 버전을 사용하도록 합니다.

파일이나 표준 출력에서 수집된 로그를 트레이스와 연관시키려면 [Go 로그 통합][5](예: logrus 훅)을 사용하여 로그에 트레이스 및 스팬 ID를 추가하십시오. `datadog.log.source` 리소스 속성은 이러한 로그를 구문 분석하는 Datadog [로그 통합 파이프라인][4]을 활성화합니다. Kubernetes에서는 대신 `resource.opentelemetry.io/datadog.log.source` 포드 어노테이션으로 설정할 수 있습니다.

[4]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /ko/tracing/other_telemetry/connect_logs_and_traces/go/

Datadog Agent는 Datadog 전용 기능만 제공합니다. Datadog Agent 배포 여부와 관계없이 트레이스, 메트릭 및 로그는 OpenTelemetry Collector로 전송됩니다. [추가 기능용 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 참조하세요.

**Orchestrion을 사용하지 않는 수동 계측**: 사용하는 라이브러리의 통합 패키지와 함께 코드에서 DDOT SDK for Go를 설정할 수도 있습니다(예: `net/http`). 위의 환경 변수를 유지하세요. 모듈에 DDOT SDK와 통합 패키지를 추가하고 `main`의 시작 부분에서 트레이서를 시작하세요. 그런 다음 평소와 같이 애플리케이션을 빌드하고 실행합니다.

```shell
go get github.com/DataDog/dd-trace-go/v2 \
  github.com/DataDog/dd-trace-go/contrib/net/http/v2
go build -o my-app .
./my-app
```

트레이서를 시작하는 코드는 [라이브러리 구성][2]을 참조하세요. 각 라이브러리의 통합 패키지에 대해서는 [Go 호환성 요구 사항][3]을 참조하세요.

[38]: https://github.com/DataDog/orchestrion
[2]: /ko/tracing/trace_collection/library_config/go/
[3]: /ko/tracing/trace_collection/compatibility/go/

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry SDK" %}}

**전제 조건**

- [업스트림 OpenTelemetry SDK for Go에서 지원하는][33] Go 버전. `otelc`에서 요구하는 Go 버전에 대해서는 [README][36]를 참조하세요.
- 애플리케이션이 연결할 수 있는 OTLP 수신기. Datadog은 현재 미리 보기 상태인 [DDOT Collector][34]를 권장합니다. [업스트림 OpenTelemetry Collector][35]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.

Go 모듈 디렉터리에서 명령을 실행합니다.


[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /ko/opentelemetry/setup/ddot_collector/
[35]: /ko/opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 플레이스홀더 및 `my-app`을 사용자의 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. 모듈의 도구 종속성으로 OpenTelemetry Go 컴파일 타임 계측 도구인 otelc를 추가합니다.

   ```shell
   go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc
   ```

3. 업스트림 OpenTelemetry SDK로 애플리케이션을 빌드한 다음 시작합니다.

   ```shell
   go tool otelc go build -o my-app .
   ./my-app
   ```

`go.mod`에서 계측 패키지를 고정하려면 `go tool otelc pin` 실행 후 생성된 파일을 커밋하세요.

**`otelc`**을 사용하지 않는 수동 계측: 사용하는 패키지의 계측 라이브러리를 이용해 코드에서 업스트림 OpenTelemetry SDK for Go를 설정할 수도 있습니다. OpenTelemetry SDK의 OTLP 익스포터가 동일한 환경 변수를 읽으므로 위의 핵심 구성을 유지하세요. 업스트림 OpenTelemetry SDK와 OTLP HTTP 익스포터를 모듈에 추가하고 `main` 시작 부분에서 트레이서, 미터 및 로거 공급자를 초기화하세요. 그런 다음 평소와 같이 애플리케이션을 빌드하고 실행합니다.

```shell
go get go.opentelemetry.io/otel \
  go.opentelemetry.io/otel/sdk \
  go.opentelemetry.io/otel/sdk/metric \
  go.opentelemetry.io/otel/sdk/log \
  go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp \
  go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp \
  go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp
go build -o my-app .
./my-app
```

초기화 코드는 OpenTelemetry 문서의 [OpenTelemetry Go 계측][37]을 참조하세요.

[37]: https://opentelemetry.io/docs/languages/go/instrumentation/

{{% /tab %}}
{{< /tabs >}}

DDOT SDK와 업스트림 OpenTelemetry SDK 간에 전환하려면 빌드 도구와 DDOT SDK 변수를 변경하고 다시 빌드하세요. 핵심 구성과 사용자의 OpenTelemetry API 계측은 동일하게 유지됩니다.

### Containers {#containers}

Dockerfile 또는 컨테이너 사양에서 `ENV`을 사용해 동일한 환경 변수를 설정하세요. 예를 들어 `RUN orchestrion go build -o my-app .`와 같은 빌드 도구를 사용하여 Dockerfile에서 바이너리를 빌드하세요. 빌드 캐싱을 포함한 전체 예제는 [Dockerfile의 Orchestrion][6]을 참조하세요.

Kubernetes에서 Go 애플리케이션은 빌드 시점에 OpenTelemetry SDK를 포함하므로 OpenTelemetry Operator가 Go 애플리케이션에 이를 설치하지 않습니다.

## 구성 {#configure}

DDOT SDK와 업스트림 OpenTelemetry SDK for Go는 모두 `OTEL_PROPAGATORS` 및 `OTEL_TRACES_SAMPLER`과 같은 표준 OpenTelemetry 환경 변수를 읽습니다. 환경 변수로 DDOT SDK를 구성합니다. [환경 변수 참조][7]를 확인하세요.

### 런타임 메트릭 {#runtime-metrics}

OpenTelemetry Semantic Conventions 이름을 사용하여 OTLP를 통해 Go 런타임 메트릭을 내보내려면 `DD_RUNTIME_METRICS_ENABLED=true`을 설정하세요. [OpenTelemetry 런타임 메트릭][41]을 확인하세요.

## Datadog 전용 기능 활성화 {#enable-datadog-specific-capabilities}

DDOT SDK for Go를 사용하면 다음과 같은 Datadog 전용 기능을 사용할 수 있습니다.

- [Continuous Profiler][8]: CPU, 메모리 및 잠금 프로필. Datadog Agent가 필요합니다.
- [SQL 쿼리 수준 Database Monitoring][9]: 데이터베이스 쿼리를 해당 쿼리를 실행하는 트레이스와 연결합니다.
- [Data Streams Monitoring][10]: 큐 및 스트림의 종단 간 지연 시간과 처리량입니다. Datadog Agent가 필요합니다.
- [Live Debugger][11] 및 [Dynamic Instrumentation][12]: 재배포 없이 Datadog UI에서 실행 중인 코드를 검사하고 계측합니다. Remote Configuration을 사용하려면 Datadog Agent가 필요합니다.

이 기능을 켜려면 위의 DDOT SDK 환경 변수에 다음과 같은 변수를 추가하세요.

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

기능, 최소 버전 및 요구 사항은 [기능 호환성][13]을 참조하세요.

## 확인 {#verify}

1. OpenTelemetry SDK의 유효 구성을 확인합니다. DDOT SDK의 경우 [시작 로그][14]를 사용하세요.
2. 트래픽을 생성한 다음 [Trace Explorer][15]에서 서비스의 트레이스를, [Metrics Explorer][16]에서 메트릭을, [Log Explorer][17]에서 로그를 찾으세요.

누락된 텔레메트리 및 기타 문제는 [애플리케이션 계측 문제 해결][18]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/orchestrion
[6]: /ko/tracing/guide/orchestrion_dockerfile/
[7]: /ko/opentelemetry/instrument/configuration/
[8]: /ko/profiler/enabling/?prog_lang=go
[9]: /ko/database_monitoring/connect_dbm_and_apm/
[10]: /ko/data_streams/
[11]: /ko/tracing/live_debugger/
[12]: /ko/tracing/trace_collection/dynamic_instrumentation/
[13]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[14]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[15]: /ko/tracing/trace_explorer/
[16]: /ko/metrics/explorer/
[17]: /ko/logs/explorer/
[18]: /ko/opentelemetry/instrument/troubleshooting/
[41]: /ko/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp