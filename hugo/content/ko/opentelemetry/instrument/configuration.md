---
aliases:
- /ko/opentelemetry/interoperability/environment_variable_support
- /ko/opentelemetry/config/environment_variable_support/
description: Datadog SDK가 읽는 DDOT SDK 및 OpenTelemetry 환경 변수를 Datadog 대응 항목 및 언어별 변수
  지원 여부와 함께 구성합니다.
further_reading:
- link: /tracing/trace_collection/library_config/dotnet-core
  tag: Documentation
  text: .NET Core SDK 구성
- link: /tracing/trace_collection/library_config/dotnet-framework
  tag: Documentation
  text: .NET Framework SDK 구성
- link: /tracing/trace_collection/library_config/go
  tag: Documentation
  text: Go SDK 구성
- link: /tracing/trace_collection/library_config/java
  tag: Documentation
  text: Java SDK 구성
- link: /tracing/trace_collection/library_config/nodejs
  tag: Documentation
  text: Node.js SDK 구성
- link: /tracing/trace_collection/library_config/php
  tag: 설명서
  text: PHP SDK 구성
- link: /tracing/trace_collection/library_config/python
  tag: 설명서
  text: Python SDK 구성
- link: /tracing/trace_collection/library_config/ruby
  tag: 문서
  text: Ruby SDK 구성
title: OpenTelemetry SDK 구성
---
DDOT SDK는 트레이스, 메트릭 및 로그에 대한 OpenTelemetry API를 구현하며 표준 OpenTelemetry SDK 환경 변수(`OTEL_*`)를 읽습니다. DDOT SDK를 채택할 때 기존 OpenTelemetry 구성을 유지할 수 있으며, Datadog 전용 기능에 대해서만 몇 가지 Datadog(`DD_*`) 설정을 사용할 수 있습니다.

이 페이지에서는 언어별 지원 차이를 포함하여 DDOT SDK를 구성하기 위한 환경 변수에 대해 설명합니다. 또한 이 페이지에서는 OpenTelemetry 메트릭 및 로그 API를 위해 이러한 OpenTelemetry 환경 변수를 읽지만 DDOT SDK는 아닌 Ruby 및 PHP용 Datadog SDK도 다룹니다.

이 페이지의 우선순위 규칙은 *DDOT SDK*가 구성을 OpenTelemetry 리소스 속성(예: `service.name`, `deployment.environment.name`, `service.version`)으로 해석하는 방법을 설명합니다.

<div class="alert alert-danger">
  Datadog에서 동일한 태그 키에 대해 중복 값이 나타나지 않도록 하려면 Datadog(<code>DD_*</code>) 및 OpenTelemetry(<code>OTEL_*</code>) 환경 변수를 동일한 개념에 대해 모두 설정하지 마세요. 하나의 규칙을 선택하세요.
  <br>
  기본값 및 자세한 내용은 관련 <a href="/tracing/trace_collection/library_config/">SDK 구성 페이지</a>를 참조하세요.
</div>

## DDOT SDK 구성 {#ddot-sdk-configuration}

환경 변수로 DDOT SDK를 구성합니다. 모든 언어에서 이러한 변수는 DDOT SDK를 활성화합니다.

```shell
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
```

로그 설정은 언어에 따라 다릅니다.

| 언어 | `DD_LOGS_OTEL_ENABLED` | `DD_LOGS_INJECTION` | 이유 |
|---|---|---|---|
| Java | `true` | `true` | |
| .NET | `false` | `true` | `true`을 사용하면 DDOT SDK가 `ILogger` 로그를 OTLP를 통해 내보내기도 하므로 표준 출력에서 수집된 로그와 중복됩니다 |
| Node.js | `false` | `true` | `true`을 사용하면 로그 주입이 꺼집니다 |
| Python | `false` | `true` | `true`을 사용하면 DDOT SDK가 `logging` 로그를 OTLP를 통해 내보내기도 하므로 표준 출력에서 수집된 로그와 중복됩니다 |
| Go | `true` | 사용 불가 | 예를 들어 logrus 훅을 사용하여 코드에서 로그를 트레이스와 연관시키세요 |

각 [언어 페이지][22]에서는 핵심 구성과 DDOT SDK 부가 기능을 위한 Datadog Agent 구성을 포함한 전체 구성을 안내합니다.

### 샘플링 및 트레이스 메트릭 {#sampling-and-trace-metrics}

DDOT SDK는 OTLP 내보내기 전에 샘플링을 적용하고 스팬의 `tracestate`에 샘플링 확률을 기록합니다. 아래 버전과 [호환되는 수신기][24]를 사용하여 해당 확률에서 트레이스 메트릭을 추정하세요.

| DDOT SDK | OTLP 스팬의 샘플링 확률을 위한 최소 버전 |
| --- | --- |
| Java | [1.67.0][25] |
| Python | [4.15.0][26] |
| Node.js | [6.20.0][27] 또는 [5.131.0][28] |
| Go | [2.11.0][29] |
| .NET | [3.55.0][30] |

## 네트워크 요구 사항 {#network-requirements}

{{% otel-network-requirements %}}

## 신호 구성 {#configure-signals}

다음 환경 변수를 사용하여 DDOT SDK에서 트레이스, 메트릭 및 로그를 구성합니다. 수집하는 신호에 대한 값을 명시적으로 설정하세요. 설정 지침은 [OpenTelemetry API를 사용한 코드 기반 계측][14]을 참조하세요.

언어별 기본값 및 추가 설정은 다음을 참조하세요.

| SDK 언어 | 구성 참조 |
|---|---|
| .NET | [.NET Core][1] 또는 [.NET Framework][2] |
| Go | [Go SDK 구성][3] |
| Java | [Java SDK 구성][4] |
| Node.js | [Node.js SDK 구성][5] |
| PHP | [PHP SDK 구성][6] |
| Python | [Python SDK 구성][7] |
| Ruby | [Ruby SDK 구성][8] |

`DD_TRACE_OTEL_ENABLED`
: **설명**: OpenTelemetry Traces API에 대한 지원을 활성화합니다. <br>
**구성**: API 지원을 활성화하려면 `DD_TRACE_OTEL_ENABLED=true`을 설정하세요. OTLP를 통해 트레이스를 내보내려면 `OTEL_TRACES_EXPORTER=otlp`도 설정하세요. API 지원만 활성화한다고 해서 트레이스 내보내기 도구가 변경되지는 않습니다. 설정 지침은 [DDOT SDK OTLP 트레이스 내보내기][17]를 참조하세요.

`DD_TRACE_OTEL_SEMANTICS_ENABLED`
: **설명**: 트레이스에 대한 OpenTelemetry 의미 체계 규칙을 활성화합니다. <br>
**기본값**: `false`<br>
**참고**: HTTP 계측 및 SDK 버전 지침은 [OpenTelemetry 트레이스 의미 체계][21]를 참조하세요.

`DD_METRICS_OTEL_ENABLED`
: **설명**: OpenTelemetry Metrics API에서 생성된 메트릭의 수집 및 OTLP 내보내기를 활성화합니다. <br>
**구성**: 메트릭 지원을 활성화하려면 `DD_METRICS_OTEL_ENABLED=true`을 설정하고 OTLP 내보내기를 선택하려면 `OTEL_METRICS_EXPORTER=otlp`를 설정하세요.

`DD_LOGS_OTEL_ENABLED`
: **설명**: SDK가 지원되는 로깅 API 및 라이브러리에서 로그를 수집하고 OTLP 형식으로 내보낼 수 있도록 합니다. <br>
**구성**: 로그 수집을 활성화하려면 `DD_LOGS_OTEL_ENABLED=true`을 설정하세요. 자동 로그 수집을 비활성화하려면 `DD_LOGS_OTEL_ENABLED=false`을 설정하세요. 권장 값은 언어에 따라 다릅니다. [DDOT SDK 구성](#ddot-sdk-configuration)을 참조하세요.

### OTLP를 통한 런타임 메트릭 내보내기 {#export-runtime-metrics-over-otlp}

런타임 메트릭을 수집하고 OTLP를 통해 내보내려면 [런타임 메트릭 필수 구성 요소][20]를 충족하는 SDK를 사용하고 다음을 설정하세요.

```text
DD_RUNTIME_METRICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
OTEL_METRICS_EXPORTER=otlp
```

SDK는 구성된 OTLP 메트릭 엔드포인트로 런타임 메트릭을 전송합니다. 엔드포인트 설정은 [메트릭 관련 OTLP 구성][18]을 참조하세요.

## 일반 SDK 구성 {#general-sdk-configuration}
Datadog SDK는 다음과 같은 일반 OpenTelemetry SDK 옵션을 지원합니다. 자세한 내용은 관련 [OpenTelemetry 문서][9]를 참조하세요.

`OTEL_SERVICE_NAME`
: **Datadog 규칙**: `DD_SERVICE`<br>
`service.name` 리소스 속성<br>을 설정합니다.
**참고**: SDK는 이 변수를 최종 `service.name` 리소스 속성에 대한 입력 중 하나로 사용합니다. 전체 우선순위는 `OTEL_RESOURCE_ATTRIBUTES`의 `service.name` 참고 사항을 참조하세요.<br>

`OTEL_LOG_LEVEL`
: **Datadog 규칙**: `DD_LOG_LEVEL`<br>
SDK 로거에서 사용하는 로그 수준<br>
**참고**: 디버그 로그 수준은 `DD_TRACE_DEBUG=true`<br>에도 매핑됩니다.
Node.js 및 PHP SDK에서는 이것이 `DD_TRACE_LOG_LEVEL` <br>에 매핑됩니다.
Go SDK에서는 `OTEL_LOG_LEVEL`와 `DD_TRACE_DEBUG` 사이의 매핑된 값만 지원됩니다: <br>
  - `info`|`false`
  - `debug`|`true`<br>
**지원되지 않음**: Python, .NET, Ruby 및 Go SDK<br>

`OTEL_PROPAGATORS`
: **Datadog 규칙**: `DD_TRACE_PROPAGATION_STYLE`<br>
쉼표로 구분된 목록으로 사용할 전파자<br>
**참고**: 대부분의 Datadog SDK에서 지원되는 유일한 값은 `tracecontext`, `b3`, `b3multi`, `none`, `datadog`입니다. Java SDK에서는 `xray`도 지원됩니다.<br>
값의 중복을 제거해야 `Propagator`을 한 번만 등록할 수 있습니다.<br>

`OTEL_TRACES_SAMPLER & OTEL_TRACES_SAMPLER_ARG`
: **Datadog 규칙**: `DD_TRACE_SAMPLE_RATE`<br>
`OTEL_TRACES_SAMPLER`: 트레이스에 사용할 샘플러 & `OTEL_TRACES_SAMPLER_ARG`: 샘플러 인수로 사용할 문자열 값<br>
**참고**: 지정된 값은 `OTEL_TRACES_SAMPLER`이 설정된 경우에만 사용됩니다. 각 샘플러 유형은 필요한 경우 자체 예상 입력을 정의합니다. 유효하지 않거나 인식할 수 없는 입력은 반드시 로그에 기록해야 하며, 그 외에는 무시해야 합니다. 이러한 경우, 구현은 `OTEL_TRACES_SAMPLER_ARG`이 설정되지 않은 것처럼 동작해야 합니다.<br>
`OTEL_TRACES_SAMPLER`와 `DD_TRACE_SAMPLE_RATE` 사이의 매핑된 값: <br>
  - `parentbased_always_on`|`1.0`
  - `parentbased_always_off`|`0.0`
  - `parentbased_traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`
  - `always_on`|`1.0`
  - `always_off`|`0.0`
  - `traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`

`OTEL_TRACES_EXPORTER`
: **설명**: 트레이스 익스포터를 선택합니다. <br>
**구성**: OTLP를 통해 트레이스를 내보내려면 `otlp`을 설정하세요. Datadog 트레이싱을 비활성화하려면 `DD_TRACE_ENABLED=false`을 설정하세요. [DDOT SDK OTLP 트레이스 내보내기][17]를 참조하여 OTLP 트레이스 내보내기를 구성하세요.

`OTEL_METRICS_EXPORTER`
: **설명**: 사용할 메트릭 익스포터를 지정합니다. <br>
**참고**: 허용되는 유일한 값은 `otlp` 및 `none`입니다. `none` 값으로 설정하면 OTel 메트릭과 APM 런타임 메트릭을 내보내지 않습니다(`DD_RUNTIME_METRICS_ENABLED=false`와 동일). <br>
**기본값**: `otlp`

`OTEL_RESOURCE_ATTRIBUTES`
: **Datadog 규칙**: `DD_TAGS` <br>
**설명**: OpenTelemetry 리소스 속성으로 사용할 키-값 쌍입니다. <br>
**참고**: SDK는 Datadog(`DD_*`) 구성을 우선적으로 사용하여 중복되는 설정을 해결합니다.
    - `service.name` (`DD_SERVICE`에 매핑): SDK는 다음 우선순위에 따라 값을 확인합니다. <br>
        1. `DD_SERVICE`의 값 <br>
        2. `OTEL_SERVICE_NAME`의 값 <br>
        3. `DD_TAGS`의 `service` 키 값 <br>
        4. `OTEL_RESOURCE_ATTRIBUTES`의 `service.name` 키 값
    - `deployment.environment.name` (`DD_ENV`에 매핑): SDK는 다음 우선순위에 따라 값을 확인합니다. <br>
        1. `DD_ENV`의 값 <br>
        2. `DD_TAGS`의 `env` 키 값 <br>
        3. `OTEL_RESOURCE_ATTRIBUTES`의 `deployment.environment.name` 키 값 <br>
        4. `OTEL_RESOURCE_ATTRIBUTES`의 `deployment.environment` 값
    - `service.version` (`DD_VERSION`에 매핑): SDK는 다음 우선순위에 따라 값을 확인합니다. <br>
        1. `DD_VERSION`의 값 <br>
        2. `DD_TAGS`의 `version` 키 값 <br>
        3. `OTEL_RESOURCE_ATTRIBUTES`의 `service.version` 키 값
    - **추가 속성**: `DD_TAGS` 구성을 통해 추가하거나, `DD_TAGS`이 설정되지 않은 경우 `OTEL_RESOURCE_ATTRIBUTES`를 통해 추가할 수 있습니다.

  <div class="alert alert-danger">
    SDK가 내보내는 텔레메트리에 대해 이러한 설정을 내부적으로 처리하지만, Datadog Agent는 값을 덮어쓰지 않고 구성된 모든 소스에서 태그를 수집합니다. 여러 입력을 사용하여 서비스/환경/버전을 구성하면(예: 둘 다 <code>DD_ENV</code> and <code>OTEL_RESOURCE_ATTRIBUTES</code>) Datadog에 여러 값이 나타날 수 있습니다(예: <code>env:prod</code> 및 <code>env:dev</code>).
    중복을 방지하려면 하나의 규칙만 사용하여 각 개념을 구성하세요.
  </div>

`OTEL_SDK_DISABLED`
: **설명**: 트레이스, 메트릭 및 로그에 대한 OpenTelemetry 지원을 비활성화합니다. <br>
**참고**: `true`으로 설정하면 사실상 `DD_TRACE_OTEL_ENABLED=false`, `DD_LOGS_OTEL_ENABLED=false` 및 `DD_METRICS_OTEL_ENABLED=false`이 설정됩니다.<br>
**Ruby 및 Go SDK**: OpenTelemetry SDK는 가져오기 및 구성 시 자동으로 활성화되므로 이 설정은 적용되지 않습니다.

## OTLP 익스포터 구성 {#otlp-exporter-configuration}
DDOT SDK는 다음 [OpenTelemetry OTLP 익스포터][13] 옵션을 지원합니다.

신호별 변수(예: `OTEL_EXPORTER_OTLP_METRICS_PROTOCOL`)는 항상 일반 변수(예: `OTEL_EXPORTER_OTLP_PROTOCOL`)보다 우선합니다.

### 일반 OTLP 구성 {#general-otlp-configuration}

`OTEL_EXPORTER_OTLP_PROTOCOL`
: **설명**: 재정의되지 않는 한 모든 신호에 사용할 전송 프로토콜을 지정합니다. <br>
**허용되는 값**: `grpc`, `http/protobuf`, `http/json`. <br>
**기본값**: SDK에 따라 다름. Datadog SDK는 해당 언어의 업스트림 OpenTelemetry SDK에서 사용하는 기본 프로토콜과 일치하는 것을 목표로 합니다.

`OTEL_EXPORTER_OTLP_ENDPOINT`
: **설명**: 재정의되지 않는 한 모든 신호에 대해 OTLP 데이터를 전송하기 위한 기본 URL을 지정합니다. <br>
**기본값(gRPC)**: `http://localhost:4317`. <br>
**기본값(HTTP)**: `http://localhost:4318`.

`OTEL_EXPORTER_OTLP_HEADERS`
: **설명**: 외부로 전송되는 모든 OTLP 요청의 헤더로 사용할 쉼표로 구분된 키-값 쌍 목록을 지정합니다(예: `api-key=key,other-config=value`).

`OTEL_EXPORTER_OTLP_TIMEOUT`
: **설명**: 재정의되지 않는 한 전송되는 모든 OTLP 요청의 시간 제한(밀리초 단위)을 지정합니다. <br>
**기본값**: `10000` (10s).

### 메트릭 관련 OTLP 구성 {#metrics-specific-otlp-configuration}

이러한 변수의 사양은 [OpenTelemetry OTLP 메트릭 내보내기 문서][15]를 참조하세요.

`OTEL_EXPORTER_OTLP_METRICS_PROTOCOL`
: **설명**: 메트릭 데이터에 사용할 OTLP 전송 프로토콜을 지정합니다. 일반 `OTEL_EXPORTER_OTLP_PROTOCOL`보다 우선합니다. <br>
**허용되는 값**: `grpc`, `http/protobuf`, `http/json`. <br>
**기본값**: SDK에 따라 다름. Datadog SDK는 해당 언어의 업스트림 OpenTelemetry SDK에서 사용하는 기본 프로토콜과 일치하는 것을 목표로 합니다.

`OTEL_EXPORTER_OTLP_METRICS_ENDPOINT`
: **설명**: OTLP 메트릭 데이터를 전송하기 위한 URL을 지정합니다. 일반 `OTEL_EXPORTER_OTLP_ENDPOINT`보다 우선합니다. <br>
**기본값 (gRPC)**: `http://localhost:4317`. <br>
**기본값 (HTTP)**: `http://localhost:4318/v1/metrics`. <br>
**참고**: HTTP 프로토콜의 경우, SDK는 일반 `OTEL_EXPORTER_OTLP_ENDPOINT`을 대신 사용할 때 `/v1/metrics`를 자동으로 추가합니다.

`OTEL_EXPORTER_OTLP_METRICS_HEADERS`
: **설명**: 외부로 전송되는 OTLP 메트릭 요청의 헤더로 사용할 쉼표로 구분된 키-값 쌍 목록을 지정합니다(예: `api-key=key,other-config=value`). 일반 `OTEL_EXPORTER_OTLP_HEADERS`보다 우선합니다.

`OTEL_EXPORTER_OTLP_METRICS_TIMEOUT`
: **설명**: 외부로 전송되는 단일 OTLP 메트릭 요청의 제한 시간(밀리초 단위)을 지정합니다. 일반 `OTEL_EXPORTER_OTLP_TIMEOUT`보다 우선합니다. <br>
**기본값**: `10000` (10s).

### 로그 관련 OTLP 구성 {#logs-specific-otlp-configuration}

`OTEL_EXPORTER_OTLP_LOGS_PROTOCOL`
: **설명**: 로그에 사용할 OTLP 전송 프로토콜을 지정합니다. `OTEL_EXPORTER_OTLP_PROTOCOL`보다 우선합니다.
: **허용되는 값**: `grpc`, `http/protobuf`, `http/json` <br>
: **기본값**: SDK에 따라 다름. Datadog SDK는 해당 언어의 상위 OpenTelemetry SDK의 기본 프로토콜과 일치하도록 설계되었습니다.

`OTEL_EXPORTER_OTLP_LOGS_ENDPOINT`
: **설명**: OTLP 로그를 전송하기 위한 URL을 지정합니다. `OTEL_EXPORTER_OTLP_ENDPOINT`보다 우선합니다.
: **기본값 (gRPC)**: `http://localhost:4317`
: **기본값 (HTTP)**: `http://localhost:4318/v1/logs`

`OTEL_EXPORTER_OTLP_LOGS_HEADERS`
: **설명**: 나가는 OTLP 로그 요청의 헤더로 사용할 쉼표로 구분된 키-값 쌍 목록을 지정합니다. 일반 `OTEL_EXPORTER_OTLP_HEADERS`보다 우선합니다.

`OTEL_EXPORTER_OTLP_LOGS_TIMEOUT`
: **설명**: 단일 나가는 OTLP 로그 요청에 대한 시간 초과(밀리초)를 지정합니다. 일반 `OTEL_EXPORTER_OTLP_TIMEOUT`보다 우선합니다. <br>
**기본값**: `10000` (10s).

## OpenTelemetry 메트릭 SDK 구성 {#opentelemetry-metrics-sdk-configuration}

Datadog SDK는 다음 OpenTelemetry 메트릭 SDK 옵션을 지원합니다.

`OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`
: **설명**: 각 계측기 종류에 사용할 집계 `temporality`를 지정합니다. <br>
**허용되는 값**: `Cumulative`, `Delta`, `LowMemory`. 자세한 내용은 [OpenTelemetry 사양][15]을 참조하세요. <br>
**기본값**: `delta` <br>
**참고**: 이 기본값 `delta`은 [Datadog 권장 구성][16]이며 OpenTelemetry 사양의 기본값과 다릅니다.

`OTEL_METRIC_EXPORT_INTERVAL`
: **설명**: 메트릭 내보내기 시도 간의 시간 간격(밀리초)을 지정합니다. <br>
**기본값**: `10000` (10s) <br>
**참고**: 이 기본값은 Datadog의 권장 구성이며 OpenTelemetry 사양의 기본값인 60000ms와 다릅니다.

`OTEL_METRIC_EXPORT_TIMEOUT`
: **설명**: 메트릭을 수집하고 내보내는 데 허용되는 최대 시간(밀리초)을 지정합니다. <br>
**기본값**: `7500` (7.5s) <br>
**참고**: 이 기본값은 Datadog의 권장 구성이며 OpenTelemetry 사양의 기본값인 30000ms와 다릅니다.

## OpenTelemetry 로그 SDK 구성 {#opentelemetry-logs-sdk-configuration}

Datadog SDK는 다음 OpenTelemetry 로그 SDK 옵션을 지원합니다.

`OTEL_LOGS_EXPORTER`
: **설명**: OpenTelemetry 로그 내보내기 도구를 구성합니다. <br>
**구성**: [OpenTelemetry Logs API][23]에 따라 로그 내보내기를 구성합니다. 자동 로그 수집을 비활성화하려면 `DD_LOGS_OTEL_ENABLED=false`을 설정합니다.

`OTEL_BLRP_MAX_QUEUE_SIZE`
: **설명**: 메모리에 보관할 최대 로그 레코드 수입니다. 제한에 도달하면 새 레코드는 삭제됩니다. <br>
**기본값**: `2048`

`OTEL_BLRP_SCHEDULE_DELAY`
: **설명**: 연속된 두 내보내기 작업 사이의 시간 간격(밀리초)입니다. <br>
**기본값**: `1000` (1s)

`OTEL_BLRP_EXPORT_TIMEOUT`
: **설명**: 취소 전 단일 내보내기에 허용되는 최대 시간(밀리초)입니다. <br>
**기본값**: `30000` (30s)

`OTEL_BLRP_MAX_EXPORT_BATCH_SIZE`
: **설명**: 단일 OTLP 페이로드에 포함될 최대 로그 레코드 수입니다. <br>
**기본값**: `512`

## Java 전용 구성 {#java-specific-configuration}
Datadog SDK는 다음 Java 전용 OpenTelemetry 구성 옵션을 지원합니다. 자세한 내용은 [OpenTelemetry Java 에이전트 구성 설명서][10]를 참조하세요.

`OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED`
: **Datadog 규칙**: `!DD_INTEGRATIONS_ENABLED` <br>
Agent의 모든 계측을 비활성화하려면 `false`로 설정합니다.<br>
**참고**: `OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED`와 `DD_INTEGRATIONS_ENABLED` 사이의 매핑된 값:<br>
  - `true`|`false`
  - `false`|`true`

`OTEL_INSTRUMENTATION_[NAME]_ENABLED`
: **설명**: 명명된 OTel 드롭인 계측을 활성화하거나 비활성화합니다.<br>

`OTEL_JAVAAGENT_CONFIGURATION_FILE`
: **Datadog 규칙**: `DD_TRACE_CONFIG` <br>
Agent 구성이 포함된 유효한 Java 속성 파일 경로<br>
**참고**: `OTEL_JAVAAGENT_CONFIGURATION_FILE`와 `DD_TRACE_CONFIG`이 모두 설정된 경우, SDK는 두 파일의 구성을 모두 적용합니다. 이는 Datadog 설정이 OTel 설정을 재정의하는 일반적인 규칙의 예외입니다.<br>

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_REQUEST_HEADERS`
: **Datadog 규칙**: `DD_TRACE_REQUEST_HEADER_TAGS` <br>
쉼표로 구분된 HTTP 헤더 이름 목록입니다. HTTP 클라이언트 계측은 구성된 모든 헤더 이름에 대해 HTTP 요청 헤더 값을 캡처합니다.<br>
**참고**: OTel 환경 변수를 사용하여 구성된 헤더 태깅은 Datadog 규칙인 `http.request.headers.<header-name>`<br> 대신 OTel 태그 이름 규칙인 `http.request.header.<header-name>`을 따릅니다.

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_RESPONSE_HEADERS`
: **Datadog 규칙**: `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
쉼표로 구분된 HTTP 헤더 이름 목록입니다. HTTP 클라이언트 계측은 구성된 모든 헤더 이름에 대해 HTTP 응답 헤더 값을 캡처합니다.<br>
**참고**: OTel 환경 변수를 사용하여 구성된 헤더 태깅은 Datadog 규칙인 `http.response.headers.<header-name>`<br> 대신 OTel 태그 이름 규칙인 `http.response.header.<header-name>`을 따릅니다.

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_REQUEST_HEADERS`
: **Datadog 규칙**: `DD_TRACE_REQUEST_HEADER_TAGS` <br>
쉼표로 구분된 HTTP 헤더 이름 목록입니다. HTTP 서버 계측은 구성된 모든 헤더 이름에 대해 HTTP 요청 헤더 값을 캡처합니다.<br>
**참고**: OTel 환경 변수를 사용한 헤더 태그 지정은 Datadog 규칙인 `http.request.headers.<header-name>`<br> 대신 OTel 태그 이름 규칙인 `http.request.header.<header-name>`을 따릅니다.

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_RESPONSE_HEADERS`
: **Datadog 규칙**: `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
쉼표로 구분된 HTTP 헤더 이름 목록입니다. HTTP 서버 계측은 구성된 모든 헤더 이름에 대한 HTTP 응답 헤더 값을 캡처합니다.<br>
**참고**: OTel 환경 변수를 사용한 헤더 태그 지정은 Datadog 규칙인 `http.response.headers.<header-name>`<br> 대신 OTel 태그 이름 규칙인 `http.response.header.<header-name>`을 따릅니다.

`OTEL_JAVAAGENT_EXTENSIONS`
: **Datadog 규칙**: `DD_TRACE_EXTENSIONS_PATH` <br>
확장 jar 파일 또는 jar 파일이 포함된 폴더에 대한 쉼표로 구분된 경로 목록입니다. 폴더를 가리키는 경우 해당 폴더의 모든 jar 파일은 별도의 독립적인 확장으로 처리됩니다. <br>

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/library_config/dotnet-core
[2]: /ko/tracing/trace_collection/library_config/dotnet-framework
[3]: /ko/tracing/trace_collection/library_config/go
[4]: /ko/tracing/trace_collection/library_config/java
[5]: /ko/tracing/trace_collection/library_config/nodejs
[6]: /ko/tracing/trace_collection/library_config/php
[7]: /ko/tracing/trace_collection/library_config/python
[8]: /ko/tracing/trace_collection/library_config/ruby
[9]: https://opentelemetry.io/docs/specs/otel/configuration/SDK-environment-variables/#general-SDK-configuration
[10]: https://opentelemetry.io/docs/zero-code/java/agent/configuration/#configuring-the-agent
[11]: https://opentelemetry.io/docs/specs/semconv/resource/#semantic-attributes-with-dedicated-environment-variable
[12]: /ko/tracing/trace_collection/library_config/_index
[13]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[14]: /ko/opentelemetry/instrument/code_based_instrumentation/
[15]: https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/otlp/#additional-environment-variable-configuration
[16]: /ko/opentelemetry/guide/otlp_delta_temporality/
[17]: #ddot-sdk-configuration
[18]: #metrics-specific-otlp-configuration
[20]: /ko/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
[21]: #ddot-sdk-configuration
[22]: /ko/opentelemetry/instrument/manually_managed_sdks/
[23]: /ko/opentelemetry/instrument/code_based_instrumentation/logs/
[24]: /ko/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[25]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[26]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[27]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[28]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[29]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[30]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0