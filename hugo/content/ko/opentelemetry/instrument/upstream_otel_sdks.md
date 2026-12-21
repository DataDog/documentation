---
aliases:
- /ko/opentelemetry/instrument/otel_sdks/
description: OpenTelemetry Operator, 애플리케이션 빌드 또는 배포 자동화를 사용하여 업스트림 OpenTelemetry
  SDK를 배포하고 Datadog으로 텔레메트리를 전송합니다.
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: 외부 사이트
  text: OpenTelemetry 언어 SDK
- link: /opentelemetry/setup/
  tag: Documentation
  text: Datadog으로 OpenTelemetry 데이터 전송
- link: /opentelemetry/compatibility/
  tag: Documentation
  text: OpenTelemetry 기능 호환성
title: 업스트림 OpenTelemetry SDK
---
## Overview {#overview}

OpenTelemetry 커뮤니티는 OTLP로 텔레메트리를 내보내는 업스트림 OpenTelemetry SDK를 유지 관리하고 지원합니다. 조직의 정책상 업스트림 OpenTelemetry 구성 요소만 허용되거나 DDOT SDK가 지원하지 않는 언어인 경우 이를 사용하세요.

<div class="alert alert-info">업스트림 OpenTelemetry SDK의 트레이스, 메트릭 및 로그는 Datadog에서 작동합니다. Live Debugger, Dynamic Instrumentation 및 SQL 쿼리 수준의 Database Monitoring과 같은 Datadog 전용 기능은 <a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDK</a>가 필요합니다. 자세한 내용은 <a href="/opentelemetry/compatibility/">기능 호환성</a>을 참조하세요.</div>

## 언어 {#languages}

업스트림 OpenTelemetry SDK는 모든 OpenTelemetry 언어를 지원합니다. 설정 페이지는 Java, .NET, Node.js, Python 및 Go를 다룹니다. 다른 언어의 경우 [해당 언어에 대한 OpenTelemetry 문서][4]를 따르세요.

## 시작하기 {#get-started}

<span id="deployment-methods"></span>
<span id="send-telemetry-to-datadog"></span>
<span id="view-your-telemetry"></span>

설정 페이지의 업스트림 OpenTelemetry 탭에서 업스트림 OpenTelemetry SDK를 설정합니다.

- **Kubernetes 환경**: [OpenTelemetry Operator를 사용한 자동 주입][3].
- **기타 환경**: [해당 언어에 대한 수동 관리 SDK 페이지][16].
- **기존 업스트림 OpenTelemetry SDK 사용 시**: 그대로 유지하고 Datadog에 맞게 설정을 조정합니다. [기존 계측 마이그레이션][17]을 참조하세요.

OpenTelemetry Collector 옵션은 [Datadog으로 OpenTelemetry 데이터 전송][7]을 참조하세요. 조직의 정책상 업스트림 OpenTelemetry 구성 요소만 허용되는 경우, [업스트림 OpenTelemetry Collector][15]를 사용하세요.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: /ko/opentelemetry/instrument/automatic_injection/
[4]: https://opentelemetry.io/docs/languages/
[7]: /ko/opentelemetry/setup/
[15]: /ko/opentelemetry/setup/collector_exporter/
[16]: /ko/opentelemetry/instrument/manually_managed_sdks/
[17]: /ko/opentelemetry/instrument/migrate/