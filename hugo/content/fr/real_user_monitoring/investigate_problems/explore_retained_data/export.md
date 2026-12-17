---
aliases:
- /fr/real_user_monitoring/explorer/export/
description: Exportez les requêtes, visualisations et événements RUM vers des dashboards,
  des monitors ou des notebooks, ou accédez-y par programmation via des endpoints
  d'API.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
- link: /dashboards
  tag: Documentation
  text: En savoir plus sur les dashboards
- link: /notebooks
  tag: Documentation
  text: En savoir plus sur les Notebooks
- link: /monitors
  tag: Documentation
  text: En savoir plus sur les Monitors
title: Exporter des événements et des graphiques RUM
---
## Présentation {#overview}

Vous pouvez utiliser votre requête RUM et vos graphiques de visualisation dans des dashboards, des monitors et des notebooks, ou rechercher des événements par programmation à l'aide de l'[endpoint Search RUM Events][1]. 

## Exporter la requête de recherche ou la visualisation {#export-the-search-query-or-visualization}

Vous pouvez copier, exporter ou télécharger votre requête de recherche agrégée et vos graphiques de visualisation dans le [RUM Explorer][2].

{{< img src="real_user_monitoring/explorer/export/rum-explorer-export-5.png" alt="Bouton Export dans le coin droit du RUM Explorer" width="100%" >}}

Cliquez sur le bouton {{< ui >}}More{{< /ui >}} dans le coin droit et sélectionnez une option dans le menu déroulant :

- Copiez votre requête sous forme de commande cURL pour la tester dans le [RUM Explorer][3] et créer des rapports personnalisés à l'aide des [API Datadog][4].
- Exportez vos résultats de recherche vers un [monitor][6] qui déclenche des alertes sur la base de seuils prédéfinis.
- Exportez vos résultats de recherche vers un [notebook existant][7] à des fins de reporting ou de consolidation.
- Téléchargez vos résultats de recherche sous forme de fichier CSV pour les événements RUM individuels et les agrégations spécifiques. Vous pouvez exporter jusqu'à 5 000 événements RUM individuels avec des listes et jusqu'à 500 agrégations pour les séries temporelles, les classements et les graphiques sous forme de tableau.
- Générez une [nouvelle métrique][5] à partir de vos résultats de recherche, que vous pourrez ensuite visualiser dans le Metrics Explorer.

Les options disponibles pour certains types de visualisation ne sont pas prises en charge par d'autres. Par exemple, vous ne pouvez pas télécharger un graphique de distribution dans un fichier CSV.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/fr/api/latest/rum/#search-rum-events
[2]: https://app.datadoghq.com/rum/explorer
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://docs.datadoghq.com/fr/api/latest/rum/
[5]: /fr/metrics/explorer/
[6]: /fr/monitors/types/real_user_monitoring/
[7]: /fr/notebooks/