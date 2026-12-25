---
title: Capturing SQL Query Parameter Values With Database Monitoring
aliases:
- /database_monitoring/parameterized_queries
further_reading:
- link: "/database_monitoring/"
  tag: "Documentation"
  text: "Database Monitoring"
- link: "/database_monitoring/setup_sql_server/"
  tag: "Documentation"
  text: "Setting Up SQL Server"
- link: "/database_monitoring/setup_mysql/"
  tag: "Documentation"
  text: "Setting Up MySQL"
- link: "/database_monitoring/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting Database Monitoring"
---

The Database Monitoring integrations collect aggregated query metrics, in-flight query executions, and query explain plans across your database. By default, query SQL texts and explain plans are obfuscated and normalized in the Agent before being sent to Datadog in order to protect sensitive data, which may be exposed in query parameters.

However, exposing query statements with actual parameter values provides enhanced observability and debugging capabilities. Database Monitoring supports query capture with parameter values on the PostgreSQL, SQL Server, and MySQL integrations, and on Oracle and PostgreSQL through the Datadog Java tracer.

Having access to query parameters enables:

- **Performance analysis**: Map explain plans to specific parameter values to understand why certain execution plans are chosen
- **Root cause identification**: Identify which parameter values or query patterns cause performance regressions
- **Hotspot detection**: Discover problematic parameters (for example, 90% of slow queries caused by `org_id:12345`)
- **Query optimization**: Investigate actual execution plans with real parameters to obtain execution statistics and identify optimization opportunities
- **Index tuning**: Fine-tune indexes, rewrite queries, or adjust query hints based on real parameter values

## Before you begin

<div class="alert alert-danger">Query statements and execution plans with parameterized values may contain sensitive information (for example, passwords in query parameters) or personally identifiable information. Enabling this option allows Datadog to collect and ingest raw query statements and execution plans that appear in query samples or explain plans. This option is disabled by default.</div>

You must configure Database Monitoring for your database instance before continuing with this guide.

Supported databases
: PostgreSQL, SQL Server, and MySQL with the Agent; Oracle and PostgreSQL with the Java tracer (see [Java applications (Oracle and PostgreSQL)](#java-applications-oracle-and-postgresql))

Supported deployments
: All deployment types.

## Permissions

To view query parameter values in the Database Monitoring UI, users need the **Database Monitoring Parameterized Queries Read** permission. This permission is located under the **Database Monitoring** section in the [Roles page][2]. This permission is enabled by default in the Datadog Admin Role, Datadog Standard Role, and Datadog Read Only Role. If your organization uses custom roles, add this permission to the appropriate role. For more information on managing permissions, see the [RBAC documentation][3].

## Setup
For Oracle, and for PostgreSQL prepared statements run through JDBC, parameter values are captured by the Java tracer in your application instead of the Agent. See [Java applications (Oracle and PostgreSQL)](#java-applications-oracle-and-postgresql) for its setup.

To capture SQL query text and execution plans with parameter values, update the appropriate integration `conf.yaml` file based on your database type:
- For PostgreSQL: edit `postgres.d/conf.yaml`
- For SQL Server: edit `sqlserver.d/conf.yaml`
- For MySQL: edit `mysql.d/conf.yaml`

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">
For SQL Server, capturing parameter values from prepared statements requires enabling query completion capture through Extended Events. See <a href="/database_monitoring/guide/sql_extended_events/">configure your SQL Server instance and integration to capture query completions</a> in order to complete the database set up. </div>

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```

With the Agent, prepared statement support is available for SQL Server and, with limitations, for MySQL. For more details, see [Why prepared statement parameter values are limited](#why-prepared-statement-parameter-values-are-limited).

## Query parameter value capture by DBMS type

### PostgreSQL

| Query Execution Method | Support | Description | Example | Supported Agent Version |
|------------|---------|-------------|---------|---------------|
| Direct Executions | {{< X >}} | Ad-hoc SQL statements executed directly, including literal values in the query text. | `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| Functions | {{< X >}} | Scalar or table-valued functions invoked with SELECT. | `SELECT get_user_name(123);` | 7.64.0+ |
| Stored Procedures | {{< X >}} | Procedures invoked with CALL. | `CALL procname(123)` | 7.64.0+ |
| Prepared Statements |  | Not supported by the Agent. See [Why prepared statement parameter values are limited](#why-prepared-statement-parameter-values-are-limited). For prepared statements run through JDBC, see [Java applications (Oracle and PostgreSQL)](#java-applications-oracle-and-postgresql). Parameterized queries executed through prepared statements. Can be created explicitly or through drivers. | `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server

| Query Execution Method | Support | Description | Example | Agent Version |
|------------|---------|-------------|---------|---------------|
| Direct Executions | {{< X >}} | Ad-hoc SQL statements executed directly, including literal values in the query text. | `SELECT * FROM users WHERE id = 123` | 7.64.0+
| Functions | {{< X >}} | Scalar or table-valued functions invoked with SELECT. | `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| Stored Procedures | {{< X >}} |  Procedures invoked with EXEC. | `EXEC GetUser @id = 123;` | 7.64.0+ |
| Prepared Statements | {{< X >}} | Support requires [query completions][1] configuration. Parameterized queries executed through prepared statements. Can be created explicitly or through drivers. | `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### MySQL

| Query Execution Method | Support | Description | Example | Supported Agent Version |
|------------|---------|-------------|---------|---------------|
| Direct Executions | {{< X >}} | Ad-hoc SQL statements with literal values in the query text. Most drivers fill in values on the client side, including Connector/J (JDBC) with default settings, PyMySQL, and mysql2. Query samples and explain plans show these values. | `SELECT * FROM users WHERE id = 123` | 7.87.0+ |
| Functions | {{< X >}} | Stored functions invoked with SELECT. | `SELECT get_user_name(123);` | 7.87.0+ |
| Stored Procedures | {{< X >}} | Procedures invoked with CALL. | `CALL procname(123)` | 7.87.0+ |
| Prepared Statements (binary protocol) | {{< X >}} | Server-side prepared statements over the binary protocol (for example, Connector/J with `useServerPrepStmts=true` or `go-sql-driver/mysql`). On MySQL 8.0 and later, values appear in query samples from query activity only. Explain plans are not collected. | `SELECT * FROM users WHERE id = ?` executed with bound value `123` | 7.87.0+ |
| Prepared Statements (SQL) |  | Not supported. Prepared statements run with SQL `PREPARE` and `EXECUTE ... USING @var` record no parameter values. | `PREPARE stmt FROM 'SELECT * FROM users WHERE id = ?'; EXECUTE stmt USING @id;` | |

The Agent captures parameter values from the query text it reads, with the following limitations:

- **Literal values required**: Query text with no literal values (only `?` placeholders or user variables) is not collected as raw text.
- **Truncation**: Query text is limited by [`performance_schema_max_sql_text_length`][4] (default `1024` bytes); see [Query samples are truncated][5]. Server-side prepared statement text from query activity is limited to `1024` bytes regardless of that setting. Truncated text is still collected, and values past the limit are lost.
- **Azure Database for MySQL Flexible Server**: Query activity is not collected, so parameter values from query activity are not available. See [Query activity is missing][6].

### Java applications (Oracle and PostgreSQL)

For Oracle and PostgreSQL, the Datadog Java tracer captures the values your application binds to JDBC prepared and callable statements, and sends them with the database span. Datadog removes the values from the span before the span is stored in APM, and keeps them in Database Monitoring, where only users with the **Database Monitoring Parameterized Queries Read** permission can see them.

#### Requirements

- Database Monitoring is set up for your [Oracle][7] or [PostgreSQL][11] instance. No Agent configuration change is needed.
- Your Java application is instrumented with [dd-trace-java][8] v1.TBD or later and connects to the database with JDBC. For PostgreSQL, the application uses the PostgreSQL JDBC driver (`org.postgresql`).
- [Database Monitoring and APM are connected][9] in `full` propagation mode. Parameter values are matched to query samples through the trace context the tracer adds to each statement.

#### Setup

On your application, set the following environment variables:

```shell
DD_DBM_PROPAGATION_MODE=full
DD_TRACE_CAPTURE_QUERY_PARAMETERS=true
```

For PostgreSQL, also enable [prepared statements tracing][9]:

```shell
DD_DBM_TRACE_PREPARED_STATEMENTS=true
```

JDBC runs parameterized queries as prepared statements, and PostgreSQL prepared statements carry the trace context only when prepared statements tracing is enabled. The tracer sends the trace context in `application_name`, which adds a round trip to the database for each execution.

Or set the equivalent system properties. The `dd.dbm.trace_prepared_statements` property is needed only for PostgreSQL:

```shell
java -javaagent:/path/to/dd-java-agent.jar \
  -Ddd.dbm.propagation.mode=full \
  -Ddd.trace.capture.query.parameters=true \
  -Ddd.dbm.trace_prepared_statements=true \
  -jar app.jar
```

Capture is disabled by default. When it is disabled, the tracer doesn't instrument the JDBC parameter setters.

#### Where parameter values appear

- **Query samples**: The side panel of a sample linked to a traced execution lists the values of that execution, with each parameter's key and SQL type.
- **Query details**: The **Parameter Values** tab lists the executions of the normalized query that the tracer captured, with their values.
- **Execution plans** (Oracle only): The plan page lists the values of the traced executions that used the plan.

#### What is captured

| Item | Behavior |
|------|----------|
| Parameter keys | Positional parameters use their 0-based position (JDBC index 1 is key `0`). Named parameters use their name. |
| Number of parameters | Up to 64 parameters for each execution. |
| Value length | Up to 1,024 characters for each value. Longer values are cut. |
| LOB and stream values | Only the SQL type is reported, such as `BLOB` or `CLOB`. |
| Batches | Executions with `executeBatch` are not captured. |
| Uncertain values | When the tracer can't tell which values an execution used, for example on a statement reused after registering an OUT parameter, it leaves the values out. |
| Statements run inside routines | Statements that the database runs inside a function or a procedure, or an Oracle anonymous PL/SQL block, are not linked to the values of the call. |

Executions with cut or omitted values are marked as truncated. Only executions in traces that are sent to Datadog are captured, so the captured executions follow your [ingestion sampling][10].

### Why prepared statement parameter values are limited

Datadog uses activity sampling to capture currently running SQL queries. However, for prepared statements, the Database Management System replaces parameter values with placeholders at execution time. As a result, activity sampling cannot observe the actual values.

To capture prepared statements with parameter values in SQL Server, you must [configure your SQL Server instance and integration to capture query completions][1], which provides the Datadog Agent rich visibility into prepared statement execution.

On MySQL 8.0 and later, binary-protocol prepared statements include bound values in the running query text, so activity sampling can capture them. See [MySQL](#mysql) for limitations.

The Agent can't capture PostgreSQL prepared statement parameter values. For PostgreSQL prepared statements run through JDBC, the Java tracer captures the values in your application instead. See [Java applications (Oracle and PostgreSQL)](#java-applications-oracle-and-postgresql).

[1]: /database_monitoring/guide/sql_extended_events/
[2]: /account_management/rbac/permissions/
[3]: /account_management/rbac/
[4]: https://dev.mysql.com/doc/refman/8.0/en/performance-schema-system-variables.html#sysvar_performance_schema_max_sql_text_length
[5]: /database_monitoring/setup_mysql/troubleshooting/#query-samples-are-truncated
[6]: /database_monitoring/setup_mysql/troubleshooting/#query-activity-is-missing
[7]: /database_monitoring/setup_oracle/
[8]: https://github.com/DataDog/dd-trace-java
[9]: /database_monitoring/connect_dbm_and_apm/?tab=java
[10]: /tracing/trace_pipeline/ingestion_controls/
[11]: /database_monitoring/setup_postgres/
