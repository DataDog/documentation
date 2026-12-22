---
aliases:
- /ko/cloudprem/operate/monitoring/
description: BYOC for Logs 배포에 대한 특정 메트릭을 모니터링하는 방법을 알아보세요.
title: BYOC for Logs 모니터링
---
## Dashboards {#dashboards}

BYOC(Bring Your Own Cloud) for Logs는 주요 BYOC 메트릭을 모니터링하는 즉시 사용 가능한 대시보드를 제공합니다.

### 설정 {#setup}

DogStatsD가 이 메트릭을 내보냅니다. 다음 중 하나를 수행할 수 있습니다.

- DogStatsD를 독립형 서비스로 실행하거나
- DogStatsD가 기본적으로 포함된 Datadog Agent를 실행합니다.

이 메트릭을 내보내려면 조직의 API 키로 두 옵션 중 하나를 구성하세요. BYOC 클러스터가 Datadog에 연결되는 즉시 OOTB 대시보드가 자동으로 생성되며, [Dashboards 목록][2]에서 액세스할 수 있습니다.

<div class="alert alert-info">대시보드에 분포 메트릭을 표시하려면 <a href="/metrics/distributions/#enabling-advanced-query-functionality">고급 쿼리 기능을 활성화해야 합니다</a>.</div>

### 수집되는 데이터 {#data-collected}

| 메트릭 | 설명 |
|---|---|
| **indexed_events.count**<br/>(카운터) | 인덱싱된 이벤트 수 |
| **indexed_events_bytes.count**<br/>(카운터) | 인덱싱된 바이트 수 |
| **ingest_requests.count**<br/>(카운터) | 수집 요청 수 |
| **ingest_requests.duration_seconds**<br/>(히스토그램) | 수집 요청 지연 시간 |
| **object_storage_delete_requests.count**<br/>(카운터) | 객체 스토리지에 대한 삭제 요청 수 |
| **object_storage_get_requests.count**<br/>(카운터) | 객체 스토리지에 대한 GET 요청 수 |
| **object_storage_get_requests_bytes.count**<br/>(카운터) | GET 요청을 사용하여 객체 스토리지에서 읽은 총 바이트 수 |
| **object_storage_put_requests.count**<br/>(카운터) | 객체 스토리지에 대한 PUT 요청 수 |
| **object_storage_put_requests_bytes.count**<br/>(카운터) | PUT 요청을 사용하여 객체 스토리지에 기록된 총 바이트 수 |
| **pending_merge_ops.gauge**<br/>(게이지) | 대기 중인 병합 작업 수 |
| **search_requests.count**<br/>(카운터) | 검색 요청 수 |
| **search_requests.duration_seconds**<br/>(히스토그램) | 검색 요청 지연 시간 |
| **metastore_requests.count**<br/>(카운터) | 메타스토어 요청 수 |
| **metastore_requests.duration_seconds**<br/>(히스토그램) | 메타스토어 요청 지연 시간 |
| **cpu.usage.gauge**<br/>(게이지) | CPU 사용률 |
| **uptime.gauge**<br/>(게이지) | 서비스 가동 시간(초) |
| **memory.allocated_bytes.gauge**<br/>(게이지) | 할당된 메모리(바이트) |
| **disk.bytes_read.counter**<br/>(카운터) | 디스크에서 읽은 총 바이트 수 |
| **disk.bytes_written.counter**<br/>(카운터) | 디스크에 기록된 총 바이트 수 |
| **disk.available_space.gauge**<br/>(게이지) | 사용 가능한 디스크 공간(바이트) |
| **disk.total_space.gauge**<br/>(게이지) | 총 디스크 용량(바이트) |
| **network.bytes_recv.counter**<br/>(카운터) | 네트워크를 통해 수신된 총 바이트 수 |
| **network.bytes_sent.counter**<br/>(카운터) | 네트워크를 통해 전송된 총 바이트 수 |

<!-- ## Alerts, autoscaling, upgrades

Coming soon. -->

[1]: https://docs.datadoghq.com/ko/extend/dogstatsd/?tab=hostagent
[2]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1