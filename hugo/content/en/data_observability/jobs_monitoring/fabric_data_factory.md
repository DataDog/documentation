---
title: Jobs Monitoring for Microsoft Fabric Data Factory
description: "Monitor the runs, activities, and lineage of Microsoft Fabric Data Factory pipelines with Datadog Data Observability: Jobs Monitoring."
further_reading:
  - link: '/data_observability/quality_monitoring/guides/microsoft_fabric/'
    tag: 'Documentation'
    text: 'Set up Data Observability for Microsoft Fabric'
  - link: '/data_observability/jobs_monitoring/fabric_spark/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Microsoft Fabric Spark'
  - link: '/data_observability/jobs_monitoring/azure_data_factory/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Azure Data Factory'
  - link: '/data_observability/lineage/'
    tag: 'Documentation'
    text: 'Data Observability: Lineage'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Jobs Monitoring for Microsoft Fabric Data Factory is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

[Data Observability: Jobs Monitoring][1] gives visibility into the performance and reliability of your Microsoft Fabric Data Factory pipelines. Each pipeline run appears as a job run with its activities broken out, along with the error message for failed runs.

Datadog also derives lineage from each pipeline's definition, connecting the pipeline to the Lakehouse and Warehouse tables it reads and writes.

## Setup

1. Follow [Set up Data Observability for Microsoft Fabric][2] to give the Datadog Azure integration's app registration the Contributor role on your workspaces and configure Microsoft Fabric in Datadog.
2. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on {{< ui >}}Collect pipeline runs{{< /ui >}}.
3. Optionally, add [filters][3] to limit which workspaces Datadog collects pipeline runs from. Pipelines have no filters of their own: Datadog collects them from every workspace that a `<WORKSPACE_ID>/<ITEM_NAME>` or `<WORKSPACE_ID>/*` filter names. A filter with only an item name, such as `SalesWarehouse`, selects every workspace.
4. Click {{< ui >}}Save{{< /ui >}}.

To see the Spark runs that notebook activities start, also turn on {{< ui >}}Collect Spark job runs{{< /ui >}}. See [Jobs Monitoring for Microsoft Fabric Spark][4].

### Grant access to shared connections

Copy activities can reach their source or destination through a shared cloud connection, created under {{< ui >}}Manage connections and gateways{{< /ui >}} in Fabric. Fabric connections don't inherit workspace roles, so to show these sources and destinations in lineage, give the app registration the User role on each shared connection that your pipelines use:

1. In Fabric, click {{< ui >}}Settings{{< /ui >}} (gear icon) > {{< ui >}}Manage connections and gateways{{< /ui >}}.
2. On the {{< ui >}}Connections{{< /ui >}} tab, select the connection, then click {{< ui >}}Manage users{{< /ui >}}.
3. Enter the name of the app registration that the Datadog Azure integration uses, select {{< ui >}}User{{< /ui >}}, and click {{< ui >}}Share{{< /ui >}}.

To assign the role with the Fabric REST API, call [Add Connection Role Assignment][9] for each connection, with the object ID of the app registration's service principal:

```http
POST https://api.fabric.microsoft.com/v1/connections/<CONNECTION_ID>/roleAssignments

{
  "principal": {
    "id": "<SERVICE_PRINCIPAL_OBJECT_ID>",
    "type": "ServicePrincipal"
  },
  "role": "User"
}
```

Datadog reads only each connection's type, server, and database. It never reads or stores the connection's credentials. Connections defined inside a pipeline don't need a role assignment.

## What Datadog collects

Datadog collects new pipeline runs every few minutes, including runs from up to 18 hours before you turn on collection. For each pipeline run, Datadog reports:

- The run's status, start time, end time, and duration.
- What started the run: a schedule, a user, or another pipeline.
- The error message for failed runs.
- Each activity run, with its name, type, status, duration, time spent queued, and error message.
- An `env` tag set to the name of the workspace, and a `workspace_id` tag.

Datadog doesn't collect activity inputs and outputs, such as queries and parameter values.

### Activities that start other runs

Some activities start another run. Datadog links the activity to that run:

| Activity | Linked run |
|---|---|
| Invoke pipeline, including pipelines in other workspaces | The child pipeline's run. Each child pipeline run also appears as a run of its own pipeline. |
| Notebook | The notebook's Spark run, when {{< ui >}}Collect Spark job runs{{< /ui >}} is on. |
| Dataflow | The dataflow refresh. |
| Semantic model refresh | The refreshed semantic model, which also appears downstream of the pipeline in lineage. |

## Lineage

Datadog reads each pipeline's definition to find the Lakehouse and Warehouse tables its activities read and write, including activities inside containers such as ForEach, If Condition, Switch, and Until. Datadog refreshes the definition regularly and when a run includes an activity it hasn't seen.

Reading a pipeline's definition requires the Contributor role on its workspace. Pipelines that Datadog can't read the definition of still report runs, without lineage.

For Copy activities that use a [shared cloud connection](#grant-access-to-shared-connections), Datadog also reads the connection to find its server and database. Lineage then shows the connection's source or destination, such as an Azure SQL database upstream of the Lakehouse table that a Copy activity loads. Datadog resolves shared connections of these types:

- SQL Server and Azure SQL Database
- Fabric Lakehouse
- Fabric Warehouse and SQL analytics endpoint
- Azure Data Lake Storage and Azure Blob Storage

To see the lineage for a pipeline, open [Lineage][5] and anchor on the pipeline. The graph shows the tables the pipeline reads upstream and the tables it writes downstream. Tables in Lakehouses and Warehouses that Datadog monitors show their metadata and monitors in the graph. See [Microsoft Fabric Lakehouse][6] and [Microsoft Fabric Warehouse][7].

{{< img src="data_observability/fabric/data_obs_fabric_pipeline_lineage.png" alt="The Lineage graph anchored on a Fabric Data Factory pipeline, with the tables it reads on the left and the tables it writes on the right." style="width:100%;" >}}

## Validate

Open [Data Observability: Jobs Monitoring][1] and select the {{< ui >}}Fabric{{< /ui >}} technology. Your pipelines appear with their run counts, failure rates, and durations, tagged with the name of their workspace.

{{< img src="data_observability/fabric/data_obs_fabric_jobs_list.png" alt="Data Observability Jobs Monitoring filtered to the Fabric technology, listing pipelines with their last status, last duration, run count, and failure rate." style="width:100%;" >}}

Click a pipeline to open its page. The {{< ui >}}Pipeline Runs{{< /ui >}} tab lists each run with its status, start time, duration, trigger, and error. Expand a run to see its activities, or click a run to open its trace, which shows the pipeline run with each of its activities nested underneath.

{{< img src="data_observability/fabric/data_obs_fabric_pipeline_runs.png" alt="The Pipeline Runs tab of a Fabric pipeline, with one run expanded to show its activities." style="width:100%;" >}}

## Troubleshooting

For authentication errors, missing workspaces, and throttling, see [Troubleshooting][8] in the Fabric setup guide.

### No pipeline runs appear

- Check that {{< ui >}}Collect pipeline runs{{< /ui >}} is on.
- Check that the pipeline's workspace matches a filter, or that the filters are empty.
- If the sync history reports `Could not collect pipeline runs in workspace <WORKSPACE_ID>`, check that the app registration has the Contributor role on that workspace.

### Runs appear without lineage

If the Microsoft Fabric account card reports `Runs are collected without lineage for <N> pipelines`, Datadog can't read those pipelines' definitions. Give the app registration the Contributor role on their workspaces.

If a Copy activity's source or destination is missing from lineage and uses a shared cloud connection, check that the app registration has the User role on that connection. See [Grant access to shared connections](#grant-access-to-shared-connections). The Microsoft Fabric account card shows a warning with the IDs of the connections Datadog can't read. Fabric doesn't return connection names to identities without access, so find each ID under {{< ui >}}Manage connections and gateways{{< /ui >}}.

Pipelines whose activities don't read or write tables or files that Datadog can identify appear as job runs without lineage.

### Older runs are missing

Fabric keeps a limited number of recent runs for each pipeline. Datadog collects runs from up to 18 hours before you turn on collection, but runs that Fabric no longer lists can't be collected.

## Limitations

- For shared cloud connections, Datadog derives lineage from Copy activities only. Script and Stored procedure activities that use a shared connection appear without lineage.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /data_observability/quality_monitoring/guides/microsoft_fabric/
[3]: /data_observability/quality_monitoring/guides/microsoft_fabric/#filter-what-datadog-monitors
[4]: /data_observability/jobs_monitoring/fabric_spark/
[5]: /data_observability/lineage/
[6]: /data_observability/quality_monitoring/data_lakes/fabric_lakehouse/
[7]: /data_observability/quality_monitoring/data_warehouses/fabric/
[8]: /data_observability/quality_monitoring/guides/microsoft_fabric/#troubleshooting
[9]: https://learn.microsoft.com/rest/api/fabric/core/connections/add-connection-role-assignment
