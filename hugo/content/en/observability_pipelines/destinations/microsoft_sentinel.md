---
title: Microsoft Sentinel Destination
description: Learn how to send logs to Microsoft Sentinel using the Observability Pipelines Worker.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

Use Observability Pipelines' Microsoft Sentinel destination to send logs to Microsoft Sentinel. See [Logs Ingestion API][3] for API call limits in Microsoft Sentinel.

## Prerequisites

Before you set up the Microsoft Sentinel destination, follow [Set Up Microsoft Sentinel for Observability Pipelines][4] to create the required Azure resources. You need these values from Azure to set up the destination:

- Application (client) ID
- Directory (tenant) ID
- Full table name
- Data Collection Rule (DCR) immutable ID
- Client secret
- Data Collection Endpoint (DCE) URI

See [Collect the values for the destination][8] for where to find each value.

## Setup

<div class="alert alert-danger">For Secrets Management: Only enter the identifiers for the Microsoft Sentinel client secret and Data Collection Endpoint. Do <b>not</b> enter the actual values.</div>

Set up the Microsoft Sentinel destination when you [set up a pipeline][5]. You can set up a pipeline in the [UI][1], using the [API][6], or with [Terraform][7]. The steps in this section are configured in the UI.

After you select the Microsoft Sentinel destination in the pipeline UI:

1. Enter the identifier for your Microsoft Sentinel client secret. If you leave it blank, the [default](#secret-defaults) is used.
1. Enter the identifier for your Microsoft Sentinel Data Collection endpoint. If you leave it blank, the [default](#secret-defaults) is used.
1. Enter the client ID for your application, such as `550e8400-e29b-41d4-a716-446655440000`.
1. Enter the directory ID for your tenant, such as `72f988bf-86f1-41af-91ab-2d7cd011db47`. This is the Azure AD tenant ID.
1. Enter the full table name to which you are sending logs. An example table name: `Custom-MyOPWLogs_CL`.
1. Enter the Data Collection Rule (DCR) immutable ID, such as `dcr-000a00a000a00000a000000aa000a0aa`.

{{% observability_pipelines/secrets_env_var_note %}}

### Optional buffering

{{% observability_pipelines/destination_buffer %}}

## Secret defaults

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- Microsoft Sentinel client secret identifier:
    - References the Azure AD application's client secret, such as `550e8400-e29b-41d4-a716-446655440000`.
	- The default identifier is `DESTINATION_MICROSOFT_SENTINEL_CLIENT_SECRET`.
- Microsoft Sentinel Data Collection endpoint identifier:
    - References the DCE endpoint URL shown as the **Logs Ingestion Endpoint** or **Data Collection Endpoint** on the DCR Overview page. An example URL: `https://<DCE-ID>.ingest.monitor.azure.com`.
	- The default identifier is `DESTINATION_MICROSOFT_SENTINEL_DCE_URI`.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{< /tabs >}}

## How the destination works

### Event batching

A batch of events is flushed when one of these parameters is met. See [Destinations event batching][2] for more information.

| Maximum Events | Maximum Size (MB) | Timeout (seconds)   |
|----------------|-------------------|---------------------|
| None           | 1                 | 1                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/destinations/#event-batching
[3]: https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/service-limits#logs-ingestion-api
[4]: /observability_pipelines/guide/set_up_microsoft_sentinel/
[5]: /observability_pipelines/configuration/set_up_pipelines/
[6]: /api/latest/observability-pipelines/
[7]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[8]: /observability_pipelines/guide/set_up_microsoft_sentinel/#collect-the-values-for-the-destination
