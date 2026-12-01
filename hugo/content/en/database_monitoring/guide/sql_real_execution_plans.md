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

By default, Database Monitoring collects the estimated execution plan of each SQL Server query, with estimated row counts and costs. A real execution plan is the actual plan of one slow execution. It shows what happened during that execution:

- the runtime parameter values, next to the values the plan was compiled for
- the actual rows and executions of each operator
- the memory grant, the degree of parallelism, and the elapsed and CPU time

For example, a real plan can show that an execution was slow because its parameter values returned far more rows than expected.

## How it works

You create an [Extended Events][2] (XE) session named `datadog_query_plans`. SQL Server writes to it the actual plan of each statement that runs longer than a duration you choose. The Agent reads the session every 10 seconds and sends the plans to Datadog as plan events of the `real` type. The Agent never creates, changes, starts, or stops the session.

By default, the Agent collects up to 4 plans per hour for each query and plan shape, keeping the slowest execution.

## Choose an event

| | Lightweight (default) | Detailed |
|---|---|---|
| Event | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| SQL Server profiling | [Lightweight profiling][3] | Standard profiling |
| Parameter values, actual rows, memory grant, parallelism, statement times | Yes | Yes |
| CPU time, elapsed time, and reads for each operator | No | Yes |
| Wait statistics and spill warnings | No | Yes |
| Overhead | Lower | Higher. See [Overhead](#overhead) |

Datadog recommends the lightweight event. Use the detailed event to investigate a specific problem, for example, during a short time window.

## Before you begin

You must configure Database Monitoring for your [SQL Server][4] instance before following the steps in this guide.

Supported databases
: SQL Server 2019 and later, SQL Server 2017 CU14 and later, Azure SQL Database, and Azure SQL Managed Instance

Supported deployments
: Self-hosted, Amazon RDS, Google Cloud SQL, Azure SQL Database, and Azure SQL Managed Instance

Supported Agent versions
: TODO: add the first Agent version that includes real execution plan collection.

Permissions
: The Agent needs no permission beyond the Database Monitoring setup. Create the session with a login that has `ALTER ANY EVENT SESSION`, or `ALTER ANY DATABASE EVENT SESSION` on Azure SQL Database.

## Overhead

While the session runs, SQL Server profiles **every statement** to produce its actual plan, whatever the session's `WHERE` clause. The duration filter only limits how many plans are captured.

In Datadog's tests on SQL Server 2019, 2022, and 2025, the session added the following CPU time to each statement. Measure the overhead on your own workload.

| Event | Small statements | Statements of 30 ms and more |
|---|---|---|
| Lightweight | About 0.25 ms, for example, 2 to 2.5 CPU cores at 10,000 statements per second | 0 to 1% |
| Detailed | About 0.35 ms | 2 to 4% |

<div class="alert alert-warning">If any session on the server uses <code>query_post_execution_showplan</code>, for example, from another monitoring tool, SQL Server uses standard profiling for the lightweight event too.</div>

On busy OLTP servers with many short statements, [run the session in time windows](#run-the-session-in-time-windows).

## Setup

### Create the session

Run the script for your deployment as an administrator. Datadog requires the session name `datadog_query_plans` and the actions in the script. Adjust the `WHERE` clause:

- `duration > 1000000` keeps the statements that run longer than 1 second (in microseconds).
- `sqlserver.username <> N'datadog'` excludes the Agent's own queries. Replace `datadog` with the Agent's login.

To use the detailed event, replace `query_post_execution_plan_profile` with `query_post_execution_showplan`. `TRACK_CAUSALITY = ON` links each plan to the [query completion event][5] of the same request, if that session also uses it.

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

Extended events are available on the Enterprise and Standard editions. RDS only allows file targets in `D:\rdsdbdata\log`, and limits the session memory to the `xe_session_max_memory` parameter (4 MB by default). See [Using extended events with Amazon RDS for Microsoft SQL Server][1].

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

On Multi-AZ deployments, the session isn't copied to the standby. After a failover, start the session on the new primary, creating it there if needed.

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL only allows file targets in `/var/opt/mssql/xevents/`, and limits the session's memory, file size, and dispatch latency. See [Analyze database performance with Extended Events][1].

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

The session isn't copied to existing read replicas. To collect plans on a replica, create the session there.

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL Database" %}}

The session is scoped to a database: create it in each database the Agent connects to. It can write the plans to Azure Blob Storage, which holds more plans, or keep them in memory.

#### Write the plans to Azure Blob Storage

1. Create a storage account and a container dedicated to this session, as described in [Create an event session with event_file target in Azure Storage][1]. The Agent reads every blob in the container whose name starts with `datadog_query_plans`.

2. In the database, create a credential named after the container URL, without a trailing slash. Use either a SAS token with the `Read`, `Write`, `Delete`, and `List` permissions, no IP restriction, and an expiry after the session ends, or the server's managed identity with the **Storage Blob Data Contributor** role on the container:

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- or: WITH IDENTITY = 'MANAGED IDENTITY';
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

Old blobs aren't deleted. Use an [Azure Storage management policy][2] to remove them.

#### Keep the plans in memory

Use the script above with this target instead:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

The ring buffer holds about 120 small plans. Plans captured beyond that between two Agent reads are lost: if that happens, increase the duration in the `WHERE` clause or lower `collection_interval`.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL Managed Instance" %}}

The session can write the plans to Azure Blob Storage, which holds more plans, or keep them in memory.

#### Write the plans to Azure Blob Storage

1. Create a storage account and a container dedicated to this session, as described in [Create an event session with event_file target in Azure Storage][1]. The Agent reads every blob in the container whose name starts with `datadog_query_plans`.

2. In `master`, create a credential named after the container URL, without a trailing slash. Use either a SAS token with the `Read`, `Write`, `Delete`, and `List` permissions, no IP restriction, and an expiry after the session ends, or the instance's managed identity with the **Storage Blob Data Contributor** role on the container:

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- or: WITH IDENTITY = 'MANAGED IDENTITY';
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

Old blobs aren't deleted. Use an [Azure Storage management policy][2] to remove them.

#### Keep the plans in memory

Use the script above with this target instead:

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

The ring buffer holds about 120 small plans. Plans captured beyond that between two Agent reads are lost: if that happens, increase the duration in the `WHERE` clause or lower `collection_interval`.

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Configure the Agent

In `sqlserver.d/conf.yaml`, turn on `query_plans` under `collect_xe`, then [restart the Agent][7]:

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

Other options under `collect_xe.query_plans` (see the [sample conf.yaml.example][6]):

| Option | Description | Default |
|---|---|---|
| `collection_interval` | How often the Agent reads the session, in seconds | `10` |
| `max_events` | Maximum number of events read on each collection | `1000` |
| `samples_per_hour_per_query` | Maximum plans per hour for each query and plan shape | `4` |
| `max_plan_size_bytes` | Larger plans are skipped | `1000000` |

On its first collection, the Agent starts from the newest plans in the session. It doesn't send plans captured before.

### Run the session in time windows

To limit the overhead, run the session only during chosen windows, for example, while you investigate a problem. Create it with `STARTUP_STATE = OFF`, and schedule these commands, for example, with SQL Server Agent jobs:

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

On Azure SQL Database, use `ON DATABASE`. Stopping a session discards the plans in a `ring_buffer` target. While the session is stopped, the Agent reports it as missing. On SQL Server 2017, if you start and stop the session often, turn on lightweight profiling server-wide with [trace flag 7412][8].

To remove the session, run `DROP EVENT SESSION datadog_query_plans ON SERVER;`.

## Data privacy

The Agent obfuscates the values in each plan, including the parameter values and the statement text. With [`collect_raw_query_statement`][9], it also sends a raw copy that only users with the **Database Monitoring Parameterized Queries Read** [permission][10] can see.

The session's files and blobs hold the plans with their raw values. Restrict access to them.

## Query real plans with the API

Real plans are plan events with `@db.plan.type:real`. For example, to retrieve the real plans of a query, search for `dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>`. See [Building Applications with the Database Monitoring API][11].

| Attribute | Description |
|-----------|-------------|
| `@db.plan.source` | `xe_query_post_execution_plan_profile` or `xe_query_post_execution_showplan` |
| `@db.plan.definition` | The plan XML of the execution, obfuscated |
| `@db.plan.signature` | The query plan hash, shared with estimated plans of the same shape |
| `@db.query_signature`, `@db.statement` | The query signature, as in [query metrics][1], and the obfuscated statement |
| `@db.plan.collection_errors` | `statement_text_unavailable` when the statement left the plan cache before the Agent read the plan |
| `@sqlserver.query_start`, `@sqlserver.duration_ms`, `@sqlserver.cpu_time` | Start time, elapsed time (ms), and CPU time (**µs**) of the execution |
| `@sqlserver.dop`, `@sqlserver.granted_memory_kb`, `@sqlserver.used_memory_kb` | Degree of parallelism and memory grant |
| `@sqlserver.database_name`, `@sqlserver.username`, `@sqlserver.client_app_name` | Where the execution came from |

## Troubleshooting

The Agent checks the session on each collection, and the Agent's [`diagnose` command][12] checks it as `query-plans-xe-session`.

| Problem | Agent reports | Fix |
|---|---|---|
| The session doesn't exist or is stopped | `query_plans_xe_session_missing` health event, and a warning linking to this page | [Create the session](#create-the-session) or start it. On Azure SQL Database, create it in the database the Agent connects to. Expected while a [time-windowed](#run-the-session-in-time-windows) session is stopped |
| The session has no `event_file` or `ring_buffer` target | `query_plans_xe_target_unsupported` health event | Drop the session and create it again with the script for your deployment |
| The session has neither supported event | `diagnose` warning | Drop the session and create it again with one of the two events |
| `CREATE EVENT SESSION` fails on an event or action | | Check the SQL Server version: the lightweight event requires SQL Server 2019, or 2017 CU14 and later |

### Plans are missing for some executions

The session only captures executions that match its `WHERE` clause, and a `ring_buffer` target can lose plans between two Agent reads. The Agent also skips:

- plans beyond `samples_per_hour_per_query` for a query and plan shape
- plans larger than `max_plan_size_bytes`, or beyond about 64 MB of plans on one collection
- plans without runtime statistics
- the plans of the statistics updates SQL Server runs while it compiles a statement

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
