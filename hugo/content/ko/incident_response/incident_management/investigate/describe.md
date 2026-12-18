---
aliases:
- /ko/service_management/incident_management/describe/
- /ko/incident_response/incident_management/describe
further_reading:
- link: /incident_response/incident_management/setup_and_configuration
  tag: 설명서
  text: Incident Settings에서 인시던트 사용자 지정
- link: /incident_response/incident_management/notification
  tag: 설명서
  text: 인시던트 Notifications 구성
title: 인시던트 설명
---
## 개요 {#overview}

[인시던트를 선언][1]하는 위치와 관계없이, 조직의 인시던트 관리 프로세스에 관련된 다른 사람들과 정보를 공유할 수 있도록 가능한 한 철저하게 설명하는 것이 중요합니다. 인시던트 세부 정보는 다음 정보를 제공해야 합니다.
- 발생한 일
- 발생 원인
- 인시던트와 관련된 속성

## 인시던트 세부 정보 {#incident-details}

인시던트의 상태와 세부 정보는 인시던트의 Overview 탭에서 업데이트할 수 있습니다. 인시던트 내에서 Overview 탭에 인시던트 요약, 고객 영향, 영향을 받는 서비스, 인시던트 대응자, 근본 원인, 감지 방법, 심각도 등 관련 세부 정보를 입력하여 팀이 인시던트를 조사하고 해결하는 데 필요한 모든 정보를 제공합니다. 

영향 섹션을 업데이트하여 고객 영향(시작 및 종료 시간 포함)을 기록합니다. 이러한 영향은 인시던트 분석에 영향을 주어 조직이 비즈니스에 미치는 인시던트의 영향을 분석하도록 돕습니다.

[인시던트 설정 속성 필드][2] 페이지에서 고유한 사용자 지정 인시던트 필드를 정의할 수 있습니다.

<!-- vale Datadog.words_case_insensitive = NO -->
### 수명 주기 {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

인시던트 유형에 따라 대응자가 선택할 수 있는 상태가 결정됩니다. **Active** 및 **Stable**은 기본 제공되는 **Live** 상태입니다. **Resolved** 및 선택 사항인 **Completed** 상태는 각각 즉각적인 대응과 후속 작업의 종료를 나타냅니다. 대응 프로세스에 맞게 사용 가능한 상태를 조정하려면 [인시던트 유형에 대한 사용자 지정 상태를 구성][3]합니다.

* Active: 다른 사람에게 영향을 미치는 인시던트.
* Stable: 다른 사람에게 더 이상 영향을 미치지 않지만 조사가 완료되지 않은 인시던트.
* Resolved: 다른 사람에게 더 이상 영향을 미치지 않고 조사가 완료된 인시던트.
* Completed: 모든 복구 작업이 완료된 상태.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/incident_management/declare
[2]: https://app.datadoghq.com/incidents/settings#Property-Fields
[3]: /ko/incident_response/incident_management/setup_and_configuration/information/#status-levels