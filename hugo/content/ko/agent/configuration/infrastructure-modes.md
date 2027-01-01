---
algolia:
  tags:
  - infrastructure modes
description: Datadog Agent가 호스트에서 수행하는 인프라 모니터링의 수준을 제어하도록 Agent 동작을 변경하세요.
further_reading:
- link: /agent/configuration/agent-configuration-files/
  tag: 가이드
  text: Agent 구성 파일
- link: /agent/guide/upgrade/
  tag: 가이드
  text: Datadog Agent 업그레이드
- link: /cloud_cost_management/setup/agent_cloud_cost_only_mode/
  tag: 설명서
  text: Cloud Cost Only 모드에서 Agent를 사용하여 컨테이너 및 호스트 데이터 수집
- link: https://www.datadoghq.com/blog/infrastructure-monitoring-basic/
  tag: 블로그
  text: Infrastructure Basic으로 워크로드 요구 사항에 맞춰 모니터링 수준 조정
title: Agent 인프라 모드 구성
---
## 개요 {#overview}

인프라 모드는 Datadog Agent가 호스트에서 활성화하는 인프라 모니터링 기능을 결정합니다. 전체 인프라 모니터링, 기본 시스템 리소스 메트릭, End User Device 모니터링, Cloud Cost Management 전용 또는 인프라 모니터링 없음 중에서 모드를 선택하여 Agent의 동작을 호스트의 역할에 맞춥니다.

인프라 모드를 선택하면 Agent의 동작이 제어되지만, 조직이 제품에 등록되거나 구독이 변경되지는 않습니다. End User Device Monitoring 기능 및 액세스 요구 사항은 [End User Device Monitoring][32]을 참조하세요.

## 사용 가능한 모드 {#available-modes}

Agent는 다섯 가지 인프라 모드를 지원합니다. 체크 표시({{< X >}})는 해당 모드에서 기능을 사용할 수 있음을 나타냅니다.

| 기능 | [Full](#full) (기본값) | [Basic](#basic) | [End User Device](#end-user-device) | [Cloud Cost Only](#cloud-cost-only) | [None](#none) |
|------------|-------------------------|-----------------|-------------------------------------|-------------------------------------|---------------|
| 시스템 리소스 메트릭 | {{< X >}} | {{< X >}} | {{< X >}} | Cloud Cost Management 전용 | |
| 인프라 통합 | {{< X >}} (모두) | {{< X >}} ([제한된 세트](#basic)) | {{< X >}} | Cloud Cost Management 전용 | |
| Container Monitoring | {{< X >}} | | | | |
| Live Processes | {{< X >}} | | {{< X >}} | | |
| 사용자 지정 검사 및 로그 전용 통합 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| 사용자 지정 메트릭 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |
| 컨테이너 및 영구 볼륨 비용 할당 | {{< X >}} | | | {{< X >}} | |
| 인프라 대시보드에 표시 | {{< X >}} | {{< X >}} | | | |

### 전체 {#full}

`full`
: **기본값**: 예<br>
**최소 Agent 버전**: 7.73.0<br>
**권장 대상**: 대부분의 사용 사례<br>
: Agent는 시스템 리소스 메트릭과 프로세스 데이터를 수집하고, 모든 인프라 통합을 실행하며, Container Monitoring 및 Live Processes를 지원합니다. `infrastructure_mode` 값을 설정하지 않은 경우, Agent는 `full` 모드로 실행됩니다.

### 기본 {#basic}

`basic`
: **최소 Datadog Agent 버전**: 7.73.0 (Linux, macOS), 7.76.2 (Windows)<br>
**권장 대상**: 시스템 리소스 메트릭만 필요한 VM 및 물리적 서버<br>
: Agent는 시스템 리소스 메트릭(CPU, 메모리, 디스크, 네트워크)과 제한된 프로세스 및 서비스 데이터를 수집합니다. 다음 통합만 실행됩니다.
  - [Cisco ACI][25] (7.78+)
  - [Cisco SD-WAN][26] (7.78+)
  - [Directory][3] (7.80+)
  - [Disk][2]
  - [Network][4]
  - [NTP][5]
  - [Processes][6]
  - [SNMP][28] (7.78+)
  - [System Check][1]
  - [Systemd][7]
  - [Versa][27] (7.78+)
  - [Windows Certificate Store][8] (7.80+)
  - [Windows Crash Detection][9]
  - [Windows Event Log][17]
  - [Windows Kernel Memory][10]
  - [Windows Performance Counters][11] (7.80+)
  - [Windows Registry][12] (7.80+)
  - [Windows Services][13] (7.78+)
  - [WMI Check][14] (7.80+)
  - [사용자 지정 검사][15] (접두사: `custom_`)

Basic 모드에서 vSphere, Proxmox 또는 Nutanix를 통해 호스트를 모니터링하려면 [가상화 통합을 위한 Basic 모드 구성](#configure-basic-mode-for-virtualization-integrations)을 참조하세요.

### 최종 사용자 장치 {#end-user-device}

<div class="alert alert-info">최종 사용자 장치 모드는 미리 보기로 제공되고 있습니다. 제품 기능을 확인하고 액세스를 요청하려면 <a href="/infrastructure/end_user_device_monitoring/">End User Device Monitoring</a>을 참조하세요.</div>

`end_user_device`
: **최소 Datadog Agent 버전**: 7.76.2<br>
**권장 대상**: 직원 데스크톱, 노트북 및 워크스테이션<br>
: Agent에는 Container Monitoring을 제외한 모든 [전체 모드](#full) 기능과 다음 기능이 포함됩니다.
  - 장치 성능 모니터링
  - 로그 수집
  - Wi-Fi Monitoring
  - Windows Crash Detection
  - Network Path Monitoring

: 전체 설명은 [주요 기능][18]을 참조하세요. 장치별 요구 사항 및 설치 지침은 [End User Device Monitoring 설정][33]을 참조하세요.

### Cloud Cost Only {#cloud-cost-only}

`cloud_cost_only`
: **최소 Agent 버전**: 7.82.0 (Kubernetes의 경우 7.86.0 이상 권장)<br>
**권장 대상**: Infrastructure 또는 Container Monitoring 없이 [Cloud Cost Management][34]를 사용하는 호스트 및 Kubernetes 클러스터<br>
: Agent는 Cloud Cost Management가 컨테이너 비용 할당, 영구 볼륨 비용 할당 및 컴퓨팅 리소스 최적화 권장 사항을 위해 필요로 하는 데이터를 전송합니다. 이 모드의 Agent에서 수집된 메트릭은 Cloud Cost Management에서만 사용할 수 있으며, Metrics Explorer, 대시보드, 모니터 또는 인프라 뷰에는 표시되지 않습니다. 이 모드의 호스트와 컨테이너에는 Infrastructure 또는 Container Monitoring 비용이 청구되지 않습니다.
: 커스텀 메트릭 및 [커스텀 체크][15]에 `custom_` 접두사가 붙으면 Full 모드와 동일하게 작동하며 커스텀 메트릭으로 청구됩니다.
: Kubernetes에서는 노드 Agent, Cluster Agent 및 모든 Cluster Check Runner에서 모드를 설정합니다. 요구 사항, Kubernetes 구성 및 청구 관련 고려 사항은 [Cloud Cost Only 모드에서 Agent를 사용하여 컨테이너 및 호스트 데이터 수집][35]을 참조하세요.

### 없음 {#none}

`none`
: **최소 Agent 버전**: 7.77.0<br>
**권장 대상**: [Log Management][19], [APM][20] 또는 [Error Tracking][21] 전용으로 구성된 호스트<br>
: Agent는 인프라 메트릭을 수집하거나 인프라 통합을 실행하지 않습니다. 사용자 지정 메트릭, `custom_` 접두사가 붙은 [사용자 지정 검사][15], [journald][16] 또는 [Windows Event Log][17]와 같은 로그 전용 통합은 계속 사용할 수 있습니다.
: `none` 모드의 호스트는 Agent가 Datadog으로 메타데이터를 계속 전송하기 때문에 [Fleet Automation][22]의 {{< ui >}}View Agents{{< /ui >}} 탭에 표시됩니다. 그러나 이러한 호스트는 인프라 대시보드나 인프라 메트릭에 의존하는 쿼리에는 표시되지 않습니다.

## Agent 인프라 모드 구성 {#configure-agent-infrastructure-mode}

모니터링하려는 각 호스트에서 Agent의 인프라 모드를 설정합니다.

### 새 호스트 {#new-hosts}

Agent를 처음 설치할 때 인프라 모드를 구성하려면 설치 스크립트가 호출되기 전에 `DD_INFRASTRUCTURE_MODE=<MODE>` 환경 변수를 설정하세요.

{{< tabs >}}
{{% tab "Linux" %}}
다음 명령에서 `<API_KEY>`를 조직의 [Datadog API 키](https://app.datadoghq.com/organization-settings/api-keys)로, `<DD_SITE>`를 **{{< region-param key="dd_site" >}}**, 그리고 `<MODE>`를 `full`, `basic`, `end_user_device`, `cloud_cost_only` 또는 `none`으로 바꿉니다:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DD_SITE>" \
DD_INFRASTRUCTURE_MODE="<MODE>" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```
{{% /tab %}}
{{% tab "Windows" %}}
다음 명령에서 `<API_KEY>`를 조직의 [Datadog API 키](https://app.datadoghq.com/organization-settings/api-keys)로, `<DD_SITE>`를 **{{< region-param key="dd_site" >}}**, 그리고 `<MODE>`를 `full`, `basic`, `end_user_device`, `cloud_cost_only` 또는 `none`으로 바꿉니다:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DD_SITE>" DD_INFRASTRUCTURE_MODE="<MODE>"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```
{{% /tab %}}
{{< /tabs >}}

### 기존 호스트 {#existing-hosts}

기존 호스트의 인프라 모드를 설정하려면 다음 단계를 따르세요.

1. [Agent 구성 파일][23]을 열고 루트 수준에 `infrastructure_mode`를 추가합니다. `<MODE>`를 `full`, `basic`, `end_user_device`, `cloud_cost_only` 또는 `none`으로 바꿉니다.

    {{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true"
      collapsible="true" >}}
infrastructure_mode: <MODE>
    {{< /code-block >}}

2. [Datadog Agent 재시작][24].

## 가상화 통합을 위한 Basic 모드 구성 {#configure-basic-mode-for-virtualization-integrations}

Datadog Agent를 실행하지 않는 VM을 포함하여 검색된 호스트 및 VM을 Basic으로 보고하도록 가상화 통합 인스턴스에서 `infrastructure_mode: basic`을 설정합니다. 이 설정은 통합을 실행하는 호스트의 `datadog.yaml`에서 구성된 모드와는 별개입니다. Basic 모드의 Agent는 가상화 통합을 실행할 수 없으므로 해당 호스트의 Agent는 Full 모드를 사용해야 합니다.

모니터링되는 VM이 Full 또는 Basic 모드에서 Datadog Agent를 실행하는 경우 가상화 통합의 모드보다 Agent의 모드가 우선합니다. 해당 Agent가 Basic 모드를 사용하도록 구성합니다. 다음 표는 모니터링되는 VM의 유효 모드를 보여줍니다.

| 모니터링되는 VM의 Agent | VM의 유효 모드 |
|---|---|
| Agent 없음 또는 None 모드의 Agent | 통합의 모드 |
| Basic 모드의 Agent | Basic |
| Full 모드의 Agent | Full |

아래 예시는 기존 통합 구성에서 추가하거나 업데이트할 필드를 보여줍니다. 통합 설정 지침의 인증 설정 및 기타 필수 옵션을 유지합니다. 구성을 업데이트한 후 통합을 실행 중인 [Agent를 다시 시작][24]합니다.

### vSphere {#vsphere}

vSphere 통합을 실행 중인 호스트에서 Agent 버전 7.74.0 이상을 사용합니다. [vSphere 통합 설정 지침][29]을 따르고 관련 인스턴스에서 `infrastructure_mode`를 `basic`으로 설정합니다.

```yaml
instances:
  - host: <VCENTER_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Proxmox {#proxmox}

Proxmox 통합을 실행 중인 호스트에서 Agent 버전 7.82.0 이상을 사용합니다. [Proxmox 통합 설정 지침][30]을 따르고 관련 인스턴스에서 `infrastructure_mode`를 `basic`으로 설정합니다.

```yaml
instances:
  - proxmox_server: <PROXMOX_API_ENDPOINT>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

### Nutanix {#nutanix}

Nutanix 통합을 실행 중인 호스트에서 Agent 버전 7.83.0 이상을 사용합니다. [Nutanix 통합 설정 지침][31]을 따르고 관련 인스턴스에서 `infrastructure_mode`를 `basic`으로 설정합니다.

```yaml
instances:
  - pc_ip: <PRISM_CENTRAL_HOSTNAME>
    infrastructure_mode: basic
    # Retain the other required settings for this instance.
```

## 인프라 모드 검증 {#verify-infrastructure-mode}

호스트에 설정된 인프라 모드를 검증하려면 다음 단계를 따르세요.

1. [Fleet Automation][22]으로 이동하여 {{< ui >}}View Agents{{< /ui >}} 탭을 선택합니다.
1. {{< ui >}}Group by{{< /ui >}} 드롭다운에서 {{< ui >}}Infrastructure Mode{{< /ui >}}를 선택합니다.
1. 모드 그룹을 클릭하여 확장하고 포함된 호스트를 조회합니다.
1. 필요시 검색 창을 사용하여 특정 호스트 이름으로 필터링합니다(예: `hostname:worker1`).

{{< img src="agent/configuration/fa_group_by_infra_mode-1.png" alt="Group by 드롭다운에서 Infrastructure Mode가 선택된 Fleet Automation의 View Agents 페이지. 311개의 호스트가 포함된 Full 그룹이 펼쳐져 있으며 hostname, Agent, OTEL, integrations, services 및 remote configuration status 열이 표시됩니다." style="width:90%" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/system/
[2]: /ko/integrations/disk/
[3]: /ko/integrations/directory/
[4]: /ko/integrations/network/
[5]: /ko/integrations/ntp/
[6]: /ko/integrations/process/
[7]: /ko/integrations/systemd/
[8]: /ko/integrations/windows-certificate/
[9]: /ko/integrations/wincrashdetect/
[10]: /ko/integrations/winkmem/
[11]: /ko/integrations/windows-performance-counters/
[12]: /ko/integrations/windows-registry/
[13]: /ko/integrations/windows-service/
[14]: /ko/integrations/wmi/
[15]: /ko/extend/custom_checks/
[16]: /ko/integrations/journald/
[17]: /ko/integrations/event-viewer/
[18]: /ko/infrastructure/end_user_device_monitoring/#key-capabilities
[19]: /ko/logs/
[20]: /ko/tracing/
[21]: /ko/error_tracking/
[22]: https://app.datadoghq.com/fleet
[23]: /ko/agent/configuration/agent-configuration-files/
[24]: /ko/agent/configuration/agent-commands/#restart-the-agent
[25]: /ko/integrations/cisco-aci/
[26]: /ko/integrations/cisco-sdwan/
[27]: /ko/integrations/versa/
[28]: /ko/integrations/snmp/
[29]: /ko/integrations/vsphere/#setup
[30]: /ko/integrations/proxmox/#setup
[31]: /ko/integrations/nutanix/#setup
[32]: /ko/infrastructure/end_user_device_monitoring/
[33]: /ko/infrastructure/end_user_device_monitoring/setup/
[34]: /ko/cloud_cost_management/
[35]: /ko/cloud_cost_management/setup/agent_cloud_cost_only_mode/