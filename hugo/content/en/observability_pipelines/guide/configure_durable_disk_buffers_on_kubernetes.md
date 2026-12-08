---
title: Configure Durable Disk Buffers on Kubernetes
description: Configure disk buffers, persistent volumes, and graceful shutdown so Observability Pipelines Workers on Kubernetes retain buffered events through restarts, rescheduling, and scaling.
disable_toc: false
further_reading:
- link: "/observability_pipelines/scaling_and_performance/buffering_and_backpressure/"
  tag: "Documentation"
  text: "Buffering and backpressure"
- link: "/observability_pipelines/configuration/install_the_worker/?platform=kubernetes"
  tag: "Documentation"
  text: "Install the Worker on Kubernetes"
- link: "/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/"
  tag: "Documentation"
  text: "Pipeline usage metrics"
- link: "/byoc-logs/operate/disk_buffer_durability/"
  tag: "Documentation"
  text: "Configure disk buffers for durable BYOC Logs ingestion"
---

{{< jqmath-vanilla >}}

## Overview

The Observability Pipelines Worker runs on Kubernetes as a [StatefulSet][1]. When you configure a [disk buffer][2] on a destination, the Worker stores buffered events on a persistent volume. With the setup described in this guide, those events are retained when a Worker pod restarts, is rescheduled to another node, or is scaled down.

{{< img src="observability_pipelines/guide/durable_disk_buffers_kubernetes.png" alt="Events flow through a destination disk buffer that writes to a PVC on network-backed storage with a retention policy." style="width:75%;" >}}

This guide covers how to:

- [Size the disk buffer](#size-the-disk-buffer) for the backlog you want to retain
- [Configure the disk buffer](#configure-the-destination-buffer) on your destinations
- [Configure a persistent volume](#configure-persistent-volumes) for each Worker, sized larger than its buffer
- [Set the shutdown time limit](#set-the-shutdown-time-limit) so terminating Workers can drain their buffers
- [Monitor your buffers](#monitor-your-buffers) and [recover events](#recover-events-left-on-a-retained-volume) left on volumes after scaling down

## Prerequisites

To configure durable destination disk buffers on Kubernetes, you must meet the following requirements:

- The Worker is:
   - Installed with the Observability Pipelines [Helm chart][3]. See [Install the Worker on Kubernetes][4].
   - Version 2.19.0 or later, which supports the graceful shutdown time limit.
- Your cluster has a [StorageClass][5] that can provision persistent volumes.
    - **Note**: Some managed Kubernetes services do not include a default StorageClass. For example, Amazon EKS 1.30 and later do not set a default StorageClass. See [Amazon EKS storage][6] for more information.
- A [Container Storage Interface (CSI) driver][7] is installed for your storage backend.

## Size the disk buffer

Size the disk buffer based on how long you want Workers to retain events while a destination is unavailable:

1. Calculate the total backlog for the outage window you want to cover:

   $$\text"total backlog" = \text"daily ingest volume" × {\text"outage hours"} / 24$$

1. Divide the total backlog across the minimum number of Workers that remain running:

   $$\text"buffer size per Worker" = {\text"total backlog"} / {\text"minimum number of Workers"}$$

1. Round up to leave capacity for a longer outage or a higher ingest rate.

### Buffer sizing example

In this example, a pipeline ingests 50 TB/day and runs a minimum of 25 Workers. The buffers need to retain events during a one-hour outage.

1. Calculate the total backlog for a one-hour outage:

   $$\text"50 TB" × 1 / 24 ≈ \text"2.08 TB"$$

1. Divide the total backlog across the 25 Workers:

   $$\text"2.08 TB" / 25 ≈ \text"83 GB per Worker"$$

1. Round up to a 100 GB buffer on each Worker. The total buffer capacity across all Workers is:

   $$\text"100 GB" × 25 = \text"2.5 TB"$$

   At 50 TB/day, the backlog grows by about 2.08 TB each hour, so the buffers retain about 1.2 hours of events:

   $$\text"2.5 TB" / {\text"2.08 TB per hour"} ≈ \text"1.2 hours"$$

**Note**: The maximum disk buffer size is 5 TB per worker. For Worker versions 2.20.x and older, the maximum is 500 GB per worker.

## Configure the destination buffer

Configure the disk buffer on each destination that needs durable buffering. In the Observability Pipelines UI, enable **Buffering Options** on the destination and set:

- **Buffer type**: Disk
- **Buffer size**: The per-Worker size from your calculation
- **Behavior on full buffer**: Block

If you manage pipelines with the API or Terraform, the destination's buffer configuration for a 100 GB buffer looks like this:

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

The `max_size` value is in bytes. With `when_full` set to `block`, a full buffer propagates backpressure upstream instead of dropping events. See [Choosing buffer on-full behavior][8] for the trade-offs between `block` and `drop_newest`.

## Configure persistent volumes

The buffer size on the destination and the size of the persistent volume are configured separately. Configuring a persistent volume doesn't enable disk buffering on a destination, and configuring a disk buffer doesn't provision a volume.

In the Helm chart's `values.yaml` file, enable persistence and set the volume size. This example provisions a 120 GiB volume for each Worker for a 100 GB buffer:

```yaml
persistence:
  enabled: true
  storageClassName: "<STORAGE_CLASS>"
  accessModes:
    - ReadWriteOnce
  size: 120Gi
  retentionPolicy:
    whenScaled: Retain
    whenDeleted: Retain
```

### Size the volume

Make the volume at least 20% larger than the buffer size so the buffer has room for file system overhead. The destination's buffer size uses decimal units (GB), while the volume size uses binary units (GiB). For example, to size the volume for a 100 GB buffer:

1. Convert the buffer size to GiB. One GB is 10<sup>9</sup> bytes and one GiB is 2<sup>30</sup> bytes, so multiply by about 0.931:

   $$\text"100 GB" × 0.931 ≈ \text"93 GiB"$$

1. Add 20% for file system overhead:

   $$\text"93 GiB" × 1.2 ≈ \text"112 GiB"$$

The 120 GiB volume in the earlier example meets this minimum.

### Choose a storage class

Whether buffered events persist when a Worker pod is rescheduled or a node is recycled depends on your StorageClass:

- **Network-backed storage** (for example, Amazon Elastic Block Store (EBS), Google Compute Engine Persistent Disk, or Azure Disk): The persistent volume generally persists when a node is removed. When Kubernetes reschedules the Worker pod, the volume reattaches to the new pod and the buffered events are retained.
- **Local node storage** (for example, local volumes): The persistent volume is tied to the node. If the node is removed, the buffered events on that volume may be lost.

### Set the retention policy

The `persistence.retentionPolicy` setting controls what happens to a Worker's Persistent Volume Claim (PVC) when the StatefulSet scales down or is deleted. By default, Kubernetes retains the PVCs.

`whenScaled: Retain`
: Keeps a Worker's PVC and any events buffered on it when that Worker is scaled down.

`whenScaled: Delete`
: Deletes a Worker's PVC and any events buffered on it when that Worker is scaled down.

`whenDeleted: Retain`
: Keeps all Worker PVCs and any events buffered on them when the StatefulSet is deleted.

`whenDeleted: Delete`
: Deletes all Worker PVCs and any events buffered on them when the StatefulSet is deleted.

See the [Scaling and buffered data](#scaling-and-buffered-data) section for what happens to events on a PVC that's retained after a scale-down.

This setting does not affect what happens to a persistent volume when a node is removed. See [PersistentVolumeClaim retention][9] for more information.

### Keep the default pod management policy

Datadog recommends keeping the Helm chart's default `podManagementPolicy: Parallel` setting when you use persistent volumes.

Setting `podManagementPolicy` to `OrderedReady` reduces how often a Worker pod shows a volume multi-attach error. But it also blocks the StatefulSet from scaling up while terminating replicas finish their graceful shutdown, which slows your pipeline's response to a burst of events.

With the `Parallel` setting, a rescheduled Worker pod can show a transient volume multi-attach error if Kubernetes assigns it to a new node before its persistent volume detaches from the previous node. The pod recovers on its own. See [Multi-attach error when using persistence on Kubernetes][10] for more information.

## Set the shutdown time limit

When a Worker pod is stopped, such as during a rollout or a scale down, the Worker stops accepting new events and drains its buffered events to the destination. See [Graceful shutdown and draining][11] for the full shutdown sequence.

The pod's `terminationGracePeriodSeconds` setting controls how long Kubernetes waits before it stops the pod. If the Worker is still draining when this period ends, Kubernetes stops the pod and the remaining events stay on the persistent volume.

- **Helm chart**: Set `terminationGracePeriodSeconds` in the chart's `values.yaml` file. The chart sets the Worker's `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` environment variable to `terminationGracePeriodSeconds` minus 10 seconds, so you don't need to set the environment variable separately. The chart's default `terminationGracePeriodSeconds` is 70 seconds, which gives the Worker 60 seconds to drain.
- **Other deployments**: Set the pod's `terminationGracePeriodSeconds` to at least `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` plus 10 seconds.

Large disk buffers can take longer than 60 seconds to drain. To estimate how long the Worker needs, measure the drain throughput in your environment, then calculate:

$$\text"drain time (seconds)" = {\text"buffer size (MB)"} / {\text"drain throughput (MB/s)"}$$

$$\text"terminationGracePeriodSeconds" = \text"drain time" × \text"safety factor" + \text"10 seconds"$$

The extra 10 seconds accounts for the gap between `terminationGracePeriodSeconds` and the Worker's drain limit, so the Worker gets the full drain time. If you don't use the Helm chart, also set `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` to the drain time multiplied by the safety factor.

### Shutdown time limit example

In this example, a Worker drains a 100 GB (100,000 MB) buffer at 120 MB/s, with a safety factor of 1.2:

1. Calculate the drain time:

   $$\text"100,000 MB" / {\text"120 MB/s"} ≈ \text"833 seconds"$$

1. Multiply the drain time by the safety factor, then add 10 seconds:

   $$\text"833 seconds" × 1.2 + 10 ≈ \text"1,010 seconds"$$

1. Set `terminationGracePeriodSeconds` to at least 1,010 seconds:

   ```yaml
   terminationGracePeriodSeconds: 1010
   ```

   With the Helm chart, this gives the Worker 1,000 seconds to drain. For other deployments, set `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` to `1000`.

## Scaling and buffered data

Kubernetes gives each pod in a StatefulSet a fixed [ordinal index][12], which is part of the pod name. For example: `opw-observability-pipelines-worker-0`, `opw-observability-pipelines-worker-1`, and `opw-observability-pipelines-worker-2`. Each pod has its own PVC.

- **Scaling up**: Kubernetes creates pods with the next ordinals and attaches a PVC to each new pod.
- **Scaling down**: Kubernetes removes the pods with the highest ordinals first. Their PVCs are retained unless `persistence.retentionPolicy.whenScaled` is set to `Delete`.

If a pod is removed before its disk buffer is fully drained, the remaining events stay on its retained PVC. These events aren't sent until the StatefulSet scales back up to that ordinal. Kubernetes then reattaches the same PVC to the new pod, and the Worker drains the buffer. If the StatefulSet never scales back up to that ordinal, such as after a one-time spike in volume, the events remain on the volume indefinitely.

{{< img src="observability_pipelines/guide/draining_worker_scale_down.png" alt="Flowchart of a Worker draining its buffer on scale down. Events left on the PVC are sent after scaling back up." style="width:75%;" >}}

To reduce the chance of events being left behind, set the shutdown time limit long enough for Workers to drain their buffers. See the [Set the shutdown time limit](#set-the-shutdown-time-limit) section.

## Monitor your buffers

Use these [pipeline usage metrics][13] to monitor disk buffers:

`pipelines.data_dir_available_bytes`
: The free space on the volume where the Worker stores its buffer.

`pipelines.data_dir_capacity_bytes`
: The total space on the volume where the Worker stores its buffer.

`pipelines.buffer_size_events`
: The number of events in a destination's buffer.

`pipelines.buffer_size_bytes`
: The number of bytes in a destination's buffer.

See [Buffer metrics][14] for more information about the buffer size metrics.

If the volume storing a disk buffer runs out of space, partial writes corrupt the buffer. The Worker repeatedly tries to recover and logs `Disk buffer writer has encountered an unrecoverable error`, and the pod eventually enters `CrashLoopBackOff`. Recovery requires manually deleting the PVC.

To prevent the volume from running out of space, make it at least 20% larger than the buffer size, accounting for unit conversion. See [Size the volume](#size-the-volume) for details. Also, [set up a monitor][15] that alerts when `pipelines.data_dir_available_bytes` drops below 20% of `pipelines.data_dir_capacity_bytes`.

## Recover events left on a retained volume

To check whether a Worker left events in its buffer when it was scaled down, graph `pipelines.buffer_size_events` by `host`. The `host` tag is the pod name. If the metric reported `0` before the host stopped reporting, the buffer was empty when the pod exited.

If the buffer wasn't empty, send the remaining events to the destination:

1. Scale the StatefulSet back up to include that pod's ordinal. For example, if you use the Helm chart's autoscaling, temporarily increase `autoscaling.minReplicas`.
1. Wait for `pipelines.buffer_size_events` for that host to reach `0`.
1. Scale the StatefulSet back down.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[2]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes
[5]: https://kubernetes.io/docs/concepts/storage/storage-classes/
[6]: https://docs.aws.amazon.com/eks/latest/userguide/storage.html
[7]: https://kubernetes-csi.github.io/docs/drivers.html
[8]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[9]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention
[10]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
[11]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining
[12]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#ordinal-index
[13]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics
[14]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[15]: /monitors/types/metric/
