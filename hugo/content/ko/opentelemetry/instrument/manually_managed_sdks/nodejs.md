---
description: Node.js용 DDOT SDK 또는 업스트림 Node.js용 OpenTelemetry SDK를 설치하고, --require로
  로드하고, 환경 변수로 구성한 다음, OTLP를 통해 트레이스, 메트릭 및 로그를 전송합니다.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: 설명서
  text: OpenTelemetry API로 사용자 지정 스팬 생성
- link: /opentelemetry/instrument/configuration/
  tag: 설명서
  text: OpenTelemetry 환경 변수 지원
- link: https://opentelemetry.io/docs/zero-code/js/
  tag: 외부 사이트
  text: OpenTelemetry JavaScript 제로 코드 계측
title: OpenTelemetry를 사용한 Node.js 애플리케이션 계측
---
## 개요 {#overview}

Node.js용 OpenTelemetry SDK를 설치하고 애플리케이션 코드보다 먼저 `--require`로 로드하여 Node.js 애플리케이션을 계측합니다. OpenTelemetry SDK는 코드 변경 없이 지원되는 프레임워크 및 라이브러리를 계측합니다. OTLP를 통해 트레이스, 메트릭 및 로그를 OpenTelemetry Collector로 전송합니다.

- **Node.js용 DDOT SDK** (미리 보기): OTLP 내보내기 및 OpenTelemetry 의미 체계 규칙을 활성화하는 환경 변수가 포함된 `dd-trace` 패키지입니다. [Datadog 전용 기능](#enable-datadog-specific-capabilities)을 추가합니다.
- **업스트림 Node.js용 OpenTelemetry SDK**: OpenTelemetry 프로젝트의 `@opentelemetry/auto-instrumentations-node` 패키지입니다.

## {#install-and-run} 설치 및 실행

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**전제 조건**

- [지원되는 Node.js 런타임][30]: Node.js용 DDOT SDK v6의 경우 Node.js 22 이상, v5 릴리스 라인의 경우 Node.js 18 이상. 이전 런타임에서는 Node.js용 DDOT SDK v6가 로드되지 않으며 오류도 기록하지 않습니다. Node.js 18 및 20에서는 v5 릴리스 라인을 사용합니다.
- Node.js용 DDOT SDK:
  - **최소 버전**: v6.0.0 또는 v5 릴리스 라인의 v5.110.0. `npm install dd-trace`을 실행하면 최신 v6 버전을 가져옵니다. Node.js 18 또는 20에서는 `npm install dd-trace@5`을 사용합니다.
  - **지원되는 프로토콜**: `http/json`
- 애플리케이션이 도달할 수 있는 OTLP 수신기. Kubernetes의 경우 Datadog은 현재 미리 보기 상태인 [DDOT Collector][31]를 권장합니다. 다른 플랫폼의 경우 Datadog은 [Agent's Collector][42]를 권장합니다. 이것은 일부 DDOT SDK 기능에 필요한 Datadog Agent와 함께 실행됩니다. [업스트림 OpenTelemetry Collector][32]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.
- 권장 사항: Live Debugger 및 Continuous Profiler와 같은 [DDOT SDK 추가 기능을 위한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).


[30]: /ko/tracing/trace_collection/compatibility/nodejs/
[31]: /ko/opentelemetry/setup/ddot_collector/
[32]: /ko/opentelemetry/setup/collector_exporter/
[42]: /ko/opentelemetry/setup/agent/collector/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 및 `<DATADOG_AGENT_HOST>` 플레이스홀더, `app.js`를 실제 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would turn off the log injection.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Node.js용 DDOT SDK 설치:

   ```shell
   npm install dd-trace
   ```

3. DDOT SDK로 애플리케이션 시작:

   ```shell
   node --require dd-trace/init app.js
   ```

DDOT SDK를 활성화하는 네 가지 변수를 유지합니다.

`DD_LOGS_INJECTION=true` 사용 시 DDOT SDK가 애플리케이션에서 작성하는 로그에 트레이스 및 스팬 ID를 추가합니다. 그러면 파일이나 표준 출력에서 수집된 로그가 트레이스와 연관됩니다. `datadog.log.source` 리소스 속성은 이러한 로그를 구문 분석하는 Datadog [로그 통합 파이프라인][2]을 활성화합니다. Kubernetes에서는 대신 `resource.opentelemetry.io/datadog.log.source` 포드 주석으로 설정할 수 있습니다.

**`DD_LOGS_OTEL_ENABLED=false`**을 사용하는 이유: `DD_LOGS_OTEL_ENABLED=true`을 사용하면 `DD_LOGS_INJECTION=true`을 설정해도 Node.js용 DDOT SDK가 로그 주입을 비활성화합니다. 그러면 표준 출력에서 수집된 로그에서 트레이스 및 스팬 ID가 사라집니다. OTLP 로그 내보내기를 끄면 이 로그는 트레이스와 로그 간의 상관관계를 유지합니다.

[2]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent는 Datadog 전용 기능만 제공합니다. Datadog Agent 배포 여부와 관계없이 트레이스, 메트릭 및 로그는 OpenTelemetry Collector로 전송됩니다. [추가 기능용 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 참조하세요.

**OpenTelemetry API로 생성된 스팬**: 애플리케이션이 OpenTelemetry API로 스팬을 생성하는 경우, 스팬을 생성하는 코드보다 앞선 애플리케이션 시작 부분에 DDOT SDK의 `TracerProvider` 항목을 등록합니다. DDOT SDK는 OpenTelemetry 메트릭 및 로그 API를 자체적으로 등록합니다. 전체 예제는 [DDOT SDK와 함께 OpenTelemetry API 사용][1]을 참조하세요.

```javascript
const tracer = require('dd-trace')
new tracer.TracerProvider().register()
```

[1]: /ko/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry SDK" %}}

**전제 조건**

- [JavaScript용 업스트림 OpenTelemetry SDK가 지원하는][33] Node.js 런타임.
- 애플리케이션이 도달할 수 있는 OTLP 수신기. Datadog은 현재 미리 보기 단계인 [DDOT Collector][34] 사용을 권장합니다. [업스트림 OpenTelemetry Collector][35]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.


[33]: https://github.com/open-telemetry/opentelemetry-js#supported-runtimes
[34]: /ko/opentelemetry/setup/ddot_collector/
[35]: /ko/opentelemetry/setup/collector_exporter/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 플레이스홀더, `app.js`을 각각 해당 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Node.js용 업스트림 OpenTelemetry SDK 설치:

   ```shell
   npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
   ```

3. 업스트림 OpenTelemetry SDK로 애플리케이션 시작:

   ```shell
   node --require @opentelemetry/auto-instrumentations-node/register app.js
   ```

{{% /tab %}}
{{< /tabs >}}

DDOT SDK와 업스트림 OpenTelemetry SDK 간에 전환하려면 설치된 패키지, `--require` 모듈 및 DDOT SDK 변수를 변경합니다. 핵심 구성과 OpenTelemetry API 계측은 동일하게 유지됩니다.

### Containers {#containers}

Dockerfile 또는 컨테이너 사양에서 `ENV`를 사용하여 동일한 환경 변수를 설정합니다. 빌드 시점에 패키지를 설치하고, 시작 명령이나 `NODE_OPTIONS`에 `--require`를 추가합니다(예: `NODE_OPTIONS="--require dd-trace/init"`).

## 구성 {#configure}

DDOT SDK와 Node.js용 업스트림 OpenTelemetry SDK는 모두 `OTEL_PROPAGATORS` 및 `OTEL_TRACES_SAMPLER`과 같은 표준 OpenTelemetry 환경 변수를 읽습니다. 환경 변수로 DDOT SDK를 구성합니다. [환경 변수 참조][5]를 참조하세요.

### 런타임 메트릭 {#runtime-metrics}

OpenTelemetry 의미 체계 규칙 이름을 사용하여 OTLP를 통해 Node.js 런타임 메트릭을 내보내려면 `DD_RUNTIME_METRICS_ENABLED=true`를 설정합니다. [OpenTelemetry 런타임 메트릭][41]을 참조하세요.

## Datadog 전용 기능 활성화 {#enable-datadog-specific-capabilities}

Node.js용 DDOT SDK를 사용하면 다음과 같은 Datadog 전용 기능을 사용할 수 있습니다.

- [Continuous Profiler][6]: CPU 및 메모리 프로필. Datadog Agent가 필요합니다.
- [SQL 쿼리 수준 Database Monitoring][7]: 데이터베이스 쿼리를 해당 쿼리를 실행하는 트레이스와 연결합니다.
- [Data Streams Monitoring][8]: 큐 및 스트림의 엔드투엔드 지연 시간과 처리량. Datadog Agent가 필요합니다.
- [Live Debugger][9] 및 [Dynamic Instrumentation][10]: 재배포 없이 Datadog UI에서 실행 중인 코드를 검사하고 계측합니다. Remote Configuration을 위해 Datadog Agent가 필요합니다.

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

기능, 최소 버전 및 요구 사항은 [기능 호환성][11]을 참조하세요.

## 확인 {#verify}

1. OpenTelemetry SDK의 유효 구성을 확인합니다. DDOT SDK의 경우 [시작 로그][12]를 사용하세요.
2. 트래픽을 생성한 다음 [Trace Explorer][13]에서 서비스의 트레이스를, [Metrics Explorer][14]에서 메트릭을, [Log Explorer][15]에서 로그를 찾습니다.

누락된 텔레메트리 및 기타 문제에 대해서는 [애플리케이션 계측 문제 해결][16]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /ko/opentelemetry/instrument/configuration/
[6]: /ko/profiler/enabling/?prog_lang=node
[7]: /ko/database_monitoring/connect_dbm_and_apm/
[8]: /ko/data_streams/
[9]: /ko/tracing/live_debugger/
[10]: /ko/tracing/trace_collection/dynamic_instrumentation/
[11]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[12]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[13]: /ko/tracing/trace_explorer/
[14]: /ko/metrics/explorer/
[15]: /ko/logs/explorer/
[16]: /ko/opentelemetry/instrument/troubleshooting/
[41]: /ko/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp