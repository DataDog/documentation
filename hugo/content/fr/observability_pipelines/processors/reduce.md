---
description: Apprenez à utiliser le processeur Reduce pour regrouper plusieurs événements
  de log en un seul log en fonction de champs et de stratégies de fusion spécifiés.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Processeur Reduce
---
{{< product-availability >}}

## Présentation {#overview}

Le processeur Reduce regroupe plusieurs événements de log en un seul log en fonction des champs spécifiés et des stratégies de fusion sélectionnées. Les logs sont regroupés par intervalles de 10 secondes. Une fois l'intervalle écoulé pour le groupe, le log réduit pour ce groupe est envoyé à l'étape suivante du pipeline.

## Configuration {#setup}

Pour configurer le processeur Reduce :
1. Définissez un {{< ui >}}filter query{{< /ui >}}. Seuls les logs qui correspondent à la requête de filtrage spécifiée sont traités. Les logs réduits et les logs qui ne correspondent pas à la requête de filtre sont envoyés à l'étape suivante du pipeline. Consultez [Search Syntax][1] pour plus d'informations.
2. Dans la section {{< ui >}}Group By{{< /ui >}}, saisissez le champ selon lequel vous souhaitez regrouper les logs.
3. Cliquez sur {{< ui >}}Add Group by Field{{< /ui >}} pour ajouter des champs supplémentaires.
4. Dans la section {{< ui >}}Merge Strategy{{< /ui >}} :
   - Dans {{< ui >}}On Field{{< /ui >}}, saisissez le nom du champ sur lequel vous souhaitez fusionner les logs.
   - Sélectionnez la stratégie de fusion dans le menu déroulant {{< ui >}}Apply{{< /ui >}}. Il s'agit de la stratégie utilisée pour combiner les événements. Consultez la section [Stratégies de fusion](#merge-strategies) pour obtenir des descriptions des stratégies disponibles.
   - Cliquez sur {{< ui >}}Add Merge Strategy{{< /ui >}} pour ajouter des stratégies supplémentaires.

### Stratégies de fusion {#merge-strategies}

Voici les stratégies de fusion disponibles pour combiner les événements de log.


| Nom           | Description                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| Tableau          | Ajoute chaque valeur à un tableau.                                                                                    |
| Concat         | Concatène les valeurs textuelles en les séparant par un espace.                                                            |
| Concat saut de ligne | Concatène les valeurs textuelles en les séparant par un retour à la ligne.                                                          |
| Concat raw     | Concatène les valeurs textuelles sans les séparer par un délimiteur.                                                               |
| Ignorer        | Ignore toutes les valeurs à l'exception de la première valeur reçue..                                                      |
| Aplati    | Crée un tableau aplati contenant toutes les values uniques reçues.                                                 |
| Tableau le plus long | Conserve le tableau le plus long reçu.                                                                         |
| Max            | Conserve la valeur numérique maximale ayant été reçue.                                                                 |
| Min            | Conserve la valeur numérique minimale ayant été reçue.                                                                 |
| Conserver         | Ignore toutes les valeurs, à l'exception de la dernière valeur reçue. Fonctionne comme un mécanisme de coalescence en ne conservant pas \`null\`. |
| Tableau le plus court | Conserve le tableau le plus court reçu.                                                                        |
| Somme            | Additionne toutes les valeurs numériques reçues.                                                                        |

### Définissez la fenêtre d'agrégation {#set-the-aggregation-window}

Si vous le souhaitez, utilisez la variable d'environnement `DD_OP_REDUCE_WINDOW_SECS` pour définir la durée pendant laquelle un processeur Reduce agrège les événements avant d'envoyer un log réduit. La variable accepte des valeurs comprises entre `1` et `300` secondes. La valeur par défaut est de `10` secondes.

Ce paramètre s'applique à chaque processeur Reduce sur le Worker. Les événements correspondants traités par différents Workers ne sont pas fusionnés car les Workers fonctionnent indépendamment les uns des autres. Par exemple, si l'événement A doit être fusionné avec l'événement B mais que les deux événements aboutissent sur des Workers différents, ils ne sont pas fusionnés. Par conséquent, augmenter le nombre de Workers dans un pipeline peut réduire le nombre de fusions.

Une fenêtre d'agrégation plus longue permet au processeur de fusionner des événements qui arrivent à des moments plus éloignés, ce qui augmente le nombre d'événements fusionnés. Chaque processeur Reduce conserve ses groupes d'événements en mémoire jusqu'à la fermeture de la fenêtre. L'utilisation de la mémoire augmente avec la taille de la fenêtre, le nombre de groupes uniques et le nombre de processeurs Reduce. Si la plupart des événements sont uniques, l'utilisation de la mémoire peut augmenter considérablement et le Worker peut manquer de mémoire.

Une fenêtre d'agrégation plus courte libère la mémoire plus rapidement, ce qui peut aider les pipelines à haut débit. Cependant, moins d'événements sont fusionnés, donc davantage d'événements similaires sont envoyés en aval.

Augmentez progressivement la fenêtre d'agrégation et surveillez l'utilisation de la mémoire du Worker. Consultez [Métriques de processus][5] pour connaître les métriques de mémoire du Worker.

**Remarque**: La variable d'environnement `DD_OP_REDUCE_WINDOW_SECS` nécessite la version 2.25.0 ou ultérieure du Worker.

## Métriques de santé {#health-metrics}

Pour les [métriques de composants][2] et les [métriques de tampon de processeur][3] émises par tous les processeurs, consultez la documentation sur les [Pipelines Usage Metrics][4].

### Réduire les métriques{#reduce-metrics}

- Utilisez le tag `component_id` pour filtrer ou regrouper par composants individuels.
- Le tag `component_type` est `reduce` pour ces métriques.

`pipelines.stale_events_flushed_total`
: **Description** : Le nombre d'événements obsolètes que le processeur a évacués.
: **Type de métrique** : count

[1]: /fr/observability_pipelines/search_syntax/logs/
[2]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[3]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[4]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[5]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics