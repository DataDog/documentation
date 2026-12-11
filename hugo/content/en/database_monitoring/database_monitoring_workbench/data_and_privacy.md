---
title: How Workbench Builds a Database Without Your Data
description: Database Monitoring Workbench builds a production-like PostgreSQL database from schema and statistics, without copying, cloning, or snapshotting the rows in your tables.
further_reading:
- link: "/database_monitoring/database_monitoring_workbench/"
  tag: "Documentation"
  text: "Database Monitoring Workbench"
- link: "/database_monitoring/data_collected/"
  tag: "Documentation"
  text: "Data collected by Database Monitoring"
- link: "/database_monitoring/schema_explorer/"
  tag: "Documentation"
  text: "Schema Explorer"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

A Workbench never contains a copy of the rows in your tables. Workbench builds each one from metadata that Database Monitoring already collects about your database: its schema, its statistics, its planner settings, and its busiest queries. It then fills the tables with synthetic rows generated from those statistics.

Because no production rows are copied, you can share a Workbench with any developer who has access to Workbench, and it doesn't need the data-access review that a copy of production usually does.

## What Workbench uses

Workbench uses only data that Database Monitoring collects for your monitored database:

| Input | Where it comes from | What Workbench does with it |
| --- | --- | --- |
| Schema | [Schema collection][1] | Creates the tables, columns, types, primary keys, indexes, foreign keys, and partitions. |
| Table statistics | Database Monitoring | Sets each table's row count and size, so the planner sees production's table sizes. |
| Column statistics | Database Monitoring | Shapes the generated values, such as the share of nulls and the number of distinct values in each column. <!-- TODO(backend): list the column statistics used, and whether any value-bearing statistics (pg_stats most_common_vals or histogram_bounds) are used --> |
| Planner settings | Database Monitoring | Matches the settings that affect plans, such as `random_page_cost` and `work_mem`. **Setup** shows any that differ. |
| PostgreSQL version and extensions | Database Monitoring | Builds the Workbench on the same major version, with the same extensions. |
| Workload | [Query metrics][2] | Finds production's busiest queries for **Top queries**, **Migration Test**, and **Replay**. These queries are normalized, with their parameters [obfuscated][3]. |

## What Workbench doesn't use

- **Rows from your tables.** Workbench doesn't read, sample, or export the rows in your tables.
- **Snapshots, backups, or replicas.** Workbench doesn't restore a backup or a snapshot, and doesn't replicate from your database.
- **Storage-level clones.** Workbench doesn't clone or branch your database's storage, so it doesn't use copy-on-write.
- **A connection to your database.** Workbench is built from data in Datadog, not from a new connection to your production database. <!-- TODO(backend): confirm that the build never connects to the monitored database -->

## How a Workbench is built

When you start a Workbench, the build runs through these steps. The API's `phase` field reports each one.

1. **Read the telemetry** (`telemetry_extraction`): Workbench reads the schema, statistics, and settings that Database Monitoring collected for the database.
1. **Plan the data** (`population_planning`): Workbench works out how many rows to generate for each table, and what their values should look like.
1. **Find the workload** (`workload_discovery`): Workbench finds production's busiest queries.
1. **Start PostgreSQL** (`claiming_sandbox`, `initializing_postgres`): Workbench starts a new, isolated PostgreSQL instance on the same major version.
1. **Build the schema and data** (`building_schema`): Workbench creates the schema, generates the rows, and runs `ANALYZE`.

Generated rows keep your keys and foreign keys intact, so joins between tables work. Row counts come from production's statistics, so the Workbench's plans match production's even though it holds less data. <!-- TODO(backend): confirm the build steps -->

## How Workbench differs from cloning and copy-on-write

Database cloning and copy-on-write branching give you a full copy of production, including every row. Workbench builds a database with production's shape and none of its rows.

| | Cloning or copy-on-write | Workbench |
| --- | --- | --- |
| Customer data | A copy of every production row. | None. All rows are synthetic. |
| Privacy and compliance | The copy inherits production's data handling rules, so access usually needs a review. | No customer data, so it doesn't inherit production's data handling rules. |
| Who can use it | Usually limited to people cleared for production data. | Anyone with access to Workbench. See [Requirements][8]. |
| Start time | Grows with the size of the database. | A minute or two, whatever the size of the database. |
| Production impact | Some approaches read from production storage or replicas. | None. Workbench is built from data already in Datadog. |
| Fidelity | Exact data and distributions. | Same schema, statistics, and planner settings, with approximate value distributions. |

Because the data is generated, value distributions can differ from production, and plans that depend on skew or correlation between columns can change. For details, see [How Workbench compares to production][4].

## Your own data

A Workbench contains only synthetic data unless you add your own:

- **Load data in Datadog:** [**Load data**][5] loads rows from a CSV file. With **Anonymize before loading**, values are replaced in your browser, and only the anonymized rows are sent.
- **Load data with a client:** Create the Workbench with `"populate": false`, then [load rows with any PostgreSQL client][6].
- **Load data with Bits:** Bits [generates data][7] from a description, and doesn't copy production data.

Data that you load stays in that Workbench, and is discarded when the Workbench expires or is deleted.

## What still reaches Datadog

Workbench does not collect any new data on its own, but uses data that Database Monitoring already sends to Datadog. Database Monitoring obfuscates query parameters, but doesn't obfuscate schema object names, such as table, column, and index names. If your schema names contain sensitive information, see [Data collected by Database Monitoring][3].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/schema_explorer/
[2]: /database_monitoring/query_metrics/
[3]: /database_monitoring/data_collected/
[4]: /database_monitoring/database_monitoring_workbench/#how-workbench-compares-to-production
[5]: /database_monitoring/database_monitoring_workbench/in_datadog/#load-data
[6]: /database_monitoring/database_monitoring_workbench/api/#connect-with-a-postgresql-client
[7]: /database_monitoring/database_monitoring_workbench/bits_ai/#load-data-with-bits
[8]: /database_monitoring/database_monitoring_workbench/#requirements
