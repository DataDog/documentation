---
algolia:
  tags:
  - cloud cost only
  - cloud_cost_only
  - ccm mode
  - infrastructure mode
  - agent
description: Infrastructure Monitoring 또는 Container Monitoring 없이 컨테이너 비용 할당과 컴퓨팅
  권장 사항을 지원하려면 Datadog Agent를 Cloud Cost Only 모드로 실행하세요.
further_reading:
- link: /agent/configuration/infrastructure-modes/
  tag: 설명서
  text: Agent 인프라 모드 구성
- link: /cloud_cost_management/allocation/container_cost_allocation/
  tag: 설명서
  text: 컨테이너 비용 할당
- link: /cloud_cost_management/recommendations/
  tag: 설명서
  text: Cloud Cost Recommendations
title: Cloud Cost Only 모드에서 Agent로 컨테이너 및 호스트 데이터 수집
---
## 개요 {#overview}

Cloud Cost Only 모드(`infrastructure_mode: cloud_cost_only`)는 컨테이너 비용 할당, 영구 볼륨 비용 할당 및 컴퓨팅 리소스 적정화 권장 사항을 위해 Cloud Cost Management(CCM)에 필요한 데이터만 전송하는 Datadog Agent 모드입니다. 이 모드의 호스트와 컨테이너에는 Infrastructure Monitoring 또는 Container Monitoring 요금이 청구되지 않습니다.

다음과 같은 경우 Cloud Cost Only 모드를 사용하세요.

- **Infrastructure Monitoring 없이 CCM 사용**: Datadog에서 호스트를 모니터링하지 않고 Kubernetes 클러스터 비용을 워크로드에 할당하고 컴퓨팅 권장 사항을 받으세요.
- **모니터링하지 않는 호스트로 CCM 범위 확장**: 일부 호스트에서 Agent를 Full 모드로 실행하는 경우, 나머지 호스트에서는 Cloud Cost Only 모드로 실행하여 CCM이 전체 환경을 포괄하도록 하세요.

대시보드, 모니터, Live Containers와 같은 Datadog 기능으로 이러한 호스트와 컨테이너를 함께 모니터링하려면 Agent를 기본 [Full 모드][1]로 유지하세요. CCM은 Full 모드의 Agent에서 수집한 데이터도 사용합니다.

## 요구 사항 {#requirements}

- **플랜**: Cloud Cost Management Enterprise 플랜. 이 모드로 Agent를 배포하기 전에 Datadog 계정 팀이나 [Datadog 지원][2]에 문의하여 플랜을 확인하세요.
- **Agent 버전**: Datadog Agent 7.82.0 이상. Kubernetes의 경우, 이전 버전은 [추가 설정](#agent-versions-7820-to-785x)이 필요하므로 Datadog은 7.86.0 이상을 권장합니다.
- **클라우드 비용 데이터**: CCM에 구성된 [AWS][3], [Azure][4] 또는 [Google Cloud][5] 비용. CCM은 클라우드 청구서의 비용을 Agent가 보고하는 호스트 및 컨테이너에 할당합니다.
- **수집기**: Datadog Agent. OpenTelemetry 수집기는 Cloud Cost Only 모드를 지원하지 않습니다.

## 모드별 기능 {#capabilities-by-mode}

| 기능 | Cloud Cost Only | Full (기본값) |
|---|---|---|
| [컨테이너 비용 할당][6] (Kubernetes) | {{< X >}} | {{< X >}} |
| 영구 볼륨 비용 할당 | {{< X >}} | {{< X >}} |
| [컴퓨팅 리소스 적정화 권장 사항](#supported-recommendations) | {{< X >}} | {{< X >}} |
| 대시보드, 모니터 및 Metrics Explorer의 CCM 비용 메트릭 | {{< X >}} | {{< X >}} |
| 사용자 지정 메트릭 및 사용자 지정 체크 | {{< X >}} | {{< X >}} |
| 대시보드, 모니터 및 Metrics Explorer의 Agent 메트릭 | | {{< X >}} |
| Infrastructure 목록, 호스트 맵 및 컨테이너 뷰 | | {{< X >}} |
| Live Containers 및 Live Processes | | {{< X >}} |

**참고**: [사용자 지정 체크][7](접두사가 `custom_`인 체크)에서 생성된 메트릭과 DogStatsD를 통해 전송하는 메트릭은 두 모드에서 동일하게 작동합니다. 이 메트릭은 Datadog 전체에서 사용할 수 있으며 [사용자 지정 메트릭][8]으로 청구됩니다.

## Cloud Cost Only 모드 설정 {#set-up-cloud-cost-only-mode}

Agent를 설치할 때 모드를 설정하여 호스트가 Datadog에 처음 연결될 때부터 Cloud Cost Only 모드로 보고하도록 합니다. Datadog은 호스트가 Full 모드로 보고하는 모든 시간에 대해 Infrastructure Monitoring 비용을 청구합니다.

### Kubernetes {#kubernetes}

클러스터의 모든 Agent 구성 요소(노드 Agent, Cluster Agent, 그리고 사용하는 경우 클러스터 체크 러너)에서 `DD_INFRASTRUCTURE_MODE`의 값을 `cloud_cost_only`로 설정합니다. 노드 Agent에만 설정하면 Cluster Agent는 계속 Full 모드로 보고합니다.

설치 방법에 대한 [Kubernetes 설치 지침][9]을 따르고 다음 구성을 추가합니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`spec.global.env`에서 `DD_INFRASTRUCTURE_MODE` 값을 설정합니다. 전역 환경 변수는 노드 Agent, Cluster Agent 및 클러스터 체크 러너에 적용됩니다.

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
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
    env:
      - name: DD_INFRASTRUCTURE_MODE
        value: cloud_cost_only
  features:
    orchestratorExplorer:
      enabled: true
{{< /code-block >}}

구성을 적용합니다.

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

Helm에서 `datadog.env` 설정은 노드 Agent에만 적용됩니다. `datadog.env`, `clusterAgent.env` 및 `clusterChecksRunner.env`에서 `DD_INFRASTRUCTURE_MODE` 값을 설정합니다.

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
datadog:
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
  orchestratorExplorer:
    enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterAgent:
  enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterChecksRunner:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
{{< /code-block >}}

릴리스를 설치하거나 업그레이드합니다.

```shell
helm upgrade --install datadog-agent datadog/datadog -f datadog-values.yaml
```

{{% /tab %}}
{{< /tabs >}}

`<CLUSTER_NAME>`를 클러스터 이름으로, `<DATADOG_SITE>`를 {{< region-param key="dd_site" code="true" >}}.

#### Agent 버전 7.82.0 ~ 7.85.x {#agent-versions-7820-to-785x}

클러스터에서 Agent 7.82.0 ~ 7.85.x를 실행 중이고 업그레이드할 수 없는 경우, Datadog이 클러스터의 Kubernetes 리소스를 Cloud Cost Only로 처리하도록 다음 설정도 추가합니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    orchestratorExplorer:
      enabled: true
      extraTags:
        - infra_mode:cloud_cost_only
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
clusterAgent:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
    - name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
      value: "infra_mode:cloud_cost_only"
```

{{% /tab %}}
{{< /tabs >}}

7.86.0 이상으로 업그레이드한 후에는 이 설정을 제거할 수 있습니다.

### 호스트 {#hosts}

{{< tabs >}}
{{% tab "Linux" %}}

`<API_KEY>`를 [Datadog API 키][101]로, `<DATADOG_SITE>`를 {{< region-param key="dd_site" code="true" >}}:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DATADOG_SITE>" \
DD_INFRASTRUCTURE_MODE="cloud_cost_only" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Windows" %}}

`<API_KEY>`를 [Datadog API 키][101]로, `<DATADOG_SITE>`를 {{< region-param key="dd_site" code="true" >}}:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DATADOG_SITE>" DD_INFRASTRUCTURE_MODE="cloud_cost_only"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "기존 Agent" %}}

1. [Agent를 7.82.0 이상 버전으로 업그레이드][101]합니다. 설치된 버전을 확인하려면 `datadog-agent version`를 실행하거나 [Fleet Automation][102]을 엽니다.
1. [Agent 구성 파일][103]의 루트 수준에 `infrastructure_mode`를 추가합니다.

    {{< code-block lang="yaml" filename="datadog.yaml" >}}
infrastructure_mode: cloud_cost_only
    {{< /code-block >}}

1. [Agent를 다시 시작][104]합니다.

[101]: /ko/agent/guide/upgrade_agent_fleet_automation/
[102]: https://app.datadoghq.com/fleet
[103]: /ko/agent/configuration/agent-configuration-files/
[104]: /ko/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{< /tabs >}}

### 권장 사항을 위한 클라우드 통합 활성화 {#enable-cloud-integrations-for-recommendations}

리소스 적정화 권장 사항에는 디스크 처리량 및 작업과 같은 [AWS][10], [Azure][11], [Google Cloud][12] 통합의 메트릭도 사용됩니다. 권장 사항을 확인하려는 리소스가 있는 각 클라우드 계정에 대해 통합을 활성화하세요. 통합이 없으면 CCM은 더 적은 권장 사항을 생성합니다.

클라우드 통합은 표준 요금으로 청구됩니다. Cloud Cost Only 모드는 Agent가 전송하는 데이터에만 적용됩니다.

## 예상치 못한 인프라 비용 방지 {#avoid-unexpected-infrastructure-charges}

Cloud Cost Only 모드는 Agent에서 제공하는 데이터에만 적용됩니다. 다음 항목으로 인해 여전히 Infrastructure Monitoring 또는 Container Monitoring 요금이 발생할 수 있습니다.

- **클라우드 및 가상화 통합**: AWS, Azure, Google Cloud, vSphere, Proxmox 또는 Nutanix 통합이 VM을 검색하는 경우, 해당 VM의 Agent가 Cloud Cost Only 모드로 실행 중이더라도 인프라 호스트로 청구될 수 있습니다. 이를 방지하려면 통합의 호스트 수집에서 해당 VM을 제외하고(예: [AWS 통합의 리소스 수집 필터][13] 사용), Agent가 CCM에 필요한 데이터를 수집하도록 합니다.
- **Full 모드로 남아 있는 Agent 구성 요소**: Kubernetes에서 `DD_INFRASTRUCTURE_MODE=cloud_cost_only`이 없는 모든 노드 Agent, Cluster Agent 또는 Cluster Check Runner는 Full 모드로 보고합니다.
- **변경 전 사용량**: Cloud Cost Only 모드를 설정하기 전에 호스트가 Full 모드로 보고한 시간에 대해 요금이 청구됩니다.
- **Infrastructure Monitoring이 필요한 제품**: Kubernetes Autoscaling과 같은 제품은 Full 모드의 Agent가 필요합니다.

어떤 호스트가 여전히 Full 모드로 보고하는지 확인하려면 [모드 확인](#verify-the-mode)을 참조하세요.

## 모드 확인 {#verify-the-mode}

1. [Fleet Automation][14]으로 이동하여 {{< ui >}}View Agents{{< /ui >}} 탭을 선택합니다.
1. {{< ui >}}Group by{{< /ui >}} 드롭다운에서 {{< ui >}}Infrastructure Mode{{< /ui >}}를 선택합니다.
1. 호스트가 `cloud_cost_only` 그룹에 있는지 확인합니다. `full` 그룹의 호스트는 여전히 Full 모드로 보고합니다.

Agent 하나를 확인하려면 호스트에서 `datadog-agent config | grep infrastructure_mode`을 실행하거나, Agent 또는 Cluster Agent 포드에 `kubectl exec`하여 `agent config | grep infrastructure_mode`을 실행합니다.

Agent가 몇 시간 동안 보고한 후, 컨테이너 비용이 CCM의 [Containers][15] 페이지에 나타납니다.

## 지원되는 권장 사항 {#supported-recommendations}

Agent가 Cloud Cost Only 모드일 때 CCM은 다음과 같은 권장 사항을 생성합니다.

| 클라우드 | 권장 사항 |
|---|---|
| AWS | EC2 인스턴스 크기 축소, 사용하지 않는 EC2 인스턴스 종료, Auto Scaling 그룹 크기 축소 |
| Azure | Downsize Azure VM Instance, Delete Azure VM Instance |
| Google Cloud | Compute 인스턴스 크기 축소, Compute 인스턴스 삭제 |

## 수집되는 데이터 {#data-collected}

CCM은 Cloud Cost Only 모드의 Agent와 클라우드 통합에서 제공하는 다음 데이터를 사용합니다.

**Agent 메트릭**:

- `kubernetes.cpu.usage.total`
- `kubernetes.memory.usage`
- `kubernetes_state.pod.uptime`
- `kubernetes.kubelet.volume.stats.used_bytes`
- `kubernetes.kubelet.volume.stats.available_bytes`
- `gpu.gr_engine_active`
- `system.cpu.user`
- `system.mem.pct_usable`
- `system.net.bytes_rcvd`
- `system.net.bytes_sent`

**리소스**: Kubernetes 포드, 노드, 퍼시스턴트 볼륨 및 퍼시스턴트 볼륨 클레임; 컨테이너; 호스트.

**클라우드 통합 메트릭** (통합이 활성화된 경우):

- EBS 볼륨의 읽기 및 쓰기 바이트 수와 작업 수 (`aws.ebs.volume_*`)
- Azure 관리 디스크의 읽기 및 쓰기 바이트 수와 작업 수 (`azure.compute_disks.composite_disk_*`)
- Google Cloud 디스크의 읽기 및 쓰기 바이트 수와 작업 수 (`gcp.gce.instance.disk.*`)

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/configuration/infrastructure-modes/#full
[2]: /ko/help/
[3]: /ko/cloud_cost_management/setup/aws/
[4]: /ko/cloud_cost_management/setup/azure/
[5]: /ko/cloud_cost_management/setup/google_cloud/
[6]: /ko/cloud_cost_management/allocation/container_cost_allocation/
[7]: /ko/extend/custom_checks/
[8]: /ko/metrics/custom_metrics/
[9]: /ko/containers/kubernetes/installation/
[10]: /ko/integrations/amazon_web_services/
[11]: /ko/integrations/azure/
[12]: /ko/integrations/google_cloud_platform/
[13]: /ko/integrations/amazon_web_services/#resource-collection
[14]: https://app.datadoghq.com/fleet
[15]: https://app.datadoghq.com/cost/containers