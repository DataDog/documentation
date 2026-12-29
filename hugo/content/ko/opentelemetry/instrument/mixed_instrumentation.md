---
aliases:
- /ko/opentelemetry/guide/otel_api_tracing_interoperability
- /ko/opentelemetry/interoperability/otel_api_tracing_interoperability/
description: OpenTelemetry SDK로 계측된 서비스와 Datadog SDK로 계측된 서비스를 함께 실행하세요. 트레이스를 연결된
  상태로 유지하고, 서비스 식별 정보를 일관되게 유지하며, 텔레메트리를 한 번만 수집하세요.
further_reading:
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentation
  text: 트레이스 컨텍스트 전파
- link: /opentelemetry/instrument/migrate/
  tag: Documentation
  text: 기존 계측 마이그레이션
- link: /opentelemetry/guide/combining_otel_and_datadog_metrics/
  tag: Documentation
  text: OpenTelemetry 및 Datadog 메트릭 결합
title: OpenTelemetry 및 Datadog 네이티브 계측 혼용
---
## Overview {#overview}

많은 환경에서는 마이그레이션 중과 같이 두 가지 유형의 계측을 모두 실행합니다.

- **Datadog 네이티브 계측**: Datadog 의미 체계를 사용하고 Datadog 프로토콜을 통해 Datadog Agent로 전송하는 Datadog SDK입니다.
- **OpenTelemetry 계측**: OpenTelemetry 의미 체계 규칙을 사용하고 OTLP를 통해 OpenTelemetry Collector로 전송하는 DDOT SDK 또는 업스트림 OpenTelemetry SDK입니다.

Datadog은 동일한 트레이스, 서비스 맵 및 서비스 페이지에서 둘 다 보여줍니다. 이 페이지를 사용하여 트레이스를 연결된 상태로 유지하고, 서비스를 일관되게 유지하며, 텔레메트리를 한 번만 수집하세요.

## 프로세스당 하나의 SDK 실행 {#run-one-sdk-per-process}

각 서비스에 대해 Datadog SDK 또는 OpenTelemetry SDK를 선택하세요. 애플리케이션 프로세스당 하나의 SDK만 실행하고, 둘 다 실행하지 마세요.

Kubernetes에서 OpenTelemetry Operator가 OpenTelemetry SDK를 주입할 때, 포드 템플릿에 `admission.datadoghq.com/enabled: "false"` 레이블을 추가하세요. 이 레이블은 Datadog Admission Controller가 Datadog SDK를 추가로 주입하지 못하게 합니다. [OpenTelemetry Operator를 사용한 자동 주입][1]을 참조하세요.

Datadog SDK도 OpenTelemetry API를 구현합니다. OpenTelemetry API로 계측된 코드는 Datadog SDK, DDOT SDK 및 업스트림 OpenTelemetry SDK와 함께 작동합니다. 서비스가 한 SDK에서 다른 SDK로 전환해도 코드는 변경되지 않습니다. Datadog SDK에 대한 내용은 [코드 기반 사용자 지정 계측][2]을 참조하세요. OpenTelemetry SDK에 대한 내용은 [OpenTelemetry API를 사용한 코드 기반 계측][3]을 참조하세요.

## 트레이스 연결 유지 {#keep-the-traces-connected}

Datadog SDK 및 OpenTelemetry SDK로 계측된 서비스는 [W3C Trace Context][4](`tracecontext`)를 통해 동일한 트레이스에 유지됩니다. 모든 전파 설정(`DD_TRACE_PROPAGATION_STYLE`, `DD_TRACE_PROPAGATION_STYLE_EXTRACT`, `DD_TRACE_PROPAGATION_STYLE_INJECT`, `OTEL_PROPAGATORS`)에 `tracecontext`와 `baggage`를 포함하세요.

SDK는 기본적으로 다음 스타일을 전파합니다.

- **Datadog SDK**: 모든 Datadog SDK의 최신 버전은 `datadog`, `tracecontext` 및 `baggage`을 추출하고 주입합니다. .NET용 Datadog SDK는 버전 2.22.0부터 `tracecontext`을 주입합니다.
- **OpenTelemetry SDK**: OpenTelemetry SDK는 OpenTelemetry Operator로 구성된 DDOT SDK를 포함하여 `tracecontext` 및 `baggage` 전파자를 사용합니다. 업스트림 OpenTelemetry SDK는 Datadog 헤더를 읽지 않으므로 `tracecontext`이 Datadog SDK와의 유일한 연결 고리입니다.

일부 서비스가 Datadog SDK에서 `datadog` 스타일만 전파하는 경우(예: 이전 버전), DDOT SDK가 있는 서비스에서 `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage`을 설정하세요. 그러면 해당 DDOT SDK가 두 스타일을 모두 읽고 씁니다.

RUM 세션 및 Synthetic 테스트도 W3C Trace Context를 통해 OpenTelemetry로 계측된 서비스의 트레이스에 연결됩니다. [RUM 및 트레이스 상호 연계][5]를 참조하세요.

## 일관된 서비스 식별 정보 유지{#keep-a-consistent-service-identity}

Datadog에서 하나의 서비스로 표시되도록 두 가지 계측 방식 모두에서 서비스에 동일한 이름, 환경 및 버전을 지정하세요. 각 Datadog SDK 설정은 OpenTelemetry 리소스 속성에 매핑됩니다.

| Datadog SDK([통합 서비스 태깅][6]) | OpenTelemetry SDK(리소스 속성) |
|---|---|
| `DD_SERVICE` | `service.name`, 예를 들어, `OTEL_SERVICE_NAME` |에서
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Kubernetes 레이블 `tags.datadoghq.com/service`, `env` 및 `version` | Kubernetes 포드 주석(예: `resource.opentelemetry.io/service.name`), OpenTelemetry [Kubernetes 리소스 속성 규칙][7]을 따름 |

서비스를 OpenTelemetry SDK로 마이그레이션할 때는 기존 `DD_SERVICE`의 `service.name`을 그대로 사용하세요. 그렇지 않으면 Datadog에서 새 서비스로 나타납니다.

## 두 명명 규칙 모두에 대한 쿼리 {#query-both-naming-conventions}

예를 들어 트레이스 메트릭 이름마다 쿼리를 하나씩 사용하여, 두 종류의 서비스를 모두 포괄하는 모니터, SLO 및 대시보드가 두 이름을 모두 쿼리하도록 구축하세요. Datadog SDK와 OpenTelemetry SDK는 동일한 데이터에 대해 서로 다른 이름을 사용할 수 있습니다.

- **Datadog APM 작업 이름 및 트레이스 메트릭**: 예를 들어, Python용 Datadog SDK는 `trace.flask.request.hits`를 생성하고, Python용 DDOT SDK는 `trace.http.server.request.hits`를 생성합니다.
- **Datadog APM 리소스 이름**: OpenTelemetry SDK는 OpenTelemetry 의미 체계 규칙을 따릅니다. 예를 들어, HTTP 클라이언트 스팬은 `GET`과 같이 메서드만 사용합니다.
- **스팬 속성**: 예를 들어, Datadog SDK는 `http.status_code`을 사용하고, OpenTelemetry SDK는 `http.response.status_code`를 사용합니다.
- **런타임 메트릭**: Datadog SDK는 Datadog 런타임 메트릭을 생성합니다. OpenTelemetry SDK는 `jvm.memory.used`와 같은 OpenTelemetry 런타임 메트릭을 생성합니다.

메트릭에 대해서는 [OpenTelemetry 및 Datadog 메트릭 결합][8]을 참조하세요. 마이그레이션 페이지의 [변경 사항][9] 섹션에 차이점이 나열되어 있습니다.

## 각 신호의 단일 수집 {#collect-each-signal-once}

Datadog Agent와 OpenTelemetry Collector는 동일한 노드에서 나란히 실행될 수 있습니다. Datadog Agent는 Datadog SDK를 사용하는 서비스와 DDOT SDK의 Datadog 전용 기능을 지원합니다. OpenTelemetry Collector는 OTLP 텔레메트리를 수신합니다. 각 서비스의 텔레메트리를 다음 중 하나를 통해 전송하세요.

- **트레이스 및 트레이스 메트릭**: Datadog Agent는 Datadog SDK를 사용하는 서비스의 트레이스 메트릭을 계산합니다. OpenTelemetry Collector의 Datadog 커넥터는 OpenTelemetry SDK를 사용하는 서비스의 트레이스 메트릭을 계산합니다. 트레이스 메트릭이 두 번 계산되지 않도록 동일한 스팬을 양쪽 모두로 보내지 마세요.
- **로그**: Datadog Agent 또는 OpenTelemetry Collector의 `file_log` 수집기를 사용하여 각 컨테이너의 로그를 한 번만 수집하세요. 다른 하나가 수집하는 컨테이너는 제외하세요.
- **메트릭**: Datadog Agent 또는 OpenTelemetry Collector를 사용하여 각 노드의 인프라 메트릭을 한 번만 수집하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/automatic_injection/
[2]: /ko/tracing/trace_collection/custom_instrumentation/
[3]: /ko/opentelemetry/instrument/code_based_instrumentation/
[4]: https://www.w3.org/TR/trace-context/
[5]: /ko/opentelemetry/correlate/rum_and_traces/
[6]: /ko/getting_started/tagging/unified_service_tagging/
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /ko/opentelemetry/guide/combining_otel_and_datadog_metrics/
[9]: /ko/opentelemetry/instrument/migrate/#what-changes