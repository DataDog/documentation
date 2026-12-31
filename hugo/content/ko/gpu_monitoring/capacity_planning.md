---
description: 팀 및 대기열별로 GPU 할당량 사용량을 추적하고, 수요가 할당량을 초과하는 GPU 유형을 찾아 워크로드가 보류되거나 퇴출되는
  이유를 파악합니다.
further_reading:
- link: /gpu_monitoring/setup
  tag: 설명서
  text: Set up GPU Monitoring
- link: /gpu_monitoring/explorer
  tag: 설명서
  text: GPU Monitoring Explorer로 GPU 플릿 분석
- link: /gpu_monitoring
  tag: 설명서
  text: GPU Monitoring 기능에 대해 자세히 알아보기
title: GPU Monitoring을 활용한 GPU 용량 계획
---
{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
GPU Monitoring의 Capacity Planning은 얼리 액세스 미리 보기로 제공되고 있습니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## 개요 {#overview}

많은 팀이 고가의 GPU 풀을 공유할 때, 어떤 팀이 장치를 충분히 활용하지 못하고 있는지 파악하기 어렵습니다. 또한 리소스 경합을 탐지하고 작업이 보류 상태에 머무는 이유를 파악하기도 어렵습니다. GPU Monitoring의 Capacity Planning 페이지에서는 플랫폼 팀과 워크로드 소유자가 대기열 전반의 GPU 프로비저닝 현황을 하나의 공통 보기에서 확인할 수 있습니다. 수동 필터링이나 쿼리가 필요하지 않습니다. 이를 사용하여 워크로드를 안정적으로 실행하고 GPU 플릿의 활용도를 높이세요.

Capacity Planning 페이지에서는 다음과 같은 질문에 대한 답을 확인할 수 있습니다.

- **어떤 팀이나 프로젝트가 할당량을 초과하여 사용하거나 할당량보다 적게 사용하고 있습니까?** 사용되지 않는 할당량을 찾고 조직 전체에 컴퓨팅 리소스를 공정하게 재할당하세요.
- **어떤 GPU 유형에서 수요가 할당량을 초과합니까?** 수요가 할당량을 초과하는 지점을 파악하여 용량을 추가할 수 있습니다.
- **워크로드의 현재 상태는 무엇입니까?** 각 워크로드가 승인되었는지, 보류 중인지, 퇴출되었는지 여부와 사용하는 GPU 수를 확인하세요.
- **워크로드가 지연되거나 퇴출되는 이유는 무엇입니까?** 보류 중이거나 선점된 워크로드를 해당 대기열의 할당량 및 리소스 경합과 연결하여 분석하세요.

{{< img src="gpu_monitoring/capacity-planning-page-3.png" alt="워크로드 목록 위에 GPU 할당량, 할당되었으나 유휴 상태인 GPU, 선점, 플릿 커버리지 및 포화도 그래프가 표시된 GPU Monitoring의 Capacity Planning 페이지" style="width:100%;" >}}

## 전제 조건 {#prerequisites}

Capacity Planning 페이지를 사용하려면 다음 조건을 충족해야 합니다.
- [GPU Monitoring이 활성화되어 있어야 합니다][1].
- Datadog Agent 및 Cluster Agent 7.84.1 이상 버전을 실행 중입니다. 업그레이드하려면 [Fleet Automation을 사용하여 Agent 업그레이드][2]를 참조하세요.
- GPU 워크로드가 Kubernetes에서 실행되며 Kueue에 의해 관리됩니다.

## Setup {#setup}

Capacity Planning 페이지는 다음 두 가지 데이터 소스를 결합합니다.

- **Kueue 메트릭**(각 ClusterQueue에 대한 GPU 할당량 및 사용량 등). Kueue 통합은 이러한 메트릭을 수집합니다.
- **Kueue 메타데이터로 태그 지정된 GPU Monitoring 메트릭**(각 GPU가 할당된 Kueue 워크로드 및 리소스 플레이버 등). Cluster Agent는 이 메타데이터를 수집합니다.

두 가지 데이터를 모두 수집하려면 다음 단계를 완료합니다.

### Kueue 메트릭 수집 {#collect-kueue-metrics}

1. Kueue 구성에서 `metrics.enableClusterQueueResources: true` 항목을 설정하고 Kueue 컨트롤러 관리자를 다시 시작하세요. Kueue는 이 설정이 활성화된 경우에만 `kueue.cluster_queue.nominal_quota.gpu` 및 `kueue.cluster_queue.resource_usage.gpu` 등의 ClusterQueue 할당량 및 사용량 메트릭을 보고합니다. Capacity Planning 그래프를 보려면 이러한 메트릭이 필요합니다.
2. [Kueue 통합][3]을 설치하고 Kueue 체크를 클러스터 체크로 구성합니다. 자세한 내용은 [Kueue 통합 문서][4]를 참조하세요.
3. 계속하기 전에 Kueue 체크가 할당된 Agent에서 성공적으로 실행되고 할당량 및 사용량 메트릭을 보고하는지 확인합니다. 검색, 디스패치 및 Agent 상태 확인 단계는 [클러스터 및 엔드포인트 체크 문제 해결][7]을 참조하세요.

### Cluster Agent에서 Kueue 메타데이터 수집 {#collect-kueue-metadata-in-the-cluster-agent}

Cluster Agent는 Kueue ClusterQueue, LocalQueue, ResourceFlavor 및 Workload 리소스를 읽습니다. GPU 메트릭에 각 GPU가 할당된 Kueue 워크로드, 큐 및 리소스 플레이버를 태그합니다. 이 메타데이터를 수집하려면 Cluster Agent에 Kueue 리소스에 대한 읽기 권한을 부여한 다음 Kueue 메타데이터 수집을 활성화합니다.

#### Cluster Agent에 Kueue 리소스에 대한 액세스 권한 부여 {#grant-the-cluster-agent-access-to-kueue-resources}

1. Cluster Agent 서비스 계정의 이름을 찾습니다. Cluster Agent 배포 이름은 `-cluster-agent`로 끝납니다.

   ```shell
   kubectl get deployments -n <DATADOG_NAMESPACE> -o custom-columns=NAME:.metadata.name,SERVICE_ACCOUNT:.spec.template.spec.serviceAccountName
   ```

2. 다음 내용으로 `datadog-cluster-agent-kueue-rbac.yaml` 파일을 생성합니다. 이전 단계의 서비스 계정 이름으로 `<CLUSTER_AGENT_SERVICE_ACCOUNT>` 값을 바꾸고, Datadog Agent가 설치된 네임스페이스로 `<DATADOG_NAMESPACE>` 값을 바꿉니다.

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-cluster-agent-kueue
   rules:
     - apiGroups:
         - kueue.x-k8s.io
       resources:
         - clusterqueues
         - localqueues
         - resourceflavors
         - workloads
       verbs:
         - list
         - watch
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-cluster-agent-kueue
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-cluster-agent-kueue
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

3. 파일을 적용합니다.

   ```shell
   kubectl apply -f datadog-cluster-agent-kueue-rbac.yaml
   ```

#### Kueue 메타데이터 수집 활성화 {#enable-kueue-metadata-collection}

이 예제에서는 이에 해당하는 `DD_CLUSTER_AGENT_KUEUE_ENABLED` 환경 변수를 통해 `cluster_agent.kueue.enabled` 설정을 활성화합니다.

Cluster Agent 관리 방식에 맞는 탭을 선택합니다. 기존 구성의 다른 설정은 유지하면서 예제를 병합합니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. `DatadogAgent` 리소스에서 Cluster Agent의 `DD_CLUSTER_AGENT_KUEUE_ENABLED` 환경 변수를 설정합니다.

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     override:
       clusterAgent:
         env:
           - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
             value: "true"
   ```

2. 수정 사항을 적용합니다. Datadog Operator가 새 구성으로 Cluster Agent를 재배포합니다.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f datadog-agent.yaml
   ```

{{% /tab %}}
{{% tab "Helm" %}}

1. `datadog-values.yaml` 파일에서 Cluster Agent의 `DD_CLUSTER_AGENT_KUEUE_ENABLED` 환경 변수를 설정합니다.

   ```yaml
   clusterAgent:
     env:
       - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
         value: "true"
   ```

2. Helm 릴리스를 업그레이드합니다. Helm이 새 구성으로 Cluster Agent를 재배포합니다.

   ```shell
   helm upgrade -n <DATADOG_NAMESPACE> -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
   ```

{{% /tab %}}
{{% tab "Kubernetes 매니페스트" %}}

1. 기존 Cluster Agent Deployment 매니페스트의 `spec.template.spec.containers` 아래에 있는 Cluster Agent 컨테이너의 `env` 목록에 다음 항목을 추가합니다.

   ```yaml
   - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
     value: "true"
   ```

2. 업데이트된 매니페스트를 적용합니다. `cluster-agent-deployment.yaml` 자리에 매니페스트 파일 이름을 입력합니다. Kubernetes가 업데이트된 Cluster Agent 파드를 롤아웃합니다.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f cluster-agent-deployment.yaml
   ```

{{% /tab %}}
{{< /tabs >}}

### 설정 검증 {#verify-the-setup}

Kueue 관리 워크로드가 GPU에서 실행되기 시작한 후:

1. [Metrics Explorer][6]에서 구성한 클러스터 및 ClusterQueue에 대해 `kube_cluster_name` 및 `kueue_cluster_queue` 값을 기준으로 필터링합니다. `kueue.cluster_queue.nominal_quota.gpu` 및 `kueue.cluster_queue.resource_usage.gpu` 메트릭을 쿼리합니다. 두 메트릭 중 하나라도 데이터가 없으면 Kueue 체크 구성과 `metrics.enableClusterQueueResources` 설정을 확인합니다.
2. 동일한 필터를 사용하여 `gpu.gr_engine_active` 메트릭을 `kueue_workload` 및 `kueue_resource_flavor` 기준으로 그룹화하여 쿼리합니다. 실행 중인 워크로드와 해당 리소스 플레이버가 나타나는지 확인합니다. 둘 중 하나라도 누락된 경우 Kueue 메타데이터 수집이 활성화되어 있는지 확인합니다. 또한 `kueue.x-k8s.io` 리소스에 대한 권한 오류가 있는지 Cluster Agent 로그를 검사합니다.
3. [Capacity Planning 페이지][5]를 열고 동일한 클러스터 및 ClusterQueue로 필터링합니다. 큐와 실행 중인 워크로드가 나타나는지 확인합니다.

## Capacity Planning 페이지 살펴보기 {#explore-the-capacity-planning-page}

시작하려면 GPU Monitoring의 [Capacity Planning 페이지][5]로 이동합니다.

### 팀 및 대기열별 필터링 {#filter-by-team-and-queue}

페이지 상단의 필터를 사용하여 보기 범위를 지정합니다. {{< ui >}}Team{{< /ui >}}, {{< ui >}}Cluster Name{{< /ui >}}, {{< ui >}}Cluster Queue{{< /ui >}}, {{< ui >}}Resource Flavor{{< /ui >}}, {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Datacenter{{< /ui >}} 및 {{< ui >}}Environment{{< /ui >}}별로 필터링할 수 있습니다. 필터링된 보기를 저장하면 나중에 다시 확인할 수 있습니다.

### 할당량 및 사용률 {#quota-and-utilization}

페이지 상단의 그래프는 전체 플릿에서 GPU 할당량이 어떻게 사용되는지 보여줍니다.

| 그래프 | 설명 |
|-------|-------------|
| GPU Quota Unallocated - Count | ClusterQueue별로 그룹화된, 할당량에 포함되지만 사용되지 않는 GPU 수 |
| GPU Quota Unallocated - Percent | ClusterQueue별로 그룹화된, 사용되지 않는 GPU 할당량의 비율 |
| Idle Allocated GPUs | ClusterQueue별로 그룹화된, 할당되었지만 엔진 작업을 수행하지 않는 GPU 수 |
| Preemption Rate | ClusterQueue별로 그룹화된, 승인된 워크로드당 선점으로 퇴출된 워크로드 수 |
| Fleet GPU Coverage | 전체 플릿에서 할당된 GPU 할당량을 활성, 유휴 및 미귀속 장치로 구분한 현황 |
| Saturation - GPUs Over Quota | 명목 할당량을 초과하여 사용한 GPU 수를 기준으로 순위가 매겨진 ClusterQueue 및 ResourceFlavor 쌍 |

미할당 할당량이 많거나 할당된 GPU 중 유휴 상태인 GPU가 많은 대기열은 재할당 대상이 될 수 있습니다. 지속적으로 할당량을 초과하거나 선점률이 높은 대기열에는 추가 용량이 필요할 수 있습니다.

### 대기열 및 워크로드 {#queues-and-workloads}

페이지 하단의 표에는 두 개의 탭이 있습니다.

- {{< ui >}}Queues{{< /ui >}}: 각 대기열의 할당량과 사용량을 나열합니다.
- {{< ui >}}Workloads{{< /ui >}}: 각 워크로드의 팀, 클러스터, ClusterQueue, ResourceFlavor별 GPU 사용량 및 {{< ui >}}Admitted{{< /ui >}}와 같은 최신 상태를 나열합니다.

{{< ui >}}Workloads{{< /ui >}} 탭을 사용하여 워크로드의 현재 상태를 확인하고 보류 중이거나 퇴출된 워크로드를 조사합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/gpu_monitoring/setup
[2]: /ko/agent/guide/upgrade_agent_fleet_automation/
[3]: https://app.datadoghq.com/integrations?search=kueue
[4]: /ko/integrations/kueue/
[5]: https://app.datadoghq.com/gpu-monitoring?mConfigure=false&mPage=capacity-planning
[6]: /ko/metrics/explorer/
[7]: /ko/containers/troubleshooting/cluster-and-endpoint-checks/