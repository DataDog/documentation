---
aliases:
- /ko/observability_pipelines/performance/
- /ko/observability_pipelines/scaling_and_performance/handling_load_and_backpressure/
description: Learn how Observability Pipelines uses buffering and backpressure to
  handle destination outages, and how to configure destination buffer settings.
disable_toc: false
further_reading:
- link: observability_pipelines/set_up_pipelines#set-up-a-pipeline
  tag: 설명서
  text: Set up a pipeline
- link: observability_pipelines/sources
  tag: 설명서
  text: Sources
- link: observability_pipelines/processors
  tag: 설명서
  text: Processors
- link: observability_pipelines/destinations
  tag: 설명서
  text: Destinations
- link: observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes
  tag: 설명서
  text: Kubernetes에서 내구성 있는 디스크 버퍼 구성
- link: https://www.datadoghq.com/architecture/observability-pipelines-a-guide-to-sizing-scaling-and-performance/
  tag: 아키텍처 센터
  text: 'Observability Pipelines: A Guide to Sizing, Scaling and Performance'
title: Buffering and Backpressure
---
## 개요 {#overview}

Observability Pipelines are designed for durability and to mitigate the impact when destinations are unavailable. If a destination is unavailable (for example, due to connection issues), the Observability Pipelines Worker retries its connection to the destination until the connection is reestablished or the destination times out. During this time, events accumulate in the pipeline components' internal buffers, eventually blocking the source from ingesting new events. This behavior is called **backpressure**.

It is important to consider how backpressure propagates through your architecture in the event of a destination outage. It is important to consider how backpressure propagates through your architecture in the event of a destination outage. To prevent backpressure from reaching your application, [configure a destination buffer](#choosing-buffer-types) and size it according to your pipeline's throughput, which helps the Worker absorb backpressure when the destination is unavailable. You may also want to configure the [on-full buffer behavior](#choosing-buffer-on-full-behavior) to `drop newest`, which prevents backpressure by dropping incoming events when the buffer is full. See the [destination buffers section](#destination-buffers) for more information on configurable destination buffers.

All components in the Observability Pipelines Worker have an in-memory buffer to help smooth the handoff of events between components. All sources have a buffer with a capacity of 1,000 events per worker thread. Sources write events to their respective downstream buffer upon ingestion. All processors have an in-memory buffer with a capacity of 100 events, which the processors consume upstream. Source and processor buffers are not configurable.

## Destination buffers {#destination-buffers}

By default, destinations have an in-memory buffer with a capacity of 500 events. This buffer is configurable, enabling you to control these parameters:

- **Buffer type**: Either an in-memory buffer or a disk buffer
- **Buffer size**: The maximum byte capacity of the buffer
- **Buffer on-full behavior**: Determines the overflow behavior of the buffer, either block events and propagate backpressure or drop incoming events to prevent backpressure propagation.

For each of those settings, choose the option that best aligns with your logging strategy.

### Choosing buffer types {#choosing-buffer-types}

**In-memory buffers** prioritize throughput over durability. They can handle significant bandwidth, but memory buffers do not persist between Worker restarts.

백프레셔 전파를 방지하고 재시작 시 버퍼링된 로그가 손실되어도 괜찮다면 인메모리 버퍼를 사용하세요.

**Disk buffers** prioritize durability over throughput. Disk buffers write to the page cache first, then flush to disk if the destination doesn't send the data immediately. Disk buffers wait at most 500 ms before calling fsync and flushing a data file to disk. A disk buffer flushes more frequently if a data file fills up to its maximum 128 MB size before the 500 ms has elapsed since the last flush. Disk buffers are ordered, meaning events are sent downstream in the order they were written to the buffer (first in, first out).

Use a disk buffer if you need to mitigate data loss and the throughput of your pipeline is unlikely to be bottlenecked by I/O when flushing to disk.

### Choosing buffer on-full behavior {#choosing-buffer-on-full-behavior}

**Block** (default): If the buffer is full, incoming events are blocked from being written to the buffer. Use this option if you want to help ensure no events are dropped.

**Drop Newest**: If the buffer is full, incoming events are dropped. This allows the source to continue to ingest events and prevents backpressure from propagating back to your application. See [Using buffers with multiple destinations](#using-buffers-with-multiple-destinations) for details on how this works when you have multiple destinations.

This table compares the differences between the memory and disk buffer.

| Property                                                 | Memory Buffer             | Disk Buffer                          |
| -------------------------------------------------------- | ------------------------- | ------------------------------------ |
| 기본 크기                                             | 구성 가능<br>최소 버퍼 크기: 1MB<br>최대 버퍼 크기: 128GB | 구성 가능<br>최소 버퍼 크기: 256MB<br> 최대 버퍼 크기: 5TB<br>**참고**: Worker 버전 2.20.x 이하의 경우 최대 버퍼 크기는 500GB입니다.       |
| Performance                                              | Higher                    | Lower                                |
| Durability through an unexpected Worker restart or crash | None                      | Events flushed to disk latest every 500 ms        |
| 예기치 않은 재시작 또는 충돌로 인한 데이터 손실          | 버퍼링된 모든 데이터가 손실됨 | 디스크로 플러시되지 않은 마지막 500ms 동안 기록된 이벤트를 제외하고 버퍼링된 데이터가 유지됨 |
| 정상 종료 시 데이터 손실                           | Worker는 종료하기 전에 버퍼링된 이벤트를 대상으로 내보내려고 시도합니다. [종료 시간 제한](#graceful-shutdown-and-draining)이 만료되기 전에 드레이닝되지 않은 이벤트는 손실될 수 있습니다. | Worker는 종료하기 전에 버퍼링된 이벤트를 대상으로 내보내려고 시도합니다. 드레이닝되지 않은 이벤트는 디스크에 남아 있으며 Worker가 재시작된 후 전송됩니다. |

**참고**: Kubernetes에서 디스크 버퍼 데이터는 영구 볼륨이 유지되는 경우에만 Worker 재시작 또는 충돌 시에도 유지됩니다. 자세한 내용은 [Kubernetes에서 내구성 있는 디스크 버퍼 구성][4]을 참조하세요.

### 정상 종료 및 드레이닝 {#graceful-shutdown-and-draining}

Worker가 `SIGTERM` 신호를 받으면 새 이벤트 수락을 중지하고 종료하기 전에 파이프라인에 이미 있는 이벤트를 드레이닝하려고 시도합니다.

1. Worker가 준비되지 않았음을 보고하므로 새 트래픽 수신을 중지합니다.
1. 소스가 새 연결 수락을 중지합니다. 진행 중인 요청이 완료됩니다.
1. 프로세서가 이벤트 처리를 완료합니다.
1. 대상이 버퍼링된 이벤트를 다운스트림으로 플러시합니다.
1. Worker가 종료됩니다.

Worker에는 `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` 환경 변수로 구성할 수 있는 내부 정상 종료 시간 제한이 있습니다. 기본값은 60초입니다. 마감 기한까지 드레이닝을 완료하지 못한 구성 요소는 중지됩니다. 메모리 버퍼에 남아 있는 이벤트는 손실될 수 있으며, 디스크 버퍼에 남아 있는 이벤트는 Worker가 다시 시작될 때까지 디스크에 유지됩니다.

Worker가 정상 종료 중에 `SIGTERM` 신호를 두 번째로 수신하면, 추가 드레이닝 없이 즉시 종료됩니다.

**참고**:
- Kubernetes에서 포드의 `terminationGracePeriodSeconds` 설정은 Worker가 버퍼를 드레이닝할 수 있을 만큼 충분히 길어야 합니다. 시간 제한을 얼마나 길게 설정해야 하는지는 [종료 시간 제한 설정][5]을 참조하세요.
- `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS` 환경 변수는 Worker 버전 2.19.0 이상에서 사용할 수 있습니다.

### Using buffers with multiple destinations {#using-buffers-with-multiple-destinations}

After your events are sent through your processors, the events go through a fanout to all of your pipeline's destinations. If backpressure propagates to the fanout from any destination, **all** destinations are blocked. No additional events are sent by any destination until the blocked destination resumes sending events successfully.

The `drop_newest` on-full behavior drops incoming events when a destination's buffer is full. This prevents backpressure from propagating to the fanout from that destination, allowing your other destinations to continue ingesting events from the fanout. This can be helpful if you want to help ensure events are delivered reliably to one destination, but are okay with another destination dropping events if it becomes unavailable to prevent backpressure propagation.

### Kubernetes persistent volumes {#kubernetes-persistent-volumes}

Worker는 Kubernetes [StatefulSet][2]으로 실행됩니다. 대상에 대해 디스크 버퍼링을 활성화하는 경우, `persistence.enabled: true` 값을 설정하여 Observability Pipelines [Helm 차트][3]에서 Kubernetes [영구 볼륨][1]을 활성화해야 합니다. With disk buffering enabled, events are first sent to the buffer and written to the persistent volumes, then sent downstream.

디스크 버퍼 및 영구 볼륨 크기 조정, 정상 종료 구성, 축소 처리에 대한 자세한 내용은 [Kubernetes에서 내구성 있는 디스크 버퍼 구성][4]을 참조하세요.

## Buffer metrics {#buffer-metrics}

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

### Deprecated buffer metrics {#deprecated-buffer-metrics}

{{% observability_pipelines/metrics/buffer/deprecated_destination_metrics %}}

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/storage/persistent-volumes/
[2]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /ko/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/
[5]: /ko/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/#set-the-shutdown-time-limit