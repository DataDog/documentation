---
title: Update Existing Pipelines
description: Learn how to update and deploy changes to an existing Observability Pipelines pipeline's source, destination, and processor settings.
disable_toc: false
aliases:
  - /observability_pipelines/update_existing_pipelines/
---

## Overview

For existing pipelines in Observability Pipelines, you can update and deploy changes for source settings, destination settings, and processors in the Observability Pipelines UI. But if you are using environment variables and want to update source and destination environment variables, you must manually update the Worker with the new values.

This document goes through updating the pipeline in the UI. You can also use the [update a pipeline][2] API or [datadog_observability_pipeline][3] Terraform resource to update existing pipelines.

See [Export a Pipeline Configuration to JSON or Terraform][4] if you want to programmatically deploy a pipeline updated in the UI.

## Update an existing pipeline

1. Navigate to [Observability Pipelines][1].
1. Select the pipeline you want to update.
1. Click {{< ui >}}Edit Pipeline{{< /ui >}} in the top right corner.
1. Make changes to the pipeline.
	- To review your changes before you deploy them, see the [View changes since the last deployment](#view-changes-since-the-last-deployment) section.
	- If you are updating the source or destination settings shown in the tiles, or updating and adding processors, make the changes and then click {{< ui >}}Next: Deploy Changes{{< /ui >}}.
	- To update source or destination environment variables, click {{< ui >}}Go to Worker Installation Steps{{< /ui >}} and see [Update source or destination environment variables](#update-source-or-destination-environment-variables) for instructions.
1. If you add, update, or delete a source, destination, or corresponding secrets, you must restart the Worker using a command such as `sudo systemctl restart observability-pipelines-worker` for the change to take effect.

### View changes since the last deployment

Before you deploy, you can review the changes you made to the pipeline since it was last deployed. The changes view is read-only. If the pipeline has no changes since the last deployment, {{< ui >}}Next: Deploy Changes{{< /ui >}} and its dropdown are disabled.

1. Click the dropdown arrow next to {{< ui >}}Next: Deploy Changes{{< /ui >}}.
1. Select {{< ui >}}View changes since last deploy{{< /ui >}}.

The pipeline graph opens and compares your changes with the last deployed version (**Since Version N**). Components that changed are labeled:

| Label        | Description                                                                |
|--------------|----------------------------------------------------------------------------|
| **Added**    | The component is new since the last deployment.                            |
| **Removed**  | The component was in the last deployed version but is not in your changes. |
| **Modified** | The component's configuration changed since the last deployment.           |
| **Moved**    | The component is in both versions but in different positions in the configuration. |

{{< img src="observability_pipelines/view_changes_since_last_deploy.png" alt="Changes view with an added Quota processor and processor group, a modified Edit Fields, and a removed Filter processor." style="width:100%;" >}}

In the changes view, you can:

- Click the changes summary (for example, **2 added 1 removed 1 modified**) to see a list of all changes. Use the {{< ui >}}Show{{< /ui >}} dropdown menu to filter the list to added, removed, or modified components.
- Click the **</>** icon on a component, then click {{< ui >}}Diff{{< /ui >}} to compare its configuration with the last deployed version. Click {{< ui >}}JSON{{< /ui >}} to see the component's configuration without the comparison.
- Click {{< ui >}}View Diff{{< /ui >}} to compare the full JSON configuration of the pipeline with the last deployed version. The last deployed version is on the left, and your changes are on the right.
- Click the dropdown arrow next to {{< ui >}}View Diff{{< /ui >}} and select {{< ui >}}View Raw JSON{{< /ui >}} to see the pipeline's full JSON configuration with your changes.

Click the **X** in the top right corner to close the changes view and return to editing the pipeline.

After you deploy, Observability Pipelines saves the changes as a new version of the pipeline. See [Pipeline Version History][5] for more information.

### Update source or destination environment variables

On the Worker installation page:
1. Select your platform in the {{< ui >}}Choose your installation platform{{< /ui >}} dropdown menu.
1. If you want to update source environment variables, update the information for your data source.
{{< tabs >}}
{{% tab "Amazon Data Firehose" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

{{% /tab %}}
{{% tab "Amazon S3" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

{{% /tab %}}
{{% tab "CrowdStrike FDR" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

{{% /tab %}}
{{% tab "Fluent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "HTTP Client" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

{{% /tab %}}
{{% tab "HTTP Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Logstash" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

{{% /tab %}}
{{% tab "MySQL" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Splunk TCP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{% tab "SQL Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{% tab "WebSocket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/websocket %}}

{{% /tab %}}
{{< /tabs >}}
1. If you want to update destination environment variables, update the information for your data destination.
{{< tabs >}}
{{% tab "Amazon OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

{{% /tab %}}
{{% tab "Amazon Security Lake" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

{{% /tab %}}
{{% tab "Azure Data Explorer" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{% tab "ClickHouse" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/clickhouse %}}

{{% /tab %}}
{{% tab "CrowdStrike NG-SIEM" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

{{% /tab %}}
{{% tab "Databricks" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

{{% /tab %}}
{{% tab "Datadog Logs" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Metrics" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Archives" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{% tab "Elasticsearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "Google SecOps" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

{{% /tab %}}
{{% tab "HTTP Client" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Microsoft Sentinel" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{% tab "New Relic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

{{% /tab %}}
{{% tab "OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "SentinelOne" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

1. Follow the instructions for your environment to update the Worker:
{{< tabs >}}
{{% tab "Docker" %}}

1. Click {{< ui >}}Select API key{{< /ui >}} to choose the Datadog API key you want to use.
1. Run the command provided in the UI to install the Worker. The command is automatically populated with the environment variables you entered earlier.
    ```shell
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -e <SOURCE_ENV_VARIABLE> \
        -e <DESTINATION_ENV_VARIABLE> \
        -p 8088:8088 \
        datadog/observability-pipelines-worker run
    ```
    **Note**: By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
1. Click {{< ui >}}Navigate Back{{< /ui >}} to go back to the Observability Pipelines edit pipeline page.
1. Click {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. Download the [Helm chart values file][101].
1. Click {{< ui >}}Select API key{{< /ui >}} to choose the Datadog API key you want to use.
1. Update the Datadog Helm chart to the latest version:
    ```shell
    helm repo update
    ```
1. Run the command provided in the UI to install the Worker. The command is automatically populated with the environment variables you entered earlier.
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
1. Click {{< ui >}}Navigate Back{{< /ui >}} to go back to the Observability Pipelines edit pipeline page.
1. Click {{< ui >}}Next: Deploy Changes{{< /ui >}}.

[101]: /resources/yaml/observability_pipelines/v2/setup/values.yaml

{{% /tab %}}
{{% tab "Linux (APT)" %}}

1. Click {{< ui >}}Select API key{{< /ui >}} to choose the Datadog API key you want to use.
1. Run the one-step command provided in the UI to re-install the Worker.

	**Note**: The environment variables used by the Worker in `/etc/default/observability-pipelines-worker` are not updated on subsequent runs of the install script. If changes are needed, update the file manually and restart the Worker.

If you prefer not to use the one-line installation script, follow these step-by-step instructions:
1. Run the following commands to update your local `apt` repo and install the latest Worker version:
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
1. Add your keys, site (for example `datadoghq.com` for US1), source, and destination environment variables to the Worker's environment file:
    ```shell
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Restart the Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Click {{< ui >}}Navigate Back{{< /ui >}} to go back to the Observability Pipelines edit pipeline page.
1. Click {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

1. Click {{< ui >}}Select API key{{< /ui >}} to choose the Datadog API key you want to use.
1. Run the one-step command provided in the UI to re-install the Worker.

	**Note**: The environment variables used by the Worker in `/etc/default/observability-pipelines-worker` are not updated on subsequent runs of the install script. If changes are needed, update the file manually and restart the Worker.

If you prefer not to use the one-line installation script, follow these step-by-step instructions:
1. Update your packages and install the latest version of the Worker:
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```
1. Add your keys, site (for example `datadoghq.com` for US1), source, and destination environment variables to the Worker's environment file:
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Restart the Worker:
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. Click {{< ui >}}Navigate Back{{< /ui >}} to go back to the Observability Pipelines edit pipeline page.
1. Click {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{% tab "CloudFormation" %}}

1. Select the expected log volume for the pipeline from the dropdown.
1. Select the AWS region you want to use to install the Worker.
1. Click {{< ui >}}Select API key{{< /ui >}} to choose the Datadog API key you want to use.
1. Click {{< ui >}}Launch CloudFormation Template{{< /ui >}} to navigate to the AWS Console to review the stack configuration and then launch it. Make sure the CloudFormation parameters are set as expected.
1. Select the VPC and subnet that you want to use to install the Worker.
1. Review and check the necessary permissions checkboxes for IAM. Click {{< ui >}}Submit{{< /ui >}} to create the stack. CloudFormation handles the installation at this point; the Worker instances are launched, the necessary software is downloaded, and the Worker starts automatically.
1. Delete the previous CloudFormation stack and resources associated with it.
1. Click {{< ui >}}Navigate Back{{< /ui >}} to go back to the Observability Pipelines edit pipeline page.
1. Click {{< ui >}}Next: Deploy Changes{{< /ui >}}.

{{% /tab %}}
{{< /tabs >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /api/latest/observability-pipelines/#update-a-pipeline
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/observability_pipeline
[4]: /observability_pipelines/configuration/export_pipeline_configuration/
[5]: /observability_pipelines/configuration/version_history/