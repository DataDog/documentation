---
aliases:
- /fr/opentelemetry/guide/metrics_mapping/
- /fr/opentelemetry/schema_semantics/metrics_mapping/
disable_sidebar: true
further_reading:
- link: /metrics/open_telemetry/otlp_metric_types
  tag: Documentation
  text: Types de métriques OTLP
- link: /opentelemetry/guide/semantic_mapping
  tag: Documentation
  text: Mappage des attributs de ressource d'OpenTelemetry vers Datadog
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Surveillance des bases de données native pour OpenTelemetry avec Datadog
title: Mappage des métriques OpenTelemetry
---
## Présentation {#overview}

Les produits et visualisations Datadog sont basés sur des métriques et des tags qui suivent des modèles de nommage spécifiques. Datadog mappe automatiquement les métriques OpenTelemetry entrantes vers le format de métrique Datadog approprié. Vous n'avez pas besoin de configurer ces mappages vous-même. Ce processus de mappage peut créer des métriques supplémentaires, mais celles-ci n'affectent pas la facturation Datadog.

<div class="alert alert-info"><strong>Vous souhaitez unifier les métriques OpenTelemetry et Datadog dans vos requêtes ?</strong> Apprenez à <a href="/metrics/open_telemetry/query_metrics">interroger les métriques Datadog et OpenTelemetry</a> depuis Metrics Query Editor.</div>

## Mappages de métriques {#metrics-mappings}

Le tableau suivant présente les mappages de métriques pour diverses intégrations. Utilisez les commandes de recherche et de filtrage pour trouver les mappages d'une intégration spécifique.

Pour plus d'informations, consultez [Intégrations OpenTelemetry][11].

{{< multifilter-search resource="_data/semantic-core/unified_semantic_core.json">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[2]: /fr/opentelemetry/otel_collector_datadog_exporter/
[3]: /fr/universal_service_monitoring/setup/
[4]: /fr/opentelemetry/guide/semantic_mapping/
[5]: https://app.datadoghq.com/infrastructure/map?fillby=avg%3Acpuutilization&groupby=availability-zone
[6]: https://app.datadoghq.com/infrastructure
[7]: /fr/opentelemetry/collector_exporter/#out-of-the-box-dashboards
[8]: /fr/tracing/trace_explorer/trace_view/?tab=hostinfo
[9]: /fr/opentelemetry/otel_collector_datadog_exporter/?tab=onahost#containers-overview-dashboard
[10]: /fr/tracing/trace_explorer/trace_view/
[11]: /fr/opentelemetry/integrations/