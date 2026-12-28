---
algolia:
  tags:
  - otel custom instrumentation
aliases:
- /ko/opentelemetry/instrument/dd_sdks/
- /ko/opentelemetry/instrument/dd_otel_sdks/
- /ko/opentelemetry/instrument/ddot_sdks/otlp_trace_export/
- /ko/opentelemetry/instrument/dd_sdks/otlp_trace_export/
- /ko/opentelemetry/instrument/dd_otel_sdks/otlp_trace_export/
description: OpenTelemetry API, OTLP 및 추가적인 Datadog 전용 기능을 지원하는 Datadog 버전의 OpenTelemetry
  SDK인 DDOT SDK를 사용하세요.
further_reading:
- link: /opentelemetry/compatibility/
  tag: 설명서
  text: OpenTelemetry 기능 호환성
- link: /opentelemetry/setup/ddot_collector/
  tag: 설명서
  text: DDOT Collector
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: 블로그
  text: Datadog OpenTelemetry(DDOT)를 사용하여 원하는 속도로 OpenTelemetry로 전환하세요.
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 외부 사이트
  text: OpenTelemetry Operator 자동 계측
title: DDOT SDK 사용
---
{{< callout header="false" btn_hidden="true" >}}
DDOT SDK는 현재 미리 보기(Preview) 단계입니다.
{{< /callout >}}

DDOT SDK는 Datadog 버전의 OpenTelemetry SDK입니다. 이 SDK는 OTLP를 통해 OpenTelemetry 의미 체계 규칙(Semantic Conventions)을 따르는 트레이스, 메트릭 및 로그를 내보냅니다. 표준 OpenTelemetry 구성 및 배포 도구를 사용하며 Datadog 전용 기능을 추가합니다. DDOT SDK는 Java, .NET, Node.js, Python 및 Go에서 사용할 수 있습니다.

DDOT SDK는 Live Debugger, Dynamic Instrumentation, SQL 쿼리 수준의 Database Monitoring, Data Streams Monitoring 및 Continuous Profiler와 같은 기능을 추가합니다. 일부 기능은 Datadog Agent가 필요합니다. 추가 기능 및 요구 사항은 [기능 호환성][8]을 참조하세요.

## 전제 조건 {#prerequisites}

DDOT SDK를 서비스에 설치 및 연결하고, 텔레메트리를 Datadog으로 전달하는 연결 가능한 OTLP 호환 수신기를 제공하세요. Datadog은 [DDOT Collector][export-2] 사용을 권장합니다. DDOT SDK는 [업스트림 OpenTelemetry Collector][export-3]와도 잘 작동합니다.

## 배포 방법 {#deployment-methods}

업스트림 OpenTelemetry SDK와 동일한 방식으로 DDOT SDK를 설치하세요. 업스트림 OpenTelemetry SDK에 사용할 수 있는 모든 설치 방법은 OpenTelemetry Operator 주입 및 애플리케이션 빌드 또는 배포 시 설치를 포함하여 DDOT SDK에도 적용됩니다.

| 환경 | 방법 | 수행 작업 |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][9] | `Instrumentation` 리소스에 구성된 자동 계측 이미지를 주입합니다. |
| Kubernetes, 기타 컨테이너, 호스트 또는 서버리스 | [SDK 패키지 설치][5] | 애플리케이션 빌드 또는 배포 시 SDK를 설치합니다. |

### Kubernetes 배포 {#kubernetes-deployment}

OpenTelemetry Operator의 `Instrumentation` 리소스는 워크로드에 주입되는 SDK 이미지를 선택합니다. DDOT SDK 이미지는 Java, Python, Node.js 및 .NET에 대한 기본 업스트림 이미지를 대체합니다.

[DDOT Kubernetes 설치 가이드][14]에는 OpenTelemetry SDK 계측 이미지, `Instrumentation` 리소스 및 워크로드 주석이 포함되어 있습니다. 기존 Operator 또는 Collector 배포의 경우 [기존 구성을 DDOT에 맞게 조정][15]을 참조하세요. OpenTelemetry Operator 개념 및 구성 옵션은 [OpenTelemetry Operator 자동 계측][9]을 참조하세요.

Go 애플리케이션은 일반적으로 Dockerfile에서 빌드 시점에 SDK와 계측을 포함합니다. DDOT Go의 경우 [Orchestrion][16]을 사용하세요. 업스트림 OpenTelemetry Go SDK는 대신 OpenTelemetry Go 컴파일 타임 계측(`otelc`)을 사용합니다. OpenTelemetry Operator의 `instrumentation.opentelemetry.io/inject-sdk` 주석은 애플리케이션에 구성을 제공하지만 SDK를 설치하지는 않습니다.

### 애플리케이션 설치 {#application-installation}

OpenTelemetry Operator 없이 설치하려면 [언어별 설치 지침][5]을 따른 다음, [아래의 OpenTelemetry 구성](#configure-opentelemetry-mode-and-export)을 적용하여 OTLP 텔레메트리를 Collector로 전송하세요. 일부 기능에는 Datadog Agent가 필요합니다. 자세한 내용은 [기능 호환성][8]을 참조하세요.

## OTLP 내보내기 구성 {#configure-opentelemetry-mode-and-export}

DDOT SDK는 OTLP를 통해 트레이스, 메트릭 및 로그를 OpenTelemetry Collector로 전송합니다. Collector는 텔레메트리를 Datadog 또는 다른 OTLP 호환 백엔드로 내보내기 전에 일괄 처리, 보강 및 라우팅할 수 있습니다. 이러한 신호는 Datadog Agent를 거치지 않습니다. Datadog은 Live Debugger, Dynamic Instrumentation, Data Streams Monitoring, Continuous Profiler와 같은 DDOT SDK의 Datadog 전용 기능을 위해 Collector와 함께 Datadog Agent를 실행할 것을 권장합니다. Datadog Agent는 Remote Configuration을 프록시하고 Live Debugger 스냅샷, Data Streams Monitoring 경로 통계, 프로필과 같은 이러한 기능의 데이터를 전송합니다. Datadog Agent는 핵심 OpenTelemetry 텔레메트리를 수집하지 않으며, 트레이스, 메트릭 및 로그는 OTLP를 통해 Collector로 계속 전송됩니다. 언어 지원 및 기능 요구 사항은 [기능 호환성][8]을 참조하세요.

### 언어 지원 {#language-support}

언어를 선택하여 최소 SDK 버전과 OTLP 트레이스 내보내기에 사용할 수 있는 프로토콜을 확인하세요.

{{< programming-lang-wrapper langs="java,python,nodejs,go,.net" >}}

{{< programming-lang lang="java" >}}
- **최소 버전**: v1.62.0
- **지원되는 프로토콜**: `http/protobuf` (기본값), `grpc`, `http/json` (v1.65.0+)
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}
- **최소 버전**: v4.8.0
- **지원되는 프로토콜**: `http/protobuf` (v4.14.0+, 기본값), `http/json` (v4.14.0 이전 기본값), `grpc` (v4.17.0+)
{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}
- **최소 버전**: v5.98.0
- **지원되는 프로토콜**: `http/json`
{{< /programming-lang >}}

{{< programming-lang lang="go" >}}
- **최소 버전**: v2.8.0
- **지원되는 프로토콜**: `http/protobuf`
{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}
- **최소 버전**: v3.41.0
- **지원되는 프로토콜**: `http/protobuf` (v3.45.0+, v3.58.0부터 기본값), `http/json` (v3.58.0 이전 기본값)
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### OTLP 내보내기 및 OpenTelemetry 의미 체계 활성화 {#enable-otlp-trace-export}

Datadog SDK에서 트레이스, 메트릭, 로그의 OTLP 내보내기, OpenTelemetry API 및 OpenTelemetry 트레이스 의미 체계 규칙을 활성화하여 DDOT SDK로 전환하려면 다음 환경 변수를 설정하세요.

```text
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
DD_LOGS_OTEL_ENABLED=true
```

다른 주소의 수신기로 트레이스를 보내려면 `OTEL_EXPORTER_OTLP_ENDPOINT` 또는 트레이스 전용 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`를 설정하세요. DDOT Go 버전 2.8.0~2.11.2는 `OTEL_EXPORTER_OTLP_ENDPOINT`을 무시하므로, 이 버전에서는 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`(예: `http://<collector>:4318/v1/traces`)를 설정하거나 2.12.0 이상으로 업그레이드하세요. 자세한 내용은 [OTLP Exporter 구성][export-4] 설명서를 참조하세요. 신호별 구성에 대해서는 [OpenTelemetry API 지원][1] 및 [환경 변수 참조][7]를 참조하세요.

Datadog 로그 통합 파이프라인이 로그를 구문 분석하게 하려면 `datadog.log.source` 리소스 속성을 설정하세요. Kubernetes에서는 `resource.opentelemetry.io/datadog.log.source` 포드 주석을 사용하세요. [로그 통합 파이프라인 활성화][22]를 참조하세요.

### OpenTelemetry 트레이스 의미 체계 {#opentelemetry-trace-semantics}

OpenTelemetry 트레이스 규칙을 활성화하려면 `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`을 설정하세요. HTTP 클라이언트 및 서버 계측의 경우 아래 버전 이상을 사용하세요.

| SDK | 버전 |
|---|---|
| Java | [1.68.0][export-15] |
| Python | [4.17.0][export-16] |
| Node.js | [5.110.0][export-17] |
| Go | [2.12.0][export-18] |
| .NET | [3.55.0][export-14] |

이 버전들은 HTTP 계측을 위한 기준을 제공합니다. OTLP 내보내기 버전 및 프로토콜은 [언어 지원](#language-support)에 나열되어 있습니다. 의미론적 규칙 적용 범위는 계측에 따라 다르며, 자세한 내용은 링크된 SDK 릴리스 정보를 참조하세요.

### 샘플링 및 트레이스 메트릭 {#sampling-and-trace-metrics}

DDOT SDK는 OTLP 내보내기 전에 샘플링을 적용하고 스팬의 `tracestate`에 샘플링 확률을 기록합니다. 아래 버전과 [호환되는 수신기][export-8]를 사용하여 해당 확률을 바탕으로 트레이스 메트릭을 추정하세요.

| DDOT SDK | OTLP 스팬의 샘플링 확률을 위한 최소 버전 |
| --- | --- |
| Java | [1.67.0][export-9] |
| Python | [4.15.0][export-10] |
| Node.js | [6.20.0][export-11] 또는 [5.131.0][export-12] |
| Go | [2.11.0][export-13] |
| .NET | [3.55.0][export-14] |

## 계측 전환 {#switch-instrumentation}

- **Datadog 의미 체계와 프로토콜을 사용하는 Datadog SDK에서:** 설치된 SDK에 [위의 OpenTelemetry 설정](#configure-opentelemetry-mode-and-export)을 적용하세요. 기존 설치 방법 및 의도적인 계측 설정을 유지하세요. Single Step Instrumentation(SSI)이 설치를 관리하는 경우, 주입 또는 내보내기 설정을 변경하기 전에 [기존 구성을 DDOT에 맞게 조정][15]을 참조하세요.
- **업스트림 OpenTelemetry SDK에서:** SDK 패키지, 자동 계측 이미지 또는 빌드 타임 계측을 교체하세요. OpenTelemetry API 계측 및 표준 구성을 유지하고, SDK별 공급자, 프로세서 및 내보내기 구성을 검토하세요.
- **업스트림 OpenTelemetry SDK로:** SDK 패키지 또는 자동 계측 이미지를 변경하거나, Go의 경우 빌드 타임 계측을 변경하세요. OpenTelemetry API 계측 및 표준 구성을 계속 사용할 수 있습니다. Datadog 전용 기능은 더 이상 사용할 수 없으며, Datadog 전용 API를 사용하는 코드는 변경이 필요할 수 있습니다.

[기존 구성 가이드][15]에서 이러한 마이그레이션 경로를 다룹니다.

<span id="current-limitations"></span>

**참고**: [DDOT SDK 구성](#enable-otlp-trace-export)의 일부인 `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`을 유지하세요. 이 설정이 없으면 SDK는 DDOT SDK가 아니며, 트레이스는 `http.response.status_code` 대신 `http.status_code`과 같은 Datadog 의미 체계를 사용합니다.

## 기능 구성 {#configure-capabilities}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/api_support/" >}}
    <h3>Use the OpenTelemetry API</h3>
    Create custom traces, metrics, and logs with OpenTelemetry APIs. Review support for your language and signal.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/" >}}
    <h3>Use OpenTelemetry instrumentation libraries</h3>
    Review which OpenTelemetry instrumentation libraries work with DDOT SDKs and how to avoid duplicate spans.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/config/environment_variable_support/" >}}
    <h3>Configure environment variables</h3>
    Review the OpenTelemetry SDK and OTLP exporter environment variables supported by DDOT SDKs.
    {{< /nextlink >}}
{{< /whatsnext >}}

### Continuous Profiler 활성화 {#enable-continuous-profiler}

DDOT SDK는 Datadog SDK와 동일한 기능 및 구성을 사용하여 프로세스 내 CPU, 메모리 및 잠금 프로파일링을 위한 [Continuous Profiler][18]를 지원합니다. 프로파일링을 위해서는 애플리케이션이 연결할 수 있는 Datadog Agent가 필요합니다. 지원은 언어, 런타임 및 SDK 버전에 따라 다릅니다. [사용 중인 언어에 대한 프로파일러 설정 지침][19]을 따르세요.

[OTLP 내보내기 구성](#configure-opentelemetry-mode-and-export)에 설명된 설정을 유지하고, 프로파일링을 활성화하며, SDK가 Datadog Agent의 APM 수신기(기본값: 포트 `8126`)를 가리키도록 설정하세요.

```text
DD_PROFILING_ENABLED=true
DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

`DD_AGENT_HOST` 대신 `DD_TRACE_AGENT_URL`을 사용할 수 있습니다. Datadog Agent에는 프로파일링 관련 구성이 필요하지 않습니다.

[OpenTelemetry 프로필 형식][20]이 안정화될 때까지 DDOT SDK는 Datadog Agent를 통해 Datadog 프로필 형식으로 Continuous Profiler 프로필을 전송합니다. 트레이스, 메트릭 및 로그는 OTLP를 통해 수집기로 계속 전송됩니다. Datadog Agent가 없으면 프로파일러가 꺼지며 트레이스, 메트릭 및 로그는 변경되지 않습니다.

트레이스-프로필 및 프로필-트레이스 탐색은 DDOT SDK가 OTLP를 통해 내보내는 스팬에서 작동합니다.

Kubernetes 노드에서 계측할 수 없는 프로세스를 포함한 모든 프로세스에 대해 코드 변경 없이 호스트 전체 CPU 프로파일링을 수행하려면 [Full-Host Profiler][21](제한적 가용성)를 참조하세요. 이 프로파일러는 OTLP를 통해 프로필을 내보내며 메모리 또는 잠금 프로필은 수집하지 않습니다.

## 텔레메트리 보기 {#view-your-telemetry}

<span id="verify"></span>

텔레메트리 누락이나 예기치 않은 동작을 문제 해결할 때 [SDK 시작 로그][17]를 사용하여 적용된 OpenTelemetry 구성을 확인하세요. 보고되는 설정은 SDK 언어 및 버전에 따라 다릅니다.

[Trace Explorer][10]에서 애플리케이션의 트레이스를, [Metrics Explorer][11]에서 메트릭을, [Log Explorer][12]에서 로그를 확인하세요. 텔레메트리가 누락된 경우 [OpenTelemetry 문제 해결][13]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/ddot_sdks/api_support/
[5]: /ko/tracing/trace_collection/dd_libraries/#instrument-your-application
[7]: /ko/opentelemetry/config/environment_variable_support/
[8]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[9]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[10]: /ko/tracing/trace_explorer/
[11]: /ko/metrics/explorer/
[12]: /ko/logs/explorer/
[13]: /ko/opentelemetry/troubleshooting/
[14]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot#instrument-kubernetes-workloads-with-ddot-sdks
[15]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[16]: /ko/tracing/guide/orchestrion_dockerfile/
[17]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[18]: /ko/profiler/
[19]: /ko/profiler/enabling/
[20]: https://opentelemetry.io/docs/concepts/signals/profiles/
[21]: /ko/profiler/enabling/full_host/
[22]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines

[export-2]: /opentelemetry/setup/ddot_collector/
[export-3]: /opentelemetry/setup/collector_exporter/
[export-4]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[export-8]: /opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[export-9]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[export-10]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[export-11]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[export-12]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[export-13]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[export-14]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0
[export-15]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.68.0
[export-16]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.17.0
[export-17]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.110.0
[export-18]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.12.0