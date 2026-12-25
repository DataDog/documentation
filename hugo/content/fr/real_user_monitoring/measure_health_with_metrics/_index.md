---
description: Découvrez comment RUM calcule des métriques sur l'ensemble de votre trafic
  et comment les utiliser pour surveiller la santé de vos applications frontend.
further_reading:
- link: /real_user_monitoring/enrich_rum_data/
  tag: Documentation
  text: Enrichir les données RUM
title: Mesurer la santé avec des métriques
---
## Présentation {#overview}

RUM calcule des métriques sur 100 % de votre trafic ingéré, même lorsque vous ne conservez qu'un sous-ensemble de sessions avec des filtres de rétention. Utilisez ces métriques pour suivre la santé de vos applications frontend au fil du temps :

- [Créez des dashboards][1] pour générer des visualisations basées sur vos métriques RUM.
- [Configurez des moniteurs][2] pour recevoir une alerte lorsque les métriques franchissent des seuils.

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

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/administer_and_extend_rum/dashboards/
[2]: /fr/monitors/types/real_user_monitoring/