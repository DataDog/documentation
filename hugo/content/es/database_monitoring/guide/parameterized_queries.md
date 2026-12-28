---
aliases:
- /es/database_monitoring/parameterized_queries
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/setup_sql_server/
  tag: Documentación
  text: Configuración de SQL Server
- link: /database_monitoring/setup_mysql/
  tag: Documentación
  text: Configuración de MySQL
- link: /database_monitoring/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Database Monitoring
title: Captura de valores de parámetros de consultas SQL con Database Monitoring
---
Las integraciones de Database Monitoring recopilan métricas de consulta agregadas, ejecuciones de consultas en curso y planes de explicación de consultas en toda su base de datos. De forma predeterminada, los textos SQL de las consultas y los planes de explicación se ofuscan y normalizan en el Agent antes de enviarse a Datadog para proteger los datos confidenciales, que pueden estar expuestos en los parámetros de consulta.

Sin embargo, exponer las sentencias de consulta con valores de parámetros reales proporciona capacidades mejoradas de observabilidad y depuración. Database Monitoring admite la captura de consultas con valores de parámetros en las integraciones de PostgreSQL, SQL Server y MySQL.

Tener acceso a los parámetros de consulta permite:

- **Análisis de rendimiento**: Asigne planes de explicación a valores de parámetros específicos para comprender por qué se eligen ciertos planes de ejecución
- **Identificación de la causa raíz**: Identifique qué valores de parámetros o patrones de consulta causan regresiones de rendimiento
- **Detección de puntos críticos**: Descubra parámetros problemáticos (por ejemplo, el 90% de las consultas lentas causadas por `org_id:12345`)
- **Optimización de consultas**: Investigue planes de ejecución reales con parámetros reales para obtener estadísticas de ejecución e identificar oportunidades de optimización
- **Ajuste de índices**: Ajuste los índices, reescriba las consultas o ajuste las sugerencias de consulta basándose en valores de parámetros reales

## Antes de comenzar {#before-you-begin}

<div class="alert alert-danger">Las sentencias de consulta y los planes de ejecución con valores parametrizados pueden contener información confidencial (por ejemplo, contraseñas en los parámetros de consulta) o información de identificación personal. Habilitar esta opción permite a Datadog recopilar e ingerir sentencias de consulta sin procesar y planes de ejecución que aparecen en las muestras de consulta o en los planes de explicación. Esta opción está deshabilitada de forma predeterminada.</div>

Debe configurar Database Monitoring para su instancia de base de datos antes de continuar con esta guía.

Bases de datos compatibles
: PostgreSQL, SQL Server, MySQL

Implementaciones compatibles
: Todos los tipos de implementación.

## Permisos {#permissions}

Para ver los valores de los parámetros de consulta en la interfaz de usuario de Database Monitoring, los usuarios necesitan el permiso **Database Monitoring Parameterized Queries Read**. Este permiso se encuentra en la sección **Database Monitoring** en la [página de roles][2]. Este permiso está habilitado de forma predeterminada en el Datadog Admin Role, Datadog Standard Role y Datadog Read Only Role. Si su organización utiliza roles personalizados, agregue este permiso al rol correspondiente. Para obtener más información sobre la administración de permisos, consulte la [documentación de RBAC][3].

## Configuración {#setup}
Para capturar el texto de la consulta SQL y los planes de ejecución con valores de parámetros, actualice el archivo de integración `conf.yaml` correspondiente según su tipo de base de datos:
- Para PostgreSQL: edite `postgres.d/conf.yaml`
- Para SQL Server: edite `sqlserver.d/conf.yaml`
- Para MySQL: edite `mysql.d/conf.yaml`

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">
Para SQL Server, la captura de valores de parámetros de sentencias preparadas requiere habilitar la captura de finalización de consultas a través de Eventos extendidos. Consulte <a href="/database_monitoring/guide/sql_extended_events/">cómo configurar su instancia de SQL Server y la integración para capturar finalizaciones de consultas</a> para completar la configuración de la base de datos. </div>

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```

La compatibilidad con sentencias preparadas está disponible para SQL Server y, con limitaciones, para MySQL. Para obtener más detalles, consulte [Por qué los valores de los parámetros de las sentencias preparadas son limitados](#why-prepared-statement-parameter-values-are-limited).

## Captura de valores de parámetros de consulta por tipo de DBMS {#query-parameter-value-capture-by-dbms-type}

### PostgreSQL {#postgresql}

| Método de ejecución de consulta | Compatibilidad | Descripción | Ejemplo | Versión compatible de Agent |
|------------|---------|-------------|---------|---------------|
| Ejecuciones directas | {{< X >}} | Sentencias SQL ad-hoc ejecutadas directamente, incluyendo valores literales en el texto de la consulta. | `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| Funciones | {{< X >}} | Funciones escalares o con valores de tabla invocadas con SELECT. | `SELECT get_user_name(123);` | 7.64.0+ |
| Procedimientos almacenados | {{< X >}} | Procedimientos invocados con CALL. | `CALL procname(123)` | 7.64.0+ |
| Sentencias preparadas |  | Actualmente no se admiten. Consulte [Por qué los valores de los parámetros de las sentencias preparadas son limitados](#why-prepared-statement-parameter-values-are-limited). Consultas parametrizadas ejecutadas a través de sentencias preparadas. Se pueden crear explícitamente o a través de controladores. | `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server {#sql-server}

| Método de ejecución de consulta | Compatibilidad | Descripción | Ejemplo | Versión de Agent |
|------------|---------|-------------|---------|---------------|
| Ejecuciones directas | {{< X >}} | Sentencias SQL ad-hoc ejecutadas directamente, incluyendo valores literales en el texto de la consulta. | `SELECT * FROM users WHERE id = 123` | 7.64.0+
| Funciones | {{< X >}} | Funciones escalares o con valores de tabla invocadas con SELECT. | `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| Procedimientos almacenados | {{< X >}} | Procedimientos invocados con EXEC. | `EXEC GetUser @id = 123;` | 7.64.0+ |
| Sentencias preparadas | {{< X >}} | La compatibilidad requiere la configuración de [finalizaciones de consulta][1]. Consultas parametrizadas ejecutadas a través de sentencias preparadas. Se pueden crear explícitamente o a través de controladores. | `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### MySQL {#mysql}

| Método de ejecución de consulta | Compatibilidad | Descripción | Ejemplo | Versión compatible de Agent |
|------------|---------|-------------|---------|---------------|
| Ejecuciones directas | {{< X >}} | Sentencias SQL ad-hoc con valores literales en el texto de la consulta. La mayoría de los controladores completan los valores en el lado del cliente, incluidos Connector/J (JDBC) con la configuración predeterminada, PyMySQL y mysql2. Las muestras de consulta y los planes de explicación muestran estos valores. | `SELECT * FROM users WHERE id = 123` | 7.87.0+ |
| Funciones | {{< X >}} | Funciones almacenadas invocadas con SELECT. | `SELECT get_user_name(123);` | 7.87.0+ |
| Procedimientos almacenados | {{< X >}} | Procedimientos invocados con CALL. | `CALL procname(123)` | 7.87.0+ |
| Sentencias preparadas (protocolo binario) | {{< X >}} | Sentencias preparadas del lado del servidor mediante el protocolo binario (por ejemplo, Connector/J con `useServerPrepStmts=true` o `go-sql-driver/mysql`). En MySQL 8.0 y versiones posteriores, los valores aparecen solo en las muestras de consulta de la actividad de consulta. No se recopilan los planes de explicación. | `SELECT * FROM users WHERE id = ?` ejecutado con el valor vinculado `123` | 7.87.0+ |
| Sentencias preparadas (SQL) |  | No se admiten. Las sentencias preparadas ejecutadas con SQL `PREPARE` y `EXECUTE ... USING @var` no registran valores de parámetros. | `PREPARE stmt FROM 'SELECT * FROM users WHERE id = ?'; EXECUTE stmt USING @id;` | |

El Agent captura los valores de los parámetros del texto de la consulta que lee, con las siguientes limitaciones:

- **Se requieren valores literales**: El texto de la consulta sin valores literales (solo marcadores de posición `?` o variables de usuario) no se recopila como texto sin procesar.
- **Truncamiento**: El texto de la consulta está limitado por [`performance_schema_max_sql_text_length`][4] (predeterminado `1024` bytes); consulte [Las muestras de consulta están truncadas][5]. El texto de la sentencia preparada del lado del servidor de la actividad de consulta está limitado a `1024` bytes independientemente de esa configuración. El texto truncado se sigue recopilando y los valores que superan el límite se pierden.
- **Azure Database for MySQL Flexible Server**: No se recopila la actividad de consulta, por lo que los valores de los parámetros de la actividad de consulta no están disponibles. Consulte [Falta la actividad de consulta][6].

### Por qué los valores de los parámetros de las sentencias preparadas están limitados {#why-prepared-statement-parameter-values-are-limited}

Datadog utiliza el muestreo de actividad para capturar las consultas SQL que se están ejecutando actualmente. Sin embargo, para las sentencias preparadas, el sistema de gestión de bases de datos reemplaza los valores de los parámetros con marcadores de posición en el momento de la ejecución. Como resultado, el muestreo de actividad no puede observar los valores reales.

Para capturar sentencias preparadas con valores de parámetros en SQL Server, debe [configurar su instancia de SQL Server y la integración para capturar las finalizaciones de consultas][1], lo que proporciona a Datadog Agent una visibilidad detallada de la ejecución de sentencias preparadas.

En MySQL 8.0 y versiones posteriores, las sentencias preparadas del protocolo binario incluyen valores vinculados en el texto de la consulta en ejecución, por lo que el muestreo de actividad puede capturarlos. Consulte [MySQL](#mysql) para conocer las limitaciones.

La compatibilidad con la captura de valores de parámetros de sentencias preparadas de PostgreSQL no está disponible en este momento.

[1]: /es/database_monitoring/guide/sql_extended_events/
[2]: /es/account_management/rbac/permissions/
[3]: /es/account_management/rbac/
[4]: https://dev.mysql.com/doc/refman/8.0/en/performance-schema-system-variables.html#sysvar_performance_schema_max_sql_text_length
[5]: /es/database_monitoring/setup_mysql/troubleshooting/#query-samples-are-truncated
[6]: /es/database_monitoring/setup_mysql/troubleshooting/#query-activity-is-missing