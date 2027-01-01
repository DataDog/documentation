---
aliases:
- /fr/observability_pipelines/monitoring/
description: Apprenez à suivre le statut des pipelines, des Workers et des composants
  grâce à des graphiques d'état et des monitors prêts à l'emploi.
disable_toc: false
further_reading:
- link: observability_pipelines/set_up_pipelines
  tag: Documentation
  text: Configurez un pipeline
- link: /monitors/types/metric/
  tag: Documentation
  text: Configurez un monitor de métriques
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: Documentation
  text: Métriques d'utilisation d'Observability Pipelines
- link: https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/
  tag: Blog
  text: Acheminer les données OTel des applications IA vers ClickHouse et Datadog
    à l'aide d'Observability Pipelines
title: Surveillance des Pipelines
---
## Présentation {#overview}

Un pipeline se compose de composants qui collectent, traitent et acheminent vos données d'observabilité. Vous pouvez suivre le statut de vos pipelines et composants de la manière suivante :

- Visualisez les graphiques d'état de vos [pipelines](#view-the-status-of-your-pipelines), [Workers](#view-the-status-of-your-workers) et [composants](#view-the-status-of-your-pipeline-components) (sources, processeurs et destinations).
- Activez des [moniteurs prêts à l'emploi](#enable-out-of-the-box-monitors) qui vous alertent si :
    - Un Observability Pipelines Worker présente une utilisation élevée du processeur ou de la mémoire.
    - Un composant émet des erreurs ou perd des données.
    - Le tampon d'une destination perd des données ou se remplit, ou une destination reçoit des erreurs HTTP.
    - Un quota ou la limite du compartiment de quota du pipeline est presque atteint.
    - Le processeur Spike Protection détecte un pic ou est proche de sa limite de groupe de logs.
- Créez vos propres dashboards, notebooks et monitors avec les [métriques Observability Pipelines][5] disponibles.

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipelines_list.png" alt="La page de liste Pipelines affichant le statut, les événements/s et les octets/s pour chaque pipeline." style="width:100%;" >}}

## Visualisez le statut de vos pipelines {#view-the-status-of-your-pipelines}

1. Accédez à [Observability Pipelines][1] pour voir combien d'événements ou d'octets vos pipelines reçoivent et envoient. Les métriques {{< ui >}}events/s{{< /ui >}} et {{< ui >}}bytes/s{{< /ui >}} affichées sur cette page sont basées sur une moyenne sur 15 minutes.
1. Sélectionnez un pipeline.
1. Cliquez sur l'onglet {{< ui >}}Health{{< /ui >}} pour voir les détails concernant le pipeline et ses composants. Vous pouvez visualiser des graphiques de :
    - Dans quelle mesure chaque composant est utilisé, et le nombre total d'événements que le composant reçoit et envoie.
    - Le nombre de requêtes effectuées vers des destinations, et le nombre d'erreurs rencontrées par ces requêtes.
    - Combien d'événements sont intentionnellement et involontairement abandonnés.
    - Toute modification du nombre de requêtes et d'erreurs pour chaque composant au cours de la semaine précédente.

Vous pouvez exporter un graphique d'état vers un dashboard, un notebook ou un monitor. Le graphique exporté vous montre que la métrique est regroupée par les tags spécifiques du pipeline et du composant.

## Voir le statut de vos Workers {#view-the-status-of-your-workers}

Pour voir les graphiques de l'utilisation des ressources et des données envoyées via les Workers Observability Pipelines :

1. Accédez à [Observability Pipelines][1].
1. Sélectionnez un pipeline.
1. Cliquez sur l'onglet {{< ui >}}Workers{{< /ui >}} pour voir l'utilisation de la mémoire et du processeur, les statistiques de trafic et les éventuelles erreurs des Workers.
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/workers_tab.png" alt="L'onglet Workers affichant l'utilisation de la mémoire, l'utilisation du processeur, les événements/s, les octets/s et les erreurs pour chaque Worker." style="width:100%;" >}}
1. Cliquez sur l'onglet {{< ui >}}Latest Deployment & Setup{{< /ui >}} pour voir le statut de déploiement de vos Workers.
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/worker_deployment_status.png" alt="L'onglet « Latest Deployment and Setup » affiche un statut déployé pour chaque Worker." style="width:100%;" >}}

## Voir le statut des composants de votre pipeline {#view-the-status-of-your-pipeline-components}

Pour afficher les métriques d'une source, d'un processeur ou d'une destination :

1. Accédez à [Observability Pipelines][1].
1. Sélectionnez un pipeline.
1. Cliquez sur la roue dentée à côté du nom de la source, du processeur ou de la destination, puis sélectionnez {{< ui >}}View details{{< /ui >}}. L'onglet {{< ui >}}Metrics{{< /ui >}} du panneau latéral affiche des graphiques de santé pour le composant que vous avez sélectionné.
1. Pour copier l'ID du composant, cliquez sur l'icône de copie à côté du nom du composant en haut du panneau latéral. Utilisez l'ID avec le tag `component_id` pour filtrer ou regrouper les [métriques d'Observability Pipelines][5] pour ce composant.
1. Si vous souhaitez exporter un graphique vers un [incident][2], un [dashboard][3] ou un [notebook][4], cliquez sur l'icône d'exportation sur le graphique. Le graphique exporté montre que la métrique est regroupée par les tags spécifiques du pipeline et du composant.

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipeline_health_graphs.png" alt="Graphiques d'état affichant les événements entrants et sortants, les octets entrants et sortants, les erreurs, les données abandonnées, l'utilisation et les événements de tampon pour un pipeline." style="width:35%;" >}}

## Activez des moniteurs prêts à l'emploi {#enable-out-of-the-box-monitors}

Pour afficher et activer les moniteurs prêts à l'emploi :

1. Accédez à [Observability Pipelines][1].
1. Cliquez sur {{< ui >}}Enable monitors{{< /ui >}} dans la colonne {{< ui >}}Monitors{{< /ui >}} pour votre pipeline.
1. Cliquez sur {{< ui >}}Start{{< /ui >}} pour configurer un monitor pour l'un des cas d'utilisation suggérés.<br>
    La nouvelle page de monitor de métriques est configurée en fonction du cas d'utilisation que vous avez sélectionné. Vous pouvez mettre à jour la configuration pour la personnaliser davantage. Consultez la [documentation du monitor de métriques][3] pour plus d'informations.

### Moniteurs disponibles {#available-monitors}

Les moniteurs prêts à l'emploi suivants sont disponibles pour chaque pipeline. Les conditions correspondent aux paramètres par défaut, que vous pouvez modifier lors de la création du moniteur.

Tampon(s) perdant des données
: **Condition d'alerte**: Le tampon d'une destination perd un ou plusieurs événements au cours des 15 dernières minutes.
: **Métriques**: `pipelines.buffer_discarded_events_total`

Composant(s) perdant des données
: **Condition d'alerte**: Un composant perd involontairement un ou plusieurs événements en 15 minutes.
: **Métriques**: `pipelines.component_discarded_events_total`

Composant(s) produisant des erreurs
: **Condition d'alerte**: Un composant émet une ou plusieurs erreurs en 15 minutes.
: **Métriques**: `pipelines.component_errors_total`

Remplissage du tampon disque d'une destination
: **Condition d'alerte**: L'utilisation du tampon disque d'une destination est supérieure à 90 % de sa capacité au cours des 15 dernières minutes. Avertit à 80 %.
: **Métriques**: `pipelines.buffer_size_bytes`, `pipelines.buffer_max_size_bytes`

Réception d'erreurs HTTP par une destination
: **Condition d'alerte**: Plus de 10 % des requêtes HTTP d'une destination échouent sur 15 minutes.
: **Métriques**: `pipelines.http_client_responses_total`, `pipelines.http_client_errors_total`

Utilisation du quota
: **Condition d'alerte**: Un quota individuel dépasse 90 % de sa limite en 15 minutes. Avertit à 80 %.
: **Métriques** : `pipelines.quota_fill`

Quotas
: **Condition d'alerte** : Le pipeline utilise plus de 90 % de ses compartiments de quota disponibles en 15 minutes. Avertit à 80 %.
: **Métriques** : `pipelines.quotas_usage`

Utilisation des compartiments de Spike Protection (Preview)
: **Condition d'alerte** : Le pipeline utilise plus de 90 % de ses compartiments de groupe de logs disponibles en 15 minutes. Avertit à 80 %.
: **Métriques** : `pipelines.spike_protection_buckets_usage`

Déclenchement de Spike Protection (Preview)
: **Condition d'alerte** : Le processeur Spike Protection reçoit un ou plusieurs événements d'un groupe de logs connaissant un pic d'activité en 5 minutes.
: **Métriques** : `pipelines.spike_protection_triggered_events_total`

Utilisation élevée du processeur par le Worker
: **Condition d'alerte** : L'utilisation moyenne du processeur d'un Worker est supérieure à 85 % de ses cœurs alloués sur 15 minutes.
: **Métriques** : `pipelines.cpu_usage_seconds_total`, `pipelines.cpu_max_cores`

Utilisation élevée de la mémoire par le Worker
: **Condition d'alerte** : L'utilisation moyenne de la mémoire d'un Worker est supérieure à 85 % de sa limite de mémoire sur 15 minutes.
: **Métriques** : `pipelines.resident_memory_used_bytes`, `pipelines.memory_max_bytes`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com//observability-pipelines/
[2]: /fr/incident_response/incident_management/
[3]: /fr/monitors/types/metric/
[4]: /fr/notebooks/
[5]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/