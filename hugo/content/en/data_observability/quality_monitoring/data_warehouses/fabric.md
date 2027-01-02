---
title: Microsoft Fabric Warehouse
description: "Connect Microsoft Fabric Warehouse to Datadog Data Observability to monitor data quality, track usage, and detect issues."
further_reading:
  - link: '/data_observability/quality_monitoring/guides/microsoft_fabric/'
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

Datadog connects to each Warehouse's SQL endpoint to read metadata, run data quality queries, and read query history from [Query Insights][1].

## Setup

Each Warehouse's SQL endpoint must accept connections from the public internet.

1. Follow [Set up Data Observability for Microsoft Fabric][2] to give the Datadog Azure integration's app registration the Contributor role on your workspaces and configure Microsoft Fabric in Datadog.
2. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}.
3. Optionally, turn on {{< ui >}}Collect query history{{< /ui >}} to collect query history from Query Insights for lineage and query analysis.
4. Optionally, add [filters][3] to limit which Warehouses Datadog monitors. For example, `<WORKSPACE_ID>/SalesWarehouse` matches only the `SalesWarehouse` Warehouse in one workspace.
5. Click {{< ui >}}Save{{< /ui >}}.

## What Datadog collects

### Catalog

Every hour, Datadog syncs the following from each Warehouse:

- Schemas, tables, and views.
- Columns, with their data type and nullability.

Allow up to an hour for the first sync. In the [Data Observability Catalog][4], Warehouses and their tables appear under {{< ui >}}Microsoft Fabric{{< /ui >}} on the {{< ui >}}Warehouses{{< /ui >}} and {{< ui >}}Tables{{< /ui >}} tabs. To list only Warehouse tables, filter the {{< ui >}}Tables{{< /ui >}} tab by `item_type:warehouse`.

{{< img src="data_observability/fabric/data_obs_fabric_warehouse_tables.png" alt="The Tables tab of Microsoft Fabric in the Data Observability Catalog, filtered to Warehouse tables." style="width:100%;" >}}

### Query history

When {{< ui >}}Collect query history{{< /ui >}} is on, Datadog collects completed queries from Query Insights every 10 minutes, including each query's SQL text, status, duration, and the user that ran it. Queries appear in Query Insights up to 15 minutes after they finish, so allow about 20 minutes for a query to appear in Datadog.

Datadog uses query history to build table-level lineage between your Warehouse tables. See [Lineage][5].

## Monitor data quality

After the first sync completes, create a [Data Observability monitor][6] to alert on row count, column-level metrics, and custom SQL metrics. Datadog runs each monitor's query on the Warehouse's SQL endpoint.

Fabric doesn't expose a table-level last-modified time, so to monitor freshness, create a freshness monitor on a timestamp column.

Monitor queries use compute on the Warehouse's capacity. See [Data Observability Integration Overhead][7].

## Troubleshooting

For authentication errors, missing workspaces, and throttling, see [Troubleshooting][8] in the Fabric setup guide.

### A Warehouse or its tables are missing

If the sync history shows `Could not complete catalog collection for Warehouse <NAME> in workspace <WORKSPACE_ID>`, verify the following:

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
[2]: /data_observability/quality_monitoring/guides/microsoft_fabric/
[3]: /data_observability/quality_monitoring/guides/microsoft_fabric/#filter-what-datadog-monitors
[4]: https://app.datadoghq.com/data-obs/catalog
[5]: /data_observability/lineage/
[6]: /monitors/types/data_observability/
[7]: /data_observability/integration_overhead/
[8]: /data_observability/quality_monitoring/guides/microsoft_fabric/#troubleshooting
[9]: /data_observability/quality_monitoring/data_lakes/fabric_lakehouse/
