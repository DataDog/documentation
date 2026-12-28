---
aliases:
- /ko/service_management/incident_management/integrations/
- /ko/service_management/incident_management/incident_settings/integrations/
- /ko/incident_response/incident_management/integrations
description: Datadog Incident Management을 타사 도구와 연결하여 워크플로를 자동화하고, 커뮤니케이션을 동기화하며,
  인시던트 대응을 간소화하는 방법을 알아보세요.
title: 인시던트 Integrations
---
## 개요 {#overview}

Datadog Incident Management는 타사 플랫폼과 통합되어 협업 및 대응을 지원합니다. Integrations는 인시던트 워크플로를 티켓팅 시스템, 커뮤니케이션 채널 및 상태 페이지와 연결하여 팀이 기존 도구에서 협업하고 인시던트를 에스컬레이션하고 해결할 수 있도록 합니다.

Datadog Incident Management에서 통합을 사용하여 다음을 수행하세요.

- **워크플로 자동화:** Datadog 인시던트에서 직접 외부 시스템의 작업(Jira 티켓 생성 또는 Statuspage 업데이트 등)을 트리거합니다.
- **커뮤니케이션 중앙화:** 인시던트 업데이트 및 알림을 채팅 도구, 티켓팅 플랫폼 및 On-Call 시스템과 동기화하여 이해관계자에게 정보를 제공합니다.
- **대응 사용자 지정:** 조직의 인시던트 대응 프로세스에 맞게 통합 설정을 조정하여 적절한 시기에 적절한 사람과 시스템이 참여하도록 합니다.

## 통합 설정 {#integration-settings}

**Incident Settings** 페이지에서 인시던트 관련 통합을 구성하고 관리하세요. Slack 또는 Microsoft Teams와 같은 도구를 연결하여 인시던트 발생 시 알림, 티켓 생성 및 협업을 자동화하세요.

Incident Management를 타사 애플리케이션과 통합하려면 [Datadog 통합 라이브러리][1]에서 해당 애플리케이션의 통합을 설치하세요.

그런 다음 [**Incidents > Settings > Integrations**][2]로 이동하여 Incident Management용 통합을 구성하세요.

## 설정 {#setup}

{{< whatsnext desc="Datadog Incident Management에서 다음 통합을 설정하고 사용하세요.">}}
    {{< nextlink href="/incident_response/incident_management/integrations/slack" >}}Slack{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/microsoft_teams" >}}Microsoft Teams{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/google_meet" >}}Google Meet{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration" >}}Zoom{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/google_chat" >}}Google Chat{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/jira" >}}Jira{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/servicenow" >}}ServiceNow{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/status_pages" >}}상태 페이지{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/statuspage" >}}Atlassian Statuspage{{< /nextlink >}}
{{< /whatsnext >}}

## 기타 통합 {#other-integrations}

Incident Management는 다음과도 통합됩니다.

- [Datadog On-Call][3]: 인시던트에서 On-Call 팀에 호출을 보냅니다. 관련 인시던트가 해결되면 연결된 On-Call 호출을 자동으로 해결하도록 Incident Management를 구성할 수 있습니다.
- [PagerDuty][4] 및 [Opsgenie][5]: On-Call 엔지니어에게 인시던트 알림을 보냅니다. PagerDuty를 사용하면 관련 Datadog 인시던트가 해결될 때 연결된 PagerDuty 인시던트를 자동으로 해결할 수도 있습니다.
- [Confluence][6] 및 [Google Drive][7]를 사용하여 인시던트 사후 분석을 저장합니다. 이를 설정하려면 Confluence 또는 Google Drive를 저장 위치로 사용하는 [사후 분석 템플릿][8]을 만드세요.
- [Webhooks][9]를 사용하여 웹훅으로 인시던트 알림을 전송합니다(예: [Twilio로 SMS 전송][10]).

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/incidents/settings#Integrations
[3]: /ko/incident_response/on-call/
[4]: /ko/integrations/pagerduty/
[5]: /ko/integrations/opsgenie/
[6]: /ko/integrations/confluence/
[7]: /ko/integrations/google-drive/
[8]: /ko/incident_response/incident_management/setup_and_configuration/templates/#save-location
[9]: /ko/integrations/webhooks/
[10]: /ko/integrations/webhooks/#sending-sms-through-twilio