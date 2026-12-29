---
description: 프로덕션 환경에서 BYOC for Logs를 안정적으로 실행하기 위한 권장 사항입니다.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: 설명서
  text: 클러스터 크기 조정
- link: /byoc-logs/operate/monitoring/
  tag: 설명서
  text: BYOC for Logs 모니터링
- link: /byoc-logs/operate/troubleshooting/
  tag: 설명서
  text: Troubleshooting
title: BYOC for Logs 프로덕션 모범 사례
---
## 개요 {#overview}

이 페이지에서는 일반적인 배포 문제를 줄이기 위해 프로덕션 환경에서 BYOC(Bring Your Own Cloud) for Logs를 실행하기 위한 운영 모범 사례를 설명합니다.

## 처음부터 모니터링 활성화 {#enable-monitoring-from-the-start}

프로덕션 트래픽을 보내기 전에 BYOC 모니터링을 설정하세요. 모니터링이 없으면 수집 또는 검색 문제를 진단하기 어렵습니다.

1. BYOC와 동일한 클러스터에 Datadog Agent(또는 독립형 DogStatsD)를 배포하세요.
2. BYOC 메트릭이 [기본 제공 대시보드][1]에 나타나는지 확인하세요.
3. 주요 메트릭 `indexed_events.count`, `search_requests.count`, `disk.available_space.gauge`이 보고되는지 확인하세요.

자세한 설정 지침은 [BYOC for Logs 모니터링][2]을 참조하세요.

## podSize Helm 매개변수 사용 {#use-the-podsize-helm-parameter}

CPU 및 메모리 리소스 제한을 수동으로 설정하는 대신 항상 Helm 차트에서 `indexer.podSize` 및 `searcher.podSize` 매개변수를 사용하세요.

`podSize` 매개변수는 각 계층에 맞게 조정된 구성 요소별 설정(캐시 크기, 대기열 제한, 동시 검색 설정)을 자동으로 구성합니다. 이러한 조정된 값 없이 리소스를 수동으로 설정하면 성능이 저하될 수 있습니다.

```yaml
indexer:
  podSize: xlarge   # 4 vCPUs, 16 GB RAM + tuned settings
searcher:
  podSize: 2xlarge  # 8 vCPUs, 32 GB RAM + tuned settings
```

사용 가능한 크기 및 해당 구성의 전체 목록은 [Helm 차트 크기 조정 계층][3]을 참조하세요.

## 인덱서의 영구 스토리지 구성 {#configure-persistent-storage-for-indexers}

인덱서는 분할 파일을 객체 스토리지에 업로드하기 전에 데이터를 일시적으로 버퍼링하기 위해 선행 기록 로그(WAL)를 사용합니다. 인덱서 포드가 다시 시작될 경우 데이터 손실을 방지하려면 영구 볼륨을 구성하세요.

**권장 구성**:
- **크기**: 인덱서 포드당 최소 250 GB
- **스토리지 클래스**: 네트워크 연결 블록 스토리지(예: AWS의 `gp3`, GCP의 Persistent Disk, Azure의 Managed Disks)

**참고**: WAL이 복제되지 않으므로 로컬 SSD는 권장되지 않습니다. 임시 디스크는 디스크 장애 시 데이터 손실을 초래할 수 있습니다. 내장된 중복성을 위해 네트워크 연결 스토리지를 사용하고, 프로덕션 배포에는 항상 영구 볼륨을 활성화하세요.

Helm 값 예시:
Helm 값 예시:

```yaml
indexer:
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: gp3
```

## 메타스토어 데이터베이스의 자동 백업 활성화 {#enable-automated-backups-on-your-metastore-database}

BYOC는 메타데이터를 PostgreSQL 데이터베이스(클라우드 공급자에 따라 Amazon RDS, Cloud SQL 또는 Azure Database for PostgreSQL)에 저장합니다. 재해 복구를 위해 이 데이터베이스에서 자동 백업을 활성화하세요.

예를 들어 AWS의 경우, RDS 인스턴스를 생성할 때 `--backup-retention-period` 값을 0이 아닌 값으로 설정하세요. 예제 명령은 [RDS 데이터베이스 생성][5]을 참조하세요.

## 인덱서의 디스크 용량 모니터링 {#monitor-disk-capacity-on-indexers}

인덱서 디스크 사용량은 WAL이 데이터를 축적함에 따라 그리고 병합 작업 중에 증가합니다. 디스크 공간이 부족해지면 인덱서가 로그 수집을 중단합니다.

- 사용 가능한 공간이 전체 용량의 20% 미만으로 떨어지면 알림을 보내도록 `disk.available_space.gauge`에 경보를 설정하세요.
- `pending_merge_ops.gauge`을 모니터링하세요. 보류 중인 병합의 백로그가 증가하면 인덱서가 뒤처지고 있음을 나타낼 수 있습니다.

## 쿼리 패턴에 따라 검색기 확장 {#scale-searchers-based-on-your-query-patterns}

검색기 크기 조정은 수집량보다 쿼리 패턴에 더 크게 좌우됩니다.

- **용어 검색**(예: `status:error AND service:web`): 낮은 리소스 요구 사항
- **집계 쿼리** (시계열, 상위 목록, 백분위수): 특히 여러 날에 걸친 시간 범위에서 더 높은 CPU 및 메모리 요구 사항

검색 시간 초과나 대시보드 로딩 지연이 관찰되면 용량을 조정하세요.
1. 검색기 포드 수를 늘리세요.
2. 포드당 더 많은 메모리를 확보하려면 더 큰 `searcher.podSize`를 사용하세요(특히 집계 작업이 많은 경우).

## AWS에서 Lambda 검색 오프로딩 사용 {#use-lambda-search-offloading-on-aws}

AWS에서 BYOC는 리프 검색 작업을 AWS Lambda로 오프로드할 수 있습니다. 최대 쿼리 부하에 맞춰 검색기 포드를 프로비저닝하는 대신 Lambda가 자동으로 초과 부하를 처리합니다.

이는 다음과 같은 경우에 유용합니다.
- 쿼리 부하가 크게 급증하는 경우(예: 인시던트 발생 시 또는 업무 시간 중)
- 가끔 발생하는 처리 부하가 큰 집계 쿼리를 위해 검색기를 과도하게 프로비저닝하지 않으려는 경우
- 영구적인 검색기 용량을 추가하지 않고 긴 시간 범위에 걸쳐 검색하려는 경우

Lambda 오프로딩을 활성화하면 기준 쿼리 부하에 맞춰 더 적은 수의 검색기 포드를 실행하고 Lambda가 급증하는 부하를 처리하도록 할 수 있습니다. 설정 지침은 [Lambda 검색 오프로딩][4]을 참조하세요.

## Helm 차트 버전 최신 상태 유지 {#keep-your-helm-chart-version-up-to-date}

BYOC 개선 사항 및 버그 수정은 Helm 차트 업데이트를 통해 제공됩니다.

기존 값 파일을 사용하여 Datadog 저장소를 새로 고치고 최신 차트 버전으로 업그레이드하세요.

```shell
helm repo update datadog
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

업그레이드하기 전에 사용 가능한 차트 버전을 나열하려면 다음을 수행하세요.

```shell
helm search repo datadog/cloudprem --versions
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1
[2]: /ko/byoc-logs/operate/monitoring/
[3]: /ko/byoc-logs/operate/sizing/#helm-chart-sizing-tiers
[4]: /ko/byoc-logs/configure/lambda/
[5]: /ko/byoc-logs/install/aws_eks/#create-an-rds-database