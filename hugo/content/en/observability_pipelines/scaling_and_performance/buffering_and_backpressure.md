---
title: Buffering and Backpressure
description: Learn how Observability Pipelines uses buffering and backpressure to handle destination outages, and how to configure destination buffer settings.
disable_toc: false
aliases:
  - /observability_pipelines/performance/
  - /observability_pipelines/scaling_and_performance/handling_load_and_backpressure/
further_reading:
- link: "observability_pipelines/set_up_pipelines#set-up-a-pipeline"
  tag: "Documentation"
  text: "Set up a pipeline"
- link: "observability_pipelines/sources"
  tag: "Documentation"
  text: "Sources"
- link: "observability_pipelines/processors"
  tag: "Documentation"
  text: "Processors"
- link: "observability_pipelines/destinations"
  tag: "Documentation"
  text: "Destinations"
- link: "observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes"
  tag: "Documentation"
  text: "Configure durable disk buffers on Kubernetes"
- link: "https://www.datadoghq.com/architecture/observability-pipelines-a-guide-to-sizing-scaling-and-performance/"
  tag: "Architecture Center"
  text: "Observability Pipelines: A Guide to Sizing, Scaling and Performance"
---

## Overview

Observability Pipelines are designed for durability and to mitigate the impact when destinations are unavailable. If a destination is unavailable (for example, due to connection issues), the Observability Pipelines Worker retries its connection to the destination until the connection is reestablished or the destination times out. During this time, events accumulate in the pipeline components' internal buffers, eventually blocking the source from ingesting new events. This behavior is called **backpressure**.

It is important to consider how backpressure propagates through your architecture in the event of a destination outage. For example, backpressure can block your application from sending logs to Observability Pipelines and those logs may contend for memory or disk resources needed by your service. To prevent backpressure from reaching your application, [configure a destination buffer](#choosing-buffer-types) and size it according to your pipeline's throughput, which helps the Worker absorb backpressure when the destination is unavailable. You may also want to configure the [on-full buffer behavior](#choosing-buffer-on-full-behavior) to `drop newest`, which prevents backpressure by dropping incoming events when the buffer is full. See the [destination buffers section](#destination-buffers) for more information on configurable destination buffers.

All components in the Observability Pipelines Worker have an in-memory buffer to help smooth the handoff of events between components. All sources have a buffer with a capacity of 1,000 events per worker thread. Sources write events to their respective downstream buffer upon ingestion. All processors have an in-memory buffer with a capacity of 100 events, which the processors consume upstream. Source and processor buffers are not configurable.

## Destination buffers

By default, destinations have an in-memory buffer with a capacity of 500 events. This buffer is configurable, enabling you to control these parameters:

- **Buffer type**: Either an in-memory buffer or a disk buffer
- **Buffer size**: The maximum byte capacity of the buffer
- **Buffer on-full behavior**: Determines the overflow behavior of the buffer, either block events and propagate backpressure or drop incoming events to prevent backpressure propagation.

For each of those settings, choose the option that best aligns with your logging strategy.

### Choosing buffer types

**In-memory buffers** prioritize throughput over durability. They can handle significant bandwidth, but memory buffers do not persist between Worker restarts.

Use an in-memory buffer if you want to prevent backpressure from propagating and can accept losing buffered logs on restart.

**Disk buffers** prioritize durability over throughput. Disk buffers write to the page cache first, then flush to disk if the destination doesn't send the data immediately. Disk buffers wait at most 500 ms before calling fsync and flushing a data file to disk. A disk buffer flushes more frequently if a data file fills up to its maximum 128 MB size before the 500 ms has elapsed since the last flush. Disk buffers are ordered, meaning events are sent downstream in the order they were written to the buffer (first in, first out).

Use a disk buffer if you need to mitigate data loss and the throughput of your pipeline is unlikely to be bottlenecked by I/O when flushing to disk.

### Choosing buffer on-full behavior

**Block** (default): If the buffer is full, incoming events are blocked from being written to the buffer. Use this option if you want to help ensure no events are dropped.

**Drop Newest**: If the buffer is full, incoming events are dropped. This allows the source to continue to ingest events and prevents backpressure from propagating back to your application. See [Using buffers with multiple destinations](#using-buffers-with-multiple-destinations) for details on how this works when you have multiple destinations.

This table compares the differences between the memory and disk buffer.

| Property                                                 | Memory Buffer             | Disk Buffer                          |
| -------------------------------------------------------- | ------------------------- | ------------------------------------ |
| Default size                                             | Configurable<br>Minimum buffer size: 1 MB<br>Maximum buffer size: 128 GB | Configurable<br>Minimum buffer size: 256 MB<br> Maximum buffer size: 5 TB<br>**Note**: For Worker versions 2.20.x and older, the maximum buffer size is 500 GB.       |
| Performance                                              | Higher                    | Lower                                |
| Durability through an unexpected Worker restart or crash | None                      | Events flushed to disk latest every 500 ms        |
| Data loss due to an unexpected restart or crash          | All buffered data is lost | Buffered data is retained, except for events written in the last 500 ms that were not yet flushed to disk |
| Data loss on graceful shutdown                           | The Worker attempts to drain buffered events to the destination before exiting. Events that are not drained before the [shutdown time limit](#graceful-shutdown-and-draining) expires may be lost. | The Worker attempts to drain buffered events to the destination before exiting. Events that are not drained remain on disk and are sent after the Worker restarts. |

**Note**: On Kubernetes, disk buffer data persists through a Worker restart or crash only if the persistent volume is retained. See [Configure Durable Disk Buffers on Kubernetes][4] for more information.

### Graceful shutdown and draining

When the Worker receives a `SIGTERM` signal, it stops accepting new events and attempts to drain the events already in the pipeline before exiting:

1. The Worker reports that it is not ready, so it stops receiving new traffic.
1. Sources stop accepting new connections. In-flight requests are completed.
1. Processors finish processing their events.
1. Destinations flush their buffered events downstream.
1. The Worker exits.

The Worker has an internal graceful shutdown time limit, which you can configure with the `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` environment variable. The default is 60 seconds. Components that have not finished draining by the deadline are stopped. Events remaining in memory buffers may be lost, and events remaining in disk buffers stay on disk until the Worker restarts.

If the Worker receives a second `SIGTERM` signal during graceful shutdown, it exits immediately without further draining.

**Notes**:
- On Kubernetes, the pod's `terminationGracePeriodSeconds` setting must be long enough for the Worker to drain its buffers. See [Set the shutdown time limit][5] for how to size it.
- The `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` environment variable is available for Worker versions 2.19.0 and later.

### Changing or removing destination buffers

When you update a running pipeline, the Worker handles existing buffered events based on the destination's previous and new buffer configurations. A destination is considered the same destination if it has the same component ID.

#### Changing a destination

| Previous buffer | Updated buffer | What happens |
| --------------- | -------------- | ------------ |
| Memory or disk | Unchanged | The updated destination reuses the buffer and processes its backlog. If the destination endpoint changed, buffered events are sent to the new endpoint. |
| Memory | Changed memory or disk | The previous destination drains in the background while the updated destination starts with a new buffer. If the Worker stops before the drain completes, events remaining in the previous memory buffer are lost. |
| Disk | Changed disk | The updated destination opens the existing disk buffer and processes its persisted events. |
| Disk | Memory | The updated destination starts with a new memory buffer. Persisted events remain on disk but are inactive. |

#### Removing a destination

| Buffer | What happens |
| ------ | ------------ |
| Memory | The destination drains in the background. If the Worker stops before the drain completes, events remaining in memory are lost. |
| Disk | The destination drains in the background. If the Worker restarts before the drain completes, the remaining events stay persisted on disk but become inactive. |

Background draining continues only while the same Worker process is running. A pipeline update can complete before a background drain finishes.

#### Recovering an inactive disk buffer

To resume processing persisted events, re-add a disk-buffered destination with the same component ID. Before re-adding the destination, wait for the previous background drain to stop and release the buffer lock, or restart the Worker.

If an update introduces a resource conflict, the update waits for the previous destination to stop. This waiting applies only to destinations changed or removed by the current update. A later update does not wait for a destination that is still draining after an earlier update.

### Using buffers with multiple destinations

After your events are sent through your processors, the events go through a fanout to all of your pipeline's destinations. If backpressure propagates to the fanout from any destination, **all** destinations are blocked. No additional events are sent by any destination until the blocked destination resumes sending events successfully.

The `drop_newest` on-full behavior drops incoming events when a destination's buffer is full. This prevents backpressure from propagating to the fanout from that destination, allowing your other destinations to continue ingesting events from the fanout. This can be helpful if you want to help ensure events are delivered reliably to one destination, but are okay with another destination dropping events if it becomes unavailable to prevent backpressure propagation.

### Kubernetes persistent volumes

The Worker runs as a Kubernetes [StatefulSet][2]. If you enable disk buffering for destinations, you must enable Kubernetes [persistent volumes][1] in the Observability Pipelines [Helm chart][3] by setting `persistence.enabled: true`. With disk buffering enabled, events are first sent to the buffer and written to the persistent volumes, then sent downstream.

For details on sizing disk buffers and persistent volumes, configuring graceful shutdown, and handling scale-downs, see [Configure Durable Disk Buffers on Kubernetes][4].

## Buffer metrics

Use these metrics to analyze buffer performance. All metrics are emitted on a one-second interval, unless otherwise stated.

{{< tabs >}}
{{% tab "Sources" %}}

{{% observability_pipelines/metrics/buffer/sources %}}

{{% /tab %}}
{{% tab "Processors" %}}

{{% observability_pipelines/metrics/buffer/processors %}}

{{% /tab %}}
{{% tab "Destinations" %}}

{{% observability_pipelines/metrics/buffer/destinations %}}

{{% /tab %}}
{{< /tabs >}}

### Deprecated buffer metrics

{{% observability_pipelines/metrics/buffer/deprecated_destination_metrics %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/storage/persistent-volumes/
[2]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/
[5]: /observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/#set-the-shutdown-time-limit
