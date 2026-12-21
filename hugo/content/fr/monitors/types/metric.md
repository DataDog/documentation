---
aliases:
- /fr/monitors/monitor_types/metric
- /fr/monitors/faq/what-is-the-do-not-require-a-full-window-of-data-for-evaluation-monitor-parameter
- /fr/monitors/create/types/metric
description: Comparer les valeurs d'une métrique à un seuil défini par l'utilisateur
further_reading:
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications de vos monitors
- link: /monitors/downtimes/
  tag: Documentation
  text: Planifier un downtime pour désactiver un monitor
- link: /monitors/status/
  tag: Documentation
  text: Consulter le statut de votre monitor
- link: /monitors/types/change-alert
  tag: Documentation
  text: Résoudre les problèmes liés aux moniteurs d'alerte de changement
title: Moniteur de métrique
---
## Présentation {#overview}

Les moniteurs de métriques sont utiles pour un flux continu de données. Toute métrique envoyée à Datadog peut faire l'objet d'une alerte si elle dépasse un seuil sur une période donnée.

Pour créer un moniteur de métrique dans Datadog, accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][1] et sélectionnez le type de moniteur {{< ui >}}Metric{{< /ui >}}.

## Choisissez la méthode de détection {#choose-the-detection-method}

{{< tabs >}}
{{% tab "Seuil" %}}

Une alerte de seuil compare les valeurs de métrique à un seuil statique ou à un seuil relatif. Un seuil statique est un nombre fixe. Un seuil relatif s'adapte à une ligne de base historique issue de la même requête.

À chaque évaluation d'alerte, Datadog calcule la moyenne, le minimum, le maximum ou la somme sur la période sélectionnée et vérifie si le résultat est supérieur, inférieur, égal ou différent du seuil. Ceci est destiné aux cas d'alerte standard où vous connaissez les valeurs attendues. Le [type de métrique de distribution][1] offre l'option de seuil supplémentaire consistant à calculer des percentiles sur la période sélectionnée.

Pour plus d'informations, consultez la section [Définir les conditions d'alerte](#set-alert-conditions).

Les seuils relatifs peuvent utiliser différentes agrégations pour les fenêtres d'évaluation et historiques, y compris des agrégations de percentiles pour les métriques de distribution. Pour des exemples et des limitations, consultez [Seuils relatifs][2].

[1]: /fr/metrics/distributions/
[2]: /fr/monitors/guide/relative-thresholds/
{{% /tab %}}
{{% tab "Changement" %}}

Une alerte de changement compare à un seuil donné la variation absolue ou relative (%) de la valeur entre il y a `N` minutes et maintenant. Les points de données comparés ne sont pas des points uniques mais sont calculés en utilisant les paramètres de la section *définir la métrique*.

À chaque évaluation d'alerte, Datadog calcule la différence brute (une valeur positive ou négative) entre la série actuelle et celle d'il y a `N` minutes, puis calcule la moyenne/le minimum/le maximum/la somme sur la période sélectionnée. Une alerte est déclenchée lorsque cette série calculée franchit le seuil.

Ce type d'alerte est utile pour suivre les pics, les chutes ou les changements lents d'une métrique lorsqu'il n'y a pas de seuil inattendu.

Pour plus d'informations, consultez le guide [Moniteurs d'alerte de changement][1].

[1]: /fr/monitors/types/change-alert/
{{% /tab %}}
{{% tab "Anomalie" %}}

Une alerte de détection d'anomalies utilise le comportement passé pour détecter lorsqu'une métrique se comporte anormalement.

Les alertes d'anomalies calculent, à partir des données passées, une plage de valeurs attendue pour une série. Certains algorithmes d'anomalie utilisent l'heure de la journée et le jour de la semaine pour déterminer la plage attendue, capturant ainsi des anomalies qui ne pourraient pas être détectées par une simple alerte de seuil. Par exemple, la série est anormalement élevée à 5 h du matin alors qu'elle serait considérée comme normale à 10 h.

À chaque évaluation d'alerte, Datadog calcule le pourcentage de la série qui se situe au-dessus, en dessous et en dehors de la plage attendue. Une alerte est déclenchée lorsque ce pourcentage dépasse le seuil configuré.

Pour plus d'informations, consultez la page [Moniteur d'anomalies][1].

[1]: /fr/monitors/types/anomaly/
{{% /tab %}}
{{% tab "Singularités" %}}

Les moniteurs de singularités détectent lorsqu'un membre d'un groupe (hôtes, zones de disponibilité, partitions, etc.) se comporte de manière inhabituelle par rapport aux autres.

À chaque évaluation d'alerte, Datadog vérifie si tous les groupes sont regroupés et présentent le même comportement. Une alerte est déclenchée lorsqu'un ou plusieurs groupes divergent du reste des groupes.

Pour plus d'informations, consultez la page [Moniteur de singularités][1].

[1]: /fr/monitors/types/outlier/
{{% /tab %}}
{{% tab "Prévision" %}}

Une alerte de prévision prédit le comportement futur d'une métrique et le compare à un seuil statique. Elle est particulièrement adaptée aux métriques présentant des tendances fortes ou des modèles récurrents.

À chaque évaluation d'alerte, une alerte de prévision prédit les valeurs futures de la métrique ainsi que les limites de déviation attendues. Une alerte est déclenchée lorsqu'une partie des limites franchit le seuil configuré.

Pour plus d'informations, consultez la page [Forecast Monitor][1].

[1]: /fr/monitors/types/forecasts/
{{% /tab %}}
{{< /tabs >}}

## Définir la métrique {#define-the-metric}

Toute métrique transmise à Datadog est disponible pour les moniteurs. Utilisez l'éditeur et les étapes ci-dessous pour définir la métrique. Les paramètres de requête varient légèrement en fonction de la méthode de détection choisie.

{{< tabs >}}
{{% tab "Seuil" %}}

{{< img src="monitors/monitor_types/metric/metric_threshold_config.png" alt="définir la métrique du moniteur de métriques à détection par seuil" style="width:100%;">}}

| Étape                              | Obligatoire | Par défaut        | Exemple           |
|-----------------------------------|----------|----------------|-------------------|
| Sélectionnez une métrique                   | Oui      | None           | `system.cpu.user` |
| Définissez le `from`                 | Non       | Everywhere     | `env:prod`        |
| Spécifiez l'agrégation de la métrique        | Oui      | `avg by`       | `sum by`          |
| Groupez par                          | Non       | Everything     | `host`            |
| Spécifiez l'agrégation de la requête du moniteur | Non       | `average`      | `sum`             |
| Fenêtre d'évaluation                 | Non       | `5 minutes`    | `1 day`           |

**Définitions**

| Option           | Description                                                                                                                                                                   |
|------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| average          | La moyenne de la série est calculée pour obtenir une valeur unique qui est comparée au seuil. Elle ajoute la fonction `avg()` à votre requête de monitor.                                   |
| max              | Si une seule valeur de la série générée franchit le seuil, une alerte est déclenchée. Elle ajoute la fonction max() à votre requête de moniteur. Consultez la section Notes pour plus d'informations sur le comportement du seuil. |
| min              | Si tous les points de la fenêtre d'évaluation de votre requête franchissent le seuil, une alerte est déclenchée. Elle ajoute la fonction min() à votre requête de moniteur. Consultez la section Notes pour plus d'informations sur le comportement du seuil.|
| sum              | Si la somme de tous les points de la série franchit le seuil, une alerte est déclenchée. Elle ajoute la fonction `sum()` à votre requête de moniteur.                               |
| percentile(pXX)  | Si pXX % des points de la fenêtre d'évaluation de votre requête franchissent le seuil, une alerte est déclenchée. Cette option ajoute une fonction `percentile` à votre requête de moniteur. Uniquement disponible pour le type de métrique de distribution.
| Fenêtre d'évaluation| La période évaluée par le moniteur. Utilisez des fenêtres de temps prédéfinies comme `5 minutes`, `15 minutes`, `1 hour` ou `custom` pour définir une valeur comprise entre 1 minute et 730 heures (1 mois). |

{{% /tab %}}
{{% tab "Changement" %}}

{{< img src="monitors/monitor_types/metric/metric_change_alert_config.png" alt="définir la métrique du moniteur de détection de changement de métrique" style="width:100%;">}}

| Étape                              | Obligatoire | Par défaut        | Exemple           |
|-----------------------------------|----------|----------------|-------------------|
| Sélectionnez une métrique                   | Oui      | None           | `system.cpu.user` |
| Définissez le `from`                 | Non       | Everywhere     | `env:prod`        |
| Spécifiez l'agrégation de métrique        | Non       | `avg by`       | `sum by`          |
| Groupez par                          | Non       | Everything     | `host`            |
| Spécifiez l'agrégation de la requête du moniteur | Non       | `average`      | `sum`             |
| Sélectionnez un type de changement              | Non       | `change `      | `% change`        |
| Fenêtre d'évaluation                 | Non       | `5 minutes`    | `1 day`           |
| Fenêtre de comparaison                 | Non       | `5 minutes`    | `1 month`         |

**Définitions**

| Option           | Description                                                                                                                                                                   |
|------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| change           | Le changement absolu de la valeur.                                                                                                                                             |
| %&nbsp;change    | Le pourcentage de changement de la valeur par rapport à sa valeur précédente. Par exemple, le pourcentage de changement pour une valeur précédente de 2 avec une valeur actuelle de 4 est de 100 %.            |
| average          | La série est moyennée pour produire une valeur unique qui est comparée au seuil. Elle ajoute la fonction `avg()` à votre requête de monitor.                                   |
| max              | Si une seule valeur de la série générée franchit le seuil, une alerte est déclenchée. Elle ajoute la fonction max() à votre requête de moniteur. Consultez la section Notes pour plus d'informations sur le comportement du seuil. |
| min              | Si tous les points de la fenêtre d'évaluation de votre requête franchissent le seuil, une alerte est déclenchée. Elle ajoute la fonction min() à votre requête de moniteur. Consultez la section Notes pour plus d'informations sur le comportement du seuil. |
| sum              | Si la somme de chaque point de la série dépasse le seuil, une alerte est déclenchée. Elle ajoute la fonction `sum()` à votre requête de moniteur.                               |
| percentile(pXX)  | Si pXX % des points de la fenêtre d'évaluation de votre requête dépassent le seuil, une alerte est déclenchée. Cette option ajoute une fonction `percentile` à votre requête de moniteur. Uniquement disponible pour le type de métrique de distribution.
| Fenêtre d'évaluation| La période évaluée par le moniteur. Utilisez des fenêtres de temps prédéfinies comme `5 minutes`, `15 minutes`, `1 hour` ou `custom` pour définir une valeur comprise entre 1 minute et 730 heures (1 mois). |

{{% /tab %}}
{{< /tabs >}}

**Remarques :**
  - Si vous utilisez une métrique de distribution avec un agrégateur de centile, un seuil de centile correspondant est automatiquement spécifié. Les métriques avec des agrégateurs de centile ne génèrent pas de graphique instantané dans le message de notification.
  - **max/min** : ces descriptions de max et min supposent que le moniteur envoie une alerte lorsque la métrique dépasse le seuil. Pour les moniteurs qui envoient une alerte lorsque la métrique passe en dessous du seuil, le comportement de max et min est inversé.
  - La définition des métriques pour les moniteurs est similaire à la définition des métriques pour les graphiques. Pour plus de détails sur l'utilisation de l'option `Advanced...`, consultez [Graphiques avancés][2].
  - Il existe des comportements différents lors de l'utilisation de `as_count()`. Consultez [as_count() dans les évaluations de moniteur][3] pour plus de détails.
  Les groupes - `N/A` ne sont pas inclus dans les moniteurs, les clés de tag doivent donc avoir une valeur. 

## Définissez les conditions d'alerte {#set-alert-conditions}

Déclencher lorsque la métrique est l'une des suivantes :
- `above`
- `above or equal to`
- `below`
- `below or equal to`
- `equal to`
- `not equal to`

Si la valeur est comprise entre zéro et un, un zéro avant la virgule est requis. Par exemple, `0.3`.

Pour les paramètres de seuil statiques et relatifs, consultez [Seuils dans la configuration du moniteur][9].

### Conditions d'alerte avancées {#advanced-alert-conditions}

#### Fenêtre de données {#data-window}

{{< ui >}}Require{{< /ui >}} ou {{< ui >}}Do not require{{< /ui >}} une fenêtre complète de données pour l'évaluation.

Ce paramètre vous permet de modifier le moment où le moteur d'alerte considère un moniteur comme candidat à l'évaluation.

{{< ui >}}Do not require{{< /ui >}} (Par défaut) : un moniteur est évalué dès qu'il est reconnu. Envisagez d'utiliser cette valeur si vos points de données risquent d'être clairsemés. Avec cette configuration, le moniteur est évalué même s'il n'y a qu'un seul point de données dans la période d'évaluation.

{{< ui >}}Require{{< /ui >}} : un moniteur n'est pas évalué tant que la fenêtre d'évaluation n'est pas considérée comme `filled` de données. Pour être averti s'il y a des données sur toute la période d'évaluation, utilisez cette option.

Pour déterminer si la période d'évaluation est `filled` de données, elle est divisée en compartiments plus petits.

La logique suivante détermine la taille du compartiment :

* Période d'évaluation en minutes : taille du compartiment de 1 minute
* Période d'évaluation en heures : taille du compartiment de 10 minutes
* Période d'évaluation en jours : taille du compartiment de 1 heure
* Période d'évaluation en mois : taille du compartiment de 4 heures

Pour que la fenêtre d'évaluation soit considérée comme une « fenêtre complète », les conditions suivantes doivent être remplies :

1. Au moins un point de données dans le premier compartiment. Le premier compartiment est chronologiquement le premier compartiment de la fenêtre.
2. Pas plus de trois compartiments au total sans points de données.

Si les conditions sont remplies, le moniteur est évalué. Sinon, l'évaluation est annulée et l'état du moniteur reste inchangé.

Par exemple, la période correspondant aux `2h` précédentes, sur laquelle porte l'évaluation du moniteur, est divisée en 12 compartiments de 10 minutes. La fenêtre est considérée comme complète si le premier compartiment contient des données et qu'au plus trois compartiments au total sont vides.

| données   | B0 | B1 | B2 | B3 | B4 | B5 | B6 | B7 | B8 | B9 | B10 | B11 | Fenêtre complète ?|
|--------|----|----|----|----|----|----|----|----|----|----|-----|-----|-------------|
| cas 1 | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | Oui         |
| cas 2 | x  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | Non          |
| cas 3 | 1  | 1  | x  | x  | x  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | Oui         |
| cas 4 | 1  | x  | x  | x  | 1  | 1  | 1  | 1  | x  | x  | 1   | 1   | Non          |

Pour plus d'informations sur la fenêtre d'évaluation, consultez la page [Configuration du moniteur][5].

#### Autres options {#other-options}

Pour obtenir des instructions sur les options d'alerte avancées (aucune donnée, résolution automatique), consultez la page [Configuration du moniteur][6].

## Notifications {#notifications}

Pour obtenir des instructions sur la section {{< ui >}}Configure notifications and automations{{< /ui >}}, consultez les pages [Notifications][7] et [Configuration du moniteur][8].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/create
[2]: /fr/dashboards/querying/#advanced-graphing
[3]: /fr/monitors/guide/as-count-in-monitor-evaluations/
[5]: /fr/monitors/configuration/?tab=thresholdalert#evaluation-window
[6]: /fr/monitors/configuration/#advanced-alert-conditions
[7]: /fr/monitors/notify/
[8]: /fr/monitors/configuration/?tab=thresholdalert#configure-notifications-and-automations
[9]: /fr/monitors/configuration/?tab=thresholdalert#thresholds