---
description: datadog/cloudprem Helm 차트에 번들로 제공되는 BYOC for Logs 바이너리에 대한 버전별 변경 사항입니다.
disable_toc: false
further_reading:
- link: /byoc-logs/operate/updates/
  tag: 설명서
  text: BYOC for Logs 업데이트 계획
- link: /byoc-logs/install/
  tag: 설명서
  text: BYOC for Logs 설치
- link: /byoc-logs/operate/troubleshooting/
  tag: 설명서
  text: BYOC for Logs 문제 해결
title: BYOC for Logs 릴리스 노트
---
## 개요 {#overview}

이 페이지는 Docker 이미지로 배포되고 `datadog/cloudprem` Helm 차트에 번들로 제공되는 **BYOC (Bring Your Own Cloud) for Logs 바이너리**의 릴리스를 추적합니다. 새로운 기능과 수정 사항은 바이너리로 제공되며, 차트는 배포를 위해 이를 패키징합니다.

### 설치된 바이너리 버전 확인 {#check-your-installed-binary-version}

BYOC 포드에서 `image` 필드를 확인합니다.

```shell
kubectl get pods -n <BYOC_LOGS_NAMESPACE> \
  -o jsonpath='{range .items[*]}{.spec.containers[*].image}{"\n"}{end}' \
  | sort -u
```

이미지 태그(예: `:v0.1.26`)가 바이너리 버전입니다. Helm 차트에 번들로 포함된 바이너리 버전을 확인하려면 다음을 실행하세요.

```shell
helm show chart datadog/cloudprem --version <CHART_VERSION> | grep appVersion
```

### 업그레이드 {#upgrade}

바이너리 업그레이드는 Helm 차트를 통해 제공됩니다. 사용 중인 플랫폼의 차트 업그레이드 명령은 [BYOC for Logs 설치][1]를 참조하세요.

## 릴리스 {#releases}

### v0.1.38 — 2026-12-15 {#v0138-2026-12-15}

*차트에 번들로 포함됨: `0.7.1`.*

#### 변경 {#changed}

<div class="alert alert-warning">
<strong>호환성을 깨는 변경 사항(Azure)</strong>: 인라인 지원 제거 <code>AZURE_FEDERATED_TOKEN</code> (사용 <code>AZURE_FEDERATED_TOKEN_FILE</code> 대신), 그리고 설정해야 합니다 <code>AZURE_CREDENTIAL_KIND=azurecli</code> Azure CLI 인증을 위해. 두 방법 중 하나를 사용하는 경우 업그레이드하기 전에 구성을 업데이트합니다.
</div>

- 24시간 후 AKS Workload Identity 토큰 만료 문제를 수정하고 Azure Blob Storage에 대한 업로드 무결성 검사를 추가합니다.
- 검색 응답 시간과 객체 스토리지 읽기 요청을 줄이는 새로운 검색기 캐싱 계층을 도입합니다. 기존 캐시 크기 설정은 계속 호환됩니다.
- 쿼리 승인 제어를 통해 동시 부하 상태에서 검색기 메모리 관리 및 안정성을 개선합니다.
- 기본적으로 분할당 캐시되지 않은 읽기를 2,000개 요청으로 제한하여 비용이 많이 드는 쿼리로부터 검색기와 객체 스토리지를 보호합니다. `QW_SPLIT_SEARCH_MAX_NUM_STORAGE_REQUESTS`을 사용하여 이 제한을 구성합니다.
- 트래픽 급증 및 재시작 시 수집 안정성과 컴팩터 로드 밸런싱을 개선합니다.
- 로그 구문 분석, 속성 리매핑 및 라우팅 필터의 예외적인 사례를 수정합니다.

#### Helm 차트 변경 {#helm-chart-changes}

- 자동 확장된 인덱서 플릿이 부하 변화에 더 빠르게 반응하고 객체 스토리지 및 압축 비용을 절감할 수 있도록 선택적 `indexer.indexingMode: dedicated` 설정(기본값 `standard`)을 추가합니다.
- 더 빠르게 확장 및 축소되도록 기본 인덱서 및 컴팩터 HPA 확장 정책(`autoscaling.enabled`이 설정된 경우)을 조정합니다.
- Observability Pipelines 워커의 가용 영역 간 트래픽을 줄이기 위해 선택적 `indexer.serviceTrafficDistribution`(기본적으로 비활성화됨)을 추가합니다. Kubernetes 1.34 이상(또는 `PreferSameTrafficDistribution` 기능 게이트가 활성화된 1.33)에서는 `PreferSameZone`을 사용하고, Kubernetes 1.31 및 1.32에서는 `PreferClose`을 사용하세요.

### v0.1.37 — 2026-11-24 {#v0137-2026-11-24}

*차트에 번들로 포함됨: `0.7.0`.*

#### 변경 {#changed-1}

- 검색기 메모리 제한을 적용하여 리소스 소모가 큰 검색 중 메모리 부족으로 인한 재시작을 줄입니다.
- 새로 인덱싱된 데이터에서 긴 ID와 URL을 검색할 수 있게 합니다. 토큰은 1024바이트로 잘립니다. 더 긴 값에는 접두사 쿼리를 사용합니다.
- **쿼리 동작 변경**: 255바이트 이상의 속성 값은 `@attr:*` 존재 쿼리, 용어 집계, 정렬 및 범위에서 제외됩니다.
- 명시적으로 선택하지 않는 한 스팬 인덱스를 로그 검색에서 제외합니다.
- 비어 있거나 null인 객체 필드로 인한 문서 거부를 방지합니다.
- 기본적으로 압축 해제 전 10 MiB, 압축 해제 후 256 MiB로 요청 본문을 제한하여 수집 메모리를 보호합니다. 크기가 초과된 요청에는 HTTP `413` 응답이 반환됩니다.
- 인덱스가 삭제되고 재생성된 후 보존 정책을 올바르게 적용합니다.
- 검색 메모리 압력을 진단하기 위한 메트릭을 추가합니다. `tokio_worker_busy_ratio` 항목을 제거합니다.

#### Helm 차트 변경 {#helm-chart-changes-1}

<div class="alert alert-warning">
<strong>호환성이 깨지는 변경 사항</strong>: 해당 <code>6xlarge</code> and <code>8xlarge</code> 인덱서 크기를 제거합니다. 업그레이드하기 전에 지원되는 인덱서 크기를 선택합니다.
</div>

- 메모리 부족으로 인한 재시작 위험을 줄이기 위해 기본 [인덱서 WAL 메모리 예산][2]을 조정합니다.
- 표준 인덱서 포드가 할당된 리소스 내에서 유지되도록 CPU 제한을 추가합니다. 명시적 `indexer.resources` 재정의는 변경되지 않습니다.
- `source` 항목이 없는 경우에도 서비스를 구분하도록 기본 로그 클러스터링을 업데이트합니다.

### v0.1.36 — 2026-11-03 {#v0136-2026-11-03}

*차트에 번들로 포함됨: `0.6.0`.*

#### 변경 {#changed-2}

- 와일드카드 검색 중 과도한 메모리 사용으로부터 검색기를 보호하고 다중 값 필드에 대한 필터를 더 효율적으로 만듭니다.
- 인덱싱 메모리 보존 및 로그 처리 오버헤드를 줄입니다.
- 예기치 않은 인덱서 재시작 후 최근 승인된 로그의 손실을 방지하여 수집 안정성을 향상합니다.

#### Helm 차트 변경 {#helm-chart-changes-2}

<div class="alert alert-warning">
<strong>호환성이 깨지는 변경 사항</strong>: 기본값 <code>indexer.podManagementPolicy</code> 에서 <code>Parallel</code>, 따라서 인덱서가 한 번에 하나씩이 아니라 확장 중에 동시에 시작됩니다. Kubernetes는 기존 StatefulSet에서 이 필드를 변경하는 것을 허용하지 않습니다. 업그레이드하기 전에 현재 정책을 유지하려면 <code>indexer.podManagementPolicy: OrderedReady</code> 설정하거나 <a href="https://github.com/DataDog/helm-charts/tree/main/charts/cloudprem#upgrading-indexers-to-parallel">인덱서를 다음으로 업그레이드하기의 안내에 따라 인덱서 StatefulSet을 마이그레이션합니다. <code>Parallel</code></a>.
</div>

- `config.gossip_protocol_version: 1` 설정으로 가십 메시지 압축을 기본적으로 활성화합니다. 노드 중 하나라도 v0.1.33보다 이전 바이너리 버전을 실행 중이라면 모든 노드가 v0.1.33 이상을 실행할 때까지 `config.gossip_protocol_version: 0` 설정을 유지합니다. 그런 다음 `1` 값으로 설정합니다.

### v0.1.35 — 2026-10-20 {#v0135-2026-10-20}

*차트에 번들로 포함됨: `0.5.6`.*

#### 변경 {#changed-3}

- 신뢰할 수 있는 루트 인증 기관을 업데이트하고 신뢰할 수 있는 루트에서 `emSign ECC Root CA - G3`을 제거합니다.

#### Helm 차트 변경 {#helm-chart-changes-3}

- 설정된 경우 `config.cluster_id`을 사용하여 `QW_CLUSTER_ID`을 모든 BYOC 포드로 내보냅니다.
- Kubernetes 노드 이름을 `host.name` 대신 `kube_node` OpenTelemetry 리소스 속성으로 보고합니다. 기본 EC2 노드 이름은 VPC 내에서만 고유하므로 이를 `host.name`로 보고하면 BYOC 텔레메트리가 관련 없는 호스트와 연결될 수 있습니다.

### v0.1.34 — 2026-09-23 {#v0134-2026-09-23}

*차트에 번들로 포함됨: `0.5.5`.*

#### 변경 {#changed-4}

- 롤링 업데이트 및 축소 중 인덱서를 서비스에서 제외하는 속도를 높입니다.
- 다른 검색보다 모니터 쿼리의 우선순위를 지정하고 쿼리 필터를 캐싱하여 변경되는 시간 범위에서 모니터가 더 빠르게 실행되도록 합니다.
- `field:*` 존재 쿼리의 속도를 최대 10배 높이고 용어 및 히스토그램 집계 성능을 개선합니다.
- 수치형 히스토그램 그룹별 쿼리 지원을 추가합니다.
- 요청 시간 초과, 재시도 및 자격 증명 캐싱을 통해 Google Cloud Storage 안정성을 개선합니다.
- 임베디드 웹 UI를 제거합니다.

#### Helm 차트 변경 {#helm-chart-changes-4}

- 기본적으로 가용 영역 인식 스케줄링을 활성화하고 모든 Kubernetes 버전의 포드 레이블에서 가용 영역을 채웁니다.
- 기본적으로 인덱서에 `QW_ENABLE_IN_MEMORY_INDEXING=true` 설정을 적용하고, `indexer.resources` 설정이 없으면 `indexer.podSize`에 따라 `QW_INDEXING_MAX_WRITE_THROUGHPUT` 설정을 적용합니다. `indexer.extraEnv` 또는 `environment`의 값이 우선합니다.
- 차트 `0.5.5`의 부하 추정 구성을 수정합니다. 기본적으로 검색기에 `QW_DISABLE_LOAD_ESTIMATION=true` 설정을 적용하고 인덱서 기본값에서는 제거합니다. 이렇게 하면 부하 상태에서 검색 지연 시간을 개선하기 위해 검색 부하 추정이 비활성화되며, 인덱서에서 변수를 설정해도 효과가 없었습니다. `searcher.extraEnv` 또는 `environment`의 명시적 값이 우선합니다.
- 시작 프로브에 준비 상태 엔드포인트를 사용하고, 기본 준비 상태 프로브를 제거하며, 활성 프로브 시간 초과를 5초로 설정합니다.
- 컴팩터 종료 유예 기간을 300초로 늘립니다.

### v0.1.33 — 2026-08-18 {#v0133-2026-08-18}

*차트에 번들로 포함됨: `0.5.2`.*
*Observability Pipelines Worker로 검증됨: `2.20.x`.*

#### 변경 {#changed-5}

- 유사한 로그를 그룹화하고 스토리지 사용량을 10~20% 줄이기 위해 문서 클러스터링을 추가합니다. 문서 클러스터링을 비활성화하려면 `QW_DISABLE_DOCS_CLUSTERING=true`를 설정하세요.
- 플랫 속성 그룹화 쿼리에 대한 지원을 추가합니다.
- 시스템 리소스 사용량, 서비스 종료, S3 PUT 실패, WAL 사용량, 메타스토어 용량 및 분할 검색 결과에 대한 운영 메트릭을 추가합니다.

#### Helm 차트 변경 {#helm-chart-changes-5}

- **주요 변경 사항**: `medium` 포드 크기를 제거합니다. `indexer.podSize` 및 `searcher.podSize`는 `large`, `xlarge`, `2xlarge`, `4xlarge`, `6xlarge`, `8xlarge`를 허용합니다.
- 노드 예약 및 애드온을 고려하여 포드 크기 CPU 및 메모리 요청과 제한을 조정합니다. 이에 따라 캐시, 수집 대기열 및 동시 분할 검색의 크기를 조정합니다.
- `config.docs_clustering`을 사용하여 기본적으로 문서 클러스터링을 활성화합니다.
- 인덱서 및 독립형 컴팩터 서비스 종료 제한 시간을 각 워크로드 `terminationGracePeriodSeconds`의 90%로 설정합니다.
- 기본 메타스토어 `PodDisruptionBudget` 및 글로벌 DNS `ndots: 1` 설정을 추가합니다.
- 인덱서 HPA CPU 목표를 70%로 낮추고 스케일업 안정화 기간을 제거하여 부하 발생 시 인덱서가 확장되도록 합니다.

### v0.1.32 — 2026-07-21 {#v0132-2026-07-21}

*차트에 번들로 포함됨: `0.4.6`.*
*Observability Pipelines Worker로 검증됨: `2.20.0`(`datadog/observability-pipelines-worker` Helm 차트 `2.20.0`).*

#### 변경 {#changed-6}

- 검색 및 분석 읽기 경로에 대한 옵트인 PostgreSQL 메타스토어 읽기 복제본 지원을 추가합니다.
- 인덱서 노드 외부에서 병합 작업을 실행하기 위한 옵트인 독립형 컴팩터 서비스를 추가합니다.
- S3 클라이언트에 대한 DNS 확인을 캐싱하여 S3 DNS 조회 변동을 줄입니다.
- 액터 재시작 및 메타스토어 과부하 응답 후 컨트롤 플레인 안정성을 개선합니다.

#### Helm 차트 변경 {#helm-chart-changes-6}

- 작성자와 독립적으로 메타스토어 읽기를 확장하기 위해 읽기 전용 메타스토어 복제본 풀을 배포하는 `metastore_ro` 값을 추가합니다.
- 인덱서 노드 대신 전용 워커에서 압축을 실행하도록 `enableStandaloneCompactors`를 추가합니다.
- 기본적으로 `QW_DISABLE_INGEST_V1=true`를 사용하여 ingest v1을 비활성화합니다. `environment`를 사용하여 재정의하세요.
- `datadog.byocTelemetry.enabled`가 활성화된 경우 BYOC 서비스 트레이스를 Datadog 텔레메트리 수집으로 라우팅합니다.
- 활성 및 시작 프로브에 전용 `health` 포트를 사용합니다.

### v0.1.31 — 2026-07-08 {#v0131-2026-07-08}

*차트에 번들로 포함됨: `0.4.5`.*

#### 변경 {#changed-7}

- 원시 필드에서 단일 토큰 구문 접두사 쿼리를 수정하여 `match_phrase_prefix` 검색이 `max_expansions`로 제한되는 대신 모든 일치하는 접두사 용어를 반환하도록 합니다.
- 시간 범위가 있는 선택적 용어 쿼리에 대해 최대 3배 더 빠르게 교집합을 계산합니다.

#### Helm 차트 변경 {#helm-chart-changes-7}

- 인덱서 및 검색기 영구 볼륨을 위한 Kubernetes `VolumeAttributesClass` 리소스를 프로비저닝하도록 `indexer.volumeAttributesClass` 및 `searcher.volumeAttributesClass` 값을 추가합니다. 이 값을 사용하여 IOPS 및 처리량과 같은 볼륨 속성을 조정하세요. 이 기능은 기본적으로 비활성화되어 있으며, Kubernetes 1.31 이상이 필요하고 활성화 시 `driverName`이 필요합니다.
- 포드 이름 대신 포드 IP에서 `KUBERNETES_POD_IP`를 설정하여 Kubernetes 광고 주소를 수정합니다.
- Kubernetes API 액세스가 필요하지 않은 포드에서 토큰 노출을 줄이기 위해 기본적으로 `serviceAccount.automountServiceAccountToken`을 비활성화합니다.
- 심층 방어 강화를 위해 워크로드 전반에서 기본적으로 `securityContext.readOnlyRootFilesystem`을 활성화합니다.

### v0.1.30 — 2026-06-30 {#v0130-2026-06-30}

*차트에 번들로 포함됨: `0.4.3`.*

#### 변경 {#changed-8}

- 중첩된 날짜 히스토그램 쿼리에 대한 검색 CPU 시간을 최대 20%까지 줄이며, 7일 기간에서 가장 큰 성능 향상을 보입니다.
- CloudPrem 구성 요소의 활성 및 준비 상태 검사를 위해 포트 `7284`에 전용 상태 검사 리스너를 추가합니다.

#### Helm 차트 변경 {#helm-chart-changes-8}

- 모든 CloudPrem 구성 요소에 적용되고 기존 구성 요소별 `extraVolumes` 및 `extraVolumeMounts`와 병합되는 전역 `volumes` 및 `volumeMounts` 값을 추가합니다.
- CloudPrem 워크로드 포드를 토폴로지 도메인 전체에 분산하기 위해 구성 요소별 제약 조건과 병합된 전역 `topologySpreadConstraints` 지원을 추가합니다.
- 전용 상태 엔드포인트를 사용하도록 CloudPrem 서비스 및 AWS ALB 내부 수신 상태 검사를 업데이트합니다.

### v0.1.29 — 2026-06-05 {#v0129-2026-06-05}

*차트에 번들로 포함됨: `0.4.2`.*

#### 변경 {#changed-9}

- 범위 쿼리 2배, 카디널리티 집계 1.6배, 범위 쿼리와의 교집합 계산 최대 6배 등 일반적인 로그 분석 쿼리의 실행 속도가 향상되었습니다.
- `field:*` 필터를 존재 쿼리로 처리하고 백분위수 집계별 정렬을 수정합니다.
- 인덱싱 안정성을 개선하기 위해 Google Cloud Storage 업로드의 메모리 사용량을 줄였습니다.

#### Helm 차트 변경 {#helm-chart-changes-9}

- `datadog.byocTelemetry.enabled`를 사용하여 BYOC 서비스 텔레메트리를 기본적으로 활성화합니다. 이는 고객이 수집한 로그, 메트릭 또는 트레이스가 아닌 BYOC 서비스 로그 및 메트릭만 내보냅니다.
- `cloudprem.index.retention`을 더 이상 사용하지 않고 무시하며, 더 이상 `CP_RETENTION_PERIOD`를 설정하지 않습니다.

### v0.1.26 — 2026-05-05 {#v0126-2026-05-05}

*차트에 번들로 포함됨: `0.4.0`.*

#### 변경 {#changed-10}

- 하위 집계별 정렬을 사용하는 용어 집계가 최대 4배, 카디널리티 집계가 최대 1.5배 더 빨라졌습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/byoc-logs/install/
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/CHANGELOG.md#070