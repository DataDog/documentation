---
aliases:
- /ja/cloudprem/install/gcp_gke/
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC Logs のイングレス設定
- link: /byoc-logs/ingest/
  tag: ドキュメント
  text: ログ取り込みの設定
title: Google Kubernetes Engine (GKE) 上の BYOC Logs
---
## 概要 {#overview}

このインストール手順では、Google Kubernetes Engine (GKE) 上に Datadog BYOC (Bring Your Own Cloud) Logs をデプロイする方法を説明します。

GKE 上の BYOC Logs は、以下の Google Cloud サービスを使用します。
- **Google Kubernetes Engine (GKE)**: BYOC Logs コンポーネントを実行するためのコンテナオーケストレーションプラットフォーム
- **Cloud Storage (GCS)**: テレメトリーデータおよびインデックス用のオブジェクトストレージ
- **Cloud SQL for PostgreSQL**: メタデータ保存用のマネージド PostgreSQL データベース
- **Workload Identity**: GKE ワークロードと Google Cloud サービス間の安全な認証

## 前提条件 {#prerequisites}

開始する前に、以下が揃っていることを確認します。

1. **Google Cloud CLI** がインストールおよび設定されていること
   ```shell
   gcloud version
   ```

2. **kubectl** がインストールされていること
   ```shell
   kubectl version --client
   ```

3. **Helm 3.x** がインストールされていること
   ```shell
   helm version
   ```

4. **GCP プロジェクト** (課金が有効であること)
   ```shell
   gcloud config set project YOUR_PROJECT_ID
   ```

5. **必要な IAM 権限**:
   - `roles/container.admin` (Kubernetes Engine Admin)
   - `roles/iam.serviceAccountAdmin` (Service Account Admin)
   - `roles/compute.admin` (Compute Admin)

6. **[API キーを作成または取得する][1]**。

7. **有効な API**:
   ```shell
   gcloud services enable container.googleapis.com \
     compute.googleapis.com \
     sqladmin.googleapis.com \
     storage.googleapis.com
   ```

## インストール手順 {#installation-steps}

### ステップ 1: 環境変数の設定 {#step-1-set-environment-variables}

以下の環境変数を設定して、後続のコマンドを簡略化し、コピー＆ペーストのミスを減らします。

```shell
export PROJECT_ID="your-gcp-project-id"
export REGION="us-central1"
export CLUSTER_NAME="byoc-logs-cluster"
export DATADOG_SITE="datadoghq.com"  # or datadoghq.eu, us3.datadoghq.com, us5.datadoghq.com
export BUCKET_NAME="${PROJECT_ID}-byoc-logs"
```

### ステップ 2: GKE クラスターの作成 {#step-2-create-gke-cluster}

Workload Identity を有効にして GKE クラスターを作成します:

```shell
gcloud container clusters create ${CLUSTER_NAME} \
  --region ${REGION} \
  --num-nodes 1 \
  --workload-pool=${PROJECT_ID}.svc.id.goog \
  --machine-type n1-standard-4
```

{{% collapse-content title="クラスターのサイジングに関する推奨事項" level="h4" %}}
- **小規模 (開発/テスト)**: 3 ノード、n1-standard-4 (約 100 GB/日)
- **中規模 (本番環境)**: 5 ノード、n1-standard-8 (約 500 GB/日)
- **大規模 (エンタープライズ)**: 7 ノード以上、n1-standard-16 (約 1 TB 以上/日)
{{% /collapse-content %}}

クラスターの認証情報を取得します:

```shell
gcloud container clusters get-credentials ${CLUSTER_NAME} --region ${REGION}
```

GKE 認証プラグインをインストールします:

```shell
gcloud components install gke-gcloud-auth-plugin
export USE_GKE_GCLOUD_AUTH_PLUGIN=True
```

クラスターへのアクセスを確認します:

```shell
kubectl cluster-info
kubectl get nodes
```

### ステップ 3: Cloud Storage バケットの作成 {#step-3-create-cloud-storage-bucket}

BYOC Logs データの保存用に GCS バケットを作成します:

```shell
export BUCKET_NAME="byoc-logs-data-${PROJECT_ID}"

gcloud storage buckets create gs://${BUCKET_NAME} \
  --project=${PROJECT_ID} \
  --location=${REGION} \
  --uniform-bucket-level-access
```

### ステップ 4: Cloud SQL PostgreSQL インスタンスの作成 {#step-4-create-cloud-sql-postgresql-instance}

メタデータの保存用に Cloud SQL PostgreSQL インスタンスを作成します:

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

これには数分かかる場合があります。インスタンスの準備ができるまで待ちます:

```shell
gcloud sql instances describe byoc-logs-postgres \
  --format="value(state)"
# Should output: RUNNABLE
```

BYOC Logs データベースを作成します:

```shell
gcloud sql databases create byoc-logs \
  --instance=byoc-logs-postgres
```

接続の詳細を取得します:

```shell
export DB_CONNECTION_NAME=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(connectionName)")
export DB_PUBLIC_IP=$(gcloud sql instances describe byoc-logs-postgres \
  --format="value(ipAddresses[0].ipAddress)")

echo "Connection Name: ${DB_CONNECTION_NAME}"
echo "Public IP: ${DB_PUBLIC_IP}"
```

GKE ノードが Cloud SQL に接続できるように承認します:

```shell
# Get GKE node external IPs
export NODE_IPS=$(kubectl get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="ExternalIP")].address}' | tr ' ' ',')

# Authorize the IPs
gcloud sql instances patch byoc-logs-postgres \
  --authorized-networks=${NODE_IPS} \
  --quiet
```

### ステップ 5: IAM と Workload Identity の設定 {#step-5-configure-iam-and-workload-identity}

BYOC Logs 用の GCP サービスアカウントを作成します:

```shell
export SERVICE_ACCOUNT_NAME="byoc-logs-sa"

gcloud iam service-accounts create ${SERVICE_ACCOUNT_NAME} \
  --display-name="BYOC Logs Service Account" \
  --project=${PROJECT_ID}
```

必要な IAM ロールを付与します:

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

Kubernetes 名前空間とサービスアカウントを作成します:

```shell
kubectl create namespace datadog-byoc-logs

kubectl create serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs

kubectl annotate serviceaccount byoc-logs-ksa \
  --namespace datadog-byoc-logs \
  iam.gke.io/gcp-service-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
```

GCP サービスアカウントを Kubernetes サービスアカウントにバインドします:

```shell
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role=roles/iam.workloadIdentityUser \
  --member="serviceAccount:${PROJECT_ID}.svc.id.goog[datadog-byoc-logs/byoc-logs-ksa]"
```

### ステップ 6: Kubernetes シークレットの作成 {#step-6-create-kubernetes-secrets}

Datadog API キーのシークレットを作成します:

```shell
kubectl create secret generic datadog-secret \
  --from-literal=api-key=${DD_API_KEY} \
  --namespace=datadog-byoc-logs
```

PostgreSQL 接続のシークレットを作成します:

<div class="alert alert-danger">パスワードは URL エンコードされている必要があります。例:<code>/</code> → <code>%2F</code>,<code>+</code> → <code>%2B</code>,<code>=</code> → <code>%3D</code>.</div>

```shell
# URL-encode the password first
# Example: if password is "abc/def+ghi=" it becomes "abc%2Fdef%2Bghi%3D"

kubectl create secret generic byoc-logs-metastore-config \
  --from-literal=QW_METASTORE_URI="postgresql://postgres:${DB_PASSWORD}@${DB_PUBLIC_IP}:5432/byoc-logs" \
  --namespace=datadog-byoc-logs
```

### ステップ 7: Helm を使用した BYOC Logs のインストール {#step-7-install-byoc-logs-with-helm}

Datadog Helm リポジトリを追加します:

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

`values.yaml` ファイルを作成します:

[Datadog サイト][2] を {{< region-param key="dd_site" code="true" >}}.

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

BYOC Logs をインストールします:

```shell
helm install byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

### ステップ 8: 内部 GCE イングレスの追加 {#step-8-add-internal-gce-ingress}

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

### ステップ 9: Datadog Agent のインストール (推奨) {#step-9-install-datadog-agent-recommended}

Datadog Agent をインストールして、BYOC Logs コンポーネントからメトリクスを収集し、Datadog に送信します。

Datadog Agent 用に別の名前空間を作成します:

```shell
kubectl create namespace datadog

# Copy the API key secret to the datadog namespace
kubectl get secret datadog-secret -n datadog-byoc-logs -o yaml | \
  sed 's/namespace: datadog-byoc-logs/namespace: datadog-agent/' | \
  kubectl apply -f -
```

Datadog オペレーターをインストールします:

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

Datadog Agent をインストールします:

```shell
kubectl apply -f datadog-operator-values.yaml
```

Datadog Agent が実行されていることを確認します:

```shell
kubectl get pods -n datadog
```

BYOC Logs を更新して、Datadog Agent の DogStatsD サービスにメトリクスを送信するようにします。`values.yaml` に以下を追加します:

```yaml
# DogStatsD configuration - send metrics to Datadog Agent
dogstatsdServer:
  host:
    value: "datadog-agent.datadog.svc.cluster.local"
  port: 8125
```

新しい設定で BYOC Logs をアップグレードします:

```shell
helm upgrade byoc-logs datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml \
  --timeout 10m
```

DogStatsD の設定を確認します:

```shell
kubectl get pod -n datadog-byoc-logs -l app.kubernetes.io/component=metastore -o jsonpath='{.items[0].spec.containers[0].env[?(@.name=="CP_DOGSTATSD_SERVER_HOST")].value}'
# Should output: datadog-agent.datadog.svc.cluster.local
```

### ステップ 10: デプロイメントの確認 {#step-10-verify-deployment}

ポッドの状態を確認します:

```shell
kubectl get pods -n datadog-byoc-logs
```

すべてのポッドが `Running` 状態で、`READY` ステータスである必要があります:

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

メタストアのログを確認し、データベース接続が成功しているか確認します:

```shell
kubectl logs -n datadog-byoc-logs -l app.kubernetes.io/component=metastore --tail=50
```

## アンインストール{#uninstall}

BYOC Logs を完全に削除するには:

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

## ベストプラクティス{#best-practices}

セキュリティ向上のため、サービスアカウントキーの代わりに - **Workload Identity** を使用します。
災害復旧に備えて、- **Cloud SQL のバックアップを有効にし**ます。
高可用性を実現するために、- **リージョン GKE クラスターを使用し**ます。
- **インデクサーノードのディスク使用量を監視し**、自動スケーリングを有効にします。
BYOC Logs コンポーネントの健全性を監視するために、Datadog で - **アラートを設定し**ます。
本番環境でのセキュリティを強化するために、- **プライベート GKE クラスターを使用し**ます。
バグ修正や新機能を利用するために、BYOC Logs を- **定期的に最新バージョンに更新し**ます。
本番環境に変更を加える前に、ステージング環境で - **スケーリングをテストし**ます。
- **データベースのパスワードを Secret Manager に保存し**、External Secrets Operator (ESO) または Secrets Store CSI Driver を使用してメタストアポッドにパスワードを渡します。

## 次のステップ {#next-steps}

- テレメトリを BYOC Logs に送信するようにアプリケーションを構成します
- BYOC Logs のパフォーマンスを監視するために Datadog でダッシュボードを設定します
- Datadog アカウントで BYOC Logs のメトリクスとデータを確認します
- データ量に基づいて容量を計画します

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/getting_started/site/