---
further_reading:
- link: profiler/enabling/full_host
  tag: 설명서
  text: Full-Host Profiler 활성화
private: true
title: Full-Host Profiler 배포
---
{{< callout url="#" btn_hidden="true" header="제한적 제공" >}}
Full-Host Profiler는 제한적으로 제공됩니다. 프로파일러가 데이터를 처음 전송할 때부터 14일간 무료로 사용해 보세요. 평가판 종료 후에도 계속 사용하려면 Datadog 계정 팀에 문의하세요.
{{< /callout >}}

계속하기 전에 Full-Host Profiler에 대해 [지원되는 환경][1]을 검토하세요.

Kubernetes 클러스터 관리 방식과 일치하는 탭을 선택하세요. Datadog Agent가 Agent Collector를 포함하여 이미 설치되어 있다면, Agent가 인프라 메타데이터로 프로필을 보강할 수 있도록 Datadog Agent 탭을 사용하세요. 그렇지 않으면 OpenTelemetry 탭을 사용하세요.

{{< tabs >}}

{{% tab "Datadog Helm 차트" %}}

Datadog Agent가 Agent Collector를 포함하여 Helm으로 이미 설치된 경우 이 경로를 사용하세요. Agent가 Datadog Operator에 의해 관리되는 경우 대신 **Datadog Operator** 탭을 사용하세요.

Full-Host Profiler는 Datadog Agent DaemonSet의 사이드카로 실행되며, Agent는 Datadog 인프라 메타데이터로 프로필을 보강합니다.

**전제 조건**: Datadog Agent Helm 차트 버전 `3.240.2` 이상. [Datadog Agent 설치][1]를 참조하세요.

**배포**:

1. Datadog Agent Helm 릴리스의 `values.yaml` 파일에 Full-Host Profiler 구성을 추가합니다.

   ```yaml
   datadog:
     hostProfiler:
       enabled: true
       image: "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"
   agents:
     containers:
       hostProfiler:
         # Explicit zero requests avoid reserving CPU or memory on every node,
         # while limits cap runaway usage.
         resources:
           requests:
             cpu: "0"
             memory: "0"
           limits:
             cpu: "500m"
             memory: "1Gi"
   ```

   미리 보기 이미지는 Datadog 컨테이너 레지스트리에서 사용할 수 있습니다. 클러스터가 다른 Datadog 레지스트리에서 이미지를 가져오는 경우 `registry.datadoghq.com` 접두사를 선호하는 레지스트리 접두사로 바꾸세요. [컨테이너 레지스트리 변경하기][2]를 참조하세요.

2. 업데이트된 값을 사용하여 기존 Datadog Agent Helm 릴리스를 업그레이드하세요. 이 명령을 Helm 또는 GitOps 워크플로에 맞게 조정하고, 릴리스에 이미 사용 중인 기존 값 파일을 포함하세요.

   ```shell
   helm upgrade <RELEASE_NAME> datadog/datadog \
     --namespace <NAMESPACE> \
     --values values.yaml
   ```

Datadog Helm 차트는 필요한 기능과 seccomp 프로필을 자동으로 구성합니다.

Full-Host Profiler는 Datadog Agent 구성에서 대부분의 구성을 추론합니다. 선택적 재정의에 대해서는 [Datadog Agent 배포를 위한 구성](#configuration-for-datadog-agent-deployments)을 참조하세요.

업데이트된 값을 적용하면 Helm이 Full-Host Profiler 사이드카가 포함된 새로운 Agent DaemonSet 리비전을 롤아웃합니다. 프로필을 확인하기 전에 해당 롤아웃이 완료될 때까지 기다리세요.

**SELinux**: Datadog Helm 차트는 기본적으로 `spc_t` SELinux 유형으로 Full-Host Profiler를 구성합니다. 환경에서 `spc_t`을 사용할 수 없는 경우, `agents.containers.hostProfiler.securityContext.seLinuxOptions.type`을 배포판 및 보안 정책에서 지원하는 동등한 유형으로 설정하세요.

```yaml
agents:
  containers:
    hostProfiler:
      securityContext:
        seLinuxOptions:
          type: <SELINUX_TYPE>
```

SELinux 유형은 Full-Host Profiler 및 해당 seccomp 설정 init 컨테이너에 적용됩니다. 대체 항목은 Full-Host Profiler에 필요한 호스트 및 프로세스 액세스 권한을 제공해야 합니다.

**AppArmor(선택 사항)**: AppArmor는 사용 가능한 Linux 배포판 및 Kubernetes 클러스터에서 추가적인 강화 기능을 제공합니다. Full-Host Profiler는 실행을 위해 AppArmor를 필요로 하지 않습니다.

노드에서 AppArmor를 지원하고 Kubernetes가 포드에 적용하기 전에 각 노드에 로드해야 하는 노드 로컬 AppArmor 프로필을 이미 관리하는 경우에만 AppArmor를 활성화하세요.

제공된 프로필을 활성화하려면 각 노드에 [`apparmor-profile`][3]을 로드한 다음 설정하세요.

```yaml
datadog:
  hostProfiler:
    apparmor: localhost/host-profiler
```

제공된 프로필은 Full-Host Profiler 컨테이너가 실행할 수 있는 범위를 제한합니다. 이 프로필은 디버그 기호 추출에 사용되는 `objcopy`을 허용합니다.

[1]: /ko/containers/kubernetes/installation
[2]: /ko/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "Datadog Operator" %}}

Datadog Agent가 Agent의 Collector를 포함하여 Datadog Operator로 이미 설치된 경우 이 경로를 사용하세요. Agent가 Helm으로 설치된 경우 대신 **Datadog Helm chart** 탭을 사용하세요.

Full-Host Profiler는 Datadog Agent DaemonSet의 사이드카로 실행되며, Agent는 Datadog 인프라 메타데이터로 프로필을 보강합니다.

**필수 조건**: Datadog Operator 버전 `1.25.0` 이상. [Datadog Agent 설치][1]를 참조하세요.

**배포**:

다음 주석과 `host-profiler` 컨테이너 재정의를 사용하여 기존 `DatadogAgent` 사용자 지정 리소스를 업데이트하세요. 관련 없는 필드를 바꾸는 대신 이 스니펫을 기존 리소스에 병합하세요.

```yaml
metadata:
  annotations:
    # Enable the Full-Host Profiler sidecar and set the preview image.
    agent.datadoghq.com/host-profiler-enabled: "true"
    experimental.agent.datadoghq.com/image-override-config: |
      {"host-profiler": {"name": "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"}}
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          # Required because the Datadog Operator doesn't configure the
          # Full-Host Profiler security context automatically.
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              # Drop default capabilities and add only the ones the Full-Host Profiler needs.
              drop: ["ALL"]
              add: ["BPF", "PERFMON", "SYS_PTRACE", "SYS_RESOURCE", "DAC_READ_SEARCH", "SYSLOG", "CHECKPOINT_RESTORE", "IPC_LOCK"]
            # Keep AppArmor unconfined so it doesn't block cross-process access.
            appArmorProfile:
              type: Unconfined
            # Use spc_t, or an equivalent type, so SELinux permits the required host and process access.
            seLinuxOptions:
              type: spc_t
          # Explicit zero requests avoid reserving CPU or memory on every node,
          # while limits cap runaway usage.
          resources:
            requests:
              cpu: "0"
              memory: "0"
            limits:
              cpu: "500m"
              memory: "1Gi"
```

미리 보기 이미지는 Datadog 컨테이너 레지스트리에서 사용할 수 있습니다. 클러스터가 다른 Datadog 레지스트리에서 이미지를 가져오는 경우, 이미지 재정의의 `registry.datadoghq.com` 접두사를 선호하는 레지스트리 접두사로 바꾸세요. [컨테이너 레지스트리 변경하기][2]를 참조하세요.

일반적인 워크플로를 통해 업데이트된 `DatadogAgent` 사용자 지정 리소스를 적용하세요.

Full-Host Profiler는 Datadog Agent 구성에서 대부분의 구성을 추론합니다. 선택적 재정의에 대해서는 [Datadog Agent 배포를 위한 구성](#configuration-for-datadog-agent-deployments)을 참조하세요.

업데이트된 사용자 지정 리소스를 적용하면 Datadog Operator가 Full-Host Profiler 사이드카가 포함된 새로운 Agent DaemonSet 리비전을 롤아웃합니다. 프로필을 확인하기 전에 해당 롤아웃이 완료될 때까지 기다리세요.

**Seccomp(선택 사항)**: Seccomp는 Full-Host Profiler 컨테이너에서 사용할 수 있는 시스템 호출을 제한하여 추가적인 강화 기능을 제공합니다. 이 미리 보기에서 실행하는 데 Seccomp는 필요하지 않습니다.

Datadog Operator는 Full-Host Profiler seccomp 프로필을 설치하거나 구성하지 않습니다.

이미 노드 로컬 seccomp 프로필을 관리하고 있거나 추가적인 강화 기능을 수동으로 추가하려는 경우에만 seccomp를 활성화하세요. 이 프로필은 Full-Host Profiler 이미지 내부의 `/etc/dd-host-profiler/seccomp.json`에 있으며 모든 노드의 `/var/lib/kubelet/seccomp/host-profiler.json`에 복사되어야 합니다.

그런 다음 `DatadogAgent` 사용자 지정 리소스의 동일한 `host-profiler` 컨테이너 재정의에 `seccompProfile`를 추가하세요.

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          securityContext:
            seccompProfile:
              type: Localhost
              localhostProfile: host-profiler.json
```

**AppArmor(선택 사항)**: AppArmor는 사용 가능한 Linux 배포판 및 Kubernetes 클러스터에서 추가적인 강화 기능을 제공합니다. Full-Host Profiler는 실행을 위해 AppArmor를 필요로 하지 않습니다.

노드에서 AppArmor를 지원하고 Kubernetes가 포드에 적용하기 전에 각 노드에 로드해야 하는 노드 로컬 AppArmor 프로필을 이미 관리하는 경우에만 AppArmor를 활성화하세요.

제공된 프로필을 활성화하려면 각 노드에 [`apparmor-profile`][3]을 로드한 다음 `DatadogAgent` 사용자 지정 리소스의 `host-profiler` 컨테이너 재정의에 `appArmorProfileName`를 추가하세요.

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          appArmorProfileName: localhost/host-profiler
```

제공된 프로필은 Full-Host Profiler 컨테이너가 실행할 수 있는 범위를 제한합니다. 이 프로필은 디버그 기호 추출에 사용되는 `objcopy` 사용을 허용합니다.

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[2]: /ko/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Helm 차트" %}}

클러스터에서 Datadog Agent를 실행하지 않고 Helm으로 배포를 관리하는 경우 이 경로를 사용하세요. Datadog Agent가 Agent의 Collector를 포함하여 이미 설치된 경우 대신 Datadog Agent 탭을 사용하세요.

Full-Host Profiler는 독립적으로 실행되며 프로필을 Datadog으로 직접 보냅니다. 이 경로는 OpenTelemetry Collector를 DaemonSet으로 배포하며, 이는 권장되는 모드입니다.

**전제 조건**:

- [OpenTelemetry Collector Helm 차트][1] 버전 `0.152.1` 이상.
- Full-Host Profiler를 위한 네임스페이스. 기존 네임스페이스를 재사용하거나 전용 네임스페이스를 생성할 수 있습니다.
- Collector가 `DD_API_KEY`로 사용할 수 있는 Datadog API 키입니다.

예제 값은 Helm 릴리스와 동일한 네임스페이스에 있는 `datadog-secret`라는 Kubernetes Secret에서 키 `api-key`을 사용하여 `DD_API_KEY`을 읽습니다. 다른 비밀 관리 메커니즘을 사용하는 경우 그에 따라 구성 파일을 조정하세요.

**참고**: 원시 API 키는 클러스터에 저장될 수 있으므로 Helm 값이나 Collector 구성에 직접 넣지 마세요.

**Helm 값 파일 조정**: 배포하기 전에 환경에 맞게 제공된 Helm 값 파일을 업데이트하세요. 이 파일들은 `--values`를 통해 OpenTelemetry Collector Helm 차트에 전달됩니다.

1. In [`collector-values.yaml`][2]:
   - Datadog 사이트가 `datadoghq.com`와 다르면 `DD_SITE`를 설정하세요. [Datadog 사이트][3]를 참조하세요.
   - 예제 `datadog-secret` Kubernetes Secret을 사용하지 않는 경우 `DD_API_KEY` 시크릿 참조를 조정하세요.
   - 다른 Datadog 컨테이너 레지스트리를 사용하려면 Full-Host Profiler 이미지의 `registry.datadoghq.com` 접두사를 원하는 레지스트리 접두사로 바꾸세요. [컨테이너 레지스트리 변경하기][4]를 참조하세요.
   - 리소스 요청 및 제한을 포함하여 나머지 포드 설정을 검토하세요. 지원되는 모든 값은 [OpenTelemetry Collector Helm 차트 값][5]을 참조하세요.
   - Kubernetes 클러스터 이름으로 프로필에 태그를 지정하려면 이 탭의 뒷부분에 있는 **Kubernetes 클러스터 이름(선택 사항)**을 참조하세요.
2. In [`collector-config-values.yaml`][6]:
   - OpenTelemetry Collector 파이프라인 및 Datadog 내보내기 구성을 검토하세요.
   - 다른 [OpenTelemetry Collector 구성][7]과 마찬가지로 조정하세요.
3. 네트워크 정책 값 파일을 선택하세요.
   - 클러스터에서 Kubernetes NetworkPolicy를 적용하는 경우 기본적으로 [`network-policy-values.yaml`][8]을 사용하세요.
   - 클러스터에서 Cilium을 사용하고 FQDN 범위의 이그레스(egress) 적용을 원하는 경우 대신 [`cilium-network-policy-values.yaml`][9]를 사용하세요.

클러스터에서 NetworkPolicy 리소스를 강제하지 않는 경우, 이러한 값은 이그레스를 제한하지 않습니다. 대신 클러스터에서 지원하는 네트워크 제어를 사용하세요.

**Kubernetes 클러스터 이름(선택 사항)**: 프로필에 Kubernetes 클러스터 이름으로 태그를 지정하려면 [`collector-values.yaml`][2]에서 `presets.resourceDetection.enabled: true`을 설정하고 필요한 탐지기를 활성화하세요.

- **명시적**: `presets.resourceDetection.env.enabled: true`을 설정하고 `extraEnvs` 아래의 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수를 `k8s.cluster.name=<CLUSTER_NAME>`로 설정하세요.
- **자동**: `eks`, `aks` 또는 `gcp` 탐지기를 활성화하세요. 프리셋은 이러한 탐지기에 대해 `k8s.cluster.name`을 활성화합니다.

클라우드 탐지기 요구 사항은 공급자마다 다릅니다. 활성화하려면 [OpenTelemetry 리소스 탐지 문서][10]를 참조하세요.

**Collector 상태 메트릭(선택 사항)**: Collector 상태 메트릭은 추가 비용이 발생할 수 있으므로 기본적으로 Datadog으로 전송되지 않습니다. 각 호스트는 이러한 메트릭을 내보내며, 이는 플랜 및 Datadog에서 이미 호스트에 대해 요금을 청구하는지 여부에 따라 Infrastructure Monitoring 요금에 영향을 줄 수 있습니다. [호스트 요금 청구][11] 및 [사용량 세부 정보][12]를 참조하세요.

이를 전송하려면 Collector 구성에서 Collector 메트릭 수준을 `normal`로 설정하세요.

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**배포**:

다음 예제는 Kubernetes NetworkPolicy 값 파일을 사용합니다. 클러스터에서 Cilium을 사용하는 경우 실행하기 전에 `network-policy-values.yaml` 대신 `cilium-network-policy-values.yaml`를 사용하도록 변경하세요.

```shell
helm upgrade --install <RELEASE_NAME> open-telemetry/opentelemetry-collector \
  --namespace <NAMESPACE> \
  --values collector-values.yaml \
  --values collector-config-values.yaml \
  --values network-policy-values.yaml
```

제공된 Helm 값은 필요한 기능과 seccomp 프로필을 자동으로 구성합니다. init 컨테이너가 각 노드에 seccomp 프로필을 설치하므로 수동으로 seccomp를 설정할 필요가 없습니다.

값을 적용한 후 Helm은 Full-Host Profiler가 포함된 OpenTelemetry Collector DaemonSet을 롤아웃합니다. 프로필을 확인하기 전에 해당 롤아웃이 완료될 때까지 기다리세요.

**AppArmor(선택 사항)**: AppArmor는 사용 가능한 Linux 배포판 및 Kubernetes 클러스터에서 추가적인 보안 강화 기능을 제공합니다. Full-Host Profiler는 실행을 위해 AppArmor를 필요로 하지 않습니다.

노드에서 AppArmor를 지원하고 노드 로컬 AppArmor 프로필을 이미 관리하는 경우에만 AppArmor를 활성화하세요. Kubernetes가 프로필을 포드에 적용하려면 먼저 각 노드에 프로필이 로드되어 있어야 합니다.

제공된 프로필을 활성화하려면 각 노드에 [`apparmor-profile`][13]을 로드한 다음 [`collector-values.yaml`][2]에서 `securityContext`를 업데이트하세요.

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

제공된 프로필은 Full-Host Profiler 컨테이너가 실행할 수 있는 항목을 제한합니다. 이 프로필은 디버그 기호 추출에 사용되는 `objcopy`의 실행을 허용합니다.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-values.yaml
[3]: /ko/getting_started/site/
[4]: /ko/containers/guide/changing_container_registry/
[5]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-config-values.yaml
[7]: https://opentelemetry.io/docs/collector/configuration/
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/network-policy-values.yaml
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/cilium-network-policy-values.yaml
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[11]: /ko/account_management/billing/#hosts
[12]: /ko/account_management/plan_and_usage/usage_details/
[13]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Operator" %}}

클러스터에서 Datadog Agent를 실행하지 않고 OpenTelemetry Operator를 사용하여 Collector 배포를 관리하는 경우 이 경로를 사용하세요. Datadog Agent가 이미 설치되어 있는 경우(Agent의 Collector 포함), 대신 Datadog Agent 탭을 사용하세요.

Full-Host Profiler는 독립적으로 실행되며 프로필을 Datadog으로 직접 보냅니다. 이 경로는 권장되는 OpenTelemetry Collector DaemonSet 배포를 사용합니다.

**전제 조건**:

- [OpenTelemetry Operator][1] 설치.
- Full-Host Profiler를 위한 네임스페이스. 기존 네임스페이스를 재사용하거나 전용 네임스페이스를 생성할 수 있습니다.
- Collector가 `DD_API_KEY`로 사용할 수 있는 Datadog API 키입니다.

예제 매니페스트는 `OpenTelemetryCollector` 사용자 지정 리소스와 동일한 네임스페이스에 있는 `api-key` 키를 사용하여 `datadog-secret`이라는 Kubernetes Secret에서 `DD_API_KEY` 값을 읽습니다. 다른 시크릿 관리 메커니즘을 사용하는 경우 그에 따라 [`collector.yaml`][2]을 조정하세요.

**참고**: 원시 API 키는 클러스터에 저장될 수 있으므로 Collector 구성에 직접 넣지 마세요.

**매니페스트 조정**: 배포하기 전에 환경에 맞게 제공된 매니페스트를 업데이트하세요.

1. In [`rbac.yaml`][3]:
   - `host-profiler` 이외의 네임스페이스를 사용하는 경우 `ClusterRoleBinding` 주체 네임스페이스를 업데이트하세요.
   - `OpenTelemetryCollector` 이름을 변경하는 경우 `ClusterRoleBinding` 주체에서 서비스 계정 이름을 업데이트하세요.
2. In [`collector.yaml`][2]:
   - `metadata.namespace`을 선택한 네임스페이스로 설정하세요.
   - Datadog 사이트가 `datadoghq.com`가 아닌 경우 `DD_SITE`를 설정하세요. [Datadog 사이트][4]를 참조하세요.
   - 예제 `datadog-secret` Kubernetes Secret을 사용하지 않는 경우 `DD_API_KEY` Secret 참조를 조정하세요.
   - 다른 Datadog 컨테이너 레지스트리를 사용하려면 Full-Host Profiler 이미지의 `registry.datadoghq.com` 접두사를 원하는 레지스트리 접두사로 바꾸세요. [컨테이너 레지스트리 변경하기][5]를 참조하세요.
   - `spec.resources` 아래의 리소스 요청 및 제한을 검토하세요.
   - `spec.config` 아래의 OpenTelemetry Collector 구성을 검토하세요. 다른 [OpenTelemetry Collector 구성][6]과 마찬가지로 조정하세요.
   - 프로필에 Kubernetes 클러스터 이름으로 태그를 지정하려면 이 탭의 뒷부분에 있는 **Kubernetes 클러스터 이름** (선택 사항)을 참조하세요.
3. 네트워크 정책 매니페스트를 선택합니다.
   - 클러스터에서 Kubernetes NetworkPolicy를 적용하는 경우 기본적으로 [`network-policy.yaml`][7]을 사용합니다.
   - 클러스터에서 Cilium을 사용하고 FQDN 범위의 이그레스(egress) 적용을 원하는 경우 대신 [`cilium-network-policy.yaml`][8]을 사용합니다.
   - 네임스페이스 또는 `OpenTelemetryCollector` 이름을 변경하는 경우 정책 메타데이터와 포드 선택기를 업데이트합니다.

클러스터에서 NetworkPolicy 리소스를 적용하지 않는 경우 이러한 매니페스트는 이그레스를 제한하지 않습니다. 대신 클러스터에서 지원하는 네트워크 제어를 사용하세요.

**Kubernetes 클러스터 이름(선택 사항)**: 프로필에 Kubernetes 클러스터 이름으로 태그를 지정하려면 [`collector.yaml`][2]의 `resourcedetection` 아래에 있는 탐지기와 해당 구성의 주석 처리를 해제합니다.

- **명시적**: `env` 탐지기의 주석 처리를 해제하고 `spec.env`에서 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수의 주석 처리를 해제한 다음 `k8s.cluster.name=<CLUSTER_NAME>`(으)로 설정합니다.
- **자동**: `eks`, `aks` 또는 `gcp` 탐지기와 해당 구성 블록의 주석 처리를 해제합니다.

클라우드 탐지기 요구 사항은 공급자마다 다릅니다. 하나를 활성화하려면 [OpenTelemetry 리소스 탐지 문서][9]를 참조하세요.

**Collector 상태 메트릭(선택 사항)**: Collector 상태 메트릭은 추가 비용이 발생할 수 있으므로 기본적으로 Datadog으로 전송되지 않습니다. 각 호스트는 이러한 메트릭을 내보내며, 이는 플랜 및 Datadog에서 이미 호스트에 대해 요금을 청구하는지 여부에 따라 Infrastructure Monitoring 요금에 영향을 줄 수 있습니다. [호스트 청구][10] 및 [사용량 세부 정보][11]를 참조하세요.

이를 전송하려면 Collector 구성에서 Collector 메트릭 수준을 `normal`(으)로 설정합니다.

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**배포**:

일반적인 Kubernetes 워크플로를 통해 조정된 매니페스트를 적용합니다.

```shell
kubectl apply -f rbac.yaml
kubectl apply -f collector.yaml
kubectl apply -f network-policy.yaml
```

클러스터에서 Cilium을 사용하는 경우 [`network-policy.yaml`][7] 대신 [`cilium-network-policy.yaml`][8]을 적용합니다.

제공된 매니페스트는 필요한 기능과 seccomp 프로필을 자동으로 구성합니다. init 컨테이너가 각 노드에 seccomp 프로필을 설치하므로 수동으로 seccomp를 설정할 필요가 없습니다.

매니페스트를 적용하면 OpenTelemetry Operator가 사용자 지정 리소스를 조정하고 Full-Host Profiler가 포함된 OpenTelemetry Collector DaemonSet을 배포합니다. 프로필을 확인하기 전에 해당 롤아웃이 완료될 때까지 기다립니다.

**AppArmor(선택 사항)**: AppArmor는 사용 가능한 Linux 배포판 및 Kubernetes 클러스터에서 추가적인 강화 기능을 제공합니다. Full-Host Profiler는 실행을 위해 AppArmor를 필요로 하지 않습니다.

노드가 AppArmor를 지원하고 Kubernetes에서 포드에 적용하기 전에 각 노드에 로드해야 하는 노드 로컬 AppArmor 프로필을 이미 관리하는 경우에만 AppArmor를 활성화합니다.

제공된 프로필을 활성화하려면 각 노드에 [`apparmor-profile`][12]를 로드한 다음 [`collector.yaml`][2]에서 `securityContext`을 업데이트합니다.

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

제공된 프로필은 Full-Host Profiler 컨테이너가 실행할 수 있는 범위를 제한합니다. 이 프로필은 디버그 심볼 추출에 사용되는 `objcopy`을 허용합니다.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/collector.yaml
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/rbac.yaml
[4]: /ko/getting_started/site/
[5]: /ko/containers/guide/changing_container_registry/
[6]: https://opentelemetry.io/docs/collector/configuration/
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/network-policy.yaml
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/cilium-network-policy.yaml
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[10]: /ko/account_management/billing/#hosts
[11]: /ko/account_management/plan_and_usage/usage_details/
[12]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{< /tabs >}}

## Datadog Agent 배포를 위한 구성 {#configuration-for-datadog-agent-deployments}

Datadog Helm 차트 및 Datadog Operator 경로에서 Full-Host Profiler는 Agent DaemonSet의 사이드카로 실행되며 Agent로부터 구성의 대부분을 추론합니다.

### Datadog 수집 구성 {#datadog-intake-configuration}

번들 배포에서 Full-Host Profiler는 Datadog Agent 구성을 사용하여 프로파일 및 디버그 심볼을 보낼 위치를 결정합니다. 대부분의 경우 Full-Host Profiler에 대해 Datadog 사이트, API 키 또는 프로파일링 수집 엔드포인트를 별도로 구성할 필요가 없습니다.

Full-Host Profiler는 다음을 사용합니다.

설정된 경우 우선적으로 사용하는 프로파일링 수집 URL인 - `apm_config.profiling_dd_url`
`apm_config.profiling_dd_url`이 설정되지 않은 경우 사용하는 - `site`
기본 Datadog 사이트에 사용하는 - `api_key`
설정된 경우 각각의 API 키로 추가 Datadog 사이트에 프로파일을 전송하는 데 사용하는 - `apm_config.profiling_additional_endpoints`

Agent가 여러 Datadog 엔드포인트로 프로파일을 전송하도록 구성된 경우, Full-Host Profiler는 프로파일 내보내기 및 디버그 심볼 업로드를 위해 일치하는 대상을 사용합니다.

### 선택적 재정의 {#optional-overrides}

대부분의 번들 배포에서는 이러한 설정이 필요하지 않습니다. Full-Host Profiler 상태 데이터를 노출하거나, 진단 정보를 수집하거나, Datadog 지원팀의 지침을 따를 때 사용하세요. Datadog Helm 차트 또는 Datadog Operator에 대해 Datadog Agent 구성에서 이를 설정합니다. 예를 들어 상태 메트릭을 활성화하는 방법은 다음과 같습니다.

**Datadog Helm 차트** (`values.yaml`):

```yaml
agents:
  containers:
    hostProfiler:
      env:
        - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
          value: "true"
```

**Datadog Operator** (`DatadogAgent` 사용자 지정 리소스):

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          env:
            - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
              value: "true"
```

#### 상태 메트릭 {#health-metrics}

| 이름                                  | 값 | 기본값          | 설명 |
|:--------------------------------------|:-------|:-----------------|:------------|
| `hostprofiler.health_metrics.enabled` | bool   | `false`          | 내부 Full-Host Profiler 상태 메트릭을 Datadog으로 전송합니다. 이는 [사용자 지정 메트릭][2]으로 간주될 수 있습니다. [`infrastructure_mode`][3]이 `full` 또는 `basic`로 설정된 경우에만 전송됩니다. |
| `hostprofiler.health_metrics.target`  | string | `127.0.0.1:8889` | Full-Host Profiler 내부 Prometheus 메트릭 엔드포인트에 사용되는 주소입니다. 기본 주소가 다른 서비스와 충돌하는 경우에만 변경하세요. |

#### 진단 {#diagnostics}

| 이름                                    | 값                        | 기본값                         | 설명 |
|:----------------------------------------|:------------------------------|:--------------------------------|:------------|
| `hostprofiler.hpflare.port`             | int                           | `7778`                          | Full-Host Profiler 플레어 진단을 수집하는 데 사용되는 로컬 포트입니다. 기본 포트가 다른 서비스와 충돌하는 경우에만 변경하세요. |
| `hostprofiler.debug.exporter.verbosity` | `basic`, `normal`, `detailed` | _(비활성화됨)_                    | 문제 해결을 위해 OpenTelemetry 디버그 내보내기 기능을 활성화합니다. [디버그 내보내기 상세 출력 수준 문서][4]를 참조하세요. 로그 볼륨이 증가할 수 있으므로 일시적으로만 사용하세요. |
| `hostprofiler.debug.ebpf_logs`          | bool                          | `false`                         | 상세 eBPF 프로파일러 로깅을 활성화합니다. |
| `hostprofiler.log_file`                 | string                        | `${log_path}/host-profiler.log` | Full-Host Profiler 로그 파일 경로입니다. `${log_path}`은 Agent에 설정된 로그 디렉터리로 해석됩니다. |

#### 고급 내보내기 설정 {#advanced-export-settings}

| 이름                                   | 값                   | 기본값   | 설명 |
|:---------------------------------------|:-------------------------|:----------|:------------|
| `hostprofiler.reporter_interval`       | duration                 | `60s`     | 프로파일 보고 간격입니다. `60s` 이상이어야 하며, 더 짧은 간격은 거부됩니다. |
| `hostprofiler.additional_http_headers` | map[string]string        | _(비어 있음)_ | 아웃바운드 프록시나 게이트웨이에서 요구하는 경우와 같이 프로파일 내보내기 요청에 사용자 지정 헤더를 추가합니다. |
| `hostprofiler.send_error_frames`       | bool                     | `false`   | 문제 해결을 위해 프로파일에 언와인드 오류 프레임을 포함합니다. |
| `hostprofiler.include_env_vars`        | string (쉼표로 구분) | _(비어 있음)_ | 기본 메타데이터 수집 외에 프로파일링된 프로세스에서 추가 환경 변수를 수집합니다. 프로필과 함께 전송해도 안전한 값을 가진 변수만 포함하세요. 비밀 정보는 포함하지 마세요. |
| `hostprofiler.filter_min_process_age`  | duration                 | `0s`      | 수명이 짧은 프로세스를 걸러내기 위해 실행 시간이 이 기간보다 짧은 프로세스는 프로파일링하지 않습니다. `0s` 필터를 비활성화합니다. |

#### 심볼 업로더 {#symbol-uploader}

| 이름                                                       | 값 | 기본값 | 설명 |
|:-----------------------------------------------------------|:-------|:--------|:------------|
| `hostprofiler.symbol_uploader.enabled`                     | bool   | `true`  | Agent의 프로파일링 수집 대상 및 API 키를 사용하여 Datadog에 디버그 심볼을 업로드합니다. 비활성화하면 네이티브 및 Go 프레임이 확인되지 않을 수 있습니다. |
| `hostprofiler.symbol_uploader.report.interval`             | int    | `300`   | Full-Host Profiler가 심볼 업로드 보고서를 로그에 기록하는 간격(초 단위)입니다. 최대 `86400`(24시간). `1`에서 `86400` 범위를 벗어나는 값은 기본값으로 돌아갑니다. |
| `hostprofiler.symbol_uploader.report.max_paths_per_report` | int    | `100`   | 로그 수준별, 심볼 업로드 보고서당 유지되는 최대 바이너리 경로 수입니다. 최대 `100000`. `1`에서 `100000` 범위를 벗어나는 값은 기본값으로 돌아갑니다. |

#### 자체 프로파일링(Datadog 지원 진단 전용) {#self-profiling-datadog-support-diagnostics-only}

Datadog 지원팀에서 활성화하도록 요청하지 않는 한 자체 프로파일링을 비활성화 상태로 두세요.

| 이름                                | 값 | 기본값                     | 설명                                                                                                        |
|:--------------------------------------|:-------|:-------------------------------|:-----------------------------------------------------------------------------------------------------------------------|
| `hostprofiler.ddprofiling.enabled`  | bool   | `false`                       | Full-Host Profiler 프로세스 자체에 대한 Datadog 프로파일링을 활성화합니다. 이 설정은 워크로드 프로파일링을 제어하지 않습니다. |
| `hostprofiler.ddprofiling.period`   | int    | `60`초(활성화 시)     | 자체 프로파일링 수집 간격입니다. `hostprofiler.ddprofiling.enabled`가 `true`일 때만 사용됩니다.                       |
| `hostprofiler.ddprofiling.port`     | int    | `7501`                        | 자체 프로파일링 HTTP 서버에서 사용하는 로컬 포트입니다. `hostprofiler.ddprofiling.enabled`이 `true`일 때만 사용됩니다. 기본 포트가 다른 서비스와 충돌하는 경우에만 변경하세요. |

## 배포 후 {#after-deployment}

프로파일은 배포 후 몇 분 이내에 [Datadog Profiler][5] 페이지에 나타납니다. 프로파일이 나타나지 않으면 [Datadog 지원팀][6]에 문의하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/profiler/enabling/full_host/#supported-environments
[2]: /ko/metrics/custom_metrics/
[3]: /ko/agent/configuration/infrastructure-modes/
[4]: https://pkg.go.dev/go.opentelemetry.io/collector/exporter/debugexporter#readme-verbosity-levels
[5]: https://app.datadoghq.com/profiling
[6]: /ko/help/