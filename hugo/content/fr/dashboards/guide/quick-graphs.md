---
description: Créez rapidement des graphiques depuis n'importe où dans Datadog à l'aide
  de l'éditeur Quick Graphs, avec des raccourcis clavier ou la recherche globale.
further_reading:
- link: https://www.datadoghq.com/blog/metrics-natural-language-queries/
  tag: Blog
  text: Explorer les métriques Datadog avec des requêtes en langage naturel
title: Quick Graphs
---
## Présentation {#overview}

Vous pouvez utiliser Quick Graphs pour représenter graphiquement vos données depuis n'importe où dans Datadog. 

Ouvrez l'éditeur Quick Graphs avec l'une des options suivantes :

* Appuyez sur `G` sur n'importe quelle page.
* Le menu de recherche globale (`Cmd+K` sur MacOS, `Ctrl+K` sur Windows).
* Le sous-menu des dashboards.

{{< img src="dashboards/guide/quick_graph_editor.png" alt="éditeur Quick Graphs" style="width:80%;">}}


## Représenter vos données graphiquement {#graph-your-data}

### Représentation graphique des métriques {#graphing-metrics}

Pour interroger des métriques, suivez le processus décrit dans [Dashboard Querying][1] :
1. [Choisir la métrique à représenter graphiquement][1].
2. [Filtrer][2].
3. [Agrégation et rollup][3].
4. [Appliquer des fonctions supplémentaires][4].

### Représentation graphique des événements {#graphing-events}
Cette section fournit un bref aperçu de l'interrogation des sources de données de la plateforme d'événements, telles que [Logs][5], [APM][6], [RUM][7], [Security][8], [Événements][9], [CI Pipelines][10], [CI Tests][11] et [Findings][12]. Choisissez la source de données d'événement à l'aide du menu déroulant, qui est défini par défaut sur {{< ui >}}Metrics{{< /ui >}}. 

Pour interroger des données d'événement, suivez ce processus :
1. **Filtrer :** Affinez, élargissez ou déplacez votre champ d'intérêt vers le sous-ensemble de données qui vous intéresse actuellement. Le champ supérieur vous permet de saisir une requête de recherche combinant des paires key:value et une recherche en texte intégral. 

{{< img src="dashboards/guide/quick_graph_event_filter.png" alt="filtrage d'événements" style="width:80%;">}}

2. **Choisissez la mesure ou la facette :** La mesure vous permet de choisir la fonction d'agrégation, tandis que la facette affiche le nombre de valeurs uniques. 

{{< img src="dashboards/guide/quick_graph_event_measure.png" alt="choix de la mesure" style="width:80%;">}}

3. **Agréger :** Si vous représentez une mesure sous forme de graphique, sélectionnez la fonction d'agrégation pour la mesure que vous souhaitez représenter et utilisez une facette pour diviser votre graphique.

{{< img src="dashboards/guide/quick_graph_event_group.png" alt="choix de l'agrégation" style="width:80%;">}}

4. **Rollup :** Choisissez l'intervalle de temps pour votre graphique. Le changement de l'intervalle de temps global modifie la liste des laps de temps disponibles.

5. **[Appliquer des fonctions supplémentaires][4]** (comme pour les métriques).

## Sélectionner une visualisation {#select-a-visualization}

Quick Graphs prend en charge :
* [Série temporelle][13]
* [Top list][14]
* [Valeur de requête][15]
* [Geomap][16]

## Donner un titre à votre graphique {#give-your-graph-title}

Si vous ne saisissez pas de titre, un titre est automatiquement généré en fonction de vos sélections. Cependant, il est recommandé de créer un titre qui décrit l'objectif du graphique.

## Exporter et partager {#export-share}

Cliquez sur {{< ui >}}Export{{< /ui >}} pour enregistrer votre travail dans un Dashboard ou un notebook. Vous pouvez toujours revenir dans l'éditeur pour modifier le graphique. Si vous souhaitez partager un lien directement vers votre graphique sans passer par un Dashboard ou un notebook, cliquez sur {{< ui >}}Copy to Clipboard{{< /ui >}}.

[1]: /fr/dashboards/querying/#define-the-metric
[2]: /fr/dashboards/querying/#filter
[3]: /fr/dashboards/querying/#aggregate-and-rollup
[4]: /fr/dashboards/querying/#advanced-graphing
[5]: /fr/logs/explorer/
[6]: /fr/tracing/trace_explorer/
[7]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/
[8]: /fr/security/
[9]: /fr/events/
[10]: /fr/continuous_integration/pipelines/
[11]: /fr/continuous_integration/tests/
[12]: /fr/security/cloud_security_management/misconfigurations/findings/
[13]: /fr/dashboards/widgets/timeseries/
[14]: /fr/dashboards/widgets/top_list/
[15]: /fr/dashboards/widgets/query_value/
[16]: /fr/dashboards/widgets/geomap/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}