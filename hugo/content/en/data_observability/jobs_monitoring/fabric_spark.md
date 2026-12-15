---
title: Jobs Monitoring for Microsoft Fabric Spark
description: "Monitor runs of Microsoft Fabric notebooks and Spark Job Definitions, and send their lineage to Datadog with OpenLineage."
further_reading:
  - link: '/data_observability/quality_monitoring/guides/microsoft_fabric/'
    tag: 'Documentation'
    text: 'Set up Data Observability for Microsoft Fabric'
  - link: '/data_observability/jobs_monitoring/fabric_data_factory/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Microsoft Fabric Data Factory'
  - link: '/data_observability/quality_monitoring/data_lakes/fabric_lakehouse/'
    tag: 'Documentation'
    text: 'Microsoft Fabric Lakehouse'
  - link: '/data_observability/lineage/'
    tag: 'Documentation'
    text: 'Data Observability: Lineage'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Jobs Monitoring for Microsoft Fabric Spark is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

[Data Observability: Jobs Monitoring][1] gives visibility into the performance and reliability of your Microsoft Fabric notebooks and Spark Job Definitions:

- **Spark job runs**: Datadog collects each run's status, duration, and failure reason from Fabric. This requires no change to your notebooks or Spark Job Definitions.
- **Lineage**: When you add [OpenLineage][2] to your Fabric Spark environment, each run also reports the tables and files it reads and writes, and the Spark jobs that ran inside it.

## Collect Spark job runs

1. Follow [Set up Data Observability for Microsoft Fabric][3] to give the Datadog Azure integration's app registration the Contributor role on your workspaces and configure Microsoft Fabric in Datadog.
2. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on {{< ui >}}Collect Spark job runs{{< /ui >}}.
3. Optionally, add [filters][4] to limit which workspaces Datadog collects runs from. Spark jobs have no filters of their own: Datadog collects them from every workspace that a `<WORKSPACE_ID>/<ITEM_NAME>` or `<WORKSPACE_ID>/*` filter names. A filter with only an item name, such as `SalesWarehouse`, selects every workspace.
4. Click {{< ui >}}Save{{< /ui >}}.

Datadog collects new runs every few minutes, including runs from up to an hour before you turn on collection. For each run of a notebook or Spark Job Definition, Datadog reports:

- The run's status, start time, end time, and duration, including the time it spent queued.
- How the run started, such as on a schedule, from a pipeline, or manually.
- The error for failed runs.
- An `env` tag set to the name of the workspace, and `workspace_id` and `item_type` tags.

Datadog also collects sessions and batches submitted through the Fabric Livy API. They appear as runs without a notebook or Spark Job Definition.

## Collect lineage with OpenLineage

To see the tables each run reads and writes, configure your notebooks and Spark Job Definitions to send OpenLineage events to Datadog. Datadog connects these events to the runs it collects from Fabric, so turn on [{{< ui >}}Collect Spark job runs{{< /ui >}}](#collect-spark-job-runs) first.

### Requirements

- OpenLineage Spark integration (`openlineage-spark`) version 1.56.0 or later. Earlier versions don't report which Fabric notebook or Spark Job Definition an event comes from.
- A Datadog API key. See [API and Application Keys][5].
- Permission to create or edit a [Fabric environment][6] in your workspace.

### Configure a Fabric environment

The steps depend on the Fabric runtime of your environment.

{{< tabs >}}
{{% tab "Runtime 2.0 (Spark 4)" %}}
Runtime 2.0 registers an OpenLineage listener, but turns it off by default and includes a version older than 1.56.0. Turn the listener on and load a newer version:

1. Download the `openlineage-spark_2.13` JAR, version 1.56.0 or later, from [Maven Central][1].
2. In Fabric, open the environment that your notebooks and Spark Job Definitions use, or create one.
3. Under {{< ui >}}Libraries{{< /ui >}} > {{< ui >}}Custom{{< /ui >}}, click {{< ui >}}Upload{{< /ui >}} and select the JAR.
4. Under {{< ui >}}Spark compute{{< /ui >}} > {{< ui >}}Spark properties{{< /ui >}}, add the following properties:

   | Property | Value |
   |---|---|
   | `spark.driver.userClassPathFirst` | `true` |
   | `spark.openlineage.disabled` | `false` |
   | `spark.openlineage.transport.type` | `http` |
   | `spark.openlineage.transport.url` | `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}} |
   | `spark.openlineage.transport.auth.type` | `api_key` |
   | `spark.openlineage.transport.auth.apiKey` | `<DATADOG_API_KEY>` |
   | `spark.redaction.regex` | `(?i)secret\|password\|token\|access[.]key\|apikey` |

   Replace `<DATADOG_API_KEY>` with your Datadog API key. `spark.driver.userClassPathFirst` makes Spark load the JAR you uploaded instead of the version built into the runtime.

   {{< img src="data_observability/fabric/data_obs_fabric_environment_spark_properties.png" alt="The Spark properties page of a Fabric environment, with OpenLineage properties set." style="width:100%;" >}}

5. Click {{< ui >}}Save{{< /ui >}}, then click {{< ui >}}Publish{{< /ui >}}.
6. Attach the environment to your notebooks and Spark Job Definitions, or set it as the workspace default environment under {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Data Engineering/Science{{< /ui >}} > {{< ui >}}Spark settings{{< /ui >}} > {{< ui >}}Environment{{< /ui >}}.

[1]: https://central.sonatype.com/artifact/io.openlineage/openlineage-spark_2.13
{{% /tab %}}
{{% tab "Runtime 1.3 (Spark 3.5)" %}}
Runtime 1.3 includes OpenLineage 1.26.0, but doesn't register its listener. Register the listener and load a newer version:

1. Download the `openlineage-spark_2.12` JAR, version 1.56.0 or later, from [Maven Central][1].
2. In Fabric, open the environment that your notebooks and Spark Job Definitions use, or create one.
3. Under {{< ui >}}Libraries{{< /ui >}} > {{< ui >}}Custom{{< /ui >}}, click {{< ui >}}Upload{{< /ui >}} and select the JAR.
4. Under {{< ui >}}Spark compute{{< /ui >}} > {{< ui >}}Spark properties{{< /ui >}}, add the following properties:

   | Property | Value |
   |---|---|
   | `spark.extraListeners` | `io.openlineage.spark.agent.OpenLineageSparkListener` |
   | `spark.driver.userClassPathFirst` | `true` |
   | `spark.openlineage.transport.type` | `http` |
   | `spark.openlineage.transport.url` | `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}} |
   | `spark.openlineage.transport.auth.type` | `api_key` |
   | `spark.openlineage.transport.auth.apiKey` | `<DATADOG_API_KEY>` |
   | `spark.redaction.regex` | `(?i)secret\|password\|token\|access[.]key\|apikey` |

   Replace `<DATADOG_API_KEY>` with your Datadog API key. `spark.driver.userClassPathFirst` makes Spark load the JAR you uploaded instead of the version built into the runtime.

5. Click {{< ui >}}Save{{< /ui >}}, then click {{< ui >}}Publish{{< /ui >}}.
6. Attach the environment to your notebooks and Spark Job Definitions, or set it as the workspace default environment under {{< ui >}}Workspace settings{{< /ui >}} > {{< ui >}}Data Engineering/Science{{< /ui >}} > {{< ui >}}Spark settings{{< /ui >}} > {{< ui >}}Environment{{< /ui >}}.

[1]: https://central.sonatype.com/artifact/io.openlineage/openlineage-spark_2.12
{{% /tab %}}
{{< /tabs >}}

New sessions that use the environment send OpenLineage events to Datadog. Sessions that were already running when you published don't.

<div class="alert alert-warning">Users who can view the environment can read its Spark properties, including the API key. Share the environment only with users who should have access to the key.</div>

### What lineage shows

Datadog maps the datasets in OpenLineage events to your Fabric items:

- **Lakehouse tables** appear as the same tables the [Microsoft Fabric Lakehouse][8] integration catalogs.
- **Warehouse tables** that Spark reads or writes with the Fabric Spark connector for Data Warehouse appear as the same tables the [Microsoft Fabric Warehouse][9] integration catalogs.
- **Files** in OneLake or Azure Data Lake Storage, such as files in a Lakehouse's `Files` folder, appear as storage paths.

To see the lineage for a notebook or Spark Job Definition, open [Lineage][10] and anchor on it.

{{< img src="data_observability/fabric/data_obs_fabric_spark_lineage.png" alt="The Lineage graph anchored on a Fabric notebook, with the Warehouse tables it reads on the left and the Lakehouse tables it writes on the right." style="width:100%;" >}}

## Validate

Open [Data Observability: Jobs Monitoring][1] and select the {{< ui >}}Fabric{{< /ui >}} technology. Your notebooks and Spark Job Definitions appear with their run counts, failure rates, and durations, tagged with the name of their workspace.

Click a notebook or Spark Job Definition, then click a run to open it. With OpenLineage configured, the run's flame graph shows `spark.application` and `spark.sql_job` spans nested under the Fabric run.

{{< img src="data_observability/fabric/data_obs_fabric_spark_trace.png" alt="Flame graph for a Fabric notebook run, with the Spark application span nested under the run and its Spark SQL job spans nested under the application." style="width:100%;" >}}

## Troubleshooting

For authentication errors, missing workspaces, and throttling, see [Troubleshooting][11] in the Fabric setup guide.

### No runs appear

- Check that {{< ui >}}Collect Spark job runs{{< /ui >}} is on.
- Check that the workspace matches a filter, or that the filters are empty.
- If the sync history reports `Could not collect Spark runs in workspace <WORKSPACE_ID>`, check that the app registration has the Contributor role on that workspace.

### Runs appear without lineage or Spark spans

- Check that the session started after you published the environment, and that the notebook or Spark Job Definition uses that environment.
- Check that the `openlineage-spark` version is 1.56.0 or later, and that `spark.driver.userClassPathFirst` is `true`. Without it, Spark loads the older version built into the Fabric runtime.
- Check that the environment has the property for its runtime: `spark.openlineage.disabled` set to `false` on Runtime 2.0, or `spark.extraListeners` on Runtime 1.3.
- Check that `spark.openlineage.transport.url` points to your Datadog site, and that the API key belongs to your Datadog organization.
- Check the Spark driver logs for errors from `io.openlineage`.

### Tables appear as storage paths

A Lakehouse or Warehouse table appears as a storage path instead of a table when Datadog can't tell which item it belongs to. Turn on monitoring for the [Lakehouse][8] or [Warehouse][9] so that Datadog knows the item.

## Limitations

- A notebook that another notebook runs, for example with `notebookutils.notebook.run`, reports its runs and lineage as part of the calling notebook.
- Runs submitted through the Fabric Livy API appear without a notebook or Spark Job Definition.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: https://openlineage.io/
[3]: /data_observability/quality_monitoring/guides/microsoft_fabric/
[4]: /data_observability/quality_monitoring/guides/microsoft_fabric/#filter-what-datadog-monitors
[5]: /account_management/api-app-keys/
[6]: https://learn.microsoft.com/fabric/data-engineering/create-and-use-environment
[8]: /data_observability/quality_monitoring/data_lakes/fabric_lakehouse/
[9]: /data_observability/quality_monitoring/data_warehouses/fabric/
[10]: /data_observability/lineage/
[11]: /data_observability/quality_monitoring/guides/microsoft_fabric/#troubleshooting
