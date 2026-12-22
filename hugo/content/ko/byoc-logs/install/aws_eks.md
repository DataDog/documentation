---
aliases:
- /ko/cloudprem/configure/aws_config/
- /ko/cloudprem/install/aws_eks/
description: AWS EKS에서 BYOC Logs 설치 및 구성 방법 알아보기
further_reading:
- link: /byoc-logs/configure/ingress/
  tag: 설명서
  text: BYOC Logs 로그 수신 구성
- link: /byoc-logs/ingest/
  tag: 설명서
  text: 로그 수집 구성
title: AWS EKS에 BYOC Logs 설치
---
## 개요 {#overview}

이 문서는 AWS 환경을 구성하고 AWS EKS에 BYOC (Bring Your Own Cloud) Logs를 설치하는 방법을 단계별로 안내합니다.

## 전제 조건 {#prerequisites}

새 배포의 경우 다음 방법 중 하나를 선택하세요.

- **[Datadog Operator][8]**: Operator v1.33.0 이상을 사용하여 `DatadogBYOCCluster` 리소스로 엔진 및 Observability Pipelines Workers를 관리합니다. 이 방법은 Datadog에 대한 역방향 연결을 사용합니다.
- **Helm 차트**: 이 페이지에 따라 엔진을 배포한 다음 수집을 별도로 구성합니다.

Operator 배포에 Ingress가 필요한 경우 Datadog 담당자에게 문의하세요.

AWS에 BYOC Logs를 배포하려면 다음을 구성해야 합니다.
- AWS 자격 증명 및 인증.
- AWS 리전 선택.
- S3 객체 스토리지를 위한 IAM 권한.
- RDS PostgreSQL 데이터베이스(권장).
- EKS 클러스터.
  - 예상 일일 처리량(TB/일)에 맞춰 노드 그룹을 계획하는 지침은 [Cluster Sizing][1] 문서를 참조하세요.
- EKS 자동 모드를 사용하지 않는 경우, `searcher.persistentVolume` 또는 `indexer.persistentVolume`에서 영구 볼륨 및 클레임을 사용하려면 [EKS Pod Identity Agent][2] 및 [EBS CSI driver][3]가 필요합니다.

### AWS 자격 증명 {#aws-credentials}

노드를 시작할 때 BYOC Logs는 [AWS SDK for Rust][4]의 기본 자격 증명 공급자 체인을 사용하여 다음 순서로 AWS 자격 증명을 찾습니다.

1. 환경 변수 `AWS_ACCESS_KEY_ID` 및 `AWS_SECRET_ACCESS_KEY`. 단, 임시 자격 증명에는 `AWS_SESSION_TOKEN`를 선택적으로 추가할 수 있습니다.
2. 자격 증명 프로필 파일로, 일반적으로 `~/.aws/credentials`에 있으며, `AWS_SHARED_CREDENTIALS_FILE` 및 `AWS_PROFILE` 환경 변수가 설정되어 있고 비어 있지 않으면 해당 변수가 지정하는 위치에 있습니다.
3. `AWS_WEB_IDENTITY_TOKEN_FILE` 및 `AWS_ROLE_ARN`이 설정되면 로드되는 웹 ID 토큰. 이것은 [EKS IAM Roles for Service Accounts][5](IRSA)에서 사용하는 메커니즘입니다. IRSA를 사용하려면 `eks.amazonaws.com/role-arn`로 BYOC 서비스 계정에 주석을 추가하고 대상 IAM 역할에 OIDC 신뢰 정책을 구성합니다.
4. 환경 변수 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`가 설정되면 Amazon ECS 컨테이너에서 로드되는 Amazon ECS 컨테이너 자격 증명.
5. Amazon EC2 인스턴스에서 사용되며 Amazon EC2 메타데이터 서비스를 통해 전달되는 인스턴스 프로필 자격 증명.

체인에서 자격 증명을 찾을 수 없으면 오류가 반환됩니다.

### AWS 리전 {#aws-region}

BYOC Logs는 다음 우선순위에 따라 여러 소스에서 AWS 리전을 찾습니다.

1. **환경 변수**: 먼저 `AWS_REGION` 변수를 확인한 다음 `AWS_DEFAULT_REGION` 변수를 확인합니다.
2. **AWS 구성 파일**: 일반적으로 `~/.aws/config`에 위치하거나, (설정되어 있고 비어 있지 않은 경우) `AWS_CONFIG_FILE` 환경 변수에 의해 지정된 경로에 위치합니다.
3. **EC2 인스턴스 메타데이터**: 현재 실행 중인 Amazon EC2 인스턴스의 리전을 사용합니다.
4. **기본값**: 다른 소스에서 리전을 제공하지 않으면 `us-east-1` 값을 사용합니다.

<div class="alert alert-warning">확인된 AWS 리전은 BYOC Logs 스토리지에 사용되는 S3 버킷의 리전과 일치해야 합니다.</div>


### S3에 대한 IAM 액세스{#iam-access-for-s3}

허용해야 하는 작업:

- `ListBucket` (버킷에 직접)
- `GetObject`
- `PutObject`
- `DeleteObject`
- `ListMultipartUploadParts`
- `AbortMultipartUpload`

1. 다음 JSON을 파일에 복사하고 `<S3_BUCKET_NAME>` 부분을 버킷 이름으로 바꿉니다.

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

2. `<JSON_FILENAME>` 부분을 1단계에서 생성한 파일 이름으로 바꾸어 IAM 정책을 생성합니다.

```bash
aws iam create-policy \
  --policy-name <POLICY_NAME> \
  --policy-document file://<JSON_FILENAME> \
  --region <AWS_REGION>
```

3. 역할 생성을 위한 정책 ARN 가져오기:

```bash
POLICY_ARN=$(aws iam list-policies --query \
  "Policies[?PolicyName=='<POLICY_NAME>'].Arn" \
  --output text)
```

4. IAM 역할 및 서비스 계정 생성:

   다음 명령은 Helm 예제에서 사용하는 서비스 계정을 생성합니다. Operator 배포의 경우 대신 [IAM 역할 구성][9]을 따르세요.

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

이 명령은 `<NAMESPACE_NAME>` 네임스페이스에 `byoclogs`이라는 IAM 역할과 `byoclogs`라는 Kubernetes 서비스 계정을 생성합니다. 네임스페이스가 아직 존재하지 않는 경우, 명령이 이를 생성합니다.

### RDS 데이터베이스 생성 {#create-an-rds-database}

다음 명령으로 RDS 인스턴스를 생성하고 `<PASSWORD>` 부분을 원하는 비밀번호로 바꿉니다.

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

`--backup-retention-period 7` 플래그는 7일 보존 기간으로 자동 백업을 활성화합니다. 프로덕션 배포 시 재해 복구를 위해 백업을 활성화하세요.

다음 셸 명령을 실행하여 RDS 정보를 검색할 수 있습니다. 아래 명령은 위에서 생성한 RDS 인스턴스의 정보를 가져옵니다.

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

## 설치 단계 {#installation-steps}

다음 설치, 확인 및 제거 명령은 BYOC Logs Helm 차트에 적용됩니다. Operator 배포의 경우 [Datadog Operator를 사용하여 BYOC Logs 설치][8]를 따르세요.

1. [BYOC Logs Helm 차트 설치](#install-the-byoc-logs-helm-chart)
2. [설치 확인](#verification)

## BYOC Logs Helm 차트 설치 {#install-the-byoc-logs-helm-chart}

1. Datadog Helm 리포지토리 추가 및 업데이트:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

1. Datadog API 키를 Kubernetes 시크릿으로 저장합니다.

   ```shell
   kubectl create secret generic datadog-secret \
   -n <NAMESPACE_NAME> \
   --from-literal api-key="<DD_API_KEY>"
   ```

   <div class="alert alert-tip"><p>현재 컨텍스트에 기본 네임스페이스를 설정하면 매번 입력하지 않아도 됩니다 <code>-n &lt;NAMESPACE_NAME&gt;</code> 각 명령에서:</p>
   <pre><code>kubectl config set-context --current --namespace=&lt;NAMESPACE_NAME&gt;</code></pre></div>

1. PostgreSQL 데이터베이스 연결 문자열을 Kubernetes 시크릿으로 저장합니다.
   ```shell
   kubectl create secret generic byoclogs-metastore-uri \
   -n <NAMESPACE_NAME> \
   --from-literal QW_METASTORE_URI="postgres://<USERNAME>:<PASSWORD>@<ENDPOINT>:<PORT>/<DATABASE>"
   ```

1. Helm 차트 사용자 지정

   기본값을 사용자 지정 구성으로 재정의하려면 `datadog-values.yaml` 파일을 생성합니다. 이 파일에서 이미지 태그, AWS 계정 ID, 서비스 계정, 인그레스 설정, 리소스 요청량 및 제한값 등 환경별 설정을 정의합니다.

   <div class="alert alert-info"><p>이 <code>storageClass</code> (<code>sc</code>)은 아래 예제 파일에 사용된 것으로, <code>gp3</code>기본적으로 설치되지 않으며 기본 스토리지 클래스도 아닙니다 <code>sc</code> EKS에서는. gp3 스토리지 클래스를 생성하려면 이 <a href="https://docs.aws.amazon.com/eks/latest/userguide/create-storage-class.html">AWS 가이드</a>의 지침을 따르세요. gp3를 기본값으로 설정하지 않으려면(그리고 gp2에서 마이그레이션하지 않으려면) 다음을 설정하세요. <code>storageclass.kubernetes.io/is-default-class: "false"</code>.</p>
   
   <p>Datadog은 더 높은 인덱싱 속도를 지원하는 IOPS 및 처리량 유연성을 제공하기 위해 BYOC Logs에 gp3 스토리지 볼륨을 사용할 것을 권장합니다.</p>
   </div>

   `datadog-values.yaml`에서 명시적으로 재정의되지 않은 파라미터에는 [차트의 `values.yaml`][6]에 정의된 기본값이 적용됩니다.

   ```shell
   # Show default values
   helm show values datadog/cloudprem
   ```

   다음은 재정의 설정이 포함된 `datadog-values.yaml` 파일의 예시입니다.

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
      # The Datadog [site](https://docs.datadoghq.com/ko/getting_started/site/) to connect to. Defaults to `datadoghq.com`.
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

1. Helm 차트 설치 또는 업그레이드:

   ```shell
   helm upgrade --install <RELEASE_NAME> datadog/cloudprem \
   -n <NAMESPACE_NAME> \
   -f datadog-values.yaml
   ```

   <div class="alert alert-info">메모리 또는 CPU 부족 및 사용 가능한 노드 없음 경고와 함께 포드가 보류 상태로 유지되는 경우, 다음을 변경하고 <code>indexer.podSize</code> 에서 <code>medium</code> - <code>datadog-values.yaml</code> 명령을 다시 <code>helm upgrade --install</code> 실행합니다.</div>

## 검증 {#verification}

### 배포 상태 확인 {#check-deployment-status}

모든 BYOC Logs 구성 요소가 실행 중인지 확인합니다.

```shell
kubectl get pods -n <NAMESPACE_NAME>
kubectl get ingress -n <NAMESPACE_NAME>
kubectl get services -n <NAMESPACE_NAME>
```

## 설치 제거 {#uninstall}

BYOC Logs를 제거하려면:

```shell
helm uninstall <RELEASE_NAME> \
-n <NAMESPACE_NAME>
```

## 다음 단계 {#next-step}

**[Datadog Agent로 로그 수집 설정][7]** - Datadog Agent가 BYOC Logs로 로그를 전송하도록 구성

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/byoc-logs/operate/sizing/
[2]: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-agent-setup.html
[3]: https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html
[4]: https://docs.aws.amazon.com/sdk-for-rust/latest/dg/credentials.html
[5]: https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/values.yaml
[7]: /ko/byoc-logs/ingest/agent/
[8]: /ko/byoc-logs/install/datadog_operator/
[9]: /ko/byoc-logs/install/datadog_operator/#configure-the-iam-role