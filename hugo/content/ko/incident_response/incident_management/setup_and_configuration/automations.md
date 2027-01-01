---
aliases:
- /ko/incident_response/incident_management/incident_settings/automations/
description: Datadog Workflow Automation을 사용하여 심각도 변경이나 상태 전환과 같은 인시던트 이벤트를 기반으로 작업을
  자동으로 트리거합니다.
further_reading:
- link: /actions/workflows/
  tag: 설명서
  text: Workflow Automation
- link: /incident_response/incident_management/setup_and_configuration/notification_rules
  tag: 설명서
  text: 알림 규칙
title: 자동화
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation은 선택한 Datadog 사이트({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

## 개요 {#overview}

{{< img src="/incident_response/incident_automations_workflow.png" alt="자동화 작업을 보여주는 인시던트 자동화 워크플로 다이어그램." style="width:100%;" >}}

자동화를 사용하면 조직의 특정 프로세스에 맞게 Incident Management를 사용자 지정하고 확장할 수 있습니다. 심각도 변경이나 상태 전환과 같은 인시던트 이벤트를 기반으로 작업을 자동으로 트리거합니다.

자동화는 [Datadog Workflow Automation][1]를 기반으로 하며 추가 비용 없이 Incident Management 요금에 포함되어 있습니다.

## 전제 조건 {#prerequisites}

자동화를 만들고 관리하려면 다음 권한이 있어야 합니다:

- `Workflows Write` 권한
- `Incident Settings Write` **또는** `Incident Notification Settings Write` 권한

**비공개 인시던트**에서 자동화를 실행하려면 `Private Incidents Global Access` 권한이 있는 사용자 또는 서비스 계정을 사용하세요. 이 권한이 없으면 자동화가 인시던트 데이터에 액세스할 수 없습니다.

권한에 대한 자세한 내용은 [Datadog 역할 권한][2]을 참조하세요.

## 자동화 액세스 {#accessing-automations}

자동화는 [인시던트 유형][3]별로 구성됩니다. 자동화를 관리하려면:

1. [**Incidents > Settings**][4]으로 이동합니다.
2. 목록에서 인시던트 유형을 선택합니다.
3. **Automations** 탭을 클릭합니다.

이 페이지에서 자동화를 보고, 만들고, 활성화하고, 비활성화하고, 관리할 수 있습니다.

<div class="alert alert-info">다음 권한이 있는 모든 사용자는 <code>Incident Settings Write</code> 또는 <code>Incident Notification Settings Write</code> 자동화를 켜거나 끌 수 있습니다. 이는 사용자가 자동화 자체에 대한 편집 권한을 가지고 있지 않은 경우에도 마찬가지입니다. 관리자는 필요한 경우 문제가 있는 자동화를 신속하게 비활성화할 수 있습니다.</div>

## 자동화 생성 {#creating-an-automation}

Incident Management 설정 UI에서 자동화를 완전히 구축할 수 있습니다. 고급 워크플로의 경우 [Workflow Automation][1] 편집기에서 자동화를 열어 추가 작업과 논리 기능을 사용하세요.

**New Automation**를 클릭하면 워크플로를 구축할 수 있는 두 가지 옵션이 제공됩니다.

### 블루프린트로 시작 {#start-with-a-blueprint}

Blueprints는 인시던트 채널에 Slack 메시지를 보내는 것과 같은 일반적인 사용 사례를 위한 사전 구성된 자동화 템플릿을 제공합니다. 블루프린트를 사용하는 것이 가장 빠르게 시작하는 방법입니다.

### 작업 선택 {#choose-an-action}

사용자 지정 프로세스의 경우, 개별 작업부터 시작하여 처음부터 자동화를 구축할 수 있습니다. 인시던트별 작업을 선택하거나 수천 개의 통합이 포함된 전체 Datadog [Action Catalog][5]를 탐색할 수 있습니다.

## 트리거 및 조건 구성 {#configuring-triggers-and-conditions}

### 트리거 유형 {#trigger-types}

자동화가 실행될 시점을 선택합니다.

| 트리거 유형 | 설명 |
|--------------|-------------|
| **인시던트 선언 시** | 인시던트가 처음 선언되고 정의된 조건을 충족할 때 한 번 실행됩니다. |
| **인시던트 선언 또는 업데이트 시** | 인시던트가 선언되거나 인시던트가 조건을 충족하게 만드는 필드 변경이 발생할 때 실행됩니다. |
| **일정 기반 실행** | 인시던트별로 반복적으로 실행됩니다(예: 조건을 충족하는 각 활성 인시던트에 대해 10분마다). 주기적인 알림 및 상태 확인에 유용합니다. |

### 조건 {#conditions}

자동화를 트리거할 인시던트를 지정하기 위한 조건을 정의합니다. 조건은 심각도, 상태, Teams 또는 기타 사용자 지정 속성 필드와 같은 인시던트 속성을 기반으로 합니다.

*   **행 내 논리**: 단일 속성에 대해 여러 값을 선택하면(예: `SEV-1` 및 `SEV-2`) `OR` 논리가 사용됩니다.
*   **행 간 논리**: 여러 속성 필터를 추가하면 `AND` 논리가 사용됩니다.

**예**: `severity:SEV-1`, `severity:SEV-2` 및 `summary:is empty`에 대한 조건을 설정합니다. 인시던트의 심각도가 (SEV-1 **OR** SEV-2)에 해당하고 **AND** 요약이 비어 있을 때 자동화가 실행됩니다.

{{< img src="/incident_response/incident_automations_conditions.png" alt="Datadog의 인시던트 자동화 조건 구성을 보여주는 스크린샷 트리거, 심각도 및 요약 조건 설정 UI" style="width:90%;" >}}

## 자동화 워크플로 구축{#building-automation-workflows}

자동화는 Datadog Workflow Automation 엔진을 사용합니다. 각 자동화는 여러 작업과 논리 단계를 포함할 수 있는 워크플로입니다.

### 인시던트 데이터 사용 {#using-incident-data}

자동화는 다음을 포함하는 `incident` 컨텍스트 변수를 통해 모든 인시던트 데이터에 액세스할 수 있습니다.

- `incident.id`: 인시던트의 고유 식별자
- `incident.attributes`: 모든 인시던트 속성(심각도, 상태, 제목, 사용자 지정 필드 등)
- `incident.fieldDiffs`: 변경된 필드 목록(업데이트 트리거의 경우)

자동화 작업에서 중괄호로 이러한 변수를 참조하여 사용합니다. 예: `{{ incident.id }}`.

### 작업 구성 {#configuring-actions}

자동화의 각 작업은 구성이 필요합니다. 예를 들어, 인시던트의 Slack 채널로 메시지를 보내려면 다음 단계를 따릅니다.

1. **Get incident Slack channel** 작업을 추가합니다.
2. 입력 매개변수를 `{{ incident.id }}`.
3. **Send Slack message** 작업을 추가합니다.
4. 인시던트 변수를 사용하여 메시지 내용을 구성합니다.

워크플로 편집기는 사용 가능한 변수에 대한 자동 완성을 제공하고 구성을 검증합니다.

## 자동화 테스트 {#testing-automations}

자동화를 테스트하는 방법에는 두 가지가 있습니다.

### 옵션 1: 테스트 인시던트 선언 {#option-1-declare-a-test-incident}

1. [테스트 인시던트][6]를 인시던트 설정에서 활성화합니다.
2. 자동화 조건과 일치하는 테스트 인시던트를 선언합니다.
3. 인시던트 타임라인에서 자동화 실행을 확인합니다.

### 옵션 2: 기존 인시던트에서 테스트 {#option-2-test-from-an-existing-incident}

1. 워크플로 편집기에서 자동화를 엽니다.
2. **Run** 버튼을 클릭합니다.
3. **Test from incident**를 선택합니다.
4. 트리거를 시뮬레이션할 기존 인시던트를 선택합니다.

이 작업은 해당 인시던트에 대해 실제로 자동화를 트리거하지 않고 선택한 인시던트의 데이터로 `incident` 컨텍스트 변수를 채웁니다.

## 자동화 실행 보기 {#viewing-automation-executions}

### 인시던트 타임라인에서 실행 확인 {#from-the-incident-timeline}

모든 자동화 실행은 [인시던트 타임라인][7]에 표시됩니다. 타임라인 항목에는 다음이 포함됩니다.

- 자동화 이름
- 실행 타임스탬프
- 상세 실행 보기로 연결되는 링크
- 실행 상태(성공 또는 실패)

타임라인을 필터링하여 자동화 실행만 표시하거나 완전히 제외할 수 있습니다.

### 실행 기록에서 실행 확인 {#from-execution-history}

자동화의 모든 실행을 보려면 다음 단계를 따릅니다.

1. 자동화를 엽니다.
2. 워크플로 편집기에서 **Run History**를 클릭합니다.

실행 기록에는 다음이 표시됩니다.
- 모든 입력 매개변수 및 해당 값
- `incident` 컨텍스트 데이터
- 변경 사항을 보여주는 `fieldDiffs`
- 단계별 실행 결과
- 오류 또는 실패

## 권한 및 액세스 컨트롤 {#permissions-and-access-control}

### 편집 액세스 {#edit-access}

기본적으로 자동화 작성자만 자동화를 편집할 수 있습니다. 다른 사용자에게 편집 권한을 부여하는 방법:

1. 자동화를 엽니다.
2. **Edit Access**를 클릭합니다.
3. 사용자 또는 서비스 계정을 추가합니다.

<div class="alert alert-tip">편집 권한을 부여하면 다른 사용자가 귀하 또는 서비스 계정으로 Datadog API를 사용할 수 있습니다. 사용자가 조직을 떠날 때 발생하는 문제를 방지하려면 공유 자동화에 서비스 계정을 사용하세요.</div>


### 서비스 계정 {#service-accounts}

서비스 계정으로 자동화를 실행할 때의 몇 가지 이점:

- 작성자가 조직을 떠나도 자동화가 계속 실행됨
- 더 나은 직무 분리 및 액세스 제어
- 더 명확한 감사 기록

서비스 계정을 사용하는 방법:

1. 자동화를 엽니다.
2. **Run as Service Account**를 클릭합니다.
3. 적절한 역할이 있는 새 서비스 계정을 생성하거나 기존 계정을 선택합니다.

자동화에 대한 서비스 계정을 구성하려면 `Service Account Write` 권한이 있어야 합니다.

## 비공개 인시던트 {#private-incidents}

다음 사항을 고려하여 비공개 인시던트에서 자동화를 실행할 수 있습니다.

### 필수 권한 {#required-permissions}

비공개 인시던트에서 자동화를 실행하려면 `Private Incidents Global Access` 권한이 있는 사용자 또는 서비스 계정을 사용합니다. 이 권한이 없으면 자동화가 인시던트 데이터에 액세스할 수 없습니다.

### Security 고려 사항 {#security-considerations}

기본적으로 실행 기록(비공개 인시던트 데이터 포함)은 조직 내 누구나 볼 수 있습니다. 비공개 인시던트에서 자동화를 안전하게 실행하는 방법:

1. `Private Incidents Global Access` 권한이 있는 서비스 계정을 사용합니다.
1. 비공개 인시던트 데이터를 볼 수 있어야 하는 사용자에게만 뷰어 액세스를 허용합니다.

## 알림 규칙과의 차이점 {#differences-from-notification-rules}

자동화와 [알림 규칙][8]은 모두 인시던트 이벤트에 대응할 수 있지만, 목적은 다음과 같이 다릅니다.

| 기능 | 자동화 | 알림 규칙 |
|---------|-------------|-------------------|
| **목적** | 복잡한 워크플로 및 통합 실행 | 이해관계자에게 알림 전송 |
| **트리거** | 선언됨, 업데이트됨 또는 예약됨 | 선언됨 또는 업데이트됨 |
| **액션** | 전체 Datadog Action Catalog에 대한 액세스 | 알림 채널로 제한 |
| **복잡성** | 논리가 포함된 다단계 워크플로| 규칙당 단일 알림|
| **비용** | Incident Management에 포함| Incident Management에 포함|

단순한 알림에는 알림 규칙을 사용하고, 복잡한 다단계 프로세스에는 자동화를 사용하세요.


## 사용 사례 및 예시 {#use-cases-and-examples}

다음 예시를 참고하여 인시던트 자동화를 직접 구축하세요.

{{% collapse-content title="인시던트 채널에 팀 추가" level="h3" expanded=false %}}

**트리거**: 선언되거나 업데이트될 때<br>
**조건**: 심각도가 `SEV-1` 또는 `SEV-2`<br>인 경우
**액션**:
1. 팀 필드 변경 감지
2. 인시던트 팀 목록에 새 팀 추가
3. 팀의 모든 사용자를 인시던트 Slack 채널에 초대

[Datadog의 블루프린트][9]에 액세스하세요.
{{% /collapse-content %}}

{{% collapse-content title="주기적인 상태 알림" level="h3" expanded=false %}}

**트리거**: 일정에 따라 실행(30분마다)<br>
**조건**: 심각도가 `SEV-1` 또는 `SEV-2`이고, 상태가 `Active` 또는 `Stable`<br>임
**액션**:
1. 마지막 업데이트 이후 경과 시간 확인
2. 30분 초과 시 Slack 리마인더 전송
3. 지휘관에게 인시던트 상태 업데이트 요청

[Datadog의 블루프린트][10]에 액세스하세요.

{{% /collapse-content %}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/workflows/
[2]: /ko/account_management/rbac/permissions/#case-and-incident-management
[3]: /ko/incident_response/incident_management/setup_and_configuration/#incident-types
[4]: https://app.datadoghq.com/incidents/settings
[5]: https://app.datadoghq.com/actions/action-catalog
[6]: /ko/incident_response/incident_management/setup_and_configuration/information#test-incidents
[7]: /ko/incident_response/incident_management/investigate/timeline
[8]: /ko/incident_response/incident_management/setup_and_configuration/notification_rules
[9]: https://app.datadoghq.com/workflow/blueprints/add-datadog-team-to-incident-channel
[10]: https://app.datadoghq.com/workflow/blueprints/nudge-incident-commander-old-incident