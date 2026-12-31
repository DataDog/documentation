---
aliases:
- /ja/cloudprem/install/custom_k8s/
description: PostgreSQL とオブジェクトストレージ用の MinIO を使用して、任意の Kubernetes クラスターに BYOC Logs
  をインストールして構成する方法
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC Logs Ingress の構成
- link: /byoc-logs/ingest/
  tag: ドキュメント
  text: ログ取り込みの構成
- link: /byoc-logs/operate/troubleshooting
  tag: ドキュメント
  text: BYOC Logs のトラブルシューティング
private: true
title: PostgreSQL と MinIO を使用した Kubernetes への BYOC Logs のインストール
---
<div class="alert alert-warning">このページはアーカイブされており、現在は更新されていません。これには MinIO が使用されていますが、そのコミュニティエディションは現在メンテナンスされていません。サポートされているインストール方法については、<a href="/byoc-logs/install/">BYOC Logs のインストール</a>を参照します。</div>

## 概要 {#overview}

このドキュメントでは、メタデータストレージに PostgreSQL、S3 互換オブジェクトストレージに MinIO を使用して、任意の Kubernetes クラスターに BYOC(Bring Your Own Cloud) Logs をインストールする手順を説明します。

このセットアップは、独自のインフラストラクチャを管理している環境や、主要なクラウドプロバイダーのマネージドサービスを使用していない環境に最適です。

## 前提条件 {#prerequisites}

開始する前に、以下が揃っていることを確認してください。

- **kubectl** がインストールされ、Kubernetes クラスターにアクセスできるように構成されていること
  ```shell
  kubectl version --client
  ```

- **Helm 3.x** がインストールされていること
  ```shell
  helm version
  ```

- 稼働中の **Kubernetes クラスター**(v1.25 以上)
  ```shell
  kubectl get nodes
  ```

- BYOC Logs 機能が有効になっている **Datadog アカウント**

- A **[Datadog API key][1]**

- Kubernetes クラスターからアクセス可能な **PostgreSQL データベース**(v13 以上)以下の接続情報を確認してください。
  - ホスト
  - ポート (デフォルト: `5432`)
  - データベース名
  - Username
  - パスワード

- 以下を備え、Kubernetes クラスターからアクセス可能な **MinIO インスタンス**:
  - BYOC Logs データ用に作成されたバケット (例: `byoc-logs`)
  - バケットに対する読み取り/書き込み権限を持つアクセスキーとシークレットキー
  - MinIO エンドポイント URL (例: `http://minio.minio.svc.cluster.local:9000`)

### 接続の確認 {#verify-connectivity}

先に進む前に、Kubernetes クラスターから PostgreSQL と MinIO の両方にアクセスできることを確認します。

**PostgreSQL**:

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

成功すると、`psql`プロンプトが表示されます。

**MinIO**:

```shell
kubectl run minio-client \
  --rm -it \
  --image=minio/mc:latest \
  --command -- bash -c "mc alias set myminio <MINIO_ENDPOINT> <ACCESS_KEY> <SECRET_KEY> && mc ls myminio/<BUCKET_NAME>"
```

成功すると、コマンドによって MinIO バケットの内容が一覧表示されます。

## インストール手順 {#installation-steps}

1. [BYOC Logs Helm チャートのインストール](#install-the-byoc-logs-helm-chart)
2. [インストールの確認](#verification)

## BYOC Logs Helm チャートのインストール {#install-the-byoc-logs-helm-chart}

1. Datadog Helm リポジトリを追加して更新します:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. チャート用の Kubernetes 名前空間を作成します:
   ```shell
   kubectl create namespace <NAMESPACE_NAME>
   ```

   例えば、`byoc-logs` 名前空間を作成するには:
   ```shell
   kubectl create namespace byoc-logs
   ```

   **注**: 現在のコンテキストのデフォルト名前空間を設定すると、コマンドごとに `-n <NAMESPACE_NAME>` を入力する必要がなくなります:
   ```shell
   kubectl config set-context --current --namespace=byoc-logs
   ```

1. Datadog API キーを Kubernetes シークレットとして保存します:

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

1. PostgreSQL データベースの接続文字列を Kubernetes シークレットとして保存します:

   <div class="alert alert-danger">パスワードに特殊文字が含まれている場合は、先にその特殊文字を URL エンコードします。例えば:<code>/</code> → <code>%2F</code>,<code>+</code> → <code>%2B</code>,<code>=</code> → <code>%3D</code>.</div>

   ```shell
   kubectl create secret generic byoc-logs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>"
   ```

1. MinIO の認証情報を Kubernetes シークレットとして保存します:

   ```shell
   kubectl create secret generic byoc-logs-minio-credentials \
   -n <NAMESPACE_NAME> \
   --from-literal AWS_ACCESS_KEY_ID="<MINIO_ACCESS_KEY>" \
   --from-literal AWS_SECRET_ACCESS_KEY="<MINIO_SECRET_KEY>"
   ```

1. Helm チャートをカスタマイズします:

   `datadog-values.yaml` ファイルを作成し、デフォルト値をカスタム設定で上書きします。ここでは、サービスアカウント、Ingress の設定、リソースの要求と制限など、環境固有の設定を定義します。

   `datadog-values.yaml` で明示的に上書きされていないパラメータには、チャートの `values.yaml` で定義されたデフォルト値が適用されます。

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   以下は、MinIO を使用した標準的な Kubernetes セットアップ用のオーバーライドを含む `datadog-values.yaml` ファイルの例です:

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

   以下のプレースホルダーを実際の値に置き換えます:
   - `<BUCKET_NAME>`: MinIO バケットの名前 (例: `byoc-logs`)
   - `<MINIO_ENDPOINT>`: MinIO エンドポイントの URL (例: `http://minio.minio.svc.cluster.local:9000`)

1. Helm チャートをインストールまたはアップグレードします:

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

## 検証 {#verification}

### デプロイ状況の確認 {#check-deployment-status}

すべての BYOC Logs コンポーネントが実行されていることを確認します:

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

すべてのポッドが `Running` の状態である必要があります:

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

### メタストアの接続性の確認 {#check-metastore-connectivity}

ログを確認して、メタストアが PostgreSQL に接続できることを検証します:

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=metastore --tail=50
```

クラスターへの参加と分割操作が成功したことを示すログエントリが表示され、接続エラーが発生していないことを確認します。

### ストレージの接続性の確認 {#check-storage-connectivity}

インデクサーのログを確認して、インデクサーが MinIO に書き込めることを検証します:

```shell
kubectl logs -n <NAMESPACE_NAME> -l app.kubernetes.io/component=indexer --tail=50
```

## アンインストール{#uninstall}

BYOC Logs をアンインストールするには:

```shell
helm uninstall <RELEASE_NAME> -n <NAMESPACE_NAME>
```

さらに、名前空間と関連するシークレットを削除するには:

```shell
kubectl delete namespace <NAMESPACE_NAME>
```

## 次のステップ{#next-step}

**[Datadog Agent によるログ取り込みの設定][2]** - Datadog Agent を設定して、BYOC Logs にログを送信します

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /ja/byoc-logs/ingest/agent/