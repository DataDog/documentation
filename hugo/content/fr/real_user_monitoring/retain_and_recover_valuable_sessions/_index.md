---
description: Apprenez à contrôler quelles sessions RUM sont conservées, à limiter
  les volumes de rétention et à récupérer les sessions qui n'avaient pas été conservées
  initialement.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/
  tag: Documentation
  text: Mesurer la santé avec des métriques
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guide
  text: Bonnes pratiques pour les retention filter (filtre de rétention)
title: Conserver et récupérer des sessions précieuses
---
## Présentation {#overview}

RUM without Limits vous permet de contrôler quelles sessions sont conservées parmi l'ensemble de votre trafic, en utilisant des filtres de rétention et des quotas, tout en calculant des métriques sur 100 % des sessions ingérées. Managed Archive va plus loin en stockant toutes les sessions ingérées afin que vous puissiez récupérer n'importe quelle session pour une analyse ultérieure.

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

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}