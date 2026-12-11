---
title: Set up Data Observability for Microsoft Fabric
description: "Give Datadog access to your Microsoft Fabric workspaces and choose which Fabric Warehouses, Lakehouses, Spark jobs, and pipelines Data Observability monitors."
further_reading:
  - link: '/data_observability/quality_monitoring/data_warehouses/fabric/'
    tag: 'Documentation'
    text: 'Microsoft Fabric Warehouse'
  - link: '/data_observability/quality_monitoring/data_lakes/fabric_lakehouse/'
    tag: 'Documentation'
    text: 'Microsoft Fabric Lakehouse'
  - link: '/data_observability/jobs_monitoring/fabric_spark/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Microsoft Fabric Spark'
  - link: '/data_observability/jobs_monitoring/fabric_data_factory/'
    tag: 'Documentation'
    text: 'Jobs Monitoring for Microsoft Fabric Data Factory'
  - link: '/integrations/azure/'
    tag: 'Documentation'
    text: 'Azure integration'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Microsoft Fabric is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

Datadog Data Observability connects to Microsoft Fabric with the app registration (service principal) from your [Datadog Azure integration][1]. One Fabric configuration in Datadog covers four products. Turn on the ones you need:

| Product | What Datadog collects | Details |
|---|---|---|
| Warehouses | Schemas, tables, views, and columns; table metrics for data quality monitors; optional query history from Query Insights | [Microsoft Fabric Warehouse][2] |
| Lakehouses | Delta table schemas and columns, with row count and freshness from each table's Delta log; table metrics for data quality monitors | [Microsoft Fabric Lakehouse][3] |
| Spark jobs | Runs of notebooks and Spark Job Definitions, plus lineage when you add OpenLineage | [Jobs Monitoring for Microsoft Fabric Spark][4] |
| Pipelines | Runs and activity runs of Data Factory pipelines, with lineage from pipeline definitions | [Jobs Monitoring for Microsoft Fabric Data Factory][5] |

This page describes the setup that all four products share. After you finish it, see each product's page for what it collects and how to use it.

## Prerequisites

Before you begin, make sure you have:

- The [Datadog Azure integration][1] configured with an app registration. Log forwarding and metric collection are not required for Data Observability.
- A Fabric administrator who can view and change tenant settings.
- The Admin or Member role on each Fabric workspace you want to monitor, so you can add the app registration to it.
- Fabric workspaces in the Azure public cloud that accept connections from the public internet.

## Grant Datadog access in Fabric

### Step 1: Check the tenant settings

In Fabric, open the [tenant settings][6] and check the following settings under {{< ui >}}Developer settings{{< /ui >}} and {{< ui >}}OneLake settings{{< /ui >}}:

| Setting | Needed for | Default |
|---|---|---|
| {{< ui >}}Service principals can call Fabric public APIs{{< /ui >}} | Every product | Enabled for new tenants |
| {{< ui >}}Users can access data stored in OneLake with apps external to Fabric{{< /ui >}} | Lakehouses | Enabled |

If a setting applies to {{< ui >}}Specific security groups{{< /ui >}}, add the Datadog Azure integration's app registration to one of those groups.

### Step 2: Add the app registration to your workspaces

For each workspace you want to monitor:

1. In Fabric, open the workspace and click {{< ui >}}Manage access{{< /ui >}}.
2. Click {{< ui >}}Add people or groups{{< /ui >}}.
3. Enter the name of the app registration that the Datadog Azure integration uses.
4. Select {{< ui >}}Contributor{{< /ui >}}, then click {{< ui >}}Add{{< /ui >}}.

The Contributor role covers every Data Observability feature for Fabric:

- Reading [Query Insights][7] for Warehouse query history.
- Reading Lakehouse table metadata from OneLake.
- Reading pipeline definitions, which Datadog uses for pipeline lineage.

**Note**: The Contributor role includes write access to the items in the workspace. Datadog reads metadata, runs read-only queries, and reads run history. It does not change your Fabric items or data.

The workspace role applies to every item in the workspace, including items created later. You don't need to share individual items or run `GRANT` statements.

You can also assign the role to a Microsoft Entra security group that contains the app registration. Role assignments through a group can take up to an hour to take effect.

## Configure the integration in Datadog

1. In Datadog, go to {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][8].
2. In the {{< ui >}}Microsoft Fabric{{< /ui >}} section, click {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/TODO-settings-fabric-tile.png" alt="The Microsoft Fabric section on the Data Observability Settings page, with a Configure button." style="width:100%;" >}}
   <!-- TODO screenshot: Data Observability > Settings > Integrations, the Microsoft Fabric tile with the Configure button (replaces data_obs_fabric_on_integrations_page.png, which shows the old "Microsoft Fabric Warehouse" name). -->

   If the section shows {{< ui >}}Install Azure integration{{< /ui >}}, configure the [Datadog Azure integration][1] with an app registration first.

3. Under {{< ui >}}Select an app registration{{< /ui >}}, find the app registration that you added to your workspaces, and click {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/data_obs_fabric_select_app_registration.png" alt="The list of Azure app registrations for Microsoft Fabric, with a Configure button for each." style="width:100%;" >}}

4. On the {{< ui >}}Configure Microsoft Fabric for Data Observability{{< /ui >}} page, turn on the products you want to use:

   | Toggle | Product |
   |---|---|
   | {{< ui >}}Monitor Fabric Warehouses{{< /ui >}} | Warehouse catalog and table metrics. |
   | {{< ui >}}Collect query history{{< /ui >}} | Warehouse query history from Query Insights, for lineage and query analysis. Requires {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}. |
   | {{< ui >}}Collect Spark job runs{{< /ui >}} | Runs of notebooks and Spark Job Definitions. |
   | {{< ui >}}Collect pipeline runs{{< /ui >}} | Runs of Data Factory pipelines. |
   | {{< ui >}}Monitor Fabric Lakehouses{{< /ui >}} | Lakehouse catalog and table metrics. |

5. Optionally, add [{{< ui >}}Filters{{< /ui >}}](#filter-what-datadog-monitors) to limit what Datadog monitors.

   {{< img src="data_observability/fabric/TODO-configure-fabric.png" alt="The Configure Microsoft Fabric for Data Observability page, with toggles for Warehouses, query history, Spark job runs, pipeline runs, and Lakehouses, and a Filters field." style="width:100%;" >}}
   <!-- TODO screenshot: the full Configure Microsoft Fabric for Data Observability page with every section visible (Warehouse monitoring, Query history, Spark jobs, Pipelines, Lakehouse, Filters). Replaces data_obs_fabric_configure.png, which shows only the Warehouse toggles. -->

6. Click {{< ui >}}Save{{< /ui >}}.

To turn a product off later, return to this page and turn off its toggle.

### Filter what Datadog monitors

Leave {{< ui >}}Filters{{< /ui >}} empty to monitor everything the app registration can access. Otherwise, enter one filter per line in any of these forms:

| Filter | Matches |
|---|---|
| `<ITEM_NAME>` | A Warehouse or Lakehouse with this name, in any workspace. |
| `<WORKSPACE_ID>/<ITEM_NAME>` | A Warehouse or Lakehouse with this name in one workspace. |
| `<WORKSPACE_ID>/*` | Everything in one workspace. |

The workspace ID appears in the workspace URL after `/groups/`. Matching is not case-sensitive, and `*` is allowed only as the whole item name in `<WORKSPACE_ID>/*`.

The filters apply to all four products:

- Warehouses and Lakehouses are monitored only if a filter matches them.
- Spark jobs and pipelines have no item-level filters. Datadog collects them from every workspace a filter names: a `<WORKSPACE_ID>/<ITEM_NAME>` or `<WORKSPACE_ID>/*` filter selects that workspace, and an `<ITEM_NAME>` filter selects every workspace.

Narrowing the filters stops collection for the items they exclude, but doesn't delete what Datadog already collected.

Datadog always skips the staging Warehouses and Lakehouses that Dataflow Gen2 creates, such as `StagingWarehouseForDataflows` and `StagingLakehouseForDataflows`, because their tables are recreated on every refresh.

## Sync schedule

After you save the configuration, Datadog starts collecting on the following schedule:

| Collection | Frequency |
|---|---|
| Warehouse catalog | Every hour |
| Lakehouse catalog, row count, and freshness | Every hour |
| Warehouse query history | Every 10 minutes |
| Spark job runs and pipeline runs | Every 5 minutes |

Data quality monitors run on their own schedules.

## Check the sync status

The Microsoft Fabric account card on the [Data Observability Settings page][8] shows the number of issues on the account and the status of each sync, such as {{< ui >}}Pending{{< /ui >}}, {{< ui >}}Syncing...{{< /ui >}}, or {{< ui >}}Connected{{< /ui >}}. On each row:

- Click {{< ui >}}View sync history{{< /ui >}} to see past syncs and their errors or warnings.
- Click {{< ui >}}Refresh{{< /ui >}} to start a sync.

{{< img src="data_observability/fabric/TODO-account-card.png" alt="The Microsoft Fabric account card on the Data Observability Settings page, with a sync status for each collection." style="width:100%;" >}}
<!-- TODO screenshot: the Microsoft Fabric account card with its Schema, Metrics, and Spark and pipeline runs rows, each with View sync history and Refresh. -->

## Troubleshooting

Changes to workspace roles can take up to an hour to apply in Fabric. If you recently added, changed, or removed a role, wait before troubleshooting.

### Authentication errors

If a sync fails with `could not authenticate to Fabric`, the message names the cause:

| Message | What to do |
|---|---|
| `the Azure app registration's client secret is invalid` | Update the client secret in the Datadog Azure integration. |
| `client secret has expired` | Create a client secret in Microsoft Entra ID and update it in the Datadog Azure integration. |
| `the Azure app registration was not found in the tenant` | Verify the client ID and tenant ID in the Datadog Azure integration. |
| `the Azure app registration is disabled in the tenant` | Enable the app registration in Microsoft Entra ID. |
| `the Azure tenant was not found` | Verify the tenant ID in the Datadog Azure integration. |

### Workspaces or items are missing

If a workspace, Warehouse, Lakehouse, Spark job, or pipeline doesn't appear in Datadog, verify the following:

- The app registration has the Contributor role on the workspace.
- The {{< ui >}}Service principals can call Fabric public APIs{{< /ui >}} tenant setting allows the app registration.
- The product's toggle is on.
- A filter matches the item or its workspace, or the filters are empty.
- The workspace's capacity is running.

### Syncs stop because of throttling

Fabric limits how many API requests an identity can make, and rejects requests when a capacity runs out of compute. When Fabric throttles a sync, Datadog stops that sync and continues from where it left off on the next scheduled run. If throttling persists, check the usage of the capacity that hosts your workspaces.

## Limitations

- Only the Azure public cloud is supported.
- Workspaces that restrict inbound public access, such as workspaces that use private links, are not supported.
- SQL databases in Fabric and other Fabric item types are not supported.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/azure/
[2]: /data_observability/quality_monitoring/data_warehouses/fabric/
[3]: /data_observability/quality_monitoring/data_lakes/fabric_lakehouse/
[4]: /data_observability/jobs_monitoring/fabric_spark/
[5]: /data_observability/jobs_monitoring/fabric_data_factory/
[6]: https://learn.microsoft.com/fabric/admin/about-tenant-settings#how-to-get-to-the-tenant-settings
[7]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[8]: https://app.datadoghq.com/data-obs/settings/integrations
