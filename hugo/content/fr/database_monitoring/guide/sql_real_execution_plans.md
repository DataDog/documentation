---
description: Collectez les plans d'exécution réels des exécutions lentes d'instructions
  SQL Server, avec les valeurs de leurs paramètres à l'exécution, à partir d'une session
  Extended Events.
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: Documentation
  text: Configuration de SQL Server
- link: /database_monitoring/guide/sql_extended_events/
  tag: Documentation
  text: Configuration de la collecte de l'achèvement des requêtes et des erreurs de
    requête sur SQL Server
- link: /database_monitoring/guide/parameterized_queries/
  tag: Documentation
  text: Capture des valeurs des paramètres de requête SQL avec Database Monitoring
- link: /database_monitoring/setup_sql_server/troubleshooting/
  tag: Documentation
  text: Dépannage de la solution Database Monitoring pour SQL Server
title: Collecte de plans d'exécution réels sur SQL Server
---
Cette fonctionnalité collecte les plans d'exécution réels des requêtes SQL Server lentes à l'aide d'Extended Events (XE). Par défaut, Database Monitoring collecte des plans estimés, qui montrent comment SQL Server a prévu d'exécuter une requête. Un plan d'exécution réel montre ce qui s'est passé lors d'une exécution spécifique, notamment :

- Les valeurs des paramètres à l'exécution, à côté des valeurs pour lesquelles le plan a été compilé
- Le nombre réel de lignes et d'exécutions de chaque opérateur
- L'octroi de mémoire, le degré de parallélisme, ainsi que le temps écoulé et le temps CPU de l'instruction

Ces données sont utiles pour :

- Comprendre pourquoi une exécution spécifique a été lente
- Trouver les valeurs de paramètres qui conduisent à un plan médiocre
- Étudier les octrois de mémoire et le parallélisme

## Fonctionnement {#how-it-works}

Vous créez une session [Extended Events][2] nommée `datadog_query_plans`. SQL Server écrit le plan réel de chaque instruction qui s'exécute plus longtemps que la durée que vous avez définie dans la session. L'Agent lit la session toutes les 10 secondes et envoie les plans à Datadog.

L'Agent ne crée, ne modifie, ne démarre ni n'arrête la session. Pour limiter le volume de plans, il collecte jusqu'à quatre plans par heure pour chaque combinaison de requête et de forme de plan, et conserve l'exécution la plus lente.

## Choisissez un événement {#choose-an-event}

La session utilise l'un des deux événements :

| | Léger (par défaut) | Détaillé |
|---|---|---|
| Événement | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| Profilage SQL Server | [Profilage léger][3] | Profilage standard |
| Valeurs des paramètres, nombre réel de lignes, octroi de mémoire, parallélisme et durées des instructions | Oui | Oui |
| Temps CPU, temps écoulé et lectures pour chaque opérateur | Non | Oui |
| Statistiques d'attente et avertissements de débordement | Non | Oui |
| Surcharge | Plus faible | Plus élevée (voir [Surcharge](#overhead)) |

Datadog recommande l'événement léger. Utilisez l'événement détaillé lorsque vous avez besoin de plus de détails pour enquêter sur un problème spécifique, par exemple pendant une courte période.

## Avant de commencer {#before-you-begin}

Vous devez configurer Database Monitoring pour votre instance [SQL Server][4] avant de suivre les étapes de ce guide.

Bases de données prises en charge
: SQL Server 2019 et versions ultérieures, SQL Server 2017 CU14 et versions ultérieures, Azure SQL Database et Azure SQL Managed Instance

Déploiements pris en charge
: Auto-hébergé, Amazon RDS, Google Cloud SQL, Azure SQL Database et Azure SQL Managed Instance

Versions de l'Agent prises en charge
: 7.87.0+

Permissions
: L'Agent n'a besoin d'aucune autorisation au-delà de celles définies dans la configuration de Database Monitoring. Pour créer la session, utilisez un compte de connexion disposant de l'autorisation `ALTER ANY EVENT SESSION` (`ALTER ANY DATABASE EVENT SESSION` sur Azure SQL Database).

## Surcharge {#overhead}

Pendant que la session est active, SQL Server profile chaque instruction sur le serveur pour produire son plan réel. Le filtre de durée dans la session limite le nombre de plans capturés, mais pas le coût du profilage.

Lors des tests de Datadog sur SQL Server 2019, 2022 et 2025, la session a ajouté le temps CPU suivant à chaque instruction. Mesurez la surcharge sur votre propre charge de travail avant d'exécuter la session en production.

| Événement | Instructions courtes | Instructions de 30 ms ou plus |
|---|---|---|
| Léger | Environ 0,25 ms, ou 2 à 2,5 cœurs CPU à 10 000 instructions par seconde | 0 à 1 % |
| Détaillé | Environ 0,35 ms | 2 à 4 % |

<div class="alert alert-warning">La session d'un autre outil peut augmenter la surcharge. Si une session sur le serveur utilise <code>query_post_execution_showplan</code>, SQL Server utilise également le profilage standard pour l'événement léger.</div>

Sur les serveurs OLTP chargés avec de nombreuses instructions courtes, Datadog recommande [d'exécuter la session pendant des plages horaires](#run-the-session-in-time-windows).

## Configuration {#setup}

### Créer la session {#create-the-session}

Exécutez le script pour votre déploiement en tant qu'administrateur. La session doit être nommée `datadog_query_plans` et doit inclure les actions du script. Dans la clause `WHERE` :

- `duration > 1000000` capture les instructions qui s'exécutent pendant plus d'une seconde. (`duration` est exprimé en microsecondes.)
- `sqlserver.username <> N'datadog'` exclut les propres requêtes de l'Agent. Remplacez `datadog` par l'identifiant de connexion de l'Agent.

Pour utiliser l'événement détaillé, remplacez `query_post_execution_plan_profile` par `query_post_execution_showplan` dans le script.

**Remarque** : `TRACK_CAUSALITY = ON` lie chaque plan à l'[événement de fin de requête][5] de la même demande, si votre session `datadog_query_completions` l'utilise également.

{{< tabs >}}
{{% tab "Auto-hébergé" %}}

La session écrit les plans dans des fichiers situés dans le répertoire des logs de SQL Server.

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (SET filename = N'datadog_query_plans', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

{{% /tab %}}
{{% tab "Amazon RDS" %}}

Extended Events est disponible dans les éditions Enterprise et Standard d'Amazon RDS pour SQL Server. RDS autorise uniquement les cibles de fichier dans le répertoire `D:\rdsdbdata\log` et limite la mémoire de session au paramètre `xe_session_max_memory`, qui est défini par défaut sur 4 Mo. Pour plus d'informations, consultez [Utilisation des événements étendus avec Amazon RDS pour Microsoft SQL Server][1].

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'D:\rdsdbdata\log\datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 4096 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**Remarque** : Sur les déploiements Multi-AZ, RDS ne copie pas la session sur le réplica de secours. Après un basculement, démarrez la session sur le nouveau réplica principal et créez-la d'abord si elle n'y existe pas.

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL pour SQL Server autorise uniquement les cibles de fichier dans le répertoire `/var/opt/mssql/xevents/` et limite la mémoire, la taille de fichier et la latence de répartition de la session. Pour plus d'informations, consultez [Analyser les performances de la base de données avec Extended Events][1].

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'/var/opt/mssql/xevents/datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**Remarque** : Cloud SQL ne copie pas la session sur les réplicas en lecture existants. Pour collecter des plans sur un réplica en lecture, créez la session sur le réplica.

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL Database" %}}

Sur Azure SQL Database, la session est limitée à une base de données. Créez-la dans chaque base de données à laquelle l'Agent se connecte.

La session peut écrire les plans dans Azure Blob Storage ou les conserver en mémoire. Blob Storage peut contenir davantage de plans et constitue l'option recommandée.

#### Écrire les plans dans Azure Blob Storage {#write-the-plans-to-azure-blob-storage}

1. Créez un compte de stockage et un conteneur pour cette session, comme décrit dans [Créer une session d'événements avec une cible event_file dans Azure Storage][1]. Utilisez un conteneur dédié, car l'Agent lit chaque blob qu'il contient dont le nom commence par `datadog_query_plans`.

2. Dans la base de données, créez des informations d'identification pour le conteneur. Le nom des informations d'identification doit être l'URL du conteneur, sans barre oblique finale. Vous pouvez utiliser un jeton SAS ou l'identité managée du serveur :
   - Le jeton SAS nécessite les autorisations `Read`, `Write`, `Delete` et `List`, aucune restriction d'adresse IP et une date d'expiration postérieure à la fin de la session.
   - L'identité managée nécessite le rôle **Storage Blob Data Contributor** sur le conteneur.

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Créez et démarrez la session :

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON DATABASE
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON DATABASE STATE = START;
   ```

**Remarque** : SQL Server ne supprime pas les anciens blobs. Pour les supprimer, utilisez une [stratégie de gestion d'Azure Storage][2].

#### Conserver les plans en mémoire {#keep-the-plans-in-memory}

Utilisez le script précédent avec une cible `ring_buffer` au lieu de la cible `event_file` :

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

Un tampon circulaire contient environ 120 petits plans. Lorsqu'il est plein, chaque nouveau plan remplace le plus ancien, et les plans remplacés ne peuvent pas être récupérés. Pour éviter de perdre des plans avant que l'Agent ne les lise, augmentez la durée dans la clause `WHERE` afin que la session capture moins de plans, ou diminuez `collection_interval` dans la configuration de l'Agent afin que l'Agent lise la session plus souvent.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL Managed Instance" %}}

La session peut écrire les plans dans Azure Blob Storage ou les conserver en mémoire. Blob Storage peut contenir davantage de plans et constitue l'option recommandée.

#### Écrire les plans dans Azure Blob Storage {#write-the-plans-to-azure-blob-storage-1}

1. Créez un compte de stockage et un conteneur pour cette session, comme décrit dans [Créer une session d'événements avec une cible event_file dans Azure Storage][1]. Utilisez un conteneur dédié, car l'Agent lit chaque blob qu'il contient dont le nom commence par `datadog_query_plans`.

2. Dans la base de données `master`, créez des informations d'identification pour le conteneur. Le nom des informations d'identification doit être l'URL du conteneur, sans barre oblique finale. Vous pouvez utiliser un jeton SAS ou l'identité managée de l'instance managée :
   - Le jeton SAS nécessite les autorisations `Read`, `Write`, `Delete` et `List`, aucune restriction d'adresse IP et une date d'expiration postérieure à la fin de la session.
   - L'identité managée nécessite le rôle **Storage Blob Data Contributor** sur le conteneur.

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Créez et démarrez la session :

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON SERVER
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
   ```

**Remarque** : SQL Server ne supprime pas les anciens blobs. Pour les supprimer, utilisez une [stratégie de gestion d'Azure Storage][2].

#### Conserver les plans en mémoire {#keep-the-plans-in-memory-1}

Utilisez le script précédent avec une cible `ring_buffer` au lieu de la cible `event_file` :

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

Un tampon circulaire contient environ 120 petits plans. Lorsqu'il est plein, chaque nouveau plan remplace le plus ancien, et les plans remplacés ne peuvent pas être récupérés. Pour éviter de perdre des plans avant que l'Agent ne les lise, augmentez la durée dans la clause `WHERE` afin que la session capture moins de plans, ou diminuez `collection_interval` dans la configuration de l'Agent afin que l'Agent lise la session plus souvent.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Configurez l'Agent {#configure-the-agent}

Dans la configuration du Datadog Agent, activez `query_plans` sous `collect_xe` dans `sqlserver.d/conf.yaml`, puis [redémarrez l'Agent][7]. Consultez l'exemple [conf.yaml.example][6] pour connaître toutes les options de configuration disponibles.

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

Vous pouvez également définir les options suivantes sous `collect_xe.query_plans` :

| Option | Description | Valeur par défaut |
|---|---|---|
| `collection_interval` | Fréquence à laquelle l'Agent lit la session, en secondes. | `10` |
| `max_events` | Le nombre maximal d'événements que l'Agent lit à chaque collecte. | `1000` |
| `samples_per_hour_per_query` | Le nombre maximal de plans collectés par heure pour chaque requête et forme de plan. | `4` |
| `max_plan_size_bytes` | Les plans dépassant cette taille sont ignorés. | `1000000` |

**Remarque** : Lors de sa première collecte, l'Agent commence par les plans les plus récents de la session. Les plans capturés avant le démarrage de l'Agent ne sont pas envoyés.

### Exécuter la session par fenêtres temporelles {#run-the-session-in-time-windows}

Pour limiter la surcharge, vous pouvez exécuter la session uniquement à certains moments, par exemple pendant que vous étudiez un problème ou durant les heures creuses. Créez la session avec `STARTUP_STATE = OFF`, puis démarrez-la et arrêtez-la à l'aide des commandes suivantes. Vous pouvez les planifier à l'aide de tâches SQL Server Agent.

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

Sur Azure SQL Database, remplacez `ON SERVER` par `ON DATABASE`. L'arrêt d'une session avec une cible `ring_buffer` supprime les plans qu'elle contient. Pendant que la session est arrêtée, l'Agent signale que la session est manquante.

**Remarque** : Sur SQL Server 2017, le démarrage et l'arrêt de la session activent et désactivent le profilage léger. Si vous le faites souvent, Microsoft recommande [l'indicateur de trace 7412][8] pour le maintenir activé pour l'ensemble du serveur.

Pour supprimer la session, exécutez `DROP EVENT SESSION datadog_query_plans ON SERVER;`.

## Confidentialité des données {#data-privacy}

L'Agent obfusque les valeurs dans chaque plan avant de l'envoyer, y compris les valeurs des paramètres et le texte de l'instruction. Si vous activez [`collect_raw_query_statement`][9], l'Agent envoie également une copie brute de chaque plan. Seuls les utilisateurs disposant de l'[autorisation][10] **Database Monitoring Parameterized Queries Read** peuvent voir les plans bruts.

Les fichiers et les blobs de la session contiennent les plans avec leurs valeurs brutes ; restreignez donc l'accès à ces fichiers et blobs.

## Interroger les plans réels avec l'API {#query-real-plans-with-the-api}

Les plans réels sont des événements de plan avec l'attribut `@db.plan.type:real`. Par exemple, pour récupérer les plans réels d'une requête, recherchez `dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>`. Pour plus d'informations, consultez [Développer des applications avec l'API Database Monitoring][11].

Les attributs les plus utiles sont :

| Attribut | Description |
|-----------|-------------|
| `@db.plan.source` | L'événement XE qui a capturé le plan : `xe_query_post_execution_plan_profile` ou `xe_query_post_execution_showplan`. |
| `@db.plan.definition` | Le plan XML obfusqué de l'exécution. |
| `@db.plan.signature` | Le hachage du plan de requête. Les plans estimés ayant la même forme de plan ont la même signature. |
| `@db.query_signature` | La signature de la requête, identique à celle des [métriques de requête][1]. |
| `@db.statement` | L'instruction obfusquée. |
| `@db.plan.collection_errors` | `statement_text_unavailable` si l'instruction a quitté le cache des plans avant que l'Agent ne lise le plan. |
| `@sqlserver.query_start`, `@sqlserver.duration_ms` | L'heure de début et la durée écoulée (en millisecondes) de l'exécution. |
| `@sqlserver.cpu_time` | Le temps processeur de l'exécution, en microsecondes. |
| `@sqlserver.dop` | Le degré de parallélisme réel. |
| `@sqlserver.granted_memory_kb`, `@sqlserver.used_memory_kb` | La mémoire allouée à l'instruction et utilisée par celle-ci. |
| `@sqlserver.database_name`, `@sqlserver.username`, `@sqlserver.client_app_name` | La base de données, l'utilisateur et l'application de l'exécution. |

## Dépannage {#troubleshooting}

L'Agent vérifie la session à chaque collecte. Vous pouvez également exécuter la [commande `diagnose`][12] de l'Agent, qui vérifie la session dans le cadre du diagnostic `query-plans-xe-session`.

| Problème | Ce que l'Agent signale | Résolution |
|---|---|---|
| La session n'existe pas ou est arrêtée. | Un avertissement dans les logs de l'Agent, avec un lien vers cette page, et un événement d'intégrité `query_plans_xe_session_missing`. | [Créez la session](#create-the-session) ou démarrez-la. Sur Azure SQL Database, créez-la dans la base de données à laquelle l'Agent se connecte. Cet avertissement est normal lorsqu'une session [à fenêtre temporelle](#run-the-session-in-time-windows) est arrêtée. |
| La session n'a aucune cible `event_file` ou `ring_buffer`. | Un événement d'intégrité `query_plans_xe_target_unsupported`. | Supprimez la session et recréez-la avec le script pour votre déploiement. |
| La session n'utilise pas d'événement pris en charge. | Un avertissement de la commande `diagnose`. | Supprimez la session et recréez-la avec l'un des deux événements. |
| `CREATE EVENT SESSION` échoue car un événement ou une action n'existe pas. | | Vérifiez votre version de SQL Server. L'événement léger nécessite SQL Server 2019 ou version ultérieure, ou SQL Server 2017 CU14 ou version ultérieure. |

### Plans manquants pour certaines exécutions {#plans-are-missing-for-some-executions}

La session capture uniquement les exécutions qui correspondent à sa clause `WHERE`. Avec une cible `ring_buffer`, elle peut également perdre des plans entre deux lectures de l'Agent. De plus, l'Agent ignore :

- Plans au-delà de la limite `samples_per_hour_per_query` pour une requête et une forme de plan
- Plans de taille supérieure à `max_plan_size_bytes`, ou lorsque les plans d'une même collection dépassent environ 64 Mo
- Plans sans statistiques d'exécution
- Plans des mises à jour de statistiques que SQL Server exécute lors de la compilation d'une instruction

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/database_monitoring/query_metrics/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/extended-events
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/performance/query-profiling-infrastructure
[4]: /fr/database_monitoring/setup_sql_server/
[5]: /fr/database_monitoring/guide/sql_extended_events/
[6]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[7]: /fr/agent/configuration/agent-commands/#restart-the-agent
[8]: https://learn.microsoft.com/en-us/sql/t-sql/database-console-commands/dbcc-traceon-trace-flags-transact-sql
[9]: /fr/database_monitoring/guide/parameterized_queries/
[10]: /fr/account_management/rbac/permissions/#database-monitoring
[11]: /fr/database_monitoring/guide/build_apps_with_dbm_api/
[12]: /fr/agent/configuration/agent-commands/#other-commands