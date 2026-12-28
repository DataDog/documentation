---
description: OpenTelemetry Operator가 주입하거나 수동으로 관리하는 DDOT SDK 및 업스트림 OpenTelemetry
  SDK를 사용하여 OpenTelemetry 계측 문제를 해결합니다.
further_reading:
- link: /opentelemetry/troubleshooting/
  tag: Documentation
  text: 'OpenTelemetry 문제 해결: OpenTelemetry Collector, 호스트 이름 및 태그'
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: Documentation
  text: 시작 로그
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/automatic/
  tag: 외부 사이트
  text: OpenTelemetry Operator 자동 계측 문제 해결
title: 애플리케이션 계측 문제 해결
---
## Overview {#overview}

이 페이지에서 [OpenTelemetry Operator를 사용한 자동 주입][1] 또는 [수동으로 관리되는 OpenTelemetry SDK][2] 중 하나로 설정한 애플리케이션의 계측 문제를 해결합니다. OpenTelemetry Collector, 호스트 이름 및 태그 문제는 [OpenTelemetry 문제 해결][3]을 참조하세요.

먼저 OpenTelemetry SDK에 실제로 적용된 구성인 OTLP 엔드포인트, 프로토콜, 활성화된 신호를 확인합니다. DDOT SDK의 경우 [시작 로그][4]를 확인합니다. 구성 로그만으로는 텔레메트리가 전달되었는지 확인할 수 없습니다.

## OpenTelemetry Operator가 OpenTelemetry SDK를 주입하지 않습니다 {#the-opentelemetry-operator-doesnt-inject-the-opentelemetry-sdk}

**증상**: 포드가 OpenTelemetry SDK 없이 시작됩니다. `opentelemetry-auto-instrumentation-*` init 컨테이너와 `OTEL_*` 환경 변수가 없습니다.

**해결책**:

- **주석 위치**: Deployment 자체의 메타데이터가 아니라 **포드 템플릿**(`spec.template.metadata.annotations`)에 `instrumentation.opentelemetry.io/inject-<language>` 주석을 추가합니다.
- **포드 재시작**: 주석을 추가하거나 `Instrumentation` 리소스를 변경한 후 포드를 재시작합니다. 예를 들어 `kubectl rollout restart deployment/my-app -n my-namespace`을 사용합니다. OpenTelemetry Operator는 포드가 생성될 때만 포드에 SDK를 주입합니다.
- **`Instrumentation` 리소스**: 워크로드의 네임스페이스에 `Instrumentation` 리소스를 생성하거나 주석에 `<namespace>/<instrumentation-name>` 형식으로 이름을 지정합니다. 네임스페이스에 여러 `Instrumentation` 리소스가 있는 경우 주석에 하나를 지정해야 합니다.
- **OpenTelemetry Operator 상태**: OpenTelemetry Operator와 해당 승인 웹훅이 실행 중인지 확인합니다. OpenTelemetry Operator 로그에서 주입 오류를 확인합니다. 웹훅에는 일반적으로 cert-manager에서 발급한 인증서가 필요합니다.

## 스팬이 중복됨 {#spans-are-duplicated}

**증상**: 각 요청이 동일한 작업에 대해 두 개의 추적 또는 두 개의 스팬을 생성하거나, 동일한 이름을 가진 두 개의 서비스를 생성합니다.

**원인**: 동일한 코드에 대해 두 개의 OpenTelemetry SDK 또는 계측이 실행됩니다.

**해결 방법**: 애플리케이션 프로세스당 OpenTelemetry SDK를 하나만 실행합니다.

- **Datadog Admission Controller 및 OpenTelemetry Operator**: 둘 다 동일한 포드에 SDK를 주입합니다. Datadog Admission Controller(Datadog Operator, Single Step Instrumentation)가 Datadog SDK를 주입하지 않도록 포드 템플릿에 `admission.datadoghq.com/enabled: "false"` 레이블을 추가합니다. 이는 주석이 아닌 레이블이어야 합니다.
- **주입 및 번들된 OpenTelemetry SDK**: 애플리케이션에 이미 OpenTelemetry SDK(예: OpenTelemetry Spring Boot 스타터)가 포함되어 있고, OpenTelemetry Operator가 다른 SDK를 주입합니다. 이러한 워크로드에서는 `inject-<language>` 대신 `instrumentation.opentelemetry.io/inject-sdk`을 사용하거나 번들로 포함된 SDK를 제거합니다.
- **계측 라이브러리**: 애플리케이션이 DDOT SDK도 계측하는 라이브러리에 대해 업스트림 OpenTelemetry 계측 라이브러리를 등록합니다. [업스트림 OpenTelemetry 계측 라이브러리 사용][5]을 참조하세요.

## OpenTelemetry Collector에 텔레메트리가 도달하지 않음 {#no-telemetry-reaches-the-opentelemetry-collector}

**증상**: 시작 로그에는 OpenTelemetry SDK가 표시되지만 추적, 메트릭 또는 로그가 OpenTelemetry Collector나 Datadog에 도달하지 않습니다.

**해결책**:

- **엔드포인트 및 프로토콜**: 포트에 맞게 `OTEL_EXPORTER_OTLP_PROTOCOL` 값을 설정합니다. 포트 `4318`는 HTTP를 통한 OTLP에 사용되고, 포트 `4317`는 gRPC를 통한 OTLP에 사용됩니다. Python용 업스트림 OpenTelemetry SDK의 기본값은 `grpc`입니다. Node.js용 DDOT SDK는 `http/json`만 지원합니다. 각 [언어 페이지][2]에서 지원되는 프로토콜을 참조하세요.
- **DDOT SDK 변수**: `OTEL_TRACES_EXPORTER=otlp` 및 DDOT SDK를 활성화하는 다른 변수를 설정합니다. 그렇지 않으면 DDOT SDK는 추적 데이터를 OpenTelemetry Collector 대신 Datadog Agent로 보냅니다.
- **도달 가능성**: Kubernetes에서는 OpenTelemetry SDK가 모든 노드에서 실행되는 `daemon` OpenTelemetry Collector의 서비스를 가리키도록 설정합니다. 네트워크 정책이 트래픽을 차단하지 않는지 확인합니다.

## APM에서 서비스 또는 트레이스 메트릭이 누락됨 {#services-or-trace-metrics-are-missing-in-apm}

**증상**: 추적 데이터가 Datadog에 도착하지만 서비스가 카탈로그에 나타나지 않거나, 요청 속도, 오류 및 지연 시간이 누락되었습니다.

**해결책**:

- **DDOT SDK를 사용한 트레이스 메트릭**: OpenTelemetry Collector가 모든 서비스의 트레이스 메트릭을 한 번씩 계산하도록 `OTEL_TRACES_SPAN_METRICS_ENABLED=false` 값을 설정합니다.
- **OpenTelemetry Collector 파이프라인**: 파이프라인에 Datadog 익스포터와 함께 Datadog 커넥터가 있거나, OTLP HTTP 익스포터와 함께 스팬 메트릭 커넥터가 있는지 확인합니다. OpenTelemetry 문제 해결의 [서비스 또는 트레이스 메트릭이 APM에서 누락됨][6]을 참조하세요.

## 서비스 이름, 버전 또는 환경이 잘못됨 {#the-service-name-version-or-environment-is-wrong}

**증상**: 서비스가 `unknown_service`로 나타나거나, 잘못된 이름으로 나타나거나, 버전 또는 환경 정보 없이 나타납니다.

**해결책**:

- **`service.name`**: `OTEL_SERVICE_NAME` 환경 변수로 설정하거나, Kubernetes에서는 `resource.opentelemetry.io/service.name` 포드 주석으로 설정합니다.
- **`service.version`**: Kubernetes에서는 OpenTelemetry [Kubernetes 리소스 속성 규칙][7]에 따라 컨테이너 이미지 태그에서 가져오도록 설정합니다. 그렇지 않으면 `OTEL_RESOURCE_ATTRIBUTES`에서 설정합니다.
- **`deployment.environment.name`**: `OTEL_RESOURCE_ATTRIBUTES`에서 설정하거나 `Instrumentation` 리소스의 `resource.resourceAttributes`에서 설정합니다.

## 추적 데이터가 Datadog 의미 체계를 사용함 {#traces-use-datadog-semantics}

**증상**: DDOT SDK의 스팬이 `http.response.status_code`과 같은 OpenTelemetry 속성 대신 `http.status_code`와 같은 Datadog 속성을 포함합니다.

**해결 방법**: DDOT SDK를 활성화하는 다른 변수와 함께 `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` 값을 설정합니다. [언어 페이지][2]에 나열된 최소 버전 이상을 사용합니다.

## 로그가 중복되거나, 추적 데이터와 연관되지 않거나, 구문 분석되지 않음 {#logs-are-duplicated-not-correlated-with-traces-or-not-parsed}

**증상**: 동일한 로그 라인이 Datadog에 두 번 나타나거나, 로그에 트레이스 ID가 없거나, 로그 속성이 구문 분석되지 않습니다.

**해결책**:

- **중복 로그**: `DD_LOGS_OTEL_ENABLED=true`을 사용하면 .NET 및 Python용 DDOT SDK도 `ILogger` 및 `logging` 로그를 OTLP를 통해 내보냅니다. 이것은 표준 출력에서 수집된 로그를 복제합니다. 이 언어들에는 `DD_LOGS_OTEL_ENABLED=false` 값을 설정합니다.
- **DDOT SDK에 트레이스 ID 없음**: `DD_LOGS_INJECTION=true` 값을 설정합니다. Node.js에서는 `DD_LOGS_OTEL_ENABLED=true`로 인해 로그 주입이 비활성화되므로 `DD_LOGS_OTEL_ENABLED=false`도 설정합니다. Datadog이 구문 분석 규칙 없이 트레이스 ID와 스팬 ID를 읽을 수 있도록 JSON 형식으로 로깅합니다.
- **구문 분석되지 않음**: Datadog [로그 통합 파이프라인][8]을 활성화하려면 `datadog.log.source` 리소스 속성(예: `java`)을 설정합니다. Kubernetes에서는 `resource.opentelemetry.io/datadog.log.source` 포드 주석을 사용합니다.

## Datadog 전용 기능 작동 불가 {#datadog-specific-capabilities-dont-work}

**증상**: 트레이스, 메트릭 및 로그는 작동하지만 Continuous Profiler, Live Debugger, Dynamic Instrumentation 또는 Data Streams Monitoring에 데이터가 없습니다.

**해결책**:

- **OpenTelemetry SDK**: 이러한 기능에는 업스트림 OpenTelemetry SDK가 아닌 DDOT SDK가 필요합니다.
- **Datadog Agent**: `DD_AGENT_HOST`를 애플리케이션이 `8126` 포트에서 연결할 수 있는 Datadog Agent로 설정합니다. Datadog Agent는 Remote Configuration을 프록시하고 이러한 기능의 데이터를 전송합니다.
- **기능 변수**: 각 기능을 해당 변수(예: `DD_PROFILING_ENABLED=true`)로 켭니다. 각 기능의 요구 사항은 [기능 호환성][9]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/automatic_injection/
[2]: /ko/opentelemetry/instrument/manually_managed_sdks/
[3]: /ko/opentelemetry/troubleshooting/
[4]: /ko/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[5]: /ko/opentelemetry/instrument/instrumentation_libraries/
[6]: /ko/opentelemetry/troubleshooting/#services-or-trace-metrics-are-missing-in-apm
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /ko/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /ko/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups