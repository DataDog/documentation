---
aliases:
- /ko/service_management/on-call/teams/
further_reading:
- link: /incident_response/on-call/
  tag: 설명서
  text: Datadog On-Call
title: 팀 온보딩
---
Teams는 [Datadog On-Call][2]의 중심 조직 단위입니다. 페이지는 팀으로 전송되며, 팀의 일정 또는 에스컬레이션 정책에 따라 적절한 팀 멤버에게 페이지가 라우팅됩니다.

생성할 수 있는 On-Call Teams 수에는 제한이 없습니다.

On-Call Teams는 [Datadog Teams][1]의 확장입니다. On-Call Teams는 온콜 업무를 수행하지 않는 Teams와 함께 [Teams][3] 개요 페이지에 나열됩니다. Datadog은 On-Call 팀을 더 쉽게 찾을 수 있도록 가능한 경우 On-Call 구성에 기존 Teams를 사용할 것을 권장합니다.

### 새 팀 또는 기존 팀 온보딩 {#onboard-a-new-or-existing-team}

1. [**On-Call** > **Teams**][4]로 이동하여 **Set Up Team**을 선택합니다.
1. 새 팀을 생성하거나, 기존 Datadog 팀을 선택하거나, PagerDuty에서 팀 구성을 가져옵니다.
  {{< tabs >}}
  {{% tab "새 팀" %}}
  - **Team Name**: 팀 이름을 입력합니다. Datadog은 조직에서 이미 널리 사용되는 약어가 아닌 한 여기에 약어를 사용하지 말 것을 권장합니다.
  - **Handle**: Datadog 플랫폼 전반에서 팀에 호출을 보낼 때 사용하는 핸들입니다. 팀 핸들은 언제든지 변경할 수 있습니다.
  - **Members**: 온콜 업무를 수행하지 않는 멤버를 포함하여 팀 멤버를 추가합니다.
  - **Description**: 팀의 책임에 대한 설명을 제공합니다. 예: _우리 팀은 [primary responsibility]을 담당합니다. 우리는 [key objectives or activities]을 보장하며, [operational hours or conditions]에 따라 운영됩니다._
  {{% /tab %}}
  {{% tab "기존 팀" %}}
  드롭다운 메뉴에서 기존 Datadog 팀을 선택합니다.
  {{% /tab %}}
  {{< /tabs >}}
1. 기본 에스컬레이션 정책을 추가합니다. 
   {{< img src="incident_response/on-call/teams/escalation_policy_blank.png" alt="새 에스컬레이션 정책 설정 화면 제안된 일정 3개에 알림을 보냅니다." style="width:80%;" >}}
   - Datadog은 팀을 위해 _Interrupt Handler_, _Primary_, _Secondary_ 일정을 자동으로 제안합니다. 다음 단계에서 이러한 일정을 정의할 수 있습니다. 
   - 다른 팀이 소유한 기존 일정에 알림을 보낼 수도 있습니다. 

   자세한 내용은 [에스컬레이션 정책][5]을 참조하세요.
1. 이전 단계에서 생성된 일정을 정의하세요. 
   {{< img src="incident_response/on-call/teams/schedule_blank.png" alt="새 일정 설정 화면" style="width:80%;" >}}
   - **Schedule Time Zone**: 일정을 운영할 시간대를 선택하세요. 핸드오프 시간과 같은 기타 설정은 이 선택 사항을 따릅니다.
   - **Schedule Rotations**: 원하는 로테이션을 추가하세요.
   자세한 내용은 [일정][6]을 참조하세요.

### 다음 단계 {#next-steps}

모니터, 인시던트 또는 기타 리소스를 구성하여 On-Call 팀에 페이지를 보내세요. [페이지 보내기][7]를 참조하세요.

On-Call 팀 구성원이 [알림 기본 설정][8]을 설정했는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/teams/
[2]: /ko/incident_response/on-call/
[3]: https://app.datadoghq.com/organization-settings/teams
[4]: https://app.datadoghq.com/on-call/
[5]: /ko/incident_response/on-call/escalation_policies
[6]: /ko/incident_response/on-call/schedules
[7]: /ko/incident_response/on-call/pages/
[8]: /ko/incident_response/on-call/notification_preferences