---
description: Recopile los planes de ejecución reales de las ejecuciones lentas de
  sentencias de SQL Server, con sus valores de parámetros de tiempo de ejecución,
  desde una sesión de Extended Events.
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: Documentación
  text: Configuración de SQL Server
- link: /database_monitoring/guide/sql_extended_events/
  tag: Documentación
  text: Configuración de la finalización de consultas y la recopilación de errores
    de consulta en SQL Server
- link: /database_monitoring/guide/parameterized_queries/
  tag: Documentación
  text: Captura de valores de parámetros de consultas SQL con Database Monitoring
- link: /database_monitoring/setup_sql_server/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Database Monitoring para SQL Server
title: Recopilación de planes de ejecución reales en SQL Server
---
Esta función recopila los planes de ejecución reales de consultas lentas de SQL Server mediante Extended Events (XE). De forma predeterminada, Database Monitoring recopila planes estimados, que muestran cómo SQL Server planeó ejecutar una consulta. Un plan de ejecución real muestra lo que sucedió durante una ejecución específica, incluyendo:

- Los valores de los parámetros de tiempo de ejecución, junto a los valores para los que se compiló el plan
- El número real de filas y ejecuciones de cada operador
- La concesión de memoria, el grado de paralelismo y el tiempo transcurrido y de CPU de la sentencia

Estos datos son útiles para:

- Entender por qué una ejecución específica fue lenta
- Encontrar valores de parámetros que conducen a un plan deficiente
- Investigar las concesiones de memoria y el paralelismo

## Cómo funciona {#how-it-works}

Usted crea una sesión de [Extended Events][2] llamada `datadog_query_plans`. SQL Server escribe el plan real de cada sentencia que se ejecuta durante más tiempo que la duración que usted estableció en la sesión. El Agent lee la sesión cada 10 segundos y envía los planes a Datadog.

El Agent no crea, cambia, inicia ni detiene la sesión. Para limitar el volumen de planes, recopila hasta cuatro planes por hora para cada consulta y forma de plan, y conserva la ejecución más lenta.

## Elija un evento {#choose-an-event}

La sesión utiliza uno de dos eventos:

| | Ligero (predeterminado) | Detallado |
|---|---|---|
| Evento | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| Perfilado de SQL Server | [Perfilado ligero][3] | Perfilado estándar |
| Valores de parámetros, filas reales, concesión de memoria, paralelismo y tiempos de la sentencia | Sí | Sí |
| Tiempo de CPU, tiempo transcurrido y lecturas para cada operador | No | Sí |
| Estadísticas de espera y advertencias de desbordamiento | No | Sí |
| Sobrecarga | Menor | Mayor (consulte [Sobrecarga](#overhead)) |

Datadog recomienda el evento ligero. Utilice el evento detallado cuando necesite más detalles para investigar un problema específico, por ejemplo, durante un periodo de tiempo breve.

## Antes de comenzar {#before-you-begin}

Debe configurar Database Monitoring para su instancia de [SQL Server][4] antes de seguir los pasos de esta guía.

Bases de datos compatibles
: SQL Server 2019 y versiones posteriores, SQL Server 2017 CU14 y versiones posteriores, Azure SQL Database y Azure SQL Managed Instance

Implementaciones compatibles
: Autohospedado, Amazon RDS, Google Cloud SQL, Azure SQL Database y Azure SQL Managed Instance

Versiones de Agent compatibles
: 7.87.0+

Permisos
: El Agent no necesita permisos adicionales a los establecidos en la configuración de Database Monitoring. Para crear la sesión, utilice un inicio de sesión con el permiso `ALTER ANY EVENT SESSION` (`ALTER ANY DATABASE EVENT SESSION` en Azure SQL Database).

## Sobrecarga {#overhead}

Mientras la sesión está en ejecución, SQL Server perfila cada sentencia en el servidor para producir su plan real. El filtro de duración en la sesión limita cuántos planes se capturan, pero no el costo de perfilado.

En las pruebas de Datadog en SQL Server 2019, 2022 y 2025, la sesión añadió el siguiente tiempo de CPU a cada sentencia. Mida la sobrecarga en su propia carga de trabajo antes de ejecutar la sesión en producción.

| Evento | Sentencias pequeñas | Sentencias de 30 ms o más |
|---|---|---|
| Ligero | Aproximadamente 0.25 ms, o de 2 a 2.5 núcleos de CPU a 10.000 sentencias por segundo | Del 0 al 1 % |
| Detallado | Aproximadamente 0.35 ms | Del 2 al 4 % |

<div class="alert alert-warning">La sesión de otra herramienta puede aumentar la sobrecarga. Si alguna sesión en el servidor utiliza <code>query_post_execution_showplan</code>, SQL Server utiliza el perfilado estándar también para el evento ligero.</div>

En servidores OLTP ocupados con muchas sentencias cortas, Datadog recomienda [ejecutar la sesión en ventanas de tiempo](#run-the-session-in-time-windows).

## Configuración {#setup}

### Crear la sesión {#create-the-session}

Ejecute el script para su implementación como administrador. La sesión debe llamarse `datadog_query_plans` y debe incluir las acciones del script. En la cláusula `WHERE`:

- `duration > 1000000` captura las sentencias que se ejecutan durante más de 1 segundo. (`duration` está en microsegundos.)
- `sqlserver.username <> N'datadog'` excluye las propias consultas del Agent. Reemplace `datadog` con el inicio de sesión del Agent.

Para usar el evento detallado, reemplace `query_post_execution_plan_profile` con `query_post_execution_showplan` en el script.

**Nota**: `TRACK_CAUSALITY = ON` vincula cada plan al [evento de finalización de consulta][5] de la misma solicitud, si su sesión `datadog_query_completions` también lo utiliza.

{{< tabs >}}
{{% tab "Autohospedado" %}}

La sesión escribe los planes en archivos en el directorio de registro de SQL Server.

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

Extended Events está disponible en las ediciones Enterprise y Standard de Amazon RDS para SQL Server. RDS solo permite destinos de archivo en el directorio `D:\rdsdbdata\log` y limita la memoria de la sesión al parámetro `xe_session_max_memory`, que tiene un valor predeterminado de 4 MB. Para obtener más información, consulte [Uso de eventos extendidos con Amazon RDS para Microsoft SQL Server][1].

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

**Nota**: En implementaciones Multi-AZ, RDS no copia la sesión a la réplica en espera. Después de una conmutación por error, inicie la sesión en la nueva instancia principal y créela primero si no existe allí.

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL para SQL Server solo permite destinos de archivo en el directorio `/var/opt/mssql/xevents/` y limita la memoria, el tamaño de archivo y la latencia de envío de la sesión. Para obtener más información, consulte [Analizar el rendimiento de la base de datos con Extended Events][1].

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

**Nota**: Cloud SQL no copia la sesión a las réplicas de lectura existentes. Para recopilar planes en una réplica de lectura, cree la sesión en la réplica.

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL Database" %}}

En Azure SQL Database, la sesión tiene como ámbito una base de datos. Créela en cada base de datos a la que se conecte el Agent.

La sesión puede escribir los planes en Azure Blob Storage o mantenerlos en la memoria. Blob Storage puede contener más planes y es la opción recomendada.

#### Escriba los planes en Azure Blob Storage {#write-the-plans-to-azure-blob-storage}

1. Cree una cuenta de almacenamiento y un contenedor para esta sesión, como se describe en [Crear una sesión de evento con el destino event_file en Azure Storage][1]. Utilice un contenedor dedicado, porque el Agent lee cada blob en él cuyo nombre comienza con `datadog_query_plans`.

2. En la base de datos, cree una credencial para el contenedor. El nombre de la credencial debe ser la URL del contenedor, sin una barra diagonal final. Puede utilizar un token SAS o la identidad administrada del servidor:
   - El token SAS necesita los permisos `Read`, `Write`, `Delete` y `List`, sin restricciones de dirección IP y con una fecha de caducidad posterior al final de la sesión.
   - La identidad administrada necesita el rol **Storage Blob Data Contributor** en el contenedor.

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Cree e inicie la sesión:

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

**Nota**: SQL Server no elimina los blobs antiguos. Para eliminarlos, utilice una [política de administración de Azure Storage][2].

#### Mantenga los planes en la memoria {#keep-the-plans-in-memory}

Utilice el script anterior con un destino `ring_buffer` en lugar del destino `event_file`:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

Un búfer circular contiene alrededor de 120 planes pequeños. Cuando está lleno, cada plan nuevo reemplaza al más antiguo, y los planes reemplazados no se pueden recuperar. Para evitar perder planes antes de que el Agent los lea, aumente la duración en la cláusula `WHERE` para que la sesión capture menos planes, o reduzca `collection_interval` en la configuración del Agent para que el Agent lea la sesión con más frecuencia.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL Managed Instance" %}}

La sesión puede escribir los planes en Azure Blob Storage o mantenerlos en la memoria. Blob Storage puede contener más planes y es la opción recomendada.

#### Escriba los planes en Azure Blob Storage {#write-the-plans-to-azure-blob-storage-1}

1. Cree una cuenta de almacenamiento y un contenedor para esta sesión, como se describe en [Crear una sesión de evento con el destino event_file en Azure Storage][1]. Utilice un contenedor dedicado, porque el Agent lee cada blob en él cuyo nombre comienza con `datadog_query_plans`.

2. En la base de datos `master`, cree una credencial para el contenedor. El nombre de la credencial debe ser la URL del contenedor, sin una barra diagonal final. Puede usar un token SAS o la identidad administrada de la instancia administrada:
   - El token SAS necesita los permisos `Read`, `Write`, `Delete` y `List`, sin restricciones de dirección IP y con una fecha de caducidad posterior al final de la sesión.
   - La identidad administrada necesita el rol **Storage Blob Data Contributor** en el contenedor.

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Cree e inicie la sesión:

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

**Nota**: SQL Server no elimina los blobs antiguos. Para eliminarlos, utilice una [política de administración de Azure Storage][2].

#### Mantenga los planes en la memoria {#keep-the-plans-in-memory-1}

Utilice el script anterior con un destino `ring_buffer` en lugar del destino `event_file`:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

Un búfer circular contiene alrededor de 120 planes pequeños. Cuando está lleno, cada plan nuevo reemplaza al más antiguo, y los planes reemplazados no se pueden recuperar. Para evitar perder planes antes de que el Agent los lea, aumente la duración en la cláusula `WHERE` para que la sesión capture menos planes, o reduzca `collection_interval` en la configuración del Agent para que el Agent lea la sesión con más frecuencia.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Configure el Agent {#configure-the-agent}

En la configuración del Datadog Agent, habilite `query_plans` en `collect_xe` dentro de `sqlserver.d/conf.yaml`, luego [reinicie el Agent][7]. Consulte el [archivo de ejemplo conf.yaml.example][6] para ver todas las opciones de configuración disponibles.

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

También puede establecer las siguientes opciones en `collect_xe.query_plans`:

| Opción | Descripción | Predeterminado |
|---|---|---|
| `collection_interval` | Con qué frecuencia el Agent lee la sesión, en segundos. | `10` |
| `max_events` | El número máximo de eventos que el Agent lee en cada recopilación. | `1000` |
| `samples_per_hour_per_query` | El número máximo de planes recopilados por hora para cada consulta y forma de plan. | `4` |
| `max_plan_size_bytes` | Los planes de mayor tamaño que este se omiten. | `1000000` |

**Nota**: En su primera recopilación, el Agent comienza desde los planes más recientes en la sesión. Los planes capturados antes de que el Agent se iniciara no se envían.

### Ejecute la sesión en ventanas de tiempo {#run-the-session-in-time-windows}

Para limitar la sobrecarga, puede ejecutar la sesión solo en determinados momentos, por ejemplo, mientras investiga un problema o durante las horas de menor actividad. Cree la sesión con `STARTUP_STATE = OFF` e iníciela y deténgala con los siguientes comandos. Puede programarlos con trabajos de SQL Server Agent.

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

En Azure SQL Database, reemplace `ON SERVER` con `ON DATABASE`. Detener una sesión con un destino `ring_buffer` descarta los planes que contiene. Mientras la sesión está detenida, el Agent informa que no encuentra la sesión.

**Nota**: En SQL Server 2017, iniciar y detener la sesión activa y desactiva la generación de perfiles ligera. Si lo hace a menudo, Microsoft recomienda [trace flag 7412][8] para mantenerla activada en todo el servidor.

Para eliminar la sesión, ejecute `DROP EVENT SESSION datadog_query_plans ON SERVER;`.

## Privacidad de datos {#data-privacy}

El Agent ofusca los valores en cada plan antes de enviarlo, incluidos los valores de los parámetros y el texto de la instrucción. Si habilita [`collect_raw_query_statement`][9], el Agent también envía una copia sin procesar de cada plan. Solo los usuarios con el [permiso][10] **Database Monitoring Parameterized Queries Read** pueden ver los planes sin procesar.

Los archivos y blobs de la sesión contienen los planes con sus valores sin procesar, por lo que debe restringir el acceso a ellos.

## Consulte planes reales con la API {#query-real-plans-with-the-api}

Los planes reales son eventos de plan con el atributo `@db.plan.type:real`. Por ejemplo, para recuperar los planes reales de una consulta, busque `dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>`. Para obtener más información, consulte [Cómo crear aplicaciones con la API de Database Monitoring][11].

Los atributos más útiles son:

| Atributo | Descripción |
|-----------|-------------|
| `@db.plan.source` | El evento XE que capturó el plan: `xe_query_post_execution_plan_profile` o `xe_query_post_execution_showplan`. |
| `@db.plan.definition` | El XML del plan ofuscado de la ejecución. |
| `@db.plan.signature` | El hash del plan de consulta. Los planes estimados con la misma forma de plan tienen la misma firma. |
| `@db.query_signature` | La firma de la consulta, la misma que en [métricas de consulta][1]. |
| `@db.statement` | La instrucción ofuscada. |
| `@db.plan.collection_errors` | `statement_text_unavailable` si la instrucción salió de la caché de planes antes de que el Agent leyera el plan. |
| `@sqlserver.query_start`, `@sqlserver.duration_ms` | La hora de inicio y el tiempo transcurrido (en milisegundos) de la ejecución. |
| `@sqlserver.cpu_time` | El tiempo de CPU de la ejecución, en microsegundos. |
| `@sqlserver.dop` | El grado real de paralelismo. |
| `@sqlserver.granted_memory_kb`, `@sqlserver.used_memory_kb` | La memoria concedida a la instrucción y utilizada por esta. |
| `@sqlserver.database_name`, `@sqlserver.username`, `@sqlserver.client_app_name` | La base de datos, el usuario y la aplicación de la ejecución. |

## Solución de problemas {#troubleshooting}

El Agent verifica la sesión en cada recopilación. También puede ejecutar el [comando `diagnose`][12] del Agent, que verifica la sesión como el diagnóstico `query-plans-xe-session`.

| Problema | Lo que informa el Agent | Resolución |
|---|---|---|
| La sesión no existe o está detenida. | Una advertencia en los registros del Agent, con un enlace a esta página, y un evento de estado `query_plans_xe_session_missing`. | [Cree la sesión](#create-the-session) o iníciela. En Azure SQL Database, créela en la base de datos a la que se conecta el Agent. Esta advertencia es normal mientras una sesión [con ventana de tiempo](#run-the-session-in-time-windows) está detenida. |
| La sesión no tiene un destino `event_file` ni `ring_buffer`. | Un evento de estado `query_plans_xe_target_unsupported`. | Elimine la sesión y créela de nuevo con el script para su implementación. |
| La sesión no utiliza un evento compatible. | Una advertencia del comando `diagnose`. | Elimine la sesión y créela de nuevo con uno de los dos eventos. |
| `CREATE EVENT SESSION` falla porque un evento o acción no existe. | | Verifique su versión de SQL Server. El evento ligero requiere SQL Server 2019 o posterior, o SQL Server 2017 CU14 o posterior. |

### Faltan planes para algunas ejecuciones {#plans-are-missing-for-some-executions}

La sesión solo captura las ejecuciones que coinciden con su cláusula `WHERE`. Con un destino `ring_buffer`, también puede perder planes entre dos lecturas del Agent. Además, el Agent omite:

- Planes que exceden el límite `samples_per_hour_per_query` para una consulta y una forma de plan
- Planes mayores que `max_plan_size_bytes` o que exceden aproximadamente 64 MB de planes en una sola colección
- Planes sin estadísticas de tiempo de ejecución
- Planes de las actualizaciones de estadísticas que SQL Server ejecuta al compilar una instrucción

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/database_monitoring/query_metrics/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/extended-events
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/performance/query-profiling-infrastructure
[4]: /es/database_monitoring/setup_sql_server/
[5]: /es/database_monitoring/guide/sql_extended_events/
[6]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[7]: /es/agent/configuration/agent-commands/#restart-the-agent
[8]: https://learn.microsoft.com/en-us/sql/t-sql/database-console-commands/dbcc-traceon-trace-flags-transact-sql
[9]: /es/database_monitoring/guide/parameterized_queries/
[10]: /es/account_management/rbac/permissions/#database-monitoring
[11]: /es/database_monitoring/guide/build_apps_with_dbm_api/
[12]: /es/agent/configuration/agent-commands/#other-commands