---
aliases:
- /fr/tracing/trace_search_and_analytics/request_flow_map
- /fr/tracing/trace_explorer/request_flow_map/
description: Affichez les spans sous forme de liste ou agrégez-les en séries temporelles,
  en top lists et plus encore.
further_reading:
- link: tracing/trace_explorer/
  tag: Documentation
  text: Trace Explorer
- link: https://www.datadoghq.com/blog/apm-request-flow-map-datadog
  tag: Blog
  text: En savoir plus sur les cartes de flux de requêtes
title: Visualisations de spans
---
## Présentation {#overview}

Les visualisations définissent la manière dont les données de span interrogées sont affichées. Sélectionnez les visualisations pertinentes pour faire ressortir des informations utiles, sous forme de **liste** pour les événements individuels, ou de **séries temporelles** ou de **top lists** pour les agrégats. 

## Vue liste {#list-view}

La vue liste affiche une liste de spans qui correspondent au contexte sélectionné, défini par le filtre de la [requête de la barre de recherche][1] et une [plage temporelle][2].

Dans le tableau, choisissez les informations d'intérêt à afficher sous forme de colonnes. Gérez les colonnes de l'une des deux manières suivantes :

- en interagissant avec la ligne d'en-tête du tableau pour **trier**, **réorganiser** ou **supprimer** des colonnes.
- en sélectionnant une facette dans le panneau des facettes à gauche, ou dans le panneau latéral de la trace après avoir cliqué sur un span spécifique, pour **ajouter** une colonne correspondant à un champ. Vous pouvez également ajouter des colonnes à l'aide du bouton {{< ui >}}Options{{< /ui >}}.

{{< img src="tracing/trace_explorer/visualize/list_view_table_controls.mp4" alt="Configuration du tableau d'affichage" video=true style="width:80%;">}}

Le tri par défaut des spans dans la visualisation sous forme de liste est basé sur l'horodatage, avec les spans les plus récents en haut. Pour afficher en premier les spans ayant la valeur la plus basse ou la plus élevée pour une mesure, ou pour trier vos spans par ordre lexicographique selon la valeur d'un tag, spécifiez cette colonne comme colonne {{< ui >}}by{{< /ui >}}.


La configuration des colonnes est stockée avec d'autres éléments de votre contexte de dépannage dans les vues enregistrées.

Le `Latency Breakdown` de la trace peut être manquant pour certains spans si la trace est mal formée ou incomplète. Par exemple, les échantillonneurs d'erreurs et de traces rares capturent des portions de traces, sans garantie de capturer la trace complète. Dans ce cas, les données sont omises pour éviter d'afficher des informations de latence incohérentes ou trompeuses qui n'auraient de sens que si la trace était complète.

Lorsque la requête est filtrée sur les spans d'erreur, sélectionnez l'option {{< ui >}}Group into Issues{{< /ui >}} pour visualiser une liste de problèmes de [Error Tracking][5] au lieu de spans d'erreur individuels. Cliquez sur n'importe quel problème dans la liste des problèmes pour ouvrir le panneau des problèmes et accéder à des informations supplémentaires sur ce groupe d'erreurs.

{{< img src="tracing/trace_explorer/visualize/trace_explorer_issue_grouping.png" alt="Regroupement des problèmes d'Error Tracking" style="width:100%;">}}

Depuis les détails du problème, cliquez sur `See all errors` pour afficher les spans d'erreur individuels regroupés sous ce problème.

**Remarque** : repassez au regroupement `Errors` pour afficher les erreurs individuelles, y compris les erreurs sans empreinte, c'est-à-dire les erreurs sans problème associé.

## Série temporelle {#timeseries}

Utilisez les séries temporelles pour visualiser l'évolution d'une [mesure][3] (ou du nombre de valeurs distinctes d'un tag) sur une période donnée et, éventuellement, répartir les données selon trois tags au maximum (regroupement).

**Remarque** : [Live Explorer][4] (15 minutes) permet de regrouper par une seule dimension.

Les vues agrégées utilisent des options de requête supplémentaires pour définir la **dimension de tag mesurée**, les dimensions selon lesquelles **regrouper** la requête et la **période d'agrégation**. Par exemple :

1. Choisissez d'afficher la mesure `Duration`.

   {{< img src="tracing/trace_explorer/visualize/group_by_measured_dimension.png" alt="Dimension mesurée" style="width:100%;">}}

2. Sélectionnez la fonction d'agrégation pour la mesure `Duration`. La sélection d'une mesure vous permet de choisir la fonction d'agrégation, tandis que la sélection d'un attribut qualitatif affiche le nombre de valeurs distinctes.

   {{< img src="tracing/trace_explorer/visualize/group_by_aggregation_function.png" alt="Fonction d'agrégation" style="width:100%;">}}

3. Regroupez la requête par dimension, par exemple `Resource`.

   {{< img src="tracing/trace_explorer/visualize/group_by_dimension.png" alt="Dimension de répartition" style="width:100%;">}}

4. Choisissez le nombre de valeurs les plus élevées ou les plus faibles à afficher pour le tag sélectionné.

    {{< img src="tracing/trace_explorer/visualize/group_by_top_bottom.png" alt="X valeurs les plus élevées ou les plus faibles" style="width:100%;">}}

5. Choisissez la période de cumul, par exemple `10min`.

    {{< img src="tracing/trace_explorer/visualize/group_by_rollup_period.png" alt="Période de cumul" style="width:100%;">}}

La vue en séries temporelles suivante de Trace Explorer montre l'évolution des dix noms de ressources du service `shopist-web-ui` présentant les valeurs les plus élevées selon le 95e percentile de `Duration` au cours des quatre dernières heures :

{{< img src="tracing/trace_explorer/visualize/timeseries_view.png" alt="Vue séries temporelles" style="width:100%;">}}

Choisissez des options d'affichage supplémentaires pour les séries temporelles : le {{< ui >}}roll-up interval{{< /ui >}}, si vous affichez les résultats sous forme de {{< ui >}}bars{{< /ui >}} (recommandé pour les comptages et les comptages de valeurs distinctes), {{< ui >}}lines{{< /ui >}} (recommandé pour les agrégations statistiques) ou {{< ui >}}areas{{< /ui >}}, et le {{< ui >}}colorset{{< /ui >}}.

## Top list {#top-list}

Utilisez une top list pour visualiser un nombre de spans, un nombre de valeurs distinctes d'un tag ou une mesure répartie selon une dimension de tag.

Par exemple, la top list suivante affiche les dix principaux clients du site Web ayant rencontré une erreur lors du paiement au cours des dernières 24 heures, en fonction du nombre de spans.

{{< img src="tracing/trace_explorer/visualize/top_list_view.png" alt="Vue top list" style="width:100%;">}}

## Tableau {#table}

Utilisez un tableau pour visualiser les valeurs les plus élevées issues de trois combinaisons de dimensions au maximum, selon une mesure choisie ou un nombre de spans.

**Remarque** : une visualisation sous forme de tableau regroupée par une seule dimension est identique à une top list, mais avec un affichage différent.

Le tableau suivant affiche le nombre de spans d'erreur par `Env`, `Service` et `Error type`.

{{< img src="tracing/trace_explorer/visualize/table_view.png" alt="Vue tableau" style="width:100%;">}}

## Carte de flux de requêtes {#request-flow-map}

Les [cartes de flux de requêtes][6] combinent les fonctionnalités de [carte de service][7] et d'[exploration en temps réel][8] d'APM pour illustrer les chemins de requête à travers votre pile. Définissez le périmètre de vos traces à l'aide de n'importe quelle combinaison de tags et générez une carte dynamique qui représente le flux de requêtes entre tous les services.

{{< img src="tracing/live_search_and_analytics/request_flow_map/Overview.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Carte de flux de requêtes montrant le flux de requêtes entre les services, ainsi que les temps de requête et les taux d'erreur" >}}

Par exemple, vous pouvez utiliser les cartes de flux de requêtes pour identifier les services à fort trafic ou suivre le nombre d'appels à la base de données générés par une requête vers un endpoint spécifique. Si vous utilisez des [déploiements fantômes][9] ou des indicateurs de fonctionnalité définis comme tags de span personnalisés, vous pouvez utiliser les cartes de flux de requêtes pour comparer les latences de requête entre les requêtes et anticiper l'impact des modifications de code sur les performances. 

### Navigation dans la carte de flux de requêtes {#navigating-the-request-flow-map}

- Survolez l'arête qui relie deux services pour voir les métriques des requêtes, des erreurs et des latences entre ces services. **Remarque** : les arêtes mises en surbrillance représentent les connexions à plus haut débit ou les chemins les plus courants.

- Cliquez sur {{< ui >}}Export{{< /ui >}} pour enregistrer une image PNG de la carte de flux de requêtes actuelle. Utilisez cette fonctionnalité pour générer un diagramme d'architecture en temps réel ou un diagramme dont le périmètre est limité à un flux utilisateur spécifique.

- Cliquez sur n'importe quel service sur la carte pour afficher les métriques de santé, de performance, d'infrastructure et d'exécution pour ce service.

{{< img src="tracing/live_search_and_analytics/request_flow_map/ServicePanel.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Panneau latéral de la carte de flux de requêtes avec les métriques et les métadonnées du service sélectionné" >}}

- La carte sélectionne automatiquement une disposition appropriée en fonction du nombre de services présents. Cliquez sur {{< ui >}}Cluster{{< /ui >}} ou {{< ui >}}Flow{{< /ui >}} pour basculer entre les dispositions.

- Les applications RUM sont représentées sur la carte de flux de requêtes si vous avez [associé RUM aux traces][10].

{{< img src="tracing/live_search_and_analytics/request_flow_map/RUMService.mp4" alt="Une vidéo montrant comment accéder aux détails d'un service d'une application RUM sur la carte de flux de requêtes" video=true style="width:100%;">}}


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_explorer/query_syntax/#search-syntax
[2]: /fr/tracing/trace_explorer/query_syntax/#time-range
[3]: /fr/tracing/trace_explorer/facets/#quantitative-facets-measures
[4]: /fr/tracing/trace_explorer/?tab=timeseriesview#live-search-for-15-minutes
[5]: /fr/tracing/error_tracking/
[6]: https://app.datadoghq.com/apm/flow-map
[7]: /fr/tracing/services/services_map/
[8]: /fr/tracing/trace_explorer/
[9]: /fr/tracing/services/deployment_tracking/#shadow-deploys
[10]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser