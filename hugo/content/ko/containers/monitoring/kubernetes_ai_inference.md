---
description: Datadog의 Kubernetes Explorer 페이지를 사용하여 Kubernetes에서 실행되는 AI 추론 워크로드를
  모니터링하세요.
further_reading:
- link: https://learn.datadoghq.com/courses/getting-started-k8s
  tag: 학습 센터
  text: Kubernetes Observability 시작하기
- link: https://www.datadoghq.com/blog/kubernetes-inference-workload-monitoring/
  tag: 블로그
  text: Datadog으로 Kubernetes 추론 워크로드 문제 해결
title: Kubernetes에서 추론 워크로드 모니터링
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-inference/"
 btn_hidden="false" header="미리 보기에 참여하세요!">}}
Inference Workloads는 Preview 상태입니다. 가입하려면 <strong>Request Access</strong>를 클릭한 후 양식을 작성합니다.
{{< /callout >}}

Kubernetes Explorer의 [Inference Workloads 보기][1]를 사용하여 Kubernetes에서 실행되는 AI 추론 워크로드를 모니터링하세요. AI 추론 보기는 엔드포인트부터 컴퓨팅까지에 대한 인사이트를 제공하여 문제 해결, 조사 및 디버깅을 간소화합니다. 이를 사용하여 관련 파드, 배포 및 기타 Kubernetes 리소스를 모니터링하세요. 배포 내에서 실패한 파드의 리소스 사양을 확인하고 노드 활동을 관련 메트릭, 로그 및 추적과 연관시킬 수도 있습니다.

Inference Workloads 보기는 다음으로 배포된 워크로드에 사용할 수 있습니다.
- Dynamo
- KubeAI
- KServe
- Ray

Inference Workloads는 Infrastructure Monitoring에 포함되어 있습니다.

## 전제 조건 {#prerequisites}

- [orchestratorExplorer 기능][2]이 활성화된 Datadog Agent v7.86.0 이상
- Cluster Agent v7.86.0 이상
- Kubernetes 리소스를 수집하려면 Datadog Agent와 Cluster Agent가 모두 실행 중이어야 합니다.

## 추론 워크로드 보기 {#view-inference-workloads}

Kubernetes Explorer에서 {{< ui >}}AI{{< /ui >}} > {{< ui >}}Inference Workloads{{< /ui >}} 순서로 선택하세요.

워크로드 목록 보기에는 실행 중인 추론 워크로드와 각 워크로드에 대한 다음 리소스 정보가 표시됩니다.

- {{< ui >}}Cluster{{< /ui >}}
- {{< ui >}}Namespace{{< /ui >}}
- {{< ui >}}Model{{< /ui >}}
- {{< ui >}}GPU Device Types{{< /ui >}}

이 열 중 하나의 값을 클릭하여 필터 옵션에 액세스하거나, 관련 정보를 보거나, 리소스의 세부 정보 패널을 확인하세요.

이 목록에는 각 워크로드의 상태 및 성능 메트릭도 표시됩니다.

- {{< ui >}}Ready{{< /ui >}}: 트래픽을 처리할 준비가 된 파드 수와 전체 파드 수
- {{< ui >}}Latency{{< /ui >}}: 프론트엔드 프로세스를 제외한 vLLM 엔진 내의 평균 종단 간 지연 시간
- {{< ui >}}Requests{{< /ui >}}: 실행 중인 요청 수와 실행 중이거나 대기 중인 요청의 총수
- {{< ui >}}Error Rate{{< /ui >}}: 오류 상태인 Dynamo 프론트엔드 요청의 비율(Dynamo에서만 사용 가능)

이 열의 비정상적인 값은 조사할 잠재적 영역을 보여주기 위해 강조 표시됩니다. 감지된 이상 징후는 다음과 같습니다:

- 트래픽을 처리할 준비가 되지 않은 파드
- 엔진 포화를 나타내는 대기 중인 요청
- 1% 초과(노란색) 및 5% 초과(빨간색) 오류율

### 워크로드 세부 정보 {#workload-details}

목록에서 워크로드를 선택하여 세부 정보 패널을 확인하세요. 세부 정보 패널에는 목록 또는 지도 보기의 관련 리소스와 워크로드 구성 요소를 포함하여 워크로드에 대한 더 많은 정보가 표시됩니다. 또한 관련 메트릭, 로그 및 추적도 표시됩니다. GPU Monitoring이 활성화된 경우 {{< ui >}}View in GPU Monitoring{{< /ui >}}를 클릭하여 워크로드에 대한 더 많은 성능 및 상태 메트릭을 확인하세요. 추론 워크로드에 대한 GPU Monitoring을 설정하려면 [추론 워크로드 모니터링][3]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/explorer/inferenceWorkload
[2]: /ko/containers/monitoring/kubernetes_explorer_configuration/?tab=datadogoperator
[3]: /ko/gpu_monitoring/inference/?tab=standalonevllm