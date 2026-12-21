---
aliases:
- /fr/security/cloud_siem/security_operational_metrics
disable_toc: false
further_reading:
- link: security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: Documentation
  text: Examiner les Cloud SIEM Security Signals
- link: getting_started/dashboards
  tag: Documentation
  text: Bien démarrer avec dashboards
- link: getting_started/monitors
  tag: Documentation
  text: Bien démarrer avec monitors
- link: metrics/summary/
  tag: Documentation
  text: En savoir plus sur le Metrics Catalog
title: Métriques opérationnelles de sécurité
---
## Présentation {#overview}

Cloud SIEM fournit des métriques opérationnelles de sécurité pour vous aider à évaluer l'efficacité de votre équipe dans la prise en charge et la résolution des menaces de sécurité qui pèsent sur vos environnements cloud. Ces métriques sont affichées dans le [dashboard Cloud SIEM][1] prêt à l'emploi et sont envoyées dans les [rapports de synthèse hebdomadaires][2] Cloud SIEM. Vous pouvez également créer des dashboards et des moniteurs pour ces métriques.

{{< img src="security/security_monitoring/secops_metrics.png" alt="La section des métriques opérationnelles de sécurité du dashboard Cloud SIEM Overview" style="width:100%;" >}}

## Métriques opérationnelles {#operational-metrics}

`datadog.security.siem_signal.time_to_detect`
: **Nom**: Time to Detect (TTD)
: **Description**: Le temps (en secondes) entre le déclenchement d'un log correspondant et la génération d'un signal.
: **Type de métrique**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_acknowledge`
: **Nom**: Time to Acknowledge (TTA)
: **Description**: Le temps (en secondes) entre le déclenchement d'un signal et le début de l'investigation sur ce signal.
: **Type de métrique**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_investigate`
: **Nom** : Time to Investigate (TTI)
: **Description** : Le temps (en secondes) entre le début de l'investigation sur le signal et l'archivage de ce signal.
: **Type de métrique** : [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_resolve`
: **Nom** : Time to Resolve (TTR)
: **Description** : Le temps (en secondes) nécessaire pour archiver un signal à partir du moment où vous êtes informé de la détection pour la première fois.
: **Type de métrique** : [DISTRIBUTION][3]

## Comment les métriques sont calculées {#how-the-metrics-are-calculated}

Les métriques TTD, TTA et TTR sont calculées en fonction de ces horodatages :

1. L'horodatage (`T0`) du log qui déclenche un signal de sécurité.
1. L'horodatage (`T1`) du moment où le signal est généré.
1. L'horodatage (`T2`) du moment où le statut du signal passe à `under_review`.
1. L'horodatage (`T3`) du moment où le statut du signal passe à `archived`.

| Métrique                                                                          | Comment la métrique est calculée |
|---------------------------------------------------------------------------------|------------------------------|
| Time to Detect (TTD)<br>`datadog.security.siem_signal.time_to_detect`           | `T1 - T0`                    |
| Time to Acknowledge (TTA)<br>`datadog.security.siem_signal.time_to_acknowledge` | `T2 - T1`                    |
| Time to Investigate (TTI)<br>`datadog.security.siem_signal.time_to_investigate` | `T3 - T2`                    |
| Time to Resolve (TTR)<br>`datadog.security.siem_signal.time_to_resolve`         | `T3 - T1`                    |

## Explorer, visualiser et surveiller les métriques {#explore-visualize-and-monitor-the-metrics}

Utilisez le [Metrics Catalog][3] pour consulter les métadonnées et les tags des métriques opérationnelles. Vous pouvez également voir quels dashboards, notebooks, monitors et SLOs utilisent ces métriques.

Utilisez des tags pour filtrer les métriques par équipes, sources et environnements spécifiques. Vous pouvez ensuite créer des [dashboards][5] pour ces métriques afin de visualiser les données ou créer des [moniteurs][6] pour vous alerter si les métriques dépassent un seuil spécifié.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30378/cloud-siem-overview
[2]: https://app.datadoghq.com/security/configuration/reports
[3]: /fr/metrics/types/?tab=distribution#metric-types
[4]: https://app.datadoghq.com/metric/catalog?filter=datadog.security.siem&window=604800
[5]: /fr/getting_started/dashboards/
[6]: /fr/getting_started/monitors/