---
title: Database Monitoring Workbench
description: Develop and test changes against an ephemeral, production-like PostgreSQL database built from the schema and statistics that Database Monitoring collects.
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
- link: "/database_monitoring/query_metrics/"
  tag: "Documentation"
  text: "Query Metrics"
- link: "/database_monitoring/bits_database_optimization/"
  tag: "Documentation"
  text: "Bits Database Optimization"
- link: "/mcp_server/"
  tag: "Documentation"
  text: "Datadog MCP Server"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

Database Monitoring Workbench is a temporary copy of a monitored PostgreSQL database's schema, with production-based statistics and planner settings. Workbench lets you test changes against real production-shaped schema, including production tables, indexes, row counts, and major version, without touching production data.

Datadog never copies or transmits the data in your tables. Workbench populates each instance with synthetic data generated from the column and table statistics that Database Monitoring collects. If you prefer, you can load your own data. Unlike cloning or copy-on-write, a Workbench never holds a copy of your production rows, so it doesn't need the data-access review that a copy of production usually does. For details, see [How Workbench builds a database without your data][11].

### Use Workbench in Datadog

| Use | To |
| --- | --- |
| [The Workbench page][1] | Run SQL, compare plans, and test recommendations, migrations, partitioning, and replayed production traffic. |
| [Bits AI][2] | Describe what you want to test, and let Bits run the statements and explain the results. |

### Connect to Workbench

| Connect using | To |
| --- | --- |
| [MCP and coding agents][3] | Work in a Workbench from Claude Code, Cursor, or any MCP client. |
| [The API][4] | Create, check, and delete Workbenches from scripts and CI jobs, and run statements without a database client. |
| [A PostgreSQL client][12] | Connect with `psql`, a GUI, or your ORM's test harness, using the Workbench's connection string. |

## Requirements

- A PostgreSQL 12-18 database monitored by [Database Monitoring][5].
- [Schema collection][6] enabled for the specific logical database, not only the instance.
- The Database Monitoring Read (`dbm_read`) and Datadog `built_in_features` permissions. See [Role-based access control][7] for how to manage permissions.
- Workbench enabled for your organization. To request access, use the [preview form][13].
- To use the Bits tabs in Workbench, [Bits Chat][8] and DBM AI enabled for your organization.

## Start a Workbench

To open Workbench, go to **Database Monitoring > Workbench**, or click **Workbench** on a query's page.

1. Select a PostgreSQL instance and a logical database.
1. Optionally, check **Monitor this Workbench** to see its metrics in Database Monitoring while you work.
1. Click **Start New Workbench**. Building takes a minute or two, and the page shows each build step, such as **Reading database schema** and **Building schema and data**.

When the Workbench is live, a timer shows how much of its 60 minutes is left. <!-- TODO(backend): confirm the default --> To start a chat that already knows the Workbench schema, click **Use Workbench in Bits**.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/new_workbench_then_bits_flow.mp4" alt="Starting a Workbench, waiting for it to build, and opening it in Bits, which suggests what to try" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/start.png" alt="The Workbench start bar, with the instance and database selectors, the Monitor this Workbench checkbox, and the Start New Workbench button" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/building.png" alt="The Workbench start bar showing build progress" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/ready.png" alt="A live Workbench, with a timer showing how much of its 60 minutes is left" style="width:100%;" */>}} -->

### Work in several Workbenches at once

Each tab is its own Workbench, so you can compare two changes side by side. You can start a second Workbench while the first stays live.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/two_tabs_both_live.png" alt="Two Workbenches live in two tabs" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/two_tabs_second_building.png" alt="A second Workbench building in a new tab while the first stays live" style="width:100%;" */>}} -->

To open a Workbench that an agent or a CI job started, see [Open a Workbench by ID][9].

## See what the Workbench copied

**Setup** shows how the Workbench matches production: row counts and sizes per table, the planner settings that differ, and the extensions. Row counts come from production statistics, so the Workbench's plans match production's even with less data.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/setup_overview_monitored.png" alt="The Setup page overview for a monitored Workbench, with connection details blurred" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/setup_production_match.png" alt="Rows per table in the Workbench next to production" style="width:100%;" >}}

{{< img src="database_monitoring/database_monitoring_workbench/setup_planner_settings.png" alt="Planner settings, with the ones that differ from production called out" style="width:100%;" >}}

## Experiment with data model changes

Splitting a table, changing a column type, or adding a foreign key can break queries, block reads and writes, or fail against production data, and most of these changes are hard to undo. A Workbench gives you your real schema to experiment on. Try the change, run your joins and queries against it, follow the foreign keys, and see which tables are large and which are lookup tables. If something breaks, delete the Workbench and start another one.

With the default synthetic data, the Workbench does not contain any customer data, so it doesn't need the data-access review that a copy of production usually does.

## How Workbench compares to production

Workbench answers questions about schema, query plans, and relative cost. It does not reproduce production hardware, data, or every schema object.

- **Workbench runs on smaller hardware than production.** Compare plan shape, row estimates, index usage, and before-and-after results, not absolute timings such as "this query takes 40ms." **Optimizations**, **Migration Test**, and **Replay** compare plans, plan cost, and latency against production for you. To benchmark a rewrite or index, use [Bits Database Optimization][10].
- **Generated data is approximate.** By default, Workbench generates rows from collected statistics. Skew, column correlation, and value distributions can differ, which can change plans that depend on them. Loading your own data avoids this.
- **Some indexes and foreign keys may be missing.** Workbench may skip an index or foreign key, or drop an expression that calls an unavailable function.
- **Workbench rebuilds tables, columns, indexes, and foreign keys.** Views, functions, triggers, roles, and grants are not rebuilt, so test changes that depend on them elsewhere.
- **Generated data is capped at 2,000,000 rows per table**, so larger tables that exceed this cap have fewer rows than production. Row estimates in plans reflect the Workbench's tables. <!-- TODO(backend) -->
- **Statements are limited to 30 seconds.** Index builds and migrations on large tables can exceed the limit. <!-- TODO(backend) -->
- **Schemas over <N> tables are not fully built.** <!-- TODO(backend): the number and what happens to the rest -->
- **Helper schemas can appear.** `workbench_tools` and `workbench_meta` can appear in a Workbench. The app and Bits add them when you use some features, and they aren't part of your database.
- **Workbenches are temporary.** A Workbench expires 60 minutes after it's created, so start a new one when you need it again. <!-- TODO(backend): confirm the default -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /database_monitoring/database_monitoring_workbench/in_datadog/
[2]: /database_monitoring/database_monitoring_workbench/bits_ai/
[3]: /database_monitoring/database_monitoring_workbench/mcp/
[4]: /database_monitoring/database_monitoring_workbench/api/
[5]: /database_monitoring/
[6]: /database_monitoring/schema_explorer/
[7]: /account_management/rbac/permissions/
[8]: /bits_ai/bits_chat/
[9]: /database_monitoring/database_monitoring_workbench/mcp/#open-a-workbench-by-id
[10]: /database_monitoring/bits_database_optimization/
[11]: /database_monitoring/database_monitoring_workbench/data_and_privacy/
[12]: /database_monitoring/database_monitoring_workbench/api/#connect-with-a-postgresql-client
[13]: https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118
