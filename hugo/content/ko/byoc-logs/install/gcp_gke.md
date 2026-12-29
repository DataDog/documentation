---
aliases:
- /ko/cloudprem/install/gcp_gke/
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: 설명서
  text: BYOC Logs 로그 수신 구성
- link: /byoc-logs/ingest/
  tag: 설명서
  text: 로그 수집 구성
title: Google Kubernetes Engine(GKE)의 BYOC Logs
---
## 개요 {#overview}

이 설치 설정에서는 Google Kubernetes Engine(GKE)에 Datadog BYOC Logs(Bring Your Own Cloud)를 배포하는 방법을 안내합니다.

GKE의 BYOC Logs는 다음 Google Cloud 서비스를 사용합니다.
- **Google Kubernetes Engine(GKE)**: BYOC Logs 구성 요소를 실행하기 위한 컨테이너 오케스트레이션 플랫폼
- **Cloud Storage(GCS)**: 텔레메트리 데이터 및 인덱스를 위한 객체 스토리지
- **Cloud SQL for PostgreSQL**: 메타데이터 저장을 위한 관리형 PostgreSQL 데이터베이스
- **Workload Identity**: GKE 워크로드와 Google Cloud 서비스 간의 안전한 인증

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

1. **Google Cloud CLI** 설치 및 구성 완료
   ```shell
   gcloud version
   ```

2. **kubectl** 설치 완료
   ```shell
   kubectl version --client
   ```

3. **Helm 3.x** 설치 완료
   ```shell
   helm version
   ```

결제가 활성화된 4. **GCP 프로젝트**
   ```shell
   gcloud config set project YOUR_PROJECT_ID
   ```

5. **필수 IAM 권한**:
   - `roles/container.admin` (Kubernetes Engine 관리자)
   - `roles/iam.serviceAccountAdmin` (서비스 계정 관리자)
   - `roles/compute.admin` (Compute 관리자)

6. **[API 키 생성 또는 조회][1]**.

7. **활성화된 API**:
   ```shell
   gcloud services enable container.googleapis.com \
     compute.googleapis.com \
     sqladmin.googleapis.com \
     storage.googleapis.com
   ```

## 설치 단계 {#installation-steps}

### 1단계: 환경 변수 설정 {#step-1-set-environment-variables}

후속 명령을 간소화하고 복사-붙여넣기 오류를 줄이려면 다음 환경 변수를 설정합니다.

```shell
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export CLUSTER_NAME="byoc-logs-cluster"
export DATADOG_SITE="datadoghq.com"  # or datadoghq.eu, us3.datadoghq.com, us5.datadoghq.com
export BUCKET_NAME="${PROJECT_ID}-byoc-logs"
```

### 2단계: GKE 클러스터 생성 {#step-2-create-gke-cluster}

Workload Identity가 활성화된 GKE 클러스터를 생성합니다.

```shell
gcloud container clusters create ${CLUSTER_NAME} \
  --region ${REGION} \
  --num-nodes 1 \
  --workload-pool=${PROJECT_ID}.svc.id.goog \
  --machine-type n1-standard-4
```

{{% collapse-content title="클러스터 크기 조정 권장 사항" level="h4" %}}
- **소규모(개발/테스트)**: 노드 3개, n1-standard-4(~100GB/day)
- **중규모(프로덕션)**: 노드 5개, n1-standard-8(~500GB/day)
- **대규모(엔터프라이즈)**: 노드 7+개, n1-standard-16(~1TB+/day)
{{% /collapse-content %}}

클러스터 자격 증명 가져오기:

```shell
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION}
```

GKE 인증 플러그인 설치:

```shell
gcloud components install gke-gcloud-auth-plugin
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
```

클러스터 액세스 확인:

```shell
kubectl cluster-info
kubectl get nodes
```

### 3단계: Cloud Storage 버킷 생성 {#step-3-create-cloud-storage-bucket}

BYOC Logs 데이터 저장을 위한 GCS 버킷을 생성합니다.

```shell
export BUCKET_NAME="byoc-logs-data-${PROJECT_ID}"

gcloud storage buckets create gs://${BUCKET_NAME} \
  --project=${PROJECT_ID} \
  --location=${REGION} \
  --uniform-bucket-level-access
```

### 4단계: Cloud SQL PostgreSQL 인스턴스 생성 {#step-4-create-cloud-sql-postgresql-instance}

메타데이터 저장을 위한 Cloud SQL PostgreSQL 인스턴스를 생성합니다.

```shell
# Generate a secure password
export DB_PASSWORD=$(openssl rand -base64 32)
echo "Database password: ${DB_PASSWORD}"
# Save this password securely - you'll need it later

# Create Cloud SQL instance
gcloud sql instances create byoc-logs-postgres \
  --database-version=POSTGRES_15 \
  --region=${REGION} \
  --root-password="${DB_PASSWORD}"
```

몇 분 정도 소요될 수 있습니다. 인스턴스가 준비될 때까지 기다립니다.

```shell
gcloud sql instances describe byoc-logs-postgres \
  --format="value(state)"
# Should output: RUNNABLE
```

BYOC Logs 데이터베이스를 생성합니다.

```shell
gcloud sql databases create byoc-logs \
  --instance=byoc-logs-postgres
```

연결 세부 정보를 가져옵니다.

```shell
export DB_CONNECTION_NAME=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(connectionName)")
export DB_PUBLIC_IP=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(ipAddresses[0].ipAddress)")

echo "Connection Name: ${DB_CONNECTION_NAME}"
echo "Public IP: ${DB_PUBLIC_IP}"
```

GKE 노드가 Cloud SQL에 연결하도록 승인합니다.

```shell
# Get GKE node external IPs
export NODE_IPS=$(kubectl get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="ExternalIP")].address}' | tr ' ' ',')

# Authorize the IPs
gcloud sql instances patch byoc-logs-postgres \
  --authorized-networks=${NODE_IPS} \
  --quiet
```

### 5단계: IAM 및 Workload Identity 구성 {#step-5-configure-iam-and-workload-identity}

BYOC Logs를 위한 GCP 서비스 계정을 생성합니다.

```shell
export SERVICE_ACCOUNT_NAME="byoc-logs-sa"

gcloud iam service-accounts create ${SERVICE_ACCOUNT_NAME} \
  --display-name="BYOC Logs Service Account" \
  --project=${PROJECT_ID}
```

필요한 IAM 역할을 부여합니다.

```shell
# Cloud SQL Client role
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

# Storage Object Admin role for GCS bucket
gsutil iam ch \
  serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com:objectAdmin \
  gs://${BUCKET_NAME}
```

Kubernetes 네임스페이스 및 서비스 계정 생성:

```shell
kubectl create namespace datadog-byoc-logs

kubectl create serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs

kubectl annotate serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs \
  iam.gke.io/gcp-service-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
```

GCP 서비스 계정을 Kubernetes 서비스 계정에 바인딩합니다.

```shell
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role=roles/iam.workloadIdentityUser \
  --member="serviceAccount:${PROJECT_ID}.svc.id.goog[datadog-byoc-logs/byoc-logs-ksa]"
```

### 6단계: Kubernetes 시크릿 생성 {#step-6-create-kubernetes-secrets}

Datadog API 키에 대한 시크릿 생성:

```shell
kubectl create secret generic datadog-secret \
  --from-literal=api-key=${DD_API_KEY} \
  --namespace=datadog-byoc-logs
```

PostgreSQL 연결에 대한 시크릿 생성:

<div class="alert alert-danger">비밀번호는 URL 인코딩되어야 합니다. 예를 들면 다음과 같습니다. <code>/</code> → <code>%2F</code>, <code>+</code> → <code>%2B</code>, <code>=</code> → <code>%3D</code>대신 사용합니다.</div>

```shell
# URL-encode the password first
# Example: if password is "abc/def+ghi=" it becomes "abc%2Fdef%2Bghi%3D"

kubectl create secret generic byoc-logs-metastore-config \
  --from-literal=QW_METASTORE_URI="postgresql://postgres:${DB_PASSWORD}@${DB_PUBLIC_IP}:5432/byoc-logs" \
  --namespace=datadog-byoc-logs
```

### 7단계: Helm으로 BYOC Logs 설치 {#step-7-install-byoc-logs-with-helm}

Datadog Helm 리포지토리를 추가합니다.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

`values.yaml` 파일을 생성합니다.

[Datadog 사이트][2]를 다음으로 설정: {{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

```yaml
# Datadog configuration
datadog:
   # The Datadog site to connect to. Defaults to `datadoghq.com`.
   # site: datadoghq.com
   # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
   apiKeyExistingSecret: datadog-secret

# Service Account with Workload Identity
serviceAccount:
  create: false
  name: byoc-logs-ksa
  extraAnnotations:
    iam.gke.io/gcp-service-account: byoc-logs-sa@${YOUR_PROJECT_ID}.iam.gserviceaccount.com

# BYOC Logs node configuration
config:
  # A meaningful, stable name that identifies the cluster in Datadog.
  cluster_id: <CLUSTER_ID>
  # The root URI where index data is stored. This should be an gs path.
  # All indexes created in BYOC Logs are stored under this location.
  default_index_root_uri: gs://${BUCKET_NAME}/indexes

# Internal ingress configuration for access within the VPC
# Helm chart does not support yet GKE ingress
#
# Additional annotations can be added to customize the ALB behavior.
ingress:
  internal:
    enabled: false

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

# Indexer configuration
# The indexer is responsible for processing and indexing incoming data it receives data from various sources (for example, Datadog Agents, log collectors)
# and transforms it into searchable files called "splits" stored in S3.
#
# The indexer is horizontally scalable - you can increase `replicaCount` to handle higher indexing throughput. Resource requests and limits should be tuned based on your indexing workload.
#
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically. The default values are suitable for moderate indexing loads of up to 20 MB/s per indexer pod.
# See the sizing guide for available tiers and their configurations.
indexer:
  replicaCount: 2
  podSize: xlarge
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: standard-rwo

# Searcher configuration
# The `podSize` parameter sets vCPU, memory, and component-specific settings automatically.
# Choose a tier based on your query complexity, concurrency, and data access patterns.
searcher:
  replicaCount: 2
  podSize: xlarge
```

BYOC Logs 설치:

```shell
helm install byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

### 8단계: 내부 GCE 인그레스 추가 {#step-8-add-internal-gce-ingress}

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: byoc-logs-internal
  namespace: datadog-byoc-logs
  annotations:
    kubernetes.io/ingress.class: "gce-internal"
spec:
  rules:
  - http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: byoc-logs-indexer
            port:
              number: 7280
```

```shell
kubectl apply -f ingress-values.yaml
```

### 9단계: Datadog Agent 설치(권장) {#step-9-install-datadog-agent-recommended}

BYOC Logs 구성 요소에서 메트릭을 수집하여 Datadog으로 전송하려면 Datadog Agent를 설치하세요.

Datadog Agent를 위한 별도의 네임스페이스를 생성합니다.

```shell
kubectl create namespace datadog

# Copy the API key secret to the datadog namespace
kubectl get secret datadog-secret -n datadog-byoc-logs -o yaml | \
  sed 's/namespace: datadog-byoc-logs/namespace: datadog-agent/' | \
  kubectl apply -f -
```

Datadog 오퍼레이터 설치:

```yaml
# Datadog Agent Helm Values for GKE Autopilot
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
  namespace: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: datadoghq.com
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    env:
      - name: DD_LOGS_CONFIG_LOGS_DD_URL
        value: http://<RELEASE_NAME>-indexer.<NAMESPACE_NAME>.svc.cluster.local:7280
      - name: DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION
        value: "1000000h"

  features:
    logCollection:
      enabled: true
      containerCollectAll: true

    dogstatsd:
        port: 8125
        useHostPort: false  # Must be false in Autopilot
        nonLocalTraffic: true

```

Datadog Agent 설치:

```shell
kubectl apply -f datadog-operator-values.yaml
```

Datadog Agent가 실행 중인지 확인합니다.

```shell
kubectl get pods -n datadog
```

Datadog Agent의 DogStatsD 서비스로 메트릭을 전송하도록 BYOC Logs를 업데이트합니다. 이 항목을 `values.yaml`에 추가합니다.

```yaml
# DogStatsD configuration - send metrics to Datadog Agent
dogstatsdServer:
  host:
    value: "datadog-agent.datadog.svc.cluster.local"
  port: 8125
```

새 구성으로 BYOC Logs를 업그레이드합니다.

```shell
helm upgrade byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml \
  --timeout 10m
```

DogStatsD 구성을 확인합니다.

```shell
kubectl get pod -n datadog-byoc-logs -l app.kubernetes.io/component=metastore -o jsonpath='{.items[0].spec.containers[0].env[?(@.name=="CP_DOGSTATSD_SERVER_HOST")].value}'
# Should output: datadog-agent.datadog.svc.cluster.local
```

### 10단계: 배포 확인 {#step-10-verify-deployment}

포드 상태를 확인합니다.

```shell
kubectl get pods -n datadog-byoc-logs
```

모든 포드는 `Running` 상태이고 상태 값은 `READY`여야 합니다.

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

데이터베이스 연결 성공 여부를 확인하기 위해 메타스토어 로그를 확인합니다.

```shell
kubectl logs -n datadog-byoc-logs -l app.kubernetes.io/component=metastore --tail=50
```

## 설치 제거 {#uninstall}

BYOC Logs 완전 제거:

```shell
# Uninstall Helm release
helm uninstall byoc-logs --namespace datadog-byoc-logs

# Delete namespace
kubectl delete namespace datadog-byoc-logs

# Delete Cloud SQL instance
gcloud sql instances delete byoc-logs-postgres --quiet

# Delete GCS bucket
gsutil -m rm -r gs://${BUCKET_NAME}

# Delete GCP service account
gcloud iam service-accounts delete \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --quiet

# Delete GKE cluster
gcloud container clusters delete ${CLUSTER_NAME} \
  --region ${REGION} \
  --quiet
```

## 모범 사례 {#best-practices}

보안 강화를 위해 서비스 계정 키 대신 - **Workload Identity를 사용하세요**.
재해 복구를 위해 - **Cloud SQL 백업을 활성화하세요**.
고가용성을 위해 - **지역 GKE 클러스터를 사용하세요**.
인덱서 노드의 - **디스크 사용량을 모니터링하고** 자동 확장을 활성화하세요.
BYOC Logs 구성 요소 상태를 확인하기 위해 Datadog에서 - **알림을 설정하세요**.
프로덕션 환경의 보안 강화를 위해 - **비공개 GKE 클러스터를 사용하세요**.
버그 수정과 새로운 기능을 이용하려면 BYOC Logs를 최신 버전으로 - **정기적으로 업데이트하세요**.
프로덕션 변경 전에 스테이징 환경에서 - **확장을 테스트하세요**.
- **데이터베이스 비밀번호를 Secret Manager에 저장하고** External Secrets Operator(ESO) 또는 Secrets Store CSI Driver를 사용하여 메타스토어 포드에 비밀번호를 제공하세요.

## 다음 단계 {#next-steps}

- 애플리케이션이 BYOC Logs로 텔레메트리를 보내도록 구성하세요.
- BYOC Logs 성능을 모니터링하기 위해 Datadog에 대시보드를 설정하세요.
- Datadog 계정에서 BYOC Logs 메트릭 및 데이터를 검토하세요.
- 데이터 볼륨을 기반으로 용량을 계획하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ko/getting_started/site/