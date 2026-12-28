---
aliases:
- /fr/real_user_monitoring/explorer/group/
description: Regroupez et agrégez les événements RUM par champs pour analyser les
  tendances, mesurer les performances et obtenir des informations sur le comportement
  des utilisateurs.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentation
  text: Rechercher des événements
title: Regrouper les événements RUM
---
## Présentation {#overview}

Les événements de Real User Monitoring (RUM) sont précieux, individuellement comme collectivement. La requête de recherche contient des informations permettant d'agréger un sous-ensemble d'événements. 

{{< img src="real_user_monitoring/explorer/group_into_fields-2.png" alt="Section Group into fields de la requête Search" style="width:100%;" >}}

Votre sélection de champs pour regrouper, agréger et mesurer vos événements est conservée lorsque vous passez d'un type de visualisation à un autre.

## Agréger par champs {#aggregate-by-fields}

Tous les événements RUM qui correspondent à votre requête de filtre sont agrégés en groupes basés sur la valeur d'une ou plusieurs facettes d'événement. Vous pouvez extraire les mesures suivantes en plus des agrégats :

- Nombre d'événements par groupe

  {{< img src="real_user_monitoring/explorer/group-count-of-events.png" alt="Regrouper par nombre d'événements" style="width:90%;" >}}

- Nombre de valeurs codées distinctes pour une facette par groupe

  {{< img src="real_user_monitoring/explorer/group-unique-count-coded-values-2.png" alt="Regrouper par nombre de valeurs codées distinctes" style="width:90%;" >}}

- Opérations statistiques (telles que minimum, maximum, moyenne et centiles) sur les valeurs numériques d'une facette par groupe

  {{< img src="real_user_monitoring/explorer/group-statistical-operations-2.png" alt="Regrouper par champs à l'aide d'opérations statistiques" style="width:90%;" >}}

Les événements individuels comportant plusieurs valeurs pour une même facette appartiennent à autant d'agrégats qu'il y a de valeurs. Par exemple, un événement RUM avec les attributs `country:france` et `browser:chrome` est compté une fois dans l'agrégat `country:france` et une fois dans l'agrégat `browser:chrome`.

L'agrégation {{< ui >}}Group into fields{{< /ui >}} prend en charge une dimension pour la visualisation [top list][1] et jusqu'à trois dimensions pour les visualisations [série temporelle][2], [liste][3] et [tableau][4]. Lorsqu'il y a plusieurs dimensions, les valeurs principales sont déterminées en fonction de la première dimension, puis de la deuxième dimension au sein des valeurs principales de la première dimension, puis de la troisième dimension au sein des valeurs principales de la deuxième dimension, et ainsi de suite.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize#top-list
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize#lists
[4]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize#nested-tables