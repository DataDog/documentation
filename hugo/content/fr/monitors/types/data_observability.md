---
description: Surveillez la fraîcheur, le nombre de lignes, les métriques au niveau
  des colonnes et les requêtes SQL personnalisées dans vos entrepôts de données, ainsi
  que les jobs de données ayant échoué ou dont l'exécution est longue.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /data_observability/quality_monitoring/
  tag: Documentation
  text: Quality Monitoring
- link: /data_observability/jobs_monitoring/
  tag: Documentation
  text: Jobs Monitoring
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications de vos monitors
- link: /monitors/downtimes/
  tag: Documentation
  text: Planifier un downtime pour désactiver un monitor
- link: /monitors/status/
  tag: Documentation
  text: Consulter le statut de votre monitor
title: Monitor Data Observability
---
## Présentation {#overview}

Les monitors [Data Observability][1] utilisent la détection d'anomalies qui apprend de la saisonnalité, des tendances et des retours des utilisateurs pour détecter les données retardées, les chargements incomplets et les changements de valeur inattendus avant qu'ils n'affectent les dashboards en aval, les applications d'IA ou les décisions commerciales. Combinés à une traçabilité complète des données et du code, ces monitors aident les équipes à détecter les problèmes tôt, à évaluer l'impact en aval et à les acheminer vers le bon responsable.

Data Observability inclut également des [moniteurs de jobs](#job-monitors), qui alertent lorsque des jobs de données tels que des DAG Airflow, des jobs Databricks ou des modèles dbt échouent ou s'exécutent plus longtemps que prévu.

Les moniteurs de qualité des données prennent en charge les types de métriques suivants :

**Types de métriques au niveau du tableau :**
| Type de métrique | Description |
|---|---|
| Pertinence | Suit le temps écoulé depuis la dernière mise à jour d'un tableau. |
| Nombre de lignes | Suit le nombre de lignes dans un tableau ou une vue. |
| SQL personnalisé | Suit une valeur de métrique personnalisée renvoyée par une requête SQL. |

<!-- vale Datadog.words_case_insensitive = NO -->

**Types de métriques au niveau des colonnes :**
| Type de métrique | Description |
|---|---|
| Pertinence | Suit la date la plus récente observée dans une colonne de type date/heure. |
| Unicité | Suit le pourcentage de valeurs uniques. |
| Nullité | Suit le pourcentage de valeurs nulles. |
| Cardinalité | Suit le nombre de valeurs distinctes. |
| Pourcentage de zéros | Suit le pourcentage de valeurs égales à zéro. |
| Pourcentage de négatifs | Suit le pourcentage de valeurs négatives. |
| Min / Max / Moyenne / Somme / Écart-type | Suit les mesures statistiques sur les valeurs des colonnes. |

<!-- vale Datadog.words_case_insensitive = YES -->

Datadog collecte des métriques telles que le nombre de lignes et la pertinence à partir des métadonnées du système d'entrepôt (par exemple, `INFORMATION_SCHEMA`) lorsqu'elles sont disponibles. Cela évite d'exécuter une requête sur votre entrepôt et réduit les coûts de calcul. Tous les entrepôts n'exposent pas les métadonnées système. Pour les métriques qui ne peuvent pas être collectées à partir des métadonnées système, le monitor exécute une requête directement sur votre entrepôt pour calculer la valeur.

Les moniteurs de qualité des données, de source à cible et de changement de schéma nécessitent que le [Quality Monitoring][2] soit configuré avec au moins un entrepôt de données pris en charge (par exemple, [Snowflake][3], [Databricks][4] ou [BigQuery][5]). Les moniteurs de jobs nécessitent que le [Jobs Monitoring][14] soit configuré pour au moins une technologie prise en charge.

Data Observability propose quatre types de monitors, sélectionnés lors de la première étape du [flux de création de monitor][13] :

| Type de monitor | Ce qu'il surveille |
|---|---|
| Qualité des données | Pertinence, nombre de lignes et métriques au niveau des colonnes sur les tableaux et les colonnes. |
| [Source vers cible](#source-to-target-monitors) | La différence pour une même métrique entre une ressource source et une ressource cible. |
| [Changement de schéma](#schema-change-monitors) | Champs ajoutés, supprimés, renommés ou dont le type a été modifié dans votre entrepôt. |
| [Job](#job-monitors) | Exécutions de jobs ayant échoué et exécutions de jobs trop longues. |

Sauf indication contraire, les sections suivantes décrivent le type de moniteur de qualité des données.

## Création de monitor {#monitor-creation}

Pour créer un monitor Data Observability dans Datadog, accédez à [{{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] ou [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Data Observability{{< /ui >}}][6]. Pour afficher tous les monitors Data Observability existants, consultez la [page des monitors Data Observability][7].

## Choisir les données à surveiller {#choose-data-to-monitor}

Tout d'abord, sélectionnez si vous souhaitez surveiller le niveau {{< ui >}}Table{{< /ui >}} ou {{< ui >}}Column{{< /ui >}} :

{{< img src="monitors/monitor_types/data_observability/entity_type_selection_and_aastra.png" alt="Choisir les données à surveiller : sélecteur de type d'entité, saisie de requête et filtre de relation de lignage" style="width:60%;" >}}

Ensuite, utilisez l'onglet {{< ui >}}Edit{{< /ui >}} pour rechercher des tableaux, des vues ou des colonnes en saisissant des filtres `key:value` dans le champ de recherche.

**Filtrer par nom ou emplacement :**

| Filtrer | Exemple | Description |
|---|---|---|
| Nom | `name:USERS*` | Faire correspondre par nom. Prend en charge les `*` caractères génériques. |
| Schéma | `schema:PROD` | Faire correspondre par schéma. |
| Base de données | `database:ANALYTICS_DB` | Faire correspondre par base de données. |
| Compte | `account:my_account` | Faire correspondre par compte. |

**Filtrer par tag :**

Filtrez sur n'importe quel tag appliqué à vos ressources de données en utilisant la clé de tag comme clé de filtre. Par exemple, si vos ressources sont marquées avec `owner`, `platform` ou `environment`, effectuez une recherche directement sur ces tags :

| Exemple | Description |
|---|---|
| `owner:data-platform-team` | Faire correspondre les ressources marquées avec `owner:data-platform-team`. |
| `platform:snowflake` | Faire correspondre les ressources marquées avec `platform:snowflake`. |
| `environment:production` | Faire correspondre les ressources portant le tag `environment:production`. |

Les filtres de tags prennent en charge les mêmes `*` caractères génériques et citations que les filtres de nom, par exemple `owner:data-*` ou `platform:"Snowflake Prod"`.

**Filtrer par attribut calculé :**

En plus de vos propres tags, Datadog calcule des attributs pour vos ressources de données sur lesquels vous pouvez appliquer des filtres. L'attribut calculé disponible est :

| Attribut | Valeurs | Description |
|---|---|---|
| `lineage_score` | `0.00`, `0.10`, `0.30`, `0.50`, `0.70`, `0.90` ou `1.00` | Une mesure relative de la connectivité d'une ressource dans votre graphe de lignage, basée sur le nombre de ressources en aval qui en dépendent par rapport à d'autres ressources du même type. Les valeurs plus élevées identifient les tableaux, les vues et les colonnes dont dépendent les consommateurs en aval. |

`lineage_score` est réparti dans les niveaux discrets énumérés ci-dessus plutôt que de prendre une valeur continue ; filtrez donc sur l'une de ces valeurs exactes. Faites correspondre un seul niveau, ou combinez des niveaux avec `OR`. Par exemple, `lineage_score:1.00` renvoie vos actifs les plus dépendants, et `lineage_score:(0.90 OR 1.00)` renvoie les deux niveaux supérieurs.

Combinez l'un de ces filtres avec `AND` ou `OR`, utilisez des parenthèses pour regrouper les conditions, et ajoutez le préfixe `-` pour exclure.

Les valeurs de filtre ne sont pas sensibles à la casse. Par exemple, `name:users*` et `name:USERS*` correspondent aux mêmes tableaux.

**Exemples :**

| Objectif | Requête |
|---|---|
| Tous les tableaux du schéma PROD, à l'exclusion des tableaux temporaires | `schema:PROD AND -name:TEMP*` |
| Tous les tableaux du schéma PROD sauf un tableau | `schema:PROD AND -name:ORDERS_BACKUP` |
| Tous les tableaux du schéma PROD à l'exception des tableaux marqués `monitoring:skip` | `schema:PROD AND -monitoring:skip` |
| Toutes les colonnes d'horodatage | `name:*_AT OR name:*_TIMESTAMP` |
| Tableaux dans PROD ou STAGING pour une base de données spécifique | `database:ANALYTICS_DB AND (schema:PROD OR schema:STAGING)` |
| Tableaux appartenant à une équipe spécifique | `owner:data-platform-team` |
| Les tableaux les plus dépendants dans une base de données | `database:ANALYTICS_DB AND lineage_score:1.00` |

**Filtrer par relation de lignage :**

Pour limiter votre sélection aux actifs connectés à un autre actif dans votre graphe de lignage, cliquez sur {{< ui >}}Add Relation Filter{{< /ui >}}. Choisissez {{< ui >}}Upstream of{{< /ui >}} ou {{< ui >}}Downstream of{{< /ui >}}, puis sélectionnez un actif spécifique ou utilisez les mêmes filtres `key:value` pour faire correspondre un ensemble d'actifs. Par exemple, surveillez chaque tableau situé en amont d'un dashboard critique, ou chaque colonne située en aval d'un tableau source spécifique.

**Filtrer par relation hiérarchique :**

Pour limiter votre sélection aux actifs qui sont parents ou enfants d'un autre actif dans votre graphe de lignage, cliquez sur {{< ui >}}Add Relation Filter{{< /ui >}}. Choisissez {{< ui >}}Parent of{{< /ui >}} ou {{< ui >}}Child of{{< /ui >}}, puis sélectionnez un actif spécifique ou utilisez les mêmes filtres `key:value` pour faire correspondre un ensemble d'actifs. Par exemple, surveillez chaque tableau qui possède une colonne `revenue`, ou chaque tableau situé dans un schéma critique.

Un seul monitor peut suivre jusqu'à 5 000 tableaux, vues ou colonnes. Cette limite ne peut pas être augmentée. Si votre requête en correspond davantage, répartissez-les sur plusieurs monitors.

Le moniteur couvre également les ressources créées à l'avenir qui correspondent à la requête. Si aucune ressource ne correspond, il n'évalue rien tant qu'une ressource correspondante n'est pas créée.

## Sélectionnez votre type de métrique {#select-your-metric-type}

Choisissez un type de métrique en fonction du signal de qualité des données que vous souhaitez suivre. Chaque monitor suit un type de métrique.

{{< tabs >}}
{{% tab "Pertinence" %}}

Le type de métrique {{< ui >}}Freshness{{< /ui >}} détecte quand les données n'ont pas été mises à jour dans une fenêtre temporelle attendue. Utilisez-le pour détecter des données obsolètes avant qu'elles n'affectent les rapports ou les modèles en aval.

- **La fraîcheur du tableau** suit le temps écoulé depuis la dernière mise à jour du tableau, en utilisant la définition de mise à jour de l'entrepôt de données. Par exemple, Snowflake utilise `LAST_ALTERED`, et Databricks utilise le dernier commit dans l'historique du tableau. La pertinence de tableau n'est pas disponible pour les vues ou pour les entrepôts de données qui ne fournissent pas d'horodatages mis à jour pour les tableaux dans les métadonnées système. Utilisez plutôt la pertinence au niveau de la colonne.
La - **pertinence de colonne** suit la date la plus récente observée dans une colonne de type date/heure.

{{% /tab %}}
{{% tab "Nombre de lignes" %}}

Le type de métrique {{< ui >}}Row Count{{< /ui >}} suit les changements du nombre de lignes dans vos tableaux. Utilisez-le pour détecter des baisses ou des pics inattendus dans les données qui pourraient indiquer des échecs de pipeline ou des problèmes en amont.

{{% /tab %}}
{{% tab "Métrique de colonne" %}}

Les types de métrique {{< ui >}}Column{{< /ui >}} suivent des métriques au niveau de la colonne pour détecter une dérive des données ou une dégradation de la qualité. Faites votre choix parmi les éléments suivants :

<!-- vale Datadog.words_case_insensitive = NO -->

| Métrique | Description |
|---|---|
| {{< ui >}}Uniqueness{{< /ui >}} | Le pourcentage de valeurs dans une colonne qui sont uniques. |
| {{< ui >}}Nullness{{< /ui >}} | Le pourcentage de valeurs nulles dans une colonne. |
| {{< ui >}}Cardinality{{< /ui >}} | Le nombre de valeurs distinctes dans une colonne. |
| {{< ui >}}Percent Zero{{< /ui >}} | Le pourcentage de valeurs égales à zéro dans une colonne. |
| {{< ui >}}Percent Negative{{< /ui >}} | Le pourcentage de valeurs négatives dans une colonne. |
| {{< ui >}}Min{{< /ui >}} | Le minimum de toutes les valeurs dans une colonne. |
| {{< ui >}}Max{{< /ui >}} | Le maximum de toutes les valeurs dans une colonne. |
| {{< ui >}}Mean{{< /ui >}} | La moyenne de toutes les valeurs dans une colonne. |
| {{< ui >}}Standard Deviation{{< /ui >}} | La mesure de la variation au sein des valeurs dans une colonne. |
| {{< ui >}}Sum{{< /ui >}} | La somme de toutes les valeurs dans une colonne. |

<div class="alert alert-info">Certaines métriques de colonne ne sont disponibles que pour des types de colonne spécifiques. Les métriques numériques (Pourcentage de zéro, Pourcentage de négatif, Min, Max, Moyenne, Écart-type, Somme) nécessitent des colonnes numériques.</div>

<!-- vale Datadog.words_case_insensitive = YES -->

{{% /tab %}}
{{% tab "SQL personnalisé" %}}

Le type de métrique {{< ui >}}Custom SQL{{< /ui >}} suit une valeur de métrique personnalisée renvoyée par une requête SQL que vous définissez. Utilisez-le lorsque les types de métriques intégrés ne couvrent pas votre cas d'utilisation, comme la surveillance de règles de qualité de données spécifiques à l'entreprise.

1. Sélectionnez un type de modèle qui décrit la valeur renvoyée par votre requête :
    - {{< ui >}}Default{{< /ui >}} : La requête renvoie une valeur scalaire. Utilisez ceci dans la plupart des cas.
    - {{< ui >}}Freshness{{< /ui >}} : La requête renvoie la différence (en secondes) entre l'heure actuelle et la dernière fois qu'un événement s'est produit.
    - {{< ui >}}Percentage{{< /ui >}} : La requête renvoie une valeur en pourcentage comprise entre 0 et 100.
2. Rédigez une requête SQL qui renvoie une valeur numérique, par exemple : `SELECT COUNT(*) as dd_value FROM ANALYTICS_DB.PROD.ORDERS WHERE STATUS = 'FAILED'`. Si la requête renvoie plusieurs colonnes, attribuez à la colonne de valeur l'alias `dd_value`.
3. Cliquez sur {{< ui >}}Validate{{< /ui >}}. Pour les entrepôts de données, Datadog exécute la requête sur votre entrepôt et vérifie le résultat. Pour les bases de données qui se connectent via le Datadog Agent, comme [PostgreSQL][24], Datadog vérifie la syntaxe de la requête sans l'exécuter.

Pour suivre une valeur pour chaque groupe, renvoyez les colonnes de groupe avec `dd_value`, par exemple avec une clause `GROUP BY`. Chaque ligne renvoyée est évaluée comme un groupe distinct. Lorsque la validation exécute la requête et renvoie des lignes, Datadog détecte les colonnes de groupe. Pour les bases de données qui se connectent via le Datadog Agent, ou si Datadog ne détecte pas les colonnes de groupe, saisissez-les dans le champ {{< ui >}}Group by{{< /ui >}}, séparées par des virgules (par exemple, `column_a, column_b`).

Lorsque la validation exécute la requête sur un entrepôt de données, elle peut signaler les erreurs suivantes :

| Erreur | Cause |
|---|---|
| `The query must alias its result as "dd_value"` | La requête renvoie plus d'une colonne sans colonne de valeur reconnue. |
| `The query result must be numeric` | La colonne de valeur contient une valeur qui ne peut pas être lue comme un nombre. |
| `No rows were returned` | La requête n'a renvoyé aucune ligne. |
| `Custom SQL monitors can't group by timestamp values` | Une colonne de groupe contient des valeurs d'horodatage. |
| `More groups were returned than are allowed` | La requête a renvoyé plus de groupes que ne le permet la limite de groupes. Pour la limite, consultez la section [Group by](#group-by). |

<div class="alert alert-warning">Datadog stocke le <code>dd_value</code> résultat et la valeur de chaque colonne groupée. Évitez de grouper par des colonnes contenant des données sensibles. Pour plus de détails, consultez <a href="/data_observability/quality_monitoring/#data-sent-to-datadog">Données envoyées à Datadog</a>.</div>

**Remarque** : Chaque monitor SQL personnalisé compte comme un tableau surveillé individuel à des fins de facturation.

{{< img src="monitors/monitor_types/data_observability/custom_sql_example.png" alt="Champ de saisie pour la création d'un monitor SQL personnalisé." style="width:60%;" >}}

[24]: /fr/data_observability/quality_monitoring/transactional_databases/postgres/
{{% /tab %}}
{{< /tabs >}}

## Configurer le monitor {#configure-monitor}

### Méthode de détection {#detection-method}

Sélectionnez une méthode de détection :

- {{< ui >}}Anomalies{{< /ui >}} : Alertez lorsque la métrique s'écarte d'un modèle attendu. Aucune valeur seuil n'est requise. Avant de pouvoir déclencher des alertes, le modèle d'anomalie s'entraîne, généralement pendant 3 à 7 jours pour un moniteur qui s'exécute plus d'une fois par jour, ou 9 jours pour un moniteur qui s'exécute une fois par jour. Certaines métriques, telles que la fraîcheur et la durée du job, suivent des règles différentes. Consultez [Période d'entraînement dans le guide de détection d'anomalies][17]. Pendant la période d'entraînement, le moniteur ne déclenche pas d'alertes et est affiché en bleu. Une fois l'entraînement terminé, le monitor est affiché en vert lorsqu'il est dans un état normal et en rouge lorsqu'il est dans un état singulier.
- {{< ui >}}Thresholds{{< /ui >}} : alerte lorsque la métrique dépasse une valeur prédéfinie. Choisissez l'opérateur de comparaison ({{< ui >}}more than{{< /ui >}}, {{< ui >}}more than or equal to{{< /ui >}}, {{< ui >}}less than{{< /ui >}}, {{< ui >}}less than or equal to{{< /ui >}}, {{< ui >}}equal to{{< /ui >}} ou {{< ui >}}not equal to{{< /ui >}}), puis définissez un {{< ui >}}Alert threshold{{< /ui >}} (requis) et, éventuellement, un {{< ui >}}Warning threshold{{< /ui >}}. Pour plus de détails, consultez [Configure Monitors][8].

<!-- vale Datadog.headings = NO -->

### Clause WHERE {#where-clause}

<!-- vale Datadog.headings = YES -->

Ajoutez une clause {{< ui >}}WHERE{{< /ui >}} pour filtrer les données évaluées par le monitor. Ceci est utile pour surveiller des segments de données spécifiques ou uniquement des enregistrements récents. Par exemple :

- `created_at >= DATEADD(day, -7, CURRENT_TIMESTAMP())` : surveillez uniquement les lignes de la semaine passée.
- `region = 'US'` : surveillez uniquement les données d'une région spécifique.

### Grouper par {#group-by}

Vous pouvez ajouter une clause {{< ui >}}Group by{{< /ui >}} pour diviser un seul monitor en plusieurs groupes, chacun étant évalué indépendamment. Par exemple, le regroupement d'un monitor de nombre de lignes par une colonne `REGION` produit une alerte distincte pour chaque zone géographique.

{{< img src="monitors/monitor_types/data_observability/group_by_column_selection.png" alt="Champ de saisie pour sélectionner les dimensions GROUP BY." style="width:80%;" >}}

La limite est de 500 groupes par moniteur.

### Données manquantes {#missing-data}

Dans le menu déroulant {{< ui >}}If data is missing to evaluate{{< /ui >}}, sélectionnez ce que le monitor signale lorsqu'aucune donnée n'est disponible pour une évaluation.

### Configuration du modèle {#model-configuration}

Pour les moniteurs utilisant la méthode de détection {{< ui >}}Anomalies{{< /ui >}}, développez la section {{< ui >}}Model configuration{{< /ui >}} repliée pour affiner le comportement du modèle. La configuration du modèle fait partie de la définition du moniteur ; pour la modifier sur un moniteur existant, modifiez le moniteur. La configuration du modèle est distincte des annotations liées, que vous ajoutez depuis la page d'état du moniteur. Consultez la section [Annoter les limites](#annotate-bounds).

| Setting | Description |
|---|---|
| {{< ui >}}Alert direction{{< /ui >}} | Indique si le moniteur déclenche une alerte lorsque la valeur dépasse la limite supérieure, passe sous la limite inférieure, ou dans les deux cas. La valeur par défaut est {{< ui >}}Above or below{{< /ui >}}. |
| {{< ui >}}Alert after N consecutive anomalies{{< /ui >}} | Le nombre d'évaluations ayant échoué consécutivement avant que le monitor n'envoie une alerte. Configurez ce paramètre pour supprimer les pics isolés. |
| {{< ui >}}Minimum upper bound size{{< /ui >}} | La distance minimale entre la valeur prédite et la limite supérieure, dans les unités de la métrique. La fraîcheur utilise les secondes, la durée du job utilise les nanosecondes, et les métriques de pourcentage, telles que le taux de valeurs nulles, utilisent des points de pourcentage. Toutes les autres métriques utilisent la valeur de la métrique, comme les lignes pour le nombre de lignes, les valeurs distinctes pour la cardinalité, ou la valeur renvoyée pour le SQL personnalisé. Par exemple, une valeur de `1000` sur un moniteur de nombre de lignes maintient la limite supérieure au moins 1 000 lignes au-dessus de la valeur prédite. Une valeur de `3600` sur un moniteur de fraîcheur maintient la limite supérieure au moins une heure au-dessus de la valeur prédite, et une valeur de `60000000000` sur un moniteur de durée du job la maintient au moins une minute au-dessus. Le modèle peut toujours définir une limite plus large. |
| {{< ui >}}Minimum lower bound size{{< /ui >}} | La distance minimale entre la valeur prédite et la limite inférieure, dans les mêmes unités que {{< ui >}}Minimum upper bound size{{< /ui >}}. Par exemple, une valeur de `1000` sur un moniteur de nombre de lignes maintient la limite inférieure au moins 1 000 lignes en dessous de la valeur prédite. Le modèle peut toujours définir une limite plus large. Pour les moniteurs de fraîcheur, ce paramètre ne contrôle pas la limite inférieure. |
| {{< ui >}}Sensitivity{{< /ui >}} | Contrôle la largeur des limites attendues, par rapport à la variation normale de la métrique. Déplacez le curseur vers {{< ui >}}Fewer alerts{{< /ui >}} pour des limites plus larges, ou vers {{< ui >}}More alerts{{< /ui >}} pour des limites plus étroites. Le curseur définit un multiplicateur de largeur de limite dont les valeurs correspondent approximativement à des nombres d'écarts-types. La valeur par défaut est `3`, et la plage va de `0.1` (limites les plus étroites) à `6` (limites les plus larges). Dans l'API, définissez cette valeur avec l'option `sensitivity`. Les tailles minimales des limites configurées s'appliquent toujours. |
| {{< ui >}}Model Instructions{{< /ui >}} | Fournit un contexte en langage clair, jusqu'à 500 caractères, sur le comportement de la métrique que vous attendez et pour lequel vous ne souhaitez pas recevoir d'alertes. Par exemple : `Don't alert on large increases during US holidays`. Un réviseur IA lit ces instructions lorsqu'une valeur tombe en dehors des limites. Consultez [Instructions du modèle dans le guide de détection d'anomalies][18]. |

Utilisez les directives suivantes pour régler un moniteur :

- Pour obtenir plus ou moins d'alertes sur l'ensemble de la série, ajustez {{< ui >}}Sensitivity{{< /ui >}}. Les limites sont mises à l'échelle en fonction de la variation normale de la métrique.
- Pour éviter les alertes sur des écarts inférieurs à une quantité fixe, comme moins de 1 000 lignes par rapport à la valeur prédite, définissez une taille de limite minimale.
- Pour corriger la façon dont le modèle a traité des points spécifiques, comme une alerte manquée ou une fausse alerte, annotez les limites. Consultez la section [Annoter les limites](#annotate-bounds).
- Pour recevoir des alertes uniquement d'un côté des limites attendues, sélectionnez un {{< ui >}}Alert direction{{< /ui >}}. Pour les moniteurs définis avec la [Monitors API][19] ou Terraform, définissez `model_bounds_override` dans `monitor_options.model_configuration` sur `UPPER_ONLY` ou `LOWER_ONLY`. Laissez-le non défini pour recevoir des alertes des deux côtés.

### Planning du monitor {#monitor-schedule}

Définissez la fréquence à laquelle le monitor évalue vos données :

- {{< ui >}}Scheduled{{< /ui >}} : Le monitor s'exécute selon une cadence fixe. Sous {{< ui >}}Run this monitor{{< /ui >}}, sélectionnez {{< ui >}}Default schedule{{< /ui >}}, {{< ui >}}Hourly{{< /ui >}}, {{< ui >}}Every 3 hours{{< /ui >}}, {{< ui >}}Every 6 hours{{< /ui >}}, {{< ui >}}Every 12 hours{{< /ui >}}, {{< ui >}}Daily{{< /ui >}} ou {{< ui >}}Custom schedule{{< /ui >}}.
- {{< ui >}}Manual{{< /ui >}} (Preview) : Le moniteur ne s'exécute que lorsqu'il est déclenché par programmation avec l'[API Data Observability][10]. Pour établir un historique pour la détection d'anomalies, planifiez son déclenchement.
    - Dans l'interface utilisateur, utilisez une métrique Custom SQL ou une métrique au niveau de la colonne. Row Count et Freshness ne sont pas pris en charge.
    - Les moniteurs manuels ne s'exécutent pas sur les bases de données qui se connectent via le Datadog Agent, comme [PostgreSQL][24].
    - Un nouveau moniteur n'affiche aucune valeur avant sa première exécution. Les modifications apportées à vos données apparaissent après la prochaine exécution.

{{< ui >}}Default schedule{{< /ui >}} est sélectionné pour les nouveaux moniteurs de qualité des données. Il suit la cadence de collecte des métriques pour les ressources sélectionnées, généralement toutes les heures, et l'option affiche la cadence résultante. Les moniteurs source-cible ne proposent pas {{< ui >}}Default schedule{{< /ui >}} et commencent par {{< ui >}}Hourly{{< /ui >}}.

Pour définir votre propre cadence, sélectionnez {{< ui >}}Custom schedule{{< /ui >}} et saisissez une expression cron dans le champ {{< ui >}}Cron tab{{< /ui >}}. Les expressions cron sont évaluées en UTC. Un planning personnalisé peut s'exécuter toutes les 15 minutes. {{< ui >}}Next 3 Runs{{< /ui >}} répertorie les prochaines exécutions dans votre fuseau horaire Datadog, afin que vous puissiez confirmer l'expression avant de l'enregistrer.

Pour les intervalles prédéfinis, {{< ui >}}Starting from{{< /ui >}} définit l'heure des exécutions dans votre fuseau horaire Datadog. Datadog convertit cette heure en UTC avec le décalage actuel de votre fuseau horaire. Les plannings sont enregistrés en UTC et ne s'ajustent pas à l'heure d'été. Si votre fuseau horaire observe l'heure d'été, l'heure locale de chaque exécution se décale d'une heure lors du changement d'heure.

Si vous modifiez un moniteur et basculez entre {{< ui >}}Scheduled{{< /ui >}} et {{< ui >}}Manual{{< /ui >}}, le moniteur cesse d'afficher les valeurs du planning précédent après l'enregistrement. Datadog conserve ces valeurs et les affiche à nouveau si vous revenez en arrière.

### Définissez les conditions d'alerte {#set-alert-conditions}

Choisissez un type d'agrégation :

<!-- vale Datadog.words_case_insensitive = NO -->

- {{< ui >}}Simple Alert{{< /ui >}} : Envoyez une notification unique lorsqu'un tableau ou une colonne surveillé(e) remplit la condition.
- {{< ui >}}Multi Alert{{< /ui >}} : Envoyez une notification pour chaque groupe remplissant la condition. Personnalisez les dimensions de regroupement (par exemple, `table`, `schema`, `database`) pour contrôler la granularité des alertes. Par exemple, le regroupement par `schema` n'envoie qu'une seule alerte par schéma, regroupant tous les tableaux concernés pour réduire le bruit.

<!-- vale Datadog.words_case_insensitive = YES -->

### Exemple de notification {#example-notification}

{{< tabs >}}
{{% tab "Seuil" %}}

{{< code-block lang="text" >}}
{{#is_alert}}
Data quality issue detected on {{database.name}}.{{schema.name}}.{{table.name}}:
current value {{value}} has breached the threshold of {{threshold}}.
{{/is_alert}}

{{#is_recovery}}
Data quality issue on {{database.name}}.{{schema.name}}.{{table.name}} has recovered.
Current value {{value}} is within the threshold of {{threshold}}.
{{/is_recovery}}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Anomalie" %}}

{{< code-block lang="text" >}}
{{#is_alert}}
Anomaly detected on {{database.name}}.{{schema.name}}.{{table.name}}:
observed value {{observed}} is outside the expected range of {{lower_bound}} to {{upper_bound}}
(predicted: {{predicted}}).
{{/is_alert}}

{{#is_recovery}}
{{database.name}}.{{schema.name}}.{{table.name}} has recovered.
Observed value {{observed}} is within the expected range.
{{/is_recovery}}
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## monitors de la source à la cible {#source-to-target-monitors}

Un monitor de la source à la cible compare la même métrique sur deux actifs de données et envoie une alerte lorsque les deux valeurs divergent. D'autres monitors Data Observability suivent si un seul actif est récent ou complet. Un monitor de la source à la cible suit si la copie arrivée à destination correspond à ce qui a quitté la source.

Lorsqu'un pipeline déplace des données entre des systèmes, les échecs partiels ressemblent rarement à des échecs. Si 100 000 lignes quittent un tableau source et que 99 850 lignes arrivent à destination, un monitor de nombre de lignes sur la destination seule voit une valeur plausible. La comparaison des deux actifs met en évidence l'écart.

Utilisez un monitor de la source à la cible pour :

- Valider la réplication de Postgres vers Databricks.
- Réconciliez deux bases de données au sein du même compte Snowflake, par exemple une base de données de qualité par rapport à la production.
- Vérifiez une migration de Redshift vers BigQuery avant le basculement, en exécutant les deux systèmes côte à côte et en confirmant qu'ils correspondent.
- Confirmez qu'une transformation ne supprime pas de lignes entre son entrée et sa sortie.

Les monitors « source vers cible » sont disponibles dans toutes les régions, à l'exception de GovCloud.

### Créer un monitor de la source à la cible {#create-a-source-to-target-monitor}

<!-- vale Datadog.words_case_insensitive = NO -->

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] et sélectionnez {{< ui >}}Source to Target{{< /ui >}}.
2. Sous {{< ui >}}Define the pair{{< /ui >}}, définissez {{< ui >}}Compare at{{< /ui >}} sur {{< ui >}}Table level{{< /ui >}} ou {{< ui >}}Column level{{< /ui >}}.
3. Sous {{< ui >}}Source{{< /ui >}}, sélectionnez la source de données et l'actif à comparer.
4. Sous {{< ui >}}Target{{< /ui >}}, sélectionnez la source de données et l'actif à surveiller. La source et la cible peuvent provenir de sources de données différentes ou de la même source.
5. Sous {{< ui >}}Select your metric type{{< /ui >}}, choisissez la métrique à comparer. Les monitors « source vers cible » prennent en charge les mêmes types de métriques que les autres monitors Data Observability, notamment le nombre de lignes, la pertinence, la nullité, l'unicité, la cardinalité et {{< ui >}}Custom SQL{{< /ui >}}.
6. Définissez {{< ui >}}Format{{< /ui >}} pour contrôler la manière dont la comparaison est exprimée :
    - {{< ui >}}Difference{{< /ui >}} : la valeur cible moins la valeur source. Une valeur négative signifie que la cible a moins que la source.
    - {{< ui >}}Percent Difference{{< /ui >}} : la même différence en pourcentage de la valeur source.
7. Configurez la méthode de détection, le planning et les notifications comme décrit dans [Configurer le moniteur](#configure-monitor).

<!-- vale Datadog.words_case_insensitive = YES -->

La source et la cible possèdent chacune leur propre clause {{< ui >}}WHERE{{< /ui >}} facultative sous {{< ui >}}Filter & group{{< /ui >}}. Si vous filtrez par date, utilisez le même filtre de date des deux côtés afin que les deux valeurs couvrent la même période.

Le panneau {{< ui >}}Preview Monitor Evaluation{{< /ui >}} affiche la source et la cible identifiées, ainsi qu'un aperçu de la métrique sélectionnée.

L'actif surveillé est la cible, le monitor apparaît donc sur la page d'état de la cible.

### Comparer une métrique personnalisée {#compare-a-custom-metric}

Lorsque le type de métrique est {{< ui >}}Custom SQL{{< /ui >}}, fournissez une requête pour la source et une requête pour la cible. Chaque requête s'exécute dans l'entrepôt de l'actif que vous avez sélectionné pour ce côté. Une requête peut lire à partir de plusieurs tableaux, par exemple avec une jointure. Chaque requête doit renvoyer une valeur numérique. Si une requête renvoie plusieurs colonnes, créez un alias pour la colonne de valeur sous le nom `dd_value`, comme décrit dans l'onglet Custom SQL de la section [Sélectionnez votre type de métrique](#select-your-metric-type). Les deux requêtes doivent renvoyer la même forme, par exemple une ligne avec une colonne numérique.

Une clause {{< ui >}}WHERE{{< /ui >}} n'est pas acceptée pour ce type de métrique. Incluez tout filtrage dans chaque requête et appliquez le même filtre de date dans les deux requêtes.

### Évaluation {#evaluation}

La différence entre la source et la cible est enregistrée en tant que métrique distincte ; un monitor source vers cible est donc évalué par les mêmes méthodes de détection que tout autre monitor Data Observability, y compris la détection d'anomalies. Les deux côtés sont mesurés selon le planning du moniteur plutôt que de suivre la cadence de collecte par défaut de chaque entrepôt.

La méthode de détection {{< ui >}}Anomalies{{< /ui >}} apprend la différence habituelle entre la source et la cible à partir de l'historique du moniteur. Une différence qui existe déjà lors de la création du moniteur fait partie de la plage attendue, de sorte que le moniteur ne génère pas d'alerte à ce sujet. Pour exiger que les deux côtés correspondent, sélectionnez {{< ui >}}Thresholds{{< /ui >}}, définissez la comparaison sur {{< ui >}}not equal to{{< /ui >}} et définissez {{< ui >}}Alert threshold{{< /ui >}} sur `0`.

## Monitors de changement de schéma {#schema-change-monitors}

Un monitor de changement de schéma vous alerte lorsque la structure de vos données change, plutôt que lorsque leur contenu change. Utilisez-le pour détecter un changement en amont avant qu'il n'interrompe un pipeline ou un dashboard en aval. Par exemple, le moniteur peut alerter en cas de suppression d'une colonne, de renommage d'un tableau ou de changement de type de données d'une colonne.

Les monitors de changement de schéma détectent quatre types de changements dans les bases de données, les schémas, les tableaux et les colonnes :

| Type de changement | `change_type` valeur | Description |
|---|---|---|
| Added | `added` | Création d'un schéma, d'un tableau ou d'une colonne. Les nouvelles bases de données ne sont pas signalées comme ajoutées. |
| Removed | `removed` | Suppression d'une base de données, d'un schéma, d'un tableau ou d'une colonne. Lorsqu'une base de données, un schéma ou un tableau est supprimé, chaque objet contenu dans cet élément est également signalé comme supprimé. |
| Renamed | `renamed` | Un tableau a été renommé. Datadog détecte un renommage lorsqu'un nouveau tableau doté des mêmes colonnes et types de données remplace l'ancien tableau dans le même schéma. Sinon, le renommage apparaît comme un tableau supprimé et un tableau ajouté. Une colonne renommée apparaît comme une colonne supprimée et une colonne ajoutée. |
| Type changed | `type_changed` | Le type de données d'une colonne a changé, par exemple de `INTEGER` à `STRING`, ou le type d'un tableau a changé, par exemple d'un tableau à une vue. |

Les changements de schéma sont détectés pour Snowflake, BigQuery, Databricks, Redshift et ClickHouse Cloud. Data Observability pour [ClickHouse Cloud][25] est en Preview.

### Créer un monitor de changement de schéma {#create-a-schema-change-monitor}

1. Accédez à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Schema Change{{< /ui >}}][11].
2. Sous {{< ui >}}Warehouse{{< /ui >}}, sélectionnez l'entrepôt à surveiller.
3. Sous {{< ui >}}Watch at{{< /ui >}}, sélectionnez le niveau schéma, tableau ou colonne.
4. Vous pouvez également saisir une recherche pour limiter les changements pour lesquels le moniteur déclenche des alertes. Consultez la section [Filtrer les changements de schéma](#filter-schema-changes).
5. Choisissez de surveiller tous les actifs correspondants ou uniquement les actifs que vous sélectionnez.
6. Configurez les notifications comme décrit dans [Configurer le moniteur](#configure-monitor).

Un monitor de changement de schéma ne prend pas de type de métrique ni de méthode de détection car il alerte sur un changement structurel plutôt que sur une valeur mesurée dépassant une limite.

### Filtrer les changements de schéma {#filter-schema-changes}

La recherche de changements de schéma accepte les champs suivants :

| Champ | Correspond à |
|---|---|
| `database` | Le nom de la base de données. |
| `schema` | Le nom du schéma. |
| `table` | Le nom du tableau. |
| `column` | Le nom de la colonne. |
| `change_type` | Le type de changement : `added`, `removed`, `renamed` ou `type_changed`. |

Les champs disponibles dépendent du niveau sélectionné. Par exemple, `column` est disponible au niveau de la colonne, et `table` est disponible aux niveaux du tableau et de la colonne. Pour choisir le niveau de modification à surveiller, utilisez le paramètre {{< ui >}}Watch at{{< /ui >}}.

Combinez les champs avec `AND` ou `OR`, et faites précéder un terme de `-` pour exclure les modifications qui y correspondent. Pour effectuer une correspondance par nom, utilisez le champ `table` ou `column`. Utilisez `*` comme caractère générique, par exemple `table:orders*`.

<div class="alert alert-warning">Une recherche avec une syntaxe non valide, un champ non pris en charge ou du texte sans nom de champ ne correspond à aucune modification, le moniteur n'envoie donc jamais d'alerte.</div>

Pour alerter sur un seul type de changement, filtrez sur `change_type`. Par exemple :

| Objectif | Recherche |
|---|---|
| Alerter uniquement lorsqu'un objet est supprimé | `change_type:removed` |
| Alerter sur les modifications apportées aux tableaux dont les noms commencent par `orders` | `table:orders*` |
| Alerter sur chaque modification à l'exception des ajouts | `-change_type:added` |

### Parcourir les changements de schéma détectés {#browse-detected-schema-changes}

Pour voir les changements que Datadog a détectés sans créer de monitor, allez dans [{{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Schema Changes{{< /ui >}}][12]. Filtrez par plateforme, compte, base de données, schéma ou type de changement, et développez une entrée pour voir les colonnes affectées et leurs types de données.

Les changements sont détectés lorsque Datadog collecte ensuite les métadonnées de schéma depuis votre entrepôt et compare la structure actuelle avec celle précédemment collectée.

## Moniteurs de jobs {#job-monitors}

Un moniteur de jobs évalue chaque exécution des jobs que vous sélectionnez et alerte lorsqu'une exécution échoue ou prend trop de temps. Les moniteurs de jobs nécessitent la configuration de [Jobs Monitoring][14] pour au moins une technologie prise en charge.

Les moniteurs de jobs prennent en charge deux vérifications :

| Vérification | Alerte lorsque |
|---|---|
| [Échec de job](#job-failure) | Un nombre défini d'exécutions consécutives d'un job échouent. |
| [Durée du job](#job-duration) | Une exécution dépasse un seuil fixe ou dure plus longtemps que la normale lorsque la méthode de détection {{< ui >}}Anomalies{{< /ui >}} est utilisée. |

Vous pouvez ajouter les deux vérifications dans une seule définition de moniteur. Datadog crée alors deux moniteurs, un pour les échecs et un pour la durée, qui partagent les mêmes jobs et paramètres de notification.

### Créer un moniteur de jobs {#create-a-job-monitor}

1. Accédez à la [page de création du moniteur de jobs][15].
2. Sous {{< ui >}}Select jobs{{< /ui >}}, choisissez les jobs à surveiller :
    - Dans {{< ui >}}Technology{{< /ui >}}, sélectionnez le type de job. Vous ne pouvez pas modifier la technologie après avoir créé le moniteur.
    - Dans {{< ui >}}Filter to jobs{{< /ui >}}, recherchez des jobs par nom ou filtrez-les à l'aide de balises `key:value` ou d'attributs pour sélectionner un ensemble de jobs.
    - Dans {{< ui >}}Filter runs{{< /ui >}}, filtrez les exécutions surveillées par des balises ou des attributs qui changent à chaque exécution d'un même job. Cette option est disponible uniquement pour les DAG et tâches Airflow, les jobs Databricks et les jobs OpenLineage personnalisés.

    {{< img src="monitors/monitor_types/data_observability/job_monitor_select_jobs.png" alt="L'étape Select jobs, avec DAG comme technologie sélectionnée, un filtre sur le nom appliqué et deux jobs correspondants répertoriés." style="width:100%;" >}}

3. Sous {{< ui >}}Add checks{{< /ui >}}, sélectionnez {{< ui >}}Job failure{{< /ui >}}, {{< ui >}}Job duration{{< /ui >}} ou les deux. Configurez chaque vérification comme décrit dans [Échec de job](#job-failure) et [Durée du job](#job-duration).
4. Sous {{< ui >}}Notify & schedule{{< /ui >}}, saisissez un nom de moniteur et un message. Les alertes d'échec de job incluent déjà le nom du job, le nombre d'échecs, l'erreur et des liens vers le job et l'exécution ayant échoué. Utilisez le message pour le routage, les @mentions et le contexte de l'équipe.
5. Sous {{< ui >}}Permissions{{< /ui >}}, restreignez éventuellement qui peut modifier le moniteur.
6. Examinez les paramètres du moniteur et créez le moniteur.

### Group by pour les moniteurs de jobs {#group-by-for-job-monitors}

Chaque vérification est regroupée par les attributs qui identifient un job dans la technologie sélectionnée, afin d'alerter séparément pour chaque job. Le tableau suivant répertorie les balises {{< ui >}}Group by{{< /ui >}} requises pour chaque technologie. Vous pouvez ajouter des balises pour alerter séparément sur les différentes exécutions d'un même job, mais vous ne pouvez pas supprimer les balises requises :

| Technologie | Types de jobs | Regroupement requis |
|---|---|---|
| Airflow | DAG | `name`, `env` |
| Airflow | Task | `name`, `dag_name`, `env` |
| AWS Glue | Job | `name`, `env`, `account`, `region` |
| Azure Data Factory | Pipeline | `name`, `tenant`, `subscription`, `factory` |
| Databricks | Job | `job_name`, `workspace_name` |
| dbt | Job, Model, Test | `name`, `project`, `env` |
| Spark | Batch Job | `job_name`, `env` |
| [OpenLineage personnalisé][16] | Chaque job qui envoie des événements OpenLineage personnalisés | `integration`, `name`, `env` |

### Échec de job {#job-failure}

La vérification {{< ui >}}Job failure{{< /ui >}} envoie une alerte lorsque des exécutions consécutives d'un job échouent.

1. Définissez {{< ui >}}Trigger when{{< /ui >}} sur le nombre d'exécutions consécutives ayant échoué qui déclenche une alerte. Par exemple, saisissez `1` pour alerter après chaque échec et `2` pour n'alerter qu'après deux exécutions consécutives ayant échoué.
2. Vous pouvez également définir {{< ui >}}Warn when{{< /ui >}} sur un nombre inférieur.

Le moniteur se rétablit automatiquement lorsqu'une exécution ultérieure réussit.

{{< img src="monitors/monitor_types/data_observability/job_monitor_failure.png" alt="Une vérification d'échec de job avec des seuils d'alerte et d'avertissement pour les exécutions consécutives ayant échoué et un graphique des exécutions ayant échoué." style="width:100%;" >}}

### Durée du job {#job-duration}

La vérification {{< ui >}}Job duration{{< /ui >}} alerte lorsqu'une exécution prend trop de temps. Pour certaines technologies, la vérification évalue également les exécutions toujours en cours, de sorte qu'une alerte peut être déclenchée avant la fin de l'exécution. Consultez la section [Comment la durée du job est évaluée](#how-job-duration-is-evaluated). Utilisez cette vérification pour détecter les pipelines bloqués ou en retard, même si une exécution finit par réussir.

Choisissez un {{< ui >}}Detection method{{< /ui >}} :

{{< tabs >}}
{{% tab "Anomalies" %}}

{{< ui >}}Anomalies{{< /ui >}} est la méthode par défaut et recommandée car elle réduit les faux positifs et la charge de configuration de ces moniteurs. Le moniteur apprend combien de temps chaque job prend habituellement à partir de ses exécutions réussies récentes, et alerte lorsqu'une exécution prend anormalement longtemps pour ce job. Vous ne définissez pas de seuil, cette méthode convient donc à un moniteur qui couvre de nombreux jobs avec des durées d'exécution différentes.

- Chaque job commence par une période d'apprentissage et n'est pas évalué tant qu'il n'a pas au moins cinq exécutions terminées sur au moins 1 jour. Il nécessite également des exécutions couvrant un jour de semaine complet (n'importe quel jour du lundi au vendredi), ou plus de 7 jours d'historique. Les moniteurs de durée des jobs n'attendent pas le week-end. Consultez la section [Période d'apprentissage][20] du guide Détection des anomalies pour les moniteurs Data Observability.
- Pour donner au modèle un retour sur ses bornes, consultez [Annoter les bornes](#annotate-bounds).

{{< img src="monitors/monitor_types/data_observability/job_monitor_duration_anomalies.png" alt="Une vérification de la durée des jobs utilisant la méthode de détection Anomalies, avec un graphique des durées d'exécution récentes." style="width:100%;" >}}

[20]: /fr/data_observability/quality_monitoring/guides/anomaly_detection/#training-period
{{% /tab %}}
{{% tab "Thresholds" %}}

La méthode {{< ui >}}Thresholds{{< /ui >}} alerte lorsqu'une exécution dépasse une durée fixe.

1. Sous {{< ui >}}Alert threshold{{< /ui >}}, définissez {{< ui >}}Trigger when a run exceeds{{< /ui >}} sur une durée en minutes ou en heures.
2. Vous pouvez également définir {{< ui >}}Warning threshold{{< /ui >}} sur une durée plus courte. Le seuil d'avertissement doit être inférieur au seuil d'alerte.

Un même seuil s'applique à tous les jobs correspondant aux critères du moniteur. Si les jobs sélectionnés ont des durées d'exécution typiques différentes, créez un moniteur pour chaque groupe de jobs similaires, ou utilisez {{< ui >}}Anomalies{{< /ui >}}.

{{< img src="monitors/monitor_types/data_observability/job_monitor_duration_thresholds.png" alt="Une vérification de la durée des jobs utilisant la méthode de détection Thresholds, avec les seuils d'alerte et d'avertissement affichés sur le graphique de durée d'exécution." style="width:100%;" >}}

{{% /tab %}}
{{< /tabs >}}

Le graphique de prévisualisation affiche les durées des exécutions terminées récentes pour les jobs sélectionnés. Utilisez-le pour comparer un seuil aux durées d'exécution réelles avant d'enregistrer le moniteur.

#### Évaluation de la durée du job {#how-job-duration-is-evaluated}

- **Exécutions en cours** : Le moniteur peut évaluer une exécution après que la plateforme de jobs a signalé son démarrage. Il compare le temps écoulé au seuil ou à la borne apprise. Si une alerte se déclenche pendant une exécution, la page d'état du moniteur indique depuis combien de temps l'exécution est en cours. Les jobs suivants peuvent être évalués pendant leur exécution :
    - DAG Airflow et tâches non différables
    - Jobs AWS Glue
    - Jobs dbt Cloud, si le webhook dbt Cloud envoie l'événement {{< ui >}}Run started{{< /ui >}}. Consultez la section [Configurer les webhooks][21] de la page dbt.
    - Jobs dbt Core qui envoient des événements OpenLineage
    - Jobs OpenLineage personnalisés qui envoient un événement `START` au début de chaque exécution
- **Exécutions terminées** : le moniteur évalue la durée finale lorsqu'une exécution se termine. Cela inclut les tâches Airflow différables, les pipelines Azure Data Factory, les jobs Databricks, les modèles et tests dbt Cloud, ainsi que les jobs batch Spark. Les jobs dbt Cloud sans événement {{< ui >}}Run started{{< /ui >}} sont évalués à leur achèvement si le webhook envoie l'événement {{< ui >}}Run completed{{< /ui >}}.
- **Récupération** : le moniteur peut revenir à un état normal lorsqu'une exécution ultérieure se termine dans les limites du seuil ou de la limite apprise.

## Exemples de monitors {#example-monitors}

{{< tabs >}}
{{% tab "Baisse du nombre de lignes" %}}

Détectez une diminution significative du nombre de lignes qui pourrait indiquer une défaillance du pipeline ou des données manquantes.

1. Sélectionnez {{< ui >}}Table{{< /ui >}} > {{< ui >}}Row Count{{< /ui >}} et choisissez le tableau cible (par exemple, `ANALYTICS_DB.PROD.EVENTS`).
2. Sélectionnez {{< ui >}}Anomalies{{< /ui >}} comme méthode de détection. Le monitor se déclenche lorsque le nombre de lignes s'écarte de sa référence historique.

{{% /tab %}}
{{% tab "Tableau obsolète" %}}

Déclenchez une alerte lorsqu'un tableau critique n'a pas été mis à jour dans la fenêtre de temps prévue.

1. Sélectionnez {{< ui >}}Table{{< /ui >}} > {{< ui >}}Freshness{{< /ui >}} et choisissez le tableau cible (par exemple, `ANALYTICS_DB.PROD.ORDERS`).
2. Sélectionnez {{< ui >}}Thresholds{{< /ui >}} comme méthode de détection.
3. Définissez le {{< ui >}}Alert threshold{{< /ui >}} sur **6 heures** et éventuellement une {{< ui >}}Warning threshold{{< /ui >}} à **4 heures**.

{{% /tab %}}
{{% tab "Pic de pourcentage de valeurs nulles" %}}

Détectez quand le pourcentage de valeurs nulles d'une colonne dépasse les niveaux normaux, ce qui peut indiquer des problèmes d'ingestion de données.

1. Sélectionnez {{< ui >}}Column{{< /ui >}} > {{< ui >}}Nullness{{< /ui >}} et choisissez la colonne cible (par exemple, `ANALYTICS_DB.PROD.USERS.EMAIL`).
2. Sélectionnez {{< ui >}}Anomalies{{< /ui >}} comme méthode de détection.

{{% /tab %}}
{{% tab "Lignes perdues entre la source et la cible" %}}

Détectez les lignes perdues entre un tableau source et sa destination après une réplication ou une migration.

1. Sélectionnez {{< ui >}}Source to Target{{< /ui >}}, puis choisissez le tableau source (par exemple, `POSTGRES_DB.PUBLIC.ORDERS`) et le tableau cible (par exemple, `ANALYTICS_DB.PROD.ORDERS`).
2. Sélectionnez {{< ui >}}Row Count{{< /ui >}} comme type de métrique et définissez {{< ui >}}Format{{< /ui >}} sur {{< ui >}}Difference{{< /ui >}}.
3. Sélectionnez {{< ui >}}Thresholds{{< /ui >}} comme méthode de détection, définissez la comparaison sur {{< ui >}}less than{{< /ui >}} et définissez {{< ui >}}Alert threshold{{< /ui >}} sur `0`. Le moniteur envoie une alerte lorsque la cible contient moins de lignes que la source.

{{% /tab %}}
{{% tab "Job de longue durée" %}}

Alerter lorsqu'un job nocturne dépasse sa fenêtre prévue, alors que le job est toujours en cours d'exécution.

1. Sélectionnez {{< ui >}}Jobs{{< /ui >}}, définissez {{< ui >}}Technology{{< /ui >}} sur {{< ui >}}DAG{{< /ui >}} sous Airflow et filtrez sur le DAG à surveiller (par exemple, `name:nightly_orders_load`).
2. Sous {{< ui >}}Add checks{{< /ui >}}, sélectionnez {{< ui >}}Job duration{{< /ui >}} et choisissez {{< ui >}}Thresholds{{< /ui >}}.
3. Définissez {{< ui >}}Alert threshold{{< /ui >}} sur `2 hours` et, éventuellement, définissez un {{< ui >}}Warning threshold{{< /ui >}} sur `90 minutes`.
4. En option, sélectionnez également {{< ui >}}Job failure{{< /ui >}} pour recevoir une alerte en cas d'échec du DAG.

{{% /tab %}}
{{< /tabs >}}

## Annoter les limites {#annotate-bounds}

Pour les moniteurs utilisant la méthode de détection {{< ui >}}Anomalies{{< /ui >}}, vous pouvez annoter des plages de limites pour fournir des commentaires et améliorer le modèle au fil du temps. Contrairement aux métriques d'infrastructure, les métriques de qualité des données sont souvent spécifiques à l'entreprise ; utilisez donc des annotations pour apprendre au modèle quel comportement est normal pour vos données. Pour les moniteurs Job duration, utilisez des annotations pour apprendre au modèle quelles durées d'exécution des jobs sont attendues.

{{< img src="/monitors/monitor_types/data_observability/annotate_bounds.png" alt="Menu survol pour annoter une limite de monitor." style="width:90%;" >}}

Sur la page d'état d'un monitor, cliquez sur {{< ui >}}Annotate Bounds{{< /ui >}}, sélectionnez une plage temporelle sur le graphique et choisissez l'une des annotations suivantes :

<!-- vale Datadog.tense = NO -->

| Annotation | Description |
|---|---|
| {{< ui >}}Expected{{< /ui >}} | Élargir les limites pour inclure le comportement marqué de façon permanente. |
| {{< ui >}}Reset for now{{< /ui >}} | Marquer le comportement comme OK, mais alerter s'il se reproduit. |
| {{< ui >}}Missed alert{{< /ui >}} | Réduire les limites pour alerter sur ce comportement. |
| {{< ui >}}Ignore{{< /ui >}} | Excluez les données annotées lors de la modélisation des limites. |

<!-- vale Datadog.tense = YES -->

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/data_observability/
[2]: /fr/data_observability/quality_monitoring/
[3]: /fr/data_observability/quality_monitoring/data_warehouses/snowflake/
[4]: /fr/data_observability/quality_monitoring/data_warehouses/databricks/
[5]: /fr/data_observability/quality_monitoring/data_warehouses/bigquery/
[6]: https://app.datadoghq.com/monitors/create/data-quality
[7]: https://app.datadoghq.com/data-obs/monitors
[8]: /fr/monitors/configuration/?tab=thresholdalert#thresholds
[10]: /fr/api/latest/data-observability/
[11]: https://app.datadoghq.com/monitors/create/schema-change
[12]: https://app.datadoghq.com/data-obs/schema-changes
[13]: https://app.datadoghq.com/monitors/create/data-quality
[14]: /fr/data_observability/jobs_monitoring/
[15]: https://app.datadoghq.com/data-obs/monitors/create/data-jobs
[16]: /fr/data_observability/jobs_monitoring/openlineage/
[17]: /fr/data_observability/quality_monitoring/guides/anomaly_detection/#training-period
[18]: /fr/data_observability/quality_monitoring/guides/anomaly_detection/#model-instructions
[19]: /fr/api/latest/monitors/
[21]: /fr/data_observability/jobs_monitoring/dbt/#configure-webhooks
[24]: /fr/data_observability/quality_monitoring/transactional_databases/postgres/
[25]: /fr/data_observability/quality_monitoring/data_warehouses/clickhouse/