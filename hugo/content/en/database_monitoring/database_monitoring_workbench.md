---
title: Database Monitoring Workbench
description: Develop and test changes against an ephemeral, production-like Postgres database built from the schema and statistics that Database Monitoring collects.
further_reading:
- link: "/database_monitoring/"
  tag: "Documentation"
  text: "Database Monitoring"
- link: "/database_monitoring/schema_explorer/"
  tag: "Documentation"
  text: "Schema Explorer"
- link: "/database_monitoring/recommendations/"
  tag: "Documentation"
  text: "Recommendations"
- link: "/mcp_server/"
  tag: "Documentation"
  text: "Datadog MCP Server"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

Database Monitoring Workbench is an ephemeral, production-like Postgres database that you can use to develop and test changes. It is built from the schema and statistics that Database Monitoring collects, so it matches the shape of your production tables, indexes, row counts, and major version. Datadog never copies or transmits the data in your tables. Workbench can populate the instance with synthetic data generated from the column and table statistics that Database Monitoring collects. If you prefer, you can manually populate it with your own data.

This page explains how to:

- Connect to a Workbench instance with MCP, the API, or a SQL client
- Compare query plans and test index and migration changes
- Catch plan regressions in CI
- Experiment with data model changes
- Replay your production query workload against an instance

{{< youtube id="4sp46qkClKc" title="How to Test PostgreSQL Changes Without Touching Production with Datadog DBM Workbench" >}}
<br/>

## Requirements

- A Postgres database monitored by [Database Monitoring][5].
- [Schema collection][1] enabled for the specific logical database, not only the instance.
- The **Database Monitoring Read** permission. See [Role-based access control][6] for how to manage permissions.
- Workbench enabled for your organization. To request access, use the preview form at the top of this page.

## Connect to Workbench

### Connecting with the MCP server

Use the [Datadog MCP server][2] to create and manage Workbench instances from a coding agent. To add it to your agent, see [Set up the Datadog MCP server][7]. The MCP server exposes Workbench as three tools:

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">Tool</th>
      <th style="width: 50%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>create_datadog_database_workbench</code></td>
      <td>Builds a sandbox from a monitored database and waits for it to be ready.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_workbench</code></td>
      <td>Checks whether a sandbox is ready.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>delete_datadog_database_workbench</code></td>
      <td>Deletes a sandbox, revoking its connection string and releasing its compute.</td>
    </tr>
  </tbody>
</table>

After the agent creates an instance, it can read your schema, run statements, read query plans, add an index, and read the plan again. It works against your real schema, indexes, and row counts.

{{< img src="database_monitoring/database_monitoring_workbench/workbench_mcp_index_demo.mp4" alt="A coding agent creates a Workbench sandbox through the Datadog MCP server, loads production row counts, adds an index that turns a sequential scan into an index scan, and deletes the sandbox" video="true" >}}

### Connecting with the API

Use the Workbench API to create a Workbench instance from a script or CI job.

To create an instance, send a `POST` request that names the monitored database:

```shell
curl -X POST "{{< region-param key="dd_api" >}}/api/unstable/databases/workbench/session" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "database_instance": "orders-db-primary",
    "database_name": "shop",
    "populate": true,
    "ttl_seconds": 7200
  }'
```

The application key must belong to a user or service account with the **Database Monitoring Read** permission. If Workbench is not enabled for your organization, the API returns `403`.

| Parameter | Description |
| --------- | ----------- |
| <code style="white-space: nowrap;">database_instance</code> | The name of the instance in Database Monitoring. |
| <code style="white-space: nowrap;">database_name</code> | The name of the logical database inside the `database_instance`. |
| <code style="white-space: nowrap;">populate</code> | Set to `true` to fill the tables with synthetic rows generated from collected statistics. Defaults to `false`, which creates the schema without rows. To load your own data, see [Connecting with a SQL client](#connecting-with-a-sql-client). |
| <code style="white-space: nowrap;">ttl_seconds</code> | How long the instance lives, in seconds. Accepts values from `1800` (30 minutes) to `86400` (24 hours). Defaults to `14400` (4 hours). Values outside this range return `400`. |
| <code style="white-space: nowrap;">prepare_query_workload</code> | Set to `true` if you plan to [replay your production workload](#replay-a-production-workload) against the instance. Workbench then reads the source database's queries before populating the tables, so generated rows favor the tables those queries spend the most time on. Defaults to `false`. |
| <code style="white-space: nowrap;">monitoring</code> | Set to `true` to monitor the instance itself with Database Monitoring. Its telemetry is reported under the database instance `workbench-<ID>`, which the `GET` response returns as `monitoring_database_instance`. Collection adds a small amount of load to the instance. Defaults to `false`. |

The request returns `202 Accepted` with the instance ID, its status, and a Postgres connection string:

{{< code-block lang="json" >}}
{
  "id": "workbench-123",
  "status": "pending",
  "connection": {
    "dsn": "postgres://workbench:<TOKEN>@<WORKBENCH_HOST>:5432/bench?sslmode=require"
  }
}
{{< /code-block >}}

Creating an instance is asynchronous. To check readiness, send `GET /api/unstable/databases/workbench/session/{id}` until `status` is `ready`. The response also includes `expires_at` and `ttl_seconds`.

The TTL starts when Workbench assigns compute to the instance, not when you send the request. After `status` is `ready`, `expires_at` is the exact expiry time and `ttl_seconds` is the number of seconds remaining. An instance is visible only to the user who created it.

To delete an instance, send `DELETE /api/unstable/databases/workbench/session/{id}`. A successful request returns `204`.

<div class="alert alert-danger">The connection string is a live database credential. Treat it as a secret: do not commit it, log it, or paste it into a shared channel. Delete the instance when finished. Expiry or deletion closes connections and discards all data.</div>

### Connecting with a SQL client

Use the connection string from the MCP server or the API with any Postgres client, such as `psql`, a GUI, or your ORM's test harness.
{{< code-block lang="shell" >}}
psql "postgres://workbench:<TOKEN>@<WORKBENCH_HOST>:5432/bench?sslmode=require"
{{< /code-block >}}

The instance is writable, so you can create an index, re-run `EXPLAIN`, and compare the plans. For examples, see [How to use Workbench](#how-to-use-workbench). When the instance expires or you delete it, open connections close and in-flight queries can fail.

With `"populate": true`, Workbench fills the instance with synthetic data. To use your own data instead, create the instance without `populate`, or with `"populate": false`, so it starts with empty tables. Then load your data with `INSERT`, `COPY FROM STDIN`, or the `psql` `\copy` command, and run `ANALYZE` afterward. Instance resources and the TTL limit how much data you can load.

## How to use Workbench

Create an instance with the [MCP server](#connecting-with-the-mcp-server) or the [API](#connecting-with-the-api), and connect to it with a [SQL client](#connecting-with-a-sql-client). Then use it for the tasks in this section.

### Compare query plans before and after a change

Check a query's plan when you write it, before you open a pull request. You can also use these steps to test a rewrite after you find a slow query in Database Monitoring. Create the instance for the database the query ran on.

Run `EXPLAIN` against the instance and read the plan against production-like row counts and cardinalities:

{{< code-block lang="sql" >}}
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders
WHERE customer_id = 42 AND created_at > '2026-01-01'
ORDER BY created_at DESC;
{{< /code-block >}}

If the plan shows `Sort -> Seq Scan on orders`, the query scans the whole table. Add the composite index in the instance, re-plan, and confirm the plan changes to an index scan:

{{< code-block lang="sql" >}}
CREATE INDEX idx_orders_customer_created ON orders (customer_id, created_at DESC);
{{< /code-block >}}

Then ship the index with the query. For a slow query, compare the plans before and after your rewrite, and bring the result to the pull request. You can test rewrites without touching production or requesting access to its data.

### Check which queries depend on an index

Dropping an unused index saves write throughput and storage, but dropping one that a query depends on can cause an incident. Test the drop in an instance first. Dropping an index there does not affect production.

1. Get your top queries from [query metrics][3].
2. Run `EXPLAIN` on each query and save the plan.
3. Drop the index in the instance.
4. Run `EXPLAIN` on each query again and compare the plans.

{{< code-block lang="sql" >}}
EXPLAIN SELECT id, total FROM orders WHERE status = 'pending' ORDER BY created_at;
--  Index Scan using idx_orders_status on orders  (cost=0.42..88.20 rows=312 width=20)

DROP INDEX idx_orders_status;

EXPLAIN SELECT id, total FROM orders WHERE status = 'pending' ORDER BY created_at;
--  Seq Scan on orders  (cost=0.00..14200.00 rows=312 width=20)
{{< /code-block >}}

A query whose plan falls back to a sequential scan depends on the index. Bring those plans to your review instead of relying on subjective, untested assumptions. To test a new index instead, create it in the instance and re-plan your queries.

### Test a migration before you deploy it

Migration problems often depend on table size and concurrent traffic, so a local test database can miss them. For example:

- A `CREATE INDEX` that should have been `CREATE INDEX CONCURRENTLY`, and holds a write lock for the length of the build.
- An `ALTER` that takes a stronger lock than expected on a table that is never idle.

To test a migration, run it against the instance with your migration tool, using the instance's connection string. While the DDL runs, query `pg_locks` to see which locks it takes. Afterward, re-plan your important queries to see how the new schema affects them.

A test migration takes less time than production, but produces the same structural outcome.

### Catch plan regressions in CI

Use the [API](#connecting-with-the-api) to add a plan check to your pipeline. For each pull request that touches SQL or schema:

1. Create an instance.
2. Poll until the status is `ready`.
3. Prepare the data.
4. If you compare plans before and after the change, capture baseline plans with `EXPLAIN`.
5. Apply the change.
6. Run `EXPLAIN` on your top queries.
7. Fail the build if a plan breaks one of your invariants.
8. Delete the instance, even if an earlier step fails.

Examples of invariants:

- No new sequential scan on a large table.
- No plan-shape change on a query in your critical path.
- No index dropped that is still in use.

The following script runs this flow in a CI job. It requires `curl`, `jq`, and `psql`, and these environment variables:

- `DD_API_KEY` and `DD_APP_KEY`: your Datadog API key and application key.
- `DD_SITE`: your Datadog site, such as `datadoghq.com` or `us3.datadoghq.com`. Defaults to `datadoghq.com`.
- `DB_INSTANCE` and `DB_NAME`: the `database_instance` and `database_name` to create the instance from.

```shell
#!/usr/bin/env bash
set -euo pipefail
API="https://api.${DD_SITE:-datadoghq.com}/api/unstable/databases/workbench/session"
AUTH=(-H "DD-API-KEY: ${DD_API_KEY}" -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" -H "Content-Type: application/json")

# Create (returns 202 with id + connection.dsn)
resp=$(curl -sf -X POST "$API" "${AUTH[@]}" \
  -d "{\"database_instance\":\"${DB_INSTANCE}\",\"database_name\":\"${DB_NAME}\",\"populate\":true}")
id=$(jq -r .id <<<"$resp")
dsn=$(jq -r .connection.dsn <<<"$resp")
trap 'curl -sf -X DELETE "$API/$id" "${AUTH[@]}" >/dev/null || true' EXIT  # always delete

# Wait for ready
for _ in $(seq 60); do
  status=$(curl -sf "$API/$id" "${AUTH[@]}" | jq -r .status)
  [ "$status" = ready ] && break; sleep 5
done
[ "$status" = ready ] || { echo "Workbench not ready: $status"; exit 1; }

# Apply the change, then EXPLAIN top queries
psql "$dsn" -v ON_ERROR_STOP=1 -f migrations/change.sql
psql "$dsn" -v ON_ERROR_STOP=1 -f ci/explain_top_queries.sql > plans.txt

# Fail on a broken invariant (example)
if grep -q "Seq Scan on orders" plans.txt; then echo "Plan regression"; exit 1; fi
```

In this example, `migrations/change.sql` contains your change, and `ci/explain_top_queries.sql` contains an `EXPLAIN` statement for each of your top queries. The last check fails the job if a plan includes a sequential scan on `orders`. Replace it with your own invariants.

### Experiment with data model changes

Changing a data model is one of the riskiest operations you can run on a database. Splitting a table, changing a column type, or adding a foreign key can break queries, block reads and writes, or fail against production data. Most of these changes are hard to undo.

A Workbench instance gives you your real schema to experiment on. Try the change, run your joins and queries against it, follow the foreign keys, and see which tables are large and which are lookup tables. If something breaks, delete the instance and create another one.

With synthetic data or an empty schema, no privacy review is required, because Workbench contains none of your customer data.

## Replay a production workload

Workload replay runs your production query workload against a Workbench instance at the rate it runs in production, and reports how closely the instance reproduced it. Use it to see how a schema, index, or configuration change behaves under realistic concurrent load, not only how one query plans.

### How replay works

Replay follows the source database live. It reads the source database's [query metrics][3] in 10-second windows, after each window's metrics finish ingesting, at least 90 seconds behind real time. For each window, Workbench runs the same normalized queries against the instance at the call rate observed on the source, with generated parameter values.

- Replay supports `SELECT`, `INSERT`, `UPDATE`, and `DELETE` statements. Replayed writes change the data in the instance.
- Replay excludes queries that your application does not send, such as system catalog queries, monitoring and collector queries, and transaction control statements.
- Each window must have complete query metrics and at least one replayable application query. Otherwise, the replay fails with `workload_coverage_incomplete`. Run a replay while the source database serves application traffic.

### Prerequisites

- A Workbench instance with `status` set to `ready`. For results that reflect production, create the instance with `"populate": true` and `"prepare_query_workload": true`. To compare database time on the instance with production, also set `"monitoring": true`. See [Connecting with the API](#connecting-with-the-api).
- A `ttl_seconds` value long enough for the replay. A replay ends when its instance expires.

### Start a replay

Send a `POST` request with the instance ID. The source must be the same database that the instance was created from.

```shell
curl -X POST "{{< region-param key="dd_api" >}}/api/unstable/databases/workbench/session/<WORKBENCH_ID>/replay" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: <UNIQUE_KEY>" \
  -d '{
    "source": {
      "database_instance": "orders-db-primary",
      "database_name": "shop"
    },
    "run_for_seconds": 1800
  }'
```

| Parameter | Description |
| --------- | ----------- |
| <code style="white-space: nowrap;">source.database_instance</code> | Required. The `database_instance` the Workbench instance was created from. |
| <code style="white-space: nowrap;">source.database_name</code> | Required. The `database_name` the Workbench instance was created from. |
| <code style="white-space: nowrap;">run_for_seconds</code> | Optional. How long to replay, in seconds, counted from when the replay starts sending queries. Waiting for source metrics can push the end time later. When you send the request, `run_for_seconds` must end at least 3 minutes before the instance expires, or the request returns `400`. If the replay can no longer finish in time when it starts sending queries, it fails with `duration_exceeds_workbench_lifetime`. If you omit `run_for_seconds`, the replay runs until you stop it or the instance expires. |

The `Idempotency-Key` header is required. Use a new unique value, such as a UUID, for each replay. If a request fails or times out, retry it with the same key and body to get the same replay instead of starting a second one. Reusing a key with a different body returns `409`.

The request returns `202 Accepted` with a `Location` header and the replay. The following example is abbreviated:

{{< code-block lang="json" >}}
{
  "id": "6c1f0b7e-2f4a-4b8e-9d3a-1e5c7a9b2d40",
  "status": "active",
  "phase": "resolving",
  "source": {
    "database_instance": "orders-db-primary",
    "database_name": "shop"
  },
  "target": {
    "workbench_id": "workbench-123"
  },
  "created_at": "2026-12-16T15:00:00Z",
  "run_for_seconds": 1800,
  "workbench_expires_at": "2026-12-16T16:58:00Z"
}
{{< /code-block >}}

An instance can run one replay at a time, and can hold up to 20 replays.

### Check progress

To check a replay, send `GET /api/unstable/databases/workbench/session/{id}/replay/{replay_id}`. The response includes `status`, `phase`, `started_at`, `requested_end_at`, `finished_at`, `terminal_reason`, and `error`, along with the [results](#read-the-results) so far.

| `status` | Meaning |
| -------- | ------- |
| `active` | The replay is preparing or running. `phase` shows the current step, such as `resolving`, `observing`, `compiling`, `replaying`, `waiting`, `draining`, or `collecting_evidence`. |
| `stopping` | You requested a stop, and the replay is finishing its in-flight queries. |
| `completed` | The replay finished. `terminal_reason` is `duration_elapsed` (it ran for `run_for_seconds`), `workbench_expired` (the instance reached its expiry), `stop_requested`, or `completed`. |
| `failed` | The replay could not continue. `terminal_reason` gives the cause, for example `workload_coverage_incomplete`, `source_timeline_gap`, or `duration_exceeds_workbench_lifetime`, and `error` describes it. |
| `interrupted` | The replay ended unexpectedly. Start a new replay. |

### Read the results

The replay response reports coverage, load, and cost. These fields are the most useful to check first:

| Field | Description |
| ----- | ----------- |
| `workload.completeness` | Whether query metrics for the source were complete for queries, calls, and database time. `reasons` explains any gap. |
| `workload.replayable` | The share of the source application workload that Workbench could replay, as `query_percentage`, `call_percentage`, and `db_time_percentage`. |
| `workload.failures` and `workload.top_failed_queries` | Why some queries could not be replayed, with a reason code such as `unsupported_statement` or `parameter_synthesis_failed`. Failed queries are listed by query signature. |
| `execution.achieved_percentage` | Completed queries as a percentage of the calls observed on the source. |
| `execution.missed_arrival_percentage` and `execution.failure_percentage` | Queries that could not start on schedule, and queries that returned an error, as a percentage of source calls. |
| `execution.load_fidelity_percentage` | Total database time on the instance as a percentage of database time on the source. `100` means the same total load. |
| `calibration.cost_fidelity_percentage` | Database time on the instance, projected to the source call counts, as a percentage of the source database time of the evaluated queries. `calibration.evaluated_source_db_time_percentage` shows how much of the source database time was evaluated. `calibration.status` is `unavailable`, `pending`, `partial`, or `complete`. |

`execution.load_fidelity_percentage`, `calibration.cost_fidelity_percentage`, and the per-query `duration_fidelity_percentage` require query metrics from the Workbench instance itself. To collect them, create the instance with `"monitoring": true`. Without these metrics, the fields are empty.

### Get per-query results

To list results for each source query, send `GET /api/unstable/databases/workbench/session/{id}/replay/{replay_id}/queries`:

```shell
curl -g "{{< region-param key="dd_api" >}}/api/unstable/databases/workbench/session/<WORKBENCH_ID>/replay/<REPLAY_ID>/queries?page[size]=100" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

The response contains `data`, `total`, and `next_cursor`. Each entry in `data` covers one source query, with fields such as `source_query_signature`, `source_calls`, `completed`, `failed`, `achieved_percentage`, `duration_fidelity_percentage`, and `last_error`. `page[size]` accepts `1` to `200` and defaults to `50`. To get the next page, pass `next_cursor` as `page[cursor]`. When `next_cursor` is absent, you have the last page.

Workbench saves per-query results periodically while the replay runs. If the endpoint returns `503`, retry after a few seconds. If it keeps returning `503` after the replay has finished, the per-query results were too large to save, and only the summary in the replay response is available.

### Stop a replay

To stop a replay, send `POST /api/unstable/databases/workbench/session/{id}/replay/{replay_id}/stop`. The request returns `202 Accepted`. The replay moves to `completed` with `terminal_reason` set to `stop_requested`, passing through `stopping` while in-flight queries finish. Stopping a replay that has already finished returns it unchanged.

### Replay errors

| Status | Cause |
| ------ | ----- |
| `400` | The `Idempotency-Key` header is missing, the body is invalid or has unknown fields, the source does not match the instance, `run_for_seconds` does not end at least 3 minutes before the instance expires, or a pagination parameter is invalid. |
| `403` | Workbench is not enabled for your organization. |
| `404` | The instance or replay does not exist, belongs to another user, or was removed when its instance reached its expiry time. |
| `409` | The instance is not `ready` or has expired, another replay is running on the instance, the instance already holds 20 replays, or the `Idempotency-Key` was reused with a different body. |
| `503` | Replay is temporarily unavailable, or per-query results are not saved yet. Retry the request. For per-query results, see [Get per-query results](#get-per-query-results). |

### Replay limitations

- **Results last until the instance's expiry time.** Replays and their results are deleted when the instance reaches its `expires_at` time, even if you delete the instance earlier. Save any results you need before then.
- **Compare relative results.** Instances are not sized like your production hardware. Use fidelity percentages and per-query differences to compare a change, not absolute latency.
- **Only collected queries are replayed.** Replay uses the queries in Database Monitoring query metrics, with generated parameter values, so the rows each query touches can differ from production.

## Limitations

Workbench answers questions about schema, query plans, and relative cost. It does not reproduce production hardware, data, or every schema object.

- **Only Postgres is supported.** Workbench supports Postgres 12 through 18. Other database engines are not supported.
- **Timings may vary.** Instances are small and not sized like your production hardware. Compare plan shape, row estimates, index usage, and before-and-after results, not absolute timings such as "this query takes 40ms." To benchmark a rewrite or index, use [Bits Database Optimization][4].
- **Generated data is approximate.** With `"populate": true`, Workbench generates rows from collected statistics, so table sizes are close to production. Skew, column correlation, and value distributions can differ, which can change plans that depend on them. Populating Workbench with your own data avoids this.
- **Some indexes and foreign keys may be missing.** Workbench may skip an index or foreign key, or drop an expression that calls an unavailable function.
- **Views, functions, triggers, roles, and grants are not reconstructed.** Changes that depend on them do not reproduce accurately.
- **Instances are temporary.** Instances expire after 4 hours by default, or after the `ttl_seconds` you set (up to 24 hours), so re-create any that you need to keep. Schemas over a certain table count are not fully materialized.

Use Workbench to check structure, query plans, and order-of-magnitude effects. It does not cover other effects.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/schema_explorer/
[2]: /mcp_server/
[3]: /database_monitoring/query_metrics/
[4]: /database_monitoring/bits_database_optimization/
[5]: /database_monitoring/
[6]: /account_management/rbac/permissions/
[7]: /mcp_server/setup/
