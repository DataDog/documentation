---
aliases:
- /ko/actions/private_actions/execution_policies/
description: 비공개 작업 및 Slack 작업에 대한 실행 정책을 사용하여 누가 어떤 작업을 어디에서 실행할 수 있는지 제어하세요.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: 설명서
  text: Private Actions 개요
- link: /actions/private_actions/authorize_private_actions/
  tag: 설명서
  text: 프라이빗 액션 권한 부여
- link: /actions/connections/
  tag: 설명서
  text: 연결
title: 실행 정책
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies는 귀하의 <a href="/getting_started/site">Datadog 사이트</a>에서 지원되지 않습니다({{< region-param key="dd_site_name" >}})에서 지원되지 않습니다.</div>
{{< /site-region >}}

## 개요 {#overview}

실행 정책을 사용하면 누가 어떤 작업을 어디에서 실행할 수 있는지 제어할 수 있습니다. 각 실행 정책은 작업 집합에 대한 단일 허용 또는 거부 규칙과 규칙이 적용되는 대상으로 구성됩니다. 실행 정책은 자격 증명을 저장하지 않습니다. 실행 정책은 인증이 아닌 권한 부여를 제어합니다.

실행 정책은 다음 유형의 작업에 실행 권한을 부여합니다.

비공개 작업
: Datadog Agent 내부의 [비공개 작업 러너][1]에서 실행되는 작업입니다. 정책은 Agent 태그로 선택하는 Agent를 대상으로 합니다. 실행 정책은 *ownerless*로 등록된 러너에만 적용됩니다. 소유자가 없는 러너는 특정 사용자에게 연결되지 않고, Private Action Runner 기능이 있는 API 키로 등록됩니다. [등록 및 소유권][2]을 참조하세요.

Slack 작업
: Datadog 클라우드에서 실행되는 Slack 작업입니다. 정책은 Slack 워크스페이스 및 비공개 채널을 대상으로 합니다. 퍼블릭 채널에는 정책이 필요하지 않습니다.

실행 정책은 다음과 같은 두 가지 주요 이점을 제공합니다.

- **대규모 액세스 관리**: 러너에 연결을 연결하는 방식에서는 각 비공개 작업 러너에서 통합당 하나의 [연결][3]을 생성합니다. 이 방식은 대규모 플릿 전체에서 관리하기가 어렵습니다. 실행 정책은 여러 대상에 대한 액세스를 한 번에 제어합니다. 단일 정책에 여러 개의 대상을 명시할 수 있으므로, 동일한 규칙을 중복 없이 여러 팀이나 환경에 적용할 수 있습니다.
- **세밀한 제어**: 특정 작업 또는 작업 세트를 허용하거나 거부합니다. Kubernetes 네임스페이스나 Slack 채널과 같은 특정 대상으로 정책을 제한합니다.

## 전제 조건 {#prerequisites}

- **Execution Groups Write** (`ExecutionGroupWrite`) 권한. [권한](#permissions) 섹션을 참조하세요.
- 비공개 작업의 경우: Datadog Agent에서 실행되며 ownerless로 등록된 비공개 작업 러너입니다.
- Slack 작업의 경우: Slack 워크스페이스에 설치된 [Slack 통합][4]입니다.

## 권한 {#permissions}

실행 정책을 생성, 업데이트 및 삭제하려면 **Execution Groups Write** (`ExecutionGroupWrite`) 권한이 필요합니다.

- 기본 **Datadog Admin** 역할에 이 권한이 포함되어 있습니다.
- 다른 사용자에게 이 권한을 부여하려면 [사용자 지정 역할][5]에 추가한 다음, 실행 정책을 관리하는 사용자나 팀에 해당 역할을 할당하세요.

이 권한은 실행 정책을 관리할 수 있는 사용자를 제어합니다. 특정 실행 정책을 사용할 수 있는 사용자를 제어하려면 해당 정책의 [Access](#access) 설정을 참조하세요.

## 정책 구조{#policy-structure}

실행 정책은 다음 구성 요소로 이루어진 단일 허용 또는 거부 규칙입니다.

효과
: **Allow** 또는 **Deny**. 새 정책은 기본적으로 **Allow**로 설정됩니다.

액션
: 단일 통합에서 정책이 적용되는 작업입니다. 특정 작업을 선택하거나, 전체 번들을 선택하거나, 모든 작업 또는 모든 읽기 전용 작업을 포함하는 선택기를 사용할 수 있습니다.

대상
: 정책이 적용되는 위치입니다. 대상은 작업 유형에 따라 다릅니다. [대상](#targets) 섹션을 참조하세요.

액세스
: 정책을 보고 편집할 수 있는 사람과 정책이 적용되는 대상입니다. [액세스](#access) 섹션을 참조하세요.

### 대상 {#targets}

대상은 실행 정책이 적용되는 위치를 지정합니다. 정책에서 두 가지 이상의 대상을 정의할 수 있으므로, 정책 중복 없이 동일한 규칙을 여러 리소스 세트에 적용할 수 있습니다.

{{% collapse-content title="비공개 작업: Agent" level="h4" id="targets-private-actions" %}}

비공개 작업의 경우 대상은 정책이 적용될 비공개 작업 러너를 실행하는 Agent를 선택하는 Agent 태그 집합입니다. 예를 들어 팀 또는 환경별로 대상을 하나씩 정의할 수 있습니다.

- 태그의 일치 여부는 AND 조건으로 판단합니다. Agent가 대상과 일치하려면 대상의 모든 태그를 포함해야 합니다.
- 비공개 작업 러너가 활성화된 모든 Agent를 일치 대상으로 지정하려면 와일드카드 `*` 하나만 대상으로 사용하세요.
- `env:*` 또는 `*:prod` 같은 부분 와일드카드나 패턴 와일드카드, 그리고 `*`와 다른 태그를 함께 사용하는 것은 지원되지 않습니다.
- 선택적으로, 동일한 정책에서 여러 대상을 구분할 수 있도록 대상에 이름을 지정합니다.

대상 태그를 편집하면 Datadog에서 해당 대상과 일치하는 Agent 수를 실시간으로 보여줍니다.

일부 통합은 정책을 추가로 제한하는 범위도 지원합니다. 예를 들어, Kubernetes의 경우 **Target Namespaces**를 설정하여 정책을 특정 네임스페이스로 제한합니다.

대상을 지정하지 않은 실행 정책도 유효하지만 아무런 효과를 발휘하지 못합니다. Agent와 일치하는 항목이 없기 때문에 어떠한 작업도 승인하지 않습니다. Datadog은 해당 정책을 "대상 없음"으로 표시하므로 정책을 완료해야 할지, 아니면 제거해야 할지 알 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="Slack 작업: 워크스페이스 및 채널" level="h4" id="targets-slack" %}}

Slack 작업의 경우 정책은 Slack 워크스페이스 및 비공개 채널을 대상으로 합니다.

워크스페이스
: 정책이 적용되는 Slack 워크스페이스입니다. 하나 이상의 워크스페이스를 선택하거나 **All workspaces**를 선택하세요. 워크스페이스가 없는 정책은 비활성 상태입니다.

채널
: 정책이 적용되는 비공개 채널이며, 채널 이름으로 일치 항목이 결정됩니다. `incident-response`와 같이 정확한 채널 이름을 입력하거나 `*`을 사용하여 `incident-*`처럼 임의의 문자열과 일치시킬 수 있습니다. 선택한 워크스페이스의 모든 비공개 채널과 일치시키려면 **Channels**를 비워 두세요.

정책은 채널을 대상으로 하는 Slack 작업에만 적용될 수 있습니다.

{{% /collapse-content %}}

### 액세스 {#access}

실행 정책의 **액세스** 설정에서 정책을 조회 및 관리할 수 있는 사용자와 정책 적용 대상을 제어합니다. 액세스는 [`ExecutionGroupWrite` 권한](#permissions)과 함께 작동합니다. 권한은 실행 정책을 관리할 수 있는 사용자를 결정하며, 액세스는 각 사용자가 조회 및 편집할 수 있는 특정 정책과 적용되는 특정 정책을 결정합니다.

| 액세스 수준 | 조회 가능 | 편집 가능 | 정책 적용 |
|---|:---:|:---:|:---:|
| **Viewer** | 예 | 아니요 | 아니요 |
| **Resolver** | 예 | 아니요 | 예 |
| **Editor** | 예 | 예 | 예 |

정책이 사용자에게 "적용되는지" 여부는 액세스와 권한 부여를 연결하는 요소입니다. **Allow** 정책은 적용 대상 사용자에게만 해당 작업을 허용하며, **Deny** 정책은 적용 대상 사용자에게만 해당 작업을 제한합니다. **Viewer**는 정책을 볼 수는 있지만 정책에 의해 권한이 부여되거나 제한되지 않습니다.

실행 정책을 생성하면 해당 정책의 편집자로 지정됩니다. 정책을 다른 사용자에게 적용하려면 **Edit access**를 클릭하고 사용자, 팀 또는 조직에 **Resolver** 또는 **Editor** 액세스 권한을 부여하세요.

## 실행 정책 생성 {#create-an-execution-policy}

1. [**Actions > Execution Policies**][6]로 이동하여 **Create Execution Policy**를 클릭하세요.
2. **Name**(예: `read-only-kubernetes`)을 입력하거나 자동 생성된 이름을 사용하세요.
3. **Effect**를 **Allow** 또는 **Deny**로 설정하세요.
4. **Actions**에서 **Integration**을 선택한 다음 포함할 작업을 선택하세요.
5. 통합을 위한 대상을 설정합니다.
    - **비공개 작업**: 선택적으로 Kubernetes의 **Target Namespaces**와 같은 범위를 설정합니다. **Targets**에서 하나 이상의 태그를 추가하여 이 정책이 적용될 Agent를 선택합니다. [비공개 작업: Agent](#targets-private-actions) 섹션을 참조하세요.
    - **Slack 작업**: **Workspaces**에서 하나 이상의 Slack 워크스페이스 또는 **All workspaces**를 선택합니다. **Channels**에서 채널 이름이나 패턴을 입력하거나 필드를 비워 둡니다. [Slack actions: Workspaces and channels](#targets-slack) 섹션을 참조하세요.
6. **Access**에서 **Edit access**를 클릭하고 정책을 보거나 편집할 수 있는 사람과 정책이 적용될 대상을 설정합니다. [Access](#access) 섹션을 참조하세요.
7. **Create**를 클릭합니다.

Execution Policies 페이지에서 특정 통합에 대한 정책을 보려면 **Integration** 패싯에서 해당 통합을 선택하세요.

## 워크플로에서 Execution Policy 사용 {#use-an-execution-policy-in-a-workflow}

워크플로 소유자만 워크플로에 대해 Execution Policies를 켤 수 있습니다.

1. 소유한 워크플로를 엽니다.
1. 톱니바퀴(**Settings**) 아이콘을 클릭한 다음 **Edit permissions**을 클릭합니다.
1. **Execution Policies**에서 **Enable actions to run using Execution Policies**을 켭니다.
1. **Save**를 클릭합니다.

<div class="alert alert-warning">워크플로가 소유자 권한으로 실행되는 경우, 편집자는 소유자의 정책이 허용하는 모든 액션을 실행할 수 있습니다. 이를 제한하려면 워크플로의 <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> ID를 <strong>Initiator</strong> 또는 <strong>Service Account</strong>으로 설정하세요.</div>

### 프라이빗 액션 단계에서 Agent를 대상으로 지정 {#target-an-agent-from-a-private-action-step}

워크플로에서 비공개 작업 단계를 구성할 때 Agent를 직접 대상으로 지정할 수 있습니다.

1. 단계의 연결 선택기에서 **Connection** 대신 **Target**을 선택합니다.
2. Agent 식별 방법을 선택합니다.
    - **Hostname**: 특정 Datadog Agent 호스트의 비공개 작업 러너에 사용합니다.
    - **Orch Cluster ID**: Kubernetes Cluster Agent의 비공개 작업 러너에 사용합니다.
3. 대상 Agent의 호스트 이름 또는 오케스트레이션 클러스터 ID를 입력합니다.
4. 작업에 인증이 필요한 경우 **Credentials** 아래에서 [자격 증명 전용 연결][9]을 선택합니다.

Agent를 타겟팅하면 대상 Agent로만 식별되는 단계에 대한 가상 연결이 생성됩니다. 가상 연결에는 자격 증명이 포함되지 않습니다. 자격 증명 전용 연결을 선택하면 해당 연결이 자격 증명을 제공합니다. 워크플로 실행 시, 실행 정책이 해당 대상과 요청 사용자에 대해 승인하는 경우에만 작업이 실행됩니다.

자격 증명 구성 지침은 [비공개 작업 자격 증명 처리][8]를 참조하세요.

### Slack 단계에서 비공개 Slack 채널 타겟팅 {#target-a-private-slack-channel-from-a-slack-step}

Slack 단계에서 워크스페이스를 선택하고 Execution Policy에서 사용할 수 있도록 허용된 비공개 채널을 입력합니다.

워크플로에서 Execution Policies가 꺼져 있으면 비공개 채널을 대상으로 하는 Slack 단계에 **Enable Execution Policies to target private Slack channels**가 표시됩니다. 워크플로 소유자인 경우 **Enable**을 클릭합니다. 그렇지 않은 경우 워크플로 소유자에게 문의하세요.

## 지원되는 통합 {#supported-integrations}

실행 정책은 다음 통합에 대한 작업을 승인합니다.

| 통합 | 유형 | 타겟 |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | 비공개 작업 | Agent(선택적 Target Namespaces 포함) |
| **Remote Action** (`com.datadoghq.remoteaction.*`)(rshell 번들(`runCommand` 작업) 및 네트워크 경로 작업 포함) | 비공개 작업 | Agent |
| **Script** (`com.datadoghq.script.*`) | 비공개 작업 | Agent |
| **HTTP** (`com.datadoghq.http.*`) | 비공개 작업 | Agent |
| **MongoDB** (`com.datadoghq.mongodb.*`) | 비공개 작업 | Agent |
| **Slack** | Slack 작업 | 워크스페이스 및 비공개 채널 |

[Private Action Runner Reference][7]에는 각 러너 유형이 지원하는 비공개 작업이 나와 있습니다. 통합을 Execution Policies를 통해 승인할 수 없는 경우, 대신 [Connections][3]을 사용하세요.

## 기본 Execution Policies {#default-execution-policies}

비공개 작업의 경우, Datadog은 러너가 등록되는 즉시 읽기 전용 작업이 작동하도록 조직에 기본 Execution Policies를 프로비저닝합니다. 별도의 설정은 필요하지 않습니다. 자세한 내용은 다음과 같습니다.

- 비공개 작업 러너를 실행하는 모든 Agent를 대상으로 지정합니다(대상 선택기 `*`).
- 읽기 전용 Kubernetes 작업과 읽기 전용 Remote Action 작업을 허용합니다.
- 조직의 모든 사용자가 해당 읽기 전용 작업을 실행할 수 있도록 합니다. `ExecutionGroupWrite` 권한(Datadog Admin 역할에 기본적으로 포함됨)이 있는 사용자도 이를 편집할 수 있습니다.

기본 Execution Policies는 읽기 전용 비공개 작업에만 적용됩니다. 쓰기 가능한 작업을 실행하거나 액세스 범위를 특정 Agent, 네임스페이스, 팀 또는 사용자로 제한하려면 [실행 정책 생성](#create-an-execution-policy) 섹션을 참조하세요.

## 권한 부여 워크플로 {#authorization-workflow}

권한 부여는 작업이 실행되기 전 Datadog에서 이루어집니다. 모든 평가 과정에서는 다음 두 가지 규칙을 따릅니다.

- **기본 거부**: 정책에서 작업을 명시적으로 허용하지 않으면 거부됩니다.
- **거부가 허용보다 우선**: 일치하는 정책 중 하나라도 작업을 거부하면 다른 정책에서 허용하더라도 거부됩니다.

### 비공개 작업 {#private-actions}

작업이 전달되기 전 권한 부여가 이루어지므로, 러너는 이미 승인된 작업만 실행합니다. Datadog Agent에서 러너를 대상으로 프라이빗 액션 요청 시:

1. Datadog은 대상 Agent(호스트 이름 또는 오케스트레이션 클러스터 ID 기준)와 해당 태그를 식별합니다.
2. Datadog은 **Targets**가 해당 태그와 일치하는 Execution Policies를 찾습니다.
3. Datadog은 요청된 작업 및 요청하는 사용자에 대해 일치하는 정책을 평가합니다.
4. 정책이 작업을 허용하고 거부하는 정책이 없는 경우, 작업이 Agent로 전달되어 실행됩니다. 그렇지 않으면 작업이 거부되어 Agent에 도달하지 않습니다.

### Slack 작업 {#slack-actions}

Slack 작업이 실행될 때 다음 절차를 따릅니다.

1. Datadog은 대상 워크스페이스와 채널을 확인합니다.
2. 채널이 공개 채널인 경우 작업이 실행됩니다. Datadog은 정책을 확인하지 않습니다.
3. 채널이 비공개 채널인 경우 Datadog은 해당 작업, 워크스페이스, 채널 및 작업을 실행하는 ID에 대한 Execution Policies를 평가합니다.
4. 정책이 작업을 허용하고 거부하는 정책이 없는 경우 작업이 실행됩니다. 그렇지 않으면 작업이 거부됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/private_actions/
[2]: /ko/actions/private_actions/enroll_runner/
[3]: /ko/actions/connections/
[4]: /ko/integrations/slack/
[5]: /ko/account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /ko/actions/private_actions/reference/
[8]: /ko/actions/connections/private_action_credentials/
[9]: /ko/actions/private_actions/authorize_private_actions/#connections