---
description: Analysez les tableaux PostgreSQL à la recherche de données sensibles
  avec Data Security, à l'aide du Datadog Agent que vous utilisez pour Database Monitoring.
disable_toc: false
further_reading:
- link: /database_monitoring/setup_postgres/
  tag: Documentation
  text: Configurer Database Monitoring pour PostgreSQL
- link: /agent/fleet_automation/
  tag: Documentation
  text: Fleet Automation
- link: /security/data_security/findings/
  tag: Documentation
  text: Étudier les résultats de Data Security
title: Configurer Data Security pour PostgreSQL
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="Rejoignez la Preview !">}}
Data Security est en version Preview. Pour demander l'accès, remplissez le formulaire.
{{< /callout >}}

## Présentation {#overview}

Data Security analyse les tableaux PostgreSQL à l'aide du Datadog Agent utilisé pour Database Monitoring. Datadog envoie la liste des tableaux à analyser à l'Agent via [Remote Configuration][1].

L'Agent analyse en continu quelques tableaux à la fois, en lisant un échantillon de lignes de chaque tableau dans votre environnement. Il envoie uniquement les métadonnées de correspondance à Datadog. Les données analysées ne quittent pas votre environnement.

## Prérequis {#prerequisites}

- [Database Monitoring][2] est configuré sur le host PostgreSQL.
- L'Agent qui surveille le host utilise Datadog Agent 7.86.0 ou une version ultérieure.
- [Schema collection][8] est activé dans la configuration Database Monitoring du host. La collecte de schémas est activée par défaut avec l'Agent 7.80.0 et les versions ultérieures. Ne définissez pas `collect_schemas.enabled` sur `false`.
- Votre rôle Datadog dispose de l'autorisation Integrations Manage pour activer l'analyse.
- [Remote Configuration][1] est activé pour votre organisation et connecté sur l'Agent.
- Facultatif : pour mettre à niveau ou configurer l'Agent depuis le panneau latéral avec Fleet Automation, votre rôle nécessite également les [autorisations Fleet Automation][7]. Vous pouvez activer l'analyse sans Fleet Automation.

## Configurez l'Agent {#configure-the-agent}

Accédez à la [page de configuration de Data Security][3], cliquez sur l'onglet {{< ui >}}Postgres{{< /ui >}}, puis cliquez sur le host pour ouvrir son panneau latéral. Le panneau latéral vérifie chaque exigence et affiche un état pour chacune des étapes suivantes.

### Mettre à niveau l'Agent {#upgrade-the-agent}

Si l'Agent exécute une version antérieure à 7.86.0, mettez-le à niveau :

- Si [Remote Agent Management][4] est activée sur l'Agent, mettez-le à niveau depuis le panneau latéral avec Fleet Automation. Pour les versions d'Agent prises en charge, consultez les [prérequis de mise à niveau à distance][9].
- Sinon, suivez les [instructions de mise à niveau de l'Agent][5].

### Mettre à jour la configuration de l'Agent {#update-the-agent-configuration}

Si [Remote Agent Management][4] est activée sur l'Agent, transmettez les paramètres suivants depuis le panneau latéral. Sinon, ajoutez-les au fichier `datadog.yaml` de l'Agent :

```yaml
data_security:
  enabled: true
shared_library_check:
  enabled: true
remote_configuration:
  enabled: true
```

Facultatif : pour que les analyses utilisent TLS lorsque l'instance d'intégration `postgres` ne l'exige pas, définissez également `enforce_ssl` sur `true` :

```yaml
data_security:
  enabled: true
  enforce_ssl: true
```

Avec `enforce_ssl: true`, l'Agent remplace le mode `ssl` de l'instance d'intégration par `require` pour les analyses lorsque le mode n'est pas défini, `disable`, `allow` ou `prefer`. L'Agent conserve les modes plus stricts `require`, `verify-ca` et `verify-full`. L'Agent n'analyse pas un host auquel il se connecte via un socket UNIX.

Après avoir modifié `datadog.yaml`, [redémarrez l'Agent][6] pour appliquer les paramètres.

## Accorder un accès en lecture aux tableaux {#grant-read-access-to-the-tables}

Data Security se connecte à l'aide de l'utilisateur de base de données `datadog` utilisé par Database Monitoring. Accordez à l'utilisateur `datadog` un accès `SELECT` aux tableaux que vous souhaitez analyser. Par exemple, pour accorder l'accès à tous les tableaux d'un schéma :

```sql
GRANT USAGE ON SCHEMA <SCHEMA_NAME> TO datadog;
GRANT SELECT ON ALL TABLES IN SCHEMA <SCHEMA_NAME> TO datadog;
ALTER DEFAULT PRIVILEGES IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

`ALTER DEFAULT PRIVILEGES` s'applique uniquement aux tableaux que l'utilisateur exécutant la commande crée ultérieurement. Si un autre rôle crée des tableaux dans le schéma, exécutez la commande pour ce rôle, en remplaçant `<TABLE_OWNER>` par le rôle propriétaire des tableaux :

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE <TABLE_OWNER> IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

Pour exécuter cette commande, vous devez être membre du rôle `<TABLE_OWNER>` ou superutilisateur.

### Accorder l'accès en lecture à tous les schémas {#grant-read-access-to-all-schemas}

Pour accorder l'accès en lecture à tous les schémas en une seule fois, utilisez l'une des méthodes suivantes.

Sur PostgreSQL 14 et versions ultérieures, accordez le rôle prédéfini `pg_read_all_data` à l'utilisateur `datadog`. L'utilisateur peut alors lire tous les tableaux de tous les schémas et de toutes les bases de données de l'instance, y compris les tableaux créés ultérieurement :

```sql
GRANT pg_read_all_data TO datadog;
```

Quelle que soit la version, exécutez le bloc suivant dans chaque base de données à analyser. Il exécute les commandes ci-dessus pour chaque schéma, à l'exception des schémas système :

```sql
DO $$
DECLARE
  schema_name text;
BEGIN
  FOR schema_name IN
    SELECT nspname FROM pg_namespace
    WHERE nspname NOT LIKE 'pg\_%' AND nspname <> 'information_schema'
  LOOP
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO datadog', schema_name);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO datadog', schema_name);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT ON TABLES TO datadog', schema_name);
  END LOOP;
END $$;
```

Le bloc s'applique aux schémas qui existent au moment où vous l'exécutez. Pour un schéma créé ultérieurement, exécutez les commandes pour ce schéma. Exécutez le bloc en tant que superutilisateur ou en tant que propriétaire des schémas et de leurs tableaux. Pour les tableaux qu'un autre rôle crée ultérieurement, exécutez également la commande `FOR ROLE` pour ce rôle.

Si l'utilisateur `datadog` ne peut pas lire les tableaux d'une base de données, cette base de données apparaît sous les problèmes de configuration dans le panneau latéral.

## Activer l'analyse {#enable-scanning}

1. Accédez à la [page de configuration de Data Security][3] et cliquez sur l'onglet {{< ui >}}Postgres{{< /ui >}}.
1. Dans la ligne du host à analyser, activez le commutateur {{< ui >}}Scanning{{< /ui >}} et confirmez.

L'analyse s'applique à chaque host séparément.

## Vérifiez la configuration {#verify-the-setup}

Le panneau latéral répertorie les Agents qui surveillent le host, avec leur {{< ui >}}Agent name{{< /ui >}}, leur {{< ui >}}Version{{< /ui >}}, leur état {{< ui >}}Remote Agent Management{{< /ui >}} et leur {{< ui >}}Remote config status{{< /ui >}}.

Après la première analyse, vérifiez {{< ui >}}Setup issues{{< /ui >}} dans le panneau latéral. Les autorisations de lecture manquantes sont regroupées par base de données, par exemple `The database user lacks the privileges to read tables in 1 database. Grant it read access to scan this database.` Pour lister les bases de données concernées, cliquez sur {{< ui >}}See databases{{< /ui >}}. Pour résoudre le problème, [accordez un accès en lecture](#grant-read-access-to-all-schemas) à l'utilisateur `datadog` dans chacune de ces bases de données.

## Désactiver l'analyse {#disable-scanning}

1. Accédez à la [page de configuration de Data Security][3] et cliquez sur l'onglet {{< ui >}}Postgres{{< /ui >}}.
1. Dans la ligne du host, désactivez le commutateur {{< ui >}}Scanning{{< /ui >}} et confirmez.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/remote_configuration/
[2]: /fr/database_monitoring/setup_postgres/
[3]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/postgres
[4]: /fr/agent/guide/setup_remote_config/#enable-remote-agent-management
[5]: /fr/agent/fleet_automation/upgrade_agents/
[6]: /fr/agent/configuration/agent-commands/#restart-the-agent
[7]: /fr/agent/fleet_automation/#control-access-to-fleet-automation
[8]: /fr/database_monitoring/schema_explorer/?tab=postgres#tuning-schema-collection
[9]: /fr/agent/fleet_automation/upgrade_agents/#prerequisites