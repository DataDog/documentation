---
title: Setting Up Database Monitoring for Self-Hosted ClickHouse
description: Install and configure Database Monitoring for self-hosted ClickHouse.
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

<div class="alert alert-info">
This feature is in preview and requires Datadog Agent v7.84 or later. If you set up Database Monitoring for ClickHouse with an Agent version earlier than 7.84, see <a href="/database_monitoring/guide/clickhouse_agent_upgrade/">Upgrading the ClickHouse integration</a> to grant the additional permissions before you upgrade. Customers who participate in the Datadog Database Monitoring for ClickHouse preview <strong>will not be charged</strong> for usage incurred during the preview period. No additional enablement is required; follow the setup instructions below to get started.
</div>

Datadog Database Monitoring (DBM) for ClickHouse provides deep visibility into your ClickHouse clusters by collecting query metrics, live query samples, and completed query records to help you resolve issues and optimize query performance across your entire fleet.

## Before you begin

Supported ClickHouse versions
: 23.x and later (23.x, 24.x, 25.x, 26.3). Recommended minimum: 23.8 LTS.

Supported Agent versions
: 7.84+

## Data collected

Database Monitoring collects the following data from ClickHouse:

**Database instance**
: Periodic collection (every 5 minutes) of instance information including version, hostname, and configuration. Custom tags defined in the `tags` option are attached to the instance for filtering and grouping by environment, region, cluster, or any other custom dimensions.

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
GRANT REMOTE ON *.* TO datadog;
```

The `system.processes` and `system.query_log` grants are required for DBM query collection. The `system.parts`, `system.detached_parts`, `system.merges`, `system.mutations`, `system.replication_queue`, and `system.merge_tree_settings` grants are required for parts and merges (storage health) collection. The `system.macros`, `system.clusters`, `system.settings`, `system.table_engines`, and `system.one` grants are required to identify the cluster, hosting type, and nodes of each instance. The remaining grants enable collection of core ClickHouse infrastructure metrics.

<div class="alert alert-info">
The grants above are sufficient for query metrics, query samples, query completions, and parts and merges collection. They do <strong>not</strong> grant the Agent access to your application data.
</div>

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

For self-hosted deployments, the Datadog Agent must connect to each ClickHouse node individually. Add a separate `instances` entry per node. A single Agent can monitor multiple nodes by defining multiple instances in the same configuration file.

<div class="alert alert-info">
This integration uses the ClickHouse <strong>HTTP interface</strong> (port 8123/8443), not the native TCP protocol (port 9000/9440).
</div>

- **HTTP** (default): port `8123`
- **HTTPS/TLS**: port `8443` with `tls_verify: true`

```yaml
# /etc/datadog-agent/conf.d/clickhouse.d/conf.yaml

init_config:

instances:
  - dbm: true
    server: clickhouse-node-01.example.com
    port: 8123
    username: datadog
    password: <PASSWORD>

    tags:
      - env:production
      - node:clickhouse-01

    query_metrics:
      enabled: true
      collection_interval: 10

    query_samples:
      enabled: true
      collection_interval: 1

    query_completions:
      enabled: true
      collection_interval: 10

  # Add an entry for each additional node
  - dbm: true
    server: clickhouse-node-02.example.com
    port: 8123
    username: datadog
    password: <PASSWORD>

    tags:
      - env:production
      - node:clickhouse-02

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

## Customizing the database identifier

The `database_identifier` option controls how the database instance appears in DBM. This is useful when you want meaningful, human-readable identifiers instead of the default `server:port` format.

```yaml
instances:
  - dbm: true
    server: clickhouse-01
    port: 8123
    # ... other settings ...

    database_identifier:
      template: "$env-$server:$port"

    tags:
      - env:production
```

With `env:production`, `server: clickhouse-01`, and `port: 8123`, this produces:

| Template | Result |
|----------|--------|
| `$server:$port` (default) | `clickhouse-01:8123` |
| `$env-$server:$port` | `production-clickhouse-01:8123` |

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
      <td>Hostname or IP address of the ClickHouse server.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>port</code></td>
      <td>integer</td>
      <td>No</td>
      <td><code>8123</code></td>
      <td>HTTP port. Use <code>8443</code> for HTTPS/TLS. The Agent uses the HTTP interface, not the native TCP protocol (port 9000).</td>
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
      <td>Enable TLS. Set to <code>true</code> when using HTTPS (port 8443).</td>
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
      <td>Path to a custom CA certificate file. Use when ClickHouse is configured with an internal or self-signed certificate.</td>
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
      <td>Template for the unique database identifier. Supports variables: <code>$server</code>, <code>$port</code>, and any custom tag keys (for example, <code>$env</code>, <code>$region</code>). Use custom tags to distinguish instances across environments: <code>$env-$server:$port</code>.</td>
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
