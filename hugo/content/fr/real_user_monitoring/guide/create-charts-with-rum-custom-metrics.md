---
description: Apprenez à visualiser vos Custom Metrics RUM sous forme de graphiques
  dans des dashboards et des notebooks.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/create_custom_metrics
  tag: Documentation
  text: Générer des Custom Metrics à partir des Événements RUM
- link: /real_user_monitoring/guide/alerting-with-rum
  tag: Documentation
  text: Créez des alertes avec des données RUM
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: Documentation
  text: Dashboards RUM
- link: /dashboards/
  tag: Documentation
  text: Dashboards
title: Créer des graphiques avec des Custom Metrics RUM
---
## Présentation {#overview}

Les [Custom Metrics basées sur RUM][1] vous permettent de résumer les données d'événements de vos applications mobiles et de navigateur et de visualiser les tendances sur une période allant jusqu'à 15 mois. Une fois que vous avez [créé une métrique personnalisée][1], vous pouvez l'utiliser partout où les métriques Datadog apparaissent, y compris dans les dashboards, les notebooks et les SLO.

## Ajouter une métrique personnalisée RUM à un dashboard {#add-a-rum-custom-metric-to-a-dashboard}

1. Ouvrez un dashboard existant ou [créez un dashboard][2].
2. Cliquez sur **Add Widgets** et sélectionnez un type de widget. Consultez [Choisissez le bon widget](#choose-the-right-widget) pour obtenir des conseils.
3. Dans l'éditeur de widget, définissez la source de données sur **Metrics**.
4. Saisissez le nom de votre métrique personnalisée, par exemple `rum.sessions.count_by_geography`.
5. Appliquez des filtres de tags pour définir le périmètre des données, par exemple `env:prod`.
6. Sélectionnez un tag **group by** pour ventiler les données, par exemple `@application.name`.
7. Cliquez sur **Save** pour ajouter le widget à votre dashboard.

## Choisissez le bon widget {#choose-the-right-widget}

Le tableau suivant associe les cas d'utilisation RUM courants aux types de widgets :

| Cas d'utilisation | Widget recommandé |
|---|---|
| Taux d'erreur ou nombre de sessions dans le temps | Série temporelle |
| Pages principales par temps de chargement | Top List |
| KPI unique tel que le taux sans crash | Query Value |
| Distribution des temps de chargement (nécessite une [agrégation par centile][3]) | Distribution |
| Répartition par pays ou version | Geomap ou top list |

## Combiner des métriques avec des formules {#combine-metrics-with-formulas}

Vous pouvez combiner plusieurs métriques personnalisées RUM dans un seul widget en utilisant des formules. Ceci est utile pour calculer des valeurs dérivées telles que des taux et des ratios.

Par exemple, pour calculer un taux sans crash, créez deux métriques personnalisées :
- **`rum.sessions.crash_free`** : Un décompte des sessions qui se terminent sans crash.
- **`rum.sessions.total`** : Un décompte de toutes les sessions.

Dans l'éditeur de widget, ajoutez les deux métriques en tant que requêtes distinctes, puis saisissez la formule `a / b * 100` pour calculer le pourcentage.

{{< img src="real_user_monitoring/guide/create-charts-with-custom-metrics/custom-metrics-formulas-example.png" alt="Éditeur de widget affichant deux requêtes de métriques personnalisées RUM combinées avec une formule pour calculer le taux sans crash sous forme de pourcentage." style="width:100%;" >}}

## Utiliser des variables de modèle pour des graphiques réutilisables {#use-template-variables-for-reusable-charts}

Les variables de modèle vous permettent de créer des dashboards qui fonctionnent sur plusieurs applications, environnements ou versions sans dupliquer les widgets.

Pour ajouter une variable de modèle dans un dashboard :

1. Cliquez sur **Add Variable** en haut du dashboard.
2. Sélectionnez **Metrics** comme source de données.
3. Choisissez une clé de tag telle que `application.name`, `env` ou `version`.

Une fois la variable ajoutée, référencez-la dans les requêtes de widget en utilisant la syntaxe `$variable_name`. Par exemple, filtrez un widget sur `application.name:$application` pour permettre aux utilisateurs de sélectionner l'application à afficher.

## Exemples de graphiques {#charting-examples}

### Suivre les abandons dans le tunnel de conversion par pays {#track-conversion-funnel-drop-off-by-country}

Utilisez un widget **Geomap** avec une métrique personnalisée qui compte les sessions de paiement terminées regroupées par pays. Filtrez sur `@session.type:user` pour exclure le trafic synthétique et regroupez par le tag `@geo.country` pour visualiser où les utilisateurs abandonnent votre tunnel de conversion.

### Surveiller le taux sans crash par version de publication {#monitor-crash-free-rate-by-release-version}

Utilisez un widget **série temporelle** avec le modèle de formule de la section [Combiner des métriques avec des formules](#combine-metrics-with-formulas) pour suivre le taux sans crash au fil du temps. Regroupez par `version` pour comparer la stabilité entre les versions et détecter les régressions introduites par des builds spécifiques.

### Visualiser les tendances de performance de chargement des pages {#visualize-page-load-performance-trends}

Utilisez un widget **Distribution** avec une métrique de distribution pour laquelle l'agrégation par centile est activée afin d'afficher les valeurs P50, P75, P90 et P99. Filtrez sur un nom de vue spécifique pour vous concentrer sur une page critique, telle qu'un flux de paiement ou d'inscription.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /fr/real_user_monitoring/measure_health_with_metrics/create_custom_metrics#percentile-aggregation