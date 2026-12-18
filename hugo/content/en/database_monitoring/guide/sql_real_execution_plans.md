---
title: Collecting Real Execution Plans on SQL Server
description: Collect the actual execution plans of slow SQL Server statement executions, with their runtime parameter values, from an Extended Events session.
further_reading:
- link: "/database_monitoring/"
  tag: "Documentation"
  text: "Database Monitoring"
- link: "/database_monitoring/setup_sql_server/"
  tag: "Documentation"
  text: "Setting Up SQL Server"
- link: "/database_monitoring/guide/sql_extended_events/"
  tag: "Documentation"
  text: "Configuring Query Completion and Query Error Collection on SQL Server"
- link: "/database_monitoring/guide/parameterized_queries/"
  tag: "Documentation"
  text: "Capturing SQL Query Parameter Values With Database Monitoring"
- link: "/database_monitoring/setup_sql_server/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting Database Monitoring for SQL Server"
---

This feature collects the actual execution plans of slow SQL Server queries using Extended Events (XE). By default, Database Monitoring collects estimated plans, which show how SQL Server planned to run a query. A real execution plan shows what happened during one specific execution, including:

- The runtime parameter values, next to the values the plan was compiled for
- The actual number of rows and executions of each operator
- The memory grant, degree of parallelism, and elapsed and CPU time of the statement

This data is useful for:

- Understanding why a specific execution was slow
- Finding parameter values that lead to a poor plan
- Investigating memory grants and parallelism

## How it works

You create an [Extended Events][2] session named `datadog_query_plans`. SQL Server writes the actual plan of each statement that runs longer than the duration you set in the session. The Agent reads the session every 10 seconds and sends the plans to Datadog.

The Agent doesn't create, change, start, or stop the session. To limit the volume of plans, it collects up to four plans per hour for each query and plan shape, and keeps the slowest execution.

## Choose an event

The session uses one of two events:

| | Lightweight (default) | Detailed |
|---|---|---|
| Event | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| SQL Server profiling | [Lightweight profiling][3] | Standard profiling |
| Parameter values, actual rows, memory grant, parallelism, and statement times | Yes | Yes |
| CPU time, elapsed time, and reads for each operator | No | Yes |
| Wait statistics and spill warnings | No | Yes |
| Overhead | Lower | Higher (see [Overhead](#overhead)) |

Datadog recommends the lightweight event. Use the detailed event when you need more detail to investigate a specific problem, for example, during a short time window.

## Before you begin

You must configure Database Monitoring for your [SQL Server][4] instance before following the steps in this guide.

Supported databases
: SQL Server 2019 and later, SQL Server 2017 CU14 and later, Azure SQL Database, and Azure SQL Managed Instance

Supported deployments
: Self-hosted, Amazon RDS, Google Cloud SQL, Azure SQL Database, and Azure SQL Managed Instance

Supported Agent versions
: 7.87.0+

Permissions
: The Agent doesn't need any permissions beyond the ones in the Database Monitoring setup. To create the session, use a login with the `ALTER ANY EVENT SESSION` permission (`ALTER ANY DATABASE EVENT SESSION` on Azure SQL Database).

## Overhead

While the session is running, SQL Server profiles every statement on the server to produce its actual plan. The duration filter in the session limits how many plans are captured, but not the profiling cost.

In Datadog's tests on SQL Server 2019, 2022, and 2025, the session added the following CPU time to each statement. Measure the overhead on your own workload before running the session in production.

| Event | Small statements | Statements of 30 ms or more |
|---|---|---|
| Lightweight | About 0.25 ms, or 2 to 2.5 CPU cores at 10,000 statements per second | 0 to 1% |
| Detailed | About 0.35 ms | 2 to 4% |

<div class="alert alert-warning">Another tool's session can increase the overhead. If any session on the server uses <code>query_post_execution_showplan</code>, SQL Server uses standard profiling for the lightweight event as well.</div>

On busy OLTP servers with many short statements, Datadog recommends [running the session in time windows](#run-the-session-in-time-windows).

## Setup

### Create the session

Run the script for your deployment as an administrator. The session must be named `datadog_query_plans`, and it must include the actions in the script. In the `WHERE` clause:

- `duration > 1000000` captures statements that run longer than 1 second. (`duration` is in microseconds.)
- `sqlserver.username <> N'datadog'` excludes the Agent's own queries. Replace `datadog` with the Agent's login.

To use the detailed event, replace `query_post_execution_plan_profile` with `query_post_execution_showplan` in the script.

**Note**: `TRACK_CAUSALITY = ON` links each plan to the [query completion event][5] of the same request, if your `datadog_query_completions` session also uses it.

{{< tabs >}}
{{% tab "Self-hosted" %}}

The session writes the plans to files in the SQL Server log directory.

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

Extended Events are available on the Enterprise and Standard editions of Amazon RDS for SQL Server. RDS only allows file targets in the `D:\rdsdbdata\log` directory, and limits the session memory to the `xe_session_max_memory` parameter, which defaults to 4 MB. For more information, see [Using extended events with Amazon RDS for Microsoft SQL Server][1].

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

**Note**: On Multi-AZ deployments, RDS doesn't copy the session to the standby replica. After a failover, start the session on the new primary, and create it first if it doesn't exist there.

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL for SQL Server only allows file targets in the `/var/opt/mssql/xevents/` directory, and limits the session's memory, file size, and dispatch latency. For more information, see [Analyze database performance with Extended Events][1].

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

**Note**: Cloud SQL doesn't copy the session to existing read replicas. To collect plans on a read replica, create the session on the replica.

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL Database" %}}

On Azure SQL Database, the session is scoped to a database. Create it in each database the Agent connects to.

The session can write the plans to Azure Blob Storage, or keep them in memory. Blob Storage can hold more plans, and is the recommended option.

#### Write the plans to Azure Blob Storage

1. Create a storage account and a container for this session, as described in [Create an event session with event_file target in Azure Storage][1]. Use a dedicated container, because the Agent reads every blob in it whose name starts with `datadog_query_plans`.

2. In the database, create a credential for the container. The credential name must be the container URL, without a trailing slash. You can use a SAS token or the server's managed identity:
   - The SAS token needs the `Read`, `Write`, `Delete`, and `List` permissions, no IP address restrictions, and an expiry date after the end of the session.
   - The managed identity needs the **Storage Blob Data Contributor** role on the container.

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Create and start the session:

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

**Note**: SQL Server doesn't delete old blobs. To remove them, use an [Azure Storage management policy][2].

#### Keep the plans in memory

Use the previous script with a `ring_buffer` target instead of the `event_file` target:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

A ring buffer holds about 120 small plans. When it's full, each new plan replaces the oldest one, and replaced plans can't be recovered. To avoid losing plans before the Agent reads them, increase the duration in the `WHERE` clause so that the session captures fewer plans, or lower `collection_interval` in the Agent configuration so that the Agent reads the session more often.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL Managed Instance" %}}

The session can write the plans to Azure Blob Storage, or keep them in memory. Blob Storage can hold more plans, and is the recommended option.

#### Write the plans to Azure Blob Storage

1. Create a storage account and a container for this session, as described in [Create an event session with event_file target in Azure Storage][1]. Use a dedicated container, because the Agent reads every blob in it whose name starts with `datadog_query_plans`.

2. In the `master` database, create a credential for the container. The credential name must be the container URL, without a trailing slash. You can use a SAS token or the managed instance's managed identity:
   - The SAS token needs the `Read`, `Write`, `Delete`, and `List` permissions, no IP address restrictions, and an expiry date after the end of the session.
   - The managed identity needs the **Storage Blob Data Contributor** role on the container.

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. Create and start the session:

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

**Note**: SQL Server doesn't delete old blobs. To remove them, use an [Azure Storage management policy][2].

#### Keep the plans in memory

Use the previous script with a `ring_buffer` target instead of the `event_file` target:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

A ring buffer holds about 120 small plans. When it's full, each new plan replaces the oldest one, and replaced plans can't be recovered. To avoid losing plans before the Agent reads them, increase the duration in the `WHERE` clause so that the session captures fewer plans, or lower `collection_interval` in the Agent configuration so that the Agent reads the session more often.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Configure the Agent

In the Datadog Agent configuration, enable `query_plans` under `collect_xe` in `sqlserver.d/conf.yaml`, then [restart the Agent][7]. See the [sample conf.yaml.example][6] for all available configuration options.

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

You can also set the following options under `collect_xe.query_plans`:

| Option | Description | Default |
|---|---|---|
| `collection_interval` | How often the Agent reads the session, in seconds. | `10` |
| `max_events` | The maximum number of events the Agent reads on each collection. | `1000` |
| `samples_per_hour_per_query` | The maximum number of plans collected per hour for each query and plan shape. | `4` |
| `max_plan_size_bytes` | Plans larger than this size are skipped. | `1000000` |

**Note**: On its first collection, the Agent starts from the newest plans in the session. Plans captured before the Agent started are not sent.

### Run the session in time windows

To limit the overhead, you can run the session only at certain times, for example, while you investigate a problem or during off-peak hours. Create the session with `STARTUP_STATE = OFF`, and start and stop it with the following commands. You can schedule them with SQL Server Agent jobs.

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

On Azure SQL Database, replace `ON SERVER` with `ON DATABASE`. Stopping a session with a `ring_buffer` target discards the plans it holds. While the session is stopped, the Agent reports that the session is missing.

**Note**: On SQL Server 2017, starting and stopping the session turns lightweight profiling on and off. If you do it often, Microsoft recommends [trace flag 7412][8] to keep it on for the whole server.

To remove the session, run `DROP EVENT SESSION datadog_query_plans ON SERVER;`.

## Data privacy

The Agent obfuscates the values in each plan before sending it, including the parameter values and the statement text. If you enable [`collect_raw_query_statement`][9], the Agent also sends a raw copy of each plan. Only users with the **Database Monitoring Parameterized Queries Read** [permission][10] can see raw plans.

The session's files and blobs contain the plans with their raw values, so restrict access to them.

## Query real plans with the API

Real plans are plan events with the `@db.plan.type:real` attribute. For example, to retrieve the real plans of a query, search for `dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>`. For more information, see [Building Applications with the Database Monitoring API][11].

The most useful attributes are:

| Attribute | Description |
|-----------|-------------|
| `@db.plan.source` | The XE event that captured the plan: `xe_query_post_execution_plan_profile` or `xe_query_post_execution_showplan`. |
| `@db.plan.definition` | The obfuscated plan XML of the execution. |
| `@db.plan.signature` | The query plan hash. Estimated plans of the same plan shape have the same signature. |
| `@db.query_signature` | The query signature, the same as in [query metrics][1]. |
| `@db.statement` | The obfuscated statement. |
| `@db.plan.collection_errors` | `statement_text_unavailable` if the statement left the plan cache before the Agent read the plan. |
| `@sqlserver.query_start`, `@sqlserver.duration_ms` | The start time and elapsed time (in milliseconds) of the execution. |
| `@sqlserver.cpu_time` | The CPU time of the execution, in microseconds. |
| `@sqlserver.dop` | The actual degree of parallelism. |
| `@sqlserver.granted_memory_kb`, `@sqlserver.used_memory_kb` | The memory granted to and used by the statement. |
| `@sqlserver.database_name`, `@sqlserver.username`, `@sqlserver.client_app_name` | The database, user, and application of the execution. |

## Troubleshooting

The Agent checks the session on each collection. You can also run the Agent's [`diagnose` command][12], which checks the session as the `query-plans-xe-session` diagnosis.

| Issue | What the Agent reports | Resolution |
|---|---|---|
| The session doesn't exist or is stopped. | A warning in the Agent logs, with a link to this page, and a `query_plans_xe_session_missing` health event. | [Create the session](#create-the-session), or start it. On Azure SQL Database, create it in the database the Agent connects to. This warning is expected while a [time-windowed](#run-the-session-in-time-windows) session is stopped. |
| The session has no `event_file` or `ring_buffer` target. | A `query_plans_xe_target_unsupported` health event. | Drop the session and create it again with the script for your deployment. |
| The session doesn't use a supported event. | A warning from the `diagnose` command. | Drop the session and create it again with one of the two events. |
| `CREATE EVENT SESSION` fails because an event or action doesn't exist. | | Check your SQL Server version. The lightweight event requires SQL Server 2019 or later, or SQL Server 2017 CU14 or later. |

### Plans are missing for some executions

The session only captures the executions that match its `WHERE` clause. With a `ring_buffer` target, it can also lose plans between two reads of the Agent. In addition, the Agent skips:

- Plans beyond the `samples_per_hour_per_query` limit for a query and plan shape
- Plans larger than `max_plan_size_bytes`, or beyond about 64 MB of plans on a single collection
- Plans without runtime statistics
- Plans of the statistics updates that SQL Server runs while compiling a statement

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/query_metrics/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/extended-events
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/performance/query-profiling-infrastructure
[4]: /database_monitoring/setup_sql_server/
[5]: /database_monitoring/guide/sql_extended_events/
[6]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[7]: /agent/configuration/agent-commands/#restart-the-agent
[8]: https://learn.microsoft.com/en-us/sql/t-sql/database-console-commands/dbcc-traceon-trace-flags-transact-sql
[9]: /database_monitoring/guide/parameterized_queries/
[10]: /account_management/rbac/permissions/#database-monitoring
[11]: /database_monitoring/guide/build_apps_with_dbm_api/
[12]: /agent/configuration/agent-commands/#other-commands
