---
title: Azure Synapse
description: "Connect Azure Synapse dedicated SQL pools to Datadog Data Observability to catalog your tables and track row counts and sizes."
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
  - link: '/integrations/azure/'
    tag: 'Documentation'
    text: 'Azure integration'
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability for Azure Synapse is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

The Azure Synapse integration connects Datadog Data Observability to your Azure Synapse Analytics dedicated SQL pools. Datadog builds a catalog of your pools, schemas, tables, and columns, and tracks row count and size for each table.

Datadog supports both kinds of dedicated SQL pools:

- **Workspace pools**: Dedicated SQL pools in a Synapse workspace, at `<WORKSPACE_NAME>.sql.azuresynapse.net`.
- **Standalone pools**: Standalone dedicated SQL pools (formerly Azure SQL Data Warehouse) on an Azure SQL logical server, at `<SERVER_NAME>.database.windows.net`. Datadog collects only the server's dedicated SQL pools, not its Azure SQL databases.

Datadog authenticates to Synapse with the app registration (service principal) configured in your Datadog Azure integration. Datadog uses the Azure Resource Manager API to discover your Synapse workspaces, SQL servers, and dedicated SQL pools. It then connects to each pool as a Microsoft Entra user to read metadata from the pool's system views.

## Prerequisites

Before you begin, make sure you have:

- The [Datadog Azure integration][1] configured with an app registration. Log forwarding and metric collection are not required for Data Observability.
- One or more Azure Synapse **dedicated SQL pools**. Serverless SQL pools are not supported.
- Permission to assign Azure roles on the subscriptions, Synapse workspaces, or SQL servers you want to monitor.
- A Microsoft Entra account that can create users in each pool: the Microsoft Entra admin of the workspace or SQL server, or a user with the `ALTER ANY USER` permission in the pool. Sign in with Microsoft Entra authentication, because SQL authentication logins can't run `CREATE USER ... FROM EXTERNAL PROVIDER`.

  A standalone SQL server has no Microsoft Entra admin by default. To set one, go to the server's {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Microsoft Entra ID{{< /ui >}} in the Azure portal.

## Grant Datadog access in Azure

### Step 1: Assign the Reader role

Assign the app registration the **Reader** role on the subscriptions, Synapse workspaces, or SQL servers you want to monitor. For standalone pools, assign it on the SQL servers that host them, or on their resource groups. Datadog uses this role to discover your workspaces, servers, and dedicated SQL pools.

If the app registration already has the **Reader** or **Monitoring Reader** role on these subscriptions for the Datadog Azure integration, you can skip this step.

### Step 2: Create a database user in each pool

Connect to each dedicated SQL pool you want to monitor with a Microsoft Entra account that can create users (see the [Prerequisites](#prerequisites) section), and run the following T-SQL. Workspace pools and standalone pools use the same statements. Replace `<APP_REGISTRATION_NAME>` with the name of the app registration that the Datadog Azure integration uses:

```sql
-- Run in each dedicated SQL pool you want to monitor
CREATE USER [<APP_REGISTRATION_NAME>] FROM EXTERNAL PROVIDER;
-- Repeat for each schema to monitor
GRANT SELECT ON SCHEMA :: dbo TO [<APP_REGISTRATION_NAME>];
-- Row counts and sizes
GRANT VIEW DATABASE STATE TO [<APP_REGISTRATION_NAME>];
```

**Notes**:

- Datadog sees only the schemas you grant `SELECT` on. If your tables aren't in `dbo`, replace `dbo` with the schema that contains them, and repeat the `GRANT SELECT` statement for each schema.
- Without `VIEW DATABASE STATE`, Datadog still catalogs your tables but can't collect row counts and sizes.
- If the app registration name contains a `]`, write it as `]]` inside the brackets.
- The database user stays linked to the app registration, so renaming the app registration later doesn't break access.

Datadog runs only read queries.

### Step 3: Allow Datadog in the firewall

Add Datadog's IP addresses to the firewall rules of each Synapse workspace, and of each SQL server that hosts standalone pools. Add the addresses in the `webhooks` field of the [List IP Ranges][2] request. Without these addresses, Datadog cannot connect to your pools.

- Make sure public network access is enabled on each workspace and SQL server.
- The {{< ui >}}Allow Azure services and resources to access this workspace{{< /ui >}} setting (or {{< ui >}}Allow Azure services and resources to access this server{{< /ui >}} on a SQL server) doesn't cover Datadog because Datadog doesn't connect from Azure.
- Firewall rule changes can take up to 5 minutes to take effect.

<div class="alert alert-warning">IP ranges are different for each Datadog site. Check the {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} page to confirm you are fetching IPs from the correct site-specific endpoint URL.</div>

Workspaces and servers that allow only private endpoints are not supported.

## Configure the integration in Datadog

1. In Datadog, go to {{< ui >}}Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][3].
2. In the {{< ui >}}Azure Synapse{{< /ui >}} section, click {{< ui >}}Configure{{< /ui >}}.

   If the section shows {{< ui >}}Install Azure integration{{< /ui >}}, configure the [Datadog Azure integration][1] with an app registration first.

3. Select the app registration that you granted access to, and click {{< ui >}}Configure{{< /ui >}}.
4. Turn on {{< ui >}}Monitor Azure Synapse{{< /ui >}}.
5. Optionally, add {{< ui >}}Pool filters{{< /ui >}}. Leave the field empty to monitor every dedicated SQL pool the app registration can access, or add one filter for each workspace, server, or pool:
   - `<WORKSPACE_NAME>`: Matches every dedicated SQL pool in this workspace.
   - `<SERVER_NAME>`: Matches every standalone dedicated SQL pool on this SQL server. Use the server name without `.database.windows.net`.
   - `<WORKSPACE_NAME>/<POOL_NAME>` or `<SERVER_NAME>/<POOL_NAME>`: Matches one dedicated SQL pool.

   Filters are not case-sensitive. If a workspace and a SQL server have the same name, a filter on that name matches both.
6. Click {{< ui >}}Save{{< /ui >}}.

To check the setup, click {{< ui >}}Test{{< /ui >}} on the Azure Synapse account card in the [Data Observability Catalog][4]. If your pool filters list several workspaces or pools, choose one in {{< ui >}}Pools to test{{< /ui >}}, or choose {{< ui >}}All allowed pools{{< /ui >}}. The test checks each pool that is online. It skips paused pools and lists them in a note on the result.

## Troubleshooting

If tables are missing or the connection test fails, verify the following:

| Problem | Cause and fix |
|---|---|
| A pool shows no new data, or the test skips it | The pool is paused. Datadog skips paused pools and never resumes them. Datadog collects the pool's metadata again after you resume it. |
| Connection failure | Datadog can't reach the workspace or SQL server. Add the `webhooks` IP ranges to its firewall, and turn on public network access, as described in the [Allow Datadog in the firewall](#step-3-allow-datadog-in-the-firewall) section. Workspaces and servers that allow only private endpoints are not supported. |
| `CREATE USER` fails because the principal isn't found or isn't unique | Sign in with Microsoft Entra authentication, not SQL authentication. Check that the name matches the app registration's display name exactly, and that no other Microsoft Entra object has the same name. If another object has the same name, give the app registration a unique display name and run the statement again. |
| Login failed, or the app registration has no user in the pool | The pool has no database user for the app registration. Run `CREATE USER ... FROM EXTERNAL PROVIDER` in that pool, as described in the [Create a database user in each pool](#step-2-create-a-database-user-in-each-pool) section. |
| Tables are missing from a schema | The user has no `SELECT` on that schema. Grant `SELECT` on each schema you want to monitor. |
| Row counts and sizes are missing | The user doesn't have `VIEW DATABASE STATE`. Run `GRANT VIEW DATABASE STATE` in the pool. |
| A serverless endpoint isn't supported | The host ends in `-ondemand.sql.azuresynapse.net`, which is the serverless SQL pool. Only dedicated SQL pools are supported. |
| Invalid credentials | The client ID, tenant ID, or client secret in the Datadog Azure integration is wrong, or the secret has expired. Update the app registration in the [Datadog Azure integration][1]. |
| A pool is never discovered | The app registration doesn't have the Reader or Monitoring Reader role on the subscription, workspace, or SQL server, or the pool doesn't match your pool filters. |

## Limitations

- Only dedicated SQL pools are supported. Serverless SQL pools, Spark pools, Data Explorer pools, and Azure SQL databases are not supported.
- Workspaces and servers that allow only private endpoints, including `privatelink.database.windows.net` hosts, are not supported.
- Datadog never resumes a paused pool, so paused pools are not collected until you resume them.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/azure/
[2]: /api/latest/ip-ranges/list-ip-ranges/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: https://app.datadoghq.com/data-obs/catalog?platform=azuresynapse
