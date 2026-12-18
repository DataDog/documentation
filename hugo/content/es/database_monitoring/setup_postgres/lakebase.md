---
description: Instale y configure Database Monitoring para Postgres en Databricks Lakebase.
further_reading:
- link: /integrations/postgres/
  tag: Documentación
  text: Integración básica de Postgres
- link: /database_monitoring/setup_postgres/selfhosted/
  tag: Documentación
  text: Configuración de Database Monitoring para Postgres autohospedado
- link: https://docs.databricks.com/aws/en/oltp/projects/compatibility
  tag: Sitio externo
  text: Compatibilidad de Postgres con Databricks Lakebase
title: Configuración de Database Monitoring para Databricks Lakebase
---
Database Monitoring proporciona una visibilidad profunda de sus bases de datos Postgres al exponer métricas de consultas, muestras de consultas, planes de explicación, estados de bases de datos, conmutaciones por error y eventos.

El Agent recopila telemetría directamente de la base de datos iniciando sesión como un usuario de solo lectura. Realice la siguiente configuración para habilitar Database Monitoring con su base de datos [Databricks Lakebase][1]:

1. [Revise las limitaciones de Lakebase](#limitations-on-lakebase)
1. [Otorgue al Agent acceso a la base de datos](#grant-the-agent-access)
1. [Instale y configure el Agent](#install-the-agent)

## Antes de comenzar {#before-you-begin}

Versiones de PostgreSQL compatibles
: 18

Versiones de Agent compatibles
: 7.85.0+

Impacto en el rendimiento
: La configuración predeterminada del Agent para Database Monitoring es conservadora, pero puede ajustar configuraciones como el intervalo de recopilación y la tasa de muestreo de consultas para que se adapten mejor a sus necesidades. Para la mayoría de las cargas de trabajo, el Agent representa menos del 1% del tiempo de ejecución de consultas en la base de datos y menos del 1% de la CPU. <br/><br/>
Database Monitoring se ejecuta como una integración sobre el Agent base ([consulte las pruebas de rendimiento][2]).

Proxies, balanceadores de carga y agrupadores de conexiones
: El Datadog Agent debe conectarse directamente al servidor al que se está haciendo un seguimiento. Configure el Agent para que apunte al punto de conexión de cómputo de Lakebase, no al punto de conexión de un agrupador de conexiones. Si el Agent se conecta a diferentes servidores mientras se ejecuta, el Agent calcula la diferencia en las estadísticas entre dos servidores, lo que produce métricas inexactas.

Consideraciones de seguridad de los datos
: Consulte [Información confidencial][3] para obtener información sobre qué datos recopila el Agent de sus bases de datos y cómo ayudar a mantenerlos seguros.

## Limitaciones en Lakebase {#limitations-on-lakebase}

Lakebase no permite `superuser` conexiones, cambios de parámetros a nivel de instancia, acceso al servidor ni acceso a los registros de Postgres. Para obtener más detalles, consulte la documentación de [compatibilidad con Lakebase][4] de Databricks. Como resultado, los siguientes parámetros y funciones de Postgres que utiliza Database Monitoring no se pueden cambiar ni habilitar, y los datos relacionados son limitados o no están disponibles:

| Configuración o función | Valor en Lakebase | Efecto en Datadog |
| --- | --- | --- |
| `track_activity_query_size` | `1024` | El texto de la consulta de más de 1.024 bytes se trunca en las muestras de consultas y en las sesiones activas, y el Agent no puede recopilar planes de explicación para las consultas truncadas. |
| `track_io_timing` | `off` | Las métricas de tiempo de E/S, como `postgresql.blk_read_time`, `postgresql.blk_write_time` y `postgresql.io.*_time`, siempre son `0`. Las métricas de consulta no incluyen los tiempos de lectura y escritura de bloques por consulta. |
| `track_functions` | `none` | Las métricas de funciones (`postgresql.function.*`) no se recopilan. |
| `pg_stat_statements.track` | `top` | Las sentencias que se ejecutan dentro de funciones y procedimientos almacenados no se rastrean por separado en las métricas de consulta. |
| `pg_stat_statements.max` | `5000` | Se rastrean menos consultas normalizadas distintas antes de que se eliminen las consultas menos utilizadas. |
| `pg_stat_statements.track_utility` | `on` | Los comandos de utilidad, como `SHOW`, aparecen en las métricas de consulta. Consulte [Borrar la contraseña del Agent de las estadísticas de consulta](#clear-the-agents-password-from-query-statistics). |
Extensión | `pg_buffercache` | No se puede instalar | Las métricas de caché de búfer (`postgresql.buffercache.*`) no se recopilan. |
| `data_checksums` | `off` | `postgresql.checksums.checksum_failures` no se recopila. `postgresql.checksums.enabled` se reporta. |
| `pg_stat_replication` en el principal | No hay filas | Las métricas de replicación del lado principal (`postgresql.replication.*`) no se recopilan. Las métricas del lado de la réplica, como `postgresql.replication_delay`, `postgresql.replication_delay_bytes` y `postgresql.wal_receiver.*`, se recopilan. |
| Los registros de Postgres | No son accesibles | [La recopilación de registros][5] y [la recopilación de planes `auto_explain`][6] no están disponibles. |

`shared_preload_libraries` ya incluye `pg_stat_statements` en Lakebase, por lo que no se requieren cambios en los parámetros del servidor ni reinicios.

**Nota**: Lakebase no conserva las estadísticas de consulta cuando una instancia de cómputo se reduce a cero o se reinicia.

## Otorgue al Agent acceso {#grant-the-agent-access}

El Datadog Agent requiere acceso de solo lectura al servidor de base de datos para recopilar estadísticas y consultas.

Ejecute los siguientes comandos SQL en el cómputo **principal** (lectura-escritura). Conéctese a la base de datos `databricks_postgres` como propietario del proyecto Lakebase, utilizando su identidad de Databricks. El propietario del proyecto no es un `superuser` de Postgres, pero tiene los permisos necesarios para estos comandos.

Cree el usuario `datadog` con una contraseña nativa de Postgres:

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
ALTER ROLE datadog INHERIT;
```

**Nota**: El Agent no puede autenticarse con tokens OAuth de Databricks, los cuales caducan después de aproximadamente una hora. El usuario `datadog` debe usar una contraseña nativa de Postgres. Lakebase acepta contraseñas solo en texto plano, no como verificadores SCRAM-SHA-256 con hash calculado previamente.

Cree el siguiente esquema **en cada base de datos** que desee monitorear:

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Lakebase administra la base de datos `postgres`, por lo que no puede crear objetos en ella. Omita la base de datos `postgres` y exclúyala en la [configuración del Agent](#install-the-agent).

<div class="alert alert-info">Para la recopilación de datos o métricas personalizadas que requieran consultar tablas adicionales, es posible que deba otorgar el <code>SELECT</code> permiso sobre esas tablas al <code>datadog</code> usuario. Ejemplo: <code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>. Consulte <a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">Recopilación de métricas personalizadas de PostgreSQL</a> para obtener más información. </div>

### Borre la contraseña del Agent de las estadísticas de consulta {#clear-the-agents-password-from-query-statistics}

Debido a que `pg_stat_statements.track_utility` siempre está `on` en Lakebase, `pg_stat_statements` almacena el texto de la sentencia `CREATE USER`, incluida la contraseña en texto plano. Cualquier rol con `pg_read_all_stats`, incluidos los roles a los que se les haya otorgado `pg_monitor`, puede leerla.

Después de crear el usuario `datadog` y después de cualquier cambio de contraseña posterior, ejecute el siguiente comando como propietario del proyecto para eliminar esas entradas:

```SQL
SELECT pg_stat_statements_reset(0, 0, queryid)
FROM pg_stat_statements
WHERE query ~* '^\s*(CREATE|ALTER)\s+(ROLE|USER)\s+"?datadog"?\s.*PASSWORD';
```

Esto elimina las estadísticas solo para esas sentencias.

<div class="alert alert-warning">Si habilita <code>collect_raw_query_statement</code>, el Agent puede capturar el texto original de una sentencia de cambio de contraseña si la muestrea mientras se ejecuta. Borrar <code>pg_stat_statements</code> no evita esto.</div>

### Cree la función de plan de explicación {#create-the-explain-plan-function}

Cree la siguiente función **en cada base de datos** para permitir que el Agent recopile planes de explicación:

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

### Cree la función de estadísticas de columna {#create-the-column-statistics-function}

Cree la siguiente función **en cada base de datos** para permitir que el Agent recopile estadísticas de tablas a nivel de columna de `pg_stats`:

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

Para ver opciones de ajuste, consulte [Configuración avanzada][7].

### Almacene su contraseña de forma segura {#securely-store-your-password}
{{% dbm-secret %}}

### Verifique los permisos de la base de datos {#verify-database-permissions}

Para verificar que los permisos sean correctos, ejecute los siguientes comandos para confirmar que el usuario del Agent pueda conectarse a la base de datos y leer las tablas principales:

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

Cuando le solicite una contraseña, utilice la contraseña que ingresó al crear el usuario `datadog`.

## Instale el Agent {#install-the-agent}

La instalación del Datadog Agent también instala el check de Postgres, que es necesario para Database Monitoring en Postgres. Instale el Agent en un servidor que pueda acceder al punto de conexión de cómputo de Lakebase. Si no ha instalado el Agent, consulte las [instrucciones de instalación del Agent][8].

Edite el archivo `conf.d/postgres.d/conf.yaml` del Agent para que apunte a su cómputo de Lakebase. Para obtener una lista completa de las opciones de configuración, consulte el [archivo de ejemplo postgres.d/conf.yaml][9].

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

Reemplace `<LAKEBASE_HOST>` por el nombre de servidor del punto de conexión de cómputo de Lakebase, que puede encontrar en los detalles de conexión de su proyecto de Lakebase.

La configuración requiere los siguientes ajustes específicos de Lakebase:

`ssl: require`
: Lakebase requiere conexiones TLS.

`collect_default_database`, `ignore_databases` y `database_autodiscovery.exclude`
: Lakebase administra la base de datos `postgres`. No puede crear el esquema `datadog` ni funciones en esa base de datos, por lo que no se pueden generar planes de ejecución allí. Establezca las tres opciones para excluirla. `collect_default_database` debe ser `false`, porque cuando es `true`, el Agent elimina `postgres` de `ignore_databases`.

**Nota**: Si su contraseña incluye caracteres especiales, enciérrela entre comillas simples.

[Reinicie el Agent][10] para aplicar los cambios.

### Monitorear réplicas de lectura {#monitor-read-replicas}

Para monitorear una réplica de lectura de Lakebase, agregue una instancia separada a `conf.yaml` con el punto de conexión de cómputo de la réplica como `host`, utilizando la misma configuración que la principal. No necesita ejecutar los comandos SQL de configuración en la réplica.

### Verifique la configuración del Agent {#verify-agent-setup}

[Ejecute el subcomando de estado del Agent][11] y busque `postgres` en la sección de verificaciones. También puede consultar la página [Databases][12] para comenzar.

## Solución de problemas {#troubleshooting}

Si ha instalado y configurado las integraciones y el Agent como se describe y no funciona como se espera, consulte [Troubleshooting][13].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.databricks.com/aws/en/oltp/
[2]: /es/database_monitoring/agent_integration_overhead/?tab=postgres
[3]: /es/database_monitoring/data_collected/#sensitive-information
[4]: https://docs.databricks.com/aws/en/oltp/projects/compatibility
[5]: /es/database_monitoring/setup_postgres/selfhosted/#collecting-logs-optional
[6]: /es/database_monitoring/setup_postgres/selfhosted/#collecting-plans-with-auto_explain-optional
[7]: /es/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[10]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[11]: /es/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /es/database_monitoring/troubleshooting/?tab=postgres