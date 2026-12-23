---
title: Set Up Microsoft Sentinel for Observability Pipelines
description: Set up the Azure and Microsoft Sentinel resources that the Observability Pipelines Microsoft Sentinel destination needs to send logs.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
further_reading:
- link: "/observability_pipelines/destinations/microsoft_sentinel/"
  tag: "Documentation"
  text: "Microsoft Sentinel destination"
- link: "/observability_pipelines/configuration/set_up_pipelines/"
  tag: "Documentation"
  text: "Set up pipelines"
---

{{< product-availability >}}

<div class="alert alert-danger">Microsoft Azure and Microsoft Sentinel are third-party applications. The steps in this guide may not be verified against the latest version of the Azure portal, and the UI and steps can change. See the <a href="https://learn.microsoft.com/en-us/azure/sentinel/">Microsoft Sentinel documentation</a> for the most up-to-date instructions.</div>

## Overview

This guide walks you through setting up the Azure and Microsoft Sentinel resources you need for the Observability Pipelines [Microsoft Sentinel destination][1], and then confirming that logs arrive in Microsoft Sentinel:

1. [Create a resource group](#create-a-resource-group)
1. [Create a Log Analytics workspace](#create-a-log-analytics-workspace)
1. [Add Microsoft Sentinel to the workspace](#add-microsoft-sentinel-to-the-workspace)
1. [Create a Data Collection Endpoint](#create-a-data-collection-endpoint)
1. [Set up the table and Data Collection Rule](#set-up-the-table-and-data-collection-rule)
1. [Register an application](#register-an-application)
1. [Assign a role to the application](#assign-a-role-to-the-application)
1. [Collect the values for the destination](#collect-the-values-for-the-destination)
1. [Set up the destination in Observability Pipelines](#set-up-the-destination-in-observability-pipelines)
1. [Verify that logs arrive in Microsoft Sentinel](#verify-that-logs-arrive-in-microsoft-sentinel)

Use the same region for all of the resources you create in this guide.

## Create a resource group

If you want to use an existing resource group, skip to [Create a Log Analytics workspace](#create-a-log-analytics-workspace).

1. In the Azure portal, navigate to **Resource groups**.
1. Click **Create**.
1. Select your subscription, enter a name for the resource group, and select a region.
1. Click **Review + create**, and then click **Create**.

## Create a Log Analytics workspace

If you want to use an existing workspace, skip to [Add Microsoft Sentinel to the workspace](#add-microsoft-sentinel-to-the-workspace).

1. Navigate to [Create Log Analytics workspace][2].
1. Select your subscription and resource group.
1. Enter a name for the workspace and select a region.
1. Click **Review + Create**, and then click **Create**.
1. Wait for the deployment to complete.

## Add Microsoft Sentinel to the workspace

1. Navigate to [Microsoft Sentinel][3].
1. Click **Create**.
1. Select your Log Analytics workspace.
1. Click **Add**.

## Create a Data Collection Endpoint

1. Navigate to [Data collection endpoints][4].
1. Click **Create**.
1. Enter a name for the Data Collection Endpoint (DCE).
1. Select your subscription, resource group, and region.
1. Click **Review + create**, and then click **Create**.
1. Click **Refresh** on the **Data collection endpoints** page to confirm that the DCE is listed.

## Set up the table and Data Collection Rule

Follow the instructions for the type of table to which you want to send data.

{{< tabs >}}
{{% tab "Azure Table" %}}
1. Create a JSON file for your Data Collection Rule (DCR) parameters. See [Data collection rule (DCR)][1] for more information and [Supported Azure Tables][7] for all available tables to which you can send data.
    - In the `streamDeclarations` property, you must list all log fields you want mapped to the corresponding Azure table column. See [Stream declarations][2] for more information.
    - In the `transformKql` property, you must list all fields on the log that are dropped and not mapped to the table. See [Data flow properties][3] for more information.
    - **Note**: Each log field must be listed in one of these properties: either `streamDeclarations` or `transformKql`; otherwise the log is dropped. See [Monitor DCR data collection in Azure Monitor][4] on how to set up an alert when logs are dropped.
    - For example, this JSON file (`dcr-commonsecuritylog.json`) adds the log fields to be mapped to the [`CommonSecurityLog`][5] table:
        ```bash
        {
            "location": "eastus",
            "kind": "Direct",
            "properties": {
            "dataCollectionEndpointId": "<DCE_RESOURCE_ID>",
            "streamDeclarations": {
                "Custom-CommonSecurityLog": {
                "columns": [
                    { "name": "TimeGenerated",      "type": "datetime" },
                    { "name": "DeviceVendor",       "type": "string"   },
                    { "name": "DeviceProduct",      "type": "string"   },
                    { "name": "DeviceVersion",      "type": "string"   },
                    { "name": "DeviceEventClassID", "type": "string"   },
                    { "name": "Activity",           "type": "string"   },
                    { "name": "LogSeverity",        "type": "string"   },
                    { "name": "SourceIP",           "type": "string"   },
                    { "name": "DestinationIP",      "type": "string"   },
                    { "name": "Message",            "type": "string"   },
                    { "name": "source_type",        "type": "string"   },
                    { "name": "path",               "type": "string"   },
                    { "name": "timestamp",          "type": "string"   }
                ]
                }
            },
            "destinations": {
                "logAnalytics": [
                {
                    "workspaceResourceId": "<WORKSPACE_RESOURCE_ID>",
                    "name": "LogAnalyticsDest"
                }
                ]
            },
            "dataFlows": [
                {
                "streams":      ["Custom-CommonSecurityLog"],
                "destinations": ["LogAnalyticsDest"],
                "transformKql": "source | project-away source_type, path, timestamp",
                "outputStream": "Microsoft-CommonSecurityLog"
                }
            ]
            }
        }
        ```
    - Replace the placeholders:
        - `<DCE_RESOURCE_ID>` with the ID of the DCE resource you created earlier. Run the [`az monitor data-collection endpoint show`][9] command to get the DCE resource ID. For example:
            ```
            az monitor data-collection endpoint show \
            --name "<DCE_NAME>" \
            --resource-group <RESOURCE_GROUP> \
            --subscription <SUBSCRIPTION_ID> \
            --query "id"
            ```
        - `<WORKSPACE_RESOURCE_ID>` with the ID of the Log Analytics workspace you created earlier. Run the [`az monitor log-analytics workspace show`][10] command to get the Workspace resource ID. For example:
            ```
            az monitor log-analytics workspace show \
            --workspace-name "<WORKSPACE_NAME>" \
            --resource-group <RESOURCE_GROUP> \
            --subscription <SUBSCRIPTION_ID> \
            --query "id"
            ```

    - See [CommonSecurityLog Columns][6] for a full list of `commonsecuritylog` table columns.
1. Run the [`az monitor data-collection rule create`][8] Azure CLI command to create a DCR with the JSON file you created in the previous step. For example, with the `dcr-commonsecuritylog.json` example file:
    ```bash
    az monitor data-collection rule create \
        --resource-group "myResourceGroup" \
        --location "eastus" \
        --name "myCollectionRule" \
        --subscription "mysubscription" \
        --rule-file "\path\to\json\dcr-commonsecuritylog.json"
    ```

[1]: https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview#data-collection-rule-dcr
[2]: https://learn.microsoft.com/en-us/azure/azure-monitor/data-collection/data-collection-rule-structure#stream-declarations
[3]: https://learn.microsoft.com/en-us/azure/azure-monitor/data-collection/data-collection-rule-structure#data-flow-properties
[4]: https://learn.microsoft.com/en-us/azure/azure-monitor/data-collection/data-collection-monitor
[5]: https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/commonsecuritylog
[6]: https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/commonsecuritylog#columns
[7]: https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview#supported-tables
[8]: https://learn.microsoft.com/en-us/cli/azure/monitor/data-collection/rule?view=azure-cli-latest#az-monitor-data-collection-rule-create
[9]: https://learn.microsoft.com/en-us/cli/azure/monitor/data-collection/endpoint?view=azure-cli-latest#az-monitor-data-collection-endpoint-show
[10]: https://learn.microsoft.com/en-us/cli/azure/monitor/log-analytics/workspace?view=azure-cli-latest#az-monitor-log-analytics-workspace-show

{{% /tab %}}
{{% tab "Custom table" %}}
1. Navigate to your Log Analytics workspace.
1. In the left nav, click **Settings** > **Tables**.
1. Click **Create** and select **New custom log (DCR-based)**.
1. Enter a table name (for example, `MyOPWLogs`).
    - **Note**: Azure automatically adds the prefix `Custom-` and the suffix `_CL` to the table name. For example, if you enter `MyOPWLogs`, the full table name is `Custom-MyOPWLogs_CL`. You must use the full table name when you set up the Observability Pipelines Microsoft Sentinel destination.
1. Click **Create a new data collection rule**.
    1. Select your subscription and resource group.
    1. Enter a name for the Data Collection Rule (DCR).
    1. Click **Done**.
1. In the **Data collection endpoint** dropdown menu, select the DCE you created earlier.
1. Click **Next**.
1. On the **Schema and transformation** tab, upload a JSON file with a sample log. Azure uses the sample to define the table's columns, so include the fields you want to send to Microsoft Sentinel. For example:
    ```json
    {
        "TimeGenerated": "2024-07-22T11:47:51Z",
        "event": {}
    }
    ```
    - **Note**: The table requires a `TimeGenerated` column. If Azure doesn't find a timestamp field in your sample, it adds a transformation that sets `TimeGenerated` to the ingestion time. Use the **Transformation editor** to change this behavior.
1. Click **Next**, and then click **Create**.
1. On the **Tables** page, confirm that the table is listed with the `_CL` suffix. It can take a few minutes for the table to appear.
{{% /tab %}}
{{< /tabs >}}

## Register an application

1. In Azure, navigate to **Microsoft Entra ID**.
1. In the left nav, click **App registrations**.
1. Click **New registration**.
1. Enter a name for the application. You can leave the other settings at their defaults.
1. Click **Register**.
1. On the application's **Overview** page, click **Add a certificate or secret** next to **Client credentials**.
1. On the **Client secrets** tab, click **New client secret**.
1. Enter a description and select when the secret expires. **Note**: Create a new secret and update it in your Observability Pipelines setup before the secret expires.
1. Click **Add**.
1. Copy the secret in the **Value** column, not the **Secret ID**, and store it securely. Azure hides the value after you leave the page.

## Assign a role to the application

1. Navigate to [Data collection rules][6] and select the DCR you created earlier.
1. In the left nav, click **Access control (IAM)**.
1. Click **Add** and select **Add role assignment**.
1. On the **Role** tab, search for and select **Monitoring Metrics Publisher**.
1. Click **Next**.
1. On the **Members** tab, select **User, group, or service principal**.
1. Click **Select members**, and then search for and select the application you created in [Register an application](#register-an-application).
1. Click **Select**.
1. Click **Review + assign**, and then click **Review + assign** again to confirm. **Note**: It can take up to 10 minutes for the IAM change to take effect.

## Collect the values for the destination

You need the following values when you set up the Microsoft Sentinel destination. You add some of the values to the destination's configuration, whether you use the UI, API, or Terraform. You store the others in your secrets manager or as environment variables.

| Value | Where to find it | Where to add it |
|-------|------------------|-----------------|
| Application (client) ID | The application's **Overview** page in **Microsoft Entra ID** > **App registrations**.<br>**Example**: `550e8400-e29b-41d4-a716-446655440000` | Destination configuration |
| Directory (tenant) ID | The application's **Overview** page in **Microsoft Entra ID** > **App registrations**.<br>**Example**: `72f988bf-86f1-41af-91ab-2d7cd011db47` | Destination configuration |
| Full table name | On the DCR's **Overview** page, click **JSON View**. The table name is listed under `streamDeclarations`.<br>**Example**: `Custom-MyOPWLogs_CL` | Destination configuration |
| DCR immutable ID | **Immutable ID** on the DCR's **Overview** page.<br>**Example**: `dcr-000a00a000a00000a000000aa000a0aa` | Destination configuration |
| Client secret | The value you copied when you [registered the application](#register-an-application). | Secrets manager or environment variable |
| DCE URI | On the DCR's **Overview** page, click the name of the data collection endpoint, and then copy the **Logs Ingestion** URL.<br>**Example**: `https://<DCE-ID>.ingest.monitor.azure.com` | Secrets manager or environment variable |

See Microsoft's [Register an application in Microsoft Entra ID][9] and [Data collection rules (DCRs) in Azure Monitor][10] documentation for more information.

## Set up the destination in Observability Pipelines

1. [Set up the Microsoft Sentinel destination][5] with the application (client) ID, directory (tenant) ID, full table name, and DCR immutable ID.
1. Add the client secret and DCE URI to your secrets manager or environment variables. See [Secret defaults][7] for the default identifiers and environment variables.
1. Deploy the pipeline. If you are updating an existing pipeline, see [Update Existing Pipelines][8].

**Note**: If you deploy changes to an existing pipeline before you update the client secret and DCE URI for the Worker, the deployment can fail. Update the values and restart the Worker to resolve the issue.

## Verify that logs arrive in Microsoft Sentinel

1. Send logs through your pipeline.
1. In Azure, navigate to your Log Analytics workspace.
1. In the left nav, click **Logs**.
1. In the **Tables** panel, find your table. Custom tables are listed under **Custom Logs**. If you don't see your table, select the option to show tables with no data.
1. Click **Run** next to the table to see its logs. **Note**: It can take several minutes for the first logs to appear.

If logs don't appear, check the Microsoft Sentinel destination's metrics for errors and dropped data in your pipeline's **Overview** page.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /observability_pipelines/destinations/microsoft_sentinel/
[2]: https://portal.azure.com/#create/Microsoft.LogAnalyticsOMS
[3]: https://portal.azure.com/#browse/microsoft.securityinsightsarg%2Fsentinel
[4]: https://portal.azure.com/#view/HubsExtension/BrowseResource.ReactView/resourceType/microsoft.insights%2Fdatacollectionendpoints
[5]: /observability_pipelines/destinations/microsoft_sentinel/#setup
[6]: https://portal.azure.com/#view/HubsExtension/BrowseResource.ReactView/resourceType/microsoft.insights%2Fdatacollectionrules
[7]: /observability_pipelines/destinations/microsoft_sentinel/#secret-defaults
[8]: /observability_pipelines/configuration/update_existing_pipelines/
[9]: https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app?tabs=certificate%2Cexpose-a-web-api
[10]: https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/data-collection-rule-overview
