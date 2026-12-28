---
aliases:
- /ko/cloudprem/operate/durable_autoscaling/
- /ko/byoc-logs/operate/durable_autoscaling/
description: BYOC Logs 엔진을 사용할 수 없거나 로그를 충분히 빠르게 수용할 수 없을 때 로그를 유지하도록 영구 디스크 버퍼를 구성합니다.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: 설명서
  text: 클러스터 크기 조정
- link: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
  tag: 설명서
  text: Observability Pipelines 버퍼링 및 배압
- link: /byoc-logs/operate/monitoring/
  tag: 설명서
  text: BYOC Logs 모니터링하기
title: 내구성 있는 BYOC Logs 수집을 위한 디스크 버퍼 구성
---
{{< jqmath-vanilla >}}

{{< img src="cloudprem/operate/disk-buffer-durability.svg" alt="Observability Pipelines 디스크 버퍼와 BYOC Logs 엔진을 사용한 내구성 있는 BYOC Logs 수집 다이어그램." style="width:100%;" >}}

## 개요 {#overview}

BYOC Logs는 Observability Pipelines와 BYOC Logs 엔진을 결합합니다. BYOC Logs 엔진을 사용할 수 없거나 유입 속도를 따라갈 수 없을 때 Observability Pipelines Worker는 영구 디스크 버퍼에 로그를 저장할 수 있습니다. 이를 통해 로그를 즉시 삭제하지 않고 수집 경로가 복구될 시간을 확보할 수 있습니다.

내구성 있는 설정은 네 부분으로 구성됩니다:

- 유지하려는 백로그에 충분한 버퍼 용량
- BYOC Logs 대상의 디스크 버퍼링
- 각 Worker의 버퍼를 위한 영구 볼륨
- 종료되는 Worker가 버퍼를 비울 수 있는 충분한 시간

## 시작하기 전에 {#before-you-begin}

이 가이드는 다음과 같은 BYOC Logs 배포 환경을 가정합니다.

- [BYOC Logs 대상][1]으로 구성된 Observability Pipelines
- [BYOC Logs 엔진 배포][2]

## 디스크 버퍼 크기 조정 {#size-the-disk-buffer}

유용한 시작점은 BYOC Logs 엔진을 사용할 수 없는 경우 Worker가 로그를 얼마나 오래 유지해야 하는지 결정하는 것입니다. 그런 다음 예상 백로그를 활성 상태로 유지되는 최소 Worker 수로 나눌 수 있습니다.

예를 들어, 총 유입량이 50 TB/day이고 Worker가 25개이며 BYOC Logs 엔진 중단 시간이 1시간인 경우를 고려하세요.

1. **총 백로그:** `50 TB × 1 hour ÷ 24 hours = 2.08 TB`
2. **Worker당 버퍼:** `2.08 TB ÷ 25 Workers ≈ 83 GB`

결과를 올림하면 더 긴 인시던트나 더 높은 유입 속도에 대비할 용량이 확보됩니다. 각 Worker에 100 GB 버퍼가 있으면 25개의 Worker가 총 2.5 TB의 버퍼 용량을 제공합니다. 이는 50 TB/day에서 약 1.2시간 분량의 로그를 유지합니다.

## 디스크 버퍼 구성 {#disk-buffer-configuration}

Observability Pipelines UI 또는 API를 통해 BYOC Logs 대상을 편집할 때 다음 버퍼링 옵션을 사용할 수 있습니다:

- **버퍼 유형**: 디스크
- **버퍼 크기**: 계산에서 얻은 Worker당 용량
- **버퍼가 가득 찼을 때의 동작**: 차단

25개 Worker 예시의 경우, 대상 구성은 다음과 같습니다.

```json
"buffer": {
  "type": "disk",
  "max_size": 100000000000,
  "when_full": "block"
}
```

`max_size` 값은 bytes 단위로 표시됩니다(100 GB = 100,000,000,000 bytes). 버퍼가 가득 차면 `block` 설정은 Worker가 로그를 버리지 않도록 하고 배압이 업스트림 애플리케이션으로 전달되도록 합니다.

## 버퍼를 위한 영구 스토리지 {#persistent-storage-for-the-buffer}

배포 방법에 맞는 구성을 선택하세요. Worker의 볼륨 크기와 별도로 Observability Pipeline에서 버퍼 크기를 구성합니다.

### Helm {#helm}

디스크 버퍼링은 스토리지의 수명이 Worker 포드보다 길 때만 내구성이 유지됩니다. 100 GB 버퍼 예시에서 다음 Helm 값은 각 Worker에 120 GiB(약 129 GB)의 영구 볼륨을 할당합니다. 추가 용량은 버퍼 크기 이상의 여유 공간을 제공합니다.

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

영구 볼륨은 Worker 포드가 다시 시작되어도 버퍼링된 로그를 유지합니다. `Retain` 정책은 Worker가 축소되거나 StatefulSet이 삭제될 때도 볼륨을 유지합니다.

### Datadog Operator {#datadog-operator}

`DatadogBYOCCluster`의 경우 `spec.components.pipelines`의 일치하는 항목에서 스토리지를 구성하십시오. 동일한 100 GB 버퍼에 대해 다음 항목은 120 GiB의 영구 스토리지를 요청하고 종료를 위해 3600초를 허용합니다.

```yaml
spec:
  components:
    pipelines:
      - name: default
        pipelineID: "<PIPELINE_ID>"
        replicas: 2
        ports:
          - name: otlp-grpc
            port: 4317
        terminationGracePeriodSeconds: 3600
        storage:
          volumeClaimTemplate:
            spec:
              accessModes:
                - ReadWriteOnce
              storageClassName: "<STORAGE_CLASS>"
              resources:
                requests:
                  storage: 120Gi
```

이 설정을 기존 항목에 병합하여 이름, 파이프라인 ID, 소스 포트, 기타 설정 및 다른 모든 파이프라인 항목을 유지합니다. Worker를 생성하기 전에 스토리지 요구 사항을 선택합니다. 전체 `byoc-cluster.yaml` 매니페스트를 적용하고 PVC가 바인딩되었는지 확인합니다. Datadog에서 파이프라인의 디스크 버퍼를 별도로 구성합니다. PVC를 생성한다고 해서 대상 버퍼링이 활성화되지는 않습니다.

## 종료 전 Worker의 버퍼 비우기 {#draining-workers-before-shutdown}

Operator 배포의 경우 `spec.components.pipelines`에서 해당 항목의 `terminationGracePeriodSeconds` 값을 설정하십시오. 독립형 Worker Helm 배포의 경우 Worker의 values 파일에서 설정하십시오.

축소 또는 롤아웃 중에 Worker는 새 로그 수신을 중단하고 버퍼링된 로그를 BYOC Logs 엔진으로 전송합니다. 버퍼가 비워지기 전에 Worker가 종료되면, 교체 Worker가 해당 볼륨을 다시 연결할 때까지 로그는 해당 Worker의 영구 볼륨에 남아 있습니다.

`terminationGracePeriodSeconds` 설정은 Kubernetes가 포드를 종료하기 전에 대기하는 시간을 제어합니다. 이를 통해 Worker는 종료되기 전에 버퍼를 비울 시간을 확보합니다.

이 제한은 버퍼가 비워질 시간을 결정합니다. 환경에서 측정한 버퍼 비우기 처리량을 기준으로 필요한 시간을 추정할 수 있습니다.

$$\text"배출 시간" = {\text"버퍼 크기 (MB)"} / {\text"배출 처리량 (MB/s)"}$$

$$\text"종료 유예 기간" = \text"배출 시간" × \text"안전 계수"$$

120 MB/s로 100 GB 버퍼를 비우는 Worker의 경우, 안전 계수 `1.2`을 적용하면 다음과 같습니다.

1. **배출 시간:** `100,000 MB ÷ 120 MB/s ≈ 833 seconds`
2. **종료 유예 기간:** `833 seconds × 1.2 ≈ 1000 seconds`

예상 시간은 약 1000초이지만, 이 예제에서는 추가적인 여유를 두기 위해 종료 제한 시간을 3600초로 설정합니다.

```yaml
terminationGracePeriodSeconds: 3600
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/observability_pipelines/destinations/datadog_byoc_logs/
[2]: /ko/byoc-logs/install/