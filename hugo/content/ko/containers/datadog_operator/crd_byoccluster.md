---
description: Datadog Operator를 사용하여 DatadogBYOCCluster 사용자 지정 리소스 정의로 BYOC 클러스터 및
  Observability Pipelines Worker를 배포하고 관리합니다.
further_reading:
- link: /byoc-logs/install/datadog_operator/
  tag: 설명서
  text: Datadog Operator로 BYOC 설치
- link: https://www.datadoghq.com/blog/simplify-byoc-cluster-operations-with-datadog-operator/
  tag: 블로그
  text: Datadog Operator로 BYOC 클러스터 운영 간소화
title: DatadogBYOCCluster CRD
---
BYOC Logs 클러스터와 해당 Observability Pipelines Worker들을 배포하고 관리하려면 Datadog Operator와 `DatadogBYOCCluster` 사용자 지정 리소스 정의(CRD)를 사용하세요.

## 전제 조건 {#prerequisites}

- [Helm][1]
- [`kubectl` CLI][2]
- [Datadog Operator][3] v1.33.0 이상(BYOC 컨트롤러가 활성화되어 있고 `DatadogBYOCCluster` 및 `DatadogObservabilityPipelinesWorker` CRD가 모두 설치됨)
- [설치 가이드][3]에 설명된 대로 구성된 Amazon EKS 클러스터, S3 버킷, PostgreSQL 데이터베이스, IAM 역할, 네임스페이스 및 보안 비밀(Secrets)
- Datadog에서 생성된 Observability Pipeline(소스 및 BYOC 대상이 구성됨)

Operator는 기존 파이프라인을 위한 Worker를 배포합니다. 파이프라인 정의, S3 버킷, PostgreSQL 데이터베이스 또는 IAM 역할은 생성하지 않습니다.

## 설정 {#setup}

1. `DatadogBYOCCluster` 배포 구성의 사양을 포함하는 파일을 생성합니다.

   **예시**: 파이프라인이 하나인 BYOC 클러스터.

   플레이스홀더를 AWS 계정, IAM 역할, S3 버킷 및 파이프라인 ID로 바꿉니다. 배포를 위한 AWS 리전과 Datadog 사이트를 설정합니다. [Pipelines 및 포트](#pipelines-and-ports)에서 소스 포트 이름과 숫자 포트를 선택합니다. 이 예시에서는 [설치 가이드][3]의 네임스페이스와 보안 비밀(Secrets)을 사용합니다.

   {{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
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
   {{< /code-block >}}

   추가 옵션은 [구성 필드](#configuration-fields)를 참조하세요. [사이징 가이드][4]를 사용하여 워크로드에 맞는 리소스와 복제본 크기를 조정합니다.

2. `DatadogBYOCCluster`을 배포합니다.

   ```shell
   kubectl apply -f byoc-cluster.yaml
   ```

   Operator는 엔진 워크로드와 `spec.components.pipelines`의 각 항목에 대한 `DatadogObservabilityPipelinesWorker` 리소스를 생성하고 관리합니다. 배포를 검사하려면 [상태 및 조정](#status-and-reconciliation)을 참조하세요.

## 추가 예시 {#additional-examples}

### 이미지 재정의 {#image-overrides}

Operator는 BYOC 엔진 및 Worker에 대한 기본 이미지를 제공합니다. Operator 업그레이드는 해당 기본 이미지도 업데이트합니다. 이미지를 고정하려면 명시적인 태그 또는 다이제스트를 `spec.imageOverrides`에 병합합니다.

{{< code-block lang="yaml" filename="byoc-cluster.yaml" collapsible="true" >}}
spec:
  imageOverrides:
    byoc:
      tag: "<BYOC_IMAGE_TAG>"
    observabilityPipelinesWorker:
      digest: "sha256:<OPW_IMAGE_DIGEST>"
{{< /code-block >}}

고정할 각 이미지에 대해 태그 또는 다이제스트를 지정합니다. Operator 업그레이드는 명시적으로 고정된 이미지를 자동으로 업데이트하지 않습니다. 한 이미지를 고정한다고 해서 다른 이미지가 고정되지는 않습니다. 리포지토리 전용 재정의는 버전을 고정하지 않습니다.

`repository`을 사용하여 워크로드 이미지를 미러링하고 `imagePullSecrets`을 사용하여 리소스 네임스페이스의 레지스트리 자격 증명을 참조합니다. 버전을 재정의하기 전에 엔진과 Worker의 호환성을 확인합니다.

## 구성 필드 {#configuration-fields}

다음 필드는 `spec` 아래에 설정됩니다. 설치된 CRD에서 사용 가능한 모든 필드를 검사하려면 다음을 실행합니다.

```shell
kubectl explain datadogbyoccluster.spec --recursive
```

`datadog.site`
: _string_
<br/>엔진과 Worker가 공유하는 Datadog 사이트입니다. 생략 시 `datadoghq.com`(US1)로 기본 설정됩니다.

`datadog.apiKeySecretRef`
: **필수** - _object_
<br/>클러스터 네임스페이스에 있는 Datadog API 키 Secret의 이름 및 키입니다.

`provider.aws`
: _object_
<br/>AWS 계정 ID, 리전 및 선택적 IRSA 역할 ARN입니다. Operator는 Datadog에 대한 역방향 연결을 사용하는 AWS 배포를 지원합니다.

`identity.serviceAccountName`
: _string_
<br/>엔진 워크로드를 위한 기존 서비스 계정입니다. 생략할 경우, Operator는 클러스터 이름을 딴 서비스 계정을 생성합니다.

`components`
: **필수** - _object_
<br/>엔진 구성 요소 및 파이프라인 Worker 구성입니다. [엔진 구성 요소](#engine-components) 및 [Pipelines 및 포트](#pipelines-and-ports)를 참조하세요.

`global`
: _object_
<br/>공유 레이블, 주석, 환경 변수, 볼륨, 볼륨 마운트, 톨러레이션, 어피니티, 토폴로지 분산 제약 조건 및 포드 중단 예산 설정입니다.

`nodeConfigOverrides`
: _object_
<br/>`default_index_root_uri`을(를) 포함하여 엔진의 노드 구성에 병합된 재정의입니다.

`imageOverrides`
: _object_
<br/>이미지 리포지토리, 태그, 다이제스트, 풀 정책 및 워크로드 이미지 풀 시크릿입니다. [이미지 재정의](#image-overrides)를 참조하세요.

`provider.aws.irsaRoleARN` Operator가 생성한 서비스 계정에 적용됩니다. 기존 서비스 계정의 경우 해당 IRSA 주석과 IAM 신뢰 정책을 별도로 구성합니다. Worker는 자체 서비스 계정을 사용합니다. 기존 ID를 사용하려면 파이프라인의 `identity.serviceAccountName`를 설정합니다.

### 엔진 구성 요소 {#engine-components}

필수 엔진 구성 요소 항목은 `metastore`, `indexer`, `searcher`, `controlPlane`, `janitor`입니다. 선택 사항인 `compactor` 및 `readOnlyMetastore` 항목은 구성 시 해당 워크로드를 활성화합니다. 각 구성 요소는 복제본 및 리소스 구성을 지원하며, 스토리지 및 스케줄링에 대한 추가 설정도 제공합니다.

Datadog은 `compactor`를 활성화하여 인덱싱에서 압축을 분리하고 컴팩터를 독립적으로 확장할 것을 강력히 권장합니다. [사이징 가이드][4]를 사용하여 리소스 요청 및 제한을 설정합니다.

기본 및 읽기 전용 메타스토어는 `database.uriSecretRef` 아래에 데이터베이스 연결 Secret 참조가 필요합니다. Operator는 메타스토어 워크로드를 배포하며, 사용자는 해당 PostgreSQL 데이터베이스를 프로비저닝하고 운영합니다. [Metastore read replicas][5]를 참조하세요.

### Pipelines 및 포트 {#pipelines-and-ports}

`spec.components.pipelines[].pipelineID`에서 기존 각 파이프라인의 ID를 설정합니다. 각 항목은 관리형 `DatadogObservabilityPipelinesWorker` 리소스와 `<CLUSTER_NAME>-pipeline-<PIPELINE_NAME>`라는 이름의 Service를 생성합니다.

Operator는 Worker의 BYOC 대상 엔드포인트, Datadog 사이트 및 공유 API 키를 제공합니다. 엔진 REST TLS가 구성된 경우 대상 URL은 HTTPS를 사용합니다. 해당 연결에 대한 인증서와 신뢰 설정을 별도로 구성합니다.

포트 이름은 자동 소스 주소 구성을 제어합니다. `spec.components.pipelines[].ports[].name`의 다음 표에 있는 정확한 포트 이름을 사용합니다. Operator는 해당 항목의 `port` 값을 사용하여 대응하는 환경 변수를 `0.0.0.0:<PORT>`로 설정하고 컨테이너 및 Service 포트를 생성합니다.

| 포트 이름 | 소스 주소 환경 변수 |
|---|---|
| `otlp-grpc` | `DD_OP_SOURCE_OTEL_GRPC_ADDRESS` |
| `otlp-http` | `DD_OP_SOURCE_OTEL_HTTP_ADDRESS` |
| `datadog-agent` | `DD_OP_SOURCE_DATADOG_AGENT_ADDRESS` |
| `splunk-tcp` | `DD_OP_SOURCE_SPLUNK_TCP_ADDRESS` |
| `splunk-hec` | `DD_OP_SOURCE_SPLUNK_HEC_ADDRESS` |
| `http-server` | `DD_OP_SOURCE_HTTP_SERVER_ADDRESS` |
| `fluent` | `DD_OP_SOURCE_FLUENT_ADDRESS` |
| `logstash` | `DD_OP_SOURCE_LOGSTASH_ADDRESS` |
| `syslog` | `DD_OP_SOURCE_SYSLOG_ADDRESS` |
| `socket` | `DD_OP_SOURCE_SOCKET_ADDRESS` |
| `aws-firehose` | `DD_OP_SOURCE_AWS_DATA_FIREHOSE_ADDRESS` |
| `sumo-logic` | `DD_OP_SOURCE_SUMO_LOGIC_ADDRESS` |
| `prom-pushgw` | `DD_OP_SOURCE_PROMETHEUS_PUSHGATEWAY_ADDRESS` |
| `prom-rem-write` | `DD_OP_SOURCE_PROMETHEUS_REMOTE_WRITE_ADDRESS` |

이 표에 없는 포트 이름을 사용하는 경우 `spec.components.pipelines[].env`에서 소스의 `DD_OP_SOURCE_*_ADDRESS` 환경 변수를 명시적으로 설정합니다. 포트만 선언한다고 해서 Worker의 소스 리스너가 구성되지는 않습니다.

예를 들면 다음과 같습니다.

| 소스 | 포트 이름 | 포트 예시 |
|---|---|---:|
| OpenTelemetry gRPC | `otlp-grpc` | `4317` |
| OpenTelemetry HTTP | `otlp-http` | `4318` |
| Datadog Agent | `datadog-agent` | `8282` |

포트를 추가해도 Datadog의 파이프라인 소스 정의가 생성되거나 변경되지 않습니다. 파이프라인 소스, Worker 포트 및 발신자 프로토콜을 일치시킵니다. Worker Service는 클러스터 내부 연결을 사용하므로, 로그 소스는 해당 Service에 대한 네트워크 액세스 권한이 필요합니다.

여러 파이프라인을 배포하려면 항목을 더 추가합니다. 각 항목의 `name`을 고유하게 유지합니다. 항목 이름을 바꾸면 새 Worker 리소스가 생성되고 이전 리소스가 삭제되어 엔드포인트 및 버퍼 수명 주기가 변경됩니다.

### 리소스 및 스토리지 {#resources-and-storage}

`spec.components.<COMPONENT>.resources` 또는 `spec.components.pipelines`의 항목에서 리소스를 설정합니다. Operator는 리소스 및 스토리지 구성에서 엔진 캐시 및 대기열 설정을 파생합니다. 워크로드에 맞는 용량, 복제본, 스토리지 및 노드 배치를 선택합니다. [Operator 리소스 구성][4]을 참조하세요.

`storage.volumeClaimTemplate`에서 인덱서, 검색기 또는 Worker의 영구 스토리지를 구성합니다. 워크로드를 생성하기 전에 StorageClass와 용량을 선택합니다. Worker 버퍼링의 경우, Observability Pipeline 버퍼와 Worker의 영구 스토리지를 모두 구성합니다. [디스크 버퍼 내구성][6]을 참조하세요.

## 상태 및 조정 {#status-and-reconciliation}

클러스터와 해당 Worker 리소스를 검사합니다.

```shell
kubectl get datadogbyoccluster <CLUSTER_NAME> -n <NAMESPACE_NAME> -o yaml
kubectl get datadogobservabilitypipelinesworkers -n <NAMESPACE_NAME>
```

`status.conditions`에서 다음을 확인합니다.

- `Reconciled=True`: 관리되는 리소스가 원하는 구성과 일치합니다.
- `Available=True`: 구성된 엔진 워크로드와 관리되는 Worker를 사용할 수 있습니다.

각 조건의 `observedGeneration`, `reason` 및 `message`을 확인합니다. Kubernetes가 리소스를 수락한 후 조정 중에 구성 오류가 보고될 수 있습니다. 워크로드 가용성만으로는 수집을 확인할 수 없으므로 Datadog 연결도 확인하고 테스트 로그를 보냅니다.

상위 `DatadogBYOCCluster` 매니페스트를 변경합니다. Operator는 하위 Worker를 포함한 관리 리소스의 직접 수정 사항을 되돌리고, 자신이 소유하지 않은 리소스와의 충돌을 보고합니다. [BYOC 문제 해결][7]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://helm.sh/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /ko/byoc-logs/install/datadog_operator/
[4]: /ko/byoc-logs/operate/sizing/#operator-resource-configuration
[5]: /ko/byoc-logs/configure/metastore_read_replicas/
[6]: /ko/byoc-logs/operate/disk_buffer_durability/
[7]: /ko/byoc-logs/operate/troubleshooting/