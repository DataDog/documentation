---
description: Weekly Security Digest를 기본 제공 Cloud SIEM, Cloud Security, Code Security,
  App and API Protection 대시보드에 대한 예약 보고서로 대체하세요.
disable_toc: false
further_reading:
- link: /dashboards/sharing/scheduled_reports/
  tag: 설명서
  text: 예약된 보고서
- link: /dashboards/
  tag: 설명서
  text: Dashboards
- link: /bits_ai/bits_chat/
  tag: 설명서
  text: Bits Chat
title: Weekly Security Digest에서 예약 보고서로 마이그레이션
---
## 개요 {#overview}

Weekly Security Digest는 더 이상 사용이 권장되지 않습니다. 2027-01-18부터 Datadog은 다이제스트 전송을 중단하고 기존 구독을 비활성화합니다. 이러한 구독은 {{< ui >}}Security{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}Reports{{< /ui >}}][1]에서 관리됩니다.

보안 활동에 대한 요약을 정기적으로 계속 받으려면 대신 기본 제공 보안 대시보드에 대한 보고서를 예약하세요. [예약 보고서][2]는 대시보드를 PDF로 정기적으로 전송하며 다이제스트보다 더 많은 제어 기능을 제공합니다.

- **콘텐츠**: 전송할 대시보드, 포함할 기간, 필터링에 사용할 템플릿 변수 값을 선택합니다. 직접 만든 대시보드를 전송할 수도 있습니다.
- **빈도**: 보고서가 전송되는 주기와 시간을 선택합니다.
- **수신자**: 이메일 주소, Slack 채널 또는 Microsoft Teams 채널로 보고서를 전송하고, 사용자별이 아닌 전체 보고서에 대한 수신자를 관리합니다.

## Prerequisites {#prerequisites}

- 보고서 일정을 만들고 편집하려면 **Dashboards Report Write** [권한][3]이 필요합니다.
- 조직에 예약 보고서 기능이 활성화되어 있어야 합니다. **Org Management** 권한이 있는 사용자는 {{< ui >}}Organization Settings{{< /ui >}} > [{{< ui >}}Public Sharing{{< /ui >}}][4] > {{< ui >}}Settings{{< /ui >}}에서 이를 활성화할 수 있습니다.
- Slack 또는 Microsoft Teams로 보고서를 전송하려면 [Slack][5] 또는 [Microsoft Teams][6] 통합을 설치합니다.

## 보안 대시보드에서 보고서 예약 {#schedule-a-report-from-a-security-dashboard}

제품 홈페이지나 대시보드 자체에서 {{< ui >}}Schedule Report{{< /ui >}} 대화 상자를 열 수 있습니다. 두 진입점 모두 기본 제공 대시보드와 사용자 지정 대시보드에서 작동합니다.

### 제품 홈페이지에서 {#from-the-product-homepage}

1. 보고하려는 제품의 홈페이지로 이동합니다.
   - [Cloud SIEM][10]
   - [Cloud Security][11]
   - [Code Security][12]
   - [App and API Protection][13]
1. 측면 탐색 메뉴에서 {{< ui >}}Dashboards{{< /ui >}} 섹션으로 이동하여 전송하려는 대시보드를 찾습니다. 대시보드에 대한 작업 메뉴를 열고 {{< ui >}}Schedule a report{{< /ui >}}을 선택합니다. 대시보드가 새 탭에서 열리고 {{< ui >}}Schedule Report{{< /ui >}} 대화 상자가 표시됩니다.

   또는 대시보드를 열고 [대시보드에서](#from-the-dashboard) 섹션의 진입점 중 하나를 사용합니다.
1. [보고서 설정](#set-up-the-report) 섹션에 설명된 대로 보고서를 설정합니다.

**참고**: Workload Protection 대시보드와 같은 일부 대시보드는 표준 대시보드가 아닌 기본 제공 제품 페이지로 열립니다. 이 페이지에서 {{< ui >}}Schedule Report{{< /ui >}} 버튼을 클릭합니다.

### 대시보드에서 {#from-the-dashboard}

대시보드를 열고 다음 경로 중 하나를 사용합니다.

- {{< ui >}}Configure{{< /ui >}}를 클릭한 후 {{< ui >}}Schedule a report{{< /ui >}}를 선택합니다. 대시보드에 이미 보고서가 있는 경우, 이 항목은 {{< ui >}}Manage reports{{< /ui >}}로 표시되며 그 뒤에 보고서 수가 표시됩니다.
- {{< ui >}}Share{{< /ui >}}를 클릭한 후 {{< ui >}}Schedule report{{< /ui >}}를 선택합니다.

두 경로 모두 {{< ui >}}Schedule Report{{< /ui >}} 대화 상자를 엽니다. 대시보드에 이미 보고서가 있는 경우, {{< ui >}}Manage reports{{< /ui >}}에 해당 보고서가 먼저 나열됩니다. 여기에서 새 보고서를 추가하거나 편집할 보고서를 선택합니다.

### 보고서 설정 {#set-up-the-report}

{{< ui >}}Schedule Report{{< /ui >}} 대화 상자는 세 단계로 구성됩니다.

1. **일정 설정**: 보고서가 전송되는 빈도와 시간을 선택합니다. 일정 미리보기에는 보고서가 전송될 향후 날짜가 나열됩니다.
1. **보고서 구성**: {{< ui >}}Report Name{{< /ui >}}를 입력하고 보고서가 다루는 {{< ui >}}Time Frame{{< /ui >}}를 선택합니다. 이 기간은 대시보드의 기간과 다를 수 있습니다. 보고서를 필터링하려면 {{< ui >}}Variables{{< /ui >}} 아래에서 {{< ui >}}Edit Variables{{< /ui >}}를 클릭하고 템플릿 변수 값을 설정합니다. 이 값들은 대시보드의 기본값을 변경하지 않습니다.
1. **수신자 추가**: 이메일 주소를 입력하거나 Slack 또는 Microsoft Teams 채널을 선택합니다. 본인의 이메일 주소가 기본적으로 추가되며, 이를 제거할 수 있습니다.

원하는 경우 {{< ui >}}Send Test Email{{< /ui >}} 또는 {{< ui >}}Send Test Message{{< /ui >}}를 클릭하여 보고서를 미리 봅니다. 그런 다음 {{< ui >}}Schedule Report{{< /ui >}}를 클릭합니다.

각 설정에 대한 자세한 내용은 [예약 보고서][2]를 참조하세요.

### 보고서 관리 {#manage-your-reports}

대시보드의 보고서를 검토, 일시 중지, 편집 또는 삭제하려면 대시보드를 열고 {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Manage reports{{< /ui >}}를 클릭합니다. 대시보드에는 각각 고유한 일정, 기간 및 수신자가 있는 여러 보고서가 있을 수 있습니다. 자세한 내용은 [보고서 관리][7]를 참조하세요.

## Bits AI를 사용한 자체 대시보드 구축 {#build-your-own-dashboard-with-bits-ai}

기본 제공 대시보드가 다루지 않는 데이터를 보고하려면 직접 대시보드를 만들고 해당 대시보드에 대한 보고서를 예약하세요.

1. [Bits Chat][8]을 열고 원하는 대시보드를 설명합니다. 예를 들면 다음과 같습니다.
   - `Build me a dashboard that shows new high and critical Cloud SIEM signals by rule and by source over the last seven days`
   - `Build me a dashboard that shows open critical vulnerabilities by service and by team`
1. Bits AI가 생성한 대시보드를 검토하고 필요에 따라 위젯을 편집합니다. 보고서는 iframe 및 이미지 위젯과 같은 일부 위젯 유형을 지원하지 않습니다. 전체 목록은 [지원되지 않는 위젯 유형][9]을 참조하세요.
1. 메시지가 표시되면 대시보드를 저장합니다.
1. 대시보드에서 {{< ui >}}Configure{{< /ui >}}를 클릭하고 {{< ui >}}Schedule a report{{< /ui >}}를 선택한 다음 [보고서 설정](#set-up-the-report)의 단계를 따릅니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/reports
[2]: /ko/dashboards/sharing/scheduled_reports/
[3]: /ko/account_management/rbac/permissions/
[4]: /ko/account_management/org_settings/#public-sharing
[5]: /ko/integrations/slack/
[6]: /ko/integrations/microsoft_teams/
[7]: /ko/dashboards/sharing/scheduled_reports/#managing-reports
[8]: /ko/bits_ai/bits_chat/
[9]: /ko/dashboards/sharing/scheduled_reports/#unsupported-widget-types
[10]: https://app.datadoghq.com/security/siem/home
[11]: https://app.datadoghq.com/security/csm
[12]: https://app.datadoghq.com/security/code-security/summary
[13]: https://app.datadoghq.com/security/appsec/landing