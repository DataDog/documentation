---
description: Obtenez des informations sur les requêtes en cours d'exécution et identifiez
  les singularités problématiques.
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/data_collected/
  tag: Documentation
  text: Data Collected
- link: /database_monitoring/troubleshooting/
  tag: Documentation
  text: Dépannage
title: Explorer des échantillons de requête
---
La [page Samples][1] vous aide à comprendre quelles requêtes étaient exécutées à un moment donné. Comparez chaque exécution à la performance moyenne de la requête et des requêtes associées.

La page Samples affiche un instantané des requêtes en cours d'exécution et récemment terminées. Comme il s'agit d'un instantané, elle ne montre pas nécessairement une représentation de _toutes_ les requêtes, mais peut indiquer des proportions.

## Rechercher et filtrer {#search-and-filter}

La page Samples affiche ensemble les requêtes de tous les produits de base de données pris en charge (contrairement à la page Query Metrics, où vous sélectionnez la base de données à explorer). Filtrez sur la facette `source` pour voir les données d'une base de données particulière (Postgres ou MySQL).

Saisissez des tags dans le champ Search pour filtrer la liste des échantillons de requêtes, ou utilisez les facettes affichées à gauche. Les facettes incluent :

- {{< ui >}}Core{{< /ui >}} : Services, sources de produits de base de données (Postgres ou MySQL), host et durée.
- {{< ui >}}Network{{< /ui >}} : Adresse IP et ports client pour les applications ou les proxys qui se connectent à la base de données.
- {{< ui >}}Database{{< /ui >}} : Noms de bases de données, curseur de coût du plan d'exécution, index, curseur de nombre de lignes pour le nombre de lignes renvoyées ou affectées par les requêtes, instructions de requête et utilisateurs.
- {{< ui >}}Postgres and MySQL specific facets{{< /ui >}}

Cliquez sur {{< ui >}}Options{{< /ui >}} pour ajouter des colonnes au tableau. Cliquez sur les en-têtes de colonne pour trier par une métrique particulière.

### Coût du plan d'exécution {#explain-plan-cost}

Le coût du plan d'exécution est une mesure sans unité que la base de données utilise pour comparer deux plans entre eux. Il correspond approximativement au nombre de _éléments_ dans la base de données---blocs ou pages---mais il est principalement utile pour comparer deux plans entre eux, et non pour évaluer un seul plan en termes absolus. Le calcul du coût du plan d'exécution aide la base de données à choisir le plan qu'elle va utiliser.

La page Query Samples vous permet de filtrer, de trier et de comparer les coûts des plans d'exécution de plusieurs requêtes. Dans ce contexte, le coût du plan d'exécution ne doit pas être pris de manière absolue. Une requête avec un coût de plan d'exécution de 8,5 n'est pas nécessairement plus performante qu'une requête avec un coût de 8,7. Mais si deux requêtes ont des coûts très différents alors que vous vous attendiez à ce qu'ils soient similaires, il peut être utile d'enquêter sur la raison. De plus, vous pouvez trier vos requêtes par coût pour voir quelles sont vos requêtes coûteuses, indépendamment de facteurs externes comme la latence réseau.

### Index {#indexes}

Vous pouvez filtrer les requêtes qui ont des plans d'exécution par index de base de données, afin de voir quelles requêtes utilisent un index spécifique. Vous pouvez également trouver les index peu utilisés en sélectionnant une longue période, comme une semaine (pour obtenir un échantillon représentatif des requêtes au fil du temps), puis en examinant les index les moins utilisés (ceux dont le nombre est le plus faible dans la liste des facettes d'index). Vous pouvez ensuite déterminer si les performances gagnées grâce à cet index justifient le coût de son maintien dans la base de données.

### Nombre de lignes {#row-count}

Filtrez ou triez pour trouver les requêtes qui renvoient ou affectent un grand nombre de lignes, sur la période sélectionnée.

### Durée {#duration}

Filtrez ou triez pour trouver les requêtes qui prennent le plus de temps à s'exécuter sur la période sélectionnée. Si vous cherchez à optimiser vos performances globales, vous pouvez retrouver le propriétaire de ces requêtes lentes et discuter de leur amélioration.

### Détails de l'échantillon {#sample-details}

Cliquez sur une requête dans le tableau pour ouvrir sa page Sample Details. Utilisez les tuiles {{< ui >}}Source{{< /ui >}}, {{< ui >}}Host{{< /ui >}} et {{< ui >}}Client IP{{< /ui >}} en haut de la page pour filtrer la page Sample Queries selon les valeurs de cet échantillon, ou pour accéder à d'autres informations Datadog, comme le dashboard du host ou les métriques Network traffic de l'adresse IP du client.

{{< img src="database_monitoring/dbm_sd_actions.png" alt="Tuiles d'action des détails de l'échantillon" style="width:100%;">}}

Par exemple, ouvrez la page Network traffic et regroupez les données par service pour voir quel service exécute la requête depuis cette adresse IP.

Les graphiques montrent les métriques de performance de la requête---nombre d'exécutions, durée et lignes par requête---sur la période spécifiée _s'il s'agit d'une [requête principale][2]_, avec une ligne indiquant la performance pour l'instantané d'échantillon que vous consultez. Si les métriques ne sont pas disponibles parce qu'il ne s'agit pas d'une requête principale, les graphiques sont vides.

{{< img src="database_monitoring/dbm_sd_graphs.png" alt="Graphiques des métriques de performance des requêtes avec l'indicateur This Query" style="width:100%;">}}

La section Explain Plan affiche les statistiques Duration et Cost de l'échantillon actuel _ainsi que_ les moyennes et le p90 de tous les instantanés collectés sur la période.

Le plan d'exécution affiche également des mesures pour chaque nœud (étape) du plan : coût de démarrage, coût total, lignes du plan et largeur du plan. Survolez l'en-tête de colonne pour voir une description de chaque mesure.

{{< img src="database_monitoring/dbm_sd_explain_plan.png" alt="Statistiques des échantillons de plans d'exécution et métriques des étapes" style="width:100%;">}}

Pour SQL Server, les plans d'exécution sont des plans estimés par défaut. Pour collecter également les plans d'exécution réels des instructions lentes, avec les valeurs de leurs paramètres à l'exécution, consultez [Collecte de plans d'exécution réels sur SQL Server][3].

## Explorer d'autres visualisations {#explore-other-visualizations}

Outre la vue en liste par défaut, vous pouvez afficher les données des échantillons de requêtes sous forme de séries temporelles, de classements ou de tableaux en cliquant sur l'un des boutons {{< ui >}}Visualize as{{< /ui >}}. Cela peut offrir d'autres façons efficaces d'examiner les données. Par exemple, pour voir les requêtes les plus lentes s'exécutant dans un centre de données, sélectionnez {{< ui >}}Timeseries{{< /ui >}}, regroupez par `Statement` et représentez graphiquement la durée moyenne :

{{< img src="database_monitoring/dbm_qs_timeseries_viz.png" alt="Recherche des requêtes les plus lentes" style="width:100%;">}}

Ou identifiez une singularité, telle qu'une requête qui s'exécute _généralement_ rapidement, mais qui est parfois lente, en représentant graphiquement sa durée p90 ou p99.

Utilisez les visualisations sous forme de tableau pour produire des résumés de type rapport à partager avec d'autres personnes. Par exemple, créez un tableau des requêtes les moins performantes (p75 Duration) et incluez le coût moyen du plan pour chaque requête :

{{< img src="database_monitoring/dbm_qs_p75_duration_table.png" alt="Tableau des requêtes par durée p75" style="width:100%;">}}

Utilisez le bouton {{< ui >}}Export{{< /ui >}} pour partager les données avec votre équipe d'ingénierie afin d'entamer une discussion sur les points sur lesquels concentrer les efforts d'amélioration.

## Dashboards Database Monitoring {#database-monitoring-dashboards}

Pour accéder rapidement aux dashboards présentant des visualisations de métriques d'infrastructure et de requêtes liées aux bases de données, cliquez sur le lien {{< ui >}}Dashboards{{< /ui >}} en haut de la page. Utilisez les dashboards prêts à l'emploi, ou clonez-les et personnalisez-les pour répondre à vos besoins.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/databases/samples
[2]: /fr/database_monitoring/data_collected/#which-queries-are-tracked
[3]: /fr/database_monitoring/guide/sql_real_execution_plans/