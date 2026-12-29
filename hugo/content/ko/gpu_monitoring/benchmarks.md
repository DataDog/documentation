---
description: OpenAI 호환 추론 엔드포인트에 제어된 부하를 보내고 첫 번째 토큰까지의 시간, 출력 토큰당 시간, 처리량을 측정하여 요청을
  처리한 GPU 및 추론 서버 데이터와 나란히 확인합니다.
further_reading:
- link: /gpu_monitoring/inference
  tag: 설명서
  text: GPU Monitoring으로 추론 워크로드 모니터링
- link: /gpu_monitoring/setup
  tag: 설명서
  text: GPU Monitoring 설정
- link: /gpu_monitoring
  tag: 설명서
  text: GPU Monitoring 기능에 대해 자세히 알아보기
title: GPU 모니터링을 통한 추론 엔드포인트 벤치마킹
---
## 개요 {#overview}

모델 서버의 버전, 배포 설정, 커널 또는 실행 중인 GPU를 변경하기 전에 해당 변경 사항이 사용자에게 어떤 영향을 미치는지 알아야 합니다. GPU 모니터링의 벤치마크는 OpenAI 호환 채팅 완성 엔드포인트로 제어된 부하를 보내고 사용자가 경험하는 내용: 즉, 첫 번째 토큰이 걸리는 시간, 그 이후 토큰이 스트리밍되는 속도, 엔드포인트가 초당 처리하는 요청 및 토큰 수를 측정합니다. 실행 결과가 Datadog에 있으므로 GPU, 추론 서버 및 비용 데이터와 함께 읽고 각 실행을 이전 실행과 비교할 수 있습니다.

벤치마크를 사용하면 다음과 같은 질문에 답할 수 있습니다.

- **내 엔드포인트는 부하 상태에서 어떻게 작동합니까?** 예상되는 동시성에서 첫 번째 토큰까지의 시간(TTFT)과 출력 토큰당 시간을 측정합니다.
- **마지막 변경으로 상황이 더 좋아졌습니까, 아니면 나빠졌습니까?** 변경 후 동일한 벤치마크를 다시 실행하고 결과를 비교합니다.
- **내 배포가 어느 정도의 부하를 감당할 수 있습니까?** 부하 스윕을 실행하여 지연 시간 목표 내에서 유지되는 최대 동시성을 찾습니다.

## 전제 조건 {#prerequisites}

- vLLM, SGLang, TensorRT-LLM 또는 NVIDIA Dynamo와 같이 OpenAI 채팅 완성 API를 서비스하는 추론 엔드포인트.
- GPU 벤치마크 권한이 있는 Datadog 역할:
  - `gpu_benchmarks_read` 벤치마크, 실행 및 스윕을 보기 위함.
  - `gpu_benchmarks_write` 벤치마크를 생성, 편집, 삭제하고 엔드포인트를 테스트하기 위함.
  - `gpu_benchmarks_run` 엔드포인트로 부하를 보내는 실행 및 스윕을 시작하고 취소하기 위함.

## 실행 위치 {#where-runs-execute}

각 벤치마크에는 트래픽의 출처를 지정하는 위치가 있습니다.

Datadog에서 실행 
: Datadog은 자체 인프라에서 트래픽을 전송합니다. 엔드포인트는 공용 HTTPS를 통해 연결할 수 있어야 합니다. 호스팅된 엔드포인트와 공용 게이트웨이에는 이 위치를 사용합니다.

Kubernetes 클러스터 내 실행
: Datadog은 Datadog Cluster Agent의 Private Action Runner를 통해 각 실행에 대해 클러스터 내에 Kubernetes 작업을 생성합니다. 이 작업은 내부 서비스를 포함하여 클러스터가 도달할 수 있는 모든 엔드포인트에 연결할 수 있습니다. [Kubernetes 클러스터에서 벤치마크 실행](#run-benchmarks-in-your-kubernetes-cluster)을 참조하세요.

## 벤치마크 생성 {#create-a-benchmark}

벤치마크는 엔드포인트, 실행 위치 및 전송되는 트래픽을 정의합니다. 엔드포인트만 필수 항목입니다.

### 엔드포인트 {#endpoint}

- **URL** 및 **Model**: 엔드포인트의 기본 URL과 요청에 전송되는 모델 이름입니다.
- **Streaming**: 요청이 응답을 스트리밍하는지 여부입니다. 출력 토큰당 시간은 스트리밍된 응답에 대해서만 측정됩니다.
- **Custom headers**(선택 사항): `Authorization` 헤더와 같이 모든 요청과 함께 전송되는 최대 20개의 헤더입니다. 헤더 값은 암호화되며 다시 표시되지 않습니다. 사용자 지정 헤더는 Datadog에서 시작한 실행에서만 사용할 수 있습니다.

저장하기 전에 **Test connection**을 사용하여 엔드포인트로 짧은 요청을 하나 보냅니다. 테스트는 HTTP 상태, 첫 번째 토큰까지의 시간, 총 지연 시간, 출력 토큰 수, 응답 스트리밍 여부, `/v1/models`에 모델이 나열되는지 여부를 보고합니다. 테스트 요청은 Datadog에서 전송되므로 클러스터 내부에서만 연결할 수 있는 엔드포인트에는 도달할 수 없습니다.

### 부하 및 프롬프트 {#load-and-prompts}

실행 시 합성 프롬프트를 전송합니다.

| 설정 | 설명 | 값 |
| --- | --- | --- |
| 동시성 | 한 번에 진행 중인 요청 수입니다. | 1 ~ 1,024 |
| 요청 | 측정된 요청 수입니다. 대화의 모든 턴이 계산됩니다. | 1 ~ 10,000 |
| 웜업 요청 | 측정 전에 별도의 동시성 설정으로 전송되는 요청입니다. | 0 ~ 1,000 |
| 입력 및 출력 토큰 | 평균 및 표준 편차로 나타낸 턴당 토큰 수입니다. | 최대 1,000,000 |
| 대화 | 생성되어 순환되는 합성 대화의 수입니다. | 1 ~ 10,000 |
| 턴 | 평균 및 표준 편차로 나타낸 대화당 요청 수입니다. 이후 턴에서는 대화 기록을 다시 전송합니다. | 1 ~ 50 |
| 무작위 시드 | 선택 사항입니다. 동일한 시드로 실행하면 동일한 프롬프트가 전송되므로 실행 결과를 더 쉽게 비교할 수 있습니다. | 정수 |

Datadog에서 실행하는 경우 **AgentX** 시나리오([SemiAnalysis](https://inferencex.semianalysis.com/infx/agentx)에서 게시한 코딩 에이전트 추적)를 대신 재생할 수 있으며, 최대 128개의 동시 세션과 15~60분의 프로파일링 단계를 지원합니다.

벤치마크의 최대 지속 시간(최대 24시간)보다 길게 지속되는 실행은 중지됩니다.

### 목표값 {#targets}

선택적으로 첫 번째 토큰까지의 시간과 출력 토큰당 시간에 대한 지연 시간 목표값을 설정합니다. 각 실행은 모든 목표값을 충족한 요청의 비율을 보고합니다. 목표값을 충족하지 못해도 실행이 실패 처리되지는 않습니다.

### 모델 배포 {#model-deployment}

선택적으로 벤치마크를 GPU 모니터링이 이미 추적 중인 모델 배포에 연결합니다. 그러면 실행이 배포 페이지에 나타나며, 각 실행은 실행 시작 시점과 종료 시점에 배포가 어떻게 구성되었는지(추론 엔진 및 버전, 복제본, GPU, 병렬 처리 및 엔진 설정)를 기록합니다. [추론 페이지][1]의 배포에서 시작할 수도 있습니다.

## 벤치마크 실행 및 결과 읽기 {#run-a-benchmark-and-read-the-results}

벤치마크에서 실행을 시작합니다. 실행은 비동기식으로 수행되며, 벤치마크는 한 번에 하나의 실행 또는 스윕을 실행합니다. 진행 중인 실행을 취소할 수 있습니다.

실행 상태는 진행 중일 때 `queued`, `applying`, `running` 또는 `collecting`이며, 완료되면 `completed`, `cancelled`, `failed`, `invalid` 또는 `timeout`입니다. 실패, 유효하지 않음 또는 시간 초과된 실행에는 그 이유가 포함됩니다.

완료된 실행은 다음을 보고합니다.

- **첫 번째 토큰까지의 시간**(TTFT): p50, p90 및 p99(밀리초 단위).
- **출력 토큰당 시간**(토큰 간 지연 시간): p50, p90 및 p99(밀리초 단위).
- **처리량**: 초당 출력 토큰 수, 총 토큰 수, 요청 수.
- **목표를 충족한 요청**: 벤치마크에 목표가 설정된 경우 모든 목표를 충족한 요청의 비율입니다.

각 실행은 시작될 당시의 벤치마크 정의를 기록합니다. 엔드포인트, 위치 또는 부하를 편집하면 새로운 정의 버전이 생성되므로 어떤 실행이 직접 비교 가능한지 알 수 있습니다.

## 부하 스윕 실행 {#run-a-load-sweep}

부하 스윕은 여러 동시성 수준에서 벤치마크를 차례로 실행합니다.

검색
: 목표를 충족한 요청의 비율이 임계값(기본값 95%)을 초과하는 상태로 유지되는 가장 높은 동시성 수준을 찾습니다. 검색에는 목표가 필요합니다.

곡선
: 지연 시간과 처리량이 부하에 따라 어떻게 변하는지 보여주기 위해 나열된 모든 동시성 수준(최대 16개 수준)을 실행합니다.

스윕의 동시성은 최대 1,024이며, AgentX 시나리오에서는 최대 128입니다. 스윕의 각 단계는 개별적으로 열 수 있는 실행입니다.

## Kubernetes 클러스터에서 벤치마크 실행 {#run-benchmarks-in-your-kubernetes-cluster}

클러스터 내 실행은 `datadog-gpu-benchmark` 네임스페이스에서 Kubernetes Job으로 수행됩니다. Datadog은 Datadog Cluster Agent의 [Private Action Runner](/actions/private_actions)를 통해 이를 생성하고 삭제합니다. 러너 포드는 GPU가 필요하지 않으며, Kubernetes API를 호출하지 않고 로그를 통해 진행 상황과 결과를 보고합니다.

### 요구 사항 {#requirements}

- Datadog Cluster Agent 7.85 이상.
- GPU 노드 외부에서 실행할 작업에 필요한 CPU 용량.
- `datadog-gpu-benchmark` 네임스페이스에서 벤치마크 대상 엔드포인트로의 네트워크 액세스.
- Datadog의 퍼블릭 레지스트리 또는 미러에서 이미지 가져오기([이미지 미러 사용](#use-an-image-mirror) 참조).

### 1. Cluster Agent에서 Private Action Runner 활성화 {#1-enable-the-private-action-runner-in-the-cluster-agent}

러너를 활성화하고 벤치마크가 사용하는 작업을 허용합니다. Datadog Helm 차트를 사용하여 values에 다음을 추가합니다.

```yaml
clusterAgent:
  privateActionRunner:
    enabled: true
    actionsAllowlist:
      - com.datadoghq.kubernetes.batch.createJob
      - com.datadoghq.kubernetes.batch.getJob
      - com.datadoghq.kubernetes.batch.deleteJob
      - com.datadoghq.kubernetes.core.listPod
      - com.datadoghq.kubernetes.core.getPodLogs
      - com.datadoghq.kubernetes.core.getConfigMap
```

### 2. datadog-gpu-benchmark 차트 설치 {#2-install-the-datadog-gpu-benchmark-chart}

`datadog-gpu-benchmark` Helm 차트는 Cluster Agent의 ServiceAccount에 `datadog-gpu-benchmark` 네임스페이스 내의 벤치마크 Job만 관리할 권한을 부여하며, 네임스페이스 밖에서는 관리할 권한을 부여하지 않습니다. 또한 권한과 토큰이 없는 러너 포드의 ServiceAccount를 생성합니다.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-gpu-benchmark datadog/datadog-gpu-benchmark \
  --namespace datadog-gpu-benchmark --create-namespace \
  --set clusterAgent.namespace=<CLUSTER_AGENT_NAMESPACE> \
  --set clusterAgent.serviceAccount=<CLUSTER_AGENT_SERVICE_ACCOUNT>
```

Cluster Agent의 ServiceAccount는 Datadog Helm 차트로 Agent를 설치할 때 `<RELEASE_NAME>-cluster-agent`이며, Datadog Operator를 사용할 때는 `<DATADOGAGENT_NAME>-cluster-agent`입니다. 이를 찾으려면 `kubectl get serviceaccounts --all-namespaces | grep cluster-agent`을 실행하세요.

차트는 Datadog이 Job을 생성하는 `datadog-gpu-benchmark` 네임스페이스에 설치되어야 합니다. 러너 포드는 루트가 아닌 사용자로 실행되며, 기능이 없고 루트 파일 시스템이 읽기 전용이므로 네임스페이스에서 `restricted` 포드 Security 표준을 적용할 수 있습니다.

```shell
kubectl label namespace datadog-gpu-benchmark pod-security.kubernetes.io/enforce=restricted
```

### 3. 러너 포드 배치 {#3-place-the-runner-pods}

러너 포드가 GPU 노드에서 실행되거나 추론 워크로드와 함께 실행되지 않도록 하려면 차트의 values에 `podOverrides`을 설정하세요. 예를 들어, 테인트된 CPU 노드 풀에서 실행하려면 다음과 같이 합니다.

```yaml
podOverrides:
  nodeSelector:
    node-pool: cpu
  tolerations:
    - key: dedicated
      operator: Equal
      value: benchmarks
      effect: NoSchedule
```

### 이미지 미러 사용 {#use-an-image-mirror}

클러스터가 Datadog의 퍼블릭 레지스트리에서 이미지를 가져올 수 없는 경우, 벤치마크 이미지(`gpu-benchmark`)를 미러링하고 `podOverrides.imageRepository`을 태그나 다이제스트 없이 미러의 리포지토리로 설정하세요. Datadog은 다이제스트로 이미지를 고정하므로 미러에는 해당 이미지가 정확히 있어야 합니다. 레지스트리에 자격 증명이 필요한 경우 `podOverrides.imagePullSecrets`을 설정하세요.

### 클러스터에서 실행되는 벤치마크 생성 {#create-a-benchmark-that-runs-in-your-cluster}

벤치마크를 생성할 때 위치로 클러스터를 선택하세요. 그러면 엔드포인트는 클러스터 내의 `http://` 서비스를 포함한 내부 URL이 될 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/gpu_monitoring/inference