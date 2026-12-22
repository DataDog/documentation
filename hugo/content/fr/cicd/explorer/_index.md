---
aliases:
- /fr/continuous_integration/explorer/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
description: Apprenez à rechercher et à filtrer vos exécutions de pipeline dans l'explorateur
  CI Visibility.
further_reading:
- link: /continuous_integration/pipelines/
  tag: Documentation
  text: Explorer les données de pipeline pour résoudre les problèmes de build
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: Blog
  text: Configurer les alertes de pipeline avec les moniteurs CI de Datadog
title: Explorateur de visibilité Continuous Integration
---
## Présentation {#overview}

L'explorateur CI Visibility vous permet de [rechercher et filtrer](#search-and-filter), [visualiser](#visualize) et [exporter](#export) les exécutions de pipeline à plusieurs niveaux en utilisant n'importe quel tag.

Accédez à [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][5] pour voir les résultats de vos exécutions de pipeline CI aux niveaux suivants : {{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}}, {{< ui >}}Step{{< /ui >}} et {{< ui >}}Command{{< /ui >}}.

{{< img src="/continuous_integration/pipeline_executions.png" text="CI Pipeline Executions page" style="width:100%" >}}

## Facettes CI par défaut {#default-ci-facets}

Le panneau {{< ui >}}CI{{< /ui >}} sur la gauche répertorie les facettes par défaut que vous pouvez utiliser pour rechercher vos exécutions de pipeline.

| Facette | Description |
|---|---|
| CI Status | Le statut de l'exécution CI : `Success` , `Failure` ou `Canceled`. |
| CI Instance | Le nom de l'instance du fournisseur CI. |
| Duration | Durée d'exécution du pipeline. |
| Pipeline ID | L'ID du pipeline. |
| CI Provider | Le nom du fournisseur CI. |
| Node Labels | Les étiquettes du nœud. |
| Node Name | Le nom du nœud. |
| Partial Pipeline | Désigne les exécutions de pipeline CI qui incluent de nouvelles tentatives, des approbations manuelles ou d'autres séquences incomplètes. |
| Partial Retry | Indique si l'exécution CI était une nouvelle tentative d'une exécution précédente. |
| Manually Triggered | Indique si l'exécution CI a été déclenchée manuellement. |
| Parameters | Les paramètres définis par l'utilisateur lorsqu'un pipeline ou un job est déclenché. |
| Pipeline Number | Le numéro du pipeline. |
| Pipeline URL | L'URL du pipeline. |
| Queue Time | La durée totale pendant laquelle un job ou une tâche a attendu dans la file d'attente CI avant son exécution. |
| Deployment | L'environnement GitLab déployé avec un pipeline CI. |
| Deployment Action | L'action effectuée au sein de l'environnement déployé de GitLab. |
| Command Name | L'identifiant défini par l'utilisateur pour une commande spécifique au sein du pipeline CI. |
| Command | La ligne de commande qui a été exécutée pour générer le span de pipeline personnalisé. |
| Downstream Pipeline | Indique si ce pipeline est en aval d'un autre pipeline. |
| Upstream Pipeline ID | Identifiant de l'exécution de pipeline qui précède et déclenche le pipeline actuel. |
| Step Name | Le nom attribué à une étape spécifique au sein d'un pipeline CI. |
| Error Domain | Le type d'erreur d'une exécution CI, comme une erreur du fournisseur, une erreur de l'utilisateur ou une erreur inconnue. |
| Run time | La durée totale passée à exécuter le pipeline CI. |
| Wait time | Le temps total passé à attendre une approbation manuelle au sein d'une exécution CI. |
| Is Deployment | Indique si un job au sein du pipeline a initié un déploiement. |
| Contains Deployment | Indique si le pipeline inclut des jobs qui déclenchent un déploiement. |
| On Critical Path | Indique si le job se trouve sur le chemin critique de l'exécution du pipeline CI. |

Pour plus d'informations sur les facettes courantes que vous pouvez utiliser dans le cadre de votre requête de recherche dans l'explorateur CI Visibility, consultez [Facettes d'exécution de pipeline][3]. 

## Détails et traces des exécutions de pipeline {#pipeline-executions-details-and-traces}

Vous pouvez consulter des données agrégées sur les exécutions de pipeline sur la période sélectionnée. Utilisez le champ de recherche et les facettes pour limiter la liste aux exécutions que vous souhaitez examiner. Modifiez la liste pour afficher les pipelines, les phases ou les jobs à l'aide des boutons situés en haut.

Vous trouverez ci-dessous trois graphiques qui visualisent respectivement les durées de vos pipelines les plus actifs, vos pipelines ayant échoué au fil du temps, et les exécutions de vos pipelines avec une option pour basculer vers la durée cumulée. Ces graphiques sont limités au niveau choisi en haut à gauche ({{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}}, etc.)

{{< img src="ci/pipeline_explorer_trends.png" alt="Graphiques de tendance de la vue Explorer pour Duration, Errored et Executions" style="width:100%;">}}

Chaque exécution de pipeline est rapportée sous forme de trace, qui inclut des informations sur les phases et les jobs. Accédez aux traces des exécutions individuelles des pipelines, des phases et des jobs en cliquant sur une exécution dans la liste (comme lorsque vous cliquez sur une exécution de pipeline depuis la vue Pipeline Details).

Les données de pipeline CI sont disponibles dans les [dashboards][6] et les [notebooks][7], permettant aux équipes d'ingénierie de build de personnaliser leur communication sur les travaux prioritaires et les tendances CI au fil du temps.

## Rechercher et filtrer {#search-and-filter}

Vous pouvez restreindre, élargir ou réorienter votre recherche vers un sous-ensemble d'exécutions de pipeline en cliquant sur les facettes à gauche ou en saisissant votre propre requête dans la barre de recherche. Lorsque vous sélectionnez et désélectionnez des facettes, la barre de recherche reflète automatiquement vos modifications. De même, vous pouvez modifier la requête dans la barre de recherche ou en rédiger une nouvelle pour sélectionner et désélectionner les facettes à gauche.

- Pour savoir comment rechercher des pipelines, consultez [Rechercher et gérer][1].
- Pour savoir comment créer des requêtes, consultez [Syntaxe de recherche][2].

## Analysez {#analyze}

Regroupez les exécutions de pipeline correspondant à votre requête en entités de niveau supérieur, telles que des champs, des modèles et des transactions, afin d'en tirer ou d'en consolider des informations. En utilisant les [facettes][3], que vous n'avez pas besoin de créer pour rechercher des attributs, vous pouvez effectuer les actions suivantes :

- Recherchez et suivez la progression des tests exécutés dans un pipeline CI/CD.
- Analysez chaque exécution de job CI/CD pour identifier et résoudre les problèmes liés aux tests en échec.

## Visualisez {#visualize}

Sélectionnez un type de visualisation pour afficher les résultats de vos filtres et agrégations et mieux comprendre vos exécutions de pipeline. Par exemple, vous pouvez afficher vos exécutions de pipeline sous forme de liste pour organiser vos données de pipeline en colonnes, ou dans un [graphique de série temporelle][8] pour mesurer vos données de pipeline au fil du temps.

## Export{#export}

[Exportez votre vue][4] dans l'explorateur CI Visibility pour la réutiliser ultérieurement ou dans différents contextes.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/continuous_integration/search
[2]: /fr/continuous_integration/explorer/search_syntax
[3]: /fr/continuous_integration/explorer/facets
[4]: /fr/continuous_integration/explorer/saved_views
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://app.datadoghq.com/dashboard/lists
[7]: https://app.datadoghq.com/notebook/list
[8]: https://app.datadoghq.com/ci/pipeline-executions?viz=timeseries