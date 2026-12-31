---
description: Consulter les recommandations pour résoudre de manière proactive les
  problèmes de votre système
further_reading:
- link: https://www.datadoghq.com/blog/database-monitoring-index-recommendations/
  tag: blog
  text: Analyse approfondie des recommandations d'index de Database Monitoring
- link: https://www.datadoghq.com/blog/database-monitoring-query-regressions/
  tag: Blog
  text: Détecter et examiner les régressions de requêtes avec Datadog Database Monitoring
- link: https://www.datadoghq.com/blog/detect-inefficient-index-scans-with-dbm/
  tag: Blog
  text: 'Tous les parcours d''index ne se valent pas : comment nous avons réduit la
    latence des requêtes de plus de 99 %'
- link: https://www.datadoghq.com/blog/dbm-recommendations-sql-server-cpu/
  tag: Blog
  text: Comment Datadog Database Monitoring aide à résoudre les goulots d'étranglement
    CPU de SQL Server
title: Recommandations
---
Les recommandations de Database Monitoring (DBM) attirent l'attention sur les optimisations potentielles et les zones problématiques de votre parc de bases de données.

{{< img src="database_monitoring/recommendations-page.png" alt="La page Recommendations dans Datadog" style="width:90%;" >}}

## Fonctionnement {#how-it-works}

Datadog analyse les métriques et les données échantillonnées de DBM pour identifier les problèmes les plus prioritaires de vos systèmes. Un indicateur de gravité est calculé pour chaque recommandation, mettant en évidence les domaines ayant le plus d'impact sur lesquels se concentrer. Les recommandations de haute gravité peuvent indiquer des problèmes immédiats ou imminents, tandis que les recommandations de moindre gravité peuvent être traitées de manière asynchrone pour préserver de manière proactive la santé des bases de données.

## Types de recommandations pris en charge {#supported-recommendation-types}

| Type de recommandation     | Description                                                                                                                                            | MongoDB                     | MySQL                       | Oracle                      | PostgreSQL                  | SQL Server                  |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|
| {{< ui >}}Function in Filter{{< /ui >}}  | La requête appelle une fonction sur des colonnes filtrées, ce qui entraîne des analyses séquentielles coûteuses qui ne peuvent pas tirer parti des index basés sur les colonnes classiques. |                             |                             |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}High Disk Queue Depth{{< /ui >}} | L'instance de base de données subit une attente d'E/S excessive qui peut ralentir les charges de travail et affecter le débit global. <br><br>**Remarque** : disponible uniquement sur Amazon RDS.  |              | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Impact Blocker{{< /ui >}} | La requête entraîne un temps d'attente important pour les requêtes bloquées.                                                                         |                             |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Row Count{{< /ui >}}      | La requête renvoie un grand nombre de lignes dans son jeu de résultats.                                                                                            |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Long Running Query{{< /ui >}}  | Les durées d'exécution de la requête ont dépassé le seuil de 30 secondes.                                                                                  |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Low Disk Space{{< /ui >}}      | L'instance de base de données manque d'espace disque. <br><br>**Remarque** : disponible uniquement sur Amazon RDS.                                                    |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Missing Index{{< /ui >}}       | Le plan d'exécution de la requête effectue des analyses séquentielles coûteuses. Lorsqu'elle est détectée, Datadog recommande d'utiliser un index pour accélérer la requête.                | <i class='icon-check-bold'> | <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Query Regression{{< /ui >}}       | La durée totale de la requête a connu une augmentation significative.                |                             |  <i class='icon-check-bold'>    |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}Unused Index{{< /ui >}}        | L'index n'a été utilisé dans aucun plan d'exécution récemment.                                                                                           | <i class='icon-check-bold'> |  <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}