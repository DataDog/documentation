---
aliases:
- /ko/cloudprem/install/custom_k8s/
description: PostgreSQL 및 MinIO를 객체 스토리지로 사용하여 모든 Kubernetes 클러스터에 BYOC Logs를 설치하고
  구성하는 방법을 알아보세요.
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: 설명서
  text: BYOC Logs 로그 수신 구성
- link: /byoc-logs/ingest/
  tag: 설명서
  text: 로그 수집 구성
- link: /byoc-logs/operate/troubleshooting
  tag: 설명서
  text: BYOC Logs 문제 해결
private: true
title: PostgreSQL 및 MinIO를 사용하여 Kubernetes에 BYOC Logs 설치
---
<div class="alert alert-warning">이 페이지는 보관 처리되었으며 더 이상 유지 관리되지 않습니다. 여기서는 커뮤니티 에디션이 더 이상 유지 관리되지 않는 MinIO를 사용합니다. 지원되는 설치 방법은 <a href="/byoc-logs/install/">BYOC Logs 설치</a>를 참조하세요.</div>

## 개요 {#overview}

이 문서는 메타데이터 스토리지로 PostgreSQL을 사용하고 S3 호환 객체 스토리지로 MinIO를 사용하여 모든 Kubernetes 클러스터에 BYOC Logs(Bring Your Own Cloud)를 설치하는 과정을 안내합니다.

이 설정은 자체 인프라를 관리하거나 주요 클라우드 제공업체의 관리형 서비스를 사용하지 않는 환경에 적합합니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- **kubectl**이 설치되어 있고 Kubernetes 클러스터에 액세스하도록 구성됨
  ```shell
  kubectl version --client
  ```

- **Helm 3.x** 설치됨
  ```shell
  helm version
  ```

- **Kubernetes 클러스터**(v1.25 이상)가 실행 중임
  ```shell
  kubectl get nodes
  ```

- BYOC Logs 기능이 활성화된 **Datadog 계정**

- **[Datadog API 키][1]**

- **PostgreSQL 데이터베이스**(v13 이상)가 Kubernetes 클러스터에서 액세스 가능함. 다음 연결 세부 정보를 기록해 두세요.
  - 호스트
  - 포트(기본값: `5432`)
  - 데이터베이스 이름
  - 사용자 이름
  - 비밀번호

- Kubernetes 클러스터에서 액세스할 수 있는 **MinIO 인스턴스** (다음 항목 포함):
  - BYOC Logs 데이터를 위해 생성된 버킷(예: `byoc-logs`)
  - 해당 버킷에 대한 읽기/쓰기 권한이 있는 액세스 키 및 비밀 키
  - MinIO 엔드포인트 URL(예: `http://minio.minio.svc.cluster.local:9000`)

### 연결 확인 {#verify-connectivity}

진행하기 전에 Kubernetes 클러스터가 PostgreSQL과 MinIO 모두에 연결할 수 있는지 확인하세요.

**PostgreSQL**:

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

성공하면 `psql` 프롬프트가 표시됩니다.

**MinIO**:

```shell
kubectl run minio-client \
  --rm -it \
  --image=minio/mc:latest \
  --command -- bash -c "mc alias set myminio <MINIO_ENDPOINT> <ACCESS_KEY> <SECRET_KEY> && mc ls myminio/<BUCKET_NAME>"
```

성공하면 명령이 MinIO 버킷의 콘텐츠를 나열합니다.

## 설치 단계 {#installation-steps}

1. [BYOC Logs Helm 차트 설치](#install-the-byoc-logs-helm-chart)
2. [설치 확인](#verification)

## BYOC Logs Helm 차트 설치 {#install-the-byoc-logs-helm-chart}

1. Datadog Helm 리포지토리 추가 및 업데이트:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. 차트용 Kubernetes 네임스페이스를 생성:
   ```shell
   kubectl create namespace <NAMESPACE_NAME>
   ```

   예를 들어, `byoc-logs` 네임스페이스를 생성하려면 다음 단계를 따르세요.
   ```shell
   kubectl create namespace byoc-logs
   ```

   **참고**: 현재 컨텍스트에 기본 네임스페이스를 설정하면 명령을 실행할 때마다 `-n <NAMESPACE_NAME>`을 입력하지 않아도 됩니다.
   ```shell
   kubectl config set-context --current --namespace=byoc-logs
   ```

1. Datadog API 키를 Kubernetes 시크릿으로 저장합니다.

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

1. PostgreSQL 데이터베이스 연결 문자열을 Kubernetes 시크릿으로 저장합니다.

   <div class="alert alert-danger">비밀번호에 특수 문자가 포함된 경우 먼저 해당 문자를 URL 인코딩하세요. 예를 들면 다음과 같습니다. <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>에 저장되어 있을 수 있습니다.</div>

   ```shell
   kubectl create secret generic byoc-logs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>"
   ```

1. MinIO 자격 증명을 Kubernetes 시크릿으로 저장합니다.

   ```shell
   kubectl create secret generic byoc-logs-minio-credentials \
   -n <NAMESPACE_NAME> \
   --from-literal AWS_ACCESS_KEY_ID="<MINIO_ACCESS_KEY>" \
   --from-literal AWS_SECRET_ACCESS_KEY="<MINIO_SECRET_KEY>"
   ```

1. Helm 차트 사용자 지정:

   기본값을 사용자 지정 구성으로 재정의하려면 `datadog-values.yaml` 파일을 생성합니다. 이 파일에서 서비스 계정, 인그레스 설정, 리소스 요청량 및 제한값 등 환경별 설정을 정의합니다.

   `datadog-values.yaml`에서 명시적으로 재정의되지 않은 파라미터에는 차트의 `values.yaml`에 정의된 기본값이 적용됩니다.

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   다음은 MinIO를 사용하는 일반 Kubernetes 설정에 대한 재정의가 포함된 `datadog-values.yaml` 파일 예시입니다.

   {{< code-block lang="yaml" filename="datadog-values.yaml">}}
# Datadog configuration
datadog:
  # The Datadog site (https://docs.datadoghq.com/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
  # site: datadoghq.com
  # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
  apiKeyExistingSecret: datadog-secret

# Environment variables
# The MinIO credentials are mounted from the Kubernetes secret.
# Any environment variables defined here are available to all pods in the deployment.
environment:
  AWS_REGION: us-east-1

# Service account configuration
serviceAccount:
  create: true
  name: byoc-logs

# BYOC Logs node configuration
config:
  # A meaningful, stable name that identifies the cluster in Datadog.
  cluster_id: <CLUSTER_ID>
  # The root URI where index data is stored. This should be an S3-compatible path pointing to your MinIO bucket.
  # All indexes created in BYOC Logs are stored under this location.
  default_index_root_uri: s3://<BUCKET_NAME>/indexes
  storage:
    s3:
      endpoint: <MINIO_ENDPOINT>
      # force_path_style_access must be true for MinIO.
      force_path_style_access: true

# Metastore configuration
# The metastore is responsible for storing and managing index metadata.
# It requires a PostgreSQL database connection string to be provided by a Kubernetes secret.
# The secret should contain a key named `QW_METASTORE_URI` with a value in the format:
# postgresql://<username>:<password>@<host>:<port>/<database>
#
# The metastore connection string is mounted into the pods using extraEnvFrom to reference the secret.
metastore:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-metastore-uri
    - secretRef:
        name: byoc-logs-minio-credentials

# Indexer configuration
# The indexer is responsible for processing and indexing incoming data it receives data from various sources
# (for example, Datadog Agents, log collectors) and transforms it into searchable files called "splits"
# stored in MinIO.
#
# The indexer is horizontally scalable - you can increase `replicaCount` to handle higher indexing throughput.
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically.
# See the sizing guide for available tiers and their configurations.
indexer:
  replicaCount: 2
  podSize: xlarge
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: <storage class>
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Searcher configuration
# The searcher is responsible for executing search queries against the indexed data stored in MinIO.
# It handles search requests from Datadog's query service and returns matching results.
#
# The searcher is horizontally scalable - you can increase `replicaCount` to handle more concurrent searches.
# Resource requirements for searchers are highly workload-dependent and should be determined empirically.
# Key factors that impact searcher performance include:
# - Query complexity (for example, number of terms, use of wildcards or regex)
# - Query concurrency (number of simultaneous searches)
# - Amount of data scanned per query
# - Data access patterns (cache hit rates)
#
# Memory is particularly important for searchers as they cache frequently accessed index data in memory.
searcher:
  replicaCount: 2
  podSize: xlarge
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Control plane configuration
controlPlane:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials

# Janitor configuration
janitor:
  extraEnvFrom:
    - secretRef:
        name: byoc-logs-minio-credentials
{{< /code-block >}}

   다음 플레이스홀더를 실제 값으로 바꿉니다.
   - `<BUCKET_NAME>`: MinIO 버킷 이름(예: `byoc-logs`)
   - `<MINIO_ENDPOINT>`: MinIO 엔드포인트 URL(예: `http://minio.minio.svc.cluster.local:9000`)

1. Helm 차트를 설치하거나 업그레이드합니다.

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

## 검증 {#verification}

### 배포 상태 확인 {#check-deployment-status}

모든 BYOC Logs 구성 요소가 실행 중인지 확인합니다.

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

모든 파드는 `Running` 상태여야 합니다.

```
NAME                                   READY   STATUS    RESTARTS   AGE
byoc-logs-control-plane-xxx            1/1     Running   0          5m
byoc-logs-indexer-0                    1/1     Running   0          5m
byoc-logs-indexer-1                    1/1     Running   0          5m
byoc-logs-janitor-xxx                  1/1     Running   0          5m
byoc-logs-metastore-xxx                1/1     Running   0          5m
byoc-logs-metastore-yyy                1/1     Running   0          5m
byoc-logs-searcher-0                   1/1     Running   0          5m
byoc-logs-searcher-1                   1/1     Running   0          5m
```

### 메타스토어 연결 확인 {#check-metastore-connectivity}

로그를 확인하여 메타스토어가 PostgreSQL에 연결할 수 있는지 확인합니다.

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=metastore --tail=50
```

클러스터 조인 및 분할 작업이 성공적으로 수행되었음을 나타내는 로그 항목이 표시되어야 하며, 연결 오류는 없어야 합니다.

### 스토리지 연결 확인 {#check-storage-connectivity}

인덱서 로그를 확인하여 인덱서가 MinIO에 쓸 수 있는지 확인합니다.

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=indexer --tail=50
```

## 설치 제거 {#uninstall}

BYOC Logs를 제거하려면 다음을 실행합니다.

```shell
helm uninstall <RELEASE_NAME> -n <NAMESPACE_NAME>
```

또한 네임스페이스 및 관련 시크릿을 제거하려면 다음을 실행합니다.

```shell
kubectl delete namespace <NAMESPACE_NAME>
```

## 다음 단계 {#next-step}

**[Datadog Agent로 로그 수집 설정][2]** - Datadog Agent가 BYOC Logs로 로그를 전송하도록 구성

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ko/byoc-logs/ingest/agent/