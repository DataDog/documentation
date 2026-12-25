---
description: .NET용 DDOT SDK 또는 업스트림 .NET용 OpenTelemetry SDK를 설치하고, .NET 런타임에 로드한 뒤,
  환경 변수로 구성하고, OTLP를 통해 추적, 메트릭 및 로그를 전송합니다.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentation
  text: OpenTelemetry API로 사용자 지정 스팬 생성
- link: /opentelemetry/instrument/configuration/
  tag: Documentation
  text: OpenTelemetry 환경 변수 지원
- link: https://opentelemetry.io/docs/zero-code/dotnet/
  tag: 외부 사이트
  text: OpenTelemetry .NET 제로 코드 계측
title: OpenTelemetry로 .NET 애플리케이션 계측
---
## Overview {#overview}

OpenTelemetry .NET SDK를 설치하고 환경 변수를 사용하여 CLR 프로파일러로 .NET 런타임에 로드하여 .NET 애플리케이션을 계측합니다. OpenTelemetry SDK는 코드 변경 없이 지원되는 프레임워크 및 라이브러리를 계측합니다. OTLP를 통해 추적, 메트릭 및 로그를 OpenTelemetry Collector로 전송합니다.

- **.NET용 DDOT SDK** (미리 보기): `datadog-dotnet-apm` 패키지이며, 환경 변수로 OTLP 내보내기와 OpenTelemetry 시맨틱 규칙을 활성화합니다. [Datadog 전용 기능](#enable-datadog-specific-capabilities)을 추가합니다.
- **업스트림 .NET용 OpenTelemetry SDK**: OpenTelemetry 프로젝트의 OpenTelemetry .NET 자동 계측입니다.

이 페이지는 Linux의 .NET (Core) 및 .NET 5+ 애플리케이션을 다룹니다. Windows의 경우 [Windows](#windows)를 참조하세요.

##  설치 및 실행 {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**전제 조건**

- [지원되는 .NET 런타임][30].
- .NET용 DDOT SDK:
  - **최소 버전**: v3.55.0. 예제에서는 v3.59.0을 사용합니다.
  - **지원되는 프로토콜**: `http/protobuf` (v3.58.0부터 기본값), `http/json` (v3.55.0부터 v3.57.x까지 기본값)
- 애플리케이션에서 연결할 수 있는 OTLP 수신기입니다. Datadog은 현재 미리 보기 상태인 [DDOT Collector][31]를 권장합니다. [업스트림 OpenTelemetry Collector][32]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.
- 권장 사항: Live Debugger 및 Continuous Profiler와 같은 [DDOT SDK 추가 기능을 위한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

이 예제는 Linux x64 패키지를 설치합니다.


[30]: /ko/tracing/trace_collection/compatibility/dotnet-core/
[31]: /ko/opentelemetry/setup/ddot_collector/
[32]: /ko/opentelemetry/setup/collector_exporter/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 및 `<DATADOG_AGENT_HOST>` 플레이스홀더, 그리고 `MyApp.dll`을 각각 해당 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. .NET용 DDOT SDK를 다운로드하고 설치합니다.

   ```shell
   DDOT_SDK_VERSION=3.59.0
   curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
   sudo mkdir -p /opt/datadog
   sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
   sudo /opt/datadog/createLogPath.sh
   ```

3. DDOT SDK를 .NET 런타임에 로드합니다.

   ```shell
   export CORECLR_ENABLE_PROFILING=1
   export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
   export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
   export DD_DOTNET_TRACER_HOME=/opt/datadog
   ```

4. 애플리케이션을 시작합니다.

   ```shell
   dotnet MyApp.dll
   ```

DDOT SDK를 활성화하는 네 가지 변수를 유지합니다. 다른 아키텍처 및 배포판(`.deb`, `.rpm`, musl, arm64)의 경우 [릴리스 페이지](https://github.com/DataDog/dd-trace-dotnet/releases)에서 DDOT SDK 패키지를 받습니다. Alpine과 같은 musl 기반 배포판에서는 `CORECLR_PROFILER_PATH`가 `linux-musl-x64` 디렉토리를 가리킵니다.

`DD_LOGS_INJECTION=true`을 사용하면 DDOT SDK가 애플리케이션이 기록하는 로그에 추적 및 스팬 ID를 추가합니다. 파일이나 표준 출력에서 수집된 로그는 추적과 상관관계가 지정됩니다. `datadog.log.source` 리소스 속성은 이러한 로그를 구문 분석하는 Datadog [로그 통합 파이프라인][1]을 활성화합니다. Kubernetes에서는 대신 `resource.opentelemetry.io/datadog.log.source` 포드 주석으로 설정할 수 있습니다.

**`DD_LOGS_OTEL_ENABLED=false`**을 사용하는 이유: `DD_LOGS_OTEL_ENABLED=true`을 사용하면 .NET용 DDOT SDK가 일반적인 출력 외에도 `ILogger` 로그를 OTLP를 통해 내보냅니다. 표준 출력도 수집하는 경우 동일한 로그가 Datadog에 두 번 도달합니다. OTLP 로그 내보내기가 꺼져 있으면 각 로그 라인은 표준 출력을 통해 Datadog에 한 번 도달합니다. 이 로그에는 `DD_LOGS_INJECTION=true`이 추가하는 추적 및 스팬 ID가 포함됩니다.

[1]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent는 Datadog 전용 기능만 제공합니다. Datadog Agent 배포 여부와 관계없이 추적, 메트릭 및 로그는 OpenTelemetry Collector로 전송됩니다. [추가 기능에 대한 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)를 참조하세요.

{{% /tab %}}
{{% tab "업스트림 OpenTelemetry SDK" %}}

**전제 조건**

- [업스트림 OpenTelemetry .NET 자동 계측이 지원하는][33] .NET 런타임.
- 애플리케이션이 도달할 수 있는 OTLP 수신기. Datadog은 현재 미리 보기 상태인 [DDOT Collector][34]를 권장합니다. [업스트림 OpenTelemetry Collector][35]도 작동합니다. OpenTelemetry SDK와 OpenTelemetry Collector는 독립적으로 선택합니다.


[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /ko/opentelemetry/setup/ddot_collector/
[35]: /ko/opentelemetry/setup/collector_exporter/

1. 환경 변수를 설정합니다. `my-service`, 리소스 속성, `<OTEL_COLLECTOR_HOST>` 플레이스홀더 및 `MyApp.dll`을 실제 값으로 바꿉니다.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. .NET용 업스트림 OpenTelemetry SDK(자동 계측)를 다운로드하고 설치합니다.

   ```shell
   OTEL_DOTNET_AUTO_VERSION=v1.20.0
   curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
   VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh
   ```

3. 업스트림 OpenTelemetry SDK를 .NET 런타임에 로드합니다.

   ```shell
   chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
   . "$HOME/.otel-dotnet-auto/instrument.sh"
   ```

4. 애플리케이션을 시작합니다.

   ```shell
   dotnet MyApp.dll
   ```

설치 프로그램을 실행하기 전에 확인하려면 [OpenTelemetry 설명서](https://opentelemetry.io/docs/zero-code/dotnet/)를 참조하세요.

{{% /tab %}}
{{< /tabs >}}

DDOT SDK와 업스트림 OpenTelemetry SDK 간에 전환하려면 설치된 OpenTelemetry SDK, 이를 .NET 런타임에 로드하는 변수 및 DDOT SDK 변수를 변경합니다. 핵심 구성과 OpenTelemetry API 계측은 동일하게 유지됩니다.

### Containers {#containers}

Dockerfile 또는 컨테이너 사양에서 `ENV`를 사용하여 동일한 환경 변수를 설정합니다. 빌드 시점에 OpenTelemetry SDK를 설치합니다. OpenTelemetry SDK를 .NET 런타임에 로드하는 변수를 컨테이너 환경에 유지합니다. 업스트림 OpenTelemetry SDK의 경우 [OpenTelemetry .NET 문서][6]에 나열된 대로 `instrument.sh`에서 설정하는 변수를 설정합니다.

### Windows {#windows}

Windows에서는 [Datadog SDK for .NET][7]의 설치 단계에 따라 MSI 패키지로 .NET용 DDOT SDK를 설치합니다. 그런 다음 핵심 구성을 설정하고 위에서 설명한 DDOT SDK 활성화 변수를 설정합니다. 업스트림 .NET용 OpenTelemetry SDK의 경우 해당 PowerShell 모듈인 `OpenTelemetry.DotNet.Auto.psm1`을 사용합니다. [OpenTelemetry .NET 문서][6]를 참조하세요.

## 구성 {#configure}

DDOT SDK와 업스트림 .NET용 OpenTelemetry SDK는 모두 `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS`, `OTEL_TRACES_SAMPLER`와 같은 표준 OpenTelemetry 환경 변수를 읽습니다. 환경 변수로 DDOT SDK를 구성합니다. [환경 변수 참조][8]를 참조하세요.

### 런타임 메트릭 {#runtime-metrics}

OTLP를 통해 OpenTelemetry 시맨틱 규칙에 따른 이름으로 .NET 런타임 메트릭을 내보내려면 `DD_RUNTIME_METRICS_ENABLED=true`를 설정합니다. 이는 .NET 6 이상에서 작동합니다. [OpenTelemetry 런타임 메트릭][41]을 참조하세요.

## Datadog 전용 기능 활성화 {#enable-datadog-specific-capabilities}

.NET용 DDOT SDK를 사용하면 다음과 같은 Datadog 전용 기능을 사용할 수 있습니다.

- [Continuous Profiler][9]: CPU, 메모리 및 잠금 프로필. Datadog Agent가 필요합니다.
- [SQL 쿼리 수준 Database Monitoring][10]: 데이터베이스 쿼리를 해당 쿼리를 실행하는 트레이스와 연결합니다.
- [Data Streams Monitoring][11]: 큐 및 스트림의 엔드투엔드 지연 시간 및 처리량. Datadog Agent가 필요합니다.
- [Live Debugger][12] 및 [Dynamic Instrumentation][13]: 재배포 없이 Datadog UI에서 실행 중인 코드를 검사하고 계측합니다. Remote Configuration을 위해 Datadog Agent가 필요합니다.

이를 켜려면 위 DDOT SDK 환경 변수에 다음과 같은 변수를 추가합니다.

```shell
# Continuous Profiler (Linux x64)
export LD_PRELOAD="/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so${LD_PRELOAD:+:$LD_PRELOAD}"
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

기능, 최소 버전 및 요구 사항은 [기능 호환성][14]을 참조하세요.

## 확인 {#verify}

1. OpenTelemetry SDK의 유효 구성을 확인합니다. DDOT SDK의 경우 [시작 로그][15]를 사용합니다.
2. 트래픽을 생성한 다음 [Trace Explorer][16]에서 서비스의 트레이스를, [Metrics Explorer][17]에서 메트릭을, [Log Explorer][18]에서 로그를 찾습니다.

누락된 텔레메트리 및 기타 문제는 [애플리케이션 계측 문제 해결][19]을 참조하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /ko/tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /ko/opentelemetry/instrument/configuration/
[9]: /ko/profiler/enabling/?prog_lang=dot_net
[10]: /ko/database_monitoring/connect_dbm_and_apm/
[11]: /ko/data_streams/
[12]: /ko/tracing/live_debugger/
[13]: /ko/tracing/trace_collection/dynamic_instrumentation/
[14]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[15]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[16]: /ko/tracing/trace_explorer/
[17]: /ko/metrics/explorer/
[18]: /ko/logs/explorer/
[19]: /ko/opentelemetry/instrument/troubleshooting/
[41]: /ko/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp