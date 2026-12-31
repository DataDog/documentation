---
further_reading:
- link: /gpu_monitoring/setup
  tag: 설명서
  text: Set up GPU Monitoring
- link: https://www.datadoghq.com/blog/datadog-gpu-monitoring/
  tag: 블로그
  text: Optimize and troubleshoot AI infrastructure with Datadog GPU Monitoring
- link: https://www.datadoghq.com/blog/monitor-tas-and-gang-scheduling-for-ai-training-in-kubernetes/
  tag: 블로그
  text: Monitor TAS and gang scheduling for AI training in Kubernetes
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: 블로그
  text: Kubernetes DRA가 GPU 활용도를 높이고 비용을 절감하는 방법
- link: https://www.datadoghq.com/architecture/gpu-monitoring/
  tag: 아키텍처 센터
  text: GPU Monitoring Reference Architecture
title: GPU Monitoring
---
## 개요 {#overview}
Datadog의 [GPU Monitoring][1]을 사용하면 GPU 플릿과 그 위에서 실행되는 AI 워크로드의 성능, 상태, 비용을 한곳에서 파악하고 최적화할 수 있습니다. GPU Monitoring을 통해 다음을 수행할 수 있습니다.

- 클라우드, 온프레미스, 네오클라우드 제공업체 전반에서 통합된 플릿 단위의 GPU 가시성을 확보하세요.
- 팀, 서비스, 클러스터 등을 기준으로 GPU 비효율성과 낭비되는 지출의 주요 원인을 파악하세요.
- GPU에서 실행되는 AI 학습 및 추론 워크로드의 처리량과 성능을 개선하세요.
- 유휴 장치 및 좀비 프로세스와 같은 최적화 기회를 찾아 낭비되는 비용을 절감하세요.

GPU Monitoring은 주요 클라우드 제공업체(AWS, GCP, Azure, Oracle Cloud), 온프레미스 또는 CoreWeave 및 Lambda Labs와 같은 GPU-as-a-Service 플랫폼을 통해 배포된 플릿을 지원합니다. NVIDIA의 DCGM과 같은 개별 공급업체 도구를 수동으로 설정할 필요가 없습니다.

You can access insights into your GPU fleet by deploying the Datadog Agent on your GPU-accelerated hosts. For setup instructions, see [Set up GPU Monitoring][2].

## 주요 기능 {#key-capabilities}

### 자신 있게 용량 계획 수립 {#capacity-plan-with-confidence}

{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
[Capacity Planning](/gpu_monitoring/capacity_planning)은 GPU Monitoring에서 Early Access Preview로 제공됩니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

하이퍼스케일러, 온프레미스, 네오클라우드 제공업체 전반에 걸쳐 전체 플릿의 규모와 비용을 확인하세요.

{{< img src="gpu_monitoring/funnel-3.png" alt="Funnel visualization titled 'Your GPU fleet at a glance.' Displays total, active, and effective devices. Highlights underutilized GPU cores and idle devices." style="width:100%;" >}}

- GPU 사용량과 할당량을 팀, 서비스 또는 태그에 귀속시켜 팀 간에 용량을 더 공정하게 배분하고 용량 부족과 비효율성을 구분하세요.
- 리소스 경합을 식별하고 각 GPU 유형에 대한 수요를 예측하여 조달 주기를 단축하고 비용을 더 예측 가능하게 만드세요.
- 워크로드가 지연되거나 제거되는 원인을 진단하세요.

{{< img src="gpu_monitoring/device_allocation.png" alt="Charts to help visualize GPU allocation. A line graph titled 'Device Allocation Over Time', plotting counts of total/allocated/active devices, including a 4-week future forecast. A donut chart titled 'Cloud Provider Instance Breakdown', displaying prevalence of cloud provider instances across the fleet. A 'Device Type Breakdown' displaying allocated/total for various GPU devices." style="width:100%;" >}}

### AI 워크로드 처리량 극대화 {#maximize-ai-workload-throughput}

{{< callout btn_hidden="true" >}}
GPU Monitoring의 [Training](/gpu_monitoring/training) 및 [Inference](/gpu_monitoring/inference)는 Early Access Preview로 제공됩니다. 액세스를 요청하려면 각 페이지의 양식을 작성하세요.
{{< /callout >}}

시간에 따른 호스트, 노드 또는 포드별 GPU 리소스 및 메트릭(GPU 활용률, 전력, 메모리 포함) 추세를 분석하여 장치가 모델 및 애플리케이션 성능에 미치는 영향을 파악하세요.

- 사일로화된 도구를 오가는 대신 플랫폼 팀과 ML 팀이 공유하는 컨텍스트를 활용해 중단된 워크로드의 문제를 해결하세요.
- 워크로드 속도 저하가 비정상적인 하드웨어, 통신 병목 현상, 메모리 대역폭 제한 또는 스케줄링 문제로 인해 발생하는지 확인하세요.
- 가볍고 지속적인 추적을 통해 학습 및 추론 워크로드의 병목 현상을 감지하세요.
- 처리량을 가장 크게 개선할 수 있는 최적화 권장 사항을 확인하세요.

{{< img src="gpu_monitoring/training-page.png" alt="실행 인사이트, 시간 경과에 따른 실행 막대 그래프, 학습 실행 목록을 보여주는 GPU Monitoring Training 페이지입니다." style="width:100%;" >}}

{{< img src="gpu_monitoring/inference-page3.png" alt="모델 배포의 첫 토큰 생성 시간과 출력 토큰 등의 주요 메트릭을 보여주는 GPU Monitoring Inference 페이지입니다." style="width:100%;" >}}

### 추론 엔드포인트 벤치마크 {#benchmark-your-inference-endpoints}

[Benchmarks](/gpu_monitoring/benchmarks)를 사용하여 Datadog 또는 Kubernetes 클러스터 내부에서 OpenAI 호환 추론 엔드포인트로 제어된 부하를 보내고 사용자가 경험하는 첫 토큰 생성 시간, 출력 토큰당 시간 및 처리량을 측정하세요.

- 각 실행을 이전 실행과 비교하여 모델 서버, 설정 또는 GPU의 변경 사항이 성능을 개선했는지 악화시켰는지 확인하세요.
- 각 실행을 해당 실행을 처리한 배포의 GPU 및 추론 서버 메트릭과 함께 확인하세요.
- 부하 스윕을 실행하여 지연 시간 목표를 충족하는 최대 동시성을 찾으세요.

### 장치 안정성 보호 {#safeguard-device-reliability}
GPU는 일반 서버보다 고장률이 높은 고가의 희소 자원입니다. GPU Monitoring은 즉시 사용할 수 있는 모니터와 선제적인 권장 사항을 제공하여 하드웨어 문제가 미션 크리티컬 워크로드에 영향을 미치기 전에 감지하고 해결할 수 있도록 돕습니다.

- 장애가 클러스터 전체로 확산되기 전에 기본 제공 알림으로 열 스로틀링을 조기에 포착하세요.
- 팀이 신속하게 대응할 수 있도록 구체적인 후속 조치 안내를 활용해 ECC 및 XID 오류를 사전에 감지하고 해결하세요.
- 장애가 연쇄적으로 발생하기 전에 비정상적인 GPU를 격리하세요.

### 낭비되는 비용 절감 {#reduce-wasted-spend}
Identify total spend on GPU infrastructure and attribute those costs to specific workloads and instances. Directly correlate GPU usage to related pods or processes.

- 총 GPU 비용과 유휴 GPU 비용을 태그 및 기간별로 분류하여 비용이 어디에 집중되어 있는지 확인하세요.
- 내부 비용 청구와 데이터 기반 할당량 관리 결정을 지원할 수 있도록 GPU 낭비가 가장 많은 팀 등 GPU 비용 낭비와 비효율성의 주요 원인을 파악하세요.
- 팀에 GPU 사용량과 비용에 대한 명확한 보고서를 제공하여 비용 최적화를 일상 업무의 일부로 만드세요.

{{< img src="gpu_monitoring/cost-and-utilization2.jpg" alt="클러스터별 GPU 시간과 예상 비용, 유휴 시간과 유휴 비용 기준 상위 클러스터를 보여주는 Cost & Utilization 페이지입니다." style="width:100%;" >}}

## 시작할 준비가 되셨나요? {#ready-to-start}

See [Set up GPU Monitoring][2] for instructions on how to set up Datadog's GPU Monitoring.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/gpu-monitoring
[2]: /ko/gpu_monitoring/setup