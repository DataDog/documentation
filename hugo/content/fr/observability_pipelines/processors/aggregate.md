---
description: Apprenez à utiliser le processeur Aggregate pour combiner plusieurs métriques
  ayant les mêmes valeurs de tag en un seul échantillon.
disable_toc: false
products:
- icon: metrics
  name: Métriques
  url: /observability_pipelines/configuration/?tab=metrics#pipeline-types
title: Processeur Aggregate
---
{{< product-availability >}}

## Présentation {#overview}

Le processeur Aggregate combine plusieurs métriques ayant les mêmes valeurs de tag en un seul échantillon en fonction du mode d'agrégation sélectionné. L'agrégation des métriques peut contribuer à réduire votre volume de métriques ainsi que vos coûts.

## Configuration {#setup}

Pour configurer le processeur Aggregate :

1. Définissez une requête de filtre. Consultez [Syntaxe de recherche de métriques][1] pour plus d'informations sur la création de requêtes.
    - Les métriques qui ne correspondent pas à la requête de filtrage sont envoyées à l'étape suivante du pipeline.
    - Les métriques qui correspondent à la requête sont agrégées et les métriques agrégées sont envoyées à l'étape suivante du pipeline.
1. Dans le menu déroulant **Mode**, sélectionnez la fonction d'agrégation à utiliser. Consultez la section [Modes](#modes) pour plus de détails.
1. Dans le champ **Interval**, saisissez la fenêtre temporelle en secondes pour agréger les métriques. La valeur maximale est de 60 secondes.

### Paramètres facultatifs {#optional-settings}

**Use event timestamp** est activé par défaut et regroupe les métriques dans des fenêtres temporelles basées sur l'horodatage de chaque métrique. Désactivez-le pour regrouper les métriques selon le moment où le Worker les traite. Consultez la section [Regroupement par horodatage](#grouping-by-timestamp) pour plus d'informations.

**Allowed lateness** est disponible lorsque **Use event timestamp** est activé. Dans le champ **Allowed lateness**, saisissez le nombre de secondes pendant lesquelles une fenêtre temporelle accepte les métriques en retard après son heure de fin. Saisissez `0` pour supprimer toutes les métriques en retard. Consultez la section [Métriques en retard](#late-metrics) pour plus d'informations.

**Remarque** : Un retard autorisé plus long augmente l'utilisation de la mémoire.

## Fonctionnement du processeur {#how-the-processor-works}

### Regroupement par horodatage {#grouping-by-timestamp}

Lorsque **Use event timestamp** est activé, le processeur regroupe les métriques selon l'horodatage de chaque métrique, et non selon l'heure d'ingestion (lorsque le Worker traite la métrique).

Les fenêtres temporelles commencent à des heures fixes basées sur l'intervalle. Par exemple, avec un intervalle de 10 secondes, les trois premières fenêtres sont :

- 12:00:00 à 12:00:10
- 12:00:10 à 12:00:20
- 12:00:20 à 12:00:30

Une métrique avec un horodatage de 12:00:07 va dans la fenêtre 12:00:00 à 12:00:10 si elle arrive pendant la période de retard autorisé.

Le regroupement des métriques par horodatage est utile pour les destinations qui utilisent l'horodatage de la métrique comme clé. Par exemple, Datadog Metrics écrase les valeurs antérieures qui ont le même horodatage. Le regroupement des métriques par horodatage empêche les échantillons distincts de s'écraser mutuellement.

#### Métriques en retard {#late-metrics}

La période de grâce définie par **Allowed lateness** commence à l'heure de fin d'une fenêtre et se base sur l'horloge système du Worker. Une fois la période de grâce terminée, le processeur ferme la fenêtre définitivement et envoie ses métriques agrégées. Le processeur ignore toutes les métriques ultérieures destinées à cette fenêtre et les comptabilise dans la métrique `pipelines.component_discarded_events_total`. Consultez [Pipelines Usage Metrics][3] pour plus d'informations.

Par exemple, avec un intervalle de 10 secondes et un retard autorisé de 5 secondes, la fenêtre de 12:00:00 à 12:00:10 accepte les métriques jusqu'à 12:00:15 sur l'horloge système du Worker. Pour une métrique avec un horodatage de 12:00:07 :

- Si la métrique arrive à 12:00:13, elle est ajoutée à la fenêtre de 12:00:00 à 12:00:10.
- Si la métrique arrive à 12:00:16, elle est ignorée car la fenêtre s'est fermée à 12:00:15.

À 12:00:15, le processeur envoie les métriques agrégées pour la fenêtre de 12:00:00 à 12:00:10.

## Modes {#modes}

Le processeur Aggregate peut combiner des métriques en une seule métrique selon les modes suivants. Certains modes ne sont disponibles que pour des [types de métriques][2] spécifiques, incrémentales ou absolues.

| Mode   | Description                                                                            | Métriques incrémentales | Métriques absolues |
| ------ | -------------------------------------------------------------------------------------- | :-----------------: | :--------------: |
| Auto   | Mode par défaut. Additionne les métriques incrémentales et utilise la dernière valeur pour les métriques absolues. | {{< X >}}           | {{< X >}}        |
| Sum    | Additionne les valeurs des métriques.                                                                | {{< X >}}           |                  |
| Count  | Compte le nombre de fois où la métrique est reçue.                                     | {{< X >}}           | {{< X >}}        |
| Latest | Renvoie la dernière valeur.                                                       |                     | {{< X >}}        |
| Max    | Renvoie la valeur maximale de la métrique.                                                      |                     | {{< X >}}        |
| Mean   | Renvoie la valeur moyenne de la métrique.                                                         |                     | {{< X >}}        |
| Min    | Renvoie la valeur minimale de la métrique.                                                      |                     | {{< X >}}        |

[1]: /fr/observability_pipelines/search_syntax/metrics/
[2]: /fr/observability_pipelines/configuration/?tab=metrics#metrics-data
[3]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/