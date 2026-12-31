---
further_reading:
- link: /error_tracking/regression_detection/
  tag: 설명서
  text: Regression Detection
title: Error Tracking에서 문제 상태 확인
---
## 개요 {#overview}

Error Tracking의 모든 문제는 상태를 통해 문제를 분류하고 우선순위를 지정하거나 불필요한 알림을 해제할 수 있습니다. 상태는 다섯 가지가 있습니다.

- {{< ui >}}FOR REVIEW{{< /ui >}}: 주의가 필요한 새 문제 또는 재발한 문제입니다.
- {{< ui >}}REVIEWED{{< /ui >}}: 지금 또는 나중에 수정해야 할 분류된 문제입니다.
- {{< ui >}}RESOLVED{{< /ui >}}: 수정되었으며 더 이상 발생하지 않는 문제입니다.
- {{< ui >}}IGNORED{{< /ui >}}: 추가 조사나 조치가 필요 없는 문제입니다. 또한 [일시 중지](#snoozing-an-issue) 기능을 사용하여 조건이 충족될 때까지 이슈를 무시할 수 있습니다.
- {{< ui >}}EXCLUDED{{< /ui >}}: 추가 조사가 필요 없으며, 새 오류 수집을 중단하고, 사용량이나 청구에 더 이상 포함되지 않는 문제입니다.

모든 문제는 FOR REVIEW 상태로 시작합니다. Error Tracking은 아래 설명된 경우에 상태를 자동으로 업데이트하며, 사용자가 [수동으로 상태를 업데이트](#updating-the-issue-status)할 수도 있습니다. 또한 특정 오류의 상태 변경 [기록을 확인](#issue-history)할 수 있습니다.

아래 다이어그램은 Error Tracking 상태가 자동으로 또는 수동으로 업데이트되는 방식을 보여줍니다.
{{< img src="error_tracking/issue-states-diagram.png" alt="Error Tracking 문제 상태" style="width:75%;" >}}

## 자동 검토 {#automatic-review}

다음 조치 중 하나가 수행되면 Error Tracking에서 문제를 {{< ui >}}REVIEWED{{< /ui >}}로 자동으로 표시합니다.

- 문제가 할당되었습니다.
- 문제에서 작업 항목이 생성되었습니다.

{{< img src="error_tracking/auto-review-actions-2.png" alt="Error Tracking 자동 검토 액션" style="width:75%;" >}}

## 자동 해결 {#automatic-resolution}

Error Tracking은 최근 오류 발생이 없어 비활성 상태이거나 해결된 것으로 보이는 문제를 {{< ui >}}RESOLVED{{< /ui >}}로 자동으로 표시합니다.

- 14일을 초과한 지난 버전에서 문제가 마지막으로 보고되었고, 더 최신 버전이 릴리스되었으나 동일한 오류가 보고되지 않는 경우, Error Tracking은 자동으로 문제를 해결합니다. 서비스에 버전 태그를 구성하여([APM][1], [RUM][2], [Logs][3] 관련 지침 참조) 자동 해결이 서비스 버전을 고려하도록 하세요.
- `version` 태그가 설정되어 있지 않으면, Error Tracking은 지난 14일 동안 해당 문제에 대해 보고된 새로운 오류가 없는 경우 자동으로 문제를 해결합니다.

**참고**: 자동 해결 로직은 `version`을 고려하지 않습니다.

## 회귀 탐지에 의한 자동 재개 {#automatic-re-opening-through-regression-detection}

[Regression Detection][4]을 참조하세요.

## 문제 상태 업데이트 {#updating-the-issue-status}

문제 상태는 문제 목록이나 특정 문제의 세부 정보 패널 등 문제를 확인할 수 있는 모든 곳에 표시됩니다. 문제 상태를 수동으로 업데이트하려면 상태를 클릭하고 드롭다운 메뉴에서 다른 상태를 선택하세요.

{{< img src="error_tracking/updating-issue-status.png" alt="Error Tracking 문제의 활동 타임라인" style="width:100%;" >}}

## 문제 제외 {#excluding-an-issue}

`EXCLUDED` 상태를 사용하면 특정 오류가 추적되지 않도록 방지하여 해당 오류가 수집되거나 청구 대상에 포함되지 않도록 할 수 있습니다. 이를 통해 복잡한 제외 규칙 없이도 조치할 수 없는 오류나 예상된 실패로 인해 발생하는 문제를 제거할 수 있습니다.

문제를 제외하려면 상태를 클릭하고 드롭다운 메뉴에서 {{< ui >}}EXCLUDED{{< /ui >}}를 선택하세요. 제외된 문제는 {{< ui >}}IGNORED{{< /ui >}} 탭에서 계속 액세스할 수 있습니다. 언제든지 이력을 검토할 수 있습니다.

{{< img src="error_tracking/issue-states-excluded.png" alt="문제 상태 드롭다운에서 제외됨" style="width:100%;" >}}

제외된 문제에 대한 오류 수집을 재개하려면 {{< ui >}}EXCLUDED{{< /ui >}} 이외의 상태를 선택하세요.

## 이슈 일시 중지{#snoozing-an-issue}

이슈를 일시 중지하면 사용자가 정의한 조건이 충족될 때까지 {{< ui >}}IGNORED{{< /ui >}} 상태로 이동합니다. 조건이 충족되면 Error Tracking은 해당 이슈를 다시 {{< ui >}}FOR REVIEW{{< /ui >}} 상태로 이동합니다. 이슈에 대한 조치를 취할지 결정하기 전에 더 많은 증거가 필요할 때는 일시 중지 기능을 사용해 이슈를 받은 편지함에서 제외하되, 영향이 커지면 다시 표시되도록 하세요.

예를 들어, 10명의 고유 사용자에게 영향을 미칠 때까지 이슈를 무시할 수 있습니다.

### 일시 중지 조건 {#snooze-conditions}

다음 조건 중 하나가 충족될 때까지 이슈를 일시 중지할 수 있습니다.

- **발생 횟수**: 이슈의 새로운 오류 발생 횟수가 지정한 수에 도달합니다.
- **영향을 받는 사용자**: 이슈가 특정 수의 고유 사용자에게 영향을 미칩니다. 이 조건을 사용하려면 오류에 `@usr.id` 속성이 있어야 합니다.
- **경과 시간**: 이슈를 일시 중지한 후 일정 기간이 지납니다.

발생 횟수와 영향을 받는 사용자는 이슈를 일시 중지한 시점부터 계산됩니다. 일시 중지 이전에 발생한 오류는 조건 계산에 포함되지 않습니다.

여러 조건을 결합하거나 오류의 어떤 속성이든 고유 값(예: `@account.id`)을 계산하려면 Datadog MCP Server의 [`update_datadog_error_tracking_issue`][5] 도구를 사용하세요. 예를 들어, 10명의 고유 사용자에게 영향을 미치거나 일주일이 지나는 경우 중 먼저 발생하는 시점까지 이슈를 무시할 수 있습니다. 이를 통해 백로그를 정리하면서도 중요해지는 이슈를 계속 파악할 수 있습니다.

### 이슈 일시 중지 {#snooze-an-issue}

1. 이슈 목록 또는 이슈 세부 정보 패널에서 이슈의 상태를 클릭합니다.
2. 드롭다운 메뉴에서 {{< ui >}}IGNORED{{< /ui >}} 위에 마우스를 올립니다.
3. 다음 옵션 중 하나를 선택한 다음 값을 선택합니다.
   - {{< ui >}}For...{{< /ui >}} 일정 기간 동안 이슈를 일시 중지합니다.
   - {{< ui >}}Until this occurs again...{{< /ui >}} 이슈의 새로운 발생 횟수가 지정한 수에 도달할 때까지 이슈를 일시 중지합니다.
   - {{< ui >}}Until this affects an additional...{{< /ui >}} 일정 수의 추가 사용자에게 영향을 미칠 때까지 이슈를 일시 중지합니다.

{{< img src="error_tracking/issue-snooze.png" alt="일시 중지 옵션" style="width:100%;" >}}

일시 중지된 이슈는 {{< ui >}}IGNORED{{< /ui >}} 탭에 표시됩니다.

### 일시 중지 취소 {#cancel-a-snooze}

일시 중지를 취소하려면 이슈의 상태를 수동으로 변경합니다. {{< ui >}}IGNORED{{< /ui >}} 등 어떤 상태를 선택해도 활성 상태인 일시 중지가 취소되고 해당 조건은 더 이상 적용되지 않습니다.

## 문제 이력 {#issue-history}
{{< ui >}}Activity Timeline{{< /ui >}}을 사용하여 문제 활동의 이력을 확인하세요. 모든 Error Tracking 문제의 세부 정보 패널에서 {{< ui >}}Activity{{< /ui >}} 탭을 클릭하여 활동 타임라인을 볼 수 있습니다.

{{< img src="error_tracking/issue-status-history-3.png" alt="Error Tracking 문제의 활동 타임라인" style="width:80%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/services/deployment_tracking
[2]: /ko/real_user_monitoring/guide/setup-rum-deployment-tracking/?tab=npm
[3]: /ko/getting_started/tagging/unified_service_tagging/
[4]: /ko/error_tracking/regression_detection/
[5]: /ko/mcp_server/tools/#update_datadog_error_tracking_issue