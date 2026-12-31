---
aliases:
- /ja/cloudprem/configure/aws_config/
- /ja/cloudprem/install/aws_eks/
description: AWS EKS での BYOC Logs のインストールと設定
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: ドキュメント
  text: BYOC Logs Ingress の設定
- link: /byoc-logs/ingest/
  tag: ドキュメント
  text: ログ取り込みの設定
title: AWS EKS への BYOC Logs のインストール
---
## 概要 {#overview}

このドキュメントでは、AWS 環境の設定と、AWS EKS への BYOC (Bring Your Own Cloud) Logs のインストール手順について説明します。

## 前提条件 {#prerequisites}

新規デプロイメントでは、次のいずれかの方法を選択します。

- **[Datadog Operator][8]**: Operator v1.33.0 以降を使用して、エンジンと Observability Pipelines Workers を `DatadogBYOCCluster` リソースで管理します。この方法では、Datadogへのリバース接続を使用します。
- **Helm チャート**: このページに従ってエンジンをデプロイし、その後ログ取り込みを別途設定します。

Operator デプロイメントで Ingress が必要な場合は、Datadog の担当者にお問い合わせください。

AWS で BYOC Logs をデプロイするには、次の項目を設定する必要があります。
- AWS の認証情報と認証。
- AWS リージョンの選択。
- S3 オブジェクトストレージ用の IAM 権限。
- RDS PostgreSQL データベース (推奨)。
- EKS クラスター。
  - 想定される TB/day に応じたノードグループの計画については、[Cluster Sizing][1] のドキュメントを参照してください。
- EKS オートモードを使用していない場合、`searcher.persistentVolume` または `indexer.persistentVolume` の永続ボリュームと永続ボリューム要求を使用するには、[EKS Pod Identity Agent][2] と [EBS CSI driver][3] が必要です。

### AWS 認証情報 {#aws-credentials}

ノードの起動時、BYOC Logs は [AWS SDK for Rust][4] のデフォルトの認証情報プロバイダーチェーンを使用して、次の順序で AWS 認証情報を検索します。

1. 環境変数 `AWS_ACCESS_KEY_ID` と `AWS_SECRET_ACCESS_KEY`。一時的な認証情報では `AWS_SESSION_TOKEN` も任意で追加できます。
2. 認証情報プロファイルファイル。通常は `~/.aws/credentials` にあり、環境変数 `AWS_SHARED_CREDENTIALS_FILE` と `AWS_PROFILE` が設定され、空でない場合はそれらで指定された場所にあります。
3. Web Identity Token。`AWS_WEB_IDENTITY_TOKEN_FILE` と `AWS_ROLE_ARN` が設定されている場合に読み込まれます。これは [EKS IAM Roles for Service Accounts][5] (IRSA) で使用される仕組みです。IRSA を使用するには、BYOC サービスアカウントに `eks.amazonaws.com/role-arn` のアノテーションを追加し、対象の IAM ロールに OIDC 信頼ポリシーを設定します。
4. Amazon ECS コンテナ認証情報。環境変数 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` が設定されている場合に、Amazon ECS コンテナから読み込まれます。
5. インスタンスプロファイル認証情報。Amazon EC2 インスタンスで使用され、Amazon EC2 メタデータサービスを通じて提供されます。

チェーン内に認証情報が見つからない場合は、エラーが返されます。

### AWS リージョン {#aws-region}

BYOC Logs は、次の優先順位に従って、複数のソースから AWS リージョンを特定しようとします。

1. **環境変数**: `AWS_REGION` を確認し、次に `AWS_DEFAULT_REGION` を確認します。
2. **AWS 設定ファイル**: 通常は `~/.aws/config` にあり、環境変数 `AWS_CONFIG_FILE` が設定され、空でない場合はその変数で指定されたパスにあります。
3. **EC2 インスタンスメタデータ**: 現在実行中の Amazon EC2 インスタンスのリージョンを使用します。
4. **デフォルト**: 他のソースからリージョンが得られない場合は、`us-east-1` にフォールバックします。

<div class="alert alert-warning">特定された AWS リージョンは、BYOC Logs のストレージに使用する S3 バケットのリージョンと一致している必要があります。</div>


### S3 への IAM アクセス {#iam-access-for-s3}

必要な許可アクション: 

- `ListBucket` (バケットに直接)
- `GetObject`
- `PutObject`
- `DeleteObject`
- `ListMultipartUploadParts`
- `AbortMultipartUpload`

1. 次の JSON をファイルにコピーし、`<S3_BUCKET_NAME>` をバケット名に置き換えます: 

```json
{
 "Version": "2012-10-17",
 "Statement": [
   {
     "Effect": "Allow",
     "Action": [
       "s3:ListBucket"
     ],
     "Resource": [
       "arn:aws:s3:::<S3_BUCKET_NAME>"
     ]
   },
   {
     "Effect": "Allow",
     "Action": [
       "s3:GetObject",
       "s3:PutObject",
       "s3:DeleteObject",
       "s3:ListMultipartUploadParts",
       "s3:AbortMultipartUpload"
     ],
     "Resource": [
       "arn:aws:s3:::<S3_BUCKET_NAME>/*"
     ]
   }
 ]
}
```

2. IAM ポリシーを作成し、`<JSON_FILENAME>` をステップ 1 で作成したファイル名に置き換えます: 

```bash
aws iam create-policy \
  --policy-name <POLICY_NAME> \
  --policy-document file://<JSON_FILENAME> \
  --region <AWS_REGION>
```

3. ロール作成用のポリシー ARN を取得します: 

```bash
POLICY_ARN=$(aws iam list-policies --query \
  "Policies[?PolicyName=='<POLICY_NAME>'].Arn" \
  --output text)
```

4. IAM ロールとサービスアカウントを作成します: 

   次のコマンドは、Helm の例で使用するサービスアカウントを作成します。Operator デプロイメントの場合は、代わりに [Configure the IAM role][9] の手順に従います。

```bash
eksctl create iamserviceaccount \
  --name byoclogs \
  --namespace <NAMESPACE_NAME> \
  --cluster <CLUSTER_NAME> \
  --role-name byoclogs \
  --region <AWS_REGION> \
  --attach-policy-arn $POLICY_ARN \
  --approve
```

これにより、`byoclogs` という名前の IAM ロールと、`<NAMESPACE_NAME>` 名前空間に `byoclogs` という名前の Kubernetes サービスアカウントが作成されます。名前空間がまだ存在しない場合、コマンドによって作成されます。

### RDS データベースの作成 {#create-an-rds-database}

次のコマンドで RDS インスタンスを作成し、`<PASSWORD>` を希望するパスワードに置き換えます: 

```shell
aws rds create-db-instance \
  --db-instance-identifier byoclogs-demo-postgres \
  --db-instance-class db.t4g.medium \
  --engine postgres \
  --engine-version 18.3 \
  --master-username byoclogs \
  --master-user-password '<PASSWORD>' \
  --allocated-storage 20 \
  --storage-type gp3 \
  --db-subnet-group-name <DB-SUBNET-GROUP-NAME> \
  --vpc-security-group-ids <EKS-CLUSTER-SECURITY-GROUP-ID> \
  --db-name byoclogs \
  --backup-retention-period 7 \
  --region <AWS_REGION> \
  --no-multi-az
```

`--backup-retention-period 7` フラグを指定すると、保持期間 7 日間の自動バックアップが有効になります。本番環境のデプロイメントでは、災害復旧のためにバックアップを有効にします。

次のシェルコマンドを実行すると、RDS の情報を取得できます。次のコマンドは、上記で作成した RDS インスタンスの情報を取得します。

```shell
# Get RDS instance details
RDS_INFO=$(aws rds describe-db-instances --db-instance-identifier byoclogs-demo-postgres --query 'DBInstances[0].{Status:DBInstanceStatus,Endpoint:Endpoint.Address,Port:Endpoint.Port,Database:DBName}' --output json 2>/dev/null)

STATUS=$(echo $RDS_INFO | jq -r '.Status')
ENDPOINT=$(echo $RDS_INFO | jq -r '.Endpoint')
PORT=$(echo $RDS_INFO | jq -r '.Port')
DATABASE=$(echo $RDS_INFO | jq -r '.Database')

echo ""
echo "Full URI:"
# Replace <PASSWORD> with the master-user-password you set for the instance
echo "postgres://byoclogs:<PASSWORD>@$ENDPOINT:$PORT/$DATABASE"
echo ""
```

## インストール手順{#installation-steps}

次のインストール、検証、アンインストールのコマンドは、BYOC Logs Helm チャートに適用されます。Operator デプロイメントの場合は、[Install BYOC Logs with the Datadog Operator][8] の手順に従います。

1. [BYOC Logs Helm チャートのインストール](#install-the-byoc-logs-helm-chart)
2. [インストールの検証](#verification)

## BYOC Logs Helm チャートのインストール {#install-the-byoc-logs-helm-chart}

1. Datadog Helm リポジトリを追加して更新します: 
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Datadog API キーを Kubernetes シークレットとして保存します: 

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

   <div class="alert alert-tip"><p>現在のコンテキストにデフォルトの名前空間を設定すると、 <code>-n &lt;NAMESPACE_NAME&gt;</code> コマンドごとに入力する手間を省けます。</p>
   <pre><code>kubectl config set-context --current --namespace=&lt;NAMESPACE_NAME&gt;</code></pre></div>

1. PostgreSQL データベースの接続文字列を Kubernetes シークレットとして保存します: 
   ```shell
   kubectl create secret generic byoclogs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<ENDPOINT>:<PORT>/<DATABASE>"
   ```

1. Helm チャートのカスタマイズ

   `datadog-values.yaml` ファイルを作成し、デフォルト値をカスタム設定で上書きします。ここでは、イメージタグ、AWS アカウント ID、サービスアカウント、Ingress の設定、リソースの要求と制限など、環境固有の設定を定義します。

   <div class="alert alert-info"><p>この <code>storageClass</code> (<code>sc</code>以下のサンプルファイルで使用されている <code>gp3</code>は、デフォルトではインストールされず、EKSのデフォルトの <code>sc</code> ストレージクラスでもありません。gp3 ストレージクラスを作成するには、この <a href="https://docs.aws.amazon.com/eks/latest/userguide/create-storage-class.html">AWS ガイド</a>の手順に従います。gp3 をデフォルトに設定せず、gp2 から移行しない場合は、 <code>storageclass.kubernetes.io/is-default-class: "false"</code>.</p>
   
   <p>Datadog は、より高いインデックス作成率に必要な IOPS とスループットを柔軟に設定できるため、BYOC Logs には gp3 ストレージボリュームを推奨しています。</p>
   </div>

   `datadog-values.yaml` で明示的に上書きされていないパラメータには、[チャートの `values.yaml`][6] で定義されているデフォルト値が適用されます。

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   次に、上書き設定を含む `datadog-values.yaml` ファイルの例を示します: 

   ```yaml
   aws:
     accountId: "123456789012"

   # Environment variables
   # Any environment variables defined here are available to all pods in the deployment
   # Replace the "us-west-1" example below with your AWS region.
   environment:
     - name: AWS_REGION
       value: "us-west-1"

   # Datadog configuration
   datadog:
      # The Datadog [site](https://docs.datadoghq.com/ja/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
      # site: datadoghq.com
      # The name of the existing Secret containing the Datadog API key. The secret key name must be `api-key`.
      apiKeyExistingSecret: datadog-secret

   # Service account configuration
   # `serviceAccount.create: false` references the service account created with eksctl.
   # The chart uses this service account to access S3.
   serviceAccount:
     create: false
     name: byoclogs
     # eksRoleName is the name of the IAM role to use for the service account.
     # If serviceAccount.create is set to true, the following annotations will be added to the service account:
     # - eks.amazonaws.com/role-arn:arn:aws:iam::<aws.accountId>:role/<serviceAccount.eksRoleName>
     # - eks.amazonaws.com/sts-regional-endpoints:"true"
     eksRoleName: byoclogs
     extraAnnotations: {}

   # BYOC Logs node configuration
   config:
     # A meaningful, stable name that identifies the cluster in Datadog.
     cluster_id: <CLUSTER_ID>
     # The root URI where index data is stored. This should be an S3 path.
     # All indexes created in BYOC Logs are stored under this location.
     default_index_root_uri: s3://<BUCKET_NAME>/indexes

   # Internal ingress configuration for access within the VPC
   # The ingress provisions an Application Load Balancer (ALB) in AWS which is created in private subnets.
   #
   # Additional annotations can be added to customize the ALB behavior.
   ingress:
     internal:
       enabled: true
       name: byoclogs-internal
       host: byoclogs.example.internal
       extraAnnotations:
         alb.ingress.kubernetes.io/load-balancer-name: byoclogs-internal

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
           name: byoclogs-metastore-uri

   # Indexer configuration
   # The indexer is responsible for processing and indexing incoming data. It receives data from various sources (for example, Datadog Agents, log collectors)
   # and transforms it into searchable files called "splits" stored in S3.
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
       storageClass: gp3

   # Searcher configuration
   # The searcher is responsible for executing search queries against the indexed data stored in S3.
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
   ```

1. Helm チャートをインストールまたはアップグレードします: 

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

   <div class="alert alert-info">メモリまたは CPU が不足しているという警告が表示され、利用可能なノードがないために Pod が保留状態のままになる場合は、 <code>indexer.podSize</code> へ <code>medium</code> に <code>datadog-values.yaml</code> そして、 <code>helm upgrade --install</code> コマンドを再度実行します。</div>

## 検証 {#verification}

### デプロイステータスの確認 {#check-deployment-status}

すべての BYOC Logs コンポーネントが実行されていることを確認します: 

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

## アンインストール {#uninstall}

BYOC Logs をアンインストールするには: 

```shell
helm uninstall <RELEASE_NAME> \
-n <NAMESPACE_NAME>
```

## 次のステップ {#next-step}

**[Datadog Agent によるログ取り込みの設定][7]** - BYOC Logs にログを送信するための Datadog Agent の設定

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/byoc-logs/operate/sizing/
[2]: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-agent-setup.html
[3]: https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html
[4]: https://docs.aws.amazon.com/sdk-for-rust/latest/dg/credentials.html
[5]: https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/values.yaml
[7]: /ja/byoc-logs/ingest/agent/
[8]: /ja/byoc-logs/install/datadog_operator/
[9]: /ja/byoc-logs/install/datadog_operator/#configure-the-iam-role