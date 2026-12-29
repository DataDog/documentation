---
aliases:
- /fr/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
description: Apprenez à identifier les jobs CI qui se trouvent sur le chemin critique
  pour améliorer la durée de vos pipelines CI.
further_reading:
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: Documentation
  text: Apprenez à rechercher et à gérer vos exécutions de pipeline.
- link: continuous_integration/search/#highlight-critical-path
  tag: Documentation
  text: Mettre en évidence le chemin critique dans votre Pipeline Execution
title: Identifiez les jobs CI sur le chemin critique pour réduire la durée du pipeline.
---
## Présentation {#overview}

Ce guide explique comment identifier les jobs CI qui se trouvent sur le chemin critique afin de vous aider à déterminer quels jobs prioriser pour réduire la durée globale des pipelines CI.

### Comprendre le chemin critique dans un pipeline CI {#understanding-the-critical-path-in-a-ci-pipeline}

Le chemin critique d'une exécution de pipeline CI est la plus longue séquence de jobs CI qui détermine la durée totale de cette exécution de pipeline. En substance, il s'agit du chemin du graphe de dépendances des jobs CI dont l'exécution prend le plus de temps. Pour réduire la durée totale d'une exécution de pipeline CI, vous devez réduire la durée des jobs CI situés sur ce chemin critique.

{{< img src="continuous_integration/critical_path_highlight_pipeline.png" alt="Mise en évidence des jobs sur le chemin critique dans une exécution de pipeline." width="90%">}}

Examiner la durée des jobs peut ne pas suffire. Les jobs CI sont généralement exécutés en parallèle avec d'autres jobs, ce qui signifie que la réduction du temps d'exécution du pipeline est déterminée par la réduction du **temps exclusif** du job CI.

Le temps exclusif d'un job sur le chemin critique correspond au temps que le runner CI a passé à exécuter ce job, sans compter le temps d'exécution des autres jobs qui s'exécutaient en parallèle.

{{< img src="continuous_integration/critical_path_highlight_pipeline_exclusive_time.png" alt="Mise en évidence du temps exclusif des jobs sur le chemin critique dans une exécution de pipeline." width="90%">}}

Si un job CI `job1` est sur le chemin critique avec une durée de 100 ms et s'exécute en parallèle avec un job CI `job2`, qui a une durée de 80 ms, le temps exclusif de `job1` sur le chemin critique est de 20 ms. Cela signifie que réduire la durée du `job1` de plus de 20 ms ne diminuerait toujours la durée globale du pipeline que de 20 ms.

## Identifier les jobs CI clés pour améliorer votre pipeline CI {#identify-the-key-ci-jobs-to-improve-your-ci-pipeline}

### Utilisation de la facette {#using-the-facet}

Vous pouvez utiliser la facette `@ci.on_critical_path` ou `@ci.critical_path.exclusive_time` pour identifier quels jobs CI se trouvent sur le chemin critique dans vos pipelines CI. En utilisant ces facettes, vous pouvez créer des dashboards et des notebooks personnalisés adaptés à vos besoins.

{{< img src="continuous_integration/critical_path_facets.png" alt="Filtrer en utilisant les facettes du chemin critique" width="90%">}}

Notez que ces facettes ne sont disponibles qu'en utilisant le `ci_level:job` dans vos requêtes.

### Utilisation du modèle de dashboard {#using-the-dashboard-template}

Vous pouvez également importer le modèle de dashboard [CI Visibility - Critical Path][1] :
- Ouvrez le modèle de dashboard [civisibility-critical-path-dashboard.json][1] et copiez le contenu dans le presse-papiers.
- Créez un [New Dashboard][2] dans Datadog.
- Collez le contenu copié dans le nouveau dashboard.
- Enregistrez le dashboard.

{{< img src="continuous_integration/critical_path_dashboard.png" alt="Dashboard du chemin critique pour CI Visibility" width="90%">}}

#### Terminologie {#terminology}

| Colonne                                | Description                                                                                                                                                      |
|---------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Total Exclusive Time On Critical Path | Somme de tous les temps exclusifs du job. Il estime les économies de temps potentielles pour les pipelines concernés.                                      |
| Avg Exclusive Time On Critical Path   | Temps exclusif moyen d'un job particulier sur le chemin critique. Cela mesure la réduction potentielle de la durée d'un pipeline si le job réduit son temps exclusif. |
| Rate On Critical Path                 | Mesure la fréquence à laquelle un job se trouve sur le chemin critique.                                                                                                                |

##### Exemple {#example}

Dans l'image précédente, nous pouvons observer qu'un job CI appelé `metrics` est un candidat potentiel à l'amélioration, car son temps exclusif total est le plus élevé. Le temps exclusif moyen est d'environ 21 minutes, ce qui signifie qu'il existe une marge d'amélioration allant jusqu'à 21 minutes pour ce job CI. 

Puisque nous savons que ce job CI est sur le chemin critique 43,5 % du temps, nous pourrions potentiellement réduire la durée moyenne du pipeline jusqu'à 21 minutes pour 43,5 % des exécutions de pipeline.

{{< img src="continuous_integration/critical_path_dashboard_outlier_job_highlighted.png" alt="Job CI potentiellement à améliorer pour réduire son temps exclusif." width="90%">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/resources/json/civisibility-critical-path-dashboard.json
[2]: /fr/dashboards/
[3]: /fr/continuous_integration/pipelines/gitlab/?tab=gitlabcom
[4]: /fr/continuous_integration/search/#highlight-critical-path