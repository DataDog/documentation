---
title: Setting Up Database Monitoring for ClickHouse Cloud
description: Install and configure Database Monitoring for ClickHouse Cloud.
further_reading:
- link: "/database_monitoring/"
  tag: "Documentation"
  text: "Database Monitoring"
- link: "/integrations/clickhouse/"
  tag: "Documentation"
  text: "ClickHouse Integration"
- link: "/database_monitoring/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting Database Monitoring"
- link: "/database_monitoring/guide/database_identifier/"
  tag: "Documentation"
  text: "Specifying a Database Identifier"
- link: "/database_monitoring/guide/clickhouse_agent_upgrade"
  tag: "Documentation"
  text: "Upgrading the ClickHouse integration from Agent versions earlier than 7.84"
---

This feature is in preview and requires Datadog Agent v7.84 or later. If you set up Database Monitoring for ClickHouse with an Agent version earlier than 7.84, see [Upgrading the ClickHouse integration](/database_monitoring/guide/clickhouse_agent_upgrade/) to grant the additional permissions before you upgrade. Customers who participate in the Datadog Database Monitoring for ClickHouse preview **will not be charged** for usage incurred during the preview period. No additional enablement is required; follow the setup instructions below to get started.

Datadog Database Monitoring (DBM) for ClickHouse provides deep visibility into your ClickHouse Cloud services by collecting query metrics, live query samples, and completed query records to help you resolve issues and optimize query performance across your entire fleet.

## Before you begin

Supported Agent versions
: 7.84+

## Data collected

Database Monitoring collects the following data from ClickHouse:

**Database instance**
: Periodic collection (every 5 minutes) of instance information including version, hostname, and configuration. Custom tags defined in the `tags` option are attached to the instance for filtering and grouping by environment, region, service, or any other custom dimensions.

**Query metrics**
: Aggregated performance metrics for executed queries, enabling analysis of query behavior and trends over time. Collected from `system.query_log`.

**Query samples**
: Point-in-time snapshots of currently running queries are captured from `system.processes` at a 1-second interval. Because ClickHouse queries often complete in under one second, short-lived queries may not always appear in samples.

**Query completions**
: Records of individual completed query executions, capturing all successfully executed queries. Use query completions alongside query samples to ensure complete visibility into all query activity, including short-lived queries not observed during sampling.

**Explain plans**
: Query execution plans, collected by running `EXPLAIN` against the tables referenced by queries observed in query completions, to help diagnose query performance. Only `SELECT` statements (including `WITH` queries) support explain plan collection. All collected data, including explain plans, is obfuscated. This collection requires `SELECT` access on the tables referenced by monitored queries, in addition to the system table access described in [Setup](#setup).

**Parts and merges**
: Storage health data, including active parts, detached parts, background merges, pending mutations, and replication queue depth, collected from `system.parts`, `system.detached_parts`, `system.merges`, `system.mutations`, `system.replication_queue`, and `system.merge_tree_settings`. This helps identify storage and replication issues, such as stalled merges or a growing replication backlog.

**Async inserts**
: Asynchronous insert activity, available with Agent 7.83 or later and disabled by default. Pending buffer snapshots from `system.asynchronous_inserts` show how much data is waiting to be flushed and when each buffer is scheduled to flush. Flush records from `system.asynchronous_insert_log` show each flush, whether it succeeded, and how many bytes and rows it wrote. This helps identify failing flushes and buffers that are growing faster than they flush.

## Setup

### Step 1: Grant Datadog Agent access

Create a dedicated `datadog` user:

```sql
CREATE USER datadog IDENTIFIED BY '<PASSWORD>';
```

Grant the required permissions on system tables:

```sql
GRANT SELECT ON system.metrics TO datadog;
GRANT SELECT ON system.events TO datadog;
GRANT SELECT ON system.asynchronous_metrics TO datadog;
GRANT SELECT ON system.errors TO datadog;
GRANT SELECT ON system.parts TO datadog;
GRANT SELECT ON system.replicas TO datadog;
GRANT SELECT ON system.dictionaries TO datadog;
GRANT SELECT ON system.macros TO datadog;
GRANT SELECT ON system.clusters TO datadog;
GRANT SELECT ON system.settings TO datadog;
GRANT SELECT ON system.table_engines TO datadog;
GRANT SELECT ON system.one TO datadog;
GRANT SELECT ON system.query_log TO datadog;
GRANT SELECT ON system.processes TO datadog;
GRANT SELECT ON system.detached_parts TO datadog;
GRANT SELECT ON system.merges TO datadog;
GRANT SELECT ON system.mutations TO datadog;
GRANT SELECT ON system.replication_queue TO datadog;
GRANT SELECT ON system.merge_tree_settings TO datadog;
GRANT SHOW ON *.* TO datadog;
```

The `system.processes` and `system.query_log` grants are required for DBM query collection. The `system.parts`, `system.detached_parts`, `system.merges`, `system.mutations`, `system.replication_queue`, and `system.merge_tree_settings` grants are required for parts and merges (storage health) collection. The `SHOW` privilege is required to automatically discover metadata such as database names, table names, columns, and views. The remaining grants enable collection of core ClickHouse infrastructure metrics.

Grant `REMOTE` permissions to allow cross-replica querying:

```sql
GRANT REMOTE ON *.* TO datadog;
```

The `REMOTE` privilege is required because the Agent uses ClickHouse's `clusterAllReplicas()` table function to aggregate data across all replicas in a ClickHouse Cloud service through the single endpoint. This privilege enables cross-node query execution—it does **not** grant access to any additional databases or tables beyond what was explicitly granted above. The `ON *.*` syntax is a ClickHouse requirement for this privilege type and does not expand the scope of data access.

The grants above are sufficient for query metrics, query samples, query completions, and parts and merges collection. They do **not** grant the Agent access to your application data.

#### Optional: Grant access for explain plan collection

Explain plan collection requires `SELECT` access on the tables referenced by monitored queries, not just the system tables above:

```sql
GRANT SELECT ON <database>.* TO datadog;
```

If this grant isn't provided, the Agent can't run `EXPLAIN` for queries against those tables. Query metrics, samples, and completions continue to work, but explain plans aren't collected for the affected queries, and Datadog displays a collection error for those queries.

#### Optional: Grant access for async insert monitoring

If you enable async insert monitoring (Agent 7.83 or later), grant access to the async insert system tables:

```sql
GRANT SELECT ON system.asynchronous_inserts TO datadog;
GRANT SELECT ON system.asynchronous_insert_log TO datadog;
```

`system.asynchronous_inserts` is required for pending buffer snapshots (`collect_pending_async_inserts`). `system.asynchronous_insert_log` is required for flush records (`collect_async_inserts`). To enable both, add the following to your instance configuration:

```yaml
    collect_pending_async_inserts:
      enabled: true
    collect_async_inserts:
      enabled: true
```

### Step 2: Configure the Agent

For ClickHouse Cloud, the Agent connects to the service endpoint directly. Data is collected at the service level (aggregate across all replicas), not per individual node.

On serverless ClickHouse deployments with auto-suspend enabled, DBM collection activity may prevent the cluster from suspending during idle periods, which can impact billing.

This integration uses the ClickHouse **HTTP interface** (port 8443), not the native TCP protocol (port 9440).

```yaml
# /etc/datadog-agent/conf.d/clickhouse.d/conf.yaml

init_config:

instances:
  - dbm: true
    server: xyz.us-east-2.aws.clickhouse.cloud
    port: 8443
    username: datadog
    password: <PASSWORD>

    # Required for ClickHouse Cloud
    tls_verify: true
    verify: true
    single_endpoint_mode: true

    tags:
      - env:production
      - deployment:cloud

    query_metrics:
      enabled: true
      collection_interval: 10

    query_samples:
      enabled: true
      collection_interval: 1

    query_completions:
      enabled: true
      collection_interval: 10
```

`single_endpoint_mode: true` is required for ClickHouse Cloud. It enables `clusterAllReplicas()` queries to collect data across all nodes behind a single endpoint.

When enabled, the Agent queries system-table metrics (from `system.events`, `system.metrics`, `system.asynchronous_metrics`, and `system.errors`) across all nodes behind the endpoint using `clusterAllReplicas()`. Each resulting series is tagged with `clickhouse_node` so you can distinguish per-node data. This per-node collection requires Agent version 7.83.0 or later.

Without this setting, the Agent might reach a different node on each collection cycle. For cumulative per-node counters like `clickhouse.query.failed.count`, that inconsistency produces inaccurate values because the counter isn't read from the same source each time.

## Customizing the database identifier

The `database_identifier` option controls how the database instance appears in DBM. Datadog recommends using the service name as a custom tag for identification and grouping.

```yaml
instances:
  - dbm: true
    server: xyz.us-east-2.aws.clickhouse.cloud
    port: 8443
    # ... other settings ...

    database_identifier:
      template: "$env-$server:$port"

    tags:
      - env:production
      - service_name:user-service
```

With `env:production`, `server: xyz.us-east-2.aws.clickhouse.cloud`, and `port: 8443`, this produces:


| Template                  | Result                                               |
| ------------------------- | ---------------------------------------------------- |
| `$server:$port` (default) | `xyz.us-east-2.aws.clickhouse.cloud:8443`            |
| `$env-$server:$port`      | `production-xyz.us-east-2.aws.clickhouse.cloud:8443` |




## Configuration reference

### Connection settings

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 9%;">Required</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>server</code></td>
      <td>string</td>
      <td>Yes</td>
      <td>-</td>
      <td>ClickHouse Cloud service hostname (for example, <code>xyz.us-east-2.aws.clickhouse.cloud</code>).</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>port</code></td>
      <td>integer</td>
      <td>No</td>
      <td><code>8123</code></td>
      <td>HTTP port. Use <code>8443</code> for ClickHouse Cloud (HTTPS).</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>username</code></td>
      <td>string</td>
      <td>No</td>
      <td><code>default</code></td>
      <td>ClickHouse user account the Agent authenticates as. Datadog recommends a dedicated <code>datadog</code> user with limited permissions.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>password</code></td>
      <td>string</td>
      <td>No</td>
      <td>-</td>
      <td>Password for the specified user.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>db</code></td>
      <td>string</td>
      <td>No</td>
      <td><code>default</code></td>
      <td>Database to connect to. Most metrics come from system tables, so <code>default</code> is usually appropriate.</td>
    </tr>
  </tbody>
</table>

### TLS settings

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>tls_verify</code></td>
      <td>Boolean</td>
      <td><code>false</code></td>
      <td>Enable TLS. Required for ClickHouse Cloud.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>verify</code></td>
      <td>Boolean</td>
      <td><code>true</code></td>
      <td>Validate the server's SSL certificate. Setting <code>false</code> in production is a security risk.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>tls_ca_cert</code></td>
      <td>string</td>
      <td>-</td>
      <td>Path to a custom CA certificate file. Not needed for ClickHouse Cloud, which uses certificates from public CAs.</td>
    </tr>
  </tbody>
</table>

### DBM settings

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>dbm</code></td>
      <td>Boolean</td>
      <td><code>false</code></td>
      <td>Enable Database Monitoring. Required for query metrics, samples, and completions collection.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>single_endpoint_mode</code></td>
      <td>Boolean</td>
      <td><code>false</code></td>
      <td>Required for ClickHouse Cloud. Enables <code>clusterAllReplicas()</code> queries to collect data across all nodes behind a single endpoint. Also collects standard system-table metrics per node (tagged with <code>clickhouse_node</code>) so cumulative counters report accurate per-node values. Per-node collection requires Agent version 7.83.0 or later.</td>
    </tr>
  </tbody>
</table>

### Database identifier

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>database_identifier.template</code></td>
      <td>string</td>
      <td><code>$server:$port</code></td>
      <td>Template for the unique database identifier. Supports variables: <code>$server</code>, <code>$port</code>, and any custom tag keys (for example, <code>$env</code>, <code>$service_name</code>).</td>
    </tr>
  </tbody>
</table>

### Query metrics

Collects aggregated query statistics from `system.query_log`.

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>query_metrics.enabled</code></td>
      <td>Boolean</td>
      <td><code>true</code></td>
      <td>Enable query metrics collection. Requires <code>dbm: true</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>query_metrics.collection_interval</code></td>
      <td>number</td>
      <td><code>10</code></td>
      <td>Collection interval in seconds.</td>
    </tr>
  </tbody>
</table>

### Query samples

Collects currently running queries from `system.processes`.

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>query_samples.enabled</code></td>
      <td>Boolean</td>
      <td><code>true</code></td>
      <td>Enable query samples collection. Requires <code>dbm: true</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>query_samples.collection_interval</code></td>
      <td>number</td>
      <td><code>1</code></td>
      <td>Collection interval in seconds.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>query_samples.payload_row_limit</code></td>
      <td>integer</td>
      <td><code>1000</code></td>
      <td>Maximum number of active queries per snapshot.</td>
    </tr>
  </tbody>
</table>

### Query completions

Collects records of individual completed queries from `system.query_log`.

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>query_completions.enabled</code></td>
      <td>Boolean</td>
      <td><code>true</code></td>
      <td>Enable query completions collection. Requires <code>dbm: true</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>query_completions.collection_interval</code></td>
      <td>number</td>
      <td><code>10</code></td>
      <td>Collection interval in seconds.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>query_completions.samples_per_hour_per_query</code></td>
      <td>number</td>
      <td><code>15</code></td>
      <td>Maximum samples collected per hour per unique query signature.</td>
    </tr>
  </tbody>
</table>

### Pending async inserts

Collects snapshots of pending asynchronous insert buffers from `system.asynchronous_inserts`. Requires Agent 7.83 or later.

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>collect_pending_async_inserts.enabled</code></td>
      <td>Boolean</td>
      <td><code>false</code></td>
      <td>Enable pending async insert buffer collection. Requires <code>dbm: true</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>collect_pending_async_inserts.collection_interval</code></td>
      <td>number</td>
      <td><code>10</code></td>
      <td>Collection interval in seconds.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>collect_pending_async_inserts.max_samples_per_collection</code></td>
      <td>integer</td>
      <td><code>1000</code></td>
      <td>Maximum number of buffers collected per run.</td>
    </tr>
  </tbody>
</table>

### Async insert flushes

Collects records of individual asynchronous insert flushes from `system.asynchronous_insert_log`. Requires Agent 7.83 or later.

<table>
  <thead>
    <tr>
      <th style="width: 34%;">Field</th>
      <th style="width: 9%;">Type</th>
      <th style="width: 11%;">Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>collect_async_inserts.enabled</code></td>
      <td>Boolean</td>
      <td><code>false</code></td>
      <td>Enable async insert flush collection. Requires <code>dbm: true</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>collect_async_inserts.collection_interval</code></td>
      <td>number</td>
      <td><code>60</code></td>
      <td>Collection interval in seconds.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>collect_async_inserts.max_samples_per_collection</code></td>
      <td>integer</td>
      <td><code>1000</code></td>
      <td>Maximum number of flush records collected per run.</td>
    </tr>
  </tbody>
</table>

{{< partial name="whats-next/whats-next.html" >}}
