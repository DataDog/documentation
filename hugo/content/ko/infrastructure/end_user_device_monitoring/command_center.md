---
description: Datadog이 직원 장치 전체에서 감지하는 문제를 검토하고 이를 작업 항목으로 팀에 전달하세요.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: 설명서
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: 설명서
  text: End User Device Monitoring 설정하기
- link: /bits_ai/bits_investigation/
  tag: 설명서
  text: Bits Investigation
- link: https://www.datadoghq.com/blog/end-user-device-monitoring/
  tag: 블로그
  text: Datadog End User Device Monitoring을 통한 직원 장치 모니터링 및 문제 해결
title: Command Center
---
{{< callout url="https://www.datadoghq.com/product-preview/end-user-device-monitoring/" btn_hidden="false" >}}
Command Center는 미리 보기 상태입니다. 등록하려면 <b>Request Access</b>를 클릭하세요.
{{< /callout >}}

## 개요 {#overview}

엔드포인트 문제가 여러 장치로 확산될 때, 그 원인은 하드웨어, 소프트웨어 업데이트, 네트워크 상태 또는 SaaS 공급자일 수 있습니다. 문제의 소스를 찾으려면 여러 도구에 걸쳐 장치 메트릭, 애플리케이션 로그 및 네트워크 데이터를 상호 연관시켜야 하는 경우가 많습니다.

Command Center는 직원 장치 및 엔드포인트 상태를 관리하는 IT 팀을 위한 End User Device Monitoring의 기능입니다. 현재 발생 중인 장치 전체에 걸친 문제를 보여주므로, 개별 지원 티켓을 통해 광범위한 문제를 파악하는 대신 어디에 집중해야 할지 알 수 있습니다. Command Center는 다음과 같은 문제를 감지합니다.

- **네트워크 및 SaaS 성능**: 홈 네트워크, 기업 인프라, ISP, VPN 엔드포인트 또는 SaaS 공급자로 인해 발생하는 속도 저하.
- **장치 및 애플리케이션 상태**: 소프트웨어 업데이트 후의 성능 저하, 결함이 있는 릴리스로 인한 반복적인 충돌 또는 구성 변경으로 인한 성능 문제.

Command Center는 전체 장치를 지속적으로 평가하며, Datadog은 시간이 지남에 따라 새로운 문제 유형을 추가합니다. [Bits Investigation][2]을 기반으로 합니다. 모니터가 이상을 감지하면 Bits Investigation은 사용자가 수행할 진단 단계를 실행하고 장치 성능, 네트워크 상태 및 애플리케이션 동작 전반의 신호를 상호 연관시킵니다. Datadog은 결정적인 조사 결과에 대해서만 문제를 생성합니다. 유사한 미해결 문제가 존재하는 경우, Datadog은 중복된 문제를 생성하는 대신 해당 문제를 업데이트합니다.

Command Center는 [Work Management][1]를 기반으로 구축되었으며 전용 **End User Devices** 프로젝트 유형을 사용합니다. 각 문제는 작업 항목이므로 근본 원인을 검토하고, 담당자를 지정하고, 우선순위를 설정하고, 감지부터 해결까지 문제를 추적할 수 있습니다. 각 작업 항목에는 다음이 포함됩니다.

- 문제의 범위와 영향을 받는 장치를 포함하여 문제를 요약하는 제목 및 설명
- 근본 원인 분석과 수행된 검사 및 Bits Investigation이 결론에 도달한 방법을 보여주는 조사 추적을 포함한 Bits Investigation
- 인시던트 열기, 워크플로 트리거, 팀에 알림 보내기 등 권장되는 다음 단계

## 전제 조건 {#prerequisites}

- Datadog Agent가 직원 장치의 데이터를 보고하도록 [End User Device Monitoring 설정][5]을 수행하세요.
- 귀하의 역할에는 **End User Devices Read** (`end_user_devices_read`), **Work Items Read** (`cases_read`), **Work Items Write** (`cases_write`) 권한이 필요합니다. 자세한 내용은 [권한][6]을 참조하세요.

## 시작하기 {#get-started}

1. 미리 보기에 대한 액세스 권한을 요청하세요.
2. 요청이 수락되면 [Command Center 사용](#use-command-center)의 단계에 따라 알림을 설정하고 문제를 검토하세요.

## Command Center 사용 {#use-command-center}

### Command Center 열기 {#open-command-center}

Datadog에서 [End User Devices 요약][7]으로 이동하여 Command Center를 엽니다.

### 알림 설정 {#set-up-notifications}

Datadog이 전체 장치에 걸친 문제를 식별할 때마다 팀에 알림이 전송되도록 알림 규칙을 만듭니다.

1. Datadog에서 **Work Management**로 이동하여 **End User Devices** 프로젝트를 선택합니다.
2. **Settings**로 이동합니다.
3. **Notifications**를 클릭한 다음 **Create notification rule**을 클릭합니다.
4. **When there are any of the following updates**에서 **On work item created**를 선택합니다.
5. 사용할 알림 플랫폼을 선택합니다.
6. 규칙을 저장합니다.

규칙을 저장하면 Datadog이 새 문제에 대한 작업 항목을 생성할 때마다 팀이 알림을 받습니다.

### 문제 검토 및 관리 {#review-and-manage-issues}

End User Devices 프로젝트의 각 새 작업 항목은 Datadog이 감지한 문제를 나타냅니다. 각 작업 항목에 대해 다음을 수행할 수 있습니다.

- 제목, 설명 및 근본 원인 분석이 포함된 Bits Investigation을 검토합니다.
- 조사에 대한 피드백을 제공합니다.
- 작업 항목을 담당자에게 할당합니다.
- 우선순위와 상태를 변경합니다.

## 작업 항목을 Jira 또는 ServiceNow와 동기화 {#sync-work-items-with-jira-or-servicenow}

선택적으로 작업 항목을 Jira 또는 ServiceNow에 동기화할 수 있습니다. 사용 중인 도구에 대한 단계를 따릅니다.

- [Jira][3]
- [ServiceNow][4]

## 문제 해결 {#troubleshooting}

### 문제가 두 번 이상 나타남 {#an-issue-appears-more-than-once}

Datadog은 유사한 미해결 문제를 발견하면 새 문제를 만드는 대신 해당 문제를 업데이트합니다. 비슷해 보이는 문제가 보이면 Datadog이 각각에 대해 다른 근본 원인을 식별했을 수 있습니다. 각 작업 항목의 Bits Investigation에 있는 근본 원인 분석을 비교하세요.

### 장치의 문제가 감지되지 않음 {#an-issue-on-your-devices-isnt-detected}

Command Center는 일련의 문제 유형을 감지하며 Datadog은 계속해서 더 많은 유형을 추가하고 있습니다. 장치에 영향을 미치는 문제가 문제로 나타나지 않으면 Command Center가 해당 유형의 문제를 감지하지 못할 수 있습니다. 장치 메트릭, 로그, 이벤트와 같은 다른 End User Device Monitoring 데이터를 사용하여 조사하세요.

### Command Center 또는 End User Devices 프로젝트를 볼 수 없음 {#you-cant-see-command-center-or-the-end-user-devices-project}

사용자의 역할에 **End User Devices Read**, **Work Items Read** 및 **Work Items Write** 권한이 있는지 확인하세요. 자세한 내용은 [권한][6]을 참조하세요. 올바른 권한이 있는데도 Command Center를 볼 수 없는 경우, 조직에 미리 보기 액세스 권한이 있는지 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/work_management/
[2]: /ko/bits_ai/bits_investigation/
[3]: /ko/incident_response/work_management/notifications_integrations/#jira
[4]: /ko/incident_response/work_management/notifications_integrations/#servicenow
[5]: /ko/infrastructure/end_user_device_monitoring/setup/
[6]: /ko/infrastructure/end_user_device_monitoring/setup/#permissions
[7]: https://app.datadoghq.com/end-user-devices/summary