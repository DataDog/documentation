---
title: Monitoring Pipelines
description: Learn how to track the status of pipelines, Workers, and components with health graphs and out-of-the-box monitors.
disable_toc: false
aliases:
  - /observability_pipelines/monitoring/
further_reading:
- link: "observability_pipelines/set_up_pipelines"
  tag: "Documentation"
  text: "Set up a pipeline"
- link: "/monitors/types/metric/"
  tag: "Documentation"
  text: "Configure a metric monitor"
- link: "/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/"
  tag: "Documentation"
  text: "Observability Pipelines usage metrics"
- link: "https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/"
  tag: "Blog"
  text: "Route OTel data from AI apps to ClickHouse and Datadog using Observability Pipelines"
---

## Overview

A pipeline consists of components that collect, process, and route your observability data. You can track the status of your pipelines and components in the following ways:

- View health graphs of your [pipelines](#view-the-status-of-your-pipelines), [Workers](#view-the-status-of-your-workers), and [components](#view-the-status-of-your-pipeline-components) (sources, processors, and destinations).
- Enable [out-of-the-box monitors](#enable-out-of-the-box-monitors) that alert you if:
    - An Observability Pipelines Worker has high CPU or memory usage, or is dropping data.
    - A component is emitting errors.
    - A defined quota has been reached.
- Use the out-of-the-box [Observability Pipelines Overview][6] dashboard to view throughput, buffers, errors, and resource usage across your pipelines and Workers.
- Create your own dashboards, notebooks, and monitors with the available [Observability Pipelines metrics][5].

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipelines_list.png" alt="The Pipelines list page showing status, events/s, and bytes/s for each pipeline." style="width:100%;" >}}

## View the status of your pipelines

1. Navigate to [Observability Pipelines][1] to see how many events or bytes your pipelines are receiving and sending out. The {{< ui >}}events/s{{< /ui >}} and {{< ui >}}bytes/s{{< /ui >}} metrics shown on this page are based on an average over 15 minutes.
1. Select a pipeline.
1. Click the {{< ui >}}Health{{< /ui >}} tab to see details about the pipeline and its components. You can view graphs of:
    - How much each component is being used, and the total number of events that the component receives and sends out.
    - The number of requests made to destinations, and the number of errors encountered by those requests.
    - How many events are intentionally and unintentionally discarded.
    - Any changes in the number of requests and errors for each component over the previous week.

You can export a health graph to a dashboard, notebook, or monitor. The exported graph shows you that the metric is grouped by the specific pipeline and component tags.

## View the status of your Workers

To view graphs of resource usage and data sent through Observability Pipelines Workers:

1. Navigate to [Observability Pipelines][1].
1. Select a pipeline.
1. Click the {{< ui >}}Workers{{< /ui >}} tab to see the Workers' memory and CPU utilization, traffic stats, and any errors.
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/workers_tab.png" alt="The Workers tab showing memory utilization, CPU utilization, events/s, bytes/s, and errors for each Worker." style="width:100%;" >}}
1. Click the {{< ui >}}Latest Deployment & Setup{{< /ui >}} tab to see the deployment status of your Workers.
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/worker_deployment_status.png" alt="The Latest Deployment and Setup tab showing a deployed status for each Worker." style="width:100%;" >}}

## View the status of your pipeline components

To view metrics for a source, processor, or destination:

1. Navigate to [Observability Pipelines][1].
1. Select a pipeline.
1. Click the cog next to the source's, processor's, or destination's name, then select {{< ui >}}View details{{< /ui >}}. The side panel's {{< ui >}}Metrics{{< /ui >}} tab displays health graphs for the component you selected.
1. To copy the component's ID, click the copy icon next to the component's name at the top of the side panel. Use the ID with the `component_id` tag to filter or group [Observability Pipelines metrics][5] for that component.
1. If you want to export a graph to an [incident][2], [dashboard][3], or [notebook][4], click the export icon on the graph. The exported graph shows that the metric is grouped by the specific pipeline and component tags.

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipeline_health_graphs.png" alt="Health graphs showing events in and out, bytes in and out, errors, data dropped, utilization, and buffer events for a pipeline." style="width:35%;" >}}

## Enable out-of-the-box monitors

To view and enable out-of-the-box monitors:

1. Navigate to [Observability Pipelines][1].
1. Click {{< ui >}}Enable monitors{{< /ui >}} in the {{< ui >}}Monitors{{< /ui >}} column for your pipeline.
1. Click {{< ui >}}Start{{< /ui >}} to set up a monitor for one of the suggested use cases.<br>
    The new metric monitor page is configured based on the use case you selected. You can update the configuration to further customize it. See the [Metric monitor documentation][3] for more information.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com//observability-pipelines/
[2]: /incident_response/incident_management/
[3]: /monitors/types/metric/
[4]: /notebooks/
[5]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[6]: https://app.datadoghq.com/dash/integration/32326/observability-pipelines-overview
