---
description: Datadog Operator를 사용하여 Amazon EKS에 새로운 BYOC 클러스터 및 Observability Pipelines
  Workers를 배포합니다.
further_reading:
- link: /containers/datadog_operator/crd_byoccluster/
  tag: 설명서
  text: DatadogBYOCCluster 구성
- link: /containers/datadog_operator/crd_byoccluster/#image-overrides
  tag: 설명서
  text: 이미지 재정의 구성
- link: /byoc-logs/operate/troubleshooting/
  tag: 설명서
  text: BYOC 문제 해결
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: 블로그
  text: Datadog Operator로 BYOC 클러스터 운영 간소화
title: Datadog Operator를 사용하여 BYOC for Logs 설치
---
## 개요 {#overview}

Datadog Operator v1.33.0 이상을 사용하여 Amazon EKS에 새로운 BYOC 클러스터를 배포하세요. `DatadogBYOCCluster` 사용자 지정 리소스는 BYOC 엔진 구성 요소와 해당 구성 요소로 로그를 보내는 Observability Pipelines Workers를 선언합니다. Operator는 해당 Kubernetes 리소스를 생성 및 조정하고, Worker-to-indexer 연결을 구성하며, 가용성을 보고합니다.

이 가이드는 [Datadog에 대한 역방향 연결][1]을 사용하는 AWS의 새로운 배포를 다룹니다. Operator는 BYOC Ingress 구성을 지원하지 않습니다. 배포에 Ingress가 필요한 경우 Datadog 담당자에게 문의하세요. GCP 또는 Azure의 경우 [Helm 설치 가이드][2]를 사용하세요.

Operator는 BYOC 엔진 및 Workers에 기본 이미지를 사용합니다. Operator를 업그레이드하면 이러한 기본 이미지도 업데이트됩니다. `spec.imageOverrides`의 명시적 이미지 태그 또는 다이제스트는 해당 이미지를 고정합니다. [이미지 재정의][3]를 참조하세요.

## Prerequisites {#prerequisites}

- Datadog 조직에서 BYOC for Logs 및 Observability Pipelines가 활성화되어 있어야 합니다. BYOC에 대한 액세스를 요청하려면 Datadog 계정 팀에 문의하거나 [Datadog 지원팀][22]에 문의하세요.
- [BYOC Kubernetes 클러스터 요구 사항][21]을 충족하고, `kubectl` 액세스 권한이 있으며 Helm이 설치된 EKS 클러스터.
- BYOC 포드에서 접근 가능한 S3 버킷 및 PostgreSQL 데이터베이스. Operator는 이러한 서비스를 프로비저닝하지 않습니다. [AWS 필수 구성 요소][4]를 참조하세요.
- [필수 S3 권한][5]과 BYOC 서비스 계정에 대한 IRSA 신뢰 정책을 갖춘 IAM 역할.
- 영구 볼륨 프로비저너와 StorageClass(기본값으로 설정되거나 볼륨 클레임 템플릿에 지정됨).
- Datadog 및 이미지 레지스트리에 대한 아웃바운드 액세스, 그리고 S3 및 PostgreSQL에 대한 연결성. 로그 소스는 Worker의 Service에 접근할 수 있어야 합니다.

이 예제에서는 필수 구성 요소당 하나의 복제본을 사용합니다. 워크로드에 맞게 [리소스, 복제본 및 스토리지][7]를 조정하세요. 생략된 설정은 [Operator 기본값][7]을 사용합니다.

### IAM 역할 구성 {#configure-the-iam-role}

이 예제에서는 대상이 `sts.amazonaws.com`인 `system:serviceaccount:byoc:byoc-demo`을 [IRSA 역할][6]이 신뢰하도록 구성합니다. `spec.provider.aws.irsaRoleARN`에 해당 ARN을 설정합니다. Operator는 `byoc` 네임스페이스에 `byoc-demo` 서비스 계정을 생성합니다.

## Datadog Operator 설치 {#install-the-operator}

BYOC 컨트롤러는 기본적으로 비활성화되어 있습니다. 이를 활성화하고 `DatadogBYOCCluster` 및 `DatadogObservabilityPipelinesWorker` CRD를 모두 설치합니다. 사용자가 `DatadogBYOCCluster` 리소스를 생성하면 Operator가 해당 Worker 리소스를 생성하고 관리합니다.

Datadog 차트 저장소를 추가합니다.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

BYOC 전용으로 Operator를 새로 설치하려면 `operator-values.yaml` 파일을 생성합니다. 이 설정은 BYOC 컨트롤러와 CRD를 활성화하고 기본적으로 활성화된 관련 없는 컨트롤러와 CRD를 비활성화합니다.

```yaml
datadogBYOCCluster:
  enabled: true
datadogAgent:
  enabled: false
datadogAgentInternal:
  enabled: false
datadogCSIDriver:
  enabled: false

datadogCRDs:
  crds:
    datadogAgents: false
    datadogMetrics: false
    datadogPodAutoscalers: false
    datadogPodAutoscalerClusterProfiles: false
    datadogMonitors: false
    datadogCSIDrivers: false
    datadogAgentInternals: false
    datadogInstrumentations: false
    datadogBYOCClusters: true
    datadogObservabilityPipelinesWorkers: true

watchNamespaces:
  - ""
```

Datadog Operator Helm 차트 버전 2.33.0 이상과 차트의 기본 Operator 이미지를 사용합니다. 차트 버전과 Operator 이미지 버전은 별도의 버전 번호입니다.

`watchNamespaces: [""]` 이 가이드에서 사용되는 `byoc` 네임스페이스를 포함한 모든 네임스페이스를 감시합니다. 감시 범위를 제한하려면 관리할 네임스페이스를 나열하고 `byoc` 항목도 포함합니다. 이 설정을 생략하면 Operator는 설치된 네임스페이스만 감시합니다.

Operator를 새로 설치하는 경우 다음을 실행합니다.

```shell
helm install datadog-operator datadog/datadog-operator \
  --version 2.33.0 \
  --namespace datadog \
  --create-namespace \
  --values operator-values.yaml
```

Operator가 이미 설치되어 있는 경우 기존 values 파일에서 `datadogBYOCCluster` 및 두 개의 BYOC 관련 CRD를 활성화합니다. 기존 네임스페이스에서 해당 릴리스를 업그레이드합니다. 활성화된 다른 컨트롤러와 CRD를 유지합니다. 이전 예제의 `false` 설정을 적용하지 않습니다. 감시 범위에 `byoc` 항목을 포함합니다. [Operator 설치][9]를 참조하세요.

두 CRD가 모두 설치되어 있고 Operator 포드가 실행 중인지 확인합니다.

```shell
kubectl get crd datadogbyocclusters.datadoghq.com \
  datadogobservabilitypipelinesworkers.datadoghq.com
kubectl get pods -n datadog
```

## 파이프라인 생성 {#create-the-pipeline}

BYOC 리소스를 적용하기 전에 Observability Pipeline을 생성합니다. Operator는 기존 파이프라인을 위한 Worker를 배포합니다. 파이프라인을 생성하지는 않습니다.

1. [Observability Pipelines][10] 페이지를 열고 파이프라인을 생성합니다.
2. [소스][11]를 선택합니다.
3. 필요한 프로세서와 [BYOC 대상][12]을 구성합니다. Operator는 대상 엔드포인트를 Worker에 제공합니다.
4. 파이프라인을 저장하고 파이프라인 ID를 복사합니다. 이 ID를 `spec.components.pipelines[].pipelineID`에서 사용합니다.

## 네임스페이스 및 보안 비밀 생성 {#create-the-namespace-and-secrets}

네임스페이스를 생성합니다.

```shell
kubectl create namespace byoc
```

이 네임스페이스의 Secrets에 Datadog API 키와 PostgreSQL 연결 URI를 저장합니다.

```shell
kubectl create secret generic datadog-secret \
  --namespace byoc \
  --from-literal=api-key='<DATADOG_API_KEY>'

kubectl create secret generic byoc-postgres \
  --namespace byoc \
  --from-literal=primary-uri='postgresql://<USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DATABASE>'
```

필요한 경우 TLS 매개변수를 포함하여 PostgreSQL 서비스에 필요한 데이터베이스 연결 매개변수를 사용합니다. 사용자 이름과 비밀번호의 특수 문자를 URL 인코딩합니다.

## BYOC 클러스터 생성 {#create-the-byoc-cluster}

다음 구성을 `byoc-cluster.yaml`라는 이름으로 저장합니다. `<AWS_ACCOUNT_ID>`, `<BYOC_ROLE>`, `<PIPELINE_ID>` 및 `<S3_BUCKET>` 값을 바꿉니다. AWS 리전을 버킷과 일치하도록 설정하고 `spec.datadog.site` 값을 [Datadog 사이트][13]로 설정합니다. 파이프라인에서 구성한 소스의 [포트 이름 및 숫자 포트][19]로 `<SOURCE_PORT_NAME>` 및 `<SOURCE_PORT>` 값을 바꿉니다.

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogBYOCCluster
metadata:
  name: byoc-demo
  namespace: byoc
spec:
  datadog:
    site: datadoghq.com
    apiKeySecretRef:
      name: datadog-secret
      key: api-key
  provider:
    aws:
      accountID: "<AWS_ACCOUNT_ID>"
      region: us-east-1
      irsaRoleARN: "arn:aws:iam::<AWS_ACCOUNT_ID>:role/<BYOC_ROLE>"
  components:
    metastore:
      replicas: 1
      database:
        uriSecretRef:
          name: byoc-postgres
          key: primary-uri
    indexer:
      replicas: 1
    searcher:
      replicas: 1
    compactor:
      replicas: 1
      resources:
        requests:
          cpu: "4"
          memory: 16Gi
        limits:
          memory: 16Gi
    controlPlane: {}
    janitor: {}
    pipelines:
      - name: default
        pipelineID: "<PIPELINE_ID>"
        replicas: 1
        ports:
          - name: "<SOURCE_PORT_NAME>"
            port: <SOURCE_PORT>
  nodeConfigOverrides:
    default_index_root_uri: "s3://<S3_BUCKET>/indexes"
```

리소스를 적용합니다.

```shell
kubectl apply -f byoc-cluster.yaml
```

Operator는 Worker 대상을 클러스터의 인덱서 엔드포인트로 설정합니다. Worker는 공유 Datadog 사이트 및 API 키를 상속합니다. `spec.components.pipelines`의 동일한 항목에 대해 별도의 Worker Helm 릴리스를 설치하지 않습니다.

## 배포 확인 {#verify-the-deployment}

BYOC 리소스, 관리되는 Worker 및 워크로드를 검사합니다.

```shell
kubectl get datadogbyoccluster byoc-demo -n byoc -o yaml
kubectl get datadogobservabilitypipelinesworkers -n byoc
kubectl get pods,services,pvc -n byoc
kubectl wait --for=condition=Available \
  datadogbyoccluster/byoc-demo -n byoc --timeout=10m
```

리소스의 현재 세대에서 `Reconciled` 및 `Available` 값이 `True`인지 확인합니다. `Available`에서는 워크로드 상태를 집계하며, 로그가 BYOC에 도달했는지 확인하지는 않습니다. 대기 시간이 초과되면 [문제 해결 가이드][14]를 사용하여 조건, 포드 이벤트 및 PVC 상태를 검사합니다.

Datadog에서 [**BYOC for Logs** 페이지][20]를 열고 클러스터가 연결되었는지 확인합니다.

### 테스트 로그 전송 {#send-a-test-log}

파이프라인에 구성된 소스를 통해 테스트 로그를 전송합니다. Worker로 로그를 보내는 소스의 경우 구성된 소스 포트와 프로토콜에 맞춰 Service 주소 `byoc-demo-pipeline-default.byoc.svc.cluster.local`를 사용합니다. 이 Service는 Kubernetes 클러스터 내부에서 액세스할 수 있습니다. 발신자 구성에 대해서는 [소스 문서][11]를 따릅니다.

[Log Explorer][15]에서 클러스터의 BYOC 인덱스를 선택하고 테스트 로그가 나타나는지 확인합니다.

## 프로덕션 배포 구성 {#configure-a-production-deployment}

- [사이징 가이드][7]를 사용하여 리소스 요청, 메모리 제한, 복제본 수 및 스토리지를 설정합니다.
- 수집 요구 사항에 맞게 [영구 워커 버퍼 및 종료 시간][16]을 구성합니다.
- [자동 확장][17] 및 [모니터링][18]을 구성합니다. 엔진 메트릭을 수집하려면 Datadog Agent 또는 DogStatsD를 별도로 배포합니다.
- [CRD 참조][8]를 사용하여 선택적 구성 요소, 다중 파이프라인 및 공유 스케줄링 설정을 추가합니다.
- 관리되는 워크로드를 변경하려면 `DatadogBYOCCluster` 매니페스트를 업데이트합니다. 오퍼레이터는 생성된 리소스에 대한 수동 편집 내용을 선언된 구성으로 다시 조정합니다.

## 배포 삭제 {#delete-the-deployment}

클러스터를 삭제하기 전에 업스트림 로그 소스를 중지하고 워커가 버퍼를 비우도록 합니다.

```shell
kubectl delete datadogbyoccluster byoc-demo -n byoc
```

오퍼레이터는 인덱서를 삭제하기 전에 관리되는 워커가 삭제될 때까지 기다립니다. 정리가 완료될 때까지 오퍼레이터를 계속 실행합니다. 종료 순서가 구성된 종료 유예 기간 내에 버퍼가 비워지는 것을 보장하지는 않습니다.

클러스터를 삭제해도 해당 S3 버킷이나 PostgreSQL 데이터베이스는 삭제되지 않습니다. 버퍼링된 데이터가 포함되어 있을 수 있으므로 별도의 스토리지 정리 작업을 수행하기 전에 남아 있는 PVC를 검사합니다. 관리되는 리소스의 정리가 완료되고 다른 리소스가 오퍼레이터에 의존하지 않을 때만 오퍼레이터를 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/byoc-logs/introduction/network/
[2]: /ko/byoc-logs/install/
[3]: /ko/containers/datadog_operator/crd_byoccluster/#image-overrides
[4]: /ko/byoc-logs/install/aws_eks/#prerequisites
[5]: /ko/byoc-logs/install/aws_eks/#iam-access-for-s3
[6]: https://docs.aws.amazon.com/eks/latest/userguide/associate-service-account-role.html
[7]: /ko/byoc-logs/operate/sizing/#operator-resource-configuration
[8]: /ko/containers/datadog_operator/crd_byoccluster/
[9]: https://github.com/DataDog/datadog-operator/blob/main/docs/installation.md
[10]: https://app.datadoghq.com/observability-pipelines
[11]: /ko/observability_pipelines/sources/
[12]: /ko/observability_pipelines/destinations/datadog_byoc_logs/
[13]: /ko/getting_started/site/
[14]: /ko/byoc-logs/operate/troubleshooting/
[15]: https://app.datadoghq.com/logs
[16]: /ko/byoc-logs/operate/disk_buffer_durability/
[17]: /ko/byoc-logs/operate/autoscaling/#configure-autoscaling-with-the-operator
[18]: /ko/byoc-logs/operate/monitoring/
[19]: /ko/containers/datadog_operator/crd_byoccluster/#pipelines-and-ports
[20]: https://app.datadoghq.com/byoc-logs
[21]: /ko/byoc-logs/install/#kubernetes-cluster-requirements
[22]: /ko/help/