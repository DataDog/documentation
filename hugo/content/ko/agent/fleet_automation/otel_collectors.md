---
description: Fleet Automation을 사용하여 전체 플릿의 OpenTelemetry Collector를 보고 시각화하며 Agent의
  Collector를 구성하세요.
further_reading:
- link: /agent/fleet_automation/fleet_view/
  tag: 설명서
  text: Fleet 보기
- link: /agent/fleet_automation/configure_agents/
  tag: 설명서
  text: Agent 구성
- link: /opentelemetry/integrations/datadog_extension/
  tag: 설명서
  text: Datadog 확장 프로그램
- link: /opentelemetry/integrations/opamp_extension/
  tag: 설명서
  text: OpAMP Extension
- link: /opentelemetry/setup/agent/
  tag: 설명서
  text: Datadog Agent를 통해 OpenTelemetry 데이터 전송
- link: https://www.datadoghq.com/blog/manage-opentelemetry-collectors-with-datadog-fleet-automation
  tag: 블로그
  text: Datadog Fleet Automation으로 모든 OpenTelemetry Collector 관리하기
title: OpenTelemetry Collector 관리
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">
Agent의 Collector에서 원격 플레어 수집은 US1-FED 또는 US2-FED에서 지원되지 않습니다.
</div>
{{< /site-region >}}

[Fleet Automation][1]은 Datadog Agent와 함께 OpenTelemetry(OTel) Collector를 나열합니다. 세 가지 종류의 Collector를 지원합니다.

- **Agent의 Collector**: Datadog Agent와 함께 실행되는 OTel Collector입니다.
- **DDOT Collector**: Datadog 버전의 OpenTelemetry Collector입니다. Datadog Agent가 필요하지는 않지만, Datadog은 Agent를 함께 실행할 것을 권장합니다.
- **업스트림 Collector**: contrib 배포판이나 사용자 지정 빌드와 같은 OpenTelemetry 프로젝트의 Collector입니다.

모든 종류의 Collector에 대해 버전, 배포판, 구성을 확인하고 텔레메트리 데이터가 파이프라인을 통해 어떻게 흐르는지 볼 수 있습니다. Agent의 Collector의 경우 Fleet Automation에서 [구성](#configure-the-agents-collector), [플레어 전송](#send-a-remote-flare-from-the-agents-collector), [업그레이드](#upgrade-the-agents-collector)를 수행할 수 있습니다. 이러한 기능은 [Remote Configuration][2]을 사용하므로 DDOT Collector나 업스트림 Collector에서는 사용할 수 없습니다.

## 전제 조건 {#prerequisites}

- **Agent의 Collector**: 별도의 설정이 필요하지 않습니다. 구성 보기는 기본적으로 활성화되어 있습니다.
- **DDOT Collector**: Datadog Extension이 자동으로 활성화됩니다. 수동으로 구성하지 마세요.
- **업스트림 OpenTelemetry Collector**: Collector 구성에 [Datadog Extension][4](권장) 또는 [OpAMP extension][15]을 추가하세요.

## OpenTelemetry Collector 검사 {#examine-an-opentelemetry-collector}

[Fleet View][1]에서 OTel Collector를 필터링하고 Collector를 선택하여 세부 정보 패널을 엽니다. 각 Collector에서 다음을 확인할 수 있습니다.

- Collector 버전
- Collector 배포판
- Collector의 구성 YAML
- Collector의 파이프라인 및 토폴로지 보기
- [Audit Trail events][6](구성 변경, 업그레이드, 플레어 등, Agent의 Collector 전용)

## OTel Collector 상태 모니터링 {#monitor-otel-collector-health}

{{< callout url="https://www.datadoghq.com/product-preview/otel-collector-health-in-fleet-automation/" header="미리 보기에 참여하세요!" >}}
OTel Collector 상태는 미리 보기 상태입니다. 이 기능에 관심이 있다면 양식을 작성하여 액세스 권한을 요청하세요.
{{< /callout >}}

Collector의 상태 신호를 표시하려면 Collector의 [내부 텔레메트리][16]를 활성화하세요. OpAMP extension을 사용하는 경우 [Collector의 내부 텔레메트리 전송][17]을 참조하세요.

OTel Collector 상태 신호를 사용하여 다음을 수행할 수 있습니다.

- OTel 파이프라인 및 서비스에 영향을 미치는, 눈에 띄지 않는 텔레메트리 데이터 손실과 이상 징후를 감지합니다.
- 안내형 문제 해결 정보를 활용하여 실행 중인 구성 및 파이프라인 토폴로지의 문제를 진단하고 해결합니다.
- 전체 플릿에서 발생하는 파이프라인 위험을 한눈에 파악하고 완화합니다.

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="Agent & Collector Health Issues 패널이 열려 있는 Fleet View로, 상태가 비정상이거나 경고 상태인 Agent와 OTel Collector를 보여줍니다." style="width:100%;" >}}

Fleet View에서 상태 신호를 보려면 [Agent 및 OTel Collector 상태 모니터링][7]을 참조하세요.

## OTel 파이프라인 시각화 {#visualize-otel-pipelines}

OTel Collector의 {{< ui >}}Configuration{{< /ui >}} 탭에는 {{< ui >}}Pipeline{{< /ui >}} 및 {{< ui >}}Topology{{< /ui >}} 보기가 포함되어 있습니다. 이 뷰는 텔레메트리 데이터가 OTel 파이프라인을 통해 어떻게 흐르는지 보여줍니다.

이러한 보기에 액세스하려면 다음 단계를 따르세요.

1. [**Fleet Automation**][1]으로 이동합니다.
1. OTel Collector를 필터링합니다.
1. Collector를 선택하여 세부 정보 패널을 엽니다.
1. {{< ui >}}Configuration{{< /ui >}} 탭을 클릭합니다.
1. {{< ui >}}Pipeline{{< /ui >}} 또는 {{< ui >}}Topology{{< /ui >}}를 {{< ui >}}View as{{< /ui >}} 옵션에서 선택합니다.

### 파이프라인 보기 {#pipeline-view}

{{< ui >}}Pipeline{{< /ui >}} 보기는 단일 OTel Collector에 대한 텔레메트리 파이프라인을 표시합니다. 파이프라인 보기를 사용하여 다음을 수행하세요.

- 구성된 수신기, 프로세서 및 익스포터 간의 텔레메트리 라우팅을 검증하세요
- {{< ui >}}Show traffic{{< /ui >}} 토글을 활성화하여 데이터 손실 및 병목 현상과 같은 데이터 흐름 문제를 식별합니다. 이 토글을 사용하려면 Collector의 [내부 텔레메트리][16]가 필요합니다.
- 구성 요소 노드에 표시된 활성 모니터 경보를 검토하여 파이프라인 경보를 조사합니다.

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="OTel Collector 구성 요소 간의 텔레메트리 라우팅을 보여주는 파이프라인 보기입니다." style="width:100%;" >}}

### 토폴로지 보기 {#topology-view}

<div class="alert alert-info">토폴로지 뷰에 게이트웨이 Collector를 표시하려면 파이프라인의 각 Collector에서 Datadog Extension을 구성하세요. <a href="/opentelemetry/integrations/datadog_extension/#5-optional-configure-gateway-topology">게이트웨이 토폴로지 구성</a>을 참조하세요.</div>

{{< ui >}}Topology{{< /ui >}} 보기에서는 DaemonSet 및 게이트웨이로 배포된 OTel Collector 전반의 전달 체인을 표시합니다. 토폴로지 보기를 사용하여 다음을 수행하세요.

- DaemonSet-to-gateway 아키텍처의 Collector 전반에서 텔레메트리 라우팅 검증
- {{< ui >}}Show traffic{{< /ui >}} 토글을 활성화하여 각 에지에 데이터 흐름 속도를 오버레이하고 데이터 손실 및 병목 현상 식별
- Collector 노드에 표시된 활성 모니터 경보를 검토하여 파이프라인 문제 조사

{{< img src="/agent/fleet_automation/fleet-automation-gateway-topology.png" alt="게이트웨이 Collector를 통해 Datadog으로 전달되는 DaemonSet Collector를 보여주는 토폴로지 보기입니다." style="width:100%;" >}}

## Agent의 Collector 구성 {#configure-the-agents-collector}

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" header="미리 보기에 참여하세요!" >}}
Fleet Automation을 사용한 Agent의 Collector 구성은 미리 보기 상태입니다. 이 기능에 관심이 있다면 양식을 작성하여 액세스 권한을 요청하세요.
{{< /callout >}}

Fleet Automation을 사용하여 여러 호스트에서 Agent의 Collector에 대한 OTel 구성을 한 번에 업데이트하세요. 특정 필드를 업데이트하거나 전체 YAML 구성을 바꿀 수 있습니다.

### Agent의 Collector 구성을 위한 사전 요구 사항 {#prerequisites-for-configuring-the-agents-collector}

- 조직과 Agent의 API 키에 대해 활성화된 [원격 구성][2]
- [Agent의 Collector][9]가 활성화된 Agent 버전 7.83.1 이상
- 설치 스크립트 또는 Ansible Datadog Role을 사용하여 설치한 Linux VM, 또는 Windows VM

### 여러 호스트에서 Agent의 Collector 구성 {#configure-the-agents-collector-on-multiple-hosts}

1. Fleet Automation에서 [Configuration][10] 탭을 엽니다.
1. {{< ui >}}Configure OTel with YAML{{< /ui >}} 카드에서 {{< ui >}}Configure{{< /ui >}}을 클릭합니다.

   {{< img src="/agent/fleet_automation/fa-configure-otel-yaml.png" alt="Agent 구성 옵션 중 Configure OTel with YAML 카드가 강조 표시된 Fleet Automation의 Configuration 탭입니다." style="width:100%;" >}}

1. 구성의 범위를 대상 Collector로 지정합니다. 호스트 정보 또는 태그를 기준으로 필터링하여 특정 그룹을 대상으로 지정합니다.
1. 대상 필드를 업데이트하거나 전체 YAML 구성을 바꿉니다.

1. 배포 계획을 검토하여 범위가 지정된 Collector 및 배포 설정(예: 롤아웃 동시성)을 확인합니다.
1. {{< ui >}}Deploy Configuration{{< /ui >}}을 클릭하여 배포를 시작합니다. [배포 페이지][11]에서 진행 상황을 추적합니다.

단일 Agent의 Collector 구성을 편집하려면 [단일 Agent 또는 해당 Collector의 구성 편집][12]을 참조하세요.

## Agent의 Collector에서 원격 플레어 전송 {#send-a-remote-flare-from-the-agents-collector}

Agent에서 Remote Configuration을 활성화한 후 Agent의 Collector에서 플레어를 전송할 수 있습니다. 지침은 [원격 플레어 전송][13]을 참조하세요.

## Agent의 Collector 업그레이드 {#upgrade-the-agents-collector}

Agent의 Collector는 Agent와 함께 번들로 제공되므로 Agent를 업그레이드하면 해당 Collector도 업그레이드됩니다. Agent를 원격으로 업그레이드하려면 [Agent 업그레이드][14]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /ko/agent/guide/setup_remote_config
[4]: /ko/opentelemetry/integrations/datadog_extension/#setup
[6]: /ko/agent/fleet_automation/fleet_view/#view-audit-trail-events
[7]: /ko/agent/fleet_automation/fleet_view/#monitor-agent-and-otel-collector-health
[9]: /ko/opentelemetry/setup/ddot_collector/install/
[10]: https://app.datadoghq.com/fleet/agent-management
[11]: https://app.datadoghq.com/fleet/deployments
[12]: /ko/agent/fleet_automation/configure_agents/#edit-the-configuration-of-a-single-agent-or-its-collector
[13]: /ko/agent/fleet_automation/fleet_view/#send-a-remote-flare
[14]: /ko/agent/fleet_automation/upgrade_agents/
[15]: /ko/opentelemetry/integrations/opamp_extension/
[16]: /ko/opentelemetry/integrations/datadog_extension/#4-enable-the-collectors-internal-telemetry
[17]: /ko/opentelemetry/integrations/opamp_extension/#3-send-the-collectors-internal-telemetry