---
description: Instale y configure Database Monitoring para RDS Oracle
further_reading:
- link: /integrations/oracle/
  tag: Documentación
  text: Integración básica de Oracle
title: Configuración de Database Monitoring para RDS Oracle
---
{{% dbm-oracle-definition %}}

El Agent recopila telemetría directamente de la base de datos iniciando sesión como un usuario de solo lectura.

## Antes de comenzar {#before-you-begin}

{{% dbm-supported-oracle-versions-rds %}}

{{% dbm-supported-oracle-agent-version %}}

Impacto en el rendimiento
: La configuración predeterminada del Agent para Database Monitoring es conservadora, pero puede ajustar configuraciones como el intervalo de recopilación y la tasa de muestreo de consultas para que se adapten mejor a sus necesidades. Para la mayoría de las cargas de trabajo, el Agent representa menos del uno por ciento del tiempo de ejecución de consultas en la base de datos y menos del uno por ciento de la CPU. <br/><br/>
Database Monitoring se ejecuta como una integración sobre el Agent base ([consulte los puntos de referencia][1]).

Proxies, balanceadores de carga y agrupadores de conexiones
: El Agent debe conectarse directamente al servidor que se está monitoreando. El Agent no debe conectarse a la base de datos a través de un proxy, balanceador de carga o agrupador de conexiones. Cada Agent debe conocer el nombre de servidor subyacente y debe permanecer en un único servidor durante toda su vida útil, incluso en casos de conmutación por error. Si el Datadog Agent se conecta a diferentes servidores mientras se está ejecutando, los valores de las métricas serán incorrectos.

Consideraciones de seguridad de los datos
: Consulte [Información confidencial][6] para obtener información sobre qué datos recopila el Agent de sus bases de datos y cómo garantizar que estén seguros.

## Configuración {#setup}

Complete los siguientes pasos para habilitar Database Monitoring con su base de datos Oracle:

1. [Cree el usuario de Datadog](#create-the-datadog-user)
1. [Otorgue al usuario acceso a la base de datos](#grant-the-user-access-to-the-database)
1. [Instale el Agent](#install-the-agent)
1. [Configure el Agent](#configure-the-agent)
1. [Instale o verifique la integración de Oracle](#install-or-verify-the-oracle-integration)
1. [Valide la configuración](#validate-the-setup)

### Cree el usuario de Datadog {#create-the-datadog-user}

{{% dbm-create-oracle-user %}}

### Otorgue al usuario acceso a la base de datos {#grant-the-user-access-to-the-database}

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
### Almacene su contraseña de forma segura {#securely-store-your-password}
{{% dbm-secret %}}

### Instale el Agent {#install-the-agent}

Consulte la documentación de [Arquitectura de configuración de DBM][10] para determinar dónde instalar el Agent. El Agent no requiere ningún cliente de Oracle externo.

Para conocer los pasos de instalación, consulte las [instrucciones de instalación del Agent][8].

### Configure el Agent {#configure-the-agent}

Cree el archivo de configuración del Agent de Oracle `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`. Consulte el [archivo de configuración de ejemplo][9] para ver todas las opciones de configuración disponibles.

**Nota:** El subdirectorio de configuración para las versiones del Agent entre `7.50.1` y `7.53.0` es `oracle-dbm.d`. Consulte [Configuración de la integración de Oracle en Agent 7.50.1+][11] para obtener más detalles.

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

Una vez completada toda la configuración del Agent, [reinicie el Datadog Agent][2].

### Valide la configuración {#validate-the-setup}

[Ejecute el subcomando de estado del Agent][3] y busque `oracle` en la sección **Checks**. Vaya a las páginas [Dashboard][5] y [Databases][4] en Datadog para comenzar.

## Consultas personalizadas {#custom-queries}

Database Monitoring admite consultas personalizadas para bases de datos Oracle. Consulte el [conf.yaml.example][9] para obtener más información sobre las opciones de configuración disponibles.

<div class="alert alert-danger">La ejecución de consultas personalizadas puede generar costos o cargos adicionales que Oracle podría cobrar.</div>

[1]: /es/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /es/agent/configuration/agent-commands/#agent-status-and-information
[4]: https://app.datadoghq.com/databases
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[6]: /es/database_monitoring/data_collected/#sensitive-information
[7]: https://app.datadoghq.com/integrations/oracle
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[10]: /es/database_monitoring/architecture/
[11]: /es/integrations/guide/oracle-check-upgrade-7.50.1/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}