---
aliases:
- /fr/monitors/service_level_objectives/event/
- /fr/monitors/service_level_objectives/metric/
- /fr/service_management/service_level_objectives/metric/
description: Utiliser des métriques pour définir un objectif de niveau de service
  (SLO)
further_reading:
- link: /metrics/
  tag: Documentation
  text: Plus d'informations sur les métriques
- link: /service_level_objectives/
  tag: Documentation
  text: Présentation, configuration et calcul des SLO
- link: https://www.datadoghq.com/blog/define-and-manage-slos/
  tag: Blog
  text: Conseils à suivre pour gérer vos SLO avec Datadog
- link: https://learn.datadoghq.com/courses/getting-started-slos
  tag: Centre d'apprentissage
  text: Mise en route avec les Service Level Objectives (SLOs)
title: SLO basés sur des métriques
---
## Présentation {#overview}

Les SLO basés sur des métriques sont utiles pour les flux de données fondés sur le comptage, dans lesquels on distingue les bons événements des mauvais. Une requête de métrique utilise la somme des bons événements divisée par la somme des événements totaux au fil du temps pour calculer un indicateur de niveau de service (ou SLI). Vous pouvez utiliser n'importe quelle métrique pour créer des SLO, y compris des métriques personnalisées générées à partir de [spans APM][1], de [événements RUM][2] et de [logs][3]. Pour une présentation de la configuration et du calcul des SLO, consultez la page [Objectif de niveau de service][4].

{{< img src="service_level_objectives/metric/metric_slo_side_panel.png" alt="exemple de SLO basé sur une métrique" >}}

## Configuration {#setup}

Sur la [page d'état des SLO][5], cliquez sur {{< ui >}}\+ New SLO{{< /ui >}}. Ensuite, sélectionnez [{{< ui >}}By Count{{< /ui >}}][6].

### Définir les requêtes {#define-queries}

1. Il y a deux requêtes à définir : {{< ui >}}Sum of the good events{{< /ui >}} et {{< ui >}}Sum of the bad events{{< /ui >}}. <br>Celles-ci sont utilisées pour calculer le SLI, qui est défini comme le rapport entre les bons événements et le nombre total d'événements (bons et mauvais).<br> <div class="alert alert-danger">Les requêtes d'événements totaux correspondent à une ancienne définition des SLO. Bien que vous puissiez modifier les SLO qui utilisent des événements totaux via l'interface utilisateur et l'API, vous devez utiliser l'API pour créer une requête d'événements totaux. </div>
Vos requêtes doivent utiliser des métriques COUNT, RATE ou DISTRIBUTION avec centiles activés pour garantir que le calcul du SLO s'effectue correctement. Pour plus d'informations, consultez [Requêtes][9].
1. Utilisez le champ {{< ui >}}FROM{{< /ui >}} pour inclure ou exclure des groupes spécifiques à l'aide de tags.
1. Pour les métriques DISTRIBUTION avec centiles activés, vous devez utiliser l'agrégateur `count values...` pour spécifier un seuil numérique pour le comptage de la métrique. Cette fonctionnalité, appelée Threshold Queries, permet de compter les valeurs brutes qui correspondent à un seuil numérique afin d'obtenir les nombres d'événements utilisés au numérateur et au dénominateur. Pour plus d'informations, consultez [Threshold Queries][7].
1. Pour les métriques DISTRIBUTION avec centiles activés, vous pouvez également utiliser la liste déroulante située immédiatement à droite de l'agrégateur `count values..` pour ventiler votre SLI par groupe.
1. Pour les métriques COUNT ou RATE, vous pouvez également utiliser l'agrégateur `sum by` pour ventiler votre SLI par groupes spécifiques.

**Exemple :** Si vous suivez les codes de retour HTTP et que votre métrique inclut un tag comme `code:2xx OR code:3xx OR code:4xx OR code:5xx`. La somme des bons événements serait `sum:httpservice.hits{code:2xx} + sum:httpservice.hits{code:4xx}`. Et les événements `bad` seraient `sum:httpservice.hits{code:5xx}`.

Pourquoi `HTTP 3xx` est-il exclu ? - Il s'agit généralement de redirections qui ne doivent pas être comptabilisées pour ou contre le SLI, mais les autres codes d'erreur, hors 3xx, doivent l'être. Dans le cas `total`, vous voulez tous les types moins `HTTP 3xx` ; dans le cas `numerator`, vous voulez uniquement les codes d'état de type `OK`.

#### Regroupement multiple pour les SLI basés sur des métriques {#multi-group-for-metric-based-slis}

Les SLI basés sur des métriques vous permettent de vous concentrer sur les attributs les plus importants de vos SLI. Vous pouvez ajouter des groupes à vos SLI basés sur des métriques dans l'éditeur en utilisant des tags comme `datacenter`, `env`, `availability-zone`, `resource` ou tout autre groupe pertinent :

{{< img src="service_level_objectives/metric/good_bad_events_creation.png" alt="éditeur de SLO basés sur des métriques avec regroupement" >}}

En regroupant ces SLI, vous pouvez visualiser le statut de chaque groupe individuel, le nombre de bonnes requêtes et le budget d'erreur restant sur le panneau de détails :

{{< img src="service_level_objectives/metric/good_bad_events_status.png" alt="résultats de groupe de SLO basés sur des métriques" >}}

Par défaut, le graphique à barres affiche le nombre total de bonnes et de mauvaises requêtes pour l'ensemble du SLO. Vous pouvez limiter le graphique à barres au nombre de bonnes et de mauvaises requêtes d'un groupe individuel en cliquant sur sa ligne correspondante dans le tableau. Vous pouvez aussi afficher ou masquer le nombre de bonnes ou de mauvaises requêtes en sélectionnant l'option appropriée dans la légende située directement sous le graphique à barres.

### Définissez vos objectifs de SLO {#set-your-slo-targets}

Un objectif de SLO est composé du pourcentage cible et de la fenêtre temporelle. Lorsque vous définissez un objectif pour un SLO basé sur des métriques, le pourcentage cible indique la part des événements comptabilisés au dénominateur du SLO qui doivent être de bons événements, tandis que la fenêtre temporelle définit la période glissante pendant laquelle cet objectif est suivi.

Exemple : `99% of requests should be error-free over the past 7 days`.

Tant que le SLO reste au-dessus du pourcentage cible, son statut s'affiche en vert. Lorsque le pourcentage cible n'est pas atteint, le statut du SLO s'affiche en rouge. Vous pouvez également inclure, en option, un pourcentage d'avertissement inférieur au pourcentage cible pour indiquer quand vous approchez d'une violation de SLO. Lorsque le pourcentage d'avertissement n'est pas atteint (mais que le pourcentage cible l'est), le statut du SLO s'affiche en jaune.

**Remarque :** Jusqu'à trois décimales sont autorisées pour les objectifs de SLO basés sur des métriques. La précision affichée dans l'interface utilisateur des détails du SLO pourra aller jusqu'à `num_target_decimal_places + 1 = 4 decimal places`. La précision exacte affichée dépendra de l'ordre de grandeur des valeurs dans votre requête de dénominateur. Plus l'ordre de grandeur du dénominateur est élevé, plus la précision pouvant être affichée est élevée, jusqu'à la limite de quatre décimales.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/fr/tracing/generate_metrics/
[2]: https://docs.datadoghq.com/fr/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[3]: https://docs.datadoghq.com/fr/logs/log_configuration/logs_to_metrics/#overview
[4]: /fr/service_level_objectives
[5]: https://app.datadoghq.com/slo
[6]: https://app.datadoghq.com/slo/new/metric
[7]: /fr/metrics/distributions/#threshold-queries
[8]: /fr/service_level_objectives/monitor/
[9]: https://docs.datadoghq.com/fr/dashboards/querying/#advanced-graphing