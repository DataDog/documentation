---
title: Use Workbench with Bits AI
description: Describe what to test in a Database Monitoring Workbench, and let Bits AI run the statements and explain the results.
further_reading:
- link: "/database_monitoring/database_monitoring_workbench/"
  tag: "Documentation"
  text: "Database Monitoring Workbench"
- link: "/database_monitoring/database_monitoring_workbench/in_datadog/"
  tag: "Documentation"
  text: "Use Workbench in Datadog"
- link: "/bits_ai/bits_chat/"
  tag: "Documentation"
  text: "Bits Chat"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

Every Workbench page has a **With Bits** tab, with suggestions built from your schema. Bits gets the Workbench's connection, tables, and busiest queries, and runs statements in the Workbench. Bits asks for confirmation before it runs each statement, unless you turn on **Auto-approve**.

You can work with Bits in the side panel, or continue on the full Bits page.

To use Bits in Workbench, [Bits Chat][1] and DBM AI must be enabled for your organization.

## Start in Bits

Click **Use Workbench in Bits**, next to **View instance**, to open a chat that knows the Workbench, its tables, and the page you're on. Bits suggests changes and optimizations to try. Before each statement, click **Accept** or **Reject**.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_fullscreen_start_flow.mp4" alt="Starting Bits from a Workbench and continuing on the full Bits page" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/use_workbench_in_bits.png" alt="Bits' first message about a Workbench, with suggestions" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/use_workbench_in_bits_pending.png" alt="Bits asking before it runs a statement, with Accept and Reject buttons" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/use_workbench_in_bits_answer.png" alt="A finished Bits answer in the side panel" style="width:100%;" */>}} -->

## Run a query in Bits

In the SQL Editor, click **Run in Bits** to send the current statement to Bits, which runs it and explains the result.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/run_in_bits.png" alt="The Run in Bits button in the SQL Editor" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/run_in_bits_answer.png" alt="Bits' answer next to the query in the SQL Editor" style="width:100%;" */>}} -->

## Optimize with Bits

Bits tests Database Monitoring's recommendations, or finds its own, and reports the plan, buffers, and time before and after. When it finds an improvement, it gives you the `CREATE INDEX` statement to run in production.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_optimize_flow.mp4" alt="Asking Bits for the index that helps most" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_optimize_answer.png" alt="Bits' answer, with the index it tested" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/bits_fullpage_tune_answer.png" alt="Bits' before and after results on the full Bits page, with the CREATE INDEX statement to run in production" style="width:100%;" >}}

## Replay with Bits

Bits replays the top queries, compares them with production, and uses the plans to explain the biggest gaps. For example, ask "Which queries are slower here than in production, and why?" or "Which single index would help this workload most?"

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_replay_flow.mp4" alt="Asking Bits which queries are slower in the Workbench than in production, and why" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_replay_fullscreen_flow.mp4" alt="Asking Bits which single index would help the workload most, on the full Bits page" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_replay_answer.png" alt="Bits' replay answer in the side panel" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/bits_replay_fullscreen_answer.png" alt="Bits explaining, query by query, why the Workbench plans differ from production" style="width:100%;" >}}

## Test a migration with Bits

Bits writes the migration and its rollback, applies both, and compares the top queries' plans before the migration, after it, and after the rollback. Its suggestions name the table that the most top queries read.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/migration_with_bits_prompt.png" alt="Bits' migration suggestions, naming the table that the most top queries read" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_migration_flow.mp4" alt="Asking Bits to add a NOT NULL check without blocking writes" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_migration_fullscreen_flow.mp4" alt="Asking Bits to add the index the table needs most, built concurrently" video="true" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/bits_migration_fullscreen_answer.png" alt="Plan costs for each query before the migration, after it, and after the rollback, with why some changed" style="width:100%;" >}}

## Load data with Bits

Describe the data you want in words. Bits generates it in the Workbench, keeping keys and foreign keys intact, and never copies production data. Its suggestions name a real table and its columns.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/load_data_with_bits_prompt.png" alt="Bits' load data suggestions, naming a real table and its columns" style="width:100%;" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_load_data_flow.mp4" alt="Asking Bits to skew one value to hold half of the rows" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_load_data_fullscreen_flow.mp4" alt="Asking Bits to add 50,000 shipments over 6 months, most of them in the last month" video="true" */>}} -->

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/bits_load_data_answer.png" alt="The data distribution before and after Bits loaded data" style="width:100%;" */>}} -->

{{< img src="database_monitoring/database_monitoring_workbench/bits_load_data_fullscreen_answer.png" alt="What Bits ran, the row counts, and checks on the new rows" style="width:100%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_chat/
