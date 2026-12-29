---
aliases:
- /ko/opentelemetry/interoperability/trace_context_propagation/
description: OpenTelemetry SDK는 W3C Trace Context 및 Baggage를 사용하여 트레이스 컨텍스트를 전파하며,
  이를 통해 해당 트레이스를 Datadog SDK로 계측된 서비스의 트레이스와 연결합니다.
further_reading:
- link: tracing/glossary/
  tag: Documentation
  text: 애플리케이션 성능 모니터링(APM) 용어 이해
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: Blog
  text: W3C 트레이스 컨텍스트의 도움을 받아 OpenTelemetry 계측된 앱 모니터링하기
- link: /opentelemetry/instrument/mixed_instrumentation/
  tag: Documentation
  text: OpenTelemetry 계측과 Datadog 네이티브 계측의 혼합
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentation
  text: Datadog SDK를 사용한 트레이스 컨텍스트 전파
title: 트레이스 컨텍스트 전파
---
## Overview {#overview}

OpenTelemetry SDK, DDOT SDK 및 업스트림 OpenTelemetry SDK는 OpenTelemetry 기본값인 [W3C Trace Context][1] (`tracecontext`) 및 [W3C Baggage][2] (`baggage`) 전파자를 사용하여 분산 트레이스의 컨텍스트를 전파합니다. OpenTelemetry Operator도 이를 설정합니다. 전파를 구성할 필요는 없습니다.

전파자를 변경하려면 표준 `OTEL_PROPAGATORS` 환경 변수를 설정하세요(예: `OTEL_PROPAGATORS=tracecontext,baggage,b3`). [OpenTelemetry 전파자 사양][3]을 참조하세요. DDOT SDK는 `OTEL_PROPAGATORS`을 `DD_TRACE_PROPAGATION_STYLE`로 매핑합니다. 각 언어에서 지원하는 값은 [구성][4]을 참조하세요.

## Datadog SDK로 계측된 서비스 {#services-instrumented-with-datadog-sdks}

모든 Datadog SDK의 최신 버전은 기본적으로 `datadog`, `tracecontext` 및 `baggage`을 추출하고 삽입하므로, 해당 트레이스는 W3C Trace Context를 통해 OpenTelemetry SDK의 트레이스와 연결됩니다. `datadog` 스타일만 전파하는 서비스를 연결하려면 [OpenTelemetry 계측과 Datadog 네이티브 계측의 혼합][5]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.w3.org/TR/trace-context/
[2]: https://www.w3.org/TR/baggage/
[3]: https://opentelemetry.io/docs/specs/otel/context/api-propagators/
[4]: /ko/opentelemetry/instrument/configuration/#general-sdk-configuration
[5]: /ko/opentelemetry/instrument/mixed_instrumentation/#keep-the-traces-connected