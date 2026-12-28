---
description: Aprenda cómo RUM calcula métricas sobre todo su tráfico y cómo usarlas
  para monitorear el estado de sus aplicaciones frontend.
further_reading:
- link: /real_user_monitoring/enrich_rum_data/
  tag: Documentación
  text: Enriquecer datos de RUM
title: Medir el estado con métricas
---
## Descripción general {#overview}

RUM calcula métricas sobre el 100% de su tráfico ingerido, incluso cuando solo conserva un subconjunto de sesiones con filtros de retención. Use estas métricas para realizar un seguimiento del estado de sus aplicaciones frontend a lo largo del tiempo:

- [Cree paneles][1] para generar visualizaciones basadas en sus métricas de RUM.
- [Configure monitores][2] para recibir alertas cuando las métricas superen los umbrales.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/" >}}
    <h3>Out-of-the-Box Metrics</h3>
    Use the metrics Datadog automatically computes for every RUM application.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/" >}}
    <h3>Create Custom Metrics</h3>
    Create custom metrics from your RUM events.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/administer_and_extend_rum/dashboards/
[2]: /es/monitors/types/real_user_monitoring/