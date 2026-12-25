---
description: Instale y configure Database Monitoring para Oracle Autonomous Database
further_reading:
- link: /integrations/oracle/
  tag: Documentación
  text: Integración básica de Oracle
title: Configuración de Database Monitoring para Oracle Autonomous Database
---
{{% dbm-oracle-definition %}}

El Agent recopila telemetría directamente de la base de datos iniciando sesión como un usuario de solo lectura.

## Antes de comenzar {#before-you-begin}

{{% dbm-supported-oracle-versions-adb %}}

{{% dbm-supported-oracle-agent-version %}}

Impacto en el rendimiento
: La configuración predeterminada del Agent para Database Monitoring es conservadora, pero puede ajustar configuraciones como el intervalo de recopilación y la tasa de muestreo de consultas para que se adapten mejor a sus necesidades. Para la mayoría de las cargas de trabajo, el Agent representa menos del uno por ciento del tiempo de ejecución de consultas en la base de datos y menos del uno por ciento de la CPU. <br/><br/>
Database Monitoring se ejecuta como una integración sobre el Agent base ([consulte los puntos de referencia][1]).

Proxies, balanceadores de carga y agrupadores de conexiones
: El Agent debe conectarse directamente al servidor que se está supervisando. El Agent no debe conectarse a la base de datos a través de un proxy, balanceador de carga o agrupador de conexiones. Cada Agent debe conocer el nombre de servidor subyacente y debe permanecer en un único servidor durante toda su vida útil, incluso en casos de conmutación por error. Si el Datadog Agent se conecta a diferentes servidores mientras se está ejecutando, los valores de las métricas serán incorrectos.

Consideraciones de seguridad de los datos
: Consulte [Información confidencial][2] para obtener información sobre qué datos recopila el Agent de sus bases de datos y cómo garantizar que estén seguros.

## Configuración {#setup}

Complete lo siguiente para habilitar Database Monitoring con su base de datos Oracle:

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

### Almacene su contraseña de forma segura {#securely-store-your-password}
{{% dbm-secret %}}

### Instale el Agent {#install-the-agent}

Consulte la documentación de [Arquitectura de configuración de DBM][12] para determinar dónde instalar el Agent. El Agent no requiere ningún cliente de Oracle externo.

Para conocer los pasos de instalación, consulte las [instrucciones de instalación del Agent][8].

### Configure el Agent {#configure-the-agent}

Descargue el archivo zip del wallet de Oracle Cloud y descomprímalo.

Cree el archivo de configuración del Agent de Oracle `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`. Consulte el [archivo de configuración de ejemplo][11] para ver todas las opciones de configuración disponibles.

**Nota:** El subdirectorio de configuración para las versiones del Agent entre `7.50.1` y `7.53.0` es `oracle-dbm.d`. Consulte [Configuración de la integración de Oracle en Agent 7.50.1+][13] para obtener más detalles.

Establezca los parámetros de configuración `protocol` y `wallet`.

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

Una vez completada toda la configuración del Agent, [reinicie el Datadog Agent][4].

### Valide la configuración {#validate-the-setup}

[Ejecute el subcomando de estado del Agent][5] y busque `oracle` en la sección **Checks**. Vaya al panel [DBM Oracle Database Overview][7] y a la página [Databases][6] en Datadog para comenzar.

## Consultas personalizadas {#custom-queries}

Database Monitoring admite consultas personalizadas para bases de datos Oracle. Consulte el [conf.yaml.example][12] para obtener más información sobre las opciones de configuración disponibles.

<div class="alert alert-danger">La ejecución de consultas personalizadas puede generar costos o cargos adicionales cobrados por Oracle.</div>

[1]: /es/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /es/database_monitoring/data_collected/#sensitive-information
[3]: /es/getting_started/tagging/unified_service_tagging
[4]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[5]: /es/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://app.datadoghq.com/integrations/oracle
[11]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[12]: /es/database_monitoring/architecture/
[13]: /es/integrations/guide/oracle-check-upgrade-7.50.1/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}