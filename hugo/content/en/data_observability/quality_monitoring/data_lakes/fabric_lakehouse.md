---
title: Microsoft Fabric Lakehouse
description: "Connect Microsoft Fabric Lakehouse to Datadog Data Observability to monitor Delta table metadata, freshness, row counts, and data quality."
further_reading:
  - link: '/data_observability/microsoft_fabric/'
    tag: 'Documentation'
    text: 'Set up Data Observability for Microsoft Fabric'
  - link: '/data_observability/quality_monitoring/data_warehouses/fabric/'
    tag: 'Documentation'
    text: 'Microsoft Fabric Warehouse'
  - link: '/data_observability/jobs_monitoring/fabric_spark/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Microsoft Fabric Spark'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Microsoft Fabric Lakehouse is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

The Microsoft Fabric Lakehouse integration connects Datadog to the Delta tables in your Fabric Lakehouses. Use it to monitor table schemas, row counts, freshness, and column-level data quality, and to trace lineage from the Spark jobs and pipelines that write your tables.

Datadog reads Lakehouse metadata from OneLake. It lists each Lakehouse's schemas and tables, then reads each table's Delta transaction log to get its columns, row count, and last update time. Datadog doesn't read your data files to build the catalog. Monitors that need a query, such as column metrics, run on the Lakehouse's SQL analytics endpoint.

## Setup

1. Follow [Set up Data Observability for Microsoft Fabric][1] to give the Datadog Azure integration's app registration the Contributor role on your workspaces and configure Microsoft Fabric in Datadog. Make sure the {{< ui >}}Users can access data stored in OneLake with apps external to Fabric{{< /ui >}} tenant setting allows the app registration.
2. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on {{< ui >}}Monitor Fabric Lakehouses{{< /ui >}}.
3. Optionally, add [filters][2] to limit which Lakehouses Datadog monitors. For example, `<WORKSPACE_ID>/SalesLakehouse` matches only the `SalesLakehouse` Lakehouse in one workspace. A filter that names only a Warehouse doesn't select any Lakehouse.
4. Click {{< ui >}}Save{{< /ui >}}.

## What Datadog collects

Every hour, Datadog syncs the following from each Lakehouse:

- **Schemas**: For a Lakehouse with schemas enabled, each schema. For a Lakehouse without schemas, all tables appear in the `dbo` schema.
- **Tables**: Each Delta table under the Lakehouse's `Tables` folder.
- **Columns**: The table's top-level columns, with their Spark data type, such as `long`, `decimal(18,2)`, or `timestamp_ntz`, and nullability. A nested column, such as a `struct`, `array`, or `map`, appears as one column with its full type.
- **Row count**: The number of rows, computed from the file statistics in the Delta log, minus rows removed by deletion vectors.
- **Freshness**: The time of the most recent commit in the Delta log that changed the table's data.

Allow up to an hour for the first sync. If a sync can't read all your Lakehouses in one run, it continues with the remaining Lakehouses on the next run.

In the [Data Observability Catalog][3], Lakehouses and their tables appear under {{< ui >}}Microsoft Fabric{{< /ui >}} as {{< ui >}}Lakehouses{{< /ui >}} and {{< ui >}}Lakehouse tables{{< /ui >}}.

{{< img src="data_observability/fabric/TODO-catalog-lakehouse-tables.png" alt="The Data Observability Catalog filtered to Microsoft Fabric Lakehouse tables." style="width:100%;" >}}
<!-- TODO screenshot: Data Observability Catalog, Microsoft Fabric selected in the sidebar with "Lakehouse tables" chosen, showing the table list. -->

{{< img src="data_observability/fabric/TODO-lakehouse-table-page.png" alt="A Fabric Lakehouse table's page in the Data Observability Catalog, showing its type, columns, row count, and freshness." style="width:100%;" >}}
<!-- TODO screenshot: the entity page of one Lakehouse table, with the Type row reading "Lakehouse Table" and the row count and freshness values visible. -->

### Tables Datadog skips

Datadog doesn't catalog the following tables:

- Tables that are not Delta tables. The sync history reports how many were skipped.
- Files in the Lakehouse's `Files` folder.
- Backup copies that Fabric creates, named `<TABLE>_backup_<GUID>`.
- Tables in the `_mlv_system` schema, which holds bookkeeping tables for materialized lake views.
- The staging Lakehouses that Dataflow Gen2 creates.

When Datadog can't compute a table's row count or freshness from the Delta log, it leaves that value empty instead of reporting a wrong one. For example:

- The row count is empty when the Delta log has no file statistics or uses V2 checkpoints.
- The freshness is empty when the table's last data change is more than 20 commits older than its latest checkpoint, or when the commit files that record it were cleaned up.

## Monitor data quality

After the first sync completes, create a [Data Observability monitor][4] to alert on Lakehouse tables and columns. Depending on the monitor, Datadog uses either the values from the Delta log or a query on the Lakehouse's SQL analytics endpoint:

| Monitor | Source |
|---|---|
| Row count and freshness, without a filter, group by, or custom schedule | The hourly Delta log sync. These monitors don't run queries or use capacity compute. |
| Row count with a filter, group by, custom schedule, or source-to-target comparison | A count query on the SQL analytics endpoint. |
| Freshness with a filter, group by, or custom schedule | Not supported. Create a freshness monitor on a timestamp column instead. |
| Column metrics, such as nullness, uniqueness, and column freshness | A query on the SQL analytics endpoint. |
| Custom SQL, on a Lakehouse, schema, or table | Your query, on the SQL analytics endpoint. |

Row count and freshness monitors that use the Delta log update hourly, when the sync runs. Running one of these monitors on demand doesn't fetch a new value.

Column metrics work only on the column types that the SQL analytics endpoint exposes:

- Numeric: `long`, `bigint`, `int`, `integer`, `tinyint`, `smallint`, `double`, `float`, `real`, `decimal`, `numeric`
- Boolean: `boolean`
- Date and time: `date`, `timestamp`
- String and binary: `string`, `char`, `varchar`, `binary`

The SQL analytics endpoint doesn't expose columns of other types, such as `struct`, `array`, `map`, and `timestamp_ntz`, so Datadog doesn't compute column metrics for them.

Queries on the SQL analytics endpoint use compute on the Lakehouse's capacity. See [Data Observability Integration Overhead][5].

## Lineage

Lakehouse tables connect to the jobs that read and write them:

- [Fabric Spark notebooks and Spark Job Definitions][6] that send OpenLineage events.
- [Fabric Data Factory pipelines][7], from the activities in each pipeline's definition.

Lineage uses the same tables as the Lakehouse sync, so each table appears once, with its metadata and monitors, wherever a job reads or writes it. See [Lineage][8].

## Troubleshooting

For authentication errors, missing workspaces, and throttling, see [Troubleshooting][9] in the Fabric setup guide.

### Lakehouses or tables return 403 Forbidden

If the sync history reports workspaces, Lakehouses, or tables that `returned 403 Forbidden and were not cataloged`, or reports `No Fabric Lakehouse tables are readable by the app registration`, Datadog can't read Lakehouse metadata from OneLake. Verify the following:

- The app registration has the Contributor role on the workspace.
- The {{< ui >}}Users can access data stored in OneLake with apps external to Fabric{{< /ui >}} tenant setting is enabled and allows the app registration.

A table that returns 403 is removed from the catalog until Datadog can read it again.

### Some tables are missing

- If the sync history reports tables that `are not Delta tables and are not cataloged`, those tables use another format. Datadog catalogs only Delta tables.
- If the sync history reports tables that `could not be read and were not cataloged`, Datadog retries them on the next sync.
- Check that the table isn't one of the [tables Datadog skips](#tables-datadog-skips).

### Monitors fail

| Message | What to do |
|---|---|
| `Fabric Warehouse and Lakehouse monitoring are disabled or the item is filtered out` | Turn on {{< ui >}}Monitor Fabric Lakehouses{{< /ui >}} and check that a filter matches the Lakehouse. |
| `Fabric Lakehouse SQL analytics endpoint is not provisioned yet` | Wait for Fabric to finish creating the Lakehouse's SQL analytics endpoint. |
| `Fabric Lakehouse SQL analytics endpoint provisioning failed` | Re-run SQL analytics endpoint provisioning for the Lakehouse in Fabric. |

## Limitations

- Only Delta tables are supported.
- Workspaces that restrict inbound public access, such as workspaces that use private links, are not supported.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /data_observability/microsoft_fabric/
[2]: /data_observability/microsoft_fabric/#filter-what-datadog-monitors
[3]: https://app.datadoghq.com/data-obs/catalog
[4]: /monitors/types/data_observability/
[5]: /data_observability/integration_overhead/
[6]: /data_observability/jobs_monitoring/fabric_spark/
[7]: /data_observability/jobs_monitoring/fabric_data_factory/
[8]: /data_observability/lineage/
[9]: /data_observability/microsoft_fabric/#troubleshooting
