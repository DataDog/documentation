---
description: Aprenda a controlar qué sesiones de RUM se conservan, limitar los volúmenes
  de retención y recuperar sesiones que no se conservaron originalmente.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/
  tag: Documentación
  text: Mida la salud con métricas
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guía
  text: Prácticas recomendadas para filtros de retención
title: Conserve y recupere sesiones valiosas
---
## Descripción general {#overview}

RUM without Limits le permite controlar qué sesiones se conservan de todo su tráfico, mediante el uso de filtros de retención y cuotas, mientras sigue calculando métricas sobre el 100% de las sesiones ingeridas. Managed Archive amplía esto aún más al almacenar todas las sesiones ingeridas para que pueda recuperar cualquier sesión para su investigación posterior.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/" >}}
    <h3>Configure Retention Filters</h3>
    Choose which sessions Datadog retains.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/" >}}
    <h3>Control Volumes with Quotas</h3>
    Cap the number of sessions retained per day.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/recover_sessions_from_managed_archives/" >}}
    <h3>Recover Sessions from Managed Archive</h3>
    Store all ingested sessions and recover specific sessions when needed.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}