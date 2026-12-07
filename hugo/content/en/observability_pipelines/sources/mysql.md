---
title: MySQL Source
description: Learn how to use the MySQL source in a logs pipeline.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

<div class="alert alert-info">MySQL source is in Preview. Contact your account manager to request access.</div>

Databases often contain large numbers of historical, audit, or operational records. For many legacy, enterprise resource planning (ERP), and IoT-based systems, these databases serve as storage layers for important information. Teams often depend on these records for monitoring, alerting, and creating dashboards in their preferred logging or security tool.

The Observability Pipelines' MySQL source (includes Amazon RDS and AWS Aurora) allows you to connect to your database so you can query and process record data in Observability Pipelines, and route your log events that are stored as database records.

**Note**: The Observability Pipelines Worker can only execute read-only SQL queries against supported databases.

### When to use this source

You can use this source to:

- Periodically extract transaction or access records stored in MySQL for audit and compliance reporting.
- Analyze, alert, and build dashboards on event data stored in MySQL. For example:
  - Application logs: Many legacy, regulated, or IoT devices write records to MySQL tables. These events often contain session activity, device information, and custom application logs. The MySQL source lets you extract the data you want and ingest it as logs for downstream alerting and investigation.
  - Operational events and business-critical records: Many organizations store operational events in MySQL as a system of record. These databases contain data like ERP, billing, order, inventory, ticketing, and fulfillment info. Teams often query tables for dashboards, scheduled alerts, and investigations.
  - Edge device telemetry: Some smaller devices write events, such as diagnostics, maintenance, and errors, into SQL tables. For example, a pacemaker syncs periodically and saves the records in MySQL, which a DevOps team then uses in their logging tool.
- Pull user or product information stored in MySQL to assist in troubleshooting issues or investigating threats.

## How the Worker runs queries

The Worker can run two kinds of queries:

- **Batch queries**: The Worker executes the same database query each time and returns all the results specified. This option does not keep track of the rows you queried previously. An example use case is if you wanted to pull the same table of monthly financial statements from a database.
- **Incremental queries**: The Worker tracks which rows of data have already been pulled. The Worker uses an [incremental column](#incremental-columns) and the [checkpoint value](#checkpoint-values) to determine the latest set of data to pull.

### Incremental queries

For incremental querying, SQL queries must have the following so that results are consistent.

- A `WHERE <incremental_column> <operation> <placeholder>` clause so that the MySQL source can replace `placeholder` with the [checkpoint value](#checkpoint-values) during each scheduled run, and retrieve the latest results.
  - `incremental_column`: A column with incremental values. This value must be the same as the column value set in the MySQL source configuration.
  - `operation`: Enter `>` , `<`, `>=`, or `<=` based on your use case.
  - `placeholder`: Enter `?`.
- An `ORDER BY <incremental_column>` clause so that the database returns the rows in the expected order for the MySQL source to retrieve the latest values.

This is an example that uses all the options: `SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;`. If the last checkpoint value is `7`, this query retrieves all rows where the `order_id` column's value is greater than `7`.

#### Incremental columns

Incremental columns are used to track the progress of each new query. The following column types are supported for incremental querying:

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog recommends using a unique incremental identifier for the incremental column. If you use an identifier that is not unique, such as `timestamp`, there could be:

- Data loss if you use strict operators, such as `>` or `<`, in your query.
- Duplicated data if you use inclusive operators, such as `>=`.

#### Checkpoint values

Each incremental query has its own checkpoint, which records the last incremental column value the Worker sent. While the query runs, the Worker updates the checkpoint after sending each set of up to 1,000 rows. If a run fails or times out midway, the next run resumes after the last rows the Worker sent.

In Worker versions 2.27 and later, the Worker saves checkpoint values in its data directory every 5 seconds and when it stops. The data directory is set by `DD_OP_DATA_DIR` and defaults to `/var/lib/observability-pipelines-worker`. After the Worker restarts or the pipeline is updated, each query resumes from its saved checkpoint value instead of its starting checkpoint value. After an unexpected shutdown, such as a crash, the Worker resends only the rows it sent in the 5 seconds before the shutdown. Rows sent earlier are not resent, even if they had not reached your destination yet.

**Notes**:

- Worker versions 2.26.x and earlier store checkpoint values only in memory. After a Worker restart or a pipeline update, each query restarts from its starting checkpoint value.
- A query restarts from its starting checkpoint value if you rename it or change its incremental column or starting checkpoint value. When you remove a query, its saved checkpoint value is deleted.
- If the Worker cannot write to its data directory, it keeps checkpoint values in memory only and logs this warning: `Cannot store checkpoints in the data directory, keeping them in memory.`
- On Kubernetes, checkpoint values persist after a pod is rescheduled only if the data directory is on a persistent volume. To enable persistent volumes, set `persistence.enabled: true` in the Observability Pipelines Helm chart. See the [Persistence and pod scheduling][8] section of the Install the Worker page for more information.

To track checkpoint values and recover from an unexpected shutdown, see [Monitor checkpoint values](#monitor-checkpoint-values).

### Multiple queries

The queries of a MySQL source run in parallel, each on its own schedule, and share one pool of database connections:

- By default, the pool has one connection per query, up to 50 connections.
- To limit the load on your database, set the {{< ui >}}Max connections{{< /ui >}} field to a value from 1 to 50 when you. See the [Setup](#setup) section for more information.
- When more queries run at the same time than there are connections, a query waits for a free connection for up to the 5-minute query timeout.

**Note**: Running multiple queries is available for Worker versions 2.27 and later. Earlier versions run only one query per pipeline.

## Prerequisites

Before you configure the MySQL source, complete the following prerequisites so that Observability Pipelines can validate credentials, connectivity, and queries before using them. Use a [tool](#external-tools-for-validating-queries) external to Observability Pipelines, such as MySQL Workbench or third-party tools, to complete these steps.

1. [Create a database role](#1-create-a-database-role).
1. [Validate the connection string](#2-validate-the-connection-string).
1. [Write, validate, and test SQL queries](#3-write-validate-and-test-sql-queries).
1. [Store the SQL queries in local files](#4-store-the-sql-queries-in-local-files).

### 1. Create a database role

Create a database [role][4] for log collection, if you don't already have one. The role must:
- Have read-only access, with no permissions to modify or write data.
- Have permission to execute the target queries used for log collection.
- Be scoped to only the databases, schemas, and tables required for your log collection.

### 2. Validate the connection string

The connection string must:

- Be able to authenticate using the role from the previous step.
- Be able to successfully connect to the database from the environment in which the Observability Pipelines Worker runs.
- Be in this format: `mysql://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`.
- Use the correct host, port, database name, and authentication mechanism.
- Be tested before you configure it in Observability Pipelines, to avoid runtime failures.

### 3. Write, validate, and test SQL queries

Write and test your SQL queries. Validate all SQL queries with a [tool](#external-tools-for-validating-queries) external to Observability Pipelines and before configuring them in Observability Pipelines. [Store the SQL queries in local files](#4-store-the-sql-queries-in-local-files) for the Worker to execute.

**Notes**:

- Only read-only queries are executed. This means only `SELECT` and `SELECT DISTINCT` statements are supported. Queries that modify data (`INSERT`, `UPDATE`, `DELETE`, `DDL`) are all rejected.
- Parameterized queries are supported for incremental execution. See [Incremental queries](#incremental-queries) for more information.
- Verify that each query runs successfully using the read-only role and returns the expected schema.

#### External tools for validating queries

Datadog recommends these tools for validating and testing queries:

- Third-party tools:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Native MySQL tool: MySQL Workbench

### 4. Store the SQL queries in local files

Store each SQL query that the Worker executes in its own local file.

**Notes**:

- Each SQL query file must contain only one query.
- The files must be owned by the `observability-pipelines-worker` group and `observability-pipelines-worker` user, or at least readable by the group or user.
- The files must be in the configuration data directory, which is `/var/lib/observability-pipelines-worker/config/` by default. See [Advanced Worker Configurations][2] for more information.

## Setup

<div class="alert alert-danger">For Secrets Management: Only enter the identifier for the MySQL URI connection string. Do <b>not</b> enter the actual value.</div>

Complete the [prerequisite steps](#prerequisites) first. Then, set up the MySQL source and its environment variables when you [set up a pipeline][1]. The information below is configured in the pipelines UI.

After you select the MySQL source in the pipeline UI:

1. Enter the identifier for your URI connection string. If you leave it blank, the [default](#secret-defaults) is used.
1. Set the parameters of each SQL query. To run multiple queries, click {{< ui >}}Add query{{< /ui >}} for each SQL file. See the [Multiple queries](#multiple-queries) section for more information.
  1. Enter the name of your query. Query names must be unique within each MySQL source. They can be up to 64 characters and contain only letters, numbers, underscores (`_`), and hyphens (`-`).
  1. Enter the path to the local file containing the validated SQL query.
      - **Note**: All file paths are made relative to the configuration data directory. For example, if the SQL file path is `/var/lib/observability-pipelines-worker/config/config/db_queries/query.sql`, enter the path `/db_queries/query.sql`.
5. Select your query type ({{< ui >}}Batch{{< /ui >}} or {{< ui >}}Incremental{{< /ui >}}). See [How the Worker runs queries](#how-the-worker-runs-queries) for more information.
    - For {{< ui >}}Incremental{{< /ui >}}:
      1. Define the [incremental column](#incremental-columns).
      1. Set the starting [checkpoint value](#checkpoint-values).
6. Define your query scheduling using cron syntax. These are cron syntax examples for different query schedules:
    | Query Schedule             | Cron Expression |
    |----------------------------|-----------------|
    | At minute 17 of every hour | `17 */1 * * *`  |
    | At minute 45 of every hour | `45 * * * *`    |
    | Every 1 min                | `*/1 * * * *`   |
    | Once daily at 8 AM         | `0 8 * * *`     |

7. (Optional) Enter the maximum number of connections that the queries share in the {{< ui >}}Max connections{{< /ui >}} field. See the [Multiple queries](#multiple-queries) section for more information.

{{% observability_pipelines/secrets_env_var_note %}}

## Secret defaults

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- MySQL URI connection string identifier:
	- References the URI that contains the necessary parameters, such as the database engine, host, port, and credentials, to connect to a database.
	- The default identifier is `SOURCE_DATABASE_CONNECTION_STRING`.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## Limits and requirements

### Worker and pipelines

#### One database per pipeline

- You can have only one MySQL source per pipeline. Multiple instances of the MySQL source requires separate pipelines.

#### Query limit

- A MySQL source can run up to 1,000 queries. See [Multiple queries](#multiple-queries) for more information.

#### Single-node execution requirements

- Observability Pipelines Workers are deployed in a share-nothing architecture.
- Datadog recommends deploying pipelines using the MySQL source on one Worker node only. Otherwise, you run the risk of pulling duplicate data across multiple Workers.

### Manage credentials and IAM externally

- Database users, roles, and permissions must be created and managed outside of Datadog.
- Connection strings should reference environment variables for secrets.

## Health metrics

For [component metrics][5] and [source buffer metrics][6] emitted by all sources, see the [Pipelines Usage Metrics][7] documentation. To filter or group by database source metrics, use the tag `component_type:database`.

### Checkpoint metrics

The MySQL source also emits these metrics for each incremental query and tags them with `query_name`. **Note**: Checkpoint metrics are available for Worker versions 2.27 and later.

`pipelines.database_checkpoint_value`
: The latest checkpoint value. The Worker emits this metric only when the incremental column contains numbers or timestamps. Timestamps are reported in Unix seconds.

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: When the checkpoint value was last updated, in Unix seconds.

## Monitor checkpoint values

To monitor checkpoint values, use the [checkpoint metrics](#checkpoint-metrics). For Worker versions 2.26.x and earlier, see the `Checkpoint updated` log message for the latest checkpoint value.

To make sure every record reaches the destination at least once after an unexpected shutdown, find the last incremental column value in your destination's logs. Then set the query's starting checkpoint value to it:

1. Navigate to [Observability Pipelines][1].
1. Click your pipeline.
1. In the MySQL source, enter the destination's last checkpoint value in the query's {{< ui >}}Checkpoint value{{< /ui >}} field.

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
