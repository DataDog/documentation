---
description: Apprenez à utiliser la source MySQL dans un pipeline de logs.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Source MySQL
---
{{< product-availability >}}

## Présentation {#overview}

{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
La source MySQL est en Preview. Contactez votre responsable de compte pour demander l'accès.
{{< /callout >}}

<div class="alert alert-danger">Datadog recommande la version 2.27.0 ou ultérieure du Worker pour la source MySQL. Les requêtes multiples et le stockage des points de contrôle nécessitent la version 2.27.0 ou ultérieure.</div>

{{% observability_pipelines/database_source/overview source="MySQL" %}}

### Quand utiliser cette source {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="MySQL" %}}

## Comment le Worker exécute les requêtes {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### Requêtes incrémentielles {#incremental-queries}

Pour les requêtes incrémentielles, les requêtes SQL doivent respecter les conditions suivantes afin que les résultats soient cohérents.

- Une clause `WHERE <incremental_column> <operation> <placeholder>` afin que la source MySQL puisse remplacer `placeholder` par la [valeur de point de contrôle](#checkpoint-values) lors de chaque exécution planifiée et récupérer les derniers résultats.
  - `incremental_column` : une colonne avec des valeurs incrémentielles. Cette valeur doit être identique à celle de la colonne définie dans la configuration de la source MySQL.
  - `operation` : saisissez `>`, `<`, `>=` ou `<=` en fonction de votre cas d'utilisation.
  - `placeholder` : saisissez `?`.
- Une clause `ORDER BY <incremental_column>` afin que la base de données renvoie les lignes dans l'ordre attendu pour que la source MySQL puisse récupérer les dernières valeurs.

Voici un exemple qui utilise toutes les options : `SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;`. Si la dernière valeur de point de contrôle est `7`, cette requête récupère toutes les lignes où la valeur de la colonne `order_id` est supérieure à `7`.

#### Colonnes incrémentielles {#incremental-columns}

Les colonnes incrémentielles sont utilisées pour suivre la progression de chaque nouvelle requête. Les types de colonnes suivants sont pris en charge pour les requêtes incrémentielles :

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog recommande d'utiliser un identifiant incrémentiel unique pour la colonne incrémentielle. Si vous utilisez un identifiant qui n'est pas unique, tel que `timestamp`, il pourrait y avoir :

- Une perte de données si vous utilisez des opérateurs stricts, tels que `>` ou `<`, dans votre requête.
- Des données dupliquées si vous utilisez des opérateurs inclusifs, tels que `>=`.

#### Valeurs de point de contrôle {#checkpoint-values}

Chaque requête incrémentielle possède son propre point de contrôle, qui enregistre la dernière valeur de colonne incrémentielle envoyée par le Worker. Pendant l'exécution de la requête, le Worker met à jour le point de contrôle après l'envoi de chaque ensemble allant jusqu'à 1 000 lignes. Si une exécution échoue ou expire en cours de route, l'exécution suivante reprend après les dernières lignes envoyées par le Worker.

Dans les versions 2.27 et ultérieures du Worker, le Worker enregistre les valeurs de point de contrôle dans son répertoire de données toutes les 5 secondes et lorsqu'il s'arrête. Le répertoire de données est défini par `DD_OP_DATA_DIR` et est `/var/lib/observability-pipelines-worker` par défaut. Après le redémarrage du Worker ou la mise à jour du pipeline, chaque requête reprend à partir de sa valeur de point de contrôle enregistrée au lieu de sa valeur de point de contrôle initiale. Après un arrêt inattendu ou un plantage, le Worker reprend à partir du point de contrôle enregistré.

**Remarques** :

- Les versions 2.26.x et antérieures du Worker stockent les valeurs de point de contrôle uniquement en mémoire. Après un redémarrage du Worker ou une mise à jour du pipeline, chaque requête redémarre à partir de sa valeur de point de contrôle initiale.
- Une requête redémarre à partir de sa valeur de point de contrôle initiale si vous la renommez ou si vous modifiez sa colonne incrémentielle ou sa valeur de point de contrôle initiale. Lorsque vous supprimez une requête, sa valeur de point de contrôle enregistrée est supprimée.
- Si le Worker ne peut pas écrire dans son répertoire de données, il conserve les valeurs de point de contrôle uniquement en mémoire et consigne cet avertissement : `Cannot store checkpoints in the data directory, keeping them in memory.`
- Sur Kubernetes, les valeurs de point de contrôle persistent après la replanification d'un pod uniquement si le répertoire de données se trouve sur un volume persistant. Pour activer les volumes persistants, définissez `persistence.enabled: true` dans le chart Helm Observability Pipelines. Consultez la section [Persistance et planification des pods][8] de la page Installer le Worker pour plus d'informations.

### Requêtes multiples {#multiple-queries}

<div class="alert alert-danger">L'exécution de requêtes multiples est disponible pour les versions 2.27 et ultérieures de Worker. Les versions antérieures n'exécutent qu'une seule requête par pipeline.</div>

Les requêtes d'une source MySQL s'exécutent en parallèle, chacune selon son propre planning, et partagent un pool de connexions à la base de données :

- Par défaut, le pool dispose d'une connexion par requête, jusqu'à 50 connexions.
- Pour limiter la charge sur votre base de données, définissez le champ {{< ui >}}Max connections{{< /ui >}} sur une valeur comprise entre 1 et 50. Consultez la section [Configuration](#setup) pour plus d'informations.
- Lorsque plus de requêtes s'exécutent simultanément qu'il n'y a de connexions, une requête attend une connexion libre jusqu'à expiration du délai de requête de 5 minutes.
- Une source MySQL peut exécuter jusqu'à 1 000 requêtes.

## Prérequis {#prerequisites}

Avant de configurer la source MySQL, remplissez les prérequis suivants afin qu'Observability Pipelines puisse valider les identifiants, la connectivité et les requêtes avant de les utiliser. Utilisez un [outil](#external-tools-for-validating-queries) externe à Observability Pipelines, tel que MySQL Workbench ou des outils tiers, pour effectuer ces étapes.

1. [Créez un rôle de base de données](#1-create-a-database-role).
1. [Validez la chaîne de connexion](#2-validate-the-connection-string).
1. [Rédigez, validez et testez les requêtes SQL](#3-write-validate-and-test-sql-queries).
1. [Stockez les requêtes SQL dans des fichiers locaux](#4-store-the-sql-queries-in-local-files).

### 1. Créer un rôle de base de données {#1-create-a-database-role}

Créez un [rôle][4] de base de données pour la collecte de logs, si vous n'en avez pas déjà un. Le rôle doit :
- Disposer d'un accès en lecture seule, sans autorisations permettant de modifier ou d'écrire des données.
- Disposer de l'autorisation d'exécuter les requêtes cibles utilisées pour la collecte de logs.
- Être limité aux seules bases de données, schémas et tables requis pour votre collecte de logs.

### 2. Valider la chaîne de connexion {#2-validate-the-connection-string}

La chaîne de connexion doit :

- Pouvoir s'authentifier en utilisant le rôle de l'étape précédente.
- Pouvoir se connecter avec succès à la base de données depuis l'environnement dans lequel s'exécute l'Observability Pipelines Worker.
- Être au format `mysql://<username>:<password>@<host>:<port>/<database>`, tel que `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`.
- Utiliser le host, le port, le nom de base de données et le mécanisme d'authentification corrects.
- Être testée avant d'être configurée dans Observability Pipelines, afin d'éviter les échecs à l'exécution.

### 3. Rédiger, valider et tester les requêtes SQL {#3-write-validate-and-test-sql-queries}

Rédigez et testez vos requêtes SQL. Validez toutes les requêtes SQL à l'aide d'un [outil](#external-tools-for-validating-queries) externe à Observability Pipelines avant de les configurer dans Observability Pipelines. [Stockez les requêtes SQL dans des fichiers locaux](#4-store-the-sql-queries-in-local-files) pour que le Worker puisse les exécuter.

**Remarques** :

- Seules les requêtes en lecture seule sont exécutées. Cela signifie que seules les instructions `SELECT` et `SELECT DISTINCT` sont prises en charge. Les requêtes qui modifient des données (`INSERT`, `UPDATE`, `DELETE`, `DDL`) sont toutes rejetées.
- Les requêtes paramétrées sont prises en charge pour une exécution incrémentielle. Consultez [Requêtes incrémentielles](#incremental-queries) pour plus d'informations.
- Vérifiez que chaque requête s'exécute correctement en utilisant le rôle en lecture seule et renvoie le schéma attendu.

#### Outils externes pour la validation des requêtes {#external-tools-for-validating-queries}

Datadog recommande ces outils pour valider et tester les requêtes :

- Outils tiers :
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Outil MySQL natif : MySQL Workbench

### 4. Stockez les requêtes SQL dans des fichiers locaux {#4-store-the-sql-queries-in-local-files}

Stockez chaque requête SQL exécutée par le Worker dans son propre fichier local.

**Remarques** :

- Chaque fichier de requête SQL ne doit contenir qu'une seule requête.
- Les fichiers doivent appartenir au groupe `observability-pipelines-worker` et à l'utilisateur `observability-pipelines-worker`, ou être au moins lisibles par le groupe ou l'utilisateur.
- Les fichiers doivent se trouver dans le répertoire de données de configuration, qui est `/var/lib/observability-pipelines-worker/config/` par défaut. Consultez [Configurations avancées du Worker][2] pour plus d'informations.

## Configuration {#setup}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement l'identifiant de la chaîne de connexion URI MySQL. Ne <b>saisissez pas</b> la valeur réelle.</div>

Effectuez d'abord les [étapes préalables](#prerequisites). Ensuite, configurez la source MySQL et ses variables d'environnement lorsque vous [configurez un pipeline][1]. Les informations ci-dessous sont configurées dans le pipeline UI.

Après avoir sélectionné la source MySQL dans le pipeline UI :

1. Saisissez l'identifiant de votre chaîne de connexion URI. Si vous le laissez vide, le [default](#secret-defaults) est utilisé.
    - Si vous avez plusieurs sources de base de données dans le pipeline, chaque source doit utiliser un identifiant unique. Consultez [Utilisation de plusieurs sources de base de données dans un pipeline](#using-multiple-database-sources-in-a-pipeline) pour plus d'informations.
1. Définissez les paramètres de chaque requête SQL.
    1. Saisissez le nom de votre requête. Les noms de requête doivent être uniques au sein de chaque source MySQL. Ils peuvent comporter jusqu'à 64 caractères et ne contenir que des lettres, des chiffres, des traits de soulignement (`_`) et des traits d'union (`-`).
    1. Saisissez le chemin d'accès au fichier local contenant la requête SQL validée.
        - **Remarque** : tous les chemins de fichiers sont relatifs au répertoire de données de configuration. Par exemple, si le chemin du fichier SQL est `/var/lib/observability-pipelines-worker/config/config/db_queries/query.sql`, saisissez le chemin `/db_queries/query.sql`.
    1. Sélectionnez votre type de requête ({{< ui >}}Batch{{< /ui >}} ou {{< ui >}}Incremental{{< /ui >}}). Consultez [Comment le Worker exécute les requêtes](#how-the-worker-runs-queries) pour plus d'informations.
        - Pour {{< ui >}}Incremental{{< /ui >}} :
          1. Définissez la [colonne incrémentale](#incremental-columns).
          1. Définissez la [valeur de point de contrôle](#checkpoint-values) de départ.
    1. Définissez la planification de votre requête en utilisant la syntaxe cron. Voici des exemples de syntaxe cron pour différents plannings de requêtes :
      | Planning des requêtes             | Expression cron |
      |----------------------------|-----------------|
      | À la 17e minute de chaque heure | `17 */1 * * *`  |
      | À la 45e minute de chaque heure | `45 * * * *`    |
      | Toutes les minutes                | `*/1 * * * *`   |
      | Une fois par jour à 8 h         | `0 8 * * *`     |
    1. Cliquez sur {{< ui >}}Add query{{< /ui >}} pour ajouter une autre requête. Consultez la section [Requêtes multiples](#multiple-queries) pour plus d'informations.
1. (Facultatif) Dans le champ {{< ui >}}Max connections{{< /ui >}}, saisissez le nombre maximal de connexions simultanées que le Worker peut ouvrir vers la base de données. Si vous le laissez vide, le Worker utilise une connexion par requête, jusqu'à 50. Consultez la section [Requêtes multiples](#multiple-queries) pour plus d'informations.

{{% observability_pipelines/secrets_env_var_note %}}

## Utilisation de plusieurs sources de base de données dans un pipeline {#using-multiple-database-sources-in-a-pipeline}

Vous pouvez ajouter plusieurs sources MySQL ou d'autres sources de base de données à un pipeline. Chaque source de base de données doit utiliser un identifiant unique pour sa chaîne de connexion URI. Si deux sources de base de données utilisent le même identifiant, ou utilisent toutes deux l'identifiant par défaut `SOURCE_DATABASE_CONNECTION_STRING`, elles utilisent la même chaîne de connexion.

Pour chaque source de base de données, saisissez un identifiant différent dans le champ de la chaîne de connexion URI. Ensuite, stockez chaque chaîne de connexion sous son propre identifiant :

- **Gestion des secrets** : stockez chaque chaîne de connexion dans votre gestionnaire de secrets avec l'identifiant que vous avez saisi, comme `MYSQL_ORDERS_CONNECTION_STRING` et `MYSQL_BILLING_CONNECTION_STRING`.
- **Variables d'environnement** : définissez une variable d'environnement pour chaque chaîne de connexion. La variable d'environnement est l'identifiant que vous avez saisi, précédé de `DD_OP_`. Par exemple, si vous avez saisi `MYSQL_ORDERS_CONNECTION_STRING` et `MYSQL_BILLING_CONNECTION_STRING` comme identifiants, définissez ces variables d'environnement :

  ```
  DD_OP_MYSQL_ORDERS_CONNECTION_STRING=mysql://myUsername:myPassword@orders-db.example.com:3306/orders
  DD_OP_MYSQL_BILLING_CONNECTION_STRING=mysql://myUsername:myPassword@billing-db.example.com:3306/billing
  ```

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de la chaîne de connexion URI MySQL :
	- Référence l'URI qui contient les paramètres nécessaires, tels que le moteur de base de données, le host, le port et les informations d'identification, pour se connecter à une base de données.
	- L'identifiant par défaut est `SOURCE_DATABASE_CONNECTION_STRING`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## Limites et exigences {#limits-and-requirements}

### Worker et pipelines {#worker-and-pipelines}

#### Exigences d'exécution sur nœud unique {#single-node-execution-requirements}

- Les Observability Pipelines Workers sont déployés dans une architecture sans partage.
- Datadog recommande de déployer les pipelines utilisant la source MySQL sur un seul nœud Worker. Sinon, vous risquez de récupérer des données en double sur plusieurs Workers.

### Gérer les identifiants et IAM en externe {#manage-credentials-and-iam-externally}

Les utilisateurs, rôles et autorisations de base de données doivent être créés et gérés en dehors de Datadog.

## Métriques de santé {#health-metrics}

Pour les [métriques de composant][5] et les [métriques de tampon source][6] émises par toutes les sources, consultez la documentation sur les [Pipelines Usage Metrics][7]. Pour filtrer ou regrouper par métriques de source de base de données, utilisez le tag `component_type:database`.

### Métriques de point de contrôle {#checkpoint-metrics}

La source MySQL émet également ces métriques pour chaque requête incrémentielle et les tague avec `query_name`.

**Remarque**: Les métriques de point de contrôle sont disponibles pour les versions 2.27 et ultérieures du Worker. Pour les versions 2.26.x et antérieures du Worker, consultez le message de log `Checkpoint updated` pour connaître la dernière valeur de point de contrôle.

`pipelines.database_checkpoint_value`
: La dernière valeur de point de contrôle. Le Worker émet cette métrique uniquement lorsque la colonne incrémentielle contient des nombres ou des horodatages. Les horodatages sont indiqués en secondes Unix.

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: Lorsque la valeur de point de contrôle a été mise à jour pour la dernière fois, en secondes Unix.

#### Surveiller la progression du point de contrôle {#monitor-checkpoint-progress}

Pour être alerté lorsqu'une requête incrémentielle cesse d'extraire de nouvelles données, créez un [moniteur de métrique][9] avec le type d'alerte **Change** sur `pipelines.database_checkpoint_value`, regroupé par `query_name`. Configurez le moniteur pour qu'il envoie une alerte lorsque le changement sur la fenêtre d'évaluation est inférieur ou égal à `0`.

Choisissez une fenêtre d'évaluation plus longue que le planning de votre requête et que l'intervalle habituel entre l'arrivée de nouvelles lignes dans le tableau. Pour les tableaux qui reçoivent rarement des données ou les requêtes dont le planning prévoit de longs intervalles, utilisez une fenêtre plus longue pour éviter les fausses alertes.

Vous pouvez également être alerté lorsque la valeur du point de contrôle diminue. Une diminution signifie que la requête a redémarré à partir de sa valeur de point de contrôle initiale, ce qui peut entraîner des données en double. Consultez [Valeurs de point de contrôle](#checkpoint-values) pour savoir quand cela se produit.

**Remarque** : `pipelines.database_checkpoint_value` n'est émis que pour les colonnes incrémentielles numériques et d'horodatage. Pour les autres types de colonnes, surveillez `pipelines.database_checkpoint_last_updated_timestamp_seconds` à la place.

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /fr/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /fr/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /fr/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: /fr/monitors/types/metric/?tab=change