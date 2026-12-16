---
title: Configure Durable OpenTelemetry Collectors on Kubernetes
description: Configure your OpenTelemetry Collectors and Observability Pipelines Workers on Kubernetes to distribute load evenly, scale correctly, and avoid losing logs and metrics during traffic spikes.
disable_toc: false
further_reading:
- link: "/observability_pipelines/sources/opentelemetry/"
  tag: "Documentation"
  text: "Set up the OpenTelemetry source"
- link: "/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/"
  tag: "Documentation"
  text: "Best practices for scaling Observability Pipelines"
- link: "/observability_pipelines/scaling_and_performance/buffering_and_backpressure/"
  tag: "Documentation"
  text: "Learn about buffering and backpressure"
- link: "/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/"
  tag: "Documentation"
  text: "Configure durable disk buffers on Kubernetes"
---

## Overview

This guide describes how to set up OpenTelemetry (OTel) Collectors that export logs and metrics to Observability Pipelines Workers on Kubernetes. The Workers scale with Horizontal Pod Autoscaling (HPA). With this setup, traffic spreads evenly across Workers, and the autoscaler scales on accurate CPU numbers. The Collector also keeps data in its queue when Workers are saturated.

This guide specifically covers how to:

- [Size and scale the Worker](#size-and-scale-the-worker) by setting CPU requests that match usage.
- [Connect the OpenTelemetry Collector to the Worker](#connect-the-opentelemetry-collector-to-the-worker) by exporting data over OpenTelemetry Protocol (OTLP) to the Worker's Kubernetes service.
- [Set request limits and timeouts](#set-request-limits-and-timeouts) so that the Collector's exporter timeout is longer than the Worker's request timeout.
- [Configure a durable OpenTelemetry Collector](#configure-a-durable-opentelemetry-collector) by enabling a persistent sending queue.
- [Monitor the pipeline](#monitor-the-pipeline) by tracking Worker saturation, rejected and timed-out requests, and data that the Collector drops.

## Size and scale the Worker

The Worker is CPU-bound, and the HPA [calculates CPU utilization as a percentage of each pod's CPU request][1]. The Worker's Helm chart does not set resource limits by default. Configure the Worker's resources so that the HPA receives an accurate signal and pods are not throttled:

- Set `requests.cpu` to the CPU you expect each Worker to use under normal load, such as 4 vCPUs. The HPA measures utilization against this value, and the Kubernetes scheduler reserves it on the node. See [Optimize the instance][2] for sizing guidance based on your data volume.
    - If `requests.cpu` is much lower than actual usage, the HPA reports utilization far above the target and stays at `maxReplicas`, even when traffic is low. This leaves idle pods running and no room for the HPA to scale out during spikes.
    - A low CPU request also lowers the Worker's priority for CPU time. When pods on the same node compete for CPU, Kubernetes [gives more CPU time to pods with larger requests][3]. As a result, the Worker gets less CPU during busy periods.
- Do not set `limits.cpu`. When a container reaches its CPU limit, the kernel [throttles it][3] for the rest of the scheduling period, which increases latency during traffic spikes. Without a CPU limit, the pod can use idle CPU on the node.
- Set memory requests and limits to the same value, with at least 2 GiB per vCPU. See [Memory sizing][4] for more information.
- Set `maxReplicas` well above the number of replicas you run at baseline, so the HPA has room to absorb bursts.

For example, in the Worker's Helm `values.yaml` file:

```yaml
resources:
  requests:
    cpu: 4
    memory: 8Gi
  limits:
    memory: 8Gi
    # No CPU limit, which avoids CPU throttling.

autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 50
  targetCPUUtilizationPercentage: 70
```

If your traffic has frequent spikes, use a lower CPU utilization target, such as 60-65%. A lower target starts new Workers before existing Workers are saturated. See [Best Practices for Scaling Observability Pipelines][5] for more sizing guidance.

## Connect the OpenTelemetry Collector to the Worker

Configure the OpenTelemetry Collector to export logs and metrics over OTLP/HTTP to the Worker's standard (non-headless) ClusterIP service on port 4318:

```yaml
exporters:
  otlphttp/opw:
    endpoint: http://<WORKER_SERVICE_NAME>.<NAMESPACE>.svc.cluster.local:4318
```

Replace `<WORKER_SERVICE_NAME>` and `<NAMESPACE>` with the name and namespace of the Worker's Kubernetes service. You must also configure the Worker's OTel HTTP listener address. See [Send data to the Observability Pipelines Worker][6] for details.

With OTLP/HTTP, the Collector opens a pool of connections through the ClusterIP service. Kubernetes distributes those connections across all Worker pods, including pods that the HPA adds after the Collector starts.

### OTLP/gRPC load balancing

gRPC keeps long-lived connections. OpenTelemetry Collector versions earlier than v0.103.0 use the `pick_first` load balancing policy by default. With `pick_first`, the Collector connects to the first Worker pod it can reach and sends all requests to that pod until the connection fails. Under load, a few Workers become saturated while the others stay idle, and adding replicas does not help.

If you must use OTLP/gRPC, set the load balancing policy to `round_robin` to spread requests across Worker pods. `round_robin` is the default in Collector v0.103.0 and later:

```yaml
exporters:
  otlp/opw:
    endpoint: dns:///<WORKER_SERVICE_NAME>-headless.<NAMESPACE>.svc.cluster.local:4317
    balancer_name: round_robin
```

The `-headless` suffix points to the headless service that the Worker Helm chart creates by default (`serviceHeadless.enabled: true`). A headless service's DNS name resolves to the IP address of each Worker pod, which `round_robin` needs to spread requests across pods. The standard ClusterIP service resolves to a single virtual IP.

<div class="alert alert-warning">Even with <code>round_robin</code>, the gRPC client resolves DNS again only when a connection fails. Collectors that are already connected do not send traffic to Worker pods that the HPA adds during scale-out. Use OTLP/HTTP if your Workers autoscale.</div>

## Set request limits and timeouts

How a saturated Worker responds to the Collector depends on the Worker version.

### Worker version 2.23.0 and later

Starting with Worker version 2.23.0, the [OpenTelemetry source][7] limits the number of concurrent requests and how long each request can take to process. When a Worker reaches either limit, it immediately responds with a retryable error, such as `429` or `503` for OTLP/HTTP. The Collector keeps the data in its queue and retries the request later.

| Condition                          | Default                 | OTLP/HTTP response | OTLP/gRPC response |
|------------------------------------|-------------------------|--------------------|--------------------|
| Concurrent request limit reached   | 100 requests per Worker | `429`              | `14 UNAVAILABLE`   |
| Request processing timeout reached | 30 seconds              | `503`              | `14 UNAVAILABLE`   |

**Note**: Over OTLP/HTTP, the Collector retries only `429`, `502`, `503`, and `504` responses. It treats other errors, including `500`, as permanent and does not retry them.

To use request limits, complete the following steps:

1. [Upgrade the Worker][10] to version 2.23.0 or later.
1. Set the Collector's exporter `timeout` to a value longer than the Worker's request timeout. If the Collector times out first, it cancels requests before the Worker can respond. See the [How canceled requests affect Worker metrics](#how-canceled-requests-affect-worker-metrics) section.

The Collector's default exporter timeout is 30 seconds for `otlphttp` and 5 seconds for `otlp` (gRPC). Both defaults are equal to or shorter than the Worker's 30-second default, so with default settings, the Collector times out first.

For example, set the Worker's request timeout to 10 seconds in the Helm `values.yaml` file:

```yaml
env:
  - name: DD_OP_SOURCE_OTEL_REQUEST_TIMEOUT_SECS
    value: "10"
```

Then, set the Collector's exporter timeout to 15 seconds:

```yaml
exporters:
  otlphttp/opw:
    endpoint: http://<WORKER_SERVICE_NAME>.<NAMESPACE>.svc.cluster.local:4318
    timeout: 15s
```

A shorter Worker timeout returns the request to the Collector's queue sooner. The Collector can then retry it while the traffic spike is still in progress. To change the concurrent request limit, set `DD_OP_SOURCE_OTEL_MAX_CONCURRENT_REQUESTS`. The limit applies to each Worker, so the total number of concurrent requests that your Workers can accept grows as you add replicas.

<div class="alert alert-info">Request limits make a saturated Worker respond, but they do not spread load across Workers. If you use gRPC with the <code>pick_first</code> policy, retries still go to the same saturated Worker. See the <a href="#otlpgrpc-load-balancing">OTLP/gRPC load balancing</a> section for more information.</div>

### Worker version 2.22.x and earlier

On Worker versions 2.22.x and earlier, a saturated Worker applies [backpressure][8] and responds only when there is room in the pipeline. As a result, responses are slow. If the Collector's request times out first, the Collector cancels the request and retries it, usually to the same Worker. See the [How canceled requests affect Worker metrics](#how-canceled-requests-affect-worker-metrics) section.

### How canceled requests affect Worker metrics

On all Worker versions, the Worker reports the events in a canceled request as dropped, even though it never acknowledged them to the Collector. The Worker reports these drops with the message `Source send interrupted mid-flight`. See [Source send interrupted mid-flight][9] for more information.

The Worker counts these events in the `pipelines.component_discarded_events_total` metric, with the `intentional:false` tag, each time the Collector cancels a request. If the Collector retries the same batch several times before it succeeds, the Worker reports several drops for data that was delivered.

The Worker is not notified when the Collector stops retrying a request, so Worker metrics cannot show whether data was eventually delivered or lost. To check whether the Collector dropped data, see the [OpenTelemetry Collector metrics and logs](#opentelemetry-collector-metrics-and-logs) section.

## Configure a durable OpenTelemetry Collector

By default, the OpenTelemetry Collector retries failed requests to the Worker. However, it holds pending data in memory and stops retrying a batch after 5 minutes. You can change this limit with `retry_on_failure.max_elapsed_time`. To keep data during longer traffic spikes or Collector restarts, enable both of these Collector settings:

- `sending_queue` with a `file_storage` extension, so queued batches are written to disk and survive Collector restarts.
- `retry_on_failure` with exponential backoff.

For example:

```yaml
extensions:
  file_storage/queue:
    directory: /var/lib/otelcol/queue
    timeout: 10s
    compaction:
      on_start: true
      directory: /var/lib/otelcol/queue/compaction
      max_transaction_size: 65536

exporters:
  otlphttp/opw:
    endpoint: http://<WORKER_SERVICE_NAME>.<NAMESPACE>.svc.cluster.local:4318
    timeout: 15s
    retry_on_failure:
      enabled: true
      initial_interval: 5s
      max_interval: 30s
      max_elapsed_time: 900s
    sending_queue:
      enabled: true
      storage: file_storage/queue
      queue_size: 10000
      num_consumers: 10

service:
  extensions: [file_storage/queue]
  pipelines:
    logs:
      exporters: [otlphttp/opw]
    metrics:
      exporters: [otlphttp/opw]
```

Mount the queue directory on a volume that persists across Collector restarts.

Keep `max_elapsed_time` set to a finite value. If you set it to `0` (retry forever), every queue consumer can get stuck retrying during an extended outage. The queue then fills up, and the Collector rejects new data. The persistent queue keeps data durable.

To also buffer data on the Worker when a destination is slow or unavailable, see [Configure Durable Disk Buffers on Kubernetes][11].

### Choose what happens when the queue is full

The value to use for `sending_queue.block_on_overflow` depends on how the Collector receives logs. The setting also applies to metrics pipelines, but the following guidance covers only logs.

{{< tabs >}}
{{% tab "Applications send OTLP to the Collector" %}}

When applications push logs to the Collector with an OTel SDK, blocking the Collector's queue moves backpressure to the application's SDK. The SDK's batch processor holds a limited number of records (2048 by default) and drops logs after that limit is reached.

Leave `block_on_overflow` set to `false` (the default), and increase `queue_size` so that the persistent queue can absorb traffic spikes.

{{% /tab %}}
{{% tab "Collector reads log files" %}}

When the Collector reads log files with the `filelog` receiver, set `block_on_overflow: true`. When the queue is full, the Collector stops reading files, and the log files act as the buffer. The amount of data you can buffer depends on your log rotation settings. For example, kubelet's defaults keep five 10 MiB files per container.

Also configure the `filelog` receiver so that read positions are saved across restarts. By default, the receiver keeps file offsets only in memory and starts at the end of each file. As a result, a Collector restart skips any unread logs:

```yaml
receivers:
  filelog:
    include: [/var/log/pods/*/*/*.log]
    storage: file_storage/queue
    start_at: beginning

exporters:
  otlphttp/opw:
    sending_queue:
      enabled: true
      storage: file_storage/queue
      block_on_overflow: true
```

{{% /tab %}}
{{< /tabs >}}

## Monitor the pipeline

Monitor both the Worker and the Collector, because each one shows a different part of the pipeline:

- [Worker metrics](#worker-metrics) show whether Workers are saturated, rejecting requests, or timing out.
- [OpenTelemetry Collector metrics and logs](#opentelemetry-collector-metrics-and-logs) show whether the Collector dropped data that it could not send to the Worker. The Worker cannot report this data because it never receives it.

### Worker metrics

Worker version 2.23.0 and later emits the following metrics for the OpenTelemetry source:

`pipelines.component_request_active`
: **Description**: Number of requests the Worker is processing. See the [Monitor Worker saturation](#monitor-worker-saturation) section for information on monitoring the metric.
: **Metric type**: Gauge

`pipelines.component_request_concurrency_limit`
: **Description**: Maximum number of concurrent requests the Worker accepts.
: **Metric type**: Gauge

`pipelines.component_load_shed_requests_total`
: **Description**: Number of requests rejected because the concurrent request limit was reached. Tagged by `protocol` (`http` or `grpc`). See the [Monitor rejected and timed-out requests](#monitor-rejected-and-timed-out-requests) section for information on monitoring the metric.
: **Metric type**: Counter

`pipelines.component_timed_out_requests_total`
: **Description**: Number of requests that reached the processing timeout. Tagged by `protocol` (`http` or `grpc`). See the [Monitor rejected and timed-out requests](#monitor-rejected-and-timed-out-requests) section for information on monitoring the metric.
: **Metric type**: Counter

#### Monitor Worker saturation

Saturation is the number of active requests divided by the concurrent request limit. When saturation reaches 1, the Worker rejects new requests, so set the alert threshold below 1.

Group the queries by host so that you get a separate alert for each Worker. An average across all Workers can look healthy when a few Workers are saturated and the rest are idle.

1. Navigate to [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Metric{{< /ui >}}][12].
1. Select {{< ui >}}Threshold Alert{{< /ui >}}.
1. In {{< ui >}}Define the metric{{< /ui >}}, configure query {{< ui >}}a{{< /ui >}}:
    - {{< ui >}}Metric{{< /ui >}}: Enter `pipelines.component_request_active`.
    - {{< ui >}}from{{< /ui >}}: Enter `pipeline_id:<PIPELINE_ID>`, replacing `<PIPELINE_ID>` with the ID of the pipeline.
    - {{< ui >}}Aggregation{{< /ui >}}: Select {{< ui >}}max by{{< /ui >}} and `host` in the dropdown menus.
1. Click {{< ui >}}Add Query{{< /ui >}} and configure query {{< ui >}}b{{< /ui >}}:
    - {{< ui >}}Metric{{< /ui >}}: Enter `pipelines.component_request_concurrency_limit`.
    - {{< ui >}}from{{< /ui >}}: Enter `pipeline_id:<PIPELINE_ID>`, replacing `<PIPELINE_ID>` with the ID of the pipeline.
    - {{< ui >}}Aggregation{{< /ui >}}: Select {{< ui >}}max by{{< /ui >}} and `host` in the dropdown menus.
1. Click {{< ui >}}Add Formula{{< /ui >}} and enter `a / b`.
1. In {{< ui >}}Set alert conditions{{< /ui >}}, trigger the alert when the evaluated value is {{< ui >}}above{{< /ui >}} the threshold. For example, set the {{< ui >}}Alert threshold{{< /ui >}} to `0.9` and the {{< ui >}}Warning threshold{{< /ui >}} to `0.8`.
1. In {{< ui >}}Configure notifications & automations{{< /ui >}}, enter a name for the monitor, write the notification message, and add the teams or services to notify. See [Notifications][13] for more information.
1. Click {{< ui >}}Create{{< /ui >}}.

#### Monitor rejected and timed-out requests

The following metrics can help you determine why Workers can't keep up with incoming requests:

- `pipelines.component_load_shed_requests_total`: An increase means the Workers receive more requests than they can accept. Either you need more Workers, or traffic is reaching too few Workers.
- `pipelines.component_timed_out_requests_total`: An increase without an increase in rejected requests (`pipelines.component_load_shed_requests_total`) means accepted requests take too long to process. This usually indicates a slow or unavailable destination. See [Buffering and Backpressure][8] and [Configure Durable Disk Buffers on Kubernetes][11].

To create a monitor for each metric:

1. Navigate to [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Metric{{< /ui >}}][12].
1. Select {{< ui >}}Threshold Alert{{< /ui >}}.
1. In {{< ui >}}Define the metric{{< /ui >}}, configure the query:
    - {{< ui >}}Metric{{< /ui >}}: Enter the metric for this monitor: `pipelines.component_load_shed_requests_total` or `pipelines.component_timed_out_requests_total`.
    - {{< ui >}}from{{< /ui >}}: Enter `pipeline_id:<PIPELINE_ID>`, replacing `<PIPELINE_ID>` with the ID of the pipeline.
    - {{< ui >}}Aggregation{{< /ui >}}: Select {{< ui >}}sum by{{< /ui >}} and `host` in the dropdown menus.
1. In {{< ui >}}Set alert conditions{{< /ui >}}, evaluate the {{< ui >}}sum{{< /ui >}} of the query over the {{< ui >}}last 5 minutes{{< /ui >}}. Trigger the alert when the evaluated value is {{< ui >}}above{{< /ui >}} `0`.
1. In {{< ui >}}Configure notifications & automations{{< /ui >}}, enter a name for the monitor, write the notification message, and add the teams or services to notify. See [Notifications][13] for more information.
1. Click {{< ui >}}Create{{< /ui >}}.

### OpenTelemetry Collector metrics and logs

#### Collector metrics

The following OpenTelemetry Collector metrics show whether the Collector dropped data or its queue is full. The Worker cannot report data that the Collector drops.

{{< tabs >}}
{{% tab "Logs" %}}

`otelcol_exporter_send_failed_log_records`
: **Description**: Number of log records that the Collector failed to send after retries ran out. See [Receive failures][1] in the OpenTelemetry documentation for more information.
: **Metric type**: Counter

`otelcol_exporter_enqueue_failed_log_records`
: **Description**: Number of log records that the Collector could not add to a full sending queue. See [Queue length][2] in the OpenTelemetry documentation for more information.
: **Metric type**: Counter

`otelcol_exporter_queue_size`
: **Description**: Number of batches in the sending queue. Compare it to `otelcol_exporter_queue_capacity`. See [Queue length][2] in the OpenTelemetry documentation for more information.
: **Metric type**: Gauge

[1]: https://opentelemetry.io/docs/collector/internal-telemetry/#receive-failures
[2]: https://opentelemetry.io/docs/collector/internal-telemetry/#queue-length

{{% /tab %}}
{{% tab "Metrics" %}}

`otelcol_exporter_send_failed_metric_points`
: **Description**: Number of metric points that the Collector failed to send after retries ran out. See [Receive failures][1] in the OpenTelemetry documentation for more information.
: **Metric type**: Counter

`otelcol_exporter_enqueue_failed_metric_points`
: **Description**: Number of metric points that the Collector could not add to a full sending queue. See [Queue length][2] in the OpenTelemetry documentation for more information.
: **Metric type**: Counter

`otelcol_exporter_queue_size`
: **Description**: Number of batches in the sending queue. Compare it to `otelcol_exporter_queue_capacity`. See [Queue length][2] in the OpenTelemetry documentation for more information.
: **Metric type**: Gauge

[1]: https://opentelemetry.io/docs/collector/internal-telemetry/#receive-failures
[2]: https://opentelemetry.io/docs/collector/internal-telemetry/#queue-length

{{% /tab %}}
{{< /tabs >}}

#### Collector logs

The Collector also logs each retry at the `info` level with the following message:

```text
Exporting failed. Will retry the request after interval.
```

If the Worker reports `Source send interrupted mid-flight` errors or an increase in `pipelines.component_discarded_events_total` with the `intentional:false` tag, search your Collector logs for this message during the same time frame. If the message appears, the Collector retried the requests that the Worker reported as dropped. To confirm that the retries succeeded, check that `otelcol_exporter_send_failed_log_records` or `otelcol_exporter_send_failed_metric_points` did not increase during that time frame. See the [How canceled requests affect Worker metrics](#how-canceled-requests-affect-worker-metrics) section for more information.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/#how-does-a-horizontalpodautoscaler-work
[2]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#optimize-the-instance
[3]: https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#how-pods-with-resource-limits-are-run
[4]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#memory-sizing
[5]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[6]: /observability_pipelines/sources/opentelemetry/#send-data-to-the-observability-pipelines-worker
[7]: /observability_pipelines/sources/opentelemetry/
[8]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
[9]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#source-send-interrupted-mid-flight
[10]: /observability_pipelines/guide/upgrade_worker/
[11]: /observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/
[12]: https://app.datadoghq.com/monitors/create/metric
[13]: /monitors/notify/
