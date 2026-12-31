---
aliases:
- /es/opentelemetry/guide/metrics_mapping/
- /es/opentelemetry/schema_semantics/metrics_mapping/
disable_sidebar: true
further_reading:
- link: /metrics/open_telemetry/otlp_metric_types
  tag: Documentación
  text: Tipos de métricas OTLP
- link: /opentelemetry/guide/semantic_mapping
  tag: Documentación
  text: Mapeo de atributos de recursos de OpenTelemetry a Datadog
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Monitoreo de bases de datos nativo de OpenTelemetry con Datadog
title: Asignación de métricas de OpenTelemetry
---
## Descripción general {#overview}

Los productos y visualizaciones de Datadog se basan en métricas y etiquetas que siguen patrones de nomenclatura específicos. Datadog asigna automáticamente las métricas entrantes de OpenTelemetry al formato de métrica de Datadog adecuado. No necesita configurar estos mapeos usted mismo. Este proceso de mapeo puede crear métricas adicionales, pero estas no afectan la facturación de Datadog.

<div class="alert alert-info"><strong>¿Desea unificar las métricas de OpenTelemetry y Datadog en sus consultas?</strong> Aprenda a <a href="/metrics/open_telemetry/query_metrics">realizar consultas sobre métricas de Datadog y OpenTelemetry</a> desde Metrics Query Editor.</div>

## Mapeos de métricas {#metrics-mappings}

La siguiente tabla muestra los mapeos de métricas para varias integraciones. Utilice los controles de búsqueda y filtro para encontrar los mapeos de una integración específica.

Para obtener más información, consulte [Integraciones de OpenTelemetry][11].

{{< multifilter-search resource="_data/semantic-core/unified_semantic_core.json">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[2]: /es/opentelemetry/otel_collector_datadog_exporter/
[3]: /es/universal_service_monitoring/setup/
[4]: /es/opentelemetry/guide/semantic_mapping/
[5]: https://app.datadoghq.com/infrastructure/map?fillby=avg%3Acpuutilization&groupby=availability-zone
[6]: https://app.datadoghq.com/infrastructure
[7]: /es/opentelemetry/collector_exporter/#out-of-the-box-dashboards
[8]: /es/tracing/trace_explorer/trace_view/?tab=hostinfo
[9]: /es/opentelemetry/otel_collector_datadog_exporter/?tab=onahost#containers-overview-dashboard
[10]: /es/tracing/trace_explorer/trace_view/
[11]: /es/opentelemetry/integrations/