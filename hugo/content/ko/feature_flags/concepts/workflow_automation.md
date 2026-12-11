---
description: Workflow Automation을 사용하여 기능 플래그 변경을 자동화하고 플래그 이벤트에 대응하세요.
further_reading:
- link: /actions/workflows/build/
  tag: 설명서
  text: 워크플로 빌드
- link: /actions/workflows/test_and_debug/
  tag: 설명서
  text: 워크플로 테스트 및 디버그
- link: /feature_flags/concepts/approvals/
  tag: 설명서
  text: Feature Flags 승인
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: 설명서
  text: 점진적 롤아웃 및 카나리
- link: /feature_flags/use_cases/kill_switches/
  tag: 설명서
  text: 킬 스위치
title: Feature Flags 및 Workflow Automation
---
## 개요 {#overview}

[Workflow Automation][1]을 Feature Flags와 함께 사용하여 플래그 변경을 자동화하고 플래그 이벤트에 대응하세요.

- **트리거**는 워크플로가 시작되는 시점을 결정합니다. 기능 플래그 트리거는 플래그 활성화, 롤아웃 일시 중지 또는 승인 요청과 같은 이벤트에 대응합니다.

- **작업**은 워크플로가 수행하는 단계입니다. 기능 플래그 작업은 플래그 세부 정보를 검색하거나 플래그 구성을 업데이트할 수 있습니다. 예를 들어, 모니터가 경고를 보내면 워크플로가 영향을 받는 환경에서 플래그를 비활성화할 수 있습니다.

[Workflow Automation 요금][9]이 워크플로 실행에 적용됩니다.

## 워크플로 설정 {#set-up-a-workflow}

자동화를 보려면 **Feature Flag Config Read** 및 **Workflows Read** 권한이 필요합니다. 자동화를 생성하고 관리하려면 **Feature Flag Config Write** 및 **Workflows Write** 권한도 필요합니다. 기존 자동화를 편집, 활성화, 비활성화 또는 삭제하려면 해당 워크플로에 대한 편집 액세스 권한이 필요합니다.

자세한 내용은 [Feature Flags 권한][4] 및 [워크플로 권한][10]을 참조하세요. 메시지 전송을 위한 Slack 연결과 같이 작업에 필요한 [연결][11]을 구성합니다.

워크플로를 생성하는 위치는 무엇이 워크플로를 트리거하는지에 따라 다릅니다.

- **기능 플래그 트리거**: [**Feature Flags > Settings > Automations**][8]로 이동하여 이벤트, 필터 및 워크플로 단계를 구성합니다.
- **기타 트리거**: [Workflow Automation][2]에서 워크플로를 생성하고 기능 플래그 작업을 추가합니다.

워크플로가 소유자 또는 필요한 리소스와 연결에 액세스할 수 있는 서비스 계정으로 실행되도록 구성합니다. [워크플로 실행 주체][3] 및 [Feature Flags 권한][4]을 참조하세요. 자동화의 액세스 설정을 사용하여 워크플로를 보거나 편집할 수 있는 사용자를 제어합니다. 기본적으로 작성자는 편집 액세스 권한을 가지며 조직은 보기 액세스 권한을 가집니다.

## 기능 플래그 트리거 {#feature-flag-triggers}

다음 이벤트 중 하나 이상을 선택합니다. 일치하는 각 이벤트가 워크플로 실행을 시작할 수 있습니다.

| 이벤트 | 실행 시점 |
|---------|-----------|
| Feature Flag Created| 기능 플래그가 생성됩니다. |
| Feature Flag Archived| 기능 플래그가 보관됩니다. |
| Feature Flag Enabled| 환경에서 기능 플래그가 활성화됩니다. |
| Feature Flag Disabled| 환경에서 기능 플래그가 비활성화됩니다. |
| Feature Flag Rollout Scheduled| 롤아웃이 예약됩니다. |
| Feature Flag Rollout Started| 롤아웃이 시작됩니다. |
| Feature Flag Rollout Step| 롤아웃이 한 단계 진행됩니다. |
| Feature Flag Rollout Paused| 롤아웃이 일시 중지됩니다. |
| Feature Flag Rollout Resumed| 롤아웃이 재개됩니다. |
| Feature Flag Rollout Stopped| 롤아웃이 중지됩니다. |
| Feature Flag Approvals Requested| 제안된 플래그 변경에 대한 승인이 요청됩니다. |
| Feature Flag Approval Reviewed| 제안된 플래그 변경이 승인되거나 거부됩니다. 승인된 변경 사항이 아직 적용되지 않았을 수 있습니다. |
| Feature Flag Targeting Rule Created| 환경에 타겟팅 규칙이 생성됩니다. |
| Feature Flag Targeting Rule Updated| 환경의 타겟팅 규칙이 업데이트됩니다. |
| Feature Flag Targeting Rule Deleted| 환경에서 타겟팅 규칙이 삭제됩니다. |

### 트리거 구성 {#configure-a-trigger}

Feature Flags 설정에서 트리거를 구성하거나 [Workflow Automation에 Feature Flags 트리거 추가][15]를 통해 트리거를 구성할 수 있습니다. Feature Flags 설정에서 트리거를 구성하려면 다음을 수행합니다.

1. [**Feature Flags > Settings > Automations**][8]로 이동합니다.
1. **Create Automation**을 클릭하고 **Automation name**을 입력합니다.
1. **Event**에서 하나 이상의 이벤트를 선택합니다.
1. 선택한 이벤트에 적용할 플래그 및 환경 [조건](#conditions)을 구성합니다.
1. **Choose an action**을 선택하여 워크플로 단계를 구성하거나, **Clone existing workflow**를 선택하여 기존 워크플로의 구성을 복사합니다.
1. 작업 입력을 완료하고 워크플로의 액세스 설정을 검토한 다음 **Create**을 클릭합니다.
1. 자동화를 실행할 준비가 되면 페이지 상단의 토글을 클릭하여 활성화합니다.

{{< img src="/feature_flags/workflow_automation_trigger.png" alt="롤아웃 일시 중지 트리거, 플래그 및 환경 필터, Slack 알림 작업이 포함된 기능 플래그 자동화" style="width:100%;" >}}

새 자동화는 비활성화된 상태로 시작됩니다. 워크플로 편집기에서 변경한 사항의 경우, 자동화를 활성화하기 전에 게시되지 않은 변경 사항을 게시합니다.

[Action Catalog][13]에서 작업을 선택하기 전에 하나 이상의 트리거 이벤트를 선택합니다. 워크플로 미리 보기에서 **Edit**을 사용하여 작업 입력을 구성하고, 단계를 추가하고, 논리 분기를 연결합니다.

워크플로를 복제하려면 **Clone existing workflow**를 클릭하고 워크플로를 선택한 다음 **Copy into form**를 클릭합니다. 자동화를 생성하기 전에 복사된 이벤트, 조건, 작업 및 실행 주체를 검토합니다.

추가 작업과 논리를 구성하려면 **View in Workflow Editor**를 사용하여 저장된 자동화를 Workflow Automation에서 엽니다.

### 조건 {#conditions}

플래그 필터를 지원하는 이벤트의 경우 {{< ui >}}All flags{{< /ui >}} 또는 {{< ui >}}Specific flags{{< /ui >}}를 선택합니다. 특정 플래그를 선택할 때는 하나 이상의 플래그를 선택합니다. 환경과 관련된 이벤트의 경우 {{< ui >}}Environments{{< /ui >}}을 선택하거나 모든 환경과 일치하도록 필드를 비워 둡니다.

- 선택한 플래그가 여러 개인 경우 **OR** 논리를 사용하므로 선택한 플래그 중 하나라도 일치하면 됩니다.
- 선택한 환경이 여러 개인 경우 **OR** 논리를 사용하므로 선택한 환경 중 하나라도 일치하면 됩니다.
- 플래그 및 환경 필터는 **AND** 논리를 사용하므로 두 필드를 모두 구성한 경우 이벤트가 두 필드 모두와 일치해야 합니다.

예를 들어 {{< ui >}}Feature Flag Disabled{{< /ui >}}, 두 개의 특정 플래그 및 프로덕션 환경을 선택합니다. 워크플로는 프로덕션에서 두 플래그 중 하나라도 비활성화되면 실행됩니다.

일부 이벤트는 여러 이벤트 유형을 선택할 때를 포함하여 필터의 하위 집합만 지원합니다.

| 이벤트 | 지원되는 조건 |
|-------|----------------------|
| Feature Flag 생성 | 없음 이 이벤트는 새로 생성된 모든 플래그에 대해 실행됩니다. |
| Feature Flag 보관 | 플래그 필터만 보관은 전체 플래그에 적용됩니다. |
| 기타 모든 Feature Flags 이벤트 | 플래그 및 환경 필터. |

개별 이벤트에 다른 필터가 있는 경우 워크플로 편집기에서 편집하세요. 자동화 양식은 해당 필터를 유지하고 편집기로 안내합니다.

### 기능 플래그 데이터 사용 {#use-feature-flag-data}

작업 입력에서 [소스 객체 변수][12]를 사용하여 트리거한 플래그에 액세스합니다.

| 변수 | 설명 |
|----------|-------------|
| `{{Source.featureFlag.id}}` | Flag ID. |
| `{{Source.featureFlag.key}}` | Flag key. |
| `{{Source.featureFlag.name}}` | Flag name. |
| `{{Source.featureFlag.environmentId}}` | Environment ID, when applicable. |
| `{{Source.featureFlag.environmentName}}` | Environment name, when applicable. |
| `{{Source.featureFlag.changedBy.id}}` | ID of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.name}}` | Name of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.email}}` | 이벤트에 책임이 있는 사용자의 이메일. |

승인 요청의 경우 요청자는 `changedBy`로 식별됩니다. 사용할 수 없는 사용자 식별 정보 필드에는 빈 문자열이 포함됩니다.

일부 이벤트에는 추가 컨텍스트가 포함됩니다. 예를 들어, {{< ui >}}Feature Flag Approval Reviewed{{< /ui >}} 이벤트는 `{{Source.approvalReview.decision}}`, with a value of `approved` or `rejected`. 워크플로 편집기는 사용 가능한 변수에 대한 자동 완성을 제공합니다.

### 예: 롤아웃이 일시 중지될 때 팀에 알림 {#example-notify-your-team-when-a-rollout-pauses}

**Feature Flag Rollout Paused** 이벤트를 선택하고 모니터링할 플래그와 환경을 선택합니다. Slack **Send message** 작업을 추가한 다음 메시지, 채널 및 워크스페이스를 구성합니다.

메시지에 소스 변수를 사용하는 예:

```text
Feature flag {{Source.featureFlag.key}} rollout paused in {{Source.featureFlag.environmentName}}.
```

선택한 플래그 및 환경에 대해 롤아웃이 일시 중지되면 워크플로가 Slack 알림을 보냅니다. 워크플로는 일시 중지에 대응하며 롤아웃 자체를 일시 중지하지는 않습니다.

### 예: 승인 요청 검토자에게 알림{#example-notify-reviewers-of-an-approval-request}

- **이벤트:** Feature Flag 승인 요청됨.
- **조건:** 검토가 필요한 플래그와 환경을 선택하십시오.
- **작업:** 플래그 이름과 `{{Source.featureFlag.changedBy.name}}`가 포함된 메시지를 보내 검토자가 누가 변경을 요청했는지 알 수 있도록 하십시오.

<!-- vale Datadog.headings = NO -->
### 예: 승인 결정 보고{#example-report-approval-decisions}
<!-- vale Datadog.headings = YES -->

- **이벤트:** Feature Flag 승인 검토됨.
- **조건:** 모니터링할 플래그와 환경을 선택하십시오.
- **작업:** `{{Source.approvalReview.decision}}`의 값에 따라 분기하여 승인 또는 거부 알림을 보냅니다.

## 기능 플래그 작업 {#feature-flag-actions}

**Datadog Feature Flags** 통합에서 작업을 추가하여 플래그 구성을 읽거나 업데이트합니다.

| 작업 범주 | 사용 가능한 작업 |
| --- | --- |
| 구성 읽기 | {{< ui >}}List feature flags{{< /ui >}}<br>{{< ui >}}Get feature flag{{< /ui >}}<br>{{< ui >}}List environments{{< /ui >}} |
| 플래그 생성 및 편집 | {{< ui >}}Create feature flag{{< /ui >}}<br>{{< ui >}}Update feature flag metadata{{< /ui >}} |
| 플래그 제어 | {{< ui >}}Enable feature flag{{< /ui >}}<br>{{< ui >}}Disable feature flag{{< /ui >}}<br>{{< ui >}}Archive feature flag{{< /ui >}} |
| 평가 구성 | {{< ui >}}Update default variant{{< /ui >}}<br>{{< ui >}}Set feature flag targeting rules{{< /ui >}} |

워크플로 빌더에서 단계를 추가하고, 작업을 검색한 다음, 입력을 구성합니다. 플래그 또는 환경 입력에 변수를 사용할 때는 키나 이름 대신 ID를 제공합니다.

**참고**: **Set feature flag targeting rules**은 선택한 환경에 대한 전체 타겟팅 구성을 대체합니다. 입력에서 생략된 기존 할당은 제거됩니다.

### 예: 모니터가 경고할 때 플래그 비활성화 {#example-disable-a-flag-when-a-monitor-alerts}

모니터를 사용하여 서비스 메트릭이 임계값을 초과할 때 자동으로 플래그를 비활성화하세요. 예를 들어, 결제 서비스의 오류율이 모니터의 경보 임계값을 초과할 때 새로운 결제 기능에 대한 플래그를 비활성화하세요.

<div class="alert alert-info">플래그를 비활성화하는 데 승인이 필요한 경우, 이 작업은 제안된 변경 사항을 생성하고 검토 링크와 함께 오류를 반환합니다. 이 작업은 플래그를 비활성화하지 않으며, 승인 후에도 워크플로가 자동으로 재개되지 않습니다.</div>

1. [Workflow Automation][2]에서 워크플로를 생성합니다.
1. **Monitor** 트리거를 추가하고 **Automatic triggering**을 활성화 상태로 유지합니다.
1. **Disable feature flag** 작업을 추가하고 이를 트리거에 연결합니다.
1. 테스트에 사용할 **Feature flag**와 **Environment**를 선택합니다.
1. [워크플로 테스트][5]를 수행한 다음 **Run History**에서 결과를 확인합니다. 테스트는 비활성화 작업을 실행하므로 테스트 환경의 플래그를 사용합니다.
1. **Feature flag**와 **Environment**를 워크플로에서 비활성화할 플래그와 해당 환경으로 변경하고, 워크플로를 저장한 다음 **Publish**를 클릭합니다.
1. 모니터를 편집합니다. **Configure notifications & automations**에서 **+ Add Workflow**를 클릭하고 워크플로를 선택합니다.
1. 생성된 워크플로 멘션을 경보 조건 내에 배치한 다음 모니터를 저장합니다.

   ```text
   {{#is_alert}}
   @workflow-<WORKFLOW_HANDLE>
   {{/is_alert}}
   ```

See [Monitor triggers][6] for configuration details.

{{< img src="/feature_flags/workflow_automation_monitor_rollback.png" alt="프로덕션 환경의 New Checkout Flow를 대상으로 Disable feature flag 작업이 구성되어 있고 그 뒤에 Slack 알림이 이어지는 모니터 트리거 워크플로" style="width:100%;" >}}

플래그가 비활성화되었을 때 애플리케이션이 의도한 대로 작동하는지 확인합니다. 결과 동작은 애플리케이션 코드에 구성된 기본값에 따라 달라집니다. [플래그 평가 결과][7]를 참조하세요.

비활성화 작업 뒤에 알림 작업을 추가하여 플래그가 비활성화될 때 팀에 알립니다. 다른 워크플로는 승인이 요청될 때 검토자에게 알리거나 플래그가 활성화될 때 팀에 알릴 수 있습니다.

## 자동화 테스트 및 실행 보기 {#test-automations-and-view-executions}

1. 테스트 플래그 및 환경에 대한 자동화를 생성합니다. {{< ui >}}Feature Flag Enabled{{< /ui >}}와 같이 플래그 및 환경 필터를 모두 지원하는 이벤트를 사용합니다.
1. 자동화를 활성화합니다.
1. 테스트 플래그에 대해 활성화 또는 비활성화와 같은 선택된 작업을 수행합니다.
1. 자동화를 열고 {{< ui >}}View in Workflow Editor{{< /ui >}} 클릭으로 실행 내역을 확인합니다.
1. {{< ui >}}Run History{{< /ui >}}을 열어 트리거 컨텍스트, 단계 입력 및 출력, 오류를 확인합니다.

자세한 내용은 [워크플로 테스트 및 디버그][14]를 참조하십시오.

## 자동화 관리 {#manage-automations}

[자동화 페이지][8]에는 Feature Flags 트리거가 있는 워크플로가 나열됩니다. 이름으로 검색하거나, 자동화를 열어 편집하거나, 토글을 사용하여 활성화 또는 비활성화합니다.

### 편집, 활성화 또는 비활성화 {#edit-enable-or-disable}

목록에서 자동화를 열어 이름, 이벤트, 조건 또는 워크플로를 변경합니다. 저장된 자동화의 이름, 이벤트 및 필터에 대한 변경 사항은 자동으로 저장됩니다. 페이지를 떠나기 전에 {{< ui >}}All changes saved{{< /ui >}}가 표시될 때까지 기다립니다.

자동화 페이지나 목록에 있는 토글을 사용하여 활성화하거나 비활성화합니다. 자동화 페이지에서 이벤트나 필터를 편집하기 전에 워크플로 편집기에서 게시되지 않은 초안을 게시하거나 삭제합니다.

### 자동화 삭제 {#delete-an-automation}

자동화 목록 항목에서 삭제 아이콘을 클릭하고 {{< ui >}}Delete Workflow{{< /ui >}}을 클릭하여 확인합니다. 이렇게 하면 트리거와 작업을 포함하여 Feature Flags 자동화 및 Workflow Automation에서 전체 워크플로가 영구적으로 삭제됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/workflows/
[2]: https://app.datadoghq.com/workflow
[3]: /ko/actions/workflows/access_and_auth/#workflow-identity
[4]: /ko/feature_flags/concepts/permissions/
[5]: /ko/actions/workflows/test_and_debug/#test-a-monitor-trigger
[6]: /ko/actions/workflows/trigger/#monitor-triggers
[7]: /ko/feature_flags/concepts/evaluation_results/
[8]: https://app.datadoghq.com/feature-flags/settings/automations
[9]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[10]: /ko/actions/workflows/access_and_auth/#workflow-permissions
[11]: /ko/actions/connections/
[12]: /ko/actions/workflows/variables/#source-object-variables
[13]: /ko/actions/actions_catalog/
[14]: /ko/actions/workflows/test_and_debug/
[15]: /ko/actions/workflows/trigger/#feature-flags-triggers