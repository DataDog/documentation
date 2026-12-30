---
description: 역할 권한과 범위 지정 권한을 사용하여 Fleet Automation에서 Datadog Agent를 업그레이드하고 구성할 수
  있는 사용자와 대상 Agent를 제어하세요.
disable_toc: false
further_reading:
- link: /agent/fleet_automation/
  tag: 설명서
  text: Fleet Automation
- link: /account_management/rbac/
  tag: 설명서
  text: 역할 기반 액세스 제어
- link: /account_management/rbac/granular_access/
  tag: 설명서
  text: 세분화된 액세스 제어
- link: /account_management/teams/
  tag: 설명서
  text: Datadog Teams
title: Fleet Automation에 대한 액세스 제어
---
Fleet Automation은 두 가지 계층의 액세스 제어를 사용합니다.

- **역할 권한**은 사용자가 Fleet Automation에서 Agent 업그레이드나 구성과 같은 작업을 수행할 수 있는지 제어합니다. 역할 권한은 모든 조직에서 사용할 수 있습니다.
- **범위 지정 권한**은 해당 작업을 특정 Agent로 제한합니다. 범위 지정 권한은 현재 Preview 단계인 세분화된 액세스 제어의 일부입니다.

Agent를 업그레이드하거나 구성하려면 사용자에게 해당 작업에 대한 역할 권한이 필요합니다. 조직에서 범위 지정 권한을 사용하는 경우, 범위 지정 권한을 통해서도 해당 Agent에 대한 작업 권한이 사용자에게 부여되어야 합니다.

**참고**: 두 계층 모두 사용자가 볼 수 있는 Agent를 제한하지는 않습니다. Fleet Automation을 열 수 있는 모든 사용자는 모든 Agent와 해당 구성을 볼 수 있습니다.

## Fleet Automation을 위한 역할 권한 {#role-permissions-for-fleet-automation}

[역할][1]을 통해 다음 권한을 할당하여 사용자가 수행할 수 있는 Fleet Automation 작업을 제어하세요.

| 권한 | 사용자에게 허용되는 작업 |
|---|---|
| Hosts Read | Fleet Automation 보기. |
| API Keys Read | Agent의 API 키 세부 정보를 보고 API 키별로 Agent를 필터링합니다. |
| Agent Upgrade | Agent 업그레이드 및 업그레이드 일정 생성. API를 통해 업그레이드를 시작하거나 취소하려면 사용자에게 Agent 구성 관리 권한도 필요합니다. |
| Agent Configuration Management | Agent 구성을 생성합니다. 구성을 배포하려면 Agent Upgrade 권한도 필요합니다. |
| Agent Flare Collection | Fleet Automation에서 원격으로 플레어를 보냅니다. |
| User Access Manage | 범위 지정 권한을 생성, 편집 및 삭제합니다. |

모든 Datadog 권한에 대한 설명은 [Datadog 역할 권한][2]을 참조하세요.

## Fleet Automation을 위한 범위 지정 권한 {#scoped-permissions-for-fleet-automation}

{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
Fleet Automation에 대한 세분화된 액세스 제어는 현재 Preview 단계입니다. 액세스를 요청하려면 고객 성공 관리자 또는 <a href="/help/">Datadog Support</a>에 문의하세요.
{{< /callout >}}

세분화된 액세스 제어를 사용하면 범위 지정 권한으로 팀, 역할 또는 사용자가 업그레이드하거나 구성할 수 있는 Agent를 제한할 수 있습니다. 예를 들어, 각 애플리케이션 팀이 자신의 팀 이름으로 태그가 지정된 Agent만 관리하도록 허용하고, 중앙 플랫폼 팀은 모든 Agent를 관리하도록 할 수 있습니다.

범위 지정 권한은 Fleet Automation UI, API 또는 Datadog MCP Server에서 업그레이드나 구성 배포가 시작될 때마다 확인됩니다. API 요청의 경우, Datadog은 애플리케이션 키를 소유한 사용자 또는 서비스 계정의 액세스 권한을 확인합니다. MCP Server 요청의 경우, 로그인한 사용자의 액세스 권한을 확인합니다. Terraform으로 관리되는 업그레이드 일정은 UI에서 생성된 일정과 동일한 규칙을 따릅니다.

범위 지정 권한은 [Agent의 Collector][10]에도 적용됩니다. Agent의 Collector에 대한 구성 변경 사항은 다른 Agent 구성 배포와 마찬가지로 확인됩니다. Collector가 Agent의 일부로 설치된 경우, Agent를 업그레이드하면 Collector도 함께 업그레이드됩니다.

### 범위 지정 권한의 작동 방식 {#how-scoped-permissions-work}

각 범위 지정 권한은 다음 부분으로 구성됩니다.

**설명**
: 범위 지정 권한의 이름입니다.

**범위**
: `team:checkout` 또는 `env:prod`과 같이 Agent 그룹을 선택하는 태그 필터입니다. 범위는 [호스트 맵][11] 및 [Infrastructure 목록][12]에 표시되는 호스트 태그와 일치합니다. 필터가 없는 범위는 모든 Agent와 일치합니다. {{< ui >}}Access Controls{{< /ui >}} 페이지에서 {{< ui >}}Scope{{< /ui >}} 열에 {{< ui >}}Any Agent{{< /ui >}}로 표시됩니다. 호스트 태그 변경은 새 태그가 호스트에 나타난 후 다음 배포에 적용됩니다.

**기능**
: 범위 지정 권한이 포함하는 작업: {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} 또는 둘 다입니다.

**액세스 권한 보유**
: 범위 내 Agent에 대한 편집 액세스 권한을 부여받는 Datadog Teams, 역할, 사용자 및 서비스 계정입니다. 팀에 액세스 권한을 부여하면 해당 [하위 팀][9]에도 액세스 권한이 부여됩니다.

{{< img src="/agent/fleet_automation/access_controls_list.png" alt="Description, Scope, Features, Has Access 열에 6개의 범위 지정 권한이 나열된 액세스 제어 페이지입니다. 한 범위 지정 권한의 범위는 Any Agent이며, 다른 권한은 Has Access 열에 Unrestricted로 표시됩니다." style="width:100%;" >}}

### 범위 지정 권한이 결합되는 방식 {#how-scoped-permissions-combine}

- **기본 액세스 거부**: 사용자는 범위 지정 권한을 통해 해당 Agent에 대한 기능을 부여받은 경우에만 Agent를 업그레이드하거나 구성할 수 있습니다.
- **범위 지정 권한을 통한 액세스 권한 추가만 허용**: 범위 지정 권한이 겹치면 사용자는 모든 권한이 결합된 액세스 권한을 얻습니다. 범위 지정 권한에서 사용자나 팀을 제외할 수 없습니다.
- **제한 없는 범위 지정 권한을 통한 모든 사용자 액세스**: {{< ui >}}Has access{{< /ui >}} 아래에 나열된 사람이 없는 범위 지정 권한은 {{< ui >}}Unrestricted{{< /ui >}}으로 표시됩니다. [일치하는 역할 권한](#role-permissions-for-fleet-automation)을 가진 모든 사용자는 해당 Agent에 대해 작업을 수행할 수 있습니다. Unrestricted 범위 지정 권한의 범위가 {{< ui >}}Any Agent{{< /ui >}}인 경우, 다른 범위 지정 권한은 해당 권한이 적용되는 기능을 제한하지 않습니다. {{< ui >}}Organization access{{< /ui >}}가 {{< ui >}}Editor{{< /ui >}}로 설정된 범위 지정 권한도 동일하게 작동하지만, {{< ui >}}Has access{{< /ui >}} 아래에 조직이 나열되어 표시됩니다.

범위 지정 권한이 결합되는 방식에 대한 예시는 [예시 설정](#example-setups)을 참조하세요.

### 시작하기 전에 {#before-you-begin}

- 범위 지정 권한을 생성, 편집 또는 삭제하려면 User Access Manage 권한이 필요합니다. 이 권한이 없는 사용자는 {{< ui >}}Access Controls{{< /ui >}} 페이지를 읽기 전용 모드로 보게 됩니다.
- 그룹화하려는 Agent가 `team` 또는 `env`와 같은 호스트 태그를 공유하는지 확인합니다.

### Default 범위 지정 권한 교체 {#replace-the-default-scoped-permission}

Datadog이 조직에 대해 범위 지정 권한을 활성화하면 {{< ui >}}Default{{< /ui >}}이라는 시작 범위 지정 권한이 생성됩니다. Default 범위 지정 권한은 모든 Agent에 적용되며, 이미 Agent Upgrade 또는 Agent Configuration Management 권한을 가진 모든 사용자에게 액세스 권한을 부여합니다. 결과적으로 Preview가 활성화되어도 액세스 권한을 얻거나 잃는 사용자는 없습니다.

Default 범위 지정 권한에서 직접 만든 범위 지정 권한으로 전환하려면 다음 단계를 따르세요.

각 Agent 그룹과 이를 관리하는 팀에 대한 1. [범위 지정 권한을 생성합니다](#create-a-scoped-permission).
1. Agent를 업그레이드하거나 구성해야 하는 모든 팀이 새 범위 지정 권한 중 하나를 통해 액세스할 수 있는지 확인합니다.
1. Default 범위 지정 권한을 삭제합니다. Default 범위 지정 권한을 삭제하기 전까지는 다른 범위 지정 권한이 액세스를 제한하지 않습니다.

<div class="alert alert-warning">모든 범위 지정 권한을 삭제하면 Datadog이 Default 범위 지정 권한을 복원합니다. Default 범위 지정 권한은 해당 역할 권한이 있는 모든 사용자에게 모든 Agent에 대한 Upgrades and Configurations 액세스 권한을 부여합니다.</div>

### 범위 지정 권한 생성 {#create-a-scoped-permission}

1. [Fleet Automation][3]에서 {{< ui >}}Permissions{{< /ui >}}를 클릭하여 [{{< ui >}}Access Controls{{< /ui >}} 페이지][4]를 엽니다.
1.  {{< ui >}}Add Permission{{< /ui >}}를 클릭합니다.
1. 설명을 입력합니다.
1.  {{< ui >}}Grant access to{{< /ui >}}에서 {{< ui >}}Configurations{{< /ui >}}, {{< ui >}}Upgrades{{< /ui >}} 또는 둘 다를 선택합니다.
1.  {{< ui >}}Select the Agents this permission applies to{{< /ui >}}에서 {{< ui >}}env{{< /ui >}} 드롭다운을 사용하거나 {{< ui >}}Filter{{< /ui >}}를 클릭하여 `team` 등의 다른 태그에 대한 필터를 추가합니다. 표에 일치하는 Agent가 나열됩니다.

   {{< img src="/agent/fleet_automation/create_scoped_permission.png" alt="설명이 Checkout이고, Configurations와 Upgrades가 모두 선택되었으며, 214개의 Agent와 일치하는 team:checkout 필터가 있는 범위 지정 권한 생성 대화 상자입니다." style="width:100%;" >}}

1. {{< ui >}}Save & Define Access{{< /ui >}}를 클릭합니다. 범위 지정 권한이 Unrestricted로 생성됩니다.
1. {{< ui >}}Who has access?{{< /ui >}} 대화 상자에서 {{< ui >}}Restrict Access{{< /ui >}}를 클릭합니다.
1. 팀, 역할, 사용자 또는 서비스 계정을 선택한 다음 {{< ui >}}Add{{< /ui >}}를 클릭합니다. 기본적으로 Editor로 추가됩니다. 본인을 제거하려면 이름 옆의 드롭다운에서 {{< ui >}}Remove Access{{< /ui >}}를 선택합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

<div class="alert alert-warning">액세스를 제한하는 대신 <strong>Do It Later</strong>를 클릭하면 범위 지정 권한이 Unrestricted로 설정됩니다. <strong>Organization access</strong>를 <strong>Editor</strong>로 설정해도 동일한 효과가 나타납니다. 두 경우 모두 일치하는 역할 권한이 있는 사용자는 해당 Agent에 대해 작업을 수행할 수 있습니다. 액세스를 제한하려면 <strong>Organization access</strong>를 <strong>Viewer</strong>로 유지합니다.</div>

### 범위 지정 권한 편집 또는 삭제 {#edit-or-delete-a-scoped-permission}

[{{< ui >}}Access Controls{{< /ui >}} 페이지][4]에서 범위 지정 권한 위로 마우스를 가져간 다음, 다음 중 하나를 클릭합니다.

- {{< ui >}}Edit Definition{{< /ui >}} (연필 아이콘): 설명, 기능 또는 범위를 변경합니다.
- {{< ui >}}Modify who has access{{< /ui >}} (사람 아이콘): 팀, 역할, 사용자 또는 서비스 계정을 추가하거나 제거합니다.
- {{< ui >}}Delete{{< /ui >}} (휴지통 아이콘): 범위 지정 권한을 삭제합니다.

### 예시 설정 {#example-setups}

다음 예시는 일반적인 목표를 위해 범위 지정 권한을 결합하는 방법을 보여줍니다. 태그, 팀, 역할을 자신의 것으로 바꾸세요.

#### 예시: 중앙 플랫폼 팀 및 애플리케이션 팀 {#example-central-platform-team-and-application-teams}

이 예시에서 플랫폼 팀은 모든 Agent를 관리하고, 각 애플리케이션 팀은 자신의 Agent만 관리합니다.

| 설명 | 범위 | 기능 | 액세스 권한 |
|---|---|---|---|
| 플랫폼 | 모든 Agent | Configurations, Upgrades | 플랫폼 팀 |
| 체크아웃 | `team:checkout` | Configurations, Upgrades | 체크아웃 팀 |
| 결제 | `team:payments` | Configurations, Upgrades | 결제 팀 |

[Default 범위 지정 권한을 삭제](#replace-the-default-scoped-permission)한 후, 플랫폼 팀 구성원은 모든 Agent를 업그레이드하고 구성할 수 있습니다. 체크아웃 및 결제 팀 구성원은 자신의 팀 태그를 지정한 Agent만 업그레이드하고 구성할 수 있습니다. 다른 사용자는 어떤 Agent도 업그레이드하거나 구성할 수 없습니다.

#### 예시: 프로덕션 업그레이드와 스테이징 구성을 분리 {#example-separate-production-upgrades-from-staging-configuration}

이 예시에서는 사이트 신뢰성 엔지니어(SRE)만 프로덕션 Agent를 업그레이드할 수 있고, 개발자는 스테이징에서 구성을 변경할 수 있습니다.

| 설명 | 범위 | 기능 | 액세스 권한 |
|---|---|---|---|
| 프로덕션 업그레이드 | `env:prod` | Upgrades | SRE 역할 |
| 스테이징 구성 | `env:staging` | Configurations | 개발자 역할 |

구성을 배포하려면 Agent Upgrade 권한이 필요하므로, 개발자는 자신의 역할에 Agent Upgrade와 Agent Configuration Management 권한이 모두 필요합니다. 그렇더라도 [Default 범위 지정 권한을 삭제](#replace-the-default-scoped-permission)한 후에는 개발자에게 Upgrades 액세스를 부여하는 범위 지정 권한이 없으므로 어떤 Agent도 업그레이드할 수 없습니다.

### 문제 해결 {#troubleshooting}

#### Agent 업그레이드 또는 구성 불가 {#a-user-cant-upgrade-or-configure-an-agent}

- 사용자의 역할에 필요한 권한이 있는지 확인합니다.
  - UI에서 업그레이드: Agent Upgrade
  - API를 통한 업그레이드: Agent Upgrade 및 Agent Configuration Management
  - 구성 배포: Agent Upgrade 및 Agent Configuration Management
- Agent를 포함하는 범위의 범위 지정 권한이 사용자에게 해당 기능의 액세스 권한을 부여하는지 확인합니다.
- 사용자가 업그레이드 또는 구성 변경을 시작하면 {{< ui >}}Excluded from deployment{{< /ui >}} 탭을 열어 각 Agent가 제외된 이유를 확인합니다. 사용자가 액세스할 수 없는 Agent는 {{< ui >}}Outside your access{{< /ui >}} 아래에 나열됩니다. [Remote Agent Management][5]가 활성화되지 않은 경우와 같이 다른 이유로 Agent가 제외될 수도 있습니다.
- Agent가 배포 필터와 일치하지만 {{< ui >}}Outside your access{{< /ui >}} 아래에 나열된 경우, [호스트 맵][11]의 호스트 태그를 필터의 태그와 비교합니다. 범위는 호스트 태그와 일치하지만 배포 필터는 Agent가 보고하는 태그와 일치하며, 이 둘은 다를 수 있습니다.

#### 제한한 Agent를 여전히 업그레이드하거나 구성할 수 있는 사용자 {#a-user-can-still-upgrade-or-configure-an-agent-you-restricted}

범위 지정 권한은 액세스 권한을 추가하기만 하므로 다른 범위 지정 권한이 해당 액세스 권한을 부여할 수도 있습니다. Agent를 포함하는 다음 범위 지정 권한 중 하나라도 있는지 확인합니다.

- 범위가 {{< ui >}}Any Agent{{< /ui >}}인 권한을 포함한 Unrestricted 범위 지정 권한
- {{< ui >}}Has access{{< /ui >}}에서 조직이 Editor로 지정된 범위 지정 권한
- 사용자가 속한 팀 또는 역할에 부여된 범위 지정 권한
- Default 범위 지정 권한

#### 일부 Agent를 건너뛴 업그레이드 일정 {#an-upgrade-schedule-skipped-some-agents}

[업그레이드 일정][6]은 이를 생성한 사용자의 액세스 권한으로 실행됩니다. 일정이 실행될 때마다 해당 사용자의 업그레이드 액세스 권한 범위를 벗어난 Agent는 경고 없이 건너뛰어집니다. 기본 업그레이드 일정은 영향을 받지 않습니다.

이 문제를 해결하려면 일정 작성자에게 건너뛴 Agent에 대한 액세스 권한을 부여하거나, 액세스 권한이 있는 사용자가 일정을 다시 생성하도록 하세요. 일정을 편집해도 해당 일정이 누구의 액세스 권한으로 실행되는지는 변경되지 않습니다.

### Limitations {#limitations}

- 범위 지정 권한은 보기를 제한하지 않습니다. 민감한 값을 Agent 구성에서 제외하려면 [비밀 관리][7]를 사용하세요.
- 범위 지정 권한은 플레어, 장애 조치 정책, Kubernetes 배포 또는 Agent 설치에는 적용되지 않습니다.
- 범위 지정 권한은 Datadog UI에서만 관리할 수 있습니다. API 및 Terraform은 범위 지정 권한 생성 또는 편집을 지원하지 않습니다.
- 범위 지정 권한은 [Data Access Control][8]과 별개입니다. Data Access Control은 Fleet Automation의 Agent를 숨기지 않으며, 범위 지정 권한은 Datadog의 다른 곳에서 데이터를 제한하지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/
[2]: /ko/account_management/rbac/permissions/
[3]: https://app.datadoghq.com/fleet
[4]: https://app.datadoghq.com/fleet/access-scopes
[5]: /ko/agent/guide/setup_remote_config/#enable-remote-agent-management
[6]: /ko/agent/fleet_automation/upgrade_agents/#schedule-agent-upgrades
[7]: /ko/agent/configuration/secrets-management/
[8]: /ko/account_management/rbac/data_access/
[9]: /ko/account_management/teams/manage/#team-hierarchies
[10]: /ko/opentelemetry/setup/agent/collector/
[11]: /ko/infrastructure/hostmap/
[12]: /ko/infrastructure/list/