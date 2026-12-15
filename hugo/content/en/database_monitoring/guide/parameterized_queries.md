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
- link: "/database_monitoring/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting Database Monitoring"
---

The Database Monitoring integrations collect aggregated query metrics, in-flight query executions, and query explain plans across your database. By default, query SQL texts and explain plans are obfuscated and normalized in the Agent before being sent to Datadog in order to protect sensitive data, which may be exposed in query parameters.

However, exposing query statements with actual parameter values provides enhanced observability and debugging capabilities. Database Monitoring currently supports query capture with parameter values on the PostgreSQL and SQL Server integrations, and on Oracle through the Datadog Java tracer.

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
: PostgreSQL, SQL Server, Oracle (with the Java tracer, see [Oracle](#oracle))

Supported deployments
: All deployment types.

## Permissions

To view query parameter values in the Database Monitoring UI, users need the **Database Monitoring Parameterized Queries Read** permission. This permission is located under the **Database Monitoring** section in the [Roles page][2]. This permission is enabled by default in the Datadog Admin Role, Datadog Standard Role, and Datadog Read Only Role. If your organization uses custom roles, add this permission to the appropriate role. For more information on managing permissions, see the [RBAC documentation][3].

## Setup
For Oracle, parameter values are captured by the Java tracer in your application instead of the Agent. See [Oracle](#oracle) for its setup.

To capture SQL query text and execution plans with parameter values, update the appropriate integration `conf.yaml` file based on your database type:
- For PostgreSQL: edit `postgres.d/conf.yaml`
- For SQL Server: edit `sqlserver.d/conf.yaml`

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

Prepared statement support is currently available only for SQL Server. For more details, see [Why prepared statement parameter values are limited](#why-prepared-statement-parameter-values-are-limited).

## Query parameter value capture by DBMS type

### PostgreSQL

| Query Execution Method | Support | Description | Example | Supported Agent Version |
|------------|---------|-------------|---------|---------------|
| Direct Executions | {{< X >}} | Ad-hoc SQL statements executed directly, including literal values in the query text. | `SELECT * FROM users WHERE id = 123` | 7.64.0+ |
| Functions | {{< X >}} | Scalar or table-valued functions invoked with SELECT. | `SELECT get_user_name(123);` | 7.64.0+ |
| Stored Procedures | {{< X >}} | Procedures invoked with CALL. | `CALL procname(123)` | 7.64.0+ |
| Prepared Statements |  | Not currently supported. See [Why prepared statement parameter values are limited](#why-prepared-statement-parameter-values-are-limited). Parameterized queries executed through prepared statements. Can be created explicitly or through drivers. | `PREPARE stmt AS SELECT * FROM users WHERE id = $1; EXECUTE stmt(123);` | |

### SQL Server

| Query Execution Method | Support | Description | Example | Agent Version |
|------------|---------|-------------|---------|---------------|
| Direct Executions | {{< X >}} | Ad-hoc SQL statements executed directly, including literal values in the query text. | `SELECT * FROM users WHERE id = 123` | 7.64.0+
| Functions | {{< X >}} | Scalar or table-valued functions invoked with SELECT. | `SELECT dbo.GetUserName(123);` | 7.64.0+ |
| Stored Procedures | {{< X >}} |  Procedures invoked with EXEC. | `EXEC GetUser @id = 123;` | 7.64.0+ |
| Prepared Statements | {{< X >}} | Support requires [query completions][1] configuration. Parameterized queries executed through prepared statements. Can be created explicitly or through drivers. | `sp_prepare @handle, N'SELECT * FROM users WHERE id = @id'; sp_execute @handle, @id = 123;` | 7.67.0+ |

### Oracle

For Oracle, the Datadog Java tracer captures the values your application binds to JDBC prepared and callable statements, and sends them with the database span. Datadog removes the values from the span before the span is stored in APM, and keeps them in Database Monitoring, where only users with the **Database Monitoring Parameterized Queries Read** permission can see them.

#### Requirements

- Database Monitoring is [set up for your Oracle instance][4]. No Agent configuration change is needed.
- Your Java application is instrumented with [dd-trace-java][5] v1.TBD or later and connects to Oracle with JDBC.
- [Database Monitoring and APM are connected][6] in `full` propagation mode. Parameter values are matched to query samples through the trace context the tracer adds to each statement.

#### Setup

On your application, set the following environment variables:

```shell
DD_DBM_PROPAGATION_MODE=full
DD_TRACE_JDBC_CAPTURE_QUERY_PARAMETERS=true
```

Or set the equivalent system properties:

```shell
java -javaagent:/path/to/dd-java-agent.jar \
  -Ddd.dbm.propagation.mode=full \
  -Ddd.trace.jdbc.capture.query.parameters=true \
  -jar app.jar
```

Capture is disabled by default. When it is disabled, the tracer doesn't instrument the JDBC parameter setters.

#### Where parameter values appear

- **Query samples**: The side panel of a sample linked to a traced execution lists the values of that execution, with each parameter's key and SQL type.
- **Query details**: The **Parameter Values** tab lists the executions of the normalized query that the tracer captured, with their values.
- **Execution plans**: The plan page lists the values of the traced executions that used the plan.

#### What is captured

| Item | Behavior |
|------|----------|
| Parameter keys | Positional parameters use their 0-based position (JDBC index 1 is key `0`). Named parameters use their name. |
| Number of parameters | Up to 64 parameters for each execution. |
| Value length | Up to 1,024 characters for each value. Longer values are cut. |
| LOB and stream values | Only the SQL type is reported, such as `BLOB` or `CLOB`. |
| Batches | Executions with `executeBatch` are not captured. |
| Uncertain values | When the tracer can't tell which values an execution used, for example on a statement reused after registering an OUT parameter, it leaves the values out. |
| Statements run by PL/SQL | Statements that Oracle runs inside a procedure or an anonymous block are not linked to the values of the call. |

Executions with cut or omitted values are marked as truncated. Only executions in traces that are sent to Datadog are captured, so the captured executions follow your [ingestion sampling][7].

### Why prepared statement parameter values are limited

Datadog uses activity sampling to capture currently running SQL queries. However, for prepared statements, the Database Management System replaces parameter values with placeholders at execution time. As a result, activity sampling cannot observe the actual values.

To capture prepared statements with parameter values in SQL Server, you must [configure your SQL Server instance and integration to capture query completions][1], which provides the Datadog Agent rich visibility into prepared statement execution.

Support for PostgreSQL prepared statement parameter value capture is not available at this time.

[1]: /database_monitoring/guide/sql_extended_events/
[2]: /account_management/rbac/permissions/
[3]: /account_management/rbac/
[4]: /database_monitoring/setup_oracle/
[5]: https://github.com/DataDog/dd-trace-java
[6]: /database_monitoring/connect_dbm_and_apm/?tab=java
[7]: /tracing/trace_pipeline/ingestion_controls/
