---
title: Set Up Pipelines
description: Learn how to set up an Observability Pipelines pipeline's source, processors, and destinations.
disable_toc: false
aliases:
  - /observability_pipelines/set_up_pipelines/
further_reading:
- link: "observability_pipelines/how_observability_pipelines_works/"
  tag: "Documentation"
  text: "How Observability Pipelines works"
- link: "observability_pipelines/configuration/pipeline_simulation/"
  tag: "Documentation"
  text: "Use Pipeline Simulation to add, update, and validate your processors"
- link: "observability_pipelines/configuration/update_existing_pipelines/"
  tag: "Documentation"
  text: "Update an existing pipeline"
- link: "observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/"
  tag: "Documentation"
  text: "Advanced Worker configurations for Observability Pipelines"
- link: "observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/"
  tag: "Documentation"
  text: "Run multiple pipelines on a host"
- link: "observability_pipelines/guide/manage_pipelines_with_terraform_and_api/"
  tag: "Documentation"
  text: "Manage Observability Pipelines with the API or Terraform"
- link: "observability_pipelines/monitoring_and_troubleshooting/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting Observability Pipelines"
---

## Overview

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Observability Pipelines is available for early onboarding on your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}). The Observability Pipelines Worker is not yet FIPS compliant. Contact <a href="/help/">Datadog Support</a> or your account team to request early onboarding.</div>
{{< /site-region >}}

<div class="alert alert-info">The pipelines and processors outlined in this documentation are specific to on-premises logging environments. To aggregate, process, and route cloud-based logs, see <a href="https://docs.datadoghq.com/logs/log_configuration/pipelines/?tab=source">Log Management Pipelines</a>.</div>

In Observability Pipelines, a pipeline is a sequential path with three types of components:
- [Sources][1]: Receive data from your data sources (for example, the Datadog Agent).
- [Processors][2]: Enrich and transform your data.
- [Destinations][3]: Where your processed data is sent.

{{< img src="observability_pipelines/archive_log_pipeline.png" alt="Pipeline with one source connected to two processor groups and two destinations" style="width:100%;" >}}

You can create a pipeline with one of the following methods:

- [Pipeline UI](#set-up-a-pipeline-in-the-ui)
- [API](#set-up-a-pipeline-with-the-api)
- [Terraform](#set-up-a-pipeline-with-terraform)

See [Export a Pipeline Configuration to JSON or Terraform][14] if you want to programmatically deploy a pipeline created in the UI.

## Set up a pipeline in the UI

### Set up pipeline components

{{< tabs >}}
{{% tab "Logs" %}}

1. Navigate to [Observability Pipelines][1].
1. Select a [template][2] based on your use case, or click {{< ui >}}New Pipeline{{< /ui >}} and select {{< ui >}}Logs Pipeline{{< /ui >}}.
1. Select and set up a [log source][3]. To add more sources, see [Add another source](#add-another-log-source).
1. Select and set up [destinations][5] for your processed logs.
1. To add per-source or shared processors ({{< tooltip glossary="preview" case="title" >}}) for multiple sources:
    1. Click a source and select the {{< ui >}}Source-Level Processors{{< /ui >}} tab in the panel.
    1. Add [processors][4].
    - See [Per-source and shared processors][7] for more information.
1. Click {{< ui >}}Edit{{< /ui >}} on a processor group to add, update, and validate your [processors][4] using [Pipeline Simulation][6].
    - **Notes**:
      - For a pipeline canvas, there is a limit of 25 processor groups and a total of 150 processors.
      - If you want to copy a processor, click the copy icon for that processor and then use `command-v` to paste it.

#### Add another source {#add-another-log-source}

{{< img src="observability_pipelines/setup/another_source.png" alt="The Pipelines page showing two sources sending logs to one processor group and one destination." style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_source %}}

#### Add another processor group

{{< img src="observability_pipelines/setup/another_processor_group.png" alt="The Pipelines page showing two processor groups sending logs to the same destination" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_processor_group %}}

#### Add another set of processors and destinations

{{< img src="observability_pipelines/setup/another_set_processor_destination.png" alt="The Pipelines page showing two processor groups sending logs to two different destinations" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_set_of_processors_and_destinations %}}

#### Add another destination to a processor group

{{< img src="observability_pipelines/setup/another_destination.png" alt="The Pipelines page showing one processor group sending logs to two different destinations" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_destination %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/configuration/explore_templates/
[3]: /observability_pipelines/sources/?tab=logs#sources
[4]: /observability_pipelines/processors/
[5]: /observability_pipelines/destinations/?tab=logs#destinations
[6]: /observability_pipelines/configuration/pipeline_simulation/
[7]: /observability_pipelines/processors#per-source-and-shared-processors
[11]: /observability_pipelines/search_syntax/logs/

{{% /tab %}}
{{% tab "Metrics" %}}

1. Navigate to [Observability Pipelines][1].
1. Select the [Metric Tag Governance][2] template, or click {{< ui >}}New Pipeline{{< /ui >}} and select {{< ui >}}Metrics Pipeline{{< /ui >}}.
1. Select and set up a [metrics source][3]. To add more sources, see [Add another source](#add-another-metrics-source).
1. Select and set up [destinations][5] for your processed metrics.
1. To add per-source or shared processors ({{< tooltip glossary="preview" case="title" >}}) for multiple sources:
    1. Click a source and select the {{< ui >}}Source-Level Processors{{< /ui >}} tab in the panel.
    1. Add [processors][4].
    - See [Per-source and shared processors][7] for more information.
1. Click {{< ui >}}Edit{{< /ui >}} on a processor group to add, update, and validate your [processors][4] using [Pipeline Simulation][6].
    - **Notes**:
      - For a pipeline canvas, there is a limit of 25 processor groups and a total of 150 processors.
      - If you want to copy a processor, click the copy icon for that processor and then paste it (`Cmd+V` on Mac, `Ctrl+V` on Windows/Linux).

#### Add another source {#add-another-metrics-source}

{{< img src="observability_pipelines/setup/another_source_metrics.png" alt="The Pipelines page showing two sources sending metrics to one processor group and one destination." style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_source %}}

#### Add another processor group

{{< img src="observability_pipelines/setup/another_processor_group_metrics.png" alt="The Pipelines page showing two processor groups sending metrics to the same destination" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_processor_group %}}

#### Add another set of processors and destinations

{{< img src="observability_pipelines/setup/another_set_processor_destination_metrics.png" alt="The Pipelines page showing two processor groups sending metrics to two different destinations" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_set_of_processors_and_destinations %}}

#### Add another destination to a processor group

{{< img src="observability_pipelines/setup/another_destination_metrics.png" alt="The Pipelines page showing one processor group sending metrics to two different destinations" style="width:100%;" >}}

{{% observability_pipelines/set_up_pipelines/add_another_destination %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/configuration/explore_templates/?tab=metrics#metric-tag-governance
[3]: /observability_pipelines/sources/?tab=metrics#sources
[4]: /observability_pipelines/processors/?tab=metrics#processors
[5]: /observability_pipelines/destinations/?tab=metrics#destinations
[6]: /observability_pipelines/configuration/pipeline_simulation/
[7]: /observability_pipelines/processors#per-source-and-shared-processors
[11]: /observability_pipelines/search_syntax/metrics/

{{% /tab %}}
{{< /tabs >}}

### Install the Worker and deploy the pipeline

After you have set up your source, processors, and destinations, click {{< ui >}}Next: Install{{< /ui >}}. See [Install the Worker][12] for instructions on how to install the Worker for your platform. See [Advanced Worker Configurations][5] for bootstrapping options.

If you want to make changes to your pipeline after you have deployed it, see [Update Existing Pipelines][11].

### Enable out-of-the-box monitors for your pipeline

1. Navigate to the [Pipelines][4] page and find your pipeline.
1. Click {{< ui >}}Enable monitors{{< /ui >}} in the {{< ui >}}Monitors{{< /ui >}} column for your pipeline.
1. Click {{< ui >}}Start{{< /ui >}} to set up a monitor for one of the suggested use cases.<br>
    - The metric monitor is configured based on the selected use case. You can update the configuration to further customize it. See the [Metric monitor documentation][13] for more information.

## Set up a pipeline with the API

1. Use the Observability Pipelines API to [create a pipeline][6]. See the API reference for example request payloads.

1. After creating the pipeline, [install the Worker][7] to send data through the pipeline.
    - See [Environment Variables][9] for the list of environment variables you need for the different sources, processor, and destinations when you install the Worker.

Use the [update a pipeline][8] endpoint to make any changes to an existing pipeline.

See [Advanced Worker Configurations][5] for bootstrapping options.

## Set up a pipeline with Terraform

<div class="alert alert-warning"><a href="https://github.com/DataDog/terraform-provider-datadog/releases/tag/v3.84.0">Terraform 3.84.0</a> replaces standalone processors with <a href="/observability_pipelines/processors/#processor-groups">processor groups</a> and is a breaking change. If you want to upgrade to Terraform 3.84.0, see the <a href="https://github.com/DataDog/terraform-provider-datadog/pull/3346">PR description</a> for instructions on how to migrate your existing resources.</div>

1. You can use the [datadog_observability_pipeline][10] module to create a pipeline using Terraform.
    - See [Manage Observability Pipelines with the API or Terraform][17] for example pipeline configurations, including a pipeline with multiple sources.

1. After creating the pipeline, [install the Worker][16] to send data through the pipeline.
    - See [Environment Variables][9] for the list of environment variables you need for the different sources, processor, and destinations when you install the Worker.

Use the [datadog_observability_pipeline][10] module to make any changes to an existing pipeline.

See [Advanced Worker Configurations][5] for bootstrapping options.

## Clone a pipeline

To clone a pipeline in the UI:

1. Navigate to [Observability Pipelines][4].
1. Select the pipeline you want to clone.
1. Click the cog at the top right side of the page, then select {{< ui >}}Clone Pipeline{{< /ui >}}.

## Search for a component

To find a source, processor, or destination in a pipeline:

1. Navigate to [Observability Pipelines][4].
1. Select a pipeline.
1. Click the cog at the top right side of the page, then select {{< ui >}}Search Components{{< /ui >}}.
1. Enter the component's ID or type.

{{< img src="observability_pipelines/setup/search_components_id_type.png" alt="The component search box showing sources and processors with their component IDs." style="width:80%;" >}}

## Delete a pipeline

To delete a pipeline in the UI:

1. Navigate to [Observability Pipelines][4].
1. Select the pipeline you want to delete.
1. Click the cog at the top right side of the page, then select {{< ui >}}Delete Pipeline{{< /ui >}}.

**Note**: You cannot delete an active pipeline. You must stop all Workers for a pipeline before you can delete it.

## Pipeline requirements and limits

- A pipeline must have at least one destination. If a processor group only has one destination, that destination cannot be deleted.
- You can add a total of 10 sources for a pipeline.
- You can add a total of 20 destinations for a pipeline.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /observability_pipelines/sources/
[2]: /observability_pipelines/processors/
[3]: /observability_pipelines/destinations/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[6]: /api/latest/observability-pipelines/#create-a-new-pipeline
[7]: /observability_pipelines/configuration/install_the_worker/?interface=api&platform=docker&secrets_source=secrets_management
[8]: /api/latest/observability-pipelines/#update-a-pipeline
[9]: /observability_pipelines/guide/environment_variables/
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[11]: /observability_pipelines/configuration/update_existing_pipelines/?
[12]: /observability_pipelines/configuration/install_the_worker/
[13]: /monitors/types/metric/
[14]: /observability_pipelines/configuration/export_pipeline_configuration/
[16]: /observability_pipelines/configuration/install_the_worker/?interface=terraform&platform=docker&secrets_source=secrets_management
[17]: /observability_pipelines/guide/manage_pipelines_with_terraform_and_api/#manage-pipelines-with-terraform
