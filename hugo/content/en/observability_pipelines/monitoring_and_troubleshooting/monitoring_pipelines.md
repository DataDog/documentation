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
    - An Observability Pipelines Worker has high CPU or memory usage.
    - A component is emitting errors or dropping data.
    - A destination's buffer is dropping data or filling up, or a destination is receiving HTTP errors.
    - A quota or the pipeline's quota bucket limit is almost reached.
    - The Spike Protection processor detects a spike or is close to its log group limit.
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

### Available monitors

The following out-of-the-box monitors are available for each pipeline. The conditions are the default settings, which you can change when you create the monitor.

[Buffer(s) dropping data](#buffers-dropping-data)
: **Alert condition**: A buffer drops one or more events in 15 minutes.
: **Metrics**: `pipelines.buffer_discarded_events_total`

[Component(s) dropping data](#components-dropping-data)
: **Alert condition**: A component unintentionally drops one or more events in 15 minutes.
: **Metrics**: `pipelines.component_discarded_events_total`

[Component(s) producing errors](#components-producing-errors)
: **Alert condition**: A component emits one or more errors in 15 minutes.
: **Metrics**: `pipelines.component_errors_total`

[Destination disk buffer filling up](#destination-disk-buffer-filling-up)
: **Alert condition**: A destination's disk buffer usage goes above 90% of its capacity in 15 minutes. Warns at 80%.
: **Metrics**: `pipelines.buffer_size_bytes`, `pipelines.buffer_max_size_bytes`

[Destination receiving HTTP errors](#destination-receiving-http-errors)
: **Alert condition**: More than 10% of a destination's HTTP requests fail over 15 minutes.
: **Metrics**: `pipelines.http_client_responses_total`, `pipelines.http_client_errors_total`

[Quota Usage](#quota-usage)
: **Alert condition**: An individual quota goes above 90% of its limit in 15 minutes. Warns at 80%.
: **Metrics**: `pipelines.quota_fill`

[Quotas](#quotas)
: **Alert condition**: The pipeline uses more than 90% of its available quota buckets in 15 minutes. Warns at 80%.
: **Metrics**: `pipelines.quotas_usage`

[Spike Protection Bucket Usage](#spike-protection-monitors) (Preview)
: **Alert condition**: The pipeline uses more than 90% of its available log group buckets in 15 minutes. Warns at 80%.
: **Metrics**: `pipelines.spike_protection_buckets_usage`

[Spike Protection Triggered](#spike-protection-monitors) (Preview)
: **Alert condition**: The Spike Protection processor receives one or more events from a spiking log group in 5 minutes.
: **Metrics**: `pipelines.spike_protection_triggered_events_total`

[Worker has high CPU usage](#worker-has-high-cpu-usage)
: **Alert condition**: A Worker's average CPU usage is above 85% of its allocated cores over 15 minutes.
: **Metrics**: `pipelines.cpu_usage_seconds_total`, `pipelines.cpu_max_cores`

[Worker has high memory usage](#worker-has-high-memory-usage)
: **Alert condition**: A Worker's average memory usage is above 85% of its memory limit over 15 minutes.
: **Metrics**: `pipelines.resident_memory_used_bytes`, `pipelines.memory_max_bytes`

### Troubleshoot Worker alerts

#### Worker has high CPU usage

Sustained high CPU usage can cause the Worker to fall behind, which increases backpressure and the risk of dropped data. To reduce CPU usage:

- Compare your Workers to the [CPU sizing][6] and [capacity planning][7] recommendations.
- If CPU usage is high relative to your data volume, check for CPU-intensive processors, such as Sensitive Data Scanner, Custom Processor, or a Quota processor with many partitions. Use the `pipelines.component_cpu_usage_ns_total` [metric][5] to compare CPU usage between processors.
- [Scale horizontally][8] by adding Workers.

#### Worker has high memory usage

If a Worker runs out of memory, it can be terminated and lose in-flight data. To reduce memory usage:

- Compare your Workers to the [memory sizing][9] recommendation. Memory usage increases with the number of destinations because of buffering and batching.
- Check the Worker's CPU and buffer metrics. High memory usage can be a symptom of backpressure.
- Check for Sample or Quota processors that group by high-cardinality fields, such as `message`. Group by fields with a limited number of values instead.

### Troubleshoot component alerts

#### Component(s) producing errors

Components can emit errors when they process data in unexpected formats or interact with external resources. To find the cause:

- Group the `pipelines.component_errors_total` metric by the `error_code`, `error_type`, and `reason` tags.
- Search the Worker logs for the component ID to find the error message.
- See [Troubleshooting][10] for the resolutions to common errors, such as missing environment variables, too many open files, and timestamp conversion errors.

#### Component(s) dropping data

This monitor only tracks events that are dropped unintentionally. It does not alert on events that are dropped by design, such as events removed by a Filter processor. To find the cause:

- Check the component's utilization and [buffer metrics][11] to see if the component is receiving more data than it can process.
- Move Sample and Filter processors earlier in the pipeline to reduce the volume that reaches the component.
- If the component is a Sensitive Data Scanner processor, see [Best practices to optimize performance][12].
- [Scale horizontally][8] by adding Workers.

### Troubleshoot destination alerts

#### Buffer(s) dropping data

A destination buffer drops data if it is full and its on-full behavior is set to `drop newest`, or if it is a disk buffer that encounters errors. To prevent data loss:

- Check if the destination is slow or unavailable, which causes events to accumulate in the buffer.
- Set the [on-full behavior][13] to `block` and increase the buffer size. **Note**: If a buffer set to `block` is full, all of the pipeline's destinations are blocked.
- For disk buffers, confirm that the disk has enough space and I/O capacity. On Kubernetes, also confirm that [persistent volumes][14] are enabled.

#### Destination disk buffer filling up

A disk buffer fills up when the destination can't send events as fast as it receives them. When the buffer is full, it blocks or drops incoming events, based on its [on-full behavior][13]. To reduce buffer usage:

- Check the destination's HTTP metrics and the Worker logs for failed or retried requests.
- If the destination is healthy but can't keep up, add Workers or reduce the volume sent to the destination.
- If the pipeline has multiple destinations and you can accept data loss for this destination, set its on-full behavior to `drop newest` so that it does not block the other destinations.

#### Destination receiving HTTP errors

Failed requests include `4xx` and `5xx` responses and request errors, such as timeouts. Some destinations retry failed requests, which can fill the buffer. To find the cause:

- Group the `pipelines.http_client_responses_total` metric by the `status` tag to see which response codes the destination returns.
- Check the Worker logs for the destination's component ID.

This monitor only applies to destinations that emit [HTTP client metrics][15].

### Troubleshoot processor alerts

#### Quota Usage

When a quota reaches its limit, the Quota processor applies the configured action to additional events, such as dropping them. To avoid reaching the limit:

- Confirm that the increase in volume is expected and not caused by an upstream issue.
- Reduce the volume before it reaches the Quota processor. For quotas based on the number of events, use the Sample or Filter processor. For quotas based on bytes, you can also use the Edit Fields processor to remove attributes.
- If you can't drop data, send events that exceed the quota to an overflow destination.
- If the Worker also logs `Failed to sync quota state` errors, check the number of Workers in your organization against the [Quota processor limits][16].

#### Quotas

Each unique partition value uses a separate bucket, and each pipeline has a [bucket limit][16]. To reduce bucket usage:

- Avoid partitioning by high-cardinality fields.
- Replace Quota processors that have a limit of `0` with Filter processors.
- If you need more buckets, [contact support][17].

#### Spike Protection monitors

The Spike Protection processor is in Preview. See [Manage spikes][18] to review, dismiss, or delete a spike, and [Limits][19] for more information on the log group limit. To reduce bucket usage, group by fields with a limited number of values, such as `service` or `env`.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com//observability-pipelines/
[2]: /incident_response/incident_management/
[3]: /monitors/types/metric/
[4]: /notebooks/
[5]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[6]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#cpu-sizing
[7]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#capacity-planning-and-scaling
[8]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#horizontal-scaling
[9]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#memory-sizing
[10]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/
[11]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[12]: /observability_pipelines/processors/sensitive_data_scanner/#best-practices-to-optimize-performance
[13]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[14]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#kubernetes-persistent-volumes
[15]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#http-client-metrics
[16]: /observability_pipelines/processors/quota/#limits
[17]: /help/
[18]: /observability_pipelines/processors/spike_protection/#manage-spikes
[19]: /observability_pipelines/processors/spike_protection/#limits
