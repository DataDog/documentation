---
description: Kubernetes에서 Observability Pipelines Worker가 재시작, 재예약 및 스케일링 중에도 버퍼링된
  이벤트를 유지할 수 있도록 디스크 버퍼, 영구 볼륨 및 정상 종료를 구성합니다.
disable_toc: false
further_reading:
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: Documentation
  text: 버퍼링 및 백프레셔
- link: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes
  tag: Documentation
  text: Kubernetes에 Worker 설치
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: Documentation
  text: 파이프라인 사용량 메트릭
- link: /byoc-logs/operate/disk_buffer_durability/
  tag: Documentation
  text: 내구성 있는 BYOC Logs 수집을 위한 디스크 버퍼 구성
title: Kubernetes에서 내구성 있는 디스크 버퍼 구성
---
{{< jqmath-vanilla >}}

## Overview {#overview}

Observability Pipelines Worker는 Kubernetes에서 [StatefulSet][1]으로 실행됩니다. 대상에 [디스크 버퍼][2]를 구성하면 Worker는 버퍼링된 이벤트를 영구 볼륨에 저장합니다. 내구성 있는 디스크 버퍼를 사용하면 Worker 포드가 재시작되거나, 다른 노드로 재예약되거나, 스케일 다운될 때 해당 이벤트가 유지됩니다.

{{< img src="observability_pipelines/guide/durable_disk_buffers_kubernetes.png" alt="이벤트는 보존 정책이 있는 네트워크 기반 스토리지의 PVC(Persistent Volume Claim)에 기록되는 대상 디스크 버퍼를 통해 흐릅니다." style="width:75%;" >}}

이 가이드는 다음 내용을 다룹니다.

- [디스크 버퍼 크기 조정](#size-the-disk-buffer): 유지하려는 백로그에 맞춥니다.
- [영구 볼륨 구성](#configure-persistent-volumes): 각 Worker의 버퍼보다 크게 설정합니다.
- [디스크 버퍼 구성](#configure-the-destination-buffer): 각 대상에 적용합니다.
- [종료 시간 제한 설정](#set-the-shutdown-time-limit): 종료 중인 Worker가 버퍼를 비울 수 있도록 합니다.
- [버퍼 모니터링](#monitor-your-buffers) 및 스케일 다운 후 볼륨에 남은 [이벤트 복구](#recover-events-left-on-a-retained-volume)

## Prerequisites {#prerequisites}

Kubernetes에서 내구성 있는 대상 디스크 버퍼를 구성하려면 다음 요구 사항을 충족해야 합니다.

- Worker는 다음 조건을 충족해야 합니다.
   - Observability Pipelines [Helm 차트][3]로 설치됨. [Kubernetes에 Worker 설치][4]를 참조하세요.
   - 정상 종료 시간 제한을 지원하는 버전 2.19.0 이상임.
- 클러스터에 영구 볼륨을 프로비저닝할 수 있는 [StorageClass][5]가 있습니다.
   - **참고**: 일부 관리형 Kubernetes 서비스에는 기본 StorageClass가 포함되어 있지 않습니다. 예를 들어, Amazon EKS 1.30 이상 버전은 기본 StorageClass를 설정하지 않습니다. 자세한 내용은 [Amazon EKS 스토리지][6]를 참조하세요.
- 스토리지 백엔드에 [Container Storage Interface (CSI) 드라이버][7]가 설치되어 있습니다.

## 디스크 버퍼 크기 조정 {#size-the-disk-buffer}

대상을 사용할 수 없는 동안 Worker가 이벤트를 보관해야 하는 기간을 기준으로 디스크 버퍼 크기를 조정합니다.

1. 대응하려는 중단 기간의 전체 백로그를 계산합니다.

   $$\text"total backlog" = \text"daily ingest volume" × {\text"outage hours"} / 24$$

1. 전체 백로그를 계속 실행 중인 최소 Worker 수로 나눕니다.

   $$\text"buffer size per Worker" = {\text"total backlog"} / {\text"minimum number of Workers"}$$

1. 더 긴 중단 시간이나 더 높은 수집 속도를 고려하여 용량을 확보하도록 올림합니다.

### 버퍼 크기 조정 예시 {#buffer-sizing-example}

이 예시에서는 파이프라인이 50 TB/day를 수집하고 최소 25개의 Worker를 실행합니다. 버퍼는 1시간 동안 중단되더라도 이벤트를 보관해야 합니다.

1. 1시간 동안의 중단에 대한 전체 백로그를 계산합니다.

   $$\text"50 TB" × 1 / 24 ≈ \text"2.08 TB"$$

1. 전체 백로그를 25개의 Worker로 나눕니다.

   $$\text"2.08 TB" / 25 ≈ \text"83 GB per Worker"$$

1. 각 Worker의 버퍼 크기를 100 GB로 올림합니다. 모든 Worker의 총 버퍼 용량은 다음과 같습니다:

   $$\text"100 GB" × 25 = \text"2.5 TB"$$

   50 TB/day를 수집하면 백로그가 매시간 약 2.08 TB씩 증가하므로 버퍼는 약 1.2시간 분량의 이벤트를 유지합니다.

   $$\text"2.5 TB" / {\text"2.08 TB per hour"} ≈ \text"1.2 hours"$$

**참고**: 최대 디스크 버퍼 크기는 Worker당 5 TB입니다. Worker 버전 2.20.x 이하의 경우 최대 크기는 Worker당 500 GB입니다.

## 영구 볼륨 구성{#configure-persistent-volumes}

대상 버퍼 크기와 영구 볼륨 크기는 별도로 구성됩니다. 영구 볼륨을 구성한다고 해서 대상에 디스크 버퍼링이 활성화되는 것은 아니며, 디스크 버퍼를 구성한다고 해서 볼륨이 프로비저닝되는 것도 아닙니다.

Helm 차트의 `values.yaml` 파일에서 지속성을 활성화하고 볼륨 크기를 설정합니다. 이 예제에서는 100 GB 버퍼를 저장하기 위해 각 Worker에 120 GiB 볼륨을 프로비저닝합니다.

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

### 볼륨 크기 조정{#size-the-volume}

파일 시스템 오버헤드를 위한 공간을 확보할 수 있도록 볼륨을 버퍼 크기보다 최소 20% 더 크게 만듭니다. 대상 버퍼 크기는 십진 기가바이트(GB)를 사용하고, 볼륨 크기는 이진 기비바이트(GiB)를 사용합니다. 예를 들어, 100 GB 버퍼에 필요한 볼륨 크기를 계산하려면 다음과 같이 합니다:

1. 버퍼 크기를 GiB로 변환합니다. 1 GB는 10<sup>9</sup> 바이트이고 1 GiB는 2<sup>30</sup> 바이트이므로 약 0.931을 곱합니다.

   $$\text"100 GB" × 0.931 ≈ \text"93 GiB"$$

1. 파일 시스템 오버헤드를 위해 20%를 추가합니다.

   $$\text"93 GiB" × 1.2 ≈ \text"112 GiB"$$

`values.yaml` 예제의 120 GiB 볼륨은 이 최소 요구 사항을 충족합니다.

### StorageClass 선택{#choose-a-storageclass}

Amazon Elastic Block Store(EBS), Google Compute Engine Persistent Disk 또는 Azure Disk와 같은 네트워크 스토리지 기반 StorageClass를 사용합니다. 네트워크 기반 영구 볼륨은 특정 노드에 종속되지 않으므로 노드가 제거되어도 유지됩니다. Kubernetes가 Worker 포드를 다시 스케줄링하면 볼륨이 새 포드에 다시 연결되고 버퍼링된 이벤트가 유지됩니다.

### 보존 정책 설정{#set-the-retention-policy}

`persistence.retentionPolicy` 설정은 StatefulSet이 축소되거나 삭제될 때 Worker의 영구 볼륨 클레임(PVC)에 발생하는 상황을 제어합니다. 기본적으로 Kubernetes는 PVC를 유지합니다.

`whenScaled: Retain`
: Worker가 축소될 때 해당 Worker의 PVC와 그 위에 버퍼링된 모든 이벤트를 유지합니다.

`whenScaled: Delete`
: Worker가 축소될 때 해당 Worker의 PVC와 그 위에 버퍼링된 모든 이벤트를 삭제합니다.

`whenDeleted: Retain`
: StatefulSet이 삭제될 때 모든 Worker PVC와 그 위에 버퍼링된 모든 이벤트를 유지합니다.

`whenDeleted: Delete`
: StatefulSet이 삭제될 때 모든 Worker PVC와 그 위에 버퍼링된 모든 이벤트를 삭제합니다.

축소 후 유지되는 PVC의 이벤트에 어떤 일이 발생하는지는 [확장 및 버퍼링된 데이터](#scaling-and-buffered-data) 섹션을 참조하십시오.

이 설정은 노드가 제거될 때 영구 볼륨에 발생하는 상황에는 영향을 주지 않습니다. 자세한 내용은 [PersistentVolumeClaim retention][9]을 참조하세요.

### 기본 포드 관리 정책 유지{#keep-the-default-pod-management-policy}

Datadog은 영구 볼륨을 사용할 때 Helm 차트의 기본 `podManagementPolicy: Parallel` 설정을 유지할 것을 권장합니다.

`podManagementPolicy`을 `OrderedReady`로 설정하면 Worker 포드에서 볼륨 다중 연결 오류가 발생하는 빈도가 줄어듭니다. 하지만 이 설정은 종료 중인 복제본이 정상 종료를 완료할 때까지 StatefulSet의 확장을 차단하므로, 이벤트 급증에 대한 파이프라인의 대응 속도가 느려질 수 있습니다.

`Parallel` 설정을 사용하면, Kubernetes가 이전 노드에서 영구 볼륨이 분리되기 전에 재예약된 Worker 포드를 새 노드에 할당할 경우 일시적인 볼륨 다중 연결 오류가 발생할 수 있습니다. 포드는 자체적으로 복구됩니다. 자세한 내용은 [Kubernetes에서 지속성을 사용할 때의 다중 연결 오류][10]를 참조하세요.

## 대상 버퍼 구성 {#configure-the-destination-buffer}

내구성 있는 버퍼링이 필요한 각 대상에서 디스크 버퍼를 구성합니다. Observability Pipelines UI에서 대상의 **Buffering Options**을 활성화하고 다음을 설정합니다.

- **Buffer type**: Disk
- **Buffer size**: 계산에서 얻은 Worker당 크기
- **Behavior on full buffer**: Block

API 또는 Terraform으로 파이프라인을 관리하는 경우, 100 GB 버퍼에 대한 대상의 버퍼 구성은 이 형식을 사용합니다.

{{< tabs >}}
{{% tab "API" %}}

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

{{% /tab %}}
{{% tab "Terraform" %}}

```hcl
buffer {
  disk {
    max_size  = 100000000000
    when_full = "block"
  }
}
```

{{% /tab %}}
{{< /tabs >}}

`max_size` 값은 바이트 단위입니다. `when_full`을 `block`로 설정하면 버퍼가 가득 찼을 때 이벤트를 삭제하는 대신 업스트림으로 배압(backpressure)이 전파됩니다. `block`와 `drop_newest` 사이의 장단점에 대해서는 [버퍼 가득 찼을 때의 동작 선택][8]을 참조하세요.

## 종료 시간 제한 설정 {#set-the-shutdown-time-limit}

롤아웃이나 축소와 같이 Worker 포드가 중지될 때, Worker는 새 이벤트 수락을 중단하고 버퍼에 쌓인 이벤트를 대상으로 전송해 비웁니다. 전체 종료 순서는 [정상 종료 및 비우기][11]를 참조하십시오.

포드의 `terminationGracePeriodSeconds` 설정은 Kubernetes가 포드를 중지하기 전까지 대기하는 시간을 제어합니다. 이 기간이 끝날 때 Worker가 여전히 버퍼에 쌓인 이벤트를 비우는 중이라면, Kubernetes는 포드를 중지하고 남은 이벤트는 영구 볼륨에 유지됩니다.

차트의 `values.yaml` 파일에서 `terminationGracePeriodSeconds`을 설정합니다. 기본값은 70초입니다. 차트는 Worker의 비우기 제한인 `DD_OP_GRACEFUL_SHUTDOWN_LIMIT_SECS`을 `terminationGracePeriodSeconds`보다 10초 짧게 설정합니다. 환경 변수를 별도로 설정할 필요는 없습니다. 기본 설정에서 Worker에는 비우기를 완료할 시간으로 60초가 주어집니다.

대용량 디스크 버퍼는 비우는 데 60초 이상 걸릴 수 있습니다. Worker에 필요한 시간을 추정하려면 환경의 비우기 처리량을 측정한 다음 계산합니다.

$$\text"drain time (seconds)" = {\text"buffer size (MB)"} / {\text"drain throughput (MB/s)"}$$

$$\text"terminationGracePeriodSeconds" = \text"drain time" × \text"safety factor" + \text"10 seconds"$$

1.2와 같은 안전 계수는 비우기 작업이 측정값보다 느릴 경우를 대비해 시간적 여유를 더합니다. 추가 10초는 `terminationGracePeriodSeconds`와 Worker의 비우기 제한 사이의 간격을 고려한 것이므로, Worker는 전체 비우기 시간을 확보할 수 있습니다.

### 종료 시간 제한 예시 {#shutdown-time-limit-example}

이 예시에서 Worker는 안전 계수 1.2를 적용하고 120 MB/s의 속도로 100 GB (100,000 MB) 버퍼를 비웁니다.

1. 비우기 시간 계산:

   $$\text"100,000 MB" / {\text"120 MB/s"} ≈ \text"833 seconds"$$

1. 비우기 시간에 안전 계수를 곱한 다음 10초를 더합니다.

   $$\text"833 seconds" × 1.2 + 10 ≈ \text"1,010 seconds"$$

1. `terminationGracePeriodSeconds` 값을 최소 1,010초로 설정합니다.

   ```yaml
   terminationGracePeriodSeconds: 1010
   ```

   이렇게 하면 Worker에게 1,000초의 비우기 시간이 주어집니다.

## 확장 및 버퍼링된 데이터 {#scaling-and-buffered-data}

Kubernetes는 StatefulSet의 각 포드에 고정된 [순번 인덱스][12]를 부여하며, 이는 포드 이름의 일부가 됩니다. 예를 들어, 3개의 복제본을 가진 StatefulSet에는 `opw-observability-pipelines-worker-0`, `opw-observability-pipelines-worker-1`, `opw-observability-pipelines-worker-2`라는 이름의 포드가 있습니다. 각 포드에는 고유한 PVC가 있습니다.

- **확장**: Kubernetes는 다음 서수(ordinal)를 가진 포드를 생성하고 각 새 포드에 PVC를 연결합니다.
- **축소**: Kubernetes는 가장 높은 서수를 가진 포드부터 제거합니다. `persistence.retentionPolicy.whenScaled`이 `Delete`로 설정되지 않는 한 해당 PVC는 유지됩니다.

디스크 버퍼가 완전히 비워지기 전에 포드가 제거되면, 남은 이벤트는 유지된 PVC에 그대로 남아 있습니다. 이 이벤트들은 StatefulSet이 해당 서수까지 다시 확장될 때까지 전송되지 않습니다. 그러면 Kubernetes는 동일한 PVC를 새 포드에 다시 연결하고, Worker는 버퍼를 비웁니다.

**참고**: 데이터량이 일시적으로 급증한 후처럼 StatefulSet이 해당 서수까지 다시 확장되지 않으면, 이벤트는 볼륨에 무기한 남아 있습니다.

{{< img src="observability_pipelines/guide/draining_worker_scale_down.png" alt="축소 시 Worker가 버퍼를 비우는 과정을 나타내는 순서도입니다. PVC에 남은 이벤트는 다시 확장된 후에 전송됩니다." style="width:75%;" >}}

이벤트가 남을 가능성을 줄이려면 Worker가 버퍼를 비울 수 있도록 종료 시간 제한을 충분히 길게 설정하세요. [종료 시간 제한 설정](#set-the-shutdown-time-limit) 섹션을 참조하세요.

## 버퍼 모니터링{#monitor-your-buffers}

디스크 버퍼를 모니터링하려면 다음 [파이프라인 사용량 메트릭][13]을 사용하세요.

`pipelines.data_dir_available_bytes`
: Worker가 버퍼를 저장하는 볼륨의 여유 공간입니다.

`pipelines.data_dir_capacity_bytes`
: Worker가 버퍼를 저장하는 볼륨의 총 공간입니다.

`pipelines.buffer_size_events`
: 대상 버퍼에 있는 이벤트 수입니다.

`pipelines.buffer_size_bytes`
: 대상 버퍼에 있는 바이트 수입니다.

버퍼 크기 메트릭에 대한 자세한 내용은 [버퍼 메트릭][14]을 참조하세요.

디스크 버퍼를 저장하는 볼륨의 공간이 부족하면 부분 쓰기로 인해 버퍼가 손상됩니다. Worker는 반복적으로 복구를 시도하며 `Disk buffer writer has encountered an unrecoverable error`을 로그에 기록하고, 포드는 결국 `CrashLoopBackOff` 상태가 됩니다. 복구하려면 PVC를 수동으로 삭제해야 하며, 이 작업은 PVC에 버퍼링된 모든 이벤트를 삭제합니다.

볼륨 공간이 부족해지는 것을 방지하려면 단위 변환을 고려하여 볼륨을 버퍼 크기보다 최소 20% 더 크게 만드세요. 자세한 내용은 [볼륨 크기 조정](#size-the-volume)을 참조하세요. 또한 `pipelines.data_dir_available_bytes` 값이 `pipelines.data_dir_capacity_bytes`의 20% 미만으로 떨어지면 알림을 보내는 [모니터를 설정][15]하세요.

## 보존된 볼륨에 남아 있는 이벤트 복구 {#recover-events-left-on-a-retained-volume}

Worker가 축소될 때 버퍼에 이벤트를 남겼는지 확인하려면 `pipelines.buffer_size_events` 값을 `host`별로 그래프로 표시하세요. `host` 태그는 포드 이름입니다. 호스트의 보고가 중단되기 전에 메트릭에서 `0` 값이 보고되었다면 포드가 종료될 때 버퍼가 비어 있던 것입니다.

버퍼가 비어 있지 않았다면 남은 이벤트를 대상으로 보내세요.

1. 해당 포드의 서수를 포함하도록 StatefulSet을 다시 확장합니다. 예를 들어 Helm 차트의 자동 확장을 사용하는 경우 `autoscaling.minReplicas`을 일시적으로 늘립니다.
1. 해당 호스트의 `pipelines.buffer_size_events`이 `0`에 도달할 때까지 기다립니다.
1. StatefulSet을 다시 축소합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/
[2]: /ko/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#destination-buffers
[3]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml
[4]: /ko/observability_pipelines/configuration/install_the_worker/?platform=kubernetes
[5]: https://kubernetes.io/docs/concepts/storage/storage-classes/
[6]: https://docs.aws.amazon.com/eks/latest/userguide/storage.html
[7]: https://kubernetes-csi.github.io/docs/drivers.html
[8]: /ko/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#choosing-buffer-on-full-behavior
[9]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#persistentvolumeclaim-retention
[10]: /ko/observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#multi-attach-error-when-using-persistence-on-kubernetes
[11]: /ko/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#graceful-shutdown-and-draining
[12]: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#ordinal-index
[13]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics
[14]: /ko/observability_pipelines/scaling_and_performance/buffering_and_backpressure/#buffer-metrics
[15]: /ko/monitors/types/metric/