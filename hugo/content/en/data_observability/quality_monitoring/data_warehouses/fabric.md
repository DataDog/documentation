---
title: Microsoft Fabric Warehouse
description: "Connect Microsoft Fabric Warehouse to Datadog Data Observability to monitor data quality, track usage, and detect issues."
further_reading:
  - link: '/data_observability/microsoft_fabric/'
    tag: 'Documentation'
    text: 'Set up Data Observability for Microsoft Fabric'
  - link: '/data_observability/quality_monitoring/data_lakes/fabric_lakehouse/'
    tag: 'Documentation'
    text: 'Microsoft Fabric Lakehouse'
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Microsoft Fabric Warehouse is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

The Microsoft Fabric Warehouse integration connects Datadog to your Fabric Warehouses to sync metadata, query history, and table-level metrics. Use it to monitor data quality, detect anomalies, and trace lineage across your Warehouses.

Datadog uses the Fabric REST API to discover workspaces and Warehouses. It then connects to each Warehouse's SQL endpoint to read metadata, run data quality queries, and read query history from [Query Insights][1].

## Setup

1. Follow [Set up Data Observability for Microsoft Fabric][2] to give the Datadog Azure integration's app registration the Contributor role on your workspaces and configure Microsoft Fabric in Datadog.
2. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}.
3. Optionally, turn on {{< ui >}}Collect query history{{< /ui >}} to collect query history from Query Insights for lineage and query analysis.
4. Optionally, add [filters][3] to limit which Warehouses Datadog monitors. For example, `<WORKSPACE_ID>/SalesWarehouse` matches only the `SalesWarehouse` Warehouse in one workspace.
5. Click {{< ui >}}Save{{< /ui >}}.

Datadog connects to each Warehouse's SQL endpoint on port 1433 with a read-only connection, so the endpoint must accept connections from the public internet.

## What Datadog collects

### Catalog

Every hour, Datadog syncs the following from each Warehouse:

- Schemas, except system schemas such as `sys`, `INFORMATION_SCHEMA`, and `queryinsights`.
- Tables and views.
- Columns, with their data type, nullability, and position.

Allow up to an hour for the first sync. In the [Data Observability Catalog][4], Warehouses and their tables appear under {{< ui >}}Microsoft Fabric{{< /ui >}} as {{< ui >}}Warehouses{{< /ui >}} and {{< ui >}}Warehouse tables{{< /ui >}}.

{{< img src="data_observability/fabric/TODO-catalog-warehouse-tables.png" alt="The Data Observability Catalog filtered to Microsoft Fabric Warehouse tables." style="width:100%;" >}}
<!-- TODO screenshot: Data Observability Catalog, Microsoft Fabric selected in the sidebar with "Warehouse tables" chosen, showing the table list. -->

### Query history

When {{< ui >}}Collect query history{{< /ui >}} is on, Datadog reads completed queries from the `queryinsights.exec_requests_history` view every 10 minutes. For each query, Datadog collects the SQL text, status, start and end times, duration, CPU time, row count, data scanned, and the login and program that ran it.

- Queries appear in Query Insights up to 15 minutes after they finish, so Datadog collects them about 20 minutes after they end.
- The first collection reads the last hour of history.

Datadog uses query history to build table-level lineage between your Warehouse tables. See [Lineage][5].

## Monitor data quality

After the first sync completes, create a [Data Observability monitor][6] to alert on Warehouse tables and columns. Datadog runs each monitor's query on the Warehouse's SQL endpoint:

| Metric | How Datadog computes it |
|---|---|
| Row count | Counts the table's rows (`COUNT_BIG`). Works on tables and views. |
| Freshness | Fabric doesn't expose a table-level last-modified time. To monitor freshness, create a freshness monitor on a timestamp column, which uses the column's latest value. |
| Column metrics, such as nullness and uniqueness | Queries the column. |
| Custom SQL | Runs your query. |

Monitor queries use compute on the Warehouse's capacity. See [Data Observability Integration Overhead][7].

## Troubleshooting

For authentication errors, missing workspaces, and throttling, see [Troubleshooting][8] in the Fabric setup guide.

### A Warehouse or its tables are missing

If the sync history shows `Could not complete catalog collection for Warehouse <NAME> in workspace <WORKSPACE_ID>`, Datadog could not read that Warehouse. Verify the following:

- The Warehouse's capacity is running.
- The Warehouse's SQL endpoint accepts connections from the public internet.
- The app registration has the Contributor role on the workspace. Fabric rejects SQL logins from identities without a workspace role.

### Monitors fail

If a monitor reports `Fabric Warehouse monitoring is disabled or the Warehouse is filtered out`, turn on {{< ui >}}Monitor Fabric Warehouses{{< /ui >}} and check that a filter matches the Warehouse.

### Query history is missing

- Check that {{< ui >}}Collect query history{{< /ui >}} is on.
- Wait at least 20 minutes after a query finishes.
- Check that the app registration has the Contributor role on the workspace. Fabric requires the Contributor role or higher to read Query Insights.

## Limitations

- Lakehouse SQL analytics endpoints are monitored through the [Microsoft Fabric Lakehouse][9] integration, not this one.
- SQL databases in Fabric, mirrored databases, and other Fabric item types are not supported.
- Workspaces that restrict inbound public access, such as workspaces that use private links, are not supported.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[2]: /data_observability/microsoft_fabric/
[3]: /data_observability/microsoft_fabric/#filter-what-datadog-monitors
[4]: https://app.datadoghq.com/data-obs/catalog
[5]: /data_observability/lineage/
[6]: /monitors/types/data_observability/
[7]: /data_observability/integration_overhead/
[8]: /data_observability/microsoft_fabric/#troubleshooting
[9]: /data_observability/quality_monitoring/data_lakes/fabric_lakehouse/
