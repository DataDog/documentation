---
description: Installer et configurer Database Monitoring pour Oracle Autonomous Database
further_reading:
- link: /integrations/oracle/
  tag: Documentation
  text: Intégration Oracle de base
title: Configuration de Database Monitoring pour Oracle Autonomous Database
---
{{% dbm-oracle-definition %}}

L'Agent recueille les données de télémétrie directement depuis la base de données, en se connectant en tant qu'utilisateur en lecture seule.

## Avant de commencer {#before-you-begin}

{{% dbm-supported-oracle-versions-adb %}}

{{% dbm-supported-oracle-agent-version %}}

Impact sur les performances
: La configuration par défaut de l'Agent pour Database Monitoring est prudente, mais vous pouvez ajuster les paramètres tels que l'intervalle de collecte et le taux d'échantillonnage des requêtes pour mieux répondre à vos besoins. Pour la plupart des charges de travail, l'Agent représente moins d'un pour cent du temps d'exécution des requêtes sur la base de données et moins d'un pour cent du CPU. <br/><br/>
Database Monitoring s'exécute en tant qu'intégration au-dessus de l'Agent de base ([voir les benchmarks][1]).

Proxys, équilibreurs de charge et répartiteurs de connexion
: L'Agent doit se connecter directement au host surveillé. L'Agent ne doit pas se connecter à la base de données via un proxy, un équilibreur de charge ou un pooler de connexions. Chaque Agent doit connaître le nom de host sous-jacent et doit rester sur un seul host pendant toute sa durée de vie, même en cas de basculement. Si le Datadog Agent se connecte à différents hosts pendant son exécution, les valeurs des métriques seront incorrectes.

Considérations relatives à la sécurité des données
: Consultez [Informations sensibles][2] pour en savoir plus sur les données que l'Agent collecte à partir de vos bases de données et sur la manière de garantir leur sécurité.

## Configuration {#setup}

Effectuez les opérations suivantes pour activer Database Monitoring avec votre base de données Oracle :

1. [Créer l'utilisateur Datadog](#create-the-datadog-user)
1. [Accorder à l'utilisateur l'accès à la base de données](#grant-the-user-access-to-the-database)
1. [Installez l'Agent](#install-the-agent)
1. [Configurer l'Agent](#configure-the-agent)
1. [Installer ou vérifier l'intégration Oracle](#install-or-verify-the-oracle-integration)
1. [Valider la configuration](#validate-the-setup)

### Créer l'utilisateur Datadog {#create-the-datadog-user}

{{% dbm-create-oracle-user %}}

### Accorder à l'utilisateur l'accès à la base de données {#grant-the-user-access-to-the-database}

```SQL
grant create session to datadog ;
grant select on v$session to datadog ;
grant select on v$database to datadog ;
grant select on v$containers to datadog;
grant select on v$sqlstats to datadog ;
grant select on v$instance to datadog ;
grant select on dba_feature_usage_statistics to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$PROCESS to datadog ;
grant select on V$SESSION to datadog ;
grant select on V$CON_SYSMETRIC to datadog ;
grant select on CDB_TABLESPACE_USAGE_METRICS to datadog ;
grant select on CDB_TABLESPACES to datadog ;
grant select on V$SQLCOMMAND to datadog ;
grant select on V$DATAFILE to datadog ;
grant select on V$SYSMETRIC to datadog ;
grant select on V$SGAINFO to datadog ;
grant select on V$PDBS to datadog ;
grant select on CDB_SERVICES to datadog ;
grant select on V$OSSTAT to datadog ;
grant select on V$PARAMETER to datadog ;
grant select on V$SQLSTATS to datadog ;
grant select on V$CONTAINERS to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$SQL to datadog ;
grant select on V$PGASTAT to datadog ;
grant select on v$asm_diskgroup to datadog ;
grant select on v$rsrcmgrmetric to datadog ;
grant select on v$dataguard_config to datadog ;
grant select on v$dataguard_stats to datadog ;
grant select on v$transaction to datadog;
grant select on v$locked_object to datadog;
grant select on v$lock to datadog ;
grant select on gv$lock to datadog ;
grant select on dba_objects to datadog;
grant select on cdb_data_files to datadog;
grant select on dba_data_files to datadog;
```

### Stockez votre mot de passe de manière sécurisée {#securely-store-your-password}
{{% dbm-secret %}}

### Installer l'Agent {#install-the-agent}

Consultez la documentation [DBM Setup Architecture][12] pour déterminer où installer l'Agent. L'Agent ne nécessite aucun client Oracle externe.

Pour les étapes d'installation, consultez les [instructions d'installation de l'Agent][8].

### Configurez l'Agent {#configure-the-agent}

Téléchargez le fichier zip du portefeuille depuis Oracle Cloud et décompressez-le.

Créez le fichier de configuration de l'Agent Oracle `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`. Consultez l'[exemple de fichier de configuration][11] pour connaître toutes les options de configuration disponibles.

**Remarque :** Le sous-répertoire de configuration pour les versions de l'Agent comprises entre `7.50.1` et `7.53.0` est `oracle-dbm.d`. Consultez [Configuration de l'intégration Oracle sur l'Agent 7.50.1+][13] pour plus de détails.

Définissez les paramètres de configuration `protocol` et `wallet`.

```yaml
init_config:
instances:
  - server: '<HOST_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<HOST_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

Une fois la configuration de l'Agent terminée, [redémarrez le Datadog Agent][4].

### Valider la configuration {#validate-the-setup}

[Exécutez la sous-commande status de l'Agent][5] et recherchez `oracle` dans la section **Checks**. Accédez au dashboard [DBM Oracle Database Overview][7] et à la page [Databases][6] dans Datadog pour commencer.

## Requêtes personnalisées {#custom-queries}

Database Monitoring prend en charge les requêtes personnalisées pour les bases de données Oracle. Consultez le [conf.yaml.example][12] pour en savoir plus sur les options de configuration disponibles.

<div class="alert alert-danger">L'exécution de requêtes personnalisées peut entraîner des coûts ou des frais supplémentaires facturés par Oracle.</div>

[1]: /fr/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /fr/database_monitoring/data_collected/#sensitive-information
[3]: /fr/getting_started/tagging/unified_service_tagging
[4]: /fr/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[5]: /fr/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://app.datadoghq.com/integrations/oracle
[11]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[12]: /fr/database_monitoring/architecture/
[13]: /fr/integrations/guide/oracle-check-upgrade-7.50.1/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}