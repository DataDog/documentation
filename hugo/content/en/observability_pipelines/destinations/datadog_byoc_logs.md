---
title: Datadog BYOC for Logs Destination
description: Learn how to send logs to Datadog BYOC (Bring Your Own Cloud) for Logs using the Observability Pipelines Worker.
disable_toc: false
aliases:
- /observability_pipelines/destinations/cloudprem/
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

Use Observability Pipelines' BYOC (Bring Your Own Cloud) for Logs destination to send logs to Datadog BYOC for Logs.


## Prerequisites

A running BYOC for Logs cluster is required to receive logs. For an Operator deployment, create the pipeline and its destination first, then deploy the cluster and managed Worker with the pipeline ID. For a separately managed Worker, deploy the cluster and obtain its intake endpoint before installing the Worker. See the [BYOC for Logs installation guides][3].

## Setup

Configure the BYOC for Logs destination when you [set up a pipeline][4]. You can set up a pipeline in the [UI][1], using the [API][5], or with [Terraform][6]. The steps in this section are configured in the UI.

### Optional settings

#### Enable TLS

<div class="alert alert-danger">For Secrets Management: Only enter the identifiers for the TLS key pass. Do <b>not</b> enter the actual values.</div>

{{% observability_pipelines/tls_settings %}}
- (Optional) Enter the server name for TLS certificate verification.

{{% observability_pipelines/secrets_env_var_note %}}

#### Buffering

After you select the BYOC for Logs destination in the pipeline UI, you can configure buffering.

{{% observability_pipelines/destination_buffer %}}

{{< img src="observability_pipelines/destinations/cloudprem_settings.png" alt="The BYOC for Logs destination settings" style="width:35%;" >}}

## Secret defaults

For a Worker managed by a `DatadogBYOCCluster`, the Operator supplies the BYOC for Logs indexer endpoint, Datadog site, and shared API key. Configure the pipeline destination before deployment, then provide the pipeline ID in `spec.components.pipelines[].pipelineID`. The following manual endpoint settings apply to standalone Workers. See [Install BYOC for Logs with the Datadog Operator][10].

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- BYOC for Logs endpoint URL identifier:
	- References the intake endpoint to which Observability Pipelines sends logs.
	- In your secrets manager:
		- Define the cluster URL, such as `http://byoc-logs.acme.internal:7280`. **Note**: The URL must include the port.
		- The Worker appends `/api/v2/logs` and `/api/v1/validate` to the endpoint URL, so these endpoints must be allowed if you are using forwarding or firewall rules.
	- The default identifier is `DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- BYOC for Logs TLS passphrase identifier (when TLS is enabled):
	- The default identifier is `DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{< img src="observability_pipelines/destinations/cloudprem_env_vars.png" alt="The install page showing the BYOC for Logs environment variable field" style="width:75%;" >}}

- BYOC for Logs endpoint URL
	- Observability Pipelines sends logs to the BYOC for Logs intake endpoint. Define the cluster URL, such as `http://byoc-logs.acme.internal:7280`. **Note**: The URL must include the port.
	- The Worker appends `/api/v2/logs` and `/api/v1/validate` to the endpoint URL, so these endpoints must be allowed if you are using forwarding or firewall rules.
  - Stored as the environment variable: `DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL`.
- BYOC for Logs TLS passphrase (when TLS is enabled)
  - Stored as the environment variable: `DD_OP_DESTINATION_CLOUDPREM_KEY_PASS`.

{{% /tab %}}
{{< /tabs >}}

## Health metrics

For [component metrics][7] and [destination buffer metrics][8] emitted by all destinations, see the [Pipelines Usage Metrics][9] documentation. To filter or group by Datadog Logs destination metrics, use the tag `component_type:datadog_logs`.

## How the destination works

### Event batching

A batch of events is flushed when one of these parameters is met. See [Destinations event batching][2] for more information.

| Maximum Events | Maximum Size (MB) | Timeout (seconds)   |
|----------------|-------------------|---------------------|
| 1,000          | 4.25              | 5                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/destinations/#event-batching
[3]: /byoc-logs/install/
[4]: /observability_pipelines/configuration/set_up_pipelines/
[5]: /api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[9]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /byoc-logs/install/datadog_operator/
