---
description: Installez et configurez Database Monitoring pour Postgres sur Databricks
  Lakebase.
further_reading:
- link: /integrations/postgres/
  tag: Documentation
  text: Intégration Postgres basique
- link: /database_monitoring/setup_postgres/selfhosted/
  tag: Documentation
  text: Configuration de Database Monitoring pour Postgres auto-hébergé
- link: https://docs.databricks.com/aws/en/oltp/projects/compatibility
  tag: Site externe
  text: Compatibilité de Databricks Lakebase avec Postgres
title: Configuration de Database Monitoring pour Databricks Lakebase
---
La solution Database Monitoring vous permet de bénéficier d'une visibilité complète sur vos bases de données Postgres, en exposant des métriques de requête, des échantillons de requête, des plans d'exécution, des états, des failovers et des événements de base de données.

L'Agent recueille les données de télémétrie directement depuis la base de données, en se connectant en tant qu'utilisateur en lecture seule. Effectuez la configuration suivante pour activer Database Monitoring avec votre base de données [Databricks Lakebase][1] :

1. [Consultez les limitations de Lakebase](#limitations-on-lakebase)
1. [Accordez à l'Agent l'accès à la base de données](#grant-the-agent-access)
1. [Installez et configurez l'Agent](#install-the-agent)

## Avant de commencer {#before-you-begin}

Versions de PostgreSQL prises en charge
: 18

Versions de l'Agent prises en charge
: 7.85.0+

Impact sur les performances
: La configuration par défaut de l'Agent pour Database Monitoring est prudente, mais vous pouvez ajuster les paramètres tels que l'intervalle de collecte et le taux d'échantillonnage des requêtes pour mieux répondre à vos besoins. Pour la plupart des charges de travail, l'Agent représente moins de 1 % du temps d'exécution des requêtes sur la base de données et moins de 1 % du CPU. <br/><br/>
Database Monitoring s'exécute en tant qu'intégration sur l'Agent de base ([voir les tests de performance][2]).

Proxys, équilibreurs de charge et répartiteurs de connexion
: Datadog Agent doit se connecter directement au host surveillé. Pointez l'Agent vers l'endpoint de calcul Lakebase, et non vers un endpoint de pool de connexions. Si l'Agent se connecte à différents hosts pendant son exécution, l'Agent calcule la différence de statistiques entre deux hosts, ce qui produit des métriques inexactes.

Considérations relatives à la sécurité des données
: Consultez [Informations sensibles][3] pour en savoir plus sur les données que l'Agent collecte depuis vos bases de données et sur la manière de contribuer à leur sécurité.

## Limitations de Lakebase {#limitations-on-lakebase}

Lakebase n'autorise pas les connexions `superuser`, les modifications de paramètres au niveau de l'instance, l'accès aux hosts ou l'accès aux logs Postgres. Pour plus de détails, consultez la documentation sur la [compatibilité Lakebase][4] de Databricks. Par conséquent, les paramètres et fonctionnalités Postgres suivants utilisés par Database Monitoring ne peuvent pas être modifiés ou activés, et les données associées sont limitées ou indisponibles :

| Paramètre ou fonctionnalité | Valeur sur Lakebase | Effet dans Datadog |
| --- | --- | --- |
| `track_activity_query_size` | `1024` | Le texte de requête de plus de 1 024 octets est tronqué dans les échantillons de requêtes et les sessions actives, et l'Agent ne peut pas collecter les plans d'exécution pour les requêtes tronquées. |
| `track_io_timing` | `off` | Les métriques de temps d'E/S, telles que `postgresql.blk_read_time`, `postgresql.blk_write_time` et `postgresql.io.*_time`, sont toujours `0`. Les métriques de requête n'incluent pas les temps de lecture et d'écriture des blocs par requête. |
| `track_functions` | `none` | Les métriques de fonction (`postgresql.function.*`) ne sont pas collectées. |
| `pg_stat_statements.track` | `top` | Les instructions qui s'exécutent à l'intérieur des fonctions et des procédures stockées ne sont pas suivies séparément dans les métriques de requête. |
| `pg_stat_statements.max` | `5000` | Moins de requêtes normalisées distinctes sont suivies avant que les requêtes les moins utilisées ne soient évincées. |
| `pg_stat_statements.track_utility` | `on` | Les commandes utilitaires, telles que `SHOW`, apparaissent dans les métriques de requête. Consultez [Supprimer le mot de passe de l'Agent des statistiques de requête](#clear-the-agents-password-from-query-statistics). |
| `pg_buffercache` extension | Ne peut pas être installée | Les métriques de cache tampon (`postgresql.buffercache.*`) ne sont pas collectées. |
| `data_checksums` | `off` | `postgresql.checksums.checksum_failures` n'est pas collecté. `postgresql.checksums.enabled` est rapporté. |
| `pg_stat_replication` sur le primaire | Aucune ligne | Les métriques de réplication côté primaire (`postgresql.replication.*`) ne sont pas collectées. Les métriques côté réplique, telles que `postgresql.replication_delay`, `postgresql.replication_delay_bytes` et `postgresql.wal_receiver.*`, sont collectées. |
| Logs Postgres | Non accessibles | [Collecte de logs][5] et [`auto_explain` collecte de plans][6] ne sont pas disponibles. |

`shared_preload_libraries` inclut déjà `pg_stat_statements` sur Lakebase, donc aucun changement de paramètre de serveur ni redémarrage n'est requis.

**Remarque** : Lakebase ne conserve pas les statistiques de requête lorsqu'une ressource de calcul est mise à l'échelle jusqu'à zéro ou redémarre.

## Accorder l'accès à l'Agent {#grant-the-agent-access}

Le Datadog Agent requiert un accès en lecture seule pour le serveur de la base de données, afin de pouvoir recueillir les statistiques et requêtes.

Exécutez les commandes SQL suivantes sur la ressource de calcul **principale** (en lecture-écriture). Connectez-vous à la base de données `databricks_postgres` en tant que propriétaire du projet Lakebase, en utilisant votre identité Databricks. Le propriétaire du projet n'est pas un `superuser` Postgres, mais il dispose des autorisations requises pour ces commandes.

Créez l'utilisateur `datadog` avec un mot de passe Postgres natif :

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
ALTER ROLE datadog INHERIT;
```

**Remarque** : L'Agent ne peut pas s'authentifier avec des jetons OAuth Databricks, qui expirent après environ une heure. L'utilisateur `datadog` doit utiliser un mot de passe Postgres natif. Lakebase accepte uniquement les mots de passe en texte clair, et non sous forme de vérificateurs SCRAM-SHA-256 pré-hachés.

Créez le schéma suivant **dans chaque base de données** que vous souhaitez surveiller :

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Lakebase gère la base de données `postgres`, vous ne pouvez donc pas y créer d'objets. Ignorez la base de données `postgres` et excluez-la dans la [configuration de l'Agent](#install-the-agent).

<div class="alert alert-info">Pour la collecte de données ou les métriques personnalisées qui nécessitent d'interroger des tables supplémentaires, vous devrez peut-être accorder la <code>SELECT</code> autorisation sur ces tables à l' <code>datadog</code> utilisateur. Exemple : <code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>. Consultez <a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">la collecte de métriques personnalisées PostgreSQL</a> pour plus d'informations. </div>

### Supprimer le mot de passe de l'Agent des statistiques de requête {#clear-the-agents-password-from-query-statistics}

Comme `pg_stat_statements.track_utility` est toujours `on` dans Lakebase, `pg_stat_statements` stocke le texte de l'instruction `CREATE USER`, y compris le mot de passe en texte clair. Tout rôle disposant de `pg_read_all_stats`, y compris les rôles ayant reçu `pg_monitor`, peut le lire.

Après avoir créé l'utilisateur `datadog`, et après tout changement de mot de passe ultérieur, exécutez la commande suivante en tant que propriétaire du projet pour supprimer ces entrées :

```SQL
SELECT pg_stat_statements_reset(0, 0, queryid)
FROM pg_stat_statements
WHERE query ~* '^\s*(CREATE|ALTER)\s+(ROLE|USER)\s+"?datadog"?\s.*PASSWORD';
```

Cela supprime uniquement les statistiques de ces instructions.

<div class="alert alert-warning">Si vous activez <code>collect_raw_query_statement</code>, l'Agent peut capturer le texte brut d'une instruction de changement de mot de passe s'il échantillonne l'instruction pendant son exécution. La suppression de <code>pg_stat_statements</code> n'empêche pas cela.</div>

### Créez la fonction de plan d'exécution {#create-the-explain-plan-function}

Créez la fonction suivante **dans chaque base de données** pour permettre à l'Agent de collecter les plans d'exécution :

```SQL
CREATE OR REPLACE FUNCTION datadog.explain_statement(
   l_query TEXT,
   OUT explain JSON
)
RETURNS SETOF JSON AS
$$
DECLARE
curs REFCURSOR;
plan JSON;

BEGIN
   SET TRANSACTION READ ONLY;

   OPEN curs FOR EXECUTE pg_catalog.concat('EXPLAIN (FORMAT JSON) ', l_query);
   FETCH curs INTO plan;
   CLOSE curs;
   RETURN QUERY SELECT plan;
END;
$$
LANGUAGE 'plpgsql'
RETURNS NULL ON NULL INPUT
SECURITY DEFINER;
```

### Créez la fonction de statistiques de colonne {#create-the-column-statistics-function}

Créez la fonction suivante **dans chaque base de données** pour permettre à l'Agent de collecter les statistiques de tableau au niveau des colonnes depuis `pg_stats` :

```SQL
CREATE OR REPLACE FUNCTION datadog.column_statistics()
RETURNS TABLE (
    schemaname name, tablename name, attname name,
    n_distinct real, avg_width integer, null_frac real,
    inherited boolean, correlation real, most_common_freqs real[]
) AS
$$ SELECT schemaname, tablename, attname, n_distinct, avg_width, null_frac,
          inherited, correlation, most_common_freqs
          FROM pg_catalog.pg_stats
          WHERE schemaname NOT IN ('pg_catalog', 'information_schema'); $$
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp;
```

Pour les options de réglage, consultez [Configuration avancée][7].

### Stockez votre mot de passe de manière sécurisée {#securely-store-your-password}
{{% dbm-secret %}}

### Vérifiez les autorisations de la base de données {#verify-database-permissions}

Pour vérifier que les permissions sont correctes, exécutez les commandes suivantes pour confirmer que l'utilisateur Agent est capable de se connecter à la base de données et lire les tables principales :

```shell
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_activity limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_statements limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```

Lorsqu'un mot de passe vous est demandé, utilisez celui que vous avez saisi lors de la création de `datadog`l'utilisateur.

## Installer l'Agent {#install-the-agent}

L'installation du Datadog Agent installe également le check Postgres, requis pour Database Monitoring sur Postgres. Installez l'Agent sur un host capable d'atteindre votre endpoint de calcul Lakebase. Si vous n'avez pas installé l'Agent, consultez les [instructions d'installation de l'Agent][8].

Modifiez le fichier `conf.d/postgres.d/conf.yaml` de l'Agent pour qu'il pointe vers votre ressource de calcul Lakebase. Pour une liste complète des options de configuration, consultez l'[exemple de fichier postgres.d/conf.yaml][9].

```yaml
init_config:
instances:
  - dbm: true
    host: '<LAKEBASE_HOST>'
    port: 5432
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    dbname: databricks_postgres
    ## Lakebase requires TLS.
    ssl: require
    ## Exclude the Databricks-managed `postgres` database.
    collect_default_database: false
    ignore_databases:
      - template%
      - postgres
    database_autodiscovery:
      enabled: true
      exclude:
        - '^postgres$'
    collect_column_statistics:
      enabled: true
```

Remplacez `<LAKEBASE_HOST>` par le nom de host de votre endpoint de calcul Lakebase, que vous trouverez dans les détails de connexion de votre projet Lakebase.

La configuration nécessite les paramètres spécifiques à Lakebase suivants :

`ssl: require`
: Lakebase nécessite des connexions TLS.

`collect_default_database`, `ignore_databases` et `database_autodiscovery.exclude`
: Lakebase gère la base de données `postgres`. Vous ne pouvez pas y créer le schéma `datadog` ni de fonctions, ce qui empêche la génération de plans d'exécution pour cette base de données. Définissez les trois options pour l'exclure. `collect_default_database` doit être `false`, car lorsqu'il est `true`, l'Agent supprime `postgres` de `ignore_databases`.

**Remarque** : si votre mot de passe contient des caractères spéciaux, entourez-le d'apostrophes.

[Redémarrez l'Agent][10] pour appliquer les modifications.

### Surveiller les réplicas de lecture {#monitor-read-replicas}

Pour surveiller un réplica de lecture Lakebase, ajoutez une instance distincte à `conf.yaml` avec l'endpoint de calcul du réplica comme `host`, en utilisant les mêmes paramètres que pour le primaire. Vous n'avez pas besoin d'exécuter les commandes SQL de configuration sur le réplica.

### Vérifiez la configuration de l'Agent {#verify-agent-setup}

[Exécutez la sous-commande de statut de l'Agent][11] et recherchez `postgres` dans la section Vérifications. Vous pouvez également consulter la page [Databases][12] pour commencer.

## Dépannage {#troubleshooting}

Si vous avez respecté les instructions d'installation et de configuration des intégrations et de l'Agent, mais que vous rencontrez un problème, consultez la section [Dépannage][13].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.databricks.com/aws/en/oltp/
[2]: /fr/database_monitoring/agent_integration_overhead/?tab=postgres
[3]: /fr/database_monitoring/data_collected/#sensitive-information
[4]: https://docs.databricks.com/aws/en/oltp/projects/compatibility
[5]: /fr/database_monitoring/setup_postgres/selfhosted/#collecting-logs-optional
[6]: /fr/database_monitoring/setup_postgres/selfhosted/#collecting-plans-with-auto_explain-optional
[7]: /fr/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[10]: /fr/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[11]: /fr/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /fr/database_monitoring/troubleshooting/?tab=postgres