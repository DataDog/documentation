---
aliases:
- /ko/cloudprem/troubleshooting/
- /ko/cloudprem/operate/troubleshooting/
further_reading:
- link: /byoc-logs/architecture/
  tag: 설명서
  text: 로그용 BYOC 아키텍처
- link: /observability_pipelines/scaling_and_performance/
  tag: 설명서
  text: Observability Pipelines 확장 및 성능
title: Troubleshooting
---
## 개요 {#overview}

이 페이지는 Datadog BYOC(Bring Your Own Cloud) for Logs를 배포하거나 운영할 때 발생할 수 있는 일반적인 문제에 대한 문제 해결 지침을 제공합니다. 여기에는 일반적인 오류 메시지, 진단 단계, 액세스 권한, 스토리지 구성 및 구성 요소 상태와 관련된 문제 해결을 위한 팁이 포함되어 있습니다. 이 가이드를 사용하여 문제를 진단하거나 [Datadog 지원][1]에 문의하기 전에 관련 정보를 수집하세요.


## 구성 요소 상태 {#component-health}

### 포드 시작 실패 {#pods-not-starting}

**포드 이벤트 확인:**

```bash
kubectl describe pod -n datadog-byoc-logs <pod-name>
```

**일반적인 문제:**
- 리소스 부족: `kubectl describe nodes` 사용 및 노드 용량 확인
- 이미지 가져오기 오류: 네트워크 연결 및 이미지 가용성 확인
- 보안 비밀을 찾을 수 없음: `kubectl get secrets -n datadog-byoc-logs` 사용 및 보안 비밀 존재 여부 확인

## 액세스 권한 {#access-permissions}

가장 일반적인 오류는 객체 스토리지 또는 메타스토어에 대한 액세스 권한에서 발생합니다. 문제를 해결하려면 `kubectl`을 사용해 BYOC 구성 요소(인덱서 포드, 메타스토어 포드, 서처 포드)의 로그를 확인하세요.

## 메타스토어 오류 {#metastore-errors}

### 메타스토어와 PostgreSQL 간 연결 실패 {#metastore-cannot-connect-to-postgresql}

**오류**: `failed to connect to metastore: connection error: pool timed out`

**해결 방법**: 클러스터에서 PostgreSQL에 연결할 수 있는지 확인하세요.

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

일반적인 원인:
- 클러스터 네트워크에서 PostgreSQL에 액세스할 수 없음
- 방화벽 규칙이 연결을 차단하고 있습니다.
- `byoc-logs-metastore-uri` 보안 비밀의 호스트, 포트 또는 자격 증명이 잘못되었습니다.

**오류**: `failed to connect to metastore: invalid port number`

**해결 방법**: 메타스토어 URI의 비밀번호가 URL 인코딩되었는지 확인하세요. 특수 문자는 이스케이프 처리해야 합니다.

```
# Correct format
postgresql://user:abc%2Fdef%2Bghi%3D@host:5432/byoc-logs

# Incorrect format (fails)
postgresql://user:abc/def+ghi=@host:5432/byoc-logs
```

### 인덱스 누락 또는 콘솔에 여러 클러스터 표시 {#index-not-found-or-multiple-clusters-in-the-console}

**증상:** 인덱서 로그에 다음 내용이 반복해서 표시됩니다.

```
ERROR quickwit: command failed error=metastore error `index `datadog` not found`
```

클러스터가 결국 작동을 멈추고 BYOC 콘솔에는 하나여야 할 클러스터가 여러 개 표시됩니다.

**원인:** 메타스토어 URI가 올바르게 설정되지 않아 메타스토어가 로컬 파일 기반 저장소로 전환됩니다. 메타스토어 포드가 다시 시작될 때마다 파일이 삭제되고 새로운 메타스토어가 생성되어 모든 인덱스 메타데이터가 손실됩니다. 로그의 앞부분에 나타난 오류가 잘못된 구성을 가리키는 경우가 많습니다.

```
ERROR quickwit: command failed error=failed to resolve metastore uri postgresql://user:***redacted***@<host>/<database>
```

**해결 방법:** 메타스토어 URI가 올바르게 설정되었는지 확인하세요. 메타스토어 포드로 포트 포워딩하여 실행 중인 구성을 확인하세요.

```bash
kubectl port-forward -n datadog-byoc-logs <pod-name> 7280:7280
curl -s http://localhost:7280/api/v1/config
```

`metastore_uri`이 PostgreSQL 인스턴스를 가리키는지 확인하세요. 비밀번호에 특수 문자가 포함된 경우 URL 인코딩되었는지 확인하세요([메타스토어와 PostgreSQL 간 연결 실패](#metastore-cannot-connect-to-postgresql) 참조).

## 스토리지 오류 {#storage-errors}

잘못된 AWS/GKE/Azure 자격 증명이나 리전을 설정하면 인덱서 로그에 `Unauthorized` 또는 `Internal` 유형의 오류 메시지가 표시됩니다.

```
Command failed: Another error occurred. `Metastore error`. Cause: `StorageError(kind=Unauthorized, source=failed to fetch object: s3://my-bucket/datadog-index/some-id.split)`
```

작업: 포드가 버킷에 액세스할 수 있는지 확인하세요.

## 수집 문제 {#ingestion-issues}

### BYOC 인덱서의 수집 오류 {#ingest-errors-on-byoc-logs-indexers}

**증상:** 인덱서 로그에 수집 오류가 표시되거나 `ingest_requests.count` 메트릭이 OOTB 대시보드에서 실패를 나타냅니다.

**일반적인 원인:**
- **인덱서 크기 부족:** CPU 사용률과 `pending_merge_ops.gauge` 메트릭을 확인하세요. 병합 작업이 밀리면 인덱서에 더 많은 CPU나 추가 포드가 필요합니다.
- **디스크 공간 부족:** `disk.available_space.gauge`를 확인하세요. 미리 쓰기 로그(WAL)가 가득 차면 인덱서가 새 데이터 수신을 중단합니다. 영구 볼륨 크기를 늘리거나 인덱서 포드를 추가하세요.

BYOC 앞단에서 Observability Pipelines를 사용하는 경우 Observability Pipelines [확장 및 성능][2] 페이지를 참조하세요.

### 간헐적인 429(너무 많은 요청) 오류 {#occasional-429-too-many-requests-errors}

낮은 비율의 429 오류는 그 자체로 문제가 되지 않습니다. Datadog Agent 또는 Observability Pipelines가 페이로드를 버퍼링하고 요청을 자동으로 재시도합니다.

429 오류는 일반적으로 클러스터의 샤드가 일시적으로 부족함을 의미합니다. 일반적인 트리거:

- 초기 배포 시 또는 재시작 후, 클러스터가 안정화되는 동안
- 수집 처리량이 급격히 증가함
- 인덱서 포드가 다운됨
- 수집이 잠시 중단되고 샤드 수가 축소됨

진정한 문제는 클라이언트 버퍼를 넘어서는 지속적인 429 오류입니다. 429 오류가 지속되면 클러스터의 리소스가 부족할 수 있습니다. 인덱서 포드를 추가하거나 `indexer.podSize` 값을 늘리세요.

**클라이언트 측 로그 손실 모니터링:** 폐기된 로그를 감지하려면 다음 Datadog Agent 메트릭을 확인하세요.

| 메트릭 | 측정 항목 |
|--------|------------------|
| `datadog.logs.bytes_missed` | 파일 회전 후 테일링할 수 없었던 로그의 바이트(Agent가 이전 파일 읽기를 완료하지 못함). |
| `datadog.logs_client_http_destination.payloads_dropped` | HTTP 오류로 인해 폐기된 로그 페이로드. Agent는 거의 모든 오류에 대해 재시도하므로 0이 아닌 값은 실제 문제가 있음을 나타냅니다. |

두 메트릭 중 하나라도 증가하면 Datadog 지원팀에 문의하세요.

## 검색 성능 {#search-performance}

### 쿼리 시간 초과 {#queries-timing-out}

**증상:** Log Explorer의 검색 쿼리에서 오류가 발생하거나 예상보다 오래 걸립니다. Dashboard 위젯에 No Data 또는 로딩 스피너가 표시됩니다.

**일반적인 원인:**
- **서처 포드 부족:** 서처 CPU 사용률을 확인하세요. 포드의 CPU 사용률이 높으면 복제본을 추가하거나 `searcher.podSize` 값을 늘리세요.
- **전체 이벤트 검색을 사용하는 Wildcard 쿼리:** `*:*abcd*`)와 같은 쿼리는 단일 필드를 대상으로 하는 접두사 또는 용어 쿼리보다 비용이 훨씬 많이 듭니다. 더 구체적인 필드와 쿼리 용어를 사용해 보세요.
- **집계가 포함된 긴 시간 범위:** 여러 날 범위에 걸친 집계 쿼리(시계열, 상위 목록, 백분위수)는 대량의 데이터를 스캔합니다. 시간 범위를 좁히거나 서처 리소스를 추가하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/
[2]: /ko/observability_pipelines/scaling_and_performance/