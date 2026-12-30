---
description: Cloudcraft의 Agent 오버레이를 사용하여 Datadog Agent가 설치된 위치와 호스트별로 활성화된 기능을 확인하세요.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: 설명서
  text: 인프라 오버레이
- link: /datadog_cloudcraft/overlays/security/
  tag: 설명서
  text: 보안 오버레이
- link: /datadog_cloudcraft/overlays/ccm/
  tag: 설명서
  text: Cloud Cost Management 오버레이
- link: /agent/fleet_automation/
  tag: 설명서
  text: Fleet Automation
title: Agent
---
## 개요 {#overview}

<div class="alert alert-info">Agent 오버레이는 vSphere 계정에서 사용할 수 없습니다.</div>

Agent 오버레이는 Datadog Agent가 설치된 위치와 호스트별로 활성화된 기능(예: Application Performance Monitoring(APM), Cloud Network Monitoring(CNM), Log Management 등)을 보여줍니다. 이는 환경 전반의 가시성 격차를 평가하는 데 도움이 됩니다.

## 호스트에 대한 작업 수행 {#take-action-on-hosts}

호스트를 클릭하여 해당 호스트의 Agent 버전과 활성화된 Datadog 제품이 표시된 미니 패널을 여세요. 미니 패널에서 {{< ui >}}View Full Details{{< /ui >}}을 클릭하면 Fleet Automation으로 직접 연결되는 링크가 포함된 사이드 패널이 열리고, Fleet Automation에서 구성을 배포하거나 Agent를 업그레이드할 수 있습니다. 대량 작업을 위해 여러 호스트나 리소스 그룹을 선택하려면 Mac에서는 <kbd>Command</kbd> 키를, Windows에서는 <kbd>Control</kbd> 키를 누른 상태에서 각각 클릭하세요.

{{< img src="datadog_cloudcraft/overlays/observability_overlay_with_fleet_4.mp4" alt="Cloudcraft의 Agent 오버레이, 호스트를 클릭하여 미니 패널 열기, 사이드 패널을 열어 Fleet Automation으로 구성 배포 또는 Agent 업그레이드." video=true >}}

## Datadog 적용 범위 보기 {#view-datadog-coverage}

다이어그램 위에서 APM, Logs, CNM과 같은 제품을 선택하여 해당 제품이 적용되는 호스트를 확인하세요. {{< ui >}}Summary{{< /ui >}}을 선택하여 Agent가 설치된 위치를 확인하세요.

### 범례 {#legend}

다이어그램 오른쪽 하단에 있는 범례는 각 상태에 있는 호스트의 수를 보여줍니다.

| 핀 색상 | 설명                                                                                          |
|-----------|------------------------------------------------------------------------------------------------------|
| 녹색     | Agent가 설치되어 있으며, 제품을 선택한 경우 해당 제품이 호스트에 적용됩니다.                   |
| 주황색    | Agent가 설치되어 있지만 선택한 제품이 호스트에 적용되지 않습니다. Agent 버전 보기에서는 Agent의 버전이 오래되었습니다. |
| 회색      | Agent가 설치되지 않았습니다.                                                                           |

### 추적된 기능 {#tracked-features}

Agent 오버레이는 다음 제품의 적용 범위를 추적합니다.

| 기능           | 설명                                                        |
|-------------------|--------------------------------------------------------------------|
| Agent 버전     | Datadog Agent 설치 여부 및 버전 확인         |
| GPU Monitoring    | GPU Monitoring 적용 범위                                            |
| APM               | Application Performance Monitoring(수집된 트레이스)              |
| CSPM              | Cloud Security Misconfigurations 적용 범위                          |
| WP                | Workload Protection 적용 범위                                       |
| Logs              | Log Management 수집 상태                                   |
| CNM               | Cloud Network Monitoring 적용 범위                                  |
| Process           | 프로세스 모니터링 활성화됨                                         |
| USM               | Universal Service Monitoring 적용 범위                           |
| CSM VM Hosts      | 호스트의 Cloud Security Vulnerabilities 적용 범위                |
| CSM VM Containers | 컨테이너의 Cloud Security Vulnerabilities 적용 범위           |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}