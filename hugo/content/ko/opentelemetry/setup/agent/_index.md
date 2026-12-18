---
description: Datadog Agent를 사용하여 애플리케이션에서 OTLP 데이터를 수신하거나, Agent와 함께 OpenTelemetry
  Collector를 실행하세요.
further_reading:
- link: /opentelemetry/setup/otlp_ingest_in_the_agent
  tag: 설명서
  text: Agent의 OTLP 엔드포인트 설정
- link: /opentelemetry/setup/agent/collector/
  tag: 설명서
  text: Agent의 Collector 설정
- link: /opentelemetry/setup/agent/custom_components
  tag: 설명서
  text: Agent의 Collector에 구성 요소 추가
- link: /opentelemetry/migrate/ddot_collector
  tag: 설명서
  text: Agent의 컬렉터로 마이그레이션
title: Datadog Agent를 통한 OpenTelemetry 데이터 전송
---
## 개요 {#overview}

Datadog Agent를 실행 중인 경우, 이를 통해 OpenTelemetry 데이터를 보낼 수 있습니다. Agent는 Agent가 필요한 Datadog 기능(예: [{{< translate key="integration_count" >}}+ Datadog 통합][1], [Live Container Monitoring][3], [Cloud Network Monitoring][7] 및 [Universal Service Monitoring][5])을 추가합니다.

Agent는 두 가지 방식으로 OpenTelemetry 데이터를 처리합니다.

- **[Agent의 OTLP 엔드포인트](#otlp-ingest-in-the-agent)**: Agent가 애플리케이션에서 OTLP 데이터를 수신합니다.
- **[Agent의 Collector](#agents-collector)**: OpenTelemetry Collector가 별도의 프로세스로 Agent와 함께 실행되므로, 자체 파이프라인을 구성할 수 있습니다.

Agent 없이 OpenTelemetry 데이터를 보내려면 [OpenTelemetry 데이터를 Datadog으로 전송][9]을 참조하세요.

## Agent의 OTLP 엔드포인트 {#otlp-ingest-in-the-agent}

OpenTelemetry SDK로 계측된 애플리케이션은 OTLP를 통해 Datadog Agent로 텔레메트리를 보냅니다.

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="OpenTelemetry SDK로 계측된 애플리케이션은 Datadog Agent의 OTLP 엔드포인트로 OTLP를 보냅니다. Datadog Agent는 이를 Datadog으로 보냅니다." style="width:100%;" >}}

**권장 대상**: 최소한의 구성으로 파이프라인 관리 없이 OTLP를 Datadog으로 보내려는 팀.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest_in_the_agent" >}}Agent의 OTLP 엔드포인트 설정{{< /nextlink >}}
{{< /whatsnext >}}

## Agent의 Collector {#agents-collector}

Agent의 Collector는 Datadog Agent와 별도의 프로세스로 함께 실행되는 OpenTelemetry Collector입니다. 표준 OpenTelemetry Collector 구성으로 설정하세요.

Agent 없이 실행되는 DDOT Collector에 대해서는 [DDOT Collector][10]를 참조하세요.

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" >}}
Agent의 Collector에 대한 Remote Configuration은 <strong>미리 보기</strong> 상태입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

{{< img src="/opentelemetry/setup/otel-agents-collector.png" alt="OpenTelemetry SDK로 계측된 애플리케이션은 OTLP를 Agent의 Collector로 보내고, Collector는 이를 Datadog으로 보냅니다. Datadog Agent는 Agent의 Collector와 별도의 프로세스로 실행되며 자체 데이터를 Datadog으로 보냅니다." style="width:100%;" >}}

**권장 대상**: OpenTelemetry 파이프라인을 제어하거나 Datadog 외의 다른 대상으로도 OTLP를 보내려는 팀.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/agent/collector/" >}}Agent의 Collector 설정{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/agent/custom_components" >}}Agent의 Collector에 구성 요소 추가{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/migrate/ddot_collector" >}}Agent의 컬렉터로 마이그레이션{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/
[3]: /ko/containers/
[5]: /ko/universal_service_monitoring/
[7]: /ko/network_monitoring/cloud_network_monitoring/
[9]: /ko/opentelemetry/setup/
[10]: /ko/opentelemetry/setup/ddot_collector/