---
aliases:
- /fr/tests/explorer/export/
further_reading:
- link: /tests/explorer/
  tag: Documentation
  text: Rechercher vos tests
- link: /tests/explorer/saved_views/
  tag: Documentation
  text: En savoir plus sur Saved Views
- link: /monitors/types/ci/
  tag: Documentation
  text: En savoir plus sur CI Test Monitors
title: Exporter des exécutions de test
---
## Présentation {#overview}

Vous pouvez utiliser votre requête de recherche et vos graphiques de visualisation de Test Optimization dans des dashboards, des moniteurs et des notebooks, ou rechercher des événements par programmation à l'aide de l'[endpoint Search Tests Events][1].

## Exporter la requête de recherche ou la visualisation {#export-the-search-query-or-visualization}

Vous pouvez copier, exporter ou télécharger votre requête de recherche agrégée et vos graphiques de visualisation dans [Test Optimization Explorer][2].

{{< img src="/tests/explorer/export_updated.png" text="Download the list of queried tests results in the Test Optimization as a CSV file" style="width:100%" >}}

Cliquez sur le bouton {{< ui >}}Export{{< /ui >}} dans le coin droit et sélectionnez une option dans le menu déroulant :

- Partagez votre [vue enregistrée][6] de [Test Optimization Explorer][3].
- Exportez vos résultats de recherche vers un [moniteur de tests CI][4] qui déclenche des alertes sur des seuils prédéfinis.
- Exportez vos résultats de recherche vers un [notebook existant][5] à des fins de rapport ou de consolidation.
- Téléchargez vos résultats de recherche sous forme de fichier CSV pour les événements de test CI Visibility individuels et les agrégations spécifiques.
- Exportez vos résultats de recherche vers [DDSQL Editor][7] pour des agrégations complexes et des analyses personnalisées.

Les options disponibles pour certains types de visualisation ne sont pas prises en charge par d'autres. Par exemple, vous ne pouvez pas télécharger un graphique de distribution sous forme de fichier CSV.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/ci-visibility-tests/#search-tests-events
[2]: https://app.datadoghq.com/ci/test-runs
[3]: /fr/tests/explorer/
[4]: /fr/monitors/types/ci/
[5]: /fr/notebooks/
[6]: /fr/tests/explorer/saved_views/
[7]: /fr/ddsql_editor