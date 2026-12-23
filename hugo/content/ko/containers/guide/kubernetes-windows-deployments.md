---
description: Datadog Operator 또는 Helm을 사용하여 Linux 및 Windows 노드가 혼합된 Kubernetes 클러스터에
  Datadog Agent를 설치하고 구성합니다.
further_reading:
- link: /containers/kubernetes/installation
  tag: 설명서
  text: Kubernetes에 Datadog Agent 설치하기
- link: /containers/datadog_operator/datadog_agent_profiles
  tag: 설명서
  text: Datadog Agent 프로필
- link: /containers/kubernetes/data_collected
  tag: 설명서
  text: 수집된 Kubernetes 데이터
- link: /containers/datadog_operator/config
  tag: 설명서
  text: Datadog Operator 구성 옵션
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: Source Code
  text: Datadog Helm 차트 - 구성 옵션
title: Windows 노드가 있는 Kubernetes에 Datadog Agent 설치
---
## 개요 {#overview}

이 페이지에서는 혼합 노드(Linux 및 Windows) Kubernetes 환경에 Datadog Agent를 설치하는 방법을 설명합니다. 기존 설정에서는 DaemonSet 하나를 사용하여 클러스터의 노드당 한 번씩 Node Agent를 배포합니다. 혼합 노드 클러스터에는 Linux 및 Windows Node Agent에 서로 다른 포드 구조가 필요하므로 두 개의 DaemonSet이 필요합니다.

이 설정에서도 클러스터 수준 모니터링을 위해 Linux 노드에 단일 Cluster Agent 배포가 필요합니다. Windows 및 Linux Node Agent 모두 이 Cluster Agent와 통신합니다. Datadog Agent 컨테이너 이미지는 다중 아키텍처 이미지이므로 동일한 이미지를 Linux 및 Windows 노드 모두에 배포할 수 있습니다. Datadog은 최적의 호환성을 위해 Linux Agent, Windows Agent 및 Cluster Agent를 동일한 버전으로 유지할 것을 권장합니다.

Windows 노드의 Agent는 인프라 모니터링, 로그 수집 및 APM을 지원합니다. 그러나 단일 단계 계측(SSI)을 사용한 APM 라이브러리 주입은 Windows 노드에서 지원되지 않습니다.

Linux 전용 클러스터에 설치하려면 [Install the Datadog Agent on Kubernetes][1]을 참조하세요.

## 설치 {#installation}

다음 설치 방법 중 하나를 선택하세요.

- [Datadog Operator][2] (권장): Kubernetes에 Datadog Agent를 배포하는 데 사용할 수 있는 Kubernetes [operator][3]입니다. 혼합 노드 설정에서 Operator는 `DatadogAgentProfiles` (DAPs)를 사용하여 각 노드 유형에 대한 리소스를 관리합니다. Operator `1.30.0` 이상이 필요합니다.
- [Helm][4]: Helm 차트에는 일부 구성 요소를 조정하는 두 개의 별도 Helm 릴리스가 필요합니다. 이 릴리스는 `targetSystem` 및 `existingClusterAgent` Helm 구성에 의존합니다.

### 전제 조건 {#prerequisites}

[Helm][4] 및 [kubectl CLI][5]가 필요합니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. **Datadog Helm 저장소 추가**

   실행:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Datadog Operator 설치**

   현재 네임스페이스에 `DatadogAgentProfiles`을 활성화하여 Datadog Operator를 설치하려면 다음 명령을 실행합니다.
   ```shell
   helm install datadog-operator datadog/datadog-operator \
     --set datadogAgentProfile.enabled=true \
     --set datadogCRDs.crds.datadogAgentProfiles=true
   ```

3. **Kubernetes Secret 생성**

   실행:
   ```shell
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - `<DATADOG_API_KEY>`를 [Datadog API 키][1]로 바꾸세요.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Helm" %}}

1. **Datadog Helm 저장소 추가**

   실행:
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Kubernetes Secret 생성**

   이 설정은 두 개의 Helm 릴리스를 사용하므로 32자 영숫자 토큰을 Secret에 저장합니다. Agent는 이 공통 토큰을 공유하여 Cluster Agent와 통신합니다.

   실행:
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal "api-key=<DATADOG_API_KEY>" \
     --from-literal "token=<32_ALPHANUMERIC_CHARACTERS>"
   ```
   - `<DATADOG_API_KEY>`를 [Datadog API 키][1]로 바꾸세요.
   - `<32_ALPHANUMERIC_CHARACTERS>`를 원하는 32자 영숫자 토큰으로 바꿉니다.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

### Agent 배포 {#deploy-the-agent}

다음 예제에서는 API 키에 대해 이전 섹션에서 생성한 `datadog-secret` Secret을 사용합니다. 예제에서 다음을 바꿉니다:

- `<CLUSTER_NAME>`를 클러스터 이름으로 바꾸거나, 생략하여 [Kubernetes 클러스터 이름 자동 감지][6]를 사용합니다.
- `<DATADOG_SITE>` 사용 중인 [Datadog 사이트][7]로. 현재 사이트는 {{< region-param key="dd_site" code="true" >}}입니다. (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator를 사용하면 `DatadogAgentProfile` 리소스를 통해 개별 노드에 대한 여러 `DaemonSet` 구성을 관리할 수 있습니다. 두 개의 파일을 관리합니다: Linux 노드용 `DatadogAgent` 기본 구성(`datadog-agent.yaml`)과 Windows 노드용 `DatadogAgentProfile`(`datadog-agent-windows.yaml`)입니다.

1. **구성 `datadog-agent.yaml`**

   다음 내용을 포함하는 `datadog-agent.yaml` 파일을 생성합니다.
   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     global:
       clusterName: <CLUSTER_NAME>
       site: <DATADOG_SITE>
       credentials:
         apiSecret:
           secretName: datadog-secret
           keyName: api-key
     override:
       clusterAgent:
         nodeSelector:
           kubernetes.io/os: linux
   ```

2. **를 사용하여 Agent 배포 `datadog-agent.yaml`**

   실행:
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

   이 명령은 Datadog Operator가 Cluster Agent, 기본 Agent 및 모든 종속성을 배포하는 데 사용하는 `DatadogAgent` 구성을 배포합니다.

3. **구성 `datadog-agent-windows.yaml`**

   다음 내용을 포함하는 `datadog-agent-windows.yaml` 파일을 생성합니다.
   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: datadog-windows
     annotations:
       agent.datadoghq.com/cluster-provider: windows
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: kubernetes.io/os
           operator: In
           values:
             - windows
     config: {}
   ```

   이 프로필은 API 키, 클러스터 이름 및 기타 전역 설정, 기능, 기본 `DatadogAgent`의 재정의와 같은 구성을 미러링합니다. 또한 이 프로필은 [Datadog Operator 클러스터 공급자][1]를 `windows`로 설정하여 이 프로필의 포드를 Windows 구문으로 배포합니다. 마지막으로, Kubernetes 노드 선호도를 사용하여 `kubernetes.io/os: windows` 노드 레이블을 기반으로 Windows 노드를 타겟팅합니다.
   
   Windows Agent 전용 재정의를 제공하려면 `config.override.nodeAgent.*` 필드를 사용하세요. 옵션 목록은 [지원되는 설정][2]을 참조하세요. 그렇지 않으면 `config`을 빈 객체(`{}`)로 두세요.

4. **프로필 배포 `datadog-agent-windows.yaml`**

   실행:
   ```shell
   kubectl apply -f datadog-agent-windows.yaml
   ```

   이 명령은 `DatadogAgentProfile` 구성을 배포하며, Datadog Operator는 이를 사용하여 이전 리소스의 노드 선호도를 업데이트하고 Windows Agent를 해당 구성으로 배포합니다.

태깅 규칙 추가 또는 로그 수집 활성화와 같이 기본 `DatadogAgent`에 변경 사항을 적용할 수 있습니다. Operator는 이러한 변경 사항을 Windows 포드에 자동으로 적용합니다. Windows 포드에만 적용되는 재정의는 `DatadogAgentProfile`에서 수행하세요.

[1]: /ko/containers/datadog_operator/providers/
[2]: /ko/containers/datadog_operator/datadog_agent_profiles/#supported-settings
{{% /tab %}}
{{% tab "Helm" %}}

Helm을 사용하면 두 개의 Helm 구성 파일과 두 개의 릴리스를 관리하게 됩니다. 다음 단계에서는 파일 이름 `datadog-values-linux.yaml` 및 `datadog-values-windows.yaml`와 릴리스 이름 `datadog-agent` 및 `datadog-windows-agent`를 사용합니다.

1. **구성 `datadog-values-linux.yaml`**

   다음 내용을 포함하는 `datadog-values-linux.yaml` 파일을 생성합니다.
   ```yaml
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>

   clusterAgent:
     tokenExistingSecret: datadog-secret
   ```

2. **Linux Agent 배포 `datadog-values-linux.yaml`**

   실행:
   ```shell
   helm install datadog-agent -f datadog-values-linux.yaml datadog/datadog
   ```

   이 명령은 Linux 노드용 Agent, Cluster Agent 및 Datadog 설정을 위한 추가 사용자 지정 리소스 정의(CRD)를 배포합니다.

3. **구성 `datadog-values-windows.yaml`**

   다음 내용을 포함하는 `datadog-values-windows.yaml` 파일을 생성합니다.
   ```yaml
   targetSystem: windows
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>
     operator:
       enabled: false
       
   existingClusterAgent:
     join: true
     serviceName: "datadog-agent-cluster-agent"
     tokenSecretName: "datadog-secret"

   datadog-instrumentation-crd:
     crds:
       datadogInstrumentations: false
   ```

   이 구성에서는 `targetSystem: windows` 값을 설정하고 `existingClusterAgent` 설정을 사용하여 Linux Helm 릴리스에서 생성된 토큰 및 서비스와 일치시킵니다. 토큰 Secret 또는 Helm 릴리스 이름이 다른 경우 이 값을 조정하세요. 또한 Windows 릴리스에서 Operator와 `DatadogInstrumentation` CRD를 비활성화합니다.

4. **를 사용하여 Windows Agent 배포`datadog-values-windows.yaml`**

   실행:
   ```shell
   helm install datadog-windows-agent -f datadog-values-windows.yaml datadog/datadog
   ```

   이 명령은 Windows 노드용 Agent를 배포하고 기존 Helm 릴리스와 연결합니다.

각 Helm 구성 파일에서 추가 변경 사항을 적용하고 해당 Helm 릴리스를 업그레이드하세요.

{{% /tab %}}
{{< /tabs >}}

#### Agent 설치 확인 {#confirm-agent-installation}

`kubectl get pods -o wide` 명령을 사용하여 각 노드에 올바른 Agent 포드가 나타나는지 확인하고 다음과 같은 출력이 표시되는지 확인하세요.

```shell
NAME                                           READY   STATUS    RESTARTS   AGE   IP               NODE
datadog-agent-48fls                            3/3     Running   0          5m    192.168.83.3     example-linux-0001
datadog-agent-9nxzl                            3/3     Running   0          5m    192.168.49.126   example-linux-0002
datadog-agent-cluster-agent-7c65cf7744-vfghx   1/1     Running   0          5m    192.168.91.210   example-linux-0001
datadog-agent-operator-85c6899c5c-mpfhr        1/1     Running   0          5m    192.168.73.108   example-linux-0002
datadog-windows-agent-5pl4c                    2/2     Running   0          4m    192.168.159.24   example-windows-0001
```

`kubectl exec <AGENT_POD> -- agent status` 명령을 실행하여 Linux 및 Windows 포드에 대한 진단 정보를 출력하세요. 출력에서 다음 사항을 확인하세요.
- `kubelet` 및 `orchestrator_pod` Collector 체크가 `[OK]`로 표시됩니다.
- `Datadog Cluster Agent`에 대한 연결이 성공했습니다.
- Forwarder `API Keys status`가 유효합니다.

Datadog의 [Containers][8] 페이지에 Agent 포드가 나타나는지 확인할 수도 있습니다.

### 제거 {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagentprofile datadog-windows
kubectl delete datadogagent datadog
helm delete datadog-operator
```

이 명령들은 Datadog Operator 설치 및 Datadog Agent 배포 시 생성된 모든 Kubernetes 리소스를 삭제합니다.
{{% /tab %}}
{{% tab "Helm" %}}
```shell
helm uninstall datadog-agent
helm uninstall datadog-windows-agent
{{% /tab %}}
{{< /tabs >}}

## Windows 배포에 대한 제한된 설정 옵션 {#limited-configuration-options-for-windows-deployments}

`DatadogAgent` 리소스만 사용하여 Windows 노드에 Agent를 배포하는 것은 지원되지 않습니다.

일부 설정 옵션은 Windows에서 사용할 수 없습니다. 다음 옵션은 지원되지 않습니다:

| 기능 | 이유 |
| ------- | ------ |
| Node Agent의 호스트 PID | Windows 컨테이너는 호스트 PID를 지원하지 않습니다. |
| Node Agent의 호스트 네트워킹 | Windows 컨테이너는 호스트 네트워킹을 지원하지 않습니다. |
| DogStatsD 및 APM용 Unix 도메인 소켓(UDS) | Windows는 Unix 소켓을 지원하지 않습니다. 대신 호스트 포트를 사용하세요. |
| 라이브 프로세스 수집 | Agent는 호스트 또는 다른 컨테이너의 프로세스에 액세스할 수 없습니다. |
| seccomp 프로필 설정, OOM Kill, Universal Service Monitoring 및 eBPF 기반 검사와 같은 System Probe 기능 | System Probe는 Windows에서 사용할 수 없습니다. |
| Admission Controller 및 라이브러리 주입(SSI) | 단일 단계 계측 및 APM Admission Controller는 Windows 파드에서 지원되지 않습니다. APM이 활성화된 Windows 파드의 경우, 트레이서를 설치하고 [TCP 또는 호스트 IP를 통해 수동으로 구성][9]하거나 [Kubernetes 서비스 기반 통신][10]을 사용하세요. |

## 수집되는 데이터 {#data-collected}

Windows 노드에서 Agent는 Kubernetes 및 컨테이너 메트릭의 하위 집합을 보고합니다. 전체 Kubernetes 메트릭 및 일반 컨테이너 메트릭 목록은 [수집된 Kubernetes 데이터][11] 및 [컨테이너 메트릭][12]을 참조하세요. Agent는 Windows 컨테이너에 대해 다음 메트릭을 보고합니다.

### 컨테이너 메트릭 {#container-metrics}

- `container.cpu.limit`
- `container.cpu.system`
- `container.cpu.usage`
- `container.cpu.user`
- `container.io.read`
- `container.io.read.operations`
- `container.io.write`
- `container.io.write.operations`
- `container.memory.commit`
- `container.memory.commit.peak`
- `container.memory.limit`
- `container.memory.usage`
- `container.memory.working_set`
- `container.net.rcvd`
- `container.net.sent`
- `container.uptime`

### Kubelet 메트릭 {#kubelet-metrics}

- `kubernetes.apiserver.certificate.expiration.count`
- `kubernetes.apiserver.certificate.expiration.sum`
- `kubernetes.containers.restarts`
- `kubernetes.containers.running`
- `kubernetes.cpu.requests`
- `kubernetes.ephemeral_storage.usage`
- `kubernetes.filesystem.usage`
- `kubernetes.filesystem.usage_pct`
- `kubernetes.go_goroutines`
- `kubernetes.go_threads`
- `kubernetes.kubelet.check`
- `kubernetes.kubelet.check.device-plugin`
- `kubernetes.kubelet.check.log`
- `kubernetes.kubelet.check.ping`
- `kubernetes.kubelet.check.syncloop`
- `kubernetes.kubelet.container.log_filesystem.used_bytes`
- `kubernetes.kubelet.containers_per_pod.count`
- `kubernetes.kubelet.containers_per_pod.sum`
- `kubernetes.kubelet.cpu_manager.pinning_errors_total`
- `kubernetes.kubelet.cpu_manager.pinning_requests_total`
- `kubernetes.kubelet.pleg.discard_events`
- `kubernetes.kubelet.pleg.last_seen`
- `kubernetes.kubelet.pleg.relist_duration.count`
- `kubernetes.kubelet.pleg.relist_duration.sum`
- `kubernetes.kubelet.pleg.relist_interval.count`
- `kubernetes.kubelet.pleg.relist_interval.sum`
- `kubernetes.kubelet.pod.start.duration.count`
- `kubernetes.kubelet.pod.start.duration.sum`
- `kubernetes.kubelet.pod.worker.duration.count`
- `kubernetes.kubelet.pod.worker.duration.sum`
- `kubernetes.kubelet.pod.worker.start.duration.count`
- `kubernetes.kubelet.pod.worker.start.duration.sum`
- `kubernetes.kubelet.runtime.errors`
- `kubernetes.kubelet.runtime.operations`
- `kubernetes.kubelet.runtime.operations.duration.count`
- `kubernetes.kubelet.runtime.operations.duration.sum`
- `kubernetes.liveness_probe.failure.total`
- `kubernetes.liveness_probe.success.total`
- `kubernetes.memory.limits`
- `kubernetes.memory.requests`
- `kubernetes.memory.working_set`
- `kubernetes.node.filesystem.usage`
- `kubernetes.node.filesystem.usage_pct`
- `kubernetes.node.image.filesystem.usage`
- `kubernetes.node.image.filesystem.usage_pct`
- `kubernetes.pod.scheduled_time_to_ready`
- `kubernetes.pod.scheduled_time_to_running`
- `kubernetes.pods.expired`
- `kubernetes.pods.running`
- `kubernetes.readiness_probe.failure.total`
- `kubernetes.readiness_probe.success.total`
- `kubernetes.rest.client.latency.count`
- `kubernetes.rest.client.latency.sum`
- `kubernetes.rest.client.requests`
- `kubernetes.slis.kubernetes_healthcheck`
- `kubernetes.slis.kubernetes_healthchecks_total`
- `kubernetes.startup_probe.failure.total`
- `kubernetes.startup_probe.success.total`

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/containers/kubernetes/installation
[2]: /ko/containers/datadog_operator
[3]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[4]: https://helm.sh
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: /ko/containers/guide/kubernetes-cluster-name-detection
[7]: /ko/getting_started/site
[8]: https://app.datadoghq.com/containers
[9]: /ko/containers/kubernetes/apm/?tab=tcp#configure-your-application-pods-to-submit-traces-to-datadog-agent
[10]: /ko/tracing/guide/setting_up_apm_with_kubernetes_service/
[11]: /ko/containers/kubernetes/data_collected/
[12]: /ko/integrations/container/#data-collected