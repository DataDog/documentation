---
aliases:
- /ko/opentelemetry/guide/metrics_mapping/
- /ko/opentelemetry/schema_semantics/metrics_mapping/
disable_sidebar: true
further_reading:
- link: /metrics/open_telemetry/otlp_metric_types
  tag: 설명서
  text: OTLP 메트릭 유형
- link: /opentelemetry/guide/semantic_mapping
  tag: 설명서
  text: OpenTelemetry에서 Datadog으로의 리소스 속성 매핑
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: 블로그
  text: Datadog을 사용한 OpenTelemetry 네이티브 데이터베이스 모니터링
title: OpenTelemetry 메트릭 매핑
---
## 개요 {#overview}

Datadog 제품 및 시각화는 특정 명명 패턴을 따르는 메트릭과 태그를 기반으로 구축됩니다. Datadog은 들어오는 OpenTelemetry 메트릭을 적절한 Datadog 메트릭 형식으로 자동으로 매핑합니다. 이러한 매핑을 직접 구성할 필요는 없습니다. 이 매핑 프로세스로 인해 추가 메트릭이 생성될 수 있지만, 이는 Datadog 청구에 영향을 미치지 않습니다.

<div class="alert alert-info"><strong>쿼리에서 OpenTelemetry 및 Datadog 메트릭을 통합하시겠습니까?</strong> Metrics Query Editor에서 <a href="/metrics/open_telemetry/query_metrics">Datadog 및 OpenTelemetry 메트릭 전반을 쿼리하는</a> 방법을 알아보세요.</div>

## 메트릭 매핑 {#metrics-mappings}

다음 표는 다양한 통합에 대한 메트릭 매핑을 보여줍니다. 검색 및 필터 컨트롤을 사용하여 특정 통합에 대한 매핑을 찾으세요.

자세한 내용은 [OpenTelemetry 통합][11]을 참조하세요.

{{< multifilter-search resource="_data/semantic-core/unified_semantic_core.json">}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[2]: /ko/opentelemetry/otel_collector_datadog_exporter/
[3]: /ko/universal_service_monitoring/setup/
[4]: /ko/opentelemetry/guide/semantic_mapping/
[5]: https://app.datadoghq.com/infrastructure/map?fillby=avg%3Acpuutilization&groupby=availability-zone
[6]: https://app.datadoghq.com/infrastructure
[7]: /ko/opentelemetry/collector_exporter/#out-of-the-box-dashboards
[8]: /ko/tracing/trace_explorer/trace_view/?tab=hostinfo
[9]: /ko/opentelemetry/otel_collector_datadog_exporter/?tab=onahost#containers-overview-dashboard
[10]: /ko/tracing/trace_explorer/trace_view/
[11]: /ko/opentelemetry/integrations/