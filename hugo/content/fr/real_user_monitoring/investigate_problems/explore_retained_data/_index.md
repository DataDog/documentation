---
aliases:
- /fr/real_user_monitoring/explorer/
- /fr/real_user_monitoring/rum_explorer
description: Explorez et analysez les données RUM pour étudier les problèmes de performance,
  parcourir les sessions utilisateur et résoudre les erreurs d'application.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: En savoir plus sur la recherche dans le RUM Explorer
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: Blog
  text: Surveiller les Core Web Vitals avec RUM
- link: https://www.datadoghq.com/blog/modern-frontend-monitoring/
  tag: Blog
  text: Commencer à surveiller les applications monopages
- link: https://www.datadoghq.com/blog/rum-apm-retention-filters
  tag: Blog
  text: Unifiez et corrélez les données frontend et backend avec des filtres de rétention
title: Explorer les données conservées
---
## Présentation {#overview}

Le [Real User Monitoring (RUM) Explorer][1] vous permet d'examiner les données collectées à partir de vos applications ainsi que des informations granulaires sur vos événements RUM.

Vous pouvez effectuer les opérations suivantes :

- Parcourez les sessions utilisateur, en passant notamment d'une session à l'autre pour un même utilisateur grâce à la [continuité de session][2]
- Étudiez les problèmes de performance affectant les vues, les ressources ou les actions
- Diagnostiquez les erreurs d'application et les tâches longues

{{< img src="real_user_monitoring/explorer/rum-explorer-2.png" alt="RUM Explorer" style="width:95%;" >}}

## Afficher par application {#view-by-application}

Utilisez le sélecteur d'application dans la barre de navigation supérieure pour sélectionner et afficher toutes les données RUM d'une application spécifique.

{{< img src="real_user_monitoring/explorer/application-selector-2.png" alt="Cliquez sur le sélecteur d'application pour afficher toutes les données RUM d'une application spécifique" style="width:95%;" >}}

## Rechercher et filtrer {#search-and-filter}

Recherchez et filtrez vos événements RUM en saisissant du texte dans la barre de recherche et en sélectionnant un type de visualisation dans le [RUM Explorer][1]. Vous pouvez restreindre ou élargir votre recherche, et la réorienter vers les sous-ensembles d'événements qui vous intéressent.
Utilisez les suggestions de saisie semi-automatique pour afficher les facettes et les requêtes récentes.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search/" >}}
    <h3>Search RUM Events</h3>
    Search and filter RUM events by type, attributes, and full-text queries.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}
    <h3>Search Syntax</h3>
    Create queries and use facets to search RUM data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/group/" >}}
    <h3>Group RUM Events</h3>
    Aggregate events into higher-level entities to identify patterns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/visualize/" >}}
    <h3>Visualize</h3>
    Apply visualizations to your filters and aggregations.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/events/" >}}
    <h3>Events Side Panel</h3>
    Investigate the details of an individual RUM event.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/" >}}
    <h3>Saved Views</h3>
    Save and reuse queries, visualizations, and facets.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/export/" >}}
    <h3>Export RUM Events and Graphs</h3>
    Export RUM events and graphs for reporting and sharing.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/" >}}
    <h3>Watchdog Insights for RUM</h3>
    Surface automatically detected anomalies in your RUM data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/sessions
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/events/#navigate-between-user-sessions