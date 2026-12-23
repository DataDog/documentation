---
aliases:
- /ko/service_management/incident_management/guides/statuspage
- /ko/service_management/incident_management/integrations/statuspage/
- /ko/incident_response/incident_management/integrations/statuspage/
further_reading:
- link: integrations/statuspage/
  tag: 설명서
  text: Atlassian Statuspage 통합 설치
- link: https://app.datadoghq.com/integrations/statuspage
  tag: 앱
  text: 인앱 Statuspage 통합 타일
- link: monitors/guide/integrate-monitors-with-statuspage/
  tag: 가이드
  text: 모니터를 Statuspage와 통합
- link: /synthetics/notifications/statuspage/
  tag: 설명서
  text: Synthetic 테스트 모니터를 Statuspage와 통합하세요
title: Atlassian Statuspage를 Datadog Incident Management와 통합
---
## 개요 {#overview}

Atlassian의 Statuspage는 조직 서비스의 실시간 상태를 웹페이지를 통해 알립니다. 통합을 활성화하여 Datadog의 Incident Management 플랫폼 내에서 Statuspage 인시던트를 자동으로 연결하고 업데이트하세요. 인시던트 커맨더 또는 대응 담당자로서 다음을 수행할 수 있습니다:
- 정확하고 최신 정보가 포함된 고객 대상 메시지 전송
- Datadog 플랫폼을 벗어나지 않고 인시던트를 조사하는 동안 Statuspage 업데이트
- Datadog 인시던트와 연결된 Statuspage 인시던트를 동시에 해결

## 전제 조건 {#prerequisites}

[Statuspage 통합 타일][1]을 통해 통합을 설치하세요. 자세한 내용은 [Statuspage 통합][2] 문서를 참조하세요.

Incident Management용 Atlassian Statuspage 통합을 활성화하려면 Incident Settings Write 권한이 있는 역할이 있어야 합니다.

## 설정 {#setup}

1. [통합 설정 페이지][3]에서 Atlassian Statuspage 통합을 찾으세요.
1. **Enable Atlassian Statuspage incident creation** 설정을 켜세요.

## Statuspage 인시던트 추가{#add-a-statuspage-incident}

Statuspage 인시던트를 추가하려면 Incidents Write 및 Integrations Read 권한이 있는 역할이 있어야 합니다.

1. [인시던트 페이지][4]에서 기존 인시던트를 여세요.
1. 인시던트 페이지 상단에서 **Add a Statuspage incident**를 클릭하세요.
1. Select a Statuspage, Incident name, Incident status를 포함한 모든 필수 필드를 입력하세요. 영향을 받는 Statuspage 구성 요소를 지정할 수도 있습니다.

{{< img src="incident_response/incident_management/guides/statuspage/add_update_statuspage_form.png" alt="Select a Statuspage, Incident name, Incident status 필수 필드가 포함된 Statuspage 인시던트 추가 또는 업데이트 양식" style="width:70%;" >}}

## 상태 업데이트 {#update-status}

인시던트에 Statuspage가 추가된 후, 인시던트가 해결될 때까지 Statuspage를 계속 업데이트할 수 있습니다.

{{< img src="incident_response/incident_management/guides/statuspage/update_status_modal.png" alt="연결된 Statuspage 인시던트와 Update Statuspage incident 옵션을 강조하는 인시던트 예시" style="width:80%;" >}}

1. [인시던트 페이지][4]에서 업데이트하려는 인시던트를 여세요.
1. 추가한 Statuspage를 찾아 버튼을 클릭하여 통합 모달을 여세요. Statuspage 통합 연결을 해제하거나, 영향을 변경하거나, Statuspage를 업데이트할 수 있습니다.
1. **Update Statuspage**를 클릭하여 연결된 Statuspage 세부 정보를 열고 수정하세요.
1. **Update**를 클릭하여 Statuspage 인시던트를 업데이트하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/statuspage
[2]: /ko/integrations/statuspage/
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: https://app.datadoghq.com/incidents