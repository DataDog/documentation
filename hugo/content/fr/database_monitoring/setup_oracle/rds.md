---
description: Installer et configurer Database Monitoring pour RDS Oracle
further_reading:
- link: /integrations/oracle/
  tag: Documentation
  text: Intégration Oracle de base
title: Configuration de Database Monitoring pour RDS Oracle
---
{{% dbm-oracle-definition %}}

L'Agent recueille les données de télémétrie directement depuis la base de données, en se connectant en tant qu'utilisateur en lecture seule.

## Avant de commencer {#before-you-begin}

{{% dbm-supported-oracle-versions-rds %}}

{{% dbm-supported-oracle-agent-version %}}

Impact sur les performances
: La configuration par défaut de l'Agent pour Database Monitoring est prudente, mais vous pouvez ajuster les paramètres tels que l'intervalle de collecte et le taux d'échantillonnage des requêtes pour mieux répondre à vos besoins. Pour la plupart des charges de travail, l'Agent représente moins d'un pour cent du temps d'exécution des requêtes sur la base de données et moins d'un pour cent du CPU. <br/><br/>
Database Monitoring s'exécute en tant qu'intégration au-dessus de l'Agent de base ([voir les benchmarks][1]).

Proxys, équilibreurs de charge et répartiteurs de connexion
: L'Agent doit se connecter directement au host surveillé. L'Agent ne doit pas se connecter à la base de données via un proxy, un équilibreur de charge ou un pooler de connexions. Chaque Agent doit connaître le nom de host sous-jacent et doit rester sur un seul host pendant toute sa durée de vie, même en cas de basculement. Si le Datadog Agent se connecte à différents hosts pendant son exécution, les valeurs des métriques seront incorrectes.

Considérations relatives à la sécurité des données
: Consultez [Informations sensibles][6] pour en savoir plus sur les données que l'Agent collecte à partir de vos bases de données et sur la manière de garantir leur sécurité.

## Configuration {#setup}

Suivez les étapes suivantes pour activer Database Monitoring avec votre base de données Oracle :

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
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SESSION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATABASE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CONTAINERS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLSTATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$INSTANCE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL_PLAN_STATISTICS_ALL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_FEATURE_USAGE_STATISTICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PROCESS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CON_SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACE_USAGE_METRICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLCOMMAND','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAFILE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SGAINFO','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PDBS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_SERVICES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$OSSTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PARAMETER','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PGASTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$ASM_DISKGROUP','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$RSRCMGRMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_CONFIG','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_STATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$TRANSACTION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCKED_OBJECT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('GV_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_OBJECTS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
```
### Stockez votre mot de passe de manière sécurisée {#securely-store-your-password}
{{% dbm-secret %}}

### Installer l'Agent {#install-the-agent}

Consultez la documentation [Architecture de configuration DBM][10] pour déterminer où installer l'Agent. L'Agent ne nécessite aucun client Oracle externe.

Pour les étapes d'installation, consultez les [instructions d'installation de l'Agent][8].

### Configurez l'Agent {#configure-the-agent}

Créez le fichier de configuration de l'Agent Oracle `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`. Consultez l'[exemple de fichier de configuration][9] pour connaître toutes les options de configuration disponibles.

**Remarque :** Le sous-répertoire de configuration pour les versions de l'Agent comprises entre `7.50.1` et `7.53.0` est `oracle-dbm.d`. Consultez [Configuration de l'intégration Oracle sur l'Agent 7.50.1+][11] pour plus de détails.

```yaml
init_config:
instances:
  - server: '<RDS_INSTANCE_ENDPOINT_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<RDS_INSTANCE_ENDPOINT_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

Une fois la configuration de l'Agent terminée, [redémarrez le Datadog Agent][2].

### Valider la configuration {#validate-the-setup}

[Exécutez la sous-commande de statut de l'Agent][3] et recherchez `oracle` dans la section **Checks**. Accédez aux pages [Dashboard][5] et [Databases][4] dans Datadog pour commencer.

## Requêtes personnalisées {#custom-queries}

Database Monitoring prend en charge les requêtes personnalisées pour les bases de données Oracle. Consultez le [conf.yaml.example][9] pour en savoir plus sur les options de configuration disponibles.

<div class="alert alert-danger">L'exécution de requêtes personnalisées peut entraîner des coûts ou des frais supplémentaires facturés par Oracle.</div>

[1]: /fr/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /fr/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /fr/agent/configuration/agent-commands/#agent-status-and-information
[4]: https://app.datadoghq.com/databases
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[6]: /fr/database_monitoring/data_collected/#sensitive-information
[7]: https://app.datadoghq.com/integrations/oracle
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[10]: /fr/database_monitoring/architecture/
[11]: /fr/integrations/guide/oracle-check-upgrade-7.50.1/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}