---
aliases:
- /ko/service_management/incident_management/incident_settings/information/
- /ko/incident_response/incident_management/incident_settings/information
title: 정보
---
## 개요 {#overview}

[인시던트 설정 정보][1] 페이지에서 인시던트의 상태와 중요도를 사용자 지정하고 비공개 인시던트, 테스트 인시던트, 타임스탬프 재정의와 같은 핵심 인시던트 기능을 활성화할 수 있습니다.

## 중요도 단계{#severity-levels}

 {{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_severity_levels.png" alt="인시던트 설정에서 사용자 지정 가능한 중요도" style="width:100%;" >}}

중요도 설정을 사용하여 다음을 수행합니다.

1. 가장 중요한 중요도를 `SEV-0` 또는 `SEV-1`로 정의(기본값: `SEV-1`)
2. 중요도의 하위 레이블 사용자 지정(**기본값:** 심각, 높음, 보통, 낮음, 경미)
3. 중요도에 대한 설명 사용자 지정
4. 목록 하단에서 중요도를 추가하거나 삭제(최소 1개, 최대 10개)
5. Unknown 중요도 활성화

**참고**: [알림 규칙][2]에서 참조하는 중요도를 삭제하려고 하면 결정을 확인하라는 메시지가 표시됩니다. 진행을 선택하면 영향을 받는 알림 규칙은 더 이상 유효하지 않으므로 비활성화됩니다. 중요도를 삭제하거나 시작 중요도를 변경해도 [Incident Management 분석][3] 쿼리는 자동으로 업데이트되지 않습니다.

<!-- vale Datadog.words_case_insensitive = NO -->
## 수명 주기 {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

각 인시던트 유형에 대한 상태를 구성하여 대응자가 대응 단계를 추적할 수 있도록 합니다. 각 상태는 세 가지 범주 중 하나에 속합니다.

**Live**
: 대응이 진행 중입니다. 예를 들어, **Investigating** 및 **Monitoring**을 추가하면 인시던트가 열려 있는 동안 대응자가 진행 상황을 표시할 수 있습니다.

**Resolved**
: 즉각적인 대응이 완료되었습니다. 해결 후에도 후속 작업을 계속할 수 있습니다.

**Completed**
: 모든 인시던트 후속 작업이 완료되었습니다. 이 선택적 범주를 사용하여 후속 작업이 완료된 시점을 추적하세요.

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_lifecycle.png" alt="Incident Settings의 Live 범주에 나열된 Investigating 및 Monitoring" style="width:100%;" >}}

### 사용자 지정 상태 추가 {#add-a-custom-status}

상태를 구성하려면 **Incident Settings Write** 권한이 필요합니다.

<!-- vale Datadog.words_case_insensitive = NO -->
1. [인시던트 설정][7]으로 이동합니다.
2. **Incident Types**에서 구성할 인시던트 유형을 선택합니다.
3. **Information** 탭에서 **Lifecycle**로 이동한 다음 **Add Status**를 클릭합니다.
4. **Status Name**과 대응자에게 사용 시점을 알려주는 **Description**을 입력합니다.
5. **Category**와 **Color**를 선택합니다.
6. (선택 사항) **Live** 상태의 경우, **Set As Default**를 켜서 이 유형의 새 인시던트를 선언할 때 해당 상태를 사용합니다.
7. **Save**를 클릭합니다. 상태가 선택한 카테고리 아래에 표시됩니다.
<!-- vale Datadog.words_case_insensitive = YES -->

{{< img src="/incident_response/incident_management/setup_and_configuration/add-custom-incident-status.png" alt="상태 이름이 Monitoring이고 범주가 Live인 Add Status 양식" style="width:70%;" >}}

인시던트가 특정 상태로 변경될 때 워크플로를 실행하려면 [인시던트 자동화][8]를 구성하세요. 대응자가 상태를 변경할 때 필요한 정보를 수집하려면 [전환 양식][9]을 구성하세요.

### 기존 상태 관리 {#manage-existing-statuses}

범주 내에서 상태 순서를 변경하려면 **Reorder**를 클릭합니다. 상태를 비활성화하면 응답자가 더 이상 해당 상태를 선택할 수 없습니다. 이미 해당 상태인 인시던트는 그 상태를 유지합니다.

해당 상태를 사용하는 인시던트가 없으면 내장 또는 사용자 지정 상태를 삭제할 수 있습니다. 기본 상태를 삭제하려면 먼저 다른 **Live** 상태를 기본값으로 설정합니다. **Live** 및 **Resolved** 범주 각각에 활성화된 상태를 최소 하나씩 유지합니다.

상태를 비활성화하거나 삭제하기 전에 해당 상태를 참조하는 [인시던트 자동화][8]를 검토합니다. 해당 상태를 참조하는 [알림 규칙][2] 및 [Incident Management 분석][3] 쿼리를 수동으로 업데이트합니다.

## 도움말 텍스트 {#helper-text}

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_helper_text.png" alt="Declare Incident 도움말 텍스트 설정" style="width:100%;">}}

도움말 텍스트는 [인시던트 생성 모달][4] 옆에 나타나며 응답자가 인시던트를 정의하는 방법을 이해하도록 돕습니다.

도움말 텍스트에 마크다운을 사용하여 들여쓰기된 목록, 서식이 지정된 텍스트, 다른 리소스에 대한 하이퍼링크를 추가할 수 있습니다.

## 비공개 인시던트(인시던트 가시성) {#private-incidents-incident-visibility}

_기본값: 사용 안 함_

인시던트의 **가시성**은 Datadog 조직의 어떤 사용자가 해당 인시던트를 볼 수 있는지 결정합니다. 인시던트의 가시성이 **조직**인 경우, **Incidents Read** 권한이 있는 모든 사용자가 이를 볼 수 있습니다. 인시던트의 가시성이 **비공개**인 경우, 인시던트 대응자나 **Private Incidents Global Access** 권한이 있는 사용자만 볼 수 있습니다.

[Datadog 인시던트 페이지][5]에서 왼쪽의 **Visibility** 패싯을 사용하여 비공개 인시던트를 검색할 수 있습니다. 인시던트 [알림 규칙][2]을 정의할 때 인시던트 가시성에 대한 조건을 추가할 수도 있습니다.

### 보안 인시던트와 운영 인시던트 분리 {#separate-security-incidents-from-operational-incidents}

보안 인시던트를 운영 인시던트와 별도로 처리하려면 보안 인시던트 전용 인시던트 유형을 만드세요. 각 인시던트 유형에는 고유한 설정과 인시던트 자동화가 있으므로 보안 인시던트에만 적용되는 워크플로를 실행할 수 있습니다.

인시던트 유형에는 자체 액세스 제어 기능이 없습니다. 민감한 인시던트를 볼 수 있는 사용자를 제한하려면 해당 인시던트를 비공개 인시던트로 선언하세요.

### Slack의 비공개 인시던트 {#private-incidents-in-slack}

비공개 인시던트를 선언하면 Datadog은 공개 채널 대신 비공개 Slack 채널을 생성합니다.

인시던트를 비공개로 전환하면 Datadog은 기존 인시던트 채널을 보관하고 새로운 비공개 채널을 생성한 다음 기존의 모든 대응자를 해당 채널에 추가합니다.

Slack에서 인시던트를 비공개로 전환하려면 `/datadog incident private`을 사용합니다.

## 인시던트 삭제{#incident-deletion}

_기본값: 사용 안 함_

인시던트 유형에 대해 인시던트 삭제가 활성화되면 **Incidents Write** 권한이 있는 모든 사용자가 해당 인시던트 유형의 모든 인시던트를 삭제할 수 있습니다.

인시던트를 삭제하면 인시던트 분석에 더 이상 영향을 주지 않으며, 어떤 사용자도 해당 인시던트에 액세스할 수 없습니다. 삭제된 인시던트는 복구할 수 없습니다.

## 상태 타임스탬프 재정의{#override-status-timestamps}

_기본값: 사용 안 함_

인시던트 유형에서 타임스탬프 재정의가 활성화되면 **Incidents Write** 권한이 있는 모든 사용자가 해당 인시던트 유형의 모든 인시던트에서 타임스탬프 재정의를 정의할 수 있습니다.

활성화되면 인시던트의 `declared`, `detected`, `resolved` 타임스탬프에 대한 재정의를 정의할 수 있습니다. 자세한 내용은 [Incident Analytics][3]를 참조하세요.

## 테스트 인시던트{#test-incidents}

_기본값: 사용 안 함_

인시던트 유형에서 테스트 인시던트가 활성화되면 **Incidents Write** 권한이 있는 모든 사용자가 해당 인시던트 유형의 테스트 인시던트를 선언할 수 있습니다.

테스트 인시던트는 보라색 배너로 시각적으로 구분됩니다. 기본적으로 테스트 인시던트는 인시던트 검색에 나타나지 않고, 자동화를 실행하거나 알림 규칙을 실행하지 않으며, 분석에도 영향을 주지 않습니다. 선언자는 선언 중에 이러한 기능을 선택할 수 있습니다.

자세한 내용은 [테스트 인시던트 사용][6]을 참조하세요.

[1]: https://app.datadoghq.com/incidents/settings#Information
[2]: /ko/incident_response/incident_management/setup_and_configuration/notification_rules
[3]: /ko/incident_response/incident_management/analytics_and_reporting
[4]: /ko/incident_response/incident_management/#from-the-incidents-page
[5]: https://app.datadoghq.com/incidents
[6]: /ko/incident_response/incident_management/guides/test_incidents
[7]: https://app.datadoghq.com/incidents/settings
[8]: /ko/incident_response/incident_management/setup_and_configuration/automations
[9]: /ko/incident_response/incident_management/setup_and_configuration/transition_forms