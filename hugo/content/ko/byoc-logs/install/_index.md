---
aliases:
- /ko/cloudprem/install/
description: 다양한 플랫폼 및 환경에서 BYOC Logs를 배포하는 방법을 알아보세요.
title: BYOC Logs 설치
---
## 개요 {#overview}

BYOC(Bring Your Own Cloud) Logs는 프로덕션 배포를 위해 **Kubernetes**가 필요합니다. Amazon EKS, Google GKE 및 Azure AKS에서 지원됩니다. [Docker 설치][2]는 로컬 평가 및 테스트용으로만 사용할 수 있습니다.

<div class="alert alert-warning">
<strong>Docker는 평가 전용입니다.</strong> Docker 설치 방법은 BYOC Logs 기능을 로컬에서 탐색하도록 설계되었습니다. 프로덕션 워크로드의 경우 지원되는 Kubernetes 플랫폼에 배포하세요.
</div>

## 전제 조건 {#prerequisites}

환경을 준비하기 전에 배포 방법을 선택하세요.

| 방법 | 플랫폼 | Datadog 연결 | 범위 |
|---|---|---|---|
| [Datadog Operator][3] | AWS EKS | 역방향 연결 | Operator v1.33.0 이상을 사용하는 신규 배포. 기존 Observability Pipelines의 엔진 및 워커를 관리합니다. |
| [BYOC 및 워커 Helm 차트][4] | Amazon EKS, Google GKE, Azure AKS | 역방향 연결; 플랫폼 가이드에서 지원하는 경우 인그레스 | 엔진과 워커를 별도로 설치 및 구성합니다. |
| [Docker][2] | 로컬 환경 | 역방향 연결 | 평가 전용. |

Operator는 객체 스토리지, PostgreSQL, IAM 역할 또는 Observability Pipeline 정의를 프로비저닝하지 않습니다. Operator는 Amazon EKS만 지원합니다. 다음 플랫폼 요구 사항은 모든 배포 방법에 적용됩니다.

<div class="alert alert-info">
Logs 메뉴에 BYOC Logs 항목이 표시되지 않으면 Datadog 계정 팀에 문의하여 계정에서 BYOC Logs를 활성화하세요.
</div>

### 클러스터 ID {#cluster-id}

BYOC Logs Helm 값에서 `config.cluster_id`을 클러스터를 나타내는 의미 있고 안정적인 식별자로 설정하세요. 클러스터 ID는 각 BYOC Logs 인덱스 이름의 일부를 구성합니다.

```
byoc--<cluster_id>--<index_name>
```

이 인덱스 이름은 Log Explorer의 {{< ui >}}BYOC INDEXES{{< /ui >}} 아래에 표시되며 모니터 및 대시보드 쿼리에 사용할 수 있습니다.

Helm 값에서 클러스터 ID를 구성합니다.

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

설치 후 클러스터 ID를 변경하면 BYOC Logs 인덱스 이름이 변경되어 수집 및 검색이 중단될 수 있습니다. 변경하려면 [BYOC Logs 클러스터 이름 바꾸기][5]의 안내를 따르세요.

### Kubernetes 클러스터 요구 사항 {#kubernetes-cluster-requirements}

| 요구 사항            | 세부 정보                                                                                  |
|------------------------|------------------------------------------------------------------------------------------|
| **Kubernetes 버전** | 1.25 이상                                                                           |
| **지원되는 플랫폼** | - AWS EKS<br>- Google GKE<br>- Azure AKS |
| **메타데이터 스토리지**   | PostgreSQL 데이터베이스                                                                      |
| **권장 PostgreSQL 옵션** | - AWS: RDS PostgreSQL<br>- GCP: Cloud SQL for PostgreSQL<br>- Azure: Azure Database for PostgreSQL<br>- 자체 호스팅: 영구 스토리지를 사용하는 PostgreSQL |

### 객체 스토리지 {#object-storage}
BYOC Logs는 다음 객체 스토리지 유형을 지원합니다.
- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

## Cloud-managed Kubernetes {#cloud-managed-kubernetes}

{{< whatsnext desc="사용자 환경에 맞는 설치 가이드를 선택하세요.">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Datadog Operator를 사용하여 AWS EKS에 설치{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}AWS EKS에 설치{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Azure AKS에 설치{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}GCP GKE에 설치{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}테스트를 위해 Docker로 로컬에 설치{{< /nextlink >}}
{{< /whatsnext >}}

[2]: /ko/byoc-logs/install/docker/
[3]: /ko/byoc-logs/install/datadog_operator/
[4]: /ko/byoc-logs/install/aws_eks/
[5]: /ko/byoc-logs/operate/rename_cluster/