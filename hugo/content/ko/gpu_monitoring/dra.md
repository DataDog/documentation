---
description: Kubernetes 동적 리소스 할당(DRA)을 통해 할당된 GPU를 모니터링하도록 Datadog Agent 및 Cluster
  Agent를 구성합니다.
further_reading:
- link: /gpu_monitoring/setup
  tag: 설명서
  text: GPU Monitoring 설정
- link: /integrations/kubernetes_state_core/
  tag: 설명서
  text: Kubernetes 상태 메트릭 코어
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: 블로그
  text: Kubernetes DRA가 GPU 활용도를 개선하고 비용을 절감하는 방법
title: 동적 리소스 할당을 통한 GPU 모니터링 설정
---
## 개요 {#overview}

[Dynamic Resource Allocation][1](DRA)을 사용하면 NVIDIA 장치 플러그인의 개수 기반 `nvidia.com/gpu` 리소스 대신 ResourceClaims를 통해 Kubernetes가 워크로드에 GPU를 할당할 수 있습니다. GPU가 [NVIDIA DRA 드라이버][2]에 의해 할당되는 경우, [GPU 모니터링 설정][3] 외에도 이 페이지의 단계를 완료합니다.

설정 후 Datadog은 다음을 수행합니다.

- 각 장치를 보유한 포드에 GPU 메트릭을 할당하므로 DRA 노드에서 포드별 활용도, 비용 및 유휴 비용을 확인할 수 있습니다. 여기에는 DRA를 통해 할당된 MIG 인스턴스가 포함됩니다.
- Kubernetes API에서 DRA 객체(ResourceClaims, ResourceSlices 및 DeviceTaintRules)를 수집하므로 보류 중인 클레임, 할당된 장치 및 스케줄러에 알리는 장치를 추적할 수 있습니다.

## 전제 조건 {#prerequisites}

| 구성 요소 | 최소 버전 |
|---|---|
| Datadog Agent | 7.85.4 |
| Datadog Cluster Agent 및 Cluster Checks Runner | 7.85.4 |
| [Datadog Operator][4] | 1.33.0 |
| [Datadog Helm chart][5] | 3.266.0 |
| Kubernetes | 1.34 |

- GPU 노드에 GPU 모니터링이 [설정][3]되어 있습니다.
- NVIDIA DRA 드라이버가 설치되어 있으며 이 노드에서 GPU를 할당합니다.
- DRA 리소스 메트릭을 수집하기 위해 [Cluster Checks Runners][8]와 함께 [Cluster Agent][9]가 활성화되어 있습니다(2단계). Cluster Agent는 Datadog Operator 및 Helm 차트에서 기본적으로 활성화되어 있습니다.

Kubernetes 1.34 이상 버전에서는 kubelet이 기본적으로 PodResources API를 통해 DRA 할당을 보고합니다(`KubeletPodResourcesDynamicResources` 기능 게이트). kubelet 변경 사항은 필요하지 않습니다.

## 1단계: 포드에 GPU 귀속 {#step-1-attribute-gpus-to-pods}

Agent는 DRA 드라이버가 호스트의 `/var/run/cdi`에 기록하는 [CDI][6] 사양을 읽어 각 DRA 장치를 물리적 GPU와 일치시킵니다.

Datadog Operator 1.33.0 이상 또는 Datadog Helm 차트 3.266.0 이상을 사용하는 경우, GPU 모니터링을 활성화하면 이 디렉터리가 Agent 컨테이너에 마운트됩니다. 별도의 구성은 필요하지 않습니다. GKE Autopilot에서는 해당 경로가 Autopilot 워크로드 허용 목록에 없기 때문에 Datadog Operator가 이를 마운트하지 않습니다.

자체 매니페스트로 Agent를 배포하거나 이전 버전의 Datadog Operator 또는 Helm 차트를 사용하는 경우, `/var/run/cdi`에 대한 읽기 전용 `hostPath` 볼륨을 추가하고 `agent` 컨테이너의 `/host/var/run/cdi`에 마운트합니다.

Agent DaemonSet:

```yaml
spec:
  template:
    spec:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        - name: agent
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

Datadog Operator(`DatadogAgent` 재정의, 여기서 `containers`는 컨테이너 이름을 키로 하는 맵):

```yaml
spec:
  override:
    nodeAgent:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        agent:
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

<div class="alert alert-info">접근 권한이 없으면 <code>/var/run/cdi</code>, Agent는 DRA 장치 이름으로 전체 GPU를 일치시키는 방식으로 대체합니다(<code>gpu-0</code>, <code>gpu-1</code>, ...). 이 모드에서는 DRA를 통해 할당된 MIG 인스턴스가 포드에 귀속되지 않습니다.</div>

## 2단계: DRA 리소스 메트릭 수집 {#step-2-collect-dra-resource-metrics}

[`kubernetes_state_core`][7] 체크는 ResourceClaims, ResourceSlices 및 DeviceTaintRules를 수집할 수 있습니다. 이 수집기들은 기본적으로 활성화되어 있지 않습니다.

DRA 수집을 활성화하려면 기존 수집기 외에 DRA 수집기를 두 번째 체크 인스턴스로 추가합니다. [Cluster Checks Runners][8]에서 체크를 실행합니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Cluster Checks Runner를 활성화하고 `features.kubeStateMetricsCore.conf.configData`을 사용하여 구성을 추가합니다. Datadog Operator는 사용자 지정 `configData`에 클러스터 체크 설정을 추가하지 않으므로 `cluster_check: true` 및 `skip_leader_election: true`가 필요합니다.

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    clusterChecks:
      enabled: true
      useClusterChecksRunners: true
    kubeStateMetricsCore:
      enabled: true
      conf:
        configData: |-
          cluster_check: true
          init_config:
          instances:
            - skip_leader_election: true  # Existing collectors
            - skip_leader_election: true
              collectors:
                - resourceclaims
                - resourceslices
                - devicetaintrules
              # Optional: only count claims that request these DeviceClasses.
              # dra_device_classes:
              #   - gpu.nvidia.com
```

Datadog Operator 1.33.0 이상 버전에서는 Cluster Checks Runner가 7.85.0 이상일 때 Datadog Operator가 Cluster Checks Runner에 `resourceclaims`, `resourceslices` 및 `devicetaintrules`에 대한 `list` 및 `watch` 권한을 부여합니다.

{{% /tab %}}
{{% tab "Helm" %}}

Cluster Checks Runner를 활성화하고 `clusterAgent.confd` 아래에 `kubernetes_state_core.yaml` 파일을 추가합니다. 이 파일은 차트의 기본 `kubernetes_state_core` 구성보다 우선하므로 `cluster_check: true` 및 `skip_leader_election: true`가 필요합니다.

```yaml
datadog:
  kubeStateMetricsCore:
    useClusterCheckRunners: true
clusterChecksRunner:
  enabled: true
  image:
    tag: 7.85.4
clusterAgent:
  confd:
    kubernetes_state_core.yaml: |-
      cluster_check: true
      init_config:
      instances:
        - skip_leader_election: true  # Existing collectors
        - skip_leader_election: true
          collectors:
            - resourceclaims
            - resourceslices
            - devicetaintrules
          # Optional: only count claims that request these DeviceClasses.
          # dra_device_classes:
          #   - gpu.nvidia.com
```

Datadog Helm 차트 3.266.0 이상에서는 Cluster Checks Runner가 7.85.0 이상일 때 차트가 Cluster Checks Runner에 `resourceclaims`, `resourceslices`, `devicetaintrules`에 대한 `list` 및 `watch` 권한을 부여합니다. 차트는 수집기를 추가하지 않습니다. `clusterChecksRunner.image.tag`을 명시적으로 설정합니다. 차트의 기본 러너 이미지가 7.85.0보다 이전 버전일 수 있으며, 이 경우 두 번째 인스턴스가 `resource devicetaintrules does not exist`와 함께 실패합니다.

{{% /tab %}}
{{% tab "수동(RBAC)" %}}

RBAC를 직접 관리하는 경우 Cluster Checks Runner 서비스 계정에 DRA 리소스에 대한 `list` 및 `watch` 권한을 부여한 다음 다른 탭에 표시된 대로 `kubernetes_state_core` 구성에 수집기를 추가합니다.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: datadog-cluster-checks-runner-dra
rules:
  - apiGroups: ["resource.k8s.io"]
    resources: ["resourceclaims", "resourceslices", "devicetaintrules"]
    verbs: ["list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: datadog-cluster-checks-runner-dra
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: datadog-cluster-checks-runner-dra
subjects:
  - kind: ServiceAccount
    name: <CLUSTER_CHECKS_RUNNER_SERVICE_ACCOUNT>
    namespace: <DATADOG_NAMESPACE>
```

{{% /tab %}}
{{< /tabs >}}

이 체크는 클러스터가 제공하는 DRA API 버전을 감지하고 클러스터가 리소스를 제공하지 않는 수집기는 건너뜁니다. DeviceTaintRules는 Kubernetes 1.37에서 안정적입니다. 이전 버전에서는 `DRADeviceTaints` 기능 게이트와 알파 API가 활성화된 경우에만 수집됩니다.

나열된 DeviceClasses를 요청하는 클레임만 계산하려면 `dra_device_classes`를 설정합니다(예: `gpu.nvidia.com`). 설정하지 않으면 클러스터의 모든 DRA 드라이버에 대한 클레임이 계산됩니다.

## 3단계: 설정 확인 {#step-3-verify-the-setup}

1. Agent가 CDI 사양을 읽을 수 있는지 확인합니다. 출력에는 DRA 드라이버의 CDI 파일이 나열되어야 합니다.

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <AGENT_POD_ON_A_GPU_NODE> -c agent -- ls /host/var/run/cdi
   ```

2. `kubernetes_state_core` 인스턴스 두 개가 오류 없이 실행되는지 확인합니다. 두 인스턴스는 서로 다른 Cluster Checks Runner로 디스패치될 수 있습니다. 각 인스턴스를 호스팅하는 러너를 찾습니다.

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_AGENT_POD> -- datadog-cluster-agent clusterchecks
   ```

   그런 다음 인스턴스를 호스팅하는 각 러너에서 상태를 확인합니다.

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_CHECKS_RUNNER_POD> -- agent status
   ```

   `kubernetes_state_core` 섹션에서 각 인스턴스는 오류 없이 `[OK]`를 보고합니다.

3. Datadog에서 데이터가 도착하는지 확인합니다.

   - **포드 귀속**: `avg:gpu.gr_engine_active{kube_cluster_name:<CLUSTER>} by {pod_name}`을 그래프로 표시합니다. DRA 할당 GPU를 보유한 포드는 해당 이름과 함께 표시됩니다.
   - **DRA 메트릭**: `sum:kubernetes_state.resourceclaim.count{kube_cluster_name:<CLUSTER>} by {state}`를 그래프로 표시합니다. 클레임은 `pending`, `allocated` 또는 `in_use`로 표시됩니다.

## MIG를 사용하는 DRA {#dra-with-mig}

DRA를 통해 할당된 MIG 인스턴스는 1단계가 완료되면 포드에 귀속됩니다. 각 MIG 인스턴스는 `gpu_mig_profile` 태그에 프로필을 보고합니다(예: `1g.18gb` 또는 `3g.71gb`). 전체 GPU는 `none`를 보고합니다.

MIG 인스턴스가 귀속되었는지 확인하려면 `avg:gpu.gr_engine_active{gpu_mig_profile:*,!gpu_mig_profile:none} by {pod_name,gpu_mig_profile}`를 그래프로 표시합니다.

## 수집된 DRA 메트릭 {#collected-dra-metrics}

| 메트릭 | 설명 | 태그 |
|---|---|---|
| `kubernetes_state.resourceclaim.count` | 상태별 ResourceClaim 수. | `kube_namespace`, `resourceclaim`, `state` (`pending`, `allocated`, `in_use`) |
| `kubernetes_state.resourceclaim.pending.age` | 대기 중인 ResourceClaim이 생성된 후 경과 시간(초). | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceclaim.devices.allocated` | ResourceClaim에 할당된 장치 수. | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceslice.devices` | ResourceSlice에 광고된 장치 수. | `resourceslice`, `driver`, `pool`, `node` |
| `kubernetes_state.resourceslice.capacity` | 용량 이름별 ResourceSlice의 광고된 용량. | `resourceslice`, `driver`, `pool`, `node`, `capacity` |
| `kubernetes_state.dra.device_taint_rule` | DRA 장치에 적용된 DeviceTaintRules. | `devicetaintrule`, `driver`, `taint_key`, `taint_effect` |

<div class="alert alert-info"><code>kubernetes_state.resourceslice.devices</code> 물리적 GPU 수가 아니라 스케줄러에 광고된 장치 수를 계산합니다. 드라이버가 전체 GPU 및 해당 MIG 프로필과 같이 동일한 GPU의 여러 대체 파티션을 광고하는 경우, 각 대체 항목이 계산됩니다.</div>

## 문제 해결 {#troubleshooting}

DRA 노드의 GPU 메트릭에 포드 태그 없음
: `/var/run/cdi`가 마운트되어 있는지(1단계), Agent 버전이 7.85.4 이상인지 확인합니다.

DRA 수집기 추가 후 `kubernetes_state_core` 검사 실패
: Cluster Checks Runner 버전이 7.85.0보다 낮습니다. 업그레이드하거나 DRA 수집기를 제거합니다.

`kubernetes_state.resourceclaim.*` 또는 `kubernetes_state.resourceslice.*` 메트릭 없음
: 클러스터가 Kubernetes 1.34 이상을 실행 중이고 Cluster Checks Runner에 DRA 리소스에 대한 `list` 및 `watch` 권한이 있는지 확인합니다. 권한이 누락된 경우 러너가 권한 오류를 기록합니다.

다른 Kubernetes State 메트릭의 소실
: 사용자 지정 `collectors` 목록이 기본 목록을 대체합니다. 누락된 기본 수집기를 목록에 다시 추가합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/
[2]: https://github.com/NVIDIA/k8s-dra-driver-gpu
[3]: /ko/gpu_monitoring/setup/
[4]: https://github.com/DataDog/datadog-operator
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[6]: https://github.com/cncf-tags/container-device-interface
[7]: /ko/integrations/kubernetes_state_core/
[8]: /ko/containers/cluster_agent/clusterchecks/#cluster-check-runners
[9]: /ko/containers/cluster_agent/