---
description: 워크플로, 앱, Action Catalog에서 Slack 작업을 실행하고, Slack 실행 정책으로 비공개 Slack 채널에
  대한 액세스를 제어하세요.
disable_toc: false
further_reading:
- link: /integrations/slack/
  tag: 설명서
  text: Slack 통합
- link: /integrations/guide/slack-actions/
  tag: 설명서
  text: Slack 작업
- link: /actions/execution_policies/
  tag: 설명서
  text: 실행 정책
- link: /actions/workflows/access_and_auth/
  tag: 설명서
  text: 워크플로용 액세스 및 인증
- link: /actions/connections/
  tag: 설명서
  text: Connections
title: Actions에서 Slack 사용
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Slack 실행 정책은 귀하의 <a href="/getting_started/site">Datadog 사이트</a>에서 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}). Slack 작업은 이 사이트의 비공개 채널에서 작동할 수 없습니다.</div>
{{< /site-region >}}

## 개요 {#overview}

Slack 작업을 사용하면 메시지 전송, 채널 기록 읽기, 채널 관리 등을 수행할 수 있습니다. Slack 작업은 [Workflow Automation][1], [App Builder][2], [Action Catalog][3]에서 사용할 수 있습니다.

- **공개 채널**: Slack 작업은 추가 설정 없이 작동합니다.
- **비공개 채널**: 관리자가 **Slack 실행 정책**으로 액세스 권한을 부여합니다. 정책은 적용 대상인 작업, 워크스페이스, 채널 및 사용자를 지정합니다.

Slack 작업은 비공개 작업 러너가 아닌 Datadog 클라우드에서 실행됩니다. Slack 실행 정책은 비공개 작업과 동일한 허용 및 거부 모델을 사용하지만, Agents 대신 Slack 워크스페이스와 채널을 선택합니다. 정책이 구성되고 평가되는 방식은 [Execution Policies][4]를 참조하세요.

## 인증 {#authentication}

Slack 작업은 [Slack 통합 타일][5]의 자격 증명을 사용하므로 별도의 연결을 만들 필요가 없습니다.

Slack 실행 정책은 작업이 인증되는 방식을 변경하지 않습니다. Slack 실행 정책은 어떤 사용자가 어떤 비공개 채널에서 어떤 작업을 실행할 수 있는지 제어합니다.

## 전제 조건 {#prerequisites}

- Slack 워크스페이스에 설치된 [Slack 통합][5].
- 작업이 대상으로 하는 각 비공개 채널에 초대된 Datadog 앱. 채널에서 `/invite @Datadog` 명령을 실행하세요. 자세한 내용은 [Configure which Slack channels can receive notifications][9]를 참조하세요.
- Slack 실행 정책을 생성, 업데이트 또는 삭제하려면 : **Execution Groups Write** (`execution_groups_write`) 권한이 필요합니다. 기본 **Datadog Admin** 역할에는 이 권한이 포함되어 있습니다. 다른 사용자에게 이 권한을 부여하려면 [사용자 지정 역할][6]에 추가하세요.

## Slack 실행 정책 작동 방식 {#how-slack-execution-policies-work}

Slack 작업이 실행되면.

1. Datadog은 대상 워크스페이스와 채널을 확인하고 채널의 현재 이름을 조회합니다.
2. 채널이 공개 채널이면 작업이 실행됩니다. Datadog은 정책을 확인하지 않습니다.
3. 채널이 비공개 채널이면 Datadog은 해당 작업, 워크스페이스 및 채널 이름에 대한 Slack 실행 정책을 평가합니다. 워크플로에서 Datadog은 워크플로의 [**Run as**][8] 실행 주체에 대한 정책을 확인합니다. 그 외의 경우에는 작업을 실행하는 사용자에 대한 정책을 확인합니다.
4. 정책이 허용하고 거부하는 정책이 없을 경우에만 작업이 실행됩니다.

평가 과정에서는 다음 두 가지 규칙을 따릅니다.

- **기본 거부**: 정책에서 작업을 명시적으로 허용하지 않으면 거부됩니다.
- **거부가 허용보다 우선**: 일치하는 정책 중 하나라도 작업을 거부하면 다른 정책에서 허용하더라도 거부됩니다.

기본 정책은 모든 비공개 채널에서 이전 Slack 작업 세트를 허용합니다. [기본 Slack 실행 정책](#default-slack-execution-policy)을 참조하세요.

## 정책 구조 {#policy-structure}

Slack 실행 정책은 다음 구성 요소로 이루어진 단일 허용 또는 거부 규칙입니다.

효과
: **Allow** 또는 **Deny**. 새 정책은 기본적으로 **Allow**로 설정됩니다.

액션
: 정책이 포함하는 Slack 작업. 특정 작업을 선택하거나, **Select all**을 선택하여 모든 적용 가능한 Slack 작업(나중에 추가되는 작업 포함)을 포함하거나, **Select all read-only**를 선택하세요. 채널을 대상으로 하는 Slack 작업만 정책으로 포함할 수 있습니다.

워크스페이스
: 정책이 적용되는 Slack 워크스페이스. 하나 이상의 워크스페이스 또는 **All workspaces**를 선택하세요. 워크스페이스가 없는 정책은 비활성 상태입니다.

채널
: 정책이 적용되는 비공개 채널(채널 이름 또는 패턴 기준). 선택한 워크스페이스의 모든 비공개 채널에 정책을 적용하려면 비워 두세요. [채널](#channels)을 참조하세요.

액세스
: 정책을 보고 편집할 수 있는 사람과 정책이 적용되는 대상. [액세스](#access)를 참조하세요.

{{% collapse-content title="채널" level="h3" id="channels" %}}

Slack 실행 정책은 비공개 채널에만 적용됩니다. 채널 선택기는 작업이 실행되는 시점의 채널 **이름**을 기준으로 일치 여부를 판단합니다. 워크플로가 ID로 채널을 참조하더라도 채널 이름이 변경되면 정책은 새 이름과 일치합니다.

- 정확한 채널 이름(예: `incident-response`)을 입력하세요.
- 임의의 문자 시퀀스와 일치시키려면 `*`을 사용하세요(예: `incident-*`). `*`만 와일드카드로 사용할 수 있습니다. 다른 모든 문자는 그대로 일치합니다.
- **Channels**를 비워 두면 선택한 워크스페이스의 모든 비공개 채널과 일치합니다.

Slack 사용자와의 다이렉트 메시지를 대상으로 지정하려면 `U0123ABCDEF`와 같은 사용자의 Slack 멤버 ID를 입력하세요.

선택기에는 다음 규칙이 적용됩니다.

- 일치 여부를 판단할 때 대소문자를 구분합니다. Slack 채널 이름은 소문자이므로 소문자 선택기를 사용하세요. Slack 멤버 ID는 대문자입니다.
- 선택기에는 문자, 숫자, `_`, `.`, `-` 및 `*`이 포함될 수 있습니다. 앞에 `#`를 포함하지 마세요.
- 각 선택기는 최대 80자까지 가능합니다. 정책 하나당 최대 100개의 선택기를 가질 수 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="액세스" level="h3" id="access" %}}

Slack 실행 정책의 **Access** 설정에서 정책을 조회 및 관리할 수 있는 사용자와 정책 적용 대상을 제어합니다. **Execution Groups Write** 권한은 누가 정책을 관리할 수 있는지 결정합니다. 액세스 설정으로 각 사용자가 조회, 편집하거나 적용받을 수 있는 특정 정책을 결정합니다.

Slack 실행 정책은 자격 증명을 저장하지 않습니다. 액세스는 권한 부여만 제어합니다.

| 액세스 수준 | 조회 가능 | 편집 가능 | 정책 적용 |
|---|:---:|:---:|:---:|
| **Viewer** | 예 | 아니요 | 아니요 |
| **Resolver** | 예 | 아니요 | 예 |
| **Editor** | 예 | 예 | 예 |

비공개 채널에서 Slack 작업을 실행하려면 사용자에게 최소한 **Resolver** 액세스 권한이 있어야 합니다. 이 권한은 해당 작업과 채널에 적용되는 **Allow** 정책에 대한 권한이어야 합니다. **Viewer**는 정책을 볼 수는 있지만, 정책에 의해 권한이 부여되거나 제한되지 않습니다.

Slack 실행 정책을 생성하면 해당 정책의 Editor가 되며, 조직의 다른 모든 사용자는 Viewer 액세스 권한을 갖게 됩니다. 액세스 권한을 변경하기 전까지는 정책이 본인에게만 적용됩니다. 다른 사용자에게 적용하려면 **Edit access**를 클릭하고 사용자, 팀 또는 조직에 **Resolver** 또는 **Editor** 액세스 권한을 부여합니다.

{{% /collapse-content %}}

## Slack 실행 정책 생성 {#create-a-slack-execution-policy}

1. [**Actions > Execution Policies**][7]로 이동하여 **Create Execution Policy**를 클릭합니다.
2. **Name**(예: `read-incident-channels`)을 입력하거나 자동 생성된 이름을 사용합니다.
3. **Effect**를 **Allow** 또는 **Deny**로 설정합니다.
4. **Actions**에서 **Integration**으로 **Slack**을 선택한 다음, 포함할 작업을 선택합니다. 자세한 내용은 [정책 구조](#policy-structure)를 참조하세요.
5. **Workspaces**에서 하나 이상의 Slack 워크스페이스 또는 **All workspaces**를 선택합니다.
6. **Channels**에서 `incident-*`과 같은 채널 이름이나 패턴을 입력하거나, 모든 비공개 채널을 포함하려면 필드를 비워 둡니다. 자세한 내용은 [채널](#channels)을 참조하세요.
7. **Access**에서 **Edit access**를 클릭하고 정책이 적용될 사용자나 팀에 **Resolver** 액세스 권한을 부여합니다. 자세한 내용은 [액세스](#access)를 참조하세요.
8. **Create**를 클릭합니다.

Execution Policies 페이지에서 Slack 정책만 보려면 **Integration** 패싯에서 **Slack**을 선택합니다.

## 비공개 채널에서 Slack 작업 실행 {#run-slack-actions-on-private-channels}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Slack 실행 정책은 귀하의 <a href="/getting_started/site">Datadog 사이트</a>에서 지원되지 않습니다({{< region-param key="dd_site_name" >}}). Slack 작업은 이 사이트의 비공개 채널에서 작동할 수 없습니다.</div>
{{< /site-region >}}

### Action Catalog에서 실행 {#from-the-action-catalog}

1. [Action Catalog][3]에서 **Conversations history**와 같은 사용 가능한 Slack 작업을 검색하여 클릭합니다.
2. **Workspace**를 선택하고 **Channel**에 비공개 채널 이름이나 ID를 입력합니다. Slack 실행 정책에 따라 채널에서 이 작업을 실행할 수 있어야 합니다.
3. **Run**을 클릭합니다. 출력은 **Run results** 아래에 나타납니다.

### 워크플로에서 실행 {#in-a-workflow}

워크플로 소유자만 워크플로에 대한 실행 정책을 켤 수 있습니다.

1. 소유한 워크플로를 엽니다.
1. 톱니바퀴(Settings) 아이콘을 클릭한 다음 **Edit permissions**을 클릭합니다.
1. **Execution Policies**에서 **Enable actions to run using Execution Policies**을 켭니다.
1. **Save**를 클릭합니다.

Slack 단계에서 실행 정책을 켤 수도 있습니다. 실행 정책이 꺼져 있으면 비공개 채널을 대상으로 하는 Slack 단계에 **Enable Execution Policies to target private Slack channels** 메시지가 표시됩니다. 워크플로 소유자인 경우 **Enable**을 클릭합니다. 그렇지 않으면 워크플로 소유자에게 문의합니다.

실행 정책이 꺼져 있으면 워크플로의 Slack 단계는 공개 채널에서만 작동할 수 있습니다. [기본 Slack 실행 정책](#default-slack-execution-policy)이 적용되는 작업은 예외입니다.

실행 정책은 작업 출력을 볼 수 있는 사용자를 제어하지 않습니다. 워크플로 실행을 볼 수 있는 사람은 누구나 Slack 단계가 반환하는 비공개 채널 콘텐츠를 볼 수 있습니다. 비공개 채널에서 읽어오는 워크플로에 대한 액세스를 제한하세요.

<div class="alert alert-warning">워크플로가 소유자 권한으로 실행되는 경우, 편집자는 소유자의 정책이 허용하는 모든 비공개 채널에서 Slack 작업을 실행할 수 있습니다. 이를 제한하려면 워크플로의 <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> ID를 <strong>Initiator</strong> 또는 <strong>서비스 계정</strong>으로 설정하세요.</div>

## 기본 Slack 실행 정책 {#default-slack-execution-policy}

Slack 실행 정책을 사용할 수 있게 되기 전에는 일부 Slack 작업이 비공개 채널에 접근할 수 있었습니다. 이러한 작업이 계속 작동하도록 하기 위해 조직에는 **Datadog Default Slack Policy**라는 기본 정책이 있습니다. 이 정책은 모든 워크스페이스와 모든 비공개 채널에서 다음 작업을 허용합니다.

- 메시지 보내기
- 결정 내리기
- 블록 키트 메시지 보내기
- 모달로 사용자에게 입력 요청
- 채널 주제 설정
- 채널 보관
- 채널에 Datadog 앱 추가
- 반응 추가
- 반응 가져오기

조직의 모든 사용자가 기본 정책에 대한 **Resolver** 액세스 권한을 가지므로 모든 사용자에게 적용됩니다. 이러한 작업은 워크플로, 앱, Action Catalog에서 비공개 채널을 대상으로 작동하며, 워크플로에 대해 실행 정책이 꺼져 있는 경우에도 마찬가지입니다.

비공개 채널에서 이러한 작업을 제한하려면 기본 정책을 편집하거나 **Deny** 정책을 만드세요. **Execution Groups Write** 권한이 있는 사용자는 기본 정책을 편집하거나 삭제할 수 있습니다.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/workflows/
[2]: /ko/actions/app_builder/
[3]: /ko/actions/actions_catalog/
[4]: /ko/actions/execution_policies/
[5]: /ko/integrations/slack/
[6]: /ko/account_management/rbac/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=slack
[8]: /ko/actions/workflows/access_and_auth/#workflow-identity
[9]: /ko/integrations/slack/#configure-which-slack-channels-can-receive-notifications