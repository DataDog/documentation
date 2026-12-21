---
title: Use Workbench from MCP and Coding Agents
description: Create and work in a Database Monitoring Workbench from Claude Code, Cursor, or any MCP client through the Datadog MCP server.
further_reading:
- link: "/database_monitoring/database_monitoring_workbench/"
  tag: "Documentation"
  text: "Database Monitoring Workbench"
- link: "/mcp_server/"
  tag: "Documentation"
  text: "Datadog MCP Server"
- link: "/mcp_server/setup/"
  tag: "Documentation"
  text: "Set up the Datadog MCP Server"
---

{{< callout url="https://app.datadoghq.com/forms/share/45a8d961134a872c7118d345cff413cfd3d88bc1f1558f76bb5067a85ae43118" btn_hidden="false" header="Join the Preview!" >}}
Database Monitoring Workbench is in preview. Use this form to request access.
{{< /callout >}}

## Overview

The [Datadog MCP server][1] exposes Workbench as tools, so Claude Code, Cursor, or any MCP client can create a Workbench and run statements in it. To add the MCP server to your agent, see [Set up the Datadog MCP server][2].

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
      <td>Builds a Workbench from a monitored database and waits for it to be ready.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_workbench</code></td>
      <td>Checks whether a Workbench is ready.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>run_datadog_database_workbench_query</code></td>
      <td>Runs one statement in a Workbench and returns the result, or the plan for an <code>EXPLAIN</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>delete_datadog_database_workbench</code></td>
      <td>Deletes a Workbench, revoking its connection string and releasing its compute.</td>
    </tr>
  </tbody>
</table>

After the agent creates a Workbench, it can read your schema, run statements, read query plans, add an index, and read the plan again. It works against your real schema, indexes, and row counts.

{{< img src="database_monitoring/database_monitoring_workbench/workbench_mcp_index_demo.mp4" alt="A coding agent creates a Workbench through the Datadog MCP server, loads production row counts, adds an index that turns a sequential scan into an index scan, and deletes the Workbench" video="true" >}}

## Hand a statement to an agent

In the SQL Editor, click **Copy for Agent** to copy a prompt for a coding agent. The prompt names the Workbench and the tools to use. Paste it into the agent, which checks that the Workbench is ready and then runs each statement.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/copy_for_agent_menu.png" alt="The Copy for Agent button and its menu in the SQL Editor" style="width:100%;" */>}} -->

The copied prompt looks like this:

{{< code-block lang="text" >}}
Run this query in Datadog Database Monitoring Workbench `<WORKBENCH_ID>` (instance `<DATABASE_INSTANCE>`, database `<DATABASE_NAME>`).

Check it is ready with `get_datadog_database_workbench`, then run each statement with `run_datadog_database_workbench_query` and `workbench_id` `<WORKBENCH_ID>`, one statement per call. Don't create or delete a Workbench.

Run this statement:

SELECT *
FROM public.inventory_items
LIMIT 100;

Report each result, or the plan for an EXPLAIN.
{{< /code-block >}}

## Open a Workbench by ID

An agent or a CI job can start a Workbench and give you its ID. To see what it did, open the Workbench in Datadog: click the arrow next to **Start New Workbench** and select **Open a Workbench by id**, or add `?workbench=<WORKBENCH_ID>` to the Workbench page's URL.

<!-- TODO(media): re-capture without internal details. {{</* img src="database_monitoring/database_monitoring_workbench/start_menu_open_by_id.png" alt="The Open a Workbench by id option in the Start New Workbench menu" style="width:100%;" */>}} -->

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /mcp_server/
[2]: /mcp_server/setup/
