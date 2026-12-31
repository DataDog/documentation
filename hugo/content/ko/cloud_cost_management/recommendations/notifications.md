---
description: 정의한 범위와 일치하는 Cloud Cost 권장 사항의 정기적인 Slack 또는 Microsoft Teams 요약을 전송하도록
  알림 규칙을 설정합니다.
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
- link: /cloud_cost_management/recommendations/
  tag: 설명서
  text: Cloud Cost Recommendations
- link: /cloud_cost_management/recommendations/cost_optimization_automation/
  tag: 설명서
  text: Cost Optimization Automation
title: 알림
---
## 개요 {#overview}

알림 규칙은 리소스에 대해 어떠한 작업도 수행하지 않고, 정의한 범위와 일치하는 [Cloud Cost 권장 사항][1]의 정기적인 Slack 또는 Microsoft Teams 요약을 전송합니다. Datadog이 자동으로 변경 사항을 적용하도록 구성하지 않고 새로운 비용 절감 기회에 대한 가시성을 확보하려는 경우 알림 규칙을 사용하세요.

알림 규칙은 정기적인 일정에 따라 권장 사항에 직접 작업을 수행하는 [비용 최적화 자동화][2]와는 다릅니다.

## 전제 조건 {#prerequisites}

- 알림 규칙을 생성하거나 편집하는 데 필요한 **Cloud Cost Management - Cloud Cost Management 쓰기** 권한.
- Datadog 앱이 설치된 Slack 작업 공간 또는 Microsoft Teams 테넌트. [Slack 통합][3] 또는 [Microsoft Teams 통합][5]을 참조하세요. 비공개 Slack 채널의 경우, 해당 채널을 목적지로 선택하기 전에 Datadog Slack 앱을 채널에 추가하세요.

## 알림 규칙 설정 {#set-up-a-notification-rule}

알림 규칙을 설정하려면 다음 단계를 따르세요.

1. [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Optimize{{< /ui >}} > {{< ui >}}Automations{{< /ui >}}][4]로 이동합니다.
1. {{< ui >}}Notification{{< /ui >}} 탭을 선택합니다.
1. {{< ui >}}Set New Notification{{< /ui >}}를 클릭합니다.
1. 알림 규칙의 이름을 입력합니다.
1. {{< ui >}}Define scope{{< /ui >}} 섹션에서 {{< ui >}}Team{{< /ui >}}, {{< ui >}}Recommendation Type{{< /ui >}}, {{< ui >}}Env{{< /ui >}} 필터를 사용하여 일치하는 리소스로 알림을 제한합니다. 필터를 추가하려면 {{< ui >}}\+ Filter{{< /ui >}}를 클릭하세요. 모든 리소스를 포함하려면 필터를 비워 두세요.
1. (필요시) {{< ui >}}Monthly savings range{{< /ui >}}에서 최소값, 최대값 또는 둘 다를 설정합니다. 이 범위 내의 예상 월별 절감액이 있는 권장 사항만 포함됩니다. 각 알림에는 선택한 범위에서 절감액이 가장 높은 5가지 권장 사항이 나열됩니다.
1. {{< ui >}}Set schedule{{< /ui >}} 섹션에서 알림 빈도, 실행 요일, 실행 시간 및 시간대를 선택합니다.
1. {{< ui >}}Set destination{{< /ui >}} 섹션에서 {{< ui >}}Slack{{< /ui >}} 또는 {{< ui >}}Microsoft Teams{{< /ui >}}를 선택한 다음, 작업 공간과 채널(Slack) 또는 테넌트, 팀, 채널(Microsoft Teams)을 선택합니다. Slack의 경우, 선택적으로 {{< ui >}}@-mention targets{{< /ui >}}를 추가하여 알림 메시지에서 특정 사용자를 멘션할 수 있습니다.
1. (선택 사항) {{< ui >}}Customize message{{< /ui >}} 섹션에서 포함할 세부 정보를 선택합니다.
   - 알림 세부 정보: {{< ui >}}Notification name{{< /ui >}}, {{< ui >}}Total est. savings{{< /ui >}}, {{< ui >}}Custom text{{< /ui >}} 사용자 지정 텍스트는 최대 500자까지 지원하며 동적 필드 `{{total_savings}}`, `{{rec_count}}`, and `{{digest_date}}`를 사용할 수 있습니다.
   - 권장 세부 정보: {{< ui >}}Why{{< /ui >}}, {{< ui >}}Risk{{< /ui >}}, {{< ui >}}Effort{{< /ui >}} 권장 유형 및 예상 절감액은 항상 포함됩니다.
   - 태그: {{< ui >}}Include tags{{< /ui >}}에서 `env` 또는 `service`과 같은 태그 키를 최대 10개까지 선택하거나 입력합니다. 각 권장 사항에는 키가 일치하는 태그만 표시됩니다. 모든 태그를 포함하려면 필드를 비워 두세요.
1. (필요시) {{< ui >}}Preview{{< /ui >}} 패널에서 알림을 검토합니다. [알림 미리 보기](#preview-a-notification)를 참조하세요.
1. (필요시) {{< ui >}}Test Notification{{< /ui >}}를 클릭하여 선택한 대상으로 일회성 메시지를 보냅니다.
1. (필요시) {{< ui >}}Enabled{{< /ui >}} 토글을 꺼서 규칙을 활성화하지 않고 생성합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 알림 미리 보기 {#preview-a-notification}

규칙을 구성하는 동안 편집 내용에 따라 {{< ui >}}Preview{{< /ui >}} 패널이 업데이트됩니다.

- {{< ui >}}Recommendations{{< /ui >}}: 규칙의 범위 및 월별 절감액 범위와 일치하는 권장 사항입니다.
- {{< ui >}}Notification message{{< /ui >}}: 규칙이 전송하는 Slack 또는 Microsoft Teams 메시지(메시지 사용자 지정 포함)입니다. 미리 보기는 규칙을 저장하거나 메시지를 전송하지 않습니다.

규칙을 저장하기 전에 채널에서 메시지를 확인하려면 {{< ui >}}Test Notification{{< /ui >}}을 클릭합니다.

## 알림 규칙 관리 {#manage-notification-rules}

{{< ui >}}Notification{{< /ui >}} 탭에는 조직의 모든 알림 규칙이 나열됩니다. 이 페이지에서 다음을 수행할 수 있습니다.

- 규칙을 삭제하지 않고 켜기 또는 끄기
- 규칙의 이름, 범위, 절감액 범위, 일정, 대상 또는 메시지 사용자 지정 편집
- 규칙 삭제

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloud_cost_management/recommendations/
[2]: /ko/cloud_cost_management/recommendations/cost_optimization_automation/
[3]: /ko/integrations/slack/
[4]: https://app.datadoghq.com/cost/optimize/automations
[5]: /ko/integrations/microsoft_teams/