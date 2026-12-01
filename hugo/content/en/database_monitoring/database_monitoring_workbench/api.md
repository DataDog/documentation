---
title: Use Workbench from the API
description: Create a Database Monitoring Workbench from a script or CI job, run statements in it, and connect to it with any PostgreSQL client.
further_reading:
- link: "/database_monitoring/database_monitoring_workbench/"
  tag: "Documentation"
  text: "Database Monitoring Workbench"
- link: "/database_monitoring/database_monitoring_workbench/mcp/"
  tag: "Documentation"
  text: "Use Workbench from MCP and coding agents"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

Every Workbench action is an API call. Use the API to create a Workbench from a script or CI job, run statements in it, and delete it. Each Workbench also has a connection string that works with any PostgreSQL client.

The application key must belong to a user or service account with the **Database Monitoring Read** permission. If Workbench is not enabled for your organization, the API returns `403`.

## Create a Workbench

To create a Workbench, send a `POST` request that names the monitored database:

```shell
curl -X POST "{{< region-param key="dd_api" >}}/api/unstable/databases/workbench/session" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "database_instance": "orders-db-primary",
    "database_name": "shop"
  }'
```

| Parameter | Description |
| --------- | ----------- |
| <code style="white-space: nowrap;">database_instance</code> | The name of the instance in Database Monitoring. |
| <code style="white-space: nowrap;">database_name</code> | The name of the logical database inside the `database_instance`. |
| <code style="white-space: nowrap;">populate</code> | Set to `false` to create the Workbench without generated data. To load your own data, see [Connect with a PostgreSQL client](#connect-with-a-postgresql-client). |
| <code style="white-space: nowrap;">monitoring</code> | Set to `true` to monitor the Workbench with Database Monitoring. The response then includes `monitoring_database_instance`, the name it reports under. <!-- TODO(backend): cost and setup --> |

The request returns `202 Accepted` with the Workbench ID, its status, and a PostgreSQL connection string:

{{< code-block lang="json" >}}
{
  "id": "workbench-123",
  "status": "pending",
  "connection": {
    "dsn": "postgres://workbench:<TOKEN>@<WORKBENCH_HOST>:5432/bench?sslmode=require"
  }
}
{{< /code-block >}}

<div class="alert alert-danger">The connection string is a live database credential. Treat it as a secret: do not commit it, log it, or paste it into a shared channel. Delete the Workbench when finished. Expiry or deletion closes connections and discards all data.</div>

## Check the status

Creating a Workbench is asynchronous. To check readiness, send `GET /api/unstable/databases/workbench/session/{id}` until `status` is `ready`. Stop polling if `status` is `failed` or `cancelled`. A failed Workbench returns `error.code` and `error.message`.

| `status` | Meaning |
| --- | --- |
| `pending`, `running` | Being built. `phase` shows which step the build is on. |
| `ready` | Accepting connections. |
| `cancelling`, `cancelled` | Deleted or expired. |
| `failed` | The build failed. See `error`. |

`phase` is one of `queued`, `telemetry_extraction`, `population_planning`, `workload_discovery`, `claiming_sandbox`, `initializing_postgres`, `building_schema`, or `ready`. The response also includes `postgres_major`, `schema.tables`, `schema.columns`, `population.populated_rows`, `created_at`, `ready_at`, and `expires_at`.

A Workbench expires 60 minutes after it's created, including the time it takes to build. <!-- TODO(backend): confirm the default --> Use `expires_at` for the deadline. `ttl_seconds` is the time left when you read the status, not the TTL. You cannot set the TTL in the request.

## Run a statement

To run a statement without a database client, send `POST /api/unstable/databases/workbench/session/{id}/query` with the SQL. <!-- TODO(backend): confirm it's public -->

```shell
curl -X POST "{{< region-param key="dd_api" >}}/api/unstable/databases/workbench/session/<WORKBENCH_ID>/query" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{"sql": "SELECT * FROM public.inventory_items LIMIT 100;"}'
```

The response includes `columns`, `rows`, `row_count`, and `duration_ms`. If rows are cut short, `truncated` is included.

In the SQL Editor, **Copy as curl** copies this request for the statement in the editor. The copied request reads your keys from the `DD_API_KEY` and `DD_APP_KEY` environment variables.

## Delete a Workbench

To delete a Workbench, send `DELETE /api/unstable/databases/workbench/session/{id}`. A successful request returns `204`.

## Connect with a PostgreSQL client

Use the connection string from the API or the MCP server with any PostgreSQL client, such as `psql`, a GUI, or your ORM's test harness:

{{< code-block lang="shell" >}}
psql "postgres://workbench:<TOKEN>@<WORKBENCH_HOST>:5432/bench?sslmode=require"
{{< /code-block >}}

The Workbench is writable, so you can create an index, run `EXPLAIN` again, and compare the plans. For examples, see [Use Workbench in Datadog][1]. When the Workbench expires or you delete it, open connections close and in-flight queries can fail.

By default, Workbench populates the Workbench with synthetic data. To use your own data instead, create the Workbench with `"populate": false`. Then load your data with `INSERT`, `COPY FROM STDIN`, or the `psql` `\copy` command, and run `ANALYZE` afterward. The Workbench's resources and lifetime limit how much data you can load. To load a CSV file from Datadog instead, see [Load data][2].

## Catch plan regressions in CI

Use the API to add a plan check to your pipeline. For each pull request that touches SQL or schema:

1. Create a Workbench.
2. Poll until the status is `ready`.
3. Prepare the data.
4. If you compare plans before and after the change, capture baseline plans with `EXPLAIN`.
5. Apply the change.
6. Run `EXPLAIN` on your top queries.
7. Fail the build if a plan breaks one of your invariants.
8. Delete the Workbench, even if an earlier step fails.

Examples of invariants:

- No new sequential scan on a large table.
- No plan-shape change on a query in your critical path.
- No index dropped that is still in use.

The following script runs this flow in a CI job. It requires `curl`, `jq`, and `psql`, and these environment variables:

- `DD_API_KEY` and `DD_APP_KEY`: your Datadog API key and application key.
- `DD_SITE`: your Datadog site, such as `datadoghq.com` or `us3.datadoghq.com`. Defaults to `datadoghq.com`.
- `DB_INSTANCE` and `DB_NAME`: the `database_instance` and `database_name` to create the Workbench from.

```shell
#!/usr/bin/env bash
set -euo pipefail
API="https://api.${DD_SITE:-datadoghq.com}/api/unstable/databases/workbench/session"
AUTH=(-H "DD-API-KEY: ${DD_API_KEY}" -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" -H "Content-Type: application/json")

# Create (returns 202 with id + connection.dsn)
resp=$(curl -sf -X POST "$API" "${AUTH[@]}" \
  -d "{\"database_instance\":\"${DB_INSTANCE}\",\"database_name\":\"${DB_NAME}\"}")
id=$(jq -r .id <<<"$resp")
dsn=$(jq -r .connection.dsn <<<"$resp")
trap 'curl -sf -X DELETE "$API/$id" "${AUTH[@]}" >/dev/null || true' EXIT  # always delete

# Wait for ready, and stop if the build fails
for _ in $(seq 60); do
  status_json=$(curl -sf "$API/$id" "${AUTH[@]}")
  status=$(jq -r .status <<<"$status_json")
  case "$status" in
    ready) break ;;
    failed|cancelled)
      echo "Workbench $status: $(jq -r '.error.message // "no error message"' <<<"$status_json")" >&2
      exit 1 ;;
  esac
  sleep 5
done
[ "$status" = ready ] || { echo "Workbench not ready in time: $status" >&2; exit 1; }

# Apply the change, then EXPLAIN top queries
psql "$dsn" -v ON_ERROR_STOP=1 -f migrations/change.sql
psql "$dsn" -v ON_ERROR_STOP=1 -f ci/explain_top_queries.sql > plans.txt

# Fail on a broken invariant (example)
if grep -q "Seq Scan on orders" plans.txt; then echo "Plan regression"; exit 1; fi
```

In this example, `migrations/change.sql` contains your change, and `ci/explain_top_queries.sql` contains an `EXPLAIN` statement for each of your top queries. The last check fails the job if a plan includes a sequential scan on `orders`. Replace it with your own invariants. Each statement is limited to 30 seconds, so long migrations and index builds on large tables can fail. <!-- TODO(backend) -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/database_monitoring_workbench/in_datadog/#sql-editor
[2]: /database_monitoring/database_monitoring_workbench/in_datadog/#load-data
