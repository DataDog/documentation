---
title: Use Workbench in Datadog
description: Run SQL, compare plans, and test recommendations, migrations, partitioning, and replayed production traffic in a Database Monitoring Workbench.
further_reading:
- link: "/database_monitoring/database_monitoring_workbench/"
  tag: "Documentation"
  text: "Database Monitoring Workbench"
- link: "/database_monitoring/database_monitoring_workbench/bits_ai/"
  tag: "Documentation"
  text: "Use Workbench with Bits AI"
- link: "/database_monitoring/recommendations/"
  tag: "Documentation"
  text: "Recommendations"
- link: "/database_monitoring/query_metrics/"
  tag: "Documentation"
  text: "Query Metrics"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

Each page in the Workbench sidebar answers one question about a change. To start a Workbench, see [Start a Workbench][1].

| Group | Page | What it does |
| --- | --- | --- |
| Query | [**SQL Editor**](#sql-editor) | Run SQL and **Explain Plan** with autocomplete. The schema sidebar lists each table's columns and types, primary key, indexes, foreign keys, the tables that reference it, and its partitions. |
| Query | [**History**](#history) | The statements run in this Workbench, and plan comparisons between them. |
| Telemetry | **Performance Metrics** | For a monitored Workbench, the instance's performance graphs, and a Workbench dashboard you can create and edit. |
| Telemetry | **Setup** | How closely the Workbench matches production, the Agent configuration, and a planner settings experiment. For details, see [the overview][2]. |
| Test a change | [**Migration Test**](#migration-test) | Paste a migration and compare the busiest production queries' plans before and after it. |
| Test a change | [**Partitioning**](#partitioning) | Build a partitioned copy of a table and compare partitions read and plan cost for the queries on it. |
| Test a change | [**Optimizations**](#optimizations) | Test Database Monitoring's index and query recommendations, and compare the query's plan with production's. |
| Workload | [**Replay**](#replay) | Replay the busiest production queries and compare each query's latency with production's. |
| Data | [**Load data**](#load-data) | Load your own rows from a CSV file, or reshape the generated data. |
| Production | [**Top queries**](#top-queries) | The instance's production queries, ordered by total time, calls, or average duration, with **Test in Workbench**. |

Every page also has a Bits tab. See [Use Workbench with Bits AI][3].

## SQL Editor

Run one statement at a time, with up to 1,000 rows and 30 seconds per statement. <!-- TODO(backend): confirm the limits --> **Explain Plan** shows the plan that the Workbench's planner picks. Queries with Database Monitoring placeholders, such as `$1`, get generic plans.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/sql_editor_results.png" alt="A query and its results in the Workbench SQL Editor" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/sql_editor_explain_plan.png" alt="Explain Plan for the same query in the SQL Editor" style="width:100%;" */>}} -->

### Compare a query's plan before and after a change

Check a query's plan when you write it, before you open a pull request, or test a rewrite of a slow query that you found in Database Monitoring. Start the Workbench for the database the query runs on, then explain the query:

{{< code-block lang="sql" >}}
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders
WHERE customer_id = 42 AND created_at > '2026-01-01'
ORDER BY created_at DESC;
{{< /code-block >}}

If the plan shows `Sort -> Seq Scan on orders`, the query scans the whole table. Add a composite index, explain the query again, and confirm that the plan changes to an index scan:

{{< code-block lang="sql" >}}
CREATE INDEX idx_orders_customer_created ON orders (customer_id, created_at DESC);
{{< /code-block >}}

Then ship the index with the query, and bring the before and after plans to the pull request.

### Check which queries depend on an index

Dropping an unused index saves write throughput and storage, but dropping one that a query depends on can cause an incident. Dropping an index in a Workbench does not affect production.

1. Open [**Top queries**](#top-queries), or get your top queries from [Query Metrics][4].
1. Explain each query and save the plan.
1. Drop the index in the Workbench.
1. Explain each query again and compare the plans in [**History**](#history).

{{< code-block lang="sql" >}}
EXPLAIN SELECT id, total FROM orders WHERE status = 'pending' ORDER BY created_at;
--  Index Scan using idx_orders_status on orders  (cost=0.42..88.20 rows=312 width=20)

DROP INDEX idx_orders_status;

EXPLAIN SELECT id, total FROM orders WHERE status = 'pending' ORDER BY created_at;
--  Seq Scan on orders  (cost=0.00..14200.00 rows=312 width=20)
{{< /code-block >}}

A query whose plan falls back to a sequential scan depends on the index. Bring those plans to your review.

## History

**History** keeps every statement you ran in the Workbench. Pick two explains to compare their plans, such as a common value and a rare one, or the same query before and after `ANALYZE`.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/history_compare_flow.mp4" alt="Picking two explains in History and comparing their plans" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/history_compare_hot_vs_rare.png" alt="A plan comparison where a common value scans the table and a rare value uses the index" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/history_compare_before_after_analyze.png" alt="A plan comparison of the same query before and after ANALYZE" style="width:100%;" */>}} -->

## Top queries

**Top queries** lists production's busiest queries by total time, so you can explain them or test them in the Workbench.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/top_queries.png" alt="Production's top queries, with calls, total time, and share of time" style="width:100%;" */>}} -->

## Optimizations

**Optimizations** lists Database Monitoring's index and rewrite recommendations, ordered by time saved per day. To test one:

1. Open **Optimizations**, or click **Test in Workbench** on a query in [**Top queries**](#top-queries).
1. On a recommendation's card, click **Test in Workbench**. Workbench applies the index or rewrite, explains the query with several sets of parameter values (common values, rare values, values not in the table, and wide ranges), and then removes any index it added.
1. Compare the plan cost before and after for each set. **Compare with production** compares the Workbench plan with the plan production runs most.

For an index, Workbench also checks the production queries on that table, and lists them as **Faster reads**, **Slower writes**, and **Unaffected**. It also shows the table's existing indexes, and how the recommendation differs from them.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimization_test_flow.mp4" alt="Testing an index recommendation and opening its comparison" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimizations.png" alt="Recommendations on the Optimizations page, ordered by time saved per day" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimizations_index_test_results.png" alt="Index test results per parameter set, with plan cost before and after, and the verdict" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/optimizations_affected_queries_checked.png" alt="The production queries an index affects, checked in the Workbench" style="width:100%;" >}}

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimizations_existing_index_diff.png" alt="A table's existing indexes, and how the recommended index differs" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimizations_rewrite_comparison.png" alt="A query rewrite compared with the original query" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/optimizations_index_compare_production.png" alt="The plan with the recommended index next to the plan production runs" style="width:100%;" */>}} -->

## Migration test

Migration problems often depend on table size and concurrent traffic, so a local test database can miss them. For example:

- A `CREATE INDEX` that should have been `CREATE INDEX CONCURRENTLY`, and holds a write lock for the length of the build.
- An `ALTER` that takes a stronger lock than expected on a table that is never idle.

To test a migration:

1. Open **Migration Test** and choose how many of the busiest production queries to check, from 1 to 50.
1. Paste the migration and click **Apply change**. Workbench runs the migration one statement at a time.
1. Each query shows its plan cost before and after, with **Compare plans**. New sequential scans are flagged.

Each statement is limited to 30 seconds. <!-- TODO(backend) --> To see which locks a migration takes, run it from a [PostgreSQL client][5] and query `pg_locks` while the DDL runs.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/migration_test_flow.mp4" alt="Applying a migration and reviewing the change for each query" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/migration_test_results.png" alt="Migration Test results, with the plan cost change for each query and new sequential scans flagged" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/migration_test_plan_compare.png" alt="A query's plan before and after the migration" style="width:100%;" */>}} -->

## Partitioning

**Partitioning** tries a partitioning scheme on a copy of a table, so you can see which top queries read fewer partitions. Pick a table, a partition key, a method, and the number of partitions. Workbench shows the partitions read and the plan change for each query.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/partitioning_form.png" alt="The Partitioning form, with the table, partition key, method, and partition count" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/partitioning_results.png" alt="Partitions read for each query, and the plan change" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/partitioning_comparison.png" alt="A query's plan on the original table and on the partitioned table" style="width:100%;" >}}

## Replay

**Replay** runs production's busiest queries in the Workbench from your browser, weighted by their share of production calls, with common and rare values from the data. It compares each query's mean and p95 latency with production's.

Pick **Replay reads**, **Replay reads and writes**, or **Stress the busiest**, then a preset size, such as **Quick check**, or a custom size of up to 50 queries and 2,000 runs. Replays keep running if you leave the page. Each query has **Compare plans** and **Open in editor**. When the Workbench is monitored, **Performance Metrics** shows the replay's load.

Workbench hardware isn't production's, so compare the latency ratio between queries, not the absolute numbers.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/replay_running.mp4" alt="A replay running in the Workbench" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/replay_presets.png" alt="Replay options: reads, reads and writes, or the busiest queries, at three sizes" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/replay_results.png" alt="Time for each query in the Workbench next to production" style="width:100%;" >}}

{{< img src="database_monitoring/database_monitoring_workbench/replay_compare_plans_map.png" alt="The Workbench plan next to production's plan, shown as a map" style="width:100%;" >}}

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/performance_metrics.png" alt="The replay's load in Performance Metrics for a monitored Workbench" style="width:100%;" */>}} -->

## Load data

**Load data** loads your own rows, or reshapes the generated data. Each change shows its SQL before it runs, and ends with `ANALYZE`.

- **Load from file:** Load a CSV file into a table. Pick an **Existing table** and **Insert new rows**, **Update matching rows** (matched on the key columns you pick), or **Replace all rows** (in one statement, so a failure leaves the table as it was). Or, pick **New table** to create one shaped like the file. You can load up to 50,000 rows per file.
- **Change the generated data:** Skew a column toward one value, scale a table up, add nulls, or thin a table out, then see how plans change.

To keep personal data out of the Workbench, check **Anonymize before loading** and pick the columns. Values are replaced in your browser, so only the anonymized rows are sent. Each value keeps its shape and type: an email stays an email, a number keeps its digit count and stays within its integer type, a date moves by up to a year, and a UUID stays a UUID. Each distinct value gets one stand-in, so repeats, uniqueness, and joins between columns still hold.

To keep joins working across files, turn on **Match earlier uploads**. The same value then gets the same stand-in in every file you load into that Workbench. The key stays in your browser and can't be read.

**Replace all rows** isn't available when another table's foreign key deletes or resets rows in this one (`ON DELETE CASCADE`, `SET NULL`, or `SET DEFAULT`).

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_file_anonymize_flow.mp4" alt="Loading a CSV file into a new table with anonymization" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_file_anonymize_options.png" alt="Choosing the columns to anonymize and how" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_file_anonymized_rows.png" alt="The loaded rows, with names, emails, and phone numbers replaced" style="width:100%;" */>}} -->

### Skew a column

Skewing a column shows how a plan changes when one value holds most of the rows. Pick a template, the column, and the value. Workbench shows the rows, sizes, and most common values before and after.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_data_skew_form.png" alt="The skew form, with the template, column, and value" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_data_skew_applied.png" alt="Rows, sizes, and most common values before and after the skew" style="width:100%;" */>}} -->

After the skew, the common value gets a sequential scan, and a rare value still uses the index.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/skew_explain_hot_value.png" alt="After the skew, the plan for the common value uses a sequential scan" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/skew_explain_rare_value.png" alt="After the skew, the plan for a rare value still uses the index" style="width:100%;" */>}} -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/database_monitoring_workbench/#start-a-workbench
[2]: /database_monitoring/database_monitoring_workbench/#see-what-the-workbench-copied
[3]: /database_monitoring/database_monitoring_workbench/bits_ai/
[4]: /database_monitoring/query_metrics/
[5]: /database_monitoring/database_monitoring_workbench/api/#connect-with-a-postgresql-client
