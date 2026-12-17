---
aliases:
- /fr/continuous_integration/explorer/export/
further_reading:
- link: /continuous_integration/search/
  tag: Documentation
  text: Rechercher vos pipelines
- link: /continuous_integration/explorer/saved_views
  tag: Documentation
  text: En savoir plus sur Saved Views
- link: /monitors/types/ci
  tag: Documentation
  text: En savoir plus sur les moniteurs de pipeline CI
title: Exporter les exécutions de pipeline
---
## Présentation {#overview}

Vous pouvez utiliser votre requête de recherche et vos graphiques de visualisation CI Visibility dans des dashboards, des moniteurs et des notebooks, ou rechercher par programmation des événements à l'aide de l'[endpoint Search Pipeline Events][1].

## Exporter la requête de recherche ou la visualisation {#export-the-search-query-or-visualization}

Vous pouvez copier, exporter ou télécharger votre requête de recherche agrégée et vos graphiques de visualisation dans le [CI Visibility Explorer][2].

{{< img src="continuous_integration/explorer/pipeline_export_updated.png" alt="Exporter votre vue des pipelines dans le CI Visibility Explorer" style="width:100%;">}}

Cliquez sur le bouton {{< ui >}}Export{{< /ui >}} dans le coin droit et sélectionnez une option dans le menu déroulant :

- Partagez votre [vue enregistrée][7] du [CI Visibility Explorer][3].
- Exportez vos résultats de recherche vers un [moniteur de pipeline CI][5] qui déclenche des alertes sur des seuils prédéfinis.
- Exportez vos résultats de recherche vers un [notebook existant][6] à des fins de rapport ou de consolidation.
- Téléchargez vos résultats de recherche sous forme de fichier CSV pour les événements individuels de test ou de pipeline CI Visibility et les agrégations spécifiques.
- Exportez vos résultats de recherche vers [Datadog Sheets][8] pour une exploration et une visualisation plus approfondies des données.
- Exportez vos résultats de recherche vers [DDSQL Editor][9] pour des agrégations complexes et des analyses personnalisées.

Les options disponibles pour certains types de visualisation ne sont pas prises en charge dans d'autres. Par exemple, vous ne pouvez pas télécharger un graphique de distribution sous forme de fichier CSV.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/ci-visibility-pipelines/#search-pipelines-events
[2]: https://app.datadoghq.com/ci/pipeline-executions
[3]: /fr/continuous_integration/explorer/
[4]: /fr/api/latest/
[5]: /fr/monitors/types/ci/
[6]: /fr/notebooks/
[7]: /fr/continuous_integration/explorer/saved_views/
[8]: /fr/sheets
[9]: /fr/ddsql_editor