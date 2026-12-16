---
aliases:
- /ko/opentelemetry/instrument/otel_sdks/
description: OpenTelemetry Operator, 애플리케이션 빌드 또는 배포 자동화를 사용하여 업스트림 OpenTelemetry
  SDK를 배포하고 Datadog으로 텔레메트리를 전송하세요.
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: 외부 사이트
  text: OpenTelemetry 언어 SDK
- link: /opentelemetry/setup/
  tag: 설명서
  text: OpenTelemetry 데이터를 Datadog으로 전송
- link: /opentelemetry/compatibility/
  tag: 설명서
  text: OpenTelemetry 기능 호환성
title: 업스트림 OpenTelemetry SDK 사용
---
업스트림 OpenTelemetry SDK는 OpenTelemetry 커뮤니티에서 유지 관리하고 지원하며, OTLP를 사용하여 텔레메트리를 내보냅니다. Datadog은 해당 트레이스, 메트릭 및 로그를 지원합니다. 조직의 정책상 업스트림 OpenTelemetry 구성 요소만 허용되는 경우나 DDOT SDK가 아직 지원하지 않는 언어의 경우 업스트림 OpenTelemetry SDK를 사용하세요.

<div class="alert alert-info">업스트림 OpenTelemetry SDK의 트레이스, 메트릭 및 로그는 Datadog에서 작동합니다. Live Debugger, Dynamic Instrumentation 및 SQL 쿼리 수준의 Database Monitoring과 같은 Datadog 전용 기능에는 <a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDK</a>가 필요합니다. 자세한 내용은 <a href="/opentelemetry/compatibility/">기능 호환성</a>을 참조하세요.</div>

## 배포 방법 {#deployment-methods}

기존 업스트림 OpenTelemetry SDK를 교체하지 않고도 Datadog으로 텔레메트리를 전송할 수 있습니다. 새로 설치하는 경우, 사용 중인 환경 및 언어에 대한 OpenTelemetry 설명서를 따르세요.

나중에 Datadog 전용 기능을 추가하려면 업스트림 SDK를 해당 [DDOT SDK][14]로 교체하세요. OpenTelemetry API 계측 및 구성은 그대로 유지됩니다.

| 환경 | 방법 | 최적의 용도 |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][3] | Kubernetes 리소스 및 워크로드 주석을 통한 중앙 집중식 자동 계측 및 구성. |
| Kubernetes, 기타 컨테이너, 호스트 또는 서버리스 | [언어별 SDK 설치][4] | 애플리케이션 빌드 또는 배포 시 SDK 또는 자동 계측 설치. |

## Datadog으로 텔레메트리 전송 {#send-telemetry-to-datadog}

텔레메트리 라우팅 및 설정 지침은 [OpenTelemetry 데이터를 Datadog으로 전송][7]을 참조하세요. SDK 설치와 텔레메트리 라우팅은 별도의 선택 사항입니다. 조직의 정책상 업스트림 OpenTelemetry 구성 요소만 허용되는 경우 [업스트림 OpenTelemetry Collector][15]를 사용하세요.

## 텔레메트리 보기 {#view-your-telemetry}

[Trace Explorer][10]에서 애플리케이션의 트레이스를, [Metrics Explorer][11]에서 메트릭을, [Log Explorer][12]에서 로그를 확인하세요. 텔레메트리가 누락된 경우 [OpenTelemetry 문제 해결][13]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/languages/
[7]: /ko/opentelemetry/setup/
[10]: /ko/tracing/trace_explorer/
[11]: /ko/metrics/explorer/
[12]: /ko/logs/explorer/
[13]: /ko/opentelemetry/troubleshooting/
[14]: /ko/opentelemetry/instrument/ddot_sdks/
[15]: /ko/opentelemetry/setup/collector_exporter/