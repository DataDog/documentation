---
aliases:
- /fr/real_user_monitoring/explorer/watchdog_insights/
description: Apprenez à enquêter sur les problèmes dans vos applications RUM avec
  Watchdog Insights.
further_reading:
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: Blog
  text: Surveiller les Core Web Vitals avec RUM
- link: https://www.datadoghq.com/blog/datadog-mobile-rum/
  tag: Blog
  text: Améliorer l'expérience utilisateur sur mobile avec Datadog Mobile RUM
- link: /watchdog/insights
  tag: Documentation
  text: En savoir plus sur Watchdog Insights
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Apprendre à effectuer des recherches dans le RUM Explorer
title: Watchdog Insights pour RUM
---
## Présentation {#overview}

Datadog Real User Monitoring (RUM) propose Watchdog Insights pour vous aider à trouver la cause profonde des problèmes grâce à des informations contextuelles dans le RUM Explorer. Watchdog Insights complète votre expertise et votre intuition en signalant des singularités et des goulots d'étranglement potentiels qui affectent les performances pour un sous-ensemble d'utilisateurs. 

Pour plus d'informations, consultez [Watchdog Insights][1].

## Explorer les insights collectés {#explore-collected-insights}

La bannière rose Watchdog Insights apparaît dans le [RUM Explorer][2] et affiche des insights sur la requête de recherche sur une période donnée. Cet exemple montre comment Watchdog Insights met en évidence les problèmes dans une instance déployée de l'application `view.url_host:www.shopist.io`, qui ont entraîné un certain nombre d'erreurs sur une période donnée (par exemple, au cours des dernières 24 heures).

{{< img src="real_user_monitoring/explorer/watchdog_insights/overview.png" alt="Cartes de la bannière Watchdog Insights dans le RUM Explorer" style="width:100%;" >}}

Cliquez sur une [erreur](#error-outliers) ou une [singularité de latence](#latency-outliers) pour interagir avec les visualisations intégrées au panneau latéral et trouver des vues dans la liste des événements affectés. Cliquez sur {{< ui >}}View all{{< /ui >}} pour afficher toutes les singularités d'erreur non résolues dans un panneau latéral. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_m_card-3.png" alt="Carte de la bannière des singularités d'erreur et affichage des cartes du panneau latéral dans le RUM Explorer" style="width:100%;" >}}

Survolez une carte de la bannière et cliquez sur {{< ui >}}Filter on Insight{{< /ui >}} pour ajouter à votre requête de recherche le comportement anormal mis en évidence par cet insight. Par exemple, vous pouvez vous concentrer sur un chemin de vue particulier ou un continent spécifique comme `North America`. 

Cliquez sur {{< ui >}}View in Analytics{{< /ui >}} pour définir automatiquement les formules {{< ui >}}Group into fields{{< /ui >}} et sélectionner le type {{< ui >}}Visualize as{{< /ui >}} sous la requête de recherche afin de refléter la singularité présentée sur la carte. Par exemple, vous pouvez créer un graphique de série temporelle montrant un taux d'erreur anormalement élevé sur un test Synthetic en utilisant `synthetics.test_id` dans une formule de recherche, puis l'exporter vers un monitor ou un dashboard.

## Singularités d'erreur {#error-outliers}

Les singularités d'erreur affichent des champs tels que des [tags ou attributs à facettes][3] qui contiennent des caractéristiques d'erreurs correspondant à la requête de recherche actuelle. Les paires `key:value` statistiquement surreprésentées parmi les erreurs peuvent fournir des indices sur la cause profonde des problèmes. Des exemples typiques de singularités d'erreur incluent `env:staging`, `version:1234` et `browser.name:Chrome`.

Dans la vue {{< ui >}}banner card{{< /ui >}}, vous pouvez voir :

* Le nom du champ
* La proportion du total des erreurs et des événements RUM globaux auxquels le champ contribue
* Tags associés

Dans le {{< ui >}}full side panel{{< /ui >}}, vous pouvez voir un graphique de série temporelle concernant le nombre total d'erreurs RUM avec le champ, ainsi que des graphiques en secteurs d'impact et une liste d'événements RUM qui contiennent le champ.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="Panneau latéral complet des singularités d'erreur" style="width:100%;" >}}

## Singularités de latence {#latency-outliers}

Les singularités de latence affichent des champs tels que des [tags ou attributs à facettes][3] qui sont associés à des goulots d'étranglement de performance correspondant à la requête de recherche actuelle. Les paires `key:value` présentant des performances inférieures à la ligne de base peuvent fournir des indices sur les goulots d'étranglement de performance parmi un sous-ensemble d'utilisateurs réels.

Les singularités de latence sont calculées pour les [Core Web Vitals][4] tels que le First Contentful Paint, le First Input Delay, le Cumulative Layout Shift et le [temps de chargement][5]. Pour plus d'informations, consultez [Monitoring Page Performance][4].

Dans la vue {{< ui >}}banner card{{< /ui >}}, vous pouvez voir :

* Le nom du champ
* La valeur de télémétrie de performance contenant le champ et la ligne de base pour le reste des données

Dans le {{< ui >}}full side panel{{< /ui >}}, vous pouvez voir un graphique de série temporelle concernant la télémétrie de performance avec un axe X par incréments de `p50`, `p75`, `p99` et `max`, ainsi qu'une liste d'événements RUM qui contiennent le champ. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="Vue du panneau latéral complet des singularités de latence" style="width:100%;" >}}

Vous pouvez commencer votre enquête sur la cause profonde d'un problème de performance dans ce graphique de série temporelle.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/watchdog/insights/
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[4]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[5]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time