---
title: Pipelines Usage Metrics
description: Find the metrics available from Observability Pipelines for building dashboards, notebooks, and monitors.
disable_toc: false
aliases:
  - /observability_pipelines/monitoring/metrics/
further_reading:
- link: "/metrics/summary/"
  tag: "Documentation"
  text: "Learn more about the Metrics Catalog"
- link: "/metrics/explorer/"
  tag: "Documentation"
  text: "Using the Metrics Explorer to explore and analyze your metrics"
- link: "/getting_started/dashboards/"
  tag: "Documentation"
  text: "Getting started with dashboards"
- link: "/getting_started/monitors/"
  tag: "Documentation"
  text: "Getting started with monitors"
- link: "https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/"
  tag: "Blog"
  text: "Route OTel data from AI apps to ClickHouse and Datadog using Observability Pipelines"
---

## Overview

This document lists some of the metrics available from Observability Pipelines. You can:

- Create your own [dashboards][1], [notebooks][2], and [monitors][3] with these metrics.
- Use the [Metrics Catalog][5] to see metadata and tags available for the metrics. You can also see which dashboards, notebooks, monitors, and SLOs are using those metrics.

See [Getting Started with Tags][4] for more information on how to use tags to group metrics by specific pipelines, Workers, and components.

All metrics are tagged with the following:

`pipeline_id`
: The UUID of the pipeline.

`worker_uuid`
: The UUID of the Worker emitting the metric.

`op_worker_version`
: The version of the Worker emitting the metric.

`rc_version`
: The configuration version number, incremented each time the pipeline is updated.

`pipeline_name`
: The name of the pipeline when it was last deployed or updated. Available in Worker version 2.18 and later.

**Notes**:
- Every Worker also runs an internal pipeline that collects the Worker's own telemetry (metrics and logs) and sends it to Datadog. The components in this internal pipeline have a `component_id` tag whose value starts with an underscore (`_`). To exclude these metrics from your queries, use `!component_id:_*`.
- Metrics ending in `_total` report a count for each time interval, so their raw value does not increase monotonically.

## Estimated usage metric

Observability Pipelines ingested bytes
: **Metric**: `datadog.estimated_usage.observability_pipelines.ingested_bytes`
: **Description**: The volume of data ingested by Observability Pipelines. See [Estimated Usage Metrics][6] for more information.

## Host metrics

These metrics provide information about the host running the Observability Pipelines Worker.

Available memory
: **Metric**: `pipelines.host.memory_available_bytes`
: **Description:** The number of bytes of memory available for new allocations on the host.

Bytes in
: **Metric**: `pipelines.host.network_receive_bytes_total`
: **Description:** The number of bytes received by the host on all interfaces. Use the `device` tag to filter per interface, for example `device:eth0`.

Bytes out
: **Metric**: `pipelines.host.network_transmit_bytes_total`
: **Description:** The number of bytes sent by the host on all interfaces. Use the `device` tag to filter per interface.

CPU time
: **Metric**: `pipelines.host.cpu_seconds_total`
: **Description:** The total CPU time consumed by the host, broken down by mode (user, system, idle, and so on) and CPU core.

Disk read/write bytes
: **Metric**: `pipelines.host.disk_read_bytes_total`, `pipelines.host.disk_written_bytes_total`
: **Description:** The number of bytes read from and written to all disks on the host.

Host uptime
: **Metric**: `pipelines.host.uptime`
: **Description:** The amount of time since the host was started, in seconds.

Load average
: **Metric**: `pipelines.host.load1`, `pipelines.host.load5`, `pipelines.host.load15`
: **Description:** The host's system load average over the last 1, 5, and 15 minutes. Load average is the number of processes that are running or waiting to run, and on Linux also includes processes blocked on uninterruptible I/O. Compare the load average value against the `pipelines.host.logical_cpus` value: a load average value near the CPU count indicates full utilization, and a value above it indicates the host is oversubscribed. Not emitted on Workers running in Windows.

Logical CPUs
: **Metric**: `pipelines.host.logical_cpus`
: **Description:** The number of logical CPU threads (hardware threads) available on the host.

Total memory
: **Metric**: `pipelines.host.memory_total_bytes`
: **Description:** The total physical memory (RAM) installed on the host.

## Process metrics

These metrics provide information about the Observability Pipelines Worker process.

CPU cores allocated
: **Metric**: `pipelines.cpu_max_cores`
: **Description:** The number of CPU cores allocated to the Worker, as reported by container or cgroup limits.

CPU usage
: **Metric**: `pipelines.cpu_usage_seconds_total`
: **Description:** The CPU time consumed by the Worker process, in seconds, in both user and system space. The per-second rate of this metric is the number of CPU cores the Worker uses. For example, a rate of `1.5` means the Worker keeps one and a half cores busy. To see how close the Worker is to its CPU limit, compare this rate against `pipelines.cpu_max_cores`.
: **How it is measured:** The Worker adds up the CPU time of every thread it has run since it started, including threads that have exited. As a result, this metric covers all Worker activity: sources, processors, destinations, and background tasks.

Data directory available bytes
: **Metric**: `pipelines.data_dir_available_bytes`
: **Description:** The free storage space remaining on the filesystem where the Worker stores its buffer and state data. Useful for monitoring disk buffers.

Data directory capacity bytes
: **Metric**: `pipelines.data_dir_capacity_bytes`
: **Description:** The total storage capacity of the filesystem where the Worker stores its buffer and state data.

Memory limit
: **Metric**: `pipelines.memory_max_bytes`
: **Description:** The maximum memory the Worker is allowed to use, as set by container or cgroup limits.

Memory usage
: **Metric**: `pipelines.resident_memory_used_bytes`
: **Description:** The amount of RSS memory used by the Worker process in bytes.

Worker uptime
: **Metric**: `pipelines.uptime_seconds`
: **Description:** The amount of time since the Worker process was started, in seconds.

## Worker lifecycle metrics

These metrics track Observability Pipelines Worker lifecycle events.

Worker reloads
: **Metric**: `pipelines.reloaded_total`
: **Description:** The number of times the Worker instance has been reloaded, such as after a configuration change.

Worker stops
: **Metric**: `pipelines.stopped_total`
: **Description:** The number of times the Worker instance has stopped. Use the `reason` tag to determine if the Worker was stopped because of an error. The `reason` value is:<br>&nbsp;&nbsp;&nbsp;&nbsp;- `none` when an error didn't trigger the stop, such as when the Worker received a shutdown signal.<br>&nbsp;&nbsp;&nbsp;&nbsp;- `source_aborted`, `transform_aborted`, or `sink_aborted` when a source, processor, or destination failed while running.<br>&nbsp;&nbsp;&nbsp;&nbsp;- `api_failed` when the Worker API failed to start.<br>&nbsp;&nbsp;&nbsp;&nbsp;- `reload_failed_to_restore` when a configuration reload failed and the Worker couldn't restore the previous configuration.<br><br>**Note**: The metric is available for Worker version 2.26.1 and later.

## Component metrics

These metrics are available for sources, processors, and destinations.

- Use the `component_id` tag to filter or group by individual components. See [Find the component ID][7] for instructions.
- Use the `component_type` tag to filter or group by the type of source, processor, or destination, such as `quota` for the Quota processor.
- Use the `component_kind` tag to filter or group by `source`, `transform` (processor) or `sink` (destination).

{{< tabs >}}
{{% tab "Sources" %}}

### Throughput

Bytes in
: **Metric**: `pipelines.component_received_bytes_total`
: **Description**: The number of raw bytes read from the source's input, before any decoding or transformation.

Events in
: **Metric**: `pipelines.component_received_events_total`
: **Description**: The number of events received by the component.

Events out
: **Metric**: `pipelines.component_sent_events_total`
: **Description**: The number of events the component sends downstream.

Event bytes in
: **Metric**: `pipelines.component_received_event_bytes_total`
: **Description**: The byte size of events received by the component.

Event bytes out
: **Metric**: `pipelines.component_sent_event_bytes_total`
: **Description**: The byte size of events the component sends downstream.

### Errors, data dropped, and timed outs

Errors
: **Metric**: `pipelines.component_errors_total`
: **Description**: The number of errors encountered by the component. Depending on the component, this metric can include an `error_code`, `error_type`, or `reason` tag that describes the error.

Data dropped intentionally or unintentionally
: **Metric**: `pipelines.component_discarded_events_total`
: **Description**: The number of events dropped. **Note**: To break down this metric, use the `intentional:true` tag to filter for events that are intentionally dropped or the `intentional:false` tag for events that are not intentionally dropped.

Timed out events
: **Metric**: `pipelines.component_timed_out_events_total`
: **Description**: The number of events that waited more than 5 seconds to be sent to the first processor and resulted in a HTTP 503 error. This could happen when delivery of events are blocked.
: **Available for**: HTTP-based sources that have a configured timeout, such as the Datadog Agent.

Timed out requests
: **Metric**: `pipelines.component_timed_out_requests_total`
: **Description**: The number of requests that timed out for sources that send events to the Worker in batches using HTTP requests.
: **Available for**: HTTP-based sources that have a configured timeout, such as the Datadog Agent.

### Performance

Send latency
: **Metric**: `pipelines.source_send_latency_seconds`
: **Description**: The time it takes for the source to send a chunk of events to the next component. Available in Worker version 2.16 and later.

Send batch latency
: **Metric**: `pipelines.source_send_batch_latency_seconds`
: **Description**: The time it takes for the source to send a batch, which can contain multiple event chunks, to the next component. Available in Worker version 2.16 and later.

Source lag time
: **Metric**: `pipelines.source_lag_time_seconds`
: **Description**: The difference, in seconds, between an event's own timestamp and when the Worker received it. High values indicate stale or delayed data arriving at the pipeline.

### Buffer

Use these metrics to analyze buffer performance. All metrics are emitted on a one-second interval, unless otherwise stated.

{{% observability_pipelines/metrics/buffer/sources %}}

{{% /tab %}}
{{% tab "Processors" %}}

### Throughput

Events in
: **Metric**: `pipelines.component_received_events_total`
: **Description**: The number of events received by the component.

Events out
: **Metric**: `pipelines.component_sent_events_total`
: **Description**: The number of events the component sends downstream.

Event bytes in
: **Metric**: `pipelines.component_received_event_bytes_total`
: **Description**: The byte size of events received by the component.

Event bytes out
: **Metric**: `pipelines.component_sent_event_bytes_total`
: **Description**: The byte size of events the component sends downstream.

Events included
: **Metric**: `pipelines.included_events_total`
: **Description**: The number of events that matched the processor's filter query and were processed. Events that do not match the filter query skip the processor and continue to the next component.

Event bytes included
: **Metric**: `pipelines.included_event_bytes_total`
: **Description**: The byte size of events that matched the processor's filter query and were processed.

### Errors and data dropped

Errors
: **Metric**: `pipelines.component_errors_total`
: **Description**: The number of errors encountered by the component. Depending on the component, this metric can include an `error_code`, `error_type`, or `reason` tag that describes the error.

Data dropped intentionally or unintentionally
: **Metric**: `pipelines.component_discarded_events_total`
: **Description**: The number of events dropped. **Note**: To break down this metric, use the `intentional:true` tag to filter for events that are intentionally dropped or the `intentional:false` tag for events that are not intentionally dropped.

### Performance

CPU usage
: **Metric**: `pipelines.component_cpu_usage_ns_total`
: **Description**: The CPU time consumed by a processor, in nanoseconds. Use this metric to attribute CPU cost to individual processors. Divide its per-second rate by 1,000,000,000 to get the number of CPU cores the processor uses. Available in Worker version 2.18 and later.
: **How it is measured**: A processor can run on several threads at the same time. Each time the processor runs on a thread, the Worker adds that thread's CPU time for the run to this metric.
: **Note**: In Worker version 2.26 and later, this metric is available for all processors. The sum of this metric across all processors, converted to seconds, does not match `pipelines.cpu_usage_seconds_total`, because this metric does not include CPU time from sources, destinations, or some Worker background tasks. In Worker versions 2.18 through 2.25, this metric is available only for the processors in the following lists.<ul><li><strong>Log processors</strong>:<ul><li>Custom Processor</li><li>Dedupe</li><li>Enrichment Table</li><li>Grok Parser</li><li>Parse JSON</li><li>Parse XML</li><li>Reduce</li><li>Remap to OCSF</li><li>Sensitive Data Scanner</li><li>Split Array</li><li>Throttle</li></ul></li><li><strong>Metrics processors</strong>:<ul><li>Aggregate</li><li>Tag Cardinality Limit</li></ul></li></ul>

Utilization
: **Metric**: `pipelines.utilization`
: **Description**: The component's activity. A value of `0` indicates an idle component that is waiting for input. A value close to `1` indicates a component that is never idle, meaning that the component is likely a bottleneck in the processing topology that is creating backpressure. This might cause events to be dropped.

### Buffer

Use these metrics to analyze buffer performance. All metrics are emitted on a one-second interval, unless otherwise stated.

{{% observability_pipelines/metrics/buffer/processors %}}

{{% /tab %}}
{{% tab "Destinations" %}}

### Throughput

Bytes out
: **Metric**: `pipelines.component_sent_bytes_total`
: **Description**: The number of raw bytes written to the destination's output, after encoding and transformations.

Events in
: **Metric**: `pipelines.component_received_events_total`
: **Description**: The number of events received by the component.

Events out
: **Metric**: `pipelines.component_sent_events_total`
: **Description**: The number of events the component sends downstream.

Event bytes in
: **Metric**: `pipelines.component_received_event_bytes_total`
: **Description**: The byte size of events received by the component.

Event bytes out
: **Metric**: `pipelines.component_sent_event_bytes_total`
: **Description**: The byte size of events the component sends downstream.

### Errors and data dropped

Errors
: **Metric**: `pipelines.component_errors_total`
: **Description**: The number of errors encountered by the component. Depending on the component, this metric can include an `error_code`, `error_type`, or `reason` tag that describes the error.

Data dropped intentionally or unintentionally
: **Metric**: `pipelines.component_discarded_events_total`
: **Description**: The number of events dropped. **Note**: To break down this metric, use the `intentional:true` tag to filter for events that are intentionally dropped or the `intentional:false` tag for events that are not intentionally dropped.

### Performance

Utilization
: **Metric**: `pipelines.utilization`
: **Description**: The component's activity. A value of `0` indicates an idle component that is waiting for input. A value close to `1` indicates a component that is never idle, meaning that the component is likely a bottleneck in the processing topology that is creating backpressure. This might cause events to be dropped.

### Buffer

Use these metrics to analyze buffer performance. All metrics are emitted on a one-second interval, unless otherwise stated.

{{% observability_pipelines/metrics/buffer/destinations %}}

#### Deprecated buffer metrics

{{% observability_pipelines/metrics/buffer/deprecated_destination_metrics %}}

{{% /tab %}}
{{< /tabs >}}

## HTTP server metrics

These metrics are emitted by sources that receive data over HTTP, such as the Datadog Agent, HTTP/S Server, OpenTelemetry, and Splunk HEC sources.

- Use the `component_id` tag to filter or group by individual components.
- Use the `component_type` tag to filter or group by the source type.

`pipelines.http_server_requests_received_total`
: **Description**: The number of HTTP requests received.
: **Metric type**: count

`pipelines.http_server_responses_sent_total`
: **Description**: The number of HTTP responses sent.
: **Metric type**: count

`pipelines.http_server_handler_duration_seconds`
: **Description**: The time spent handling an HTTP request.
: **Metric type**: distribution

## HTTP client metrics

These metrics are emitted by destinations that send data over HTTP, including:

- CrowdStrike NG-SIEM
- Datadog Logs
- Datadog Metrics
- Elasticsearch
- Google SecOps
- HTTP Client destination
- Microsoft Sentinel
- New Relic
- OpenSearch
- SentinelOne
- Splunk HEC

**Note**: AWS-based destinations (such as Amazon S3, Amazon OpenSearch, and Amazon Security Lake) do not emit these metrics.

- Use the `component_id` tag to filter or group by individual components.
- Use the `component_type` tag to filter or group by the destination type.

`pipelines.http_client_requests_sent_total`
: **Description**: The number of HTTP requests sent, tagged by request method.
: **Metric type**: count

`pipelines.http_client_responses_total`
: **Description**: The number of HTTP responses received, tagged by response status.
: **Metric type**: count

`pipelines.http_client_errors_total`
: **Description**: The number of HTTP client errors, tagged by error kind.
: **Metric type**: count

`pipelines.http_client_rtt_seconds`
: **Description**: The round-trip time, in seconds, for HTTP requests, from when the request is sent to when the final response or error is received.
: **Metric type**: distribution

`pipelines.http_client_response_rtt_seconds`
: **Description**: The round-trip time, in seconds, of HTTP requests, tagged by response status.
: **Metric type**: distribution

`pipelines.http_client_error_rtt_seconds`
: **Description**: The round-trip time, in seconds, of HTTP requests that resulted in an error, tagged by error kind.
: **Metric type**: distribution

## Adaptive concurrency metrics

These metrics provide information about the adaptive concurrency controller, which automatically tunes how many in-flight HTTP requests a destination allows based on observed response times. They are emitted by destinations that send data over HTTP, including AWS-based destinations.

- Use the `component_id` tag to filter or group by individual components.
- Use the `component_type` tag to filter or group by the destination type.

`pipelines.active_endpoints`
: **Description**: The number of destination endpoints that are marked healthy.
: **Metric type**: gauge

`pipelines.adaptive_concurrency_limit`
: **Description**: The concurrency limit for HTTP requests to this destination, automatically adjusted by the adaptive concurrency controller based on response times.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_in_flight`
: **Description**: The number of HTTP requests in flight to a destination, compared against the adaptive concurrency limit to determine when to throttle.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_reached_limit`
: **Description**: Whether the adaptive concurrency controller reached its computed limit (`1`) or not (`0`) during the last measurement interval.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_back_pressure`
: **Description**: Whether the adaptive concurrency controller detected back pressure (`1`) or not (`0`) during the last measurement interval.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_averaged_rtt`
: **Description**: The smoothed average round-trip time (RTT), in seconds, for HTTP requests to this destination, used as the baseline for adaptive concurrency calculations.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_observed_rtt`
: **Description**: The round-trip time (RTT), in seconds, observed for the most recent HTTP request to this destination.
: **Metric type**: distribution

`pipelines.adaptive_concurrency_past_rtt_mean`
: **Description**: The historical mean RTT, in seconds, for HTTP requests to this destination, used as the long-term baseline for adaptive concurrency adjustments.
: **Metric type**: distribution

## Log signature metrics

These metrics are emitted when log signature collection is enabled on the Worker. Log signature collection groups the logs sent to each destination into signature buckets for anomaly detection.

- Use the `output_component_id` tag to filter or group by the destination the signatures are collected for.

`pipelines.log_signatures_dropped_logs_total`
: **Description**: The number of logs not counted in log signature collection because the limit on unflushed signature buckets for a destination was reached. Tagged by `reason`, such as `max_buckets_reached`.
: **Metric type**: count

`pipelines.log_signatures_flushed_buckets`
: **Description**: The number of distinct signature buckets held for a destination right before they are flushed.
: **Metric type**: gauge

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /getting_started/dashboards/
[2]: /notebooks/
[3]: /getting_started/monitors/
[4]: /getting_started/tagging/
[5]: https://app.datadoghq.com/metric/catalog
[6]: https://docs.datadoghq.com/account_management/billing/usage_metrics/
[7]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#find-the-component-id
